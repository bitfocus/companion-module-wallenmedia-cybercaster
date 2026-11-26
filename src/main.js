import { InstanceBase, Regex, InstanceStatus, TCPHelper } from '@companion-module/base'
import { UpgradeScripts } from './upgrades.js'
import { UpdateActions } from './actions.js'
import { UpdateFeedbacks } from './feedbacks.js'
import { UpdateVariableDefinitions } from './variables.js'
import { UpdatePresets } from './presets.js'

export { UpgradeScripts }

export default class ModuleInstance extends InstanceBase {
	constructor(internal) {
		super(internal)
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
		if (this.connection) {
			this.connection.destroy()
			this.connection = undefined
		}
	}

	openConnection() {
		this.closeConnection()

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
			console.log('Connected')
			// this.updateStatus(InstanceStatus.Ok)
		})
		connection.on('data', (buffer) => {
			console.log('Got data')
			const strData = buffer.toString()

			try {
				const payload = JSON.parse(strData)

				if (Array.isArray(payload)) {
					for (const item of payload) {
						this.setVariableValues(item)
					}
				} else {
					this.setVariableValues(payload)
				}

				// for (const keypair of Object.entries(payload)) {
				// 	console.log(keypair)
				// }
				this.checkFeedbacks('hasSpeaker', 'hasChapter', 'isPaused', 'isLive', 'isEnded', 'isScheduled')
			} catch (err) {
				console.log('Error parsing data')
			}
			console.log(`Received: ${strData}`)
		})
		connection.on('status_change', (status, message) => {
			console.log('Connection got a status change', message)
			this.checkFeedbacks('CCConnected')
			this.updateStatus(status, message)
		})
		connection.on('error', (error) => {
			console.log('Connection got an error', error)
		})
	}
}
