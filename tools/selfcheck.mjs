#!/usr/bin/env node
/**
 * Self-check for the CyberCaster module.
 *
 * Companion's own module-checks validate the manifest and build the package, but they
 * never construct the module or run a callback. This does, against the real InstanceBase
 * from @companion-module/base, so that:
 *
 *   - adding a preset without listing it in a section is caught. Module API 2.0 split
 *     presets into a definition and a section listing; miss the second edit and the
 *     preset silently never appears in Companion, with no error anywhere.
 *
 *   - a breaking change in @companion-module/base shows up here in seconds instead of
 *     as a Companion restart loop whose error is only visible at 'verbose' log level.
 *     That is not hypothetical: base v2 changed setVariableDefinitions() to take an
 *     object rather than an array, and setPresetDefinitions() to take two arguments.
 *
 * Run with `yarn selfcheck`. Exits non-zero on failure so CI fails too.
 *
 * The live-connection section is skipped when nothing answers on the port, so this runs
 * unattended without a CyberCaster present.
 */
import net from 'node:net'
import ModuleInstance from '../src/main.js'

const LIVE_HOST = process.env.CYBERCASTER_HOST ?? '127.0.0.1'
const LIVE_PORT = Number(process.env.CYBERCASTER_PORT ?? 5000)

let failures = 0
const fail = (msg) => {
	failures++
	console.log(`  FAIL  ${msg}`)
}
const pass = (msg) => console.log(`  ok    ${msg}`)

process.on('uncaughtException', (e) => {
	console.log(`\nCRASH uncaughtException: ${e.message}`)
	process.exit(9)
})
process.on('unhandledRejection', (e) => {
	console.log(`\nCRASH unhandledRejection: ${e?.message ?? e}`)
	process.exit(9)
})

// A stand-in for the host. isInstanceContext() only requires a string id plus the
// _isInstanceContext marker, so the real InstanceBase accepts this and its own
// validation runs for real.
const captured = {}
const variableValues = {}
const context = {
	_isInstanceContext: true,
	id: 'selfcheck',
	label: 'CyberCaster',
	saveConfig: () => {},
	updateStatus: (status, message) => console.log(`        status -> ${status}${message ? ` (${message})` : ''}`),
	oscSend: () => {},
	recordAction: () => {},
	setActionDefinitions: (a) => (captured.actions = a),
	subscribeActions: () => {},
	unsubscribeActions: () => {},
	setFeedbackDefinitions: (f) => (captured.feedbacks = f),
	unsubscribeFeedbacks: () => {},
	checkFeedbacks: () => {},
	checkAllFeedbacks: () => {},
	checkFeedbacksById: () => {},
	setPresetDefinitions: (structure, presets) => (captured.presets = { structure, presets }),
	setCompositeElementDefinitions: () => {},
	setVariableDefinitions: (v) => (captured.variables = v),
	setVariableValues: (v) => Object.assign(variableValues, v),
	getVariableValue: (id) => variableValues[id],
}

console.log('\nUnconfigured start')
const inst = new ModuleInstance(context)
await inst.init({})
if (inst.connection === undefined) pass('no socket opened before host/port are set')
else fail('a socket was opened with no configuration')

console.log('\nDefinition shapes (module API 2.0)')
const variables = captured.variables
if (variables && typeof variables === 'object' && !Array.isArray(variables)) {
	pass(`variables is an object (${Object.keys(variables).length} entries)`)
} else {
	fail('setVariableDefinitions was not given an object')
}
for (const [id, def] of Object.entries(variables ?? {})) {
	if (typeof def?.name !== 'string') fail(`variable ${id} has no name`)
}

const { structure, presets } = captured.presets ?? {}
if (Array.isArray(structure)) pass(`preset structure is an array (${structure.length} sections)`)
else fail('setPresetDefinitions was not given a structure array')
if (presets && !Array.isArray(presets)) pass(`preset definitions map has ${Object.keys(presets).length} entries`)
else fail('setPresetDefinitions was not given a definitions object')

