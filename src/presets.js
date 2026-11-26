import { combineRgb } from '@companion-module/base'
import {
	chapterUpIcon,
	onlineIcon,
	offlineIcon,
	speakerClearIcon,
	chapterDownIcon,
	chapterTriggerIcon,
	chapterClearIcon,
	pauseIcon,
} from './base64icons.js'

const presets = {}

// presets[`my_first_preset`] = {
// 	type: 'button', // This must be 'button' for now
// 	category: 'Test', // This groups presets into categories in the ui. Try to create logical groups to help users find presets
// 	name: `My button`, // A name for the preset. Shown to the user when they hover over it
// 	style: {
// 		// This is the minimal set of style properties you must define
// 		text: `$(generic-module:some-variable)`, // You can use variables from your module here
// 		size: 'auto',
// 		color: combineRgb(255, 255, 255),
// 		bgcolor: combineRgb(0, 0, 0),
// 	},
// 	steps: [
// 		{
// 			down: [
// 				{
// 					// add an action on down press
// 					actionId: 'my-action',
// 					options: {
// 						// options values to use
// 						brightness: 100,
// 					},
// 				},
// 			],
// 			up: [],
// 		},
// 	],
// 	feedbacks: [], // You can add some presets from your module here
// }
presets['connection_status'] = {
	type: 'simple',
	name: 'Connection status',
	style: {
		text: '',
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
	},
	steps: [],
	feedbacks: [
		{
			feedbackId: 'CCConnected',
			options: {},
			style: {
				png64: onlineIcon,
			},
		},
		{
			feedbackId: 'CCConnected',

			options: {},
			style: {
				png64: offlineIcon,
			},
			isInverted: true,
		},
	],
}
presets['viewer_count'] = {
	type: 'simple',
	name: 'Viewer count',
	style: {
		// Overwritten by UpdatePresets() according to the Language setting.
		text: 'Viewers\n$(CyberCaster:viewers_current) / $(CyberCaster:viewers_max)',
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
	},
	steps: [],
	feedbacks: [],
}
presets['current_viewer_count'] = {
	type: 'simple',
	name: 'Current viewers',
	style: {
		text: '$(CyberCaster:viewers_current)',
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
	},
	steps: [],
	feedbacks: [],
}

presets['max_viewer_count'] = {
	type: 'simple',
	name: 'Max viewers count',
	style: {
		text: '$(CyberCaster:viewers_max)',
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
	},
	steps: [],
	feedbacks: [],
}

