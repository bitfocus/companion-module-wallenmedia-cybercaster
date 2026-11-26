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