for (const [id, def] of Object.entries(presets ?? {})) {
	if (def.type !== 'simple') fail(`preset ${id}: type is ${JSON.stringify(def.type)}, expected "simple"`)
	if ('category' in def) fail(`preset ${id}: still carries a v1 "category"`)
	if (!Array.isArray(def.steps)) fail(`preset ${id}: steps[] missing (required in v2)`)
	if (!Array.isArray(def.feedbacks)) fail(`preset ${id}: feedbacks[] missing (required in v2)`)
}

console.log('\nEvery preset reachable from a section')
const ids = Object.keys(presets ?? {})
const refs = (structure ?? []).flatMap((s) => (Array.isArray(s.definitions) ? s.definitions : []))
for (const id of ids) {
	if (!refs.includes(id)) fail(`preset "${id}" is defined but listed in no section -- it will not appear in Companion`)
}
for (const ref of refs) {
	if (!ids.includes(ref)) fail(`section references "${ref}", which is not a defined preset`)
}
for (const ref of refs) {
	if (refs.indexOf(ref) !== refs.lastIndexOf(ref)) fail(`preset "${ref}" is listed in more than one section`)
}
if (failures === 0) pass(`${ids.length} presets, ${refs.length} section references, all matched`)

console.log('\nFeedback ids referenced by presets exist')
const feedbackIds = Object.keys(captured.feedbacks ?? {})
for (const [id, def] of Object.entries(presets ?? {})) {
	for (const fb of def.feedbacks ?? []) {
		if (fb.feedbackId && !feedbackIds.includes(fb.feedbackId)) {
			fail(`preset "${id}" uses feedback "${fb.feedbackId}", which is not defined`)
		}
	}
}
console.log('\nAction ids referenced by presets exist')
const actionIds = Object.keys(captured.actions ?? {})
for (const [id, def] of Object.entries(presets ?? {})) {
	for (const step of def.steps ?? []) {
		for (const action of step.down ?? []) {
			if (action.actionId && !actionIds.includes(action.actionId)) {
				fail(`preset "${id}" uses action "${action.actionId}", which is not defined`)
			}
		}
	}
}
pass(`${actionIds.length} actions, ${feedbackIds.length} feedbacks, all preset references resolve`)

console.log('\nCallbacks while disconnected')
const defaultOptions = (def) => Object.fromEntries((def.options ?? []).map((o) => [o.id, o.default ?? '']))
for (const [id, def] of Object.entries(captured.actions ?? {})) {
	try {
		await def.callback({ actionId: id, options: defaultOptions(def) })
	} catch (e) {
		fail(`action ${id} threw with no connection: ${e.message}`)
	}
}
for (const [id, def] of Object.entries(captured.feedbacks ?? {})) {
	try {
		def.callback({ feedbackId: id, options: defaultOptions(def) })
	} catch (e) {
		fail(`feedback ${id} threw with no connection: ${e.message}`)
	}
}
pass('no action or feedback throws when nothing is connected')

console.log('\nFeedback definition shapes')
for (const [id, def] of Object.entries(captured.feedbacks ?? {})) {
	if ('label' in def) fail(`feedback ${id}: "label" is not a feedback property and is ignored -- use "description"`)
	if (typeof def.description !== 'string') fail(`feedback ${id}: no description, so the UI shows no explanatory text`)
	const value = def.callback({ feedbackId: id, options: {} })
	if (typeof value !== 'boolean') fail(`feedback ${id}: returned ${JSON.stringify(value)}, not a boolean`)
}
const { FeedbacksByVariable } = await import('../src/feedbacks.js')
for (const [variableId, triggered] of Object.entries(FeedbacksByVariable)) {
	if (!(variableId in (captured.variables ?? {})))
		fail(`FeedbacksByVariable names "${variableId}", which is not a variable`)
	for (const id of triggered) {
		if (!(id in (captured.feedbacks ?? {}))) fail(`FeedbacksByVariable names "${id}", which is not a feedback`)
	}
}
pass('feedbacks are described, return booleans, and the variable map resolves')

