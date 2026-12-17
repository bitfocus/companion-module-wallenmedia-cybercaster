/**
 * Framing for the CyberCaster TCP link.
 *
 * TCP does not keep message boundaries, and CyberCaster writes bare
 * `JSON.stringify(...)` with no delimiter of its own. So a chunk off the socket is
 * not a message: two updates sent close together arrive concatenated in one chunk,
 * and a long one -- an agenda item, a voting URL -- is split across two. Parsing
 * the chunk directly throws on both, which silently drops the update and leaves
 * the variables and feedbacks showing stale state.
 *
 * This scans for balanced top-level JSON values instead and keeps whatever tail is
 * still incomplete for the next chunk. Anything between values is skipped, so a
 * CyberCaster that separates messages with '\n' (asked for in
 * tickets/CyberCaster-UI/2026-12-17-delimit-companion-messages.md) works here
 * unchanged, and gains the ability to resync after a corrupt message.
 */

/**
 * Hard cap on an unfinished message. Reached only if the stream is corrupt -- an
 * unbalanced brace means the scanner never completes a value and the tail grows
 * forever. Real messages are a few hundred bytes.
 */
export const MAX_BUFFER_LENGTH = 1024 * 1024

export class MessageBuffer {
	#buffer = ''

	/** Drop any partial message. Call when a connection opens or closes. */
	clear() {
		this.#buffer = ''
	}

	/**
	 * @param {string} chunk text received from the socket
	 * @returns {{ messages: string[], overflow: boolean }} complete messages in
	 *   arrival order, and whether a partial message was discarded for size
	 */
	push(chunk) {
		this.#buffer += chunk

		const messages = []
		let consumed = 0 // everything before this has been emitted or skipped
		let start = -1 // where the value being scanned began, -1 between values
		let depth = 0
		let inString = false
		let escaped = false

		for (let i = 0; i < this.#buffer.length; i++) {
			const char = this.#buffer[i]

			if (inString) {
				if (escaped) escaped = false
				else if (char === '\\') escaped = true
				else if (char === '"') inString = false
				continue
			}

			if (start === -1) {
				// Between values. Only an object or an array starts one; whitespace,
				// a '\n' delimiter and any other stray byte are skipped.
				if (char === '{' || char === '[') {
					start = i
					depth = 1
				} else {
					consumed = i + 1
				}
				continue
			}

			if (char === '"') {
				inString = true
			} else if (char === '{' || char === '[') {
				depth++
			} else if (char === '}' || char === ']') {
				depth--
				if (depth === 0) {
					messages.push(this.#buffer.slice(start, i + 1))
					consumed = i + 1
					start = -1
				}
			}
		}

		this.#buffer = this.#buffer.slice(consumed)

		if (this.#buffer.length > MAX_BUFFER_LENGTH) {
			this.#buffer = ''
			return { messages, overflow: true }
		}

		return { messages, overflow: false }
	}
}

/**
 * A copy of `text` short enough to put in a log line.
 *
 * @param {string} text
 * @param {number} [limit]
 */
export function shorten(text, limit = 200) {
	const oneLine = text.replace(/\s+/g, ' ').trim()
	return oneLine.length > limit ? `${oneLine.slice(0, limit)}...` : oneLine
}
