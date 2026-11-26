const { InstanceBase, Regex, runEntrypoint, InstanceStatus, TCPHelper } = require('@companion-module/base')
const UpgradeScripts = require('./upgrades')
const UpdateActions = require('./actions')
const UpdateFeedbacks = require('./feedbacks')
const UpdateVariableDefinitions = require('./variables')
const UpdatePresets = require('./presets')

class ModuleInstance extends InstanceBase {
	constructor(internal) {
		super(internal)
	}

	async init(config) {
		this.config = config

		const { host, port } = this.config
		this.connection = new TCPHelper(host, port, { reconnect: true, reconnect_interval: 2000 })
		this.setupConnection(this.connection)

		this.updateStatus(InstanceStatus.Connecting)
		this.updateActions() // export actions
		this.updateFeedbacks() // export feedbacks
		this.updateVariableDefinitions() // export variable definitions
		this.updatePresets() // Testing to define some presets
		this.connect() // Connect to CC
		this.setVariableValues({ speaker: '', chapter: '' })
	}
	// When module gets deleted
	async destroy() {
		this.log('debug', 'destroy')
	}

	async configUpdated(config) {
		console.log('CyberCaster Config updated...')
		this.config = config

		if (this.connection && this.connection.isConnected) {
			console.log('Destroying old connection')
			this.connection.destroy()
		}

		const { host, port } = this.config
		this.connection = new TCPHelper(host, port, { reconnect: false, reconnect_interval: 2000 })
		this.setupConnection(this.connection)
	}

	// Return config fields for web config
	getConfigFields() {
		return [
			{
				id: 'important-line',
				type: 'static-text',
				label: 'Important info',
				width: 12,
				value:
					'Adjusting the API Polling Interval can impact performance. <br />A lower invterval allows for more responsive feedback, but may impact CPU usage. <br />See the help section for more details.',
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
				}
				else {
					this.setVariableValues(payload)
				}

				// for (const keypair of Object.entries(payload)) {
				// 	console.log(keypair)
				// }
				this.checkFeedbacks('hasSpeaker', 'hasChapter', 'isPaused', 'isLive', 'isEnded', 'isScheduled');
			} catch (err) {
				console.log('Error parsing data')
			}
			console.log(`Received: ${strData}`)
		})
		connection.on('status_change', (status, message) => {
			console.log('Connection got a status change', message)
			this.checkFeedbacks('CCConnected');
			this.updateStatus(status, message)
		})
		connection.on('error', (error) => {
			console.log('Connection got an error', error)
		})
	}

	async connect() {
		// https://bitfocus.github.io/companion-module-base/classes/TCPHelper.html
		const { host, port } = this.config
		// const cc = new TCPHelper(host, port, { reconnect: false, reconnect_interval: 500 })
		console.log(`Connecting to CyberCaster at ${host}:${port}`)
		this.connection.connect()

		// setTimeout(() => {
		// 	console.log('fake Connected!')
		// 	//this.updateStatus(InstanceStatus.Ok)
		// 	this.setVariableValues({ speaker: 'Carl', chapter: 'Nytt kapitel' })
		// 	this.connection.isConnected && this.connection.send(JSON.stringify({ type: 'companion' }))
		// }, 3000)
	}


}

runEntrypoint(ModuleInstance, UpgradeScripts)
