// The cache-share bench plugin (S021): needles, the test stack's moves, engine build, tags, effects and the machine's probe and commit rules. Written, not run (R43).
// Needs `node tools/build-data.mjs` run first.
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
const { effects } = await import('../agent-book-game/game/src/ui/benches/cache-share.js');

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { 'cache-share': json('data/ch2/cases/cache-share.json'), messages: json('data/ch2/cases/messages.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const bench = () => { const g = make(); g.reset(1, 'S021'); assert.equal(g.state.case.id, 'share-kimi-baseline'); return g; };

test('needles start unset, a placed 0 is sent, the copy always travels', () => {
  const g = bench();
  assert.deepEqual(g.sent(), { copy: { cachedTokens: 768, requestsWithHit: 2, requestsWithMiss: 0, requests: 3 } });
  tap(g, 'needle:cache:-10');
  assert.equal(g.sent().cachePercent, 0);
  tap(g, 'needle:cache:10', 'needle:cache:0.1', 'needle:cache:0.1');
  assert.equal(g.sent().cachePercent, 10.2);
});

test('key build on the three first-pass cases is accepted, with K17:follow', () => {
  const g = bench();
  tap(g, 'needle:cache:10', 'needle:cache:0.1', ...Array(10).fill('needle:hit:10'));
  assert.deepEqual(g.tags('send'), ['K17:follow']);
  g.act('send');
  assert.equal(g.state.result.ok, true);
});

test('Cache% needle on the Hit% reading is K17:violate and wrong', () => {
  const g = bench();
  tap(g, ...Array(10).fill('needle:cache:10'));
  assert.ok(g.tags('needle:cache:10').length >= 0);
  assert.ok(g.tags('send').includes('K17:violate'));
  g.act('send');
  assert.equal(g.state.result.ok, false);
  assert.equal(g.state.lamps, 2);
});

test('the sliding-window case has no Hit needle and no stamps', () => {
  const g = make();
  g.reset(1, 'S021');
  g.state.caseIdx = 2; // the machine walks the cases in order; start the third directly for this check
  const c = json('data/ch2/cases/cache-share.json').cases.find((x) => x.id === 'share-sliding-window');
  g.state.case = c;
  g.state.build = { cachePercent: null, hitPercent: null, cached: c.cachedTokens, stamps: null };
  const ids = g.legal().map((a) => a.id);
  assert.ok(ids.includes('needle:cache:1'));
  assert.ok(!ids.some((i) => i.startsWith('needle:hit') || i.startsWith('pick:')));
  assert.equal(g.act('needle:hit:10'), false);
});

test('an untouched copy is refused with no lamp burnt; a slid copy burns one and reads its own gauges', () => {
  const g = bench();
  g.act('probe');
  assert.equal(g.state.probe.refused, 'same');
  assert.equal(g.state.lamps, 3);
  assert.equal(g.state.probes, 0);
  tap(g, 'cached:1000');
  g.act('probe');
  assert.equal(g.state.lamps, 2);
  assert.equal(g.state.probe.consequence.cachePercent, 23.4);
  assert.equal(g.state.probe.consequence.hitPercent, 100);
});

test('restamp and scissors: tool stays in hand, a move wipes the probe slip, pick and cancel keep it', () => {
  const g = bench();
  tap(g, 'pick:miss', 'put:miss:2');
  assert.deepEqual(g.state.build.stamps, ['hit', 'hit', 'miss']);
  assert.equal(g.state.held.tool, 'miss');
  g.act('probe');
  assert.equal(g.state.probe.consequence.hitPercent, 66.7);
  tap(g, 'cancel');
  assert.equal(g.state.held, null);
  tap(g, 'pick:remove', 'put:remove:0');
  assert.deepEqual(g.state.build.stamps, ['hit', 'miss']);
});

test('the cached total stays between 0 and the input tokens', () => {
  const g = bench();
  for (let i = 0; i < 20; i += 1) g.act('cached:1000');
  assert.equal(g.state.build.cached, 7567);
  for (let i = 0; i < 20; i += 1) g.act('cached:-1000');
  assert.equal(g.state.build.cached, 0);
});

test('ruling lists each needle right or wrong with the key and its reason', () => {
  const g = bench();
  tap(g, 'needle:cache:10', 'needle:cache:0.1');
  g.act('send');
  const lines = effects({ case: g.state.case, build: g.state.build }, g.state.result.consequence, g.state.result.left);
  assert.equal(lines.length, 2);
  assert.match(lines[0], /Right\.$/);
  assert.match(lines[1], /not set/);
});
