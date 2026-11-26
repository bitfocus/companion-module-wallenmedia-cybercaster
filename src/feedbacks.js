import { combineRgb } from '@companion-module/base'

export async function UpdateFeedbacks(self) {
	self.setFeedbackDefinitions({
		ChannelState: {
			name: 'Example Feedback',
			type: 'boolean',
			label: 'Channel State',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [
				{
					id: 'num',
					type: 'number',
					label: 'Test',
					default: 5,
					min: 0,
					max: 10,
				},
			],
			callback: (feedback) => {
				console.log('Hello world!', feedback.options.num)
				if (feedback.options.num > 5) {
					return true
				} else {
					return false
				}
			},
		},
		CCConnected: {
			name: 'Connected',
			type: 'boolean',
			label: 'Connected to CyberCaster',
			defaultStyle: {
				bgcolor: combineRgb(0, 255, 0),
				color: combineRgb(255, 255, 255),
			},
			options: [],
			callback: () => {
				return self.connection?.isConnected ?? false
			},
		},
		hasSpeaker: {
			name: 'Has speaker',
			type: 'boolean',
			label: 'Checks speaker length',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: (feedback) => {
				const speaker = self.getVariableValue('speaker')
				console.log('Has speaker feedback')
				console.log(speaker)
				return speaker && speaker.length > 0
			},
		},
		hasChapter: {
			name: 'Has chapter',
			type: 'boolean',
			label: 'Checks chapter length',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: (feedback) => {
				const chapter = self.getVariableValue('chapter')
				return chapter && chapter.length > 0
			},
		},
		isPaused: {
			name: "Broadcast paused",
			type: "boolean",
			label: "CyberCaster Broadcast is paused",
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				const state = Number(self.getVariableValue('broadcast_state'))
				return state === 350
			}
		},
		isLive: {
			name: "Broadcast live",
			type: "boolean",
			label: "CyberCaster Broadcast is live",
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				const state = Number(self.getVariableValue('broadcast_state'))
				return state === 300
			}
		},
		isEnded: {
			name: "Broadcast ended",
			type: "boolean",
			label: "CyberCaster Broadcast is ended",
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				const state = Number(self.getVariableValue('broadcast_state'))
				return state === 400
			}
		},
		isScheduled: {
			name: "Broadcast scheduled",
			type: "boolean",
			label: "CyberCaster Broadcast is scheduled",
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				const state = Number(self.getVariableValue('broadcast_state'))
				return state === 200
			}
		}
	})
}