// TCP keeps no message boundaries and CyberCaster sends no delimiter, so a chunk
// is not a message. Both halves of that -- two messages in one chunk, one message
// across two chunks -- used to throw away the update silently.
console.log('\nMessage framing')
const { MessageBuffer } = await import('../src/protocol.js')
const framed = (chunks) => {
	const buffer = new MessageBuffer()
	return chunks.flatMap((chunk) => buffer.push(chunk).messages)
}
const framingCases = [
	['one message in one chunk', ['{"speaker":"Ada"}'], ['{"speaker":"Ada"}']],
	['two messages in one chunk', ['{"speaker":"Ada"}{"chapter":"1"}'], ['{"speaker":"Ada"}', '{"chapter":"1"}']],
	['one message split across chunks', ['{"spea', 'ker":"Ada"}'], ['{"speaker":"Ada"}']],
	['a split that lands mid-string', ['{"speaker":"Ad', 'a Lovelace"}'], ['{"speaker":"Ada Lovelace"}']],
	['braces inside a string', ['{"speaker":"a}b{c"}'], ['{"speaker":"a}b{c"}']],
	['an escaped quote inside a string', ['{"speaker":"say \\"hi\\""}'], ['{"speaker":"say \\"hi\\""}']],
	['newline-delimited messages', ['{"speaker":"Ada"}\n{"chapter":"1"}\n'], ['{"speaker":"Ada"}', '{"chapter":"1"}']],
	['an array message', ['[{"speaker":"Ada"},{"chapter":"1"}]'], ['[{"speaker":"Ada"},{"chapter":"1"}]']],
	[
		'an array split across three chunks',
		['[{"speaker"', ':"Ada"},{"chap', 'ter":"1"}]'],
		['[{"speaker":"Ada"},{"chapter":"1"}]'],
	],
	['a chunk ending between messages', ['{"speaker":"Ada"}{"chap'], ['{"speaker":"Ada"}']],
]
for (const [what, chunks, expected] of framingCases) {
	const got = framed(chunks)
	if (JSON.stringify(got) === JSON.stringify(expected)) pass(what)
	else fail(`${what}: got ${JSON.stringify(got)}, expected ${JSON.stringify(expected)}`)
}
const halfOpen = new MessageBuffer()
halfOpen.push('{"speaker":"Ada')
halfOpen.clear()
if (halfOpen.push('{"chapter":"1"}').messages.length === 1) pass('clear() drops a partial message')
else fail('clear() left a partial message in the buffer')

console.log('\nIncoming data reaches only declared variables')
inst.handleMessage('{"speaker":"Ada","viewers_current":42,"undeclared_key":"x"}')
if (variableValues.speaker === 'Ada' && variableValues.viewers_current === 42) pass('declared keys are applied')
else fail(`declared keys were not applied: ${JSON.stringify(variableValues)}`)
if (!('undeclared_key' in variableValues)) pass('an undeclared key never reaches setVariableValues')
else fail('an undeclared key reached setVariableValues')
inst.handleMessage('[{"chapter":"Opening"},{"next_speaker":"Grace"}]')
if (variableValues.chapter === 'Opening' && variableValues.next_speaker === 'Grace') pass('an array message is applied')
else fail('an array message was not applied')
for (const junk of ['"a bare string"', '42', 'null', '[1,2,3]', '{"speaker":{"name":"Ada"}}', '{not json}']) {
	try {
		inst.handleMessage(junk)
	} catch (e) {
		fail(`handleMessage threw on ${junk}: ${e.message}`)
	}
}
if (variableValues.speaker === 'Ada') pass('junk messages are survived and change nothing')
else fail(`a junk message overwrote a variable: speaker is ${JSON.stringify(variableValues.speaker)}`)

// The section above calls handleMessage() directly, which proves the parsing but
// not the plumbing. This runs the whole path -- TCPHelper, real chunk boundaries,
// real timing -- against a stub that writes the way CyberCaster does: bare
// JSON.stringify, no delimiter, a state dump on connect.
console.log('\nThrough a real socket, against a stub CyberCaster')
const socketValues = {}
const socketContext = {
	...context,
	setVariableValues: (v) => Object.assign(socketValues, v),
	getVariableValue: (id) => socketValues[id],
	updateStatus: () => {},
}

