import { combineRgb } from '@companion-module/base'

/**
 * Which feedbacks read which variable, so an incoming update only re-checks the
 * feedbacks it can actually change. Variables not listed here -- the viewer
 * counts above all, which update constantly -- drive no feedback at all.
 */
export const FeedbacksByVariable = {
	speaker: ['hasSpeaker'],
	chapter: ['hasChapter'],
	broadcast_state: ['isPaused', 'isLive', 'isEnded', 'isScheduled'],
}

const isFilled = (value) => typeof value === 'string' && value.length > 0

export async function UpdateFeedbacks(self) {
	self.setFeedbackDefinitions({
		CCConnected: {
			name: 'Connected',
			type: 'boolean',
			description: 'True while the module has a live connection to CyberCaster',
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
			description: 'True while CyberCaster has a current speaker',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				return isFilled(self.getVariableValue('speaker'))
			},
		},
		hasChapter: {
			name: 'Has chapter',
			type: 'boolean',
			description: 'True while CyberCaster has a current chapter',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				return isFilled(self.getVariableValue('chapter'))
			},
		},
		isPaused: {
			name: 'Broadcast paused',
			type: 'boolean',
			description: 'CyberCaster Broadcast is paused',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				const state = Number(self.getVariableValue('broadcast_state'))
				return state === 350
			},
		},
		isLive: {
			name: 'Broadcast live',
			type: 'boolean',
			description: 'CyberCaster Broadcast is live',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				const state = Number(self.getVariableValue('broadcast_state'))
				return state === 300
			},
		},
		isEnded: {
			name: 'Broadcast ended',
			type: 'boolean',
			description: 'CyberCaster Broadcast is ended',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				const state = Number(self.getVariableValue('broadcast_state'))
				return state === 400
			},
		},
		isScheduled: {
			name: 'Broadcast scheduled',
			type: 'boolean',
			description: 'CyberCaster Broadcast is scheduled',
			defaultStyle: {
				bgcolor: combineRgb(255, 0, 0),
				color: combineRgb(0, 0, 0),
			},
			options: [],
			callback: () => {
				const state = Number(self.getVariableValue('broadcast_state'))
				return state === 200
			},
		},
	})
}
