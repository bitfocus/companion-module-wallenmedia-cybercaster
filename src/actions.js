export function UpdateActions(self) {
	self.setActionDefinitions({
		sample_action: {
			name: 'My First Action',
			options: [
				{
					id: 'num',
					type: 'number',
					label: 'Test',
					default: 5,
					min: 0,
					max: 100,
				},
			],
			callback: async (event) => {
				console.log('Hello world!', event.options.num)
			},
		},
		set_speaker: {
			name: 'Set Speaker',
			options: [
				{
					id: 'speaker',
					type: 'textinput',
					label: 'Name',
					tooltip: 'Send an empty name to clear the speaker',
				},
			],
			callback: async (event) => {
				self?.log('info', `Set speaker to ${event.options.speaker}`)
				self.connection?.isConnected && self.connection.send(JSON.stringify({ speaker: event.options.speaker }))
			},
		},
		set_chapter: {
			name: 'Set Chapter',
			options: [
				{
					id: 'chapter',
					type: 'textinput',
					label: 'Title',
					tooltip: 'Send an empty title to clear the chapter',
				},
			],
			callback: async (event) => {
				self?.log('info', `Set chapter to ${event.options.chapter}`)
				self.connection?.isConnected && self.connection.send(JSON.stringify({ chapter: event.options.chapter }))
			},
		},
		chapterUp: {
			name: 'Chapter up',
			options: [],
			callback: (event) => {
				self?.log('info', 'Chapter up action')
				self.connection?.isConnected && self.connection.send(JSON.stringify({ navigate: 'chapter_up' }))
			},
		},
		chapterDown: {
			name: 'Chapter down',
			options: [],
			callback: () => {
				self?.log('info', 'Chapter down action')
				self.connection?.isConnected && self.connection.send(JSON.stringify({ navigate: 'chapter_down' }))
			},
		},
		chapterTrigger: {
			name: 'Trigger Chapter',
			options: [],
			callback: (action) => {
				self?.log('info', 'Chapter trigger action')
				self.connection?.isConnected && self.connection.send(JSON.stringify({ navigate: 'chapter_trigger' }))
			},
		},
		togglePause: {
			name: 'Toggle Pause',
			options: [],
			callback: () => {
				self?.log('info', 'Toggle pause action')
				//kan man läsa lokala variabler här?
				try {
					const state = Number(self.getVariableValue('broadcast_state'))
					if (state === 300) {
						// Vi är live, skicka pause
						self.log('debug', `send state 350 to CC`)
						self.connection?.isConnected && self.connection.send(JSON.stringify({ state: 350 }))
					} else if (state === 350) {
						// vi är pausade skicka live
						self.log('debug', `send state 300 to CC`)
						self.connection?.isConnected && self.connection.send(JSON.stringify({ state: 300 }))
					}
					else {
						self.log('debug', `No action needed, state = ${state}`)
					}
					self.log('info', `Toggle pause action, state = ${state}`)
				} catch (error) {
					self.log('error', error?.message)
				}
			}
		}
	})
}

/*
Should probably add regex to hint if some characters are invalid
https://bitfocus.github.io/companion-module-base/interfaces/CompanionInputFieldTextInput.html#regex
*/
