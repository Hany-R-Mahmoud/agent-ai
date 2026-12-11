// The cache-cost bench plugin (S023): moves, unset slots, tags, the ruling lines and the machine's probe rules. Written, not run (R43).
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
const { effects } = await import('../agent-book-game/game/src/ui/benches/cache-cost.js');
setStrings(json('i18n/en.json'));

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { 'cache-cost': json('data/ch2/cases/cache-cost.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const bench = () => { const g = make(); g.reset(1, 'S023'); assert.equal(g.state.case.id, 'cost-five-in-ttl'); return g; };

test('slots start unset, a put keeps the stamp in hand, pick and cancel keep the probe slip', () => {
  const g = bench();
  assert.deepEqual(g.state.build.stamps, [null, null, null, null, null]);
  tap(g, 'pick:write', 'put:0', 'put:1');
  assert.deepEqual(g.state.build.stamps, ['write', 'write', null, null, null]);
  tap(g, 'pick:read', 'put:2', 'put:3', 'put:4', 'cancel');
  assert.deepEqual(g.state.build.stamps, ['write', 'write', 'read', 'read', 'read']);
  tap(g, 'probe');
  assert.equal(g.state.lamps, 2);
  tap(g, 'pick:plain', 'cancel');
  assert.ok(g.state.probe, 'pick and cancel change nothing, the slip stays');
  tap(g, 'lift:0');
  assert.equal(g.state.probe, null, 'a lifted stamp changes the rail');
});

test('K18 and K19 tags: read with nothing stored violates, write while live violates, the key follows', () => {
  const g = bench();
  tap(g, 'pick:read');
  assert.deepEqual(g.tags('put:0'), ['K18:violate']);
  g.reset(1, 'S023');
  tap(g, 'pick:write', 'put:0');
  assert.deepEqual(g.tags('put:1'), ['K19:violate']);
  tap(g, 'put:1');
  g.reset(1, 'S023');
  tap(g, 'pick:write', 'put:0', 'pick:read', 'put:1', 'put:2', 'put:3', 'put:4');
  assert.deepEqual(g.tags('send'), ['K18:follow', 'K19:follow']);
});

test('three probes, an unset slot is wrong and a wrong commit burns one lamp', () => {
  const g = bench();
  assert.equal(g.legal().some((a) => a.id === 'probe'), true);
  tap(g, 'probe', 'probe');
  assert.equal(g.state.lamps, 1);
  assert.equal(g.legal().some((a) => a.id === 'probe'), false, 'a probe never burns the last lamp');
  tap(g, 'send');
  assert.equal(g.state.result.ok, false);
  assert.equal(g.state.lamps, 0);
});

test('ruling lines: one per request, then the player\'s till and the key\'s till (a one-use prefix shows the net loss)', () => {
  const g = make();
  g.reset(1, 'S023');
  tap(g, 'pick:write', 'put:0', 'put:1', 'pick:read', 'put:2', 'put:3', 'put:4', 'send');
  const lines = effects({ case: g.state.case, build: g.state.build }, g.state.result.consequence, g.state.result.left);
  assert.equal(lines.length, g.state.case.requests.length + 2);
  assert.match(lines[1], /you stamped write, the key says read/);
  const single = { ...g.state.case, requests: [{ minute: 0, newTokens: 500 }] };
  const k = effects({ case: single, build: { stamps: ['write'] } }, null, []);
  assert.match(k.at(-1), /net loss of 2,500/);
});
