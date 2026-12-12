// The reasoning bench plugin, part a (S016 passback): tap-pick and tap-drop moves, flips on the copy, K21 and K22 tags, engine build, probe and ruling lines. Written, not run (R43).
// Needs `node tools/build-data.mjs` run first. Retry and review draws need the engine's generate() to accept the machine's 'review' and 'retry' tags (see docs/worker-notes/bench-reasoning.md).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { createGame } = await import('../agent-book-game/game/src/game.js');
const { setStrings } = await import('../agent-book-game/game/src/i18n.js');
setStrings(json('i18n/en.json'));
const plugin = (await import('../agent-book-game/game/src/ui/benches/reasoning.js')).default;
const { effects } = await import('../agent-book-game/game/src/ui/benches/reasoning.js');
const engine = await import('../agent-book-game/game/src/engine/families/reasoning.js');

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { reasoning: json('data/ch2/cases/reasoning.json'), messages: json('data/ch2/cases/messages.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const bench = () => { const g = make(); g.reset(1, 'S016'); assert.equal(g.state.case.id, 'think-deepseek-tools-full'); return g; };
const caseOf = (id) => json('data/ch2/cases/reasoning.json').cases.find((c) => c.id === id);

test('the door starts unset, the copy starts as the real capsule, a drop is legal only with the capsule in hand', () => {
  const g = bench();
  assert.equal(g.state.build.outcome, null);
  assert.deepEqual(g.state.build.copy, { requestHasTools: true, reasoningPassedBack: 'full' });
  assert.equal(g.act('door:ok'), false);
  tap(g, 'pick:capsule');
  assert.equal(g.act('pick:capsule'), false);
  tap(g, 'door:ok');
  assert.equal(g.state.held, null);
  assert.equal(g.state.build.outcome, 'ok');
  assert.deepEqual(g.sent(), { outcome: 'ok', copy: g.state.build.copy });
});

test('an untouched copy is refused with no lamp; a flipped copy burns one and shows its own door, never the real one', () => {
  const g = bench();
  tap(g, 'probe');
  assert.deepEqual(g.state.probe, { refused: 'same' });
  assert.equal(g.state.lamps, 3);
  tap(g, 'flip:requestHasTools');
  assert.equal(g.state.build.copy.requestHasTools, false);
  tap(g, 'probe');
  assert.deepEqual(g.state.probe.consequence, { outcome: 'ignored_by_service' });
  assert.equal(g.state.lamps, 2);
  assert.equal(g.act('flip:reasoningPassedBack'), true); // a changed copy wipes the probe slip
  assert.equal(g.state.probe, null);
});

test('flip cycles each part through its own menu and back to the real value', () => {
  for (const id of ['think-glm-preserved-reordered', 'think-claude-no-signature', 'think-qwen-tool-as-user']) {
    const c = caseOf(id);
    const ctx = { case: c, build: plugin.init(c), held: null, fam: engine };
    const before = structuredClone(ctx.build.copy);
    const fields = Object.keys(before);
    for (const f of fields) {
      const n = engine.menuOf(c)[f].length;
      for (let i = 0; i < n; i += 1) assert.equal(plugin.act(ctx, `flip:${f}`), true);
    }
    assert.deepEqual(ctx.build.copy, before, id);
  }
});

test('K22 and K21 tags follow each placed door; the key door follows, the gate on a missing cloud and the tool bell on a user-role result violate', () => {
  const g = bench();
  tap(g, 'pick:capsule');
  assert.deepEqual(g.tags('door:ok'), ['K22:follow']);
  assert.deepEqual(g.tags('door:error_400'), []);
  const m = caseOf('think-deepseek-tools-missing');
  const ctx = { case: m, build: plugin.init(m), held: null, fam: engine };
  ctx.build.outcome = 'ok';
  assert.deepEqual(plugin.tags({ ...ctx, build: structuredClone(ctx.build) }, 'send'), ['K22:violate']);
  const q = caseOf('think-qwen-tool-as-user');
  const qc = { case: q, build: plugin.init(q), held: null, fam: engine };
  assert.deepEqual(plugin.tags(qc, 'door:read_as_tool_feedback'), ['K21:violate']);
  assert.deepEqual(plugin.tags(qc, 'door:may_be_read_as_new_query'), ['K21:follow']);
});

test('the ruling line names the door and its rule', () => {
  const c = caseOf('think-qwen-tool-as-user');
  const build = { ...plugin.init(c), outcome: 'read_as_tool_feedback' };
  const [line] = effects({ case: c, build }, null, []);
  assert.match(line, /Tool bell/);
  assert.match(line, /Question slip/);
  assert.match(line, /K21/);
  assert.match(effects({ case: c, build: plugin.init(c) }, null, [])[0], /not set/);
  assert.equal(effects({ case: c, build }, null).length, 0);
});

// ---- part b: S026 prefix-binding (edit and trim)
const bindBench = () => { const g = make(); g.reset(1, 'S026'); assert.equal(g.state.case.id, 'bind-edit-system'); return g; };
const ctxOf = (id) => { const c = caseOf(id); return { case: c, build: plugin.init(c), held: null, fam: engine }; };

test('S026 edit: cracks and door start unset, taps toggle blocks in order, a drop needs the capsule in hand', () => {
  const g = bindBench();
  assert.deepEqual(g.state.build, { invalidated: null, result: null, copy: { change: 'system' } });
  assert.equal(g.act('door:ok'), false);
  tap(g, 'crack:T3', 'crack:T1', 'crack:T3');
  assert.deepEqual(g.state.build.invalidated, ['T1']);
  tap(g, 'pick:capsule', 'door:error_400');
  assert.equal(g.state.held, null);
  assert.deepEqual(g.sent(), { invalidated: ['T1'], result: 'error_400', copy: { change: 'system' } });
});

test('S026 edit: an untouched copy is refused with no lamp; a moved pin burns one and shows the copy\'s own cracks', () => {
  const g = bindBench();
  tap(g, 'probe');
  assert.deepEqual(g.state.probe, { refused: 'same' });
  assert.equal(g.state.lamps, 3);
  tap(g, 'pin:m3', 'probe');
  assert.deepEqual(g.state.probe.consequence, { change: 'm3', invalidated: ['T3', 'T4', 'T5'], result: 'error_400' });
  assert.equal(g.state.lamps, 2);
  // de8abcd: the game's act answers true for every handled tap; a move that changes nothing ('same' from the plugin) keeps the probe slip.
  assert.equal(g.act('pin:m3'), true);
  assert.equal(g.state.probe.consequence.change, 'm3');
  assert.equal(g.act('pin:append'), true); // a changed copy wipes the probe slip
  assert.equal(g.state.probe, null);
  const m = ctxOf('bind-edit-system');
  assert.equal(plugin.act(m, 'pin:append'), true);
  assert.equal(plugin.act(m, 'pin:append'), 'same');
});

test('S026 edit: only the pinned block cracked is the K23 trap; the key build follows', () => {
  const m = ctxOf('bind-edit-m3');
  for (const id of ['crack:T3', 'pick:capsule', 'door:discard_invalidated_and_continue']) plugin.act(m, id);
  assert.deepEqual(plugin.tags(m, 'send'), ['K23:violate']);
  for (const id of ['crack:T4', 'crack:T5']) plugin.act(m, id);
  assert.deepEqual(plugin.tags(m, 'send'), ['K23:follow']);
  const [cracks, door] = effects({ case: m.case, build: m.build }, null, []);
  assert.match(cracks, /T3, T4, T5\. Right \(K23\)/);
  assert.match(door, /Right \(K23\)/);
  const wrong = effects({ case: m.case, build: plugin.init(m.case) }, null, []);
  assert.match(wrong[0], /you chose none; the edit cracks T3, T4, T5/);
  assert.match(wrong[1], /not set/);
});

test('S026 trim: tray unset, cuts toggle on the copy only, a middle-cut tray accepted violates', () => {
  const t = ctxOf('trim-drop-middle');
  assert.deepEqual(t.build, { allowed: null, copy: { removed: ['T3'] } });
  assert.equal(plugin.act(t, 'pick:rack'), 'same');
  assert.equal(plugin.act(t, 'tray:yes'), true);
  assert.deepEqual(plugin.tags(t, 'send'), ['K23:violate']);
  assert.equal(plugin.act(t, 'tray:no'), true);
  assert.deepEqual(plugin.tags(t, 'send'), ['K23:follow']);
  plugin.act(t, 'cut:T1');
  plugin.act(t, 'cut:T3');
  assert.deepEqual(t.build.copy.removed, ['T1']);
  assert.equal(engine.consequence(t.case, plugin.engineBuild(t)).allowed, true);
  assert.match(effects({ case: t.case, build: { ...t.build, allowed: true } }, null, [])[0], /you chose the accepted tray; it should be the refused tray \(K23\)/);
});

test('S026 legal moves: blocks and lane pins or cuts, the pick, and doors or trays only with the piece in hand', () => {
  const e = ctxOf('bind-edit-m3');
  const ids = (c) => plugin.legal(c).map((a) => a.id);
  assert.equal(ids(e).filter((i) => i.startsWith('crack:')).length, 5);
  assert.equal(ids(e).filter((i) => i.startsWith('pin:')).length, 8);
  assert.ok(!ids(e).some((i) => i.startsWith('door:')));
  assert.equal(ids({ ...e, held: { piece: 'capsule' } }).filter((i) => i.startsWith('door:')).length, 3);
  const t = ctxOf('trim-drop-all');
  assert.equal(ids({ ...t, held: { piece: 'rack' } }).filter((i) => i.startsWith('tray:')).length, 2);
  assert.equal(ids(t).filter((i) => i.startsWith('cut:')).length, 5);
});
