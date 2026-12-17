/**
 * The variables this module publishes. Also the allow-list for incoming data:
 * CyberCaster is free to add keys to its state object, and a key that is not
 * declared here must not reach setVariableValues() -- an undeclared variable is
 * not usable on a button, so it would only ever be invisible clutter.
 */
export const VariableDefinitions = {
	speaker: { name: 'Current speaker' },
	next_speaker: { name: 'Next speaker' },
	chapter: { name: 'Current chapter' },
	focused_chapter: { name: 'Focused chapter' },
	voting_url: { name: 'URL to voting graph' },
	qa_url: { name: 'URL to QA speakerscreen' },
	video_id: { name: 'CyberCaster video ID' },
	client_id: { name: 'CyberCaster client ID' },
	viewers_current: { name: 'Number of viewers right now' },
	viewers_max: { name: 'Maximum number of viewers' },
	player_message: { name: 'Message in online player' },
	broadcast_state: { name: 'Broadcast state' },
}

export const VariableIds = Object.keys(VariableDefinitions)

/**
 * Pull the declared variables out of one message from CyberCaster.
 *
 * @param {unknown} item a parsed message, which is only trusted to be JSON
 * @returns {{ values: Record<string, string | number | boolean>, ignored: string[] } | undefined}
 *   undefined if the message is not a plain object, so the caller can say so
 */
export function pickDeclaredVariables(item) {
	if (typeof item !== 'object' || item === null || Array.isArray(item)) {
		return undefined
	}

	const values = {}
	const ignored = []

	for (const [key, value] of Object.entries(item)) {
		if (!Object.hasOwn(VariableDefinitions, key)) {
			ignored.push(key)
		} else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
			values[key] = value
		} else {
			// null, an object, an array: nothing a button can render.
			ignored.push(key)
		}
	}

	return { values, ignored }
}

export async function UpdateVariableDefinitions(self) {
	self.setVariableDefinitions(VariableDefinitions)
}
