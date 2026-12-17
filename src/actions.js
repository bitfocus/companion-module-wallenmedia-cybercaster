/**
 * Send one command to CyberCaster, or say why it did not go.
 *
 * Every action goes through here so that a press with nothing connected is
 * reported as such. Logging the command at 'info' regardless would read in the
 * log exactly like a press that worked.
 *
 * @param {object} self the module instance
 * @param {object} payload the command, as CyberCaster expects it
 * @param {string} description what the press meant, for the log
 * @returns {boolean} whether it was sent
 */
function sendCommand(self, payload, description) {
	if (!self?.connection?.isConnected) {
		self?.log('warn', `${description}: not connected to CyberCaster, command dropped`)
		return false
	}

	self.log('info', description)
	// The trailing newline delimits the command. CyberCaster parses the whole chunk
	// today and JSON.parse ignores trailing whitespace, so this is harmless now and
	// is what it needs once it buffers and splits like this module does -- without
	// it, two presses close together coalesce into one chunk and both are dropped.
	self.connection.send(`${JSON.stringify(payload)}\n`)
	return true
}

export function UpdateActions(self) {
	self.setActionDefinitions({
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
				sendCommand(self, { speaker: event.options.speaker }, `Set speaker to ${event.options.speaker}`)
			},
		},
		set_chapter: {
			name: 'Set Chapter',
			options: [
				{
					id: 'chapter',
					type: 'textinput',
					label: 'Title',
					tooltip:
						'Must match an agenda item exactly, or it is added to the agenda as a new item. Send an empty title to clear the chapter. Needs CyberCaster 36 or later.',
				},
			],
			callback: async (event) => {
				sendCommand(self, { chapter: event.options.chapter }, `Set chapter to ${event.options.chapter}`)
			},
		},
		chapterUp: {
			name: 'Chapter up',
			options: [],
			callback: () => {
				sendCommand(self, { navigate: 'chapter_up' }, 'Chapter up action')
			},
		},
		chapterDown: {
			name: 'Chapter down',
			options: [],
			callback: () => {
				sendCommand(self, { navigate: 'chapter_down' }, 'Chapter down action')
			},
		},
		chapterTrigger: {
			name: 'Trigger Chapter',
			options: [],
			callback: () => {
				sendCommand(self, { navigate: 'chapter_trigger' }, 'Chapter trigger action')
			},
		},
		togglePause: {
			name: 'Toggle Pause',
			options: [],
			callback: () => {
				// The broadcast state comes from CyberCaster as a variable, so a toggle
				// is decided here rather than asked for.
				const state = Number(self.getVariableValue('broadcast_state'))

				if (state === 300) {
					// Live, so pause.
					sendCommand(self, { state: 350 }, 'Toggle pause: live, sending pause')
				} else if (state === 350) {
					// Paused, so resume.
					sendCommand(self, { state: 300 }, 'Toggle pause: paused, sending live')
				} else {
					self.log('info', `Toggle pause: broadcast is neither live nor paused (state ${state}), nothing to do`)
				}
			},
		},
	})
}

/*
Should probably add regex to hint if some characters are invalid
https://bitfocus.github.io/companion-module-base/interfaces/CompanionInputFieldTextInput.html#regex
*/
