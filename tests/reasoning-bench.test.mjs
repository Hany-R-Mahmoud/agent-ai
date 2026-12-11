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

test('the S026 kinds (edit, trim) get no moves until part b lands', () => {
  const e = caseOf('bind-edit-m3');
  assert.deepEqual(plugin.init(e), {});
  assert.deepEqual(plugin.legal({ case: e, build: {}, held: null }), []);
});