presets['clear_speaker'] = {
	type: 'simple',
	name: 'Clear Speaker',
	style: {
		// This is the minimal set of style properties you must define
		text: ``, // You can use variables from your module here
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
		png64: speakerClearIcon,
	},
	steps: [
		{
			down: [
				{
					// add an action on down press
					actionId: 'set_speaker',
					options: {
						// options values to use
						speaker: '',
					},
				},
			],
			up: [],
		},
	],
	feedbacks: [
		{
			feedbackId: 'hasSpeaker',
			options: {},
			style: {
				// The style property is only valid for 'boolean' feedbacks, and defines the style change it will have.
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
		},
	],
}
presets['clear_chapter'] = {
	type: 'simple',
	name: 'Clear Chapter',
	style: {
		// This is the minimal set of style properties you must define
		text: ``, // You can use variables from your module here
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
		png64: chapterClearIcon,
	},
	steps: [
		{
			down: [
				{
					// add an action on down press
					actionId: 'set_chapter',
					options: {
						// options values to use
						chapter: '',
					},
				},
			],
			up: [],
		},
	],
	feedbacks: [
		{
			feedbackId: 'hasChapter',
			options: {},
			style: {
				// The style property is only valid for 'boolean' feedbacks, and defines the style change it will have.
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
		},
	],
}
presets['chapter_up'] = {
	type: 'simple',
	name: 'Chapter Up',
	style: {
		// This is the minimal set of style properties you must define
		text: ``, // You can use variables from your module here
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
		png64: chapterUpIcon,
	},
	steps: [
		{
			down: [
				{
					// add an action on down press
					actionId: 'chapterUp',
					options: {
						// options values to use
					},
				},
			],
			up: [],
		},
	],
	feedbacks: [],
}
presets['chapter_down'] = {
	type: 'simple',
	name: 'Chapter Down',
	style: {
		// This is the minimal set of style properties you must define
		text: ``, // You can use variables from your module here
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
		png64: chapterDownIcon,
	},
	steps: [
		{
			down: [
				{
					// add an action on down press
					actionId: 'chapterDown',
					options: {
						// options values to use
					},
				},
			],
			up: [],
		},
	],
	feedbacks: [],
}
presets['chapter_trigger'] = {
	type: 'simple',
	name: 'Chapter Trigger',
	style: {
		// This is the minimal set of style properties you must define
		text: ``, // You can use variables from your module here
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
		png64: chapterTriggerIcon,
	},
	steps: [
		{
			down: [
				{
					// add an action on down press
					actionId: 'chapterTrigger',
					options: {
						// options values to use
					},
				},
			],
			up: [],
		},
	],
	feedbacks: [],
}
presets['chapter_focus'] = {
	type: 'simple',
	name: 'Focused Chapter',
	style: {
		text: '$(CyberCaster:focused_chapter)',
		size: 14,
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
	},
	steps: [],
	feedbacks: [],
}

presets['current_chapter'] = {
	type: 'simple',
	name: 'Current Chapter',
	style: {
		text: '$(CyberCaster:chapter)',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
	},
	steps: [],
	feedbacks: [],
}

presets['toggle_pause'] = {
	type: 'simple',
	name: 'Toggle Pause',
	style: {
		text: ``,
		size: 'auto',
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
		png64: pauseIcon,
	},
	steps: [{ down: [{ actionId: 'togglePause', options: {} }], up: [] }],
	feedbacks: [
		{
			feedbackId: 'isPaused',
			options: {},
			style: {
				// The style property is only valid for 'boolean' feedbacks, and defines the style change it will have.
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
			},
		},
	],
}

presets['broadcast_state'] = {
	type: 'simple',
	name: 'Broadcast state',
	style: {
		// This and the feedback texts below are overwritten by UpdatePresets()
		// according to the Language setting.
		text: `Broadcast\nStatus`,
		size: 14,
		color: combineRgb(255, 255, 255),
		bgcolor: combineRgb(0, 0, 0),
		show_topbar: false,
	},
	steps: [],
	feedbacks: [
		{
			feedbackId: 'isScheduled',
			options: {},
			style: {
				// The style property is only valid for 'boolean' feedbacks, and defines the style change it will have.
				color: combineRgb(67, 67, 67),
				bgcolor: combineRgb(255, 195, 0),
				text: 'Broadcast\nScheduled',
			},
		},
		{
			feedbackId: 'isLive',
			options: {},
			style: {
				// The style property is only valid for 'boolean' feedbacks, and defines the style change it will have.
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(60, 140, 60),
				text: 'Broadcast\nLive',
			},
		},
		{
			feedbackId: 'isPaused',
			options: {},
			style: {
				// The style property is only valid for 'boolean' feedbacks, and defines the style change it will have.
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(255, 0, 0),
				text: 'Broadcast\nPaused',
			},
		},
		{
			feedbackId: 'isEnded',
			options: {},
			style: {
				// The style property is only valid for 'boolean' feedbacks, and defines the style change it will have.
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(70, 60, 140),
				text: 'Broadcast\nEnded',
			},
		},
	],
}

// Button face text follows the module's Language setting, because that is what an
// operator reads on the hardware. Action, variable, feedback and preset *names* stay
// English -- they are developer-facing and match the rest of the Companion ecosystem.
const TEXT = {
	en: {
		viewers: 'Viewers',
		broadcast: 'Broadcast',
		status: 'Status',
		scheduled: 'Scheduled',
		live: 'Live',
		paused: 'Paused',
		ended: 'Ended',
	},
	sv: {
		viewers: 'Antal tittare',
		broadcast: 'Sändning',
		status: 'Status',
		scheduled: 'Före',
		live: 'Live',
		paused: 'Pausad',
		ended: 'Avslutad',
	},
}

// Which TEXT key each broadcast-state feedback paints onto the button.
const STATE_TEXT_KEY = {
	isScheduled: 'scheduled',
	isLive: 'live',
	isPaused: 'paused',
	isEnded: 'ended',
}

// Module API 2.0 replaced the per-preset 'category' string with an explicit list of
// sections, passed alongside the definitions. The ids below must match the keys above.
const structure = [
	{
		id: 'info',
		name: 'Info',
		definitions: ['connection_status', 'viewer_count', 'current_viewer_count', 'max_viewer_count', 'broadcast_state'],
	},
	{
		id: 'speakers',
		name: 'Speakers',
		definitions: ['clear_speaker'],
	},
	{
		id: 'chapters',
		name: 'Chapters',
		definitions: ['current_chapter', 'chapter_focus', 'chapter_up', 'chapter_down', 'chapter_trigger', 'clear_chapter'],
	},
	{
		id: 'broadcast',
		name: 'Broadcast',
		definitions: ['toggle_pause'],
	},
]

export async function UpdatePresets(self) {
	const t = TEXT[self.config?.language === 'sv' ? 'sv' : 'en']

	presets['viewer_count'].style.text = `${t.viewers}\n$(CyberCaster:viewers_current) / $(CyberCaster:viewers_max)`
	presets['broadcast_state'].style.text = `${t.broadcast}\n${t.status}`
	for (const feedback of presets['broadcast_state'].feedbacks) {
		const key = STATE_TEXT_KEY[feedback.feedbackId]
		if (key) feedback.style.text = `${t.broadcast}\n${t[key]}`
	}

	self.setPresetDefinitions(structure, presets)
}