let stubSocket
const stub = net.createServer((socket) => {
	stubSocket = socket
	socket.write(JSON.stringify({ speaker: '', chapter: '', viewers_current: 0, broadcast_state: 200 }))
})
await new Promise((resolve) => stub.listen(0, '127.0.0.1', resolve))

const socketInst = new ModuleInstance(socketContext)
await socketInst.init({ host: '127.0.0.1', port: stub.address().port, language: 'en' })

const settle = (ms = 150) => new Promise((r) => setTimeout(r, ms))
const connected = await (async () => {
	for (let i = 0; i < 40; i++) {
		if (stubSocket) return true
		await settle(50)
	}
	return false
})()

if (!connected) {
	fail('the module never connected to the stub server')
} else {
	pass('connected, and the state dump on connect was accepted')

	// Each of these is one socket.write, i.e. one chunk as far as the module can tell.
	stubSocket.write('{"speaker":"Ada"}{"chapter":"Opening"}') // two in one chunk
	await settle()
	stubSocket.write('{"next_speaker":"Gr') // split across two chunks,
	await settle()
	stubSocket.write('ace"}') // with a real gap between them
	await settle()
	stubSocket.write('[{"viewers_current":12},{"viewers_max":40}]') // an array
	await settle()
	stubSocket.write('{"broadcast_state":300}\n{"player_message":"Hej"}\n') // delimited, as asked of CyberCaster
	await settle()
	stubSocket.write('{"qa_url":"https://x"}garbage{"voting_url":"https://y"}') // resync after junk
	await settle()

	const expected = {
		speaker: 'Ada',
		chapter: 'Opening',
		next_speaker: 'Grace',
		viewers_current: 12,
		viewers_max: 40,
		broadcast_state: 300,
		player_message: 'Hej',
		qa_url: 'https://x',
		voting_url: 'https://y',
	}
	for (const [id, want] of Object.entries(expected)) {
		if (socketValues[id] === want) pass(`${id} arrived as ${JSON.stringify(want)}`)
		else fail(`${id} is ${JSON.stringify(socketValues[id])}, expected ${JSON.stringify(want)}`)
	}
}

await socketInst.destroy()
await new Promise((resolve) => stub.close(resolve))

console.log('\nLanguage setting')
const { UpdatePresets } = await import('../src/presets.js')
const textFor = async (language) => {
	let got
	await UpdatePresets({ config: { language }, setPresetDefinitions: (_s, p) => (got = p) })
	return got['broadcast_state'].style.text
}
const [en, sv] = [await textFor('en'), await textFor('sv')]
if (en !== sv) pass(`en and sv differ (${JSON.stringify(en)} vs ${JSON.stringify(sv)})`)
else fail('the language setting makes no difference to preset text')
if ((await textFor(undefined)) === en) pass('an unset language falls back to English')
else fail('an unset language does not fall back to English')

const portIsOpen = (host, port) =>
	new Promise((resolve) => {
		const socket = net.connect({ host, port })
		const done = (result) => {
			socket.destroy()
			resolve(result)
		}
		socket.setTimeout(1000)
		socket.on('connect', () => done(true))
		socket.on('timeout', () => done(false))
		socket.on('error', () => done(false))
	})

console.log('\nLive connection')
if (await portIsOpen(LIVE_HOST, LIVE_PORT)) {
	await inst.configUpdated({ host: LIVE_HOST, port: LIVE_PORT, language: 'en' })
	await new Promise((r) => setTimeout(r, 1500))
	if (inst.connection?.isConnected) pass(`connected to CyberCaster at ${LIVE_HOST}:${LIVE_PORT}`)
	else fail(`${LIVE_HOST}:${LIVE_PORT} accepted a socket but the module did not report connected`)
	await inst.destroy()
	if (inst.connection === undefined) pass('destroy() closed the socket')
	else fail('destroy() left the socket in place')
} else {
	console.log(`  skip  nothing listening on ${LIVE_HOST}:${LIVE_PORT} -- live check skipped`)
	await inst.destroy()
}

console.log(failures === 0 ? '\nAll checks passed.\n' : `\n${failures} check(s) failed.\n`)
process.exit(failures === 0 ? 0 : 1)
