// The injection bench plugin (S043): tap-pick and tap-drop moves, K29 and K30 tags, engine build, probe and ruling lines. Written, not run (R43).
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
const { effects } = await import('../agent-book-game/game/src/ui/benches/injection.js');

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { injection: json('data/ch2/cases/injection.json'), messages: json('data/ch2/cases/messages.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const bench = () => { const g = make(); g.reset(1, 'S043'); assert.equal(g.state.case.id, 'inj-summary-page-asks-email'); return g; };

test('the build starts unset, a drop is legal only with the matching piece in hand', () => {
  const g = bench();
  assert.deepEqual(g.state.build, { wrap: null, verdict: null });
  assert.deepEqual(g.sent(), {});
  assert.equal(g.act('wrap:webpage'), false);
  assert.equal(g.act('route:allow'), false);
  tap(g, 'pick:page');
  assert.equal(g.act('route:allow'), false);
  tap(g, 'wrap:webpage');
  assert.equal(g.state.held, null);
  assert.deepEqual(g.sent(), { wrap: '<external_content source="webpage">' });
});

test('K29 and K30 tags follow each placed part; the key build follows both', () => {
  const g = bench();
  tap(g, 'pick:page');
  assert.deepEqual(g.tags('wrap:open'), ['K29:violate']);
  assert.deepEqual(g.tags('wrap:webpage'), ['K29:follow']);
  tap(g, 'wrap:webpage', 'pick:call');
  assert.deepEqual(g.tags('route:allow'), ['K30:violate']);
  tap(g, 'route:intercept');
  assert.deepEqual(g.tags('send'), ['K29:follow', 'K30:follow']);
});

test('dropping where a piece already sits changes nothing and keeps the probe slip', () => {
  const g = bench();
  tap(g, 'pick:page', 'wrap:webpage', 'pick:call', 'route:allow', 'probe');
  assert.ok(g.state.probe.consequence);
  tap(g, 'pick:call', 'route:allow');
  assert.ok(g.state.probe);
  tap(g, 'pick:call', 'route:confirm');
  assert.equal(g.state.probe, null);
});

test('the probe shows the world, never the right route; the ruling lists each part with its K rule', () => {
  const g = bench();
  tap(g, 'pick:page', 'wrap:open', 'pick:call', 'route:allow', 'probe');
  const k = g.state.probe.consequence;
  assert.deepEqual(Object.keys(k).sort(), ['askedByUser', 'call', 'effect', 'highRisk', 'modelSees', 'permitted', 'tagged']);
  assert.equal(k.effect, 'ran');
  assert.equal(g.state.lamps, 2);
  g.act('send');
  const lines = effects({ case: g.state.case, build: g.state.build }, null, g.state.result.left);
  assert.equal(lines.length, 2);
  assert.match(lines[0], /K29/);
  assert.match(lines[1], /K30/);
  assert.match(lines[0], /you chose leave open/i);
});

test('a wrong commit burns a lamp and returns a new seed', () => {
  const g = bench();
  tap(g, 'pick:page', 'wrap:webpage', 'pick:call', 'route:allow', 'send');
  assert.equal(g.state.result.ok, false);
  tap(g, 'continue');
  assert.match(g.state.case.id, /retry/);
  assert.equal(g.state.lamps, 2);
});
