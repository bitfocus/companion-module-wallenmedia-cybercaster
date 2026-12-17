import { InstanceBase, Regex, InstanceStatus, TCPHelper } from '@companion-module/base'
import { UpgradeScripts } from './upgrades.js'
import { UpdateActions } from './actions.js'
import { UpdateFeedbacks } from './feedbacks.js'
import { UpdateVariableDefinitions, pickDeclaredVariables } from './variables.js'
import { UpdatePresets } from './presets.js'
import { MessageBuffer, shorten } from './protocol.js'
import { FeedbacksByVariable } from './feedbacks.js'

export { UpgradeScripts }

export default class ModuleInstance extends InstanceBase {
	constructor(internal) {
		super(internal)

		// Reassembles messages off the socket; see protocol.js.
		this.receiveBuffer = new MessageBuffer()
	}

	async init(config) {
		this.config = config

		this.updateActions() // export actions
		this.updateFeedbacks() // export feedbacks
		this.updateVariableDefinitions() // export variable definitions
		this.updatePresets() // export presets
		this.setVariableValues({ speaker: '', chapter: '' })

		this.openConnection()
	}

	// When module gets deleted
	async destroy() {
		this.log('debug', 'destroy')
		this.closeConnection()
	}

	async configUpdated(config) {
		this.log('debug', 'Config updated')
		this.config = config
		this.updatePresets() // the language setting changes the preset button text
		this.openConnection()
	}

	closeConnection() {
		this.receiveBuffer.clear()
		if (this.connection) {
			this.connection.destroy()
			this.connection = undefined
		}
	}

	openConnection() {
		this.closeConnection()
		this.receiveBuffer.clear()

		const { host, port } = this.config ?? {}
		if (!host || !port) {
			// TCPHelper starts connecting on its own as soon as it is constructed, and
			// throws from that timer if the port is undefined -- which takes the whole
			// module process down. So do not construct it until the config is usable.
			this.updateStatus(InstanceStatus.BadConfig, 'Set the CyberCaster IP address and port')
			return
		}

		this.log('info', `Connecting to CyberCaster at ${host}:${port}`)
		this.updateStatus(InstanceStatus.Connecting)
		this.connection = new TCPHelper(host, port, { reconnect: true, reconnect_interval: 2000 })
		this.setupConnection(this.connection)
	}

	// Return config fields for web config
	getConfigFields() {
		return [
			{
				id: 'important-line',
				type: 'static-text',
				label: 'Before you start',
				width: 12,
				value:
					'CyberCaster listens for Companion on port <b>5000</b> by default, and the connection is enabled out of the box. ' +
					'To change the port, or to turn the connection off, open CyberCaster and go to ' +
					'<b>Settings &rarr; Advanced &rarr; Companion</b>.',
			},
			{
				type: 'textinput',
				id: 'host',
				label: 'Target IP',
				width: 6,
				default: '127.0.0.1',
				regex: Regex.IP,
			},
			{
				type: 'number',
				id: 'port',
				label: 'Target Port',
				width: 6,
				default: 5000,
				min: 1,
				max: 65535,
				step: 1,
				regex: Regex.PORT,
			},
			{
				type: 'dropdown',
				id: 'language',
				label: 'Preset button language',
				width: 12,
				default: 'en',
				choices: [
					{ id: 'en', label: 'English' },
					{ id: 'sv', label: 'Svenska' },
				],
				tooltip: 'Language of the text on preset buttons. Buttons you have already placed are not changed.',
			},
		]
	}

	updateActions() {
		UpdateActions(this)
	}

	updateFeedbacks() {
		UpdateFeedbacks(this)
	}

	updateVariableDefinitions() {
		UpdateVariableDefinitions(this)
	}

	updatePresets() {
		UpdatePresets(this)
	}

	setupConnection(connection) {
		connection.on('connect', () => {
			this.log('debug', 'Connected to CyberCaster')
		})
		connection.on('data', (buffer) => {
			const { messages, overflow } = this.receiveBuffer.push(buffer.toString())
			if (overflow) {
				this.log('warn', 'Discarded an unfinished CyberCaster message that grew past the receive buffer')
			}
			for (const message of messages) {
				this.handleMessage(message)
			}
		})
		connection.on('status_change', (status, message) => {
			this.log('debug', `Connection status: ${status}${message ? ` (${message})` : ''}`)
			this.checkFeedbacks('CCConnected')
			this.updateStatus(status, message)
		})
		connection.on('error', (error) => {
			this.log('error', `Connection error: ${error?.message ?? error}`)
		})
	}

	/**
	 * Apply one complete message from CyberCaster. It arrives either as a state
	 * object or as an array of them, and is only trusted to be valid JSON.
	 *
	 * @param {string} message
	 */
	handleMessage(message) {
		let payload
		try {
			payload = JSON.parse(message)
		} catch (err) {
			this.log('warn', `Failed to parse CyberCaster message: ${err.message} -- ${shorten(message)}`)
			return
		}

		const values = {}
		const ignored = new Set()

		for (const item of Array.isArray(payload) ? payload : [payload]) {
			const picked = pickDeclaredVariables(item)
			if (!picked) {
				this.log('warn', `Ignored a CyberCaster message that is not an object: ${shorten(JSON.stringify(item))}`)
				continue
			}
			Object.assign(values, picked.values)
			for (const key of picked.ignored) ignored.add(key)
		}

		if (ignored.size > 0) {
			this.log('debug', `Ignored unknown or unusable keys from CyberCaster: ${[...ignored].join(', ')}`)
		}

		const changed = Object.keys(values)
		if (changed.length === 0) return

		this.setVariableValues(values)

		// Only the feedbacks that read a variable that just changed. Viewer counts
		// arrive constantly and drive no feedback.
		const feedbacks = new Set(changed.flatMap((id) => FeedbacksByVariable[id] ?? []))
		if (feedbacks.size > 0) {
			this.checkFeedbacks(...feedbacks)
		}
	}
}
