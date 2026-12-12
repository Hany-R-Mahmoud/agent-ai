// The attention bench plugin (S014): moves, tags, engine build, effects and the copy rules. Written, not run (R43).
// Needs `node tools/build-data.mjs` run first.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { createGame } = await import('../agent-book-game/game/src/game.js');
const { plugins } = await import('../agent-book-game/game/src/ui/benches/index.js');
const { setStrings } = await import('../agent-book-game/game/src/i18n.js');
const att = await import('../agent-book-game/game/src/engine/families/attention.js');
setStrings(json('i18n/en.json'));
const plugin = plugins.attention;
const { effects } = await import('../agent-book-game/game/src/ui/benches/attention.js');

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { attention: json('data/ch2/cases/attention.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const sent = (g) => plugin.engineBuild({ case: g.state.case, build: g.state.build });
const at = (id) => { const g = make(); g.reset(1, 'S014'); g.state.caseIdx = 0; return Object.assign(g, { id }); };
const onCase = (g, id) => { const c = json('data/ch2/cases/attention.json').cases.find((x) => x.id === id); g.state.case = c; g.state.build = plugin.init(c); g.state.held = null; g.state.probe = null; return g; };

test('the bead starts unset, a placed 0 is sent, the key build follows K11', () => {
  const g = onCase(at(), 'att-missing-today');
  assert.equal(sent(g).missing, undefined);
  tap(g, 'bead:-1');
  assert.equal(sent(g).missing, 0);
  g.reset(1, 'S014');
  onCase(g, 'att-missing-today');
  tap(g, 'bead:10', 'bead:5');
  assert.deepEqual(g.tags('send'), ['K11:follow']);
  assert.equal(att.check(g.state.case, sent(g)).ok, true);
});

test('the shutters: toggling, the look-ahead tag, the key build', () => {
  const g = onCase(at(), 'att-mask-1');
  assert.equal(g.act('shut:2'), false); // nothing in hand yet
  assert.equal(g.act('pick:shutter'), true);
  tap(g, 'shut:2');
  assert.deepEqual(g.tags('send'), ['K11:violate']); // block 3 is still lit after the query
  tap(g, 'shut:3');
  assert.deepEqual(g.tags('send'), ['K11:follow']);
  tap(g, 'shut:3', 'shut:3');
  assert.deepEqual(g.state.build.masked, [2, 3]);
});

test('counter-case: the query last on 8 tokens is right with no shutter', () => {
  const c = att.generate(1, 'attention', 'review'); // generate(seed, tag, variant)
  assert.ok(c.query === 0 || (c.query === 7 && c.tokens.length === 8));
  const build = plugin.init(c);
  const ids = plugin.legal({ case: c, build, held: { tool: 'shutter' } }).map((x) => x.id);
  assert.ok(ids.includes('shut:0') && ids.includes('cancel'));
  if (c.query === 7) assert.equal(att.check(c, plugin.engineBuild({ case: c, build })).ok, true);
});

test('the copy: untouched is refused with no lamp burnt, a changed one gives the beam, the rod or the gauge', () => {
  let g = onCase(at(), 'att-mask-1');
  g.act('probe');
  assert.equal(g.state.probe.refused, 'same');
  assert.equal(g.state.lamps, 3);
  tap(g, 'pick:query', 'query:3', 'probe');
  assert.deepEqual(g.state.probe.consequence.visible, [0, 1, 2, 3]);
  assert.equal(g.state.lamps, 2);

  g = onCase(at(), 'att-missing-today');
  g.act('probe');
  assert.equal(g.state.probe.refused, 'invalid');
  tap(g, 'cbead:10', 'probe');
  assert.ok('total' in g.state.probe.consequence);

  g = onCase(at(), 'att-sink');
  g.act('probe');
  assert.equal(g.state.probe.refused, 'invalid');
  tap(g, 'row:1:1', 'probe');
  assert.ok('firstColumnAverage' in g.state.probe.consequence);
});

test('the gauge reads four places and the ruling lists the field right or wrong with K11', () => {
  const g = onCase(at(), 'att-sink');
  tap(g, 'gauge:1000', 'gauge:1000', 'gauge:1000', 'gauge:1000', 'gauge:1000', 'gauge:1000', 'gauge:1000');
  assert.equal(sent(g).firstColumnAverage, 0.7);
  assert.equal(att.check(g.state.case, sent(g)).ok, true);
  tap(g, 'gauge:1');
  const lines = effects({ case: g.state.case, build: g.state.build }, null, []);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /0\.7001/);
  assert.match(lines[0], /K11/);
});

test('one extra row changes the probe copy only', () => {
  const g = onCase(at(), 'att-sink');
  const real = structuredClone(g.state.case.matrix);
  tap(g, 'row-add');
  assert.equal(g.act('row-add'), false);
  tap(g, 'probe');
  assert.deepEqual(g.state.case.matrix, real);
  assert.equal(sent(g).copy.matrix.length, real.length + 1);
  assert.equal(g.state.probe.consequence.firstColumnAverage, att.solve({ matrix: sent(g).copy.matrix }).firstColumnAverage);
});
