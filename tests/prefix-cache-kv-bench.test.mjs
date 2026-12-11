// The prefix-cache bench plugin, kv-work kind (S019): the digit dials, the test lane's length, engine build, tags, effects and the machine's probe and commit rules.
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
const kv = (await import('../agent-book-game/game/src/ui/benches/prefix-cache-kv.js')).default;
const { effects } = kv;
const { solve } = await import('../agent-book-game/game/src/engine/families/prefix-cache.js');

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { 'prefix-cache': json('data/ch2/cases/prefix-cache.json'), messages: json('data/ch2/cases/messages.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const bench = () => { const g = make(); g.reset(1, 'S019'); assert.equal(g.state.case.id, 'kv-work-4'); return g; };
// sets a dial to n with its wheels, one tap per unit of each place from the top down (an unset dial starts at 0)
const setDial = (g, f, n) => {
  for (let p = String(n).length - 1; p >= 0; p--) for (let i = 0; i < Math.floor(n / 10 ** p) % 10; i++) tap(g, `dial:${f}:${10 ** p}`);
  assert.equal(g.state.build[f], n);
};
const key = (g) => { const k = solve(g.state.case); setDial(g, 'withoutCache', k.withoutCache); setDial(g, 'withCache', k.withCache); };

test('the counters start unset: nothing travels until a dial is touched, and a placed value is real', () => {
  const g = bench();
  assert.deepEqual(g.state.build, { withoutCache: null, withCache: null, copy: null });
  assert.deepEqual(g.sent(), {});
  tap(g, 'dial:withCache:1');
  assert.deepEqual(g.sent(), { withCache: 1 });
});

test('dials: a wheel adds or takes its place value, never below 1 and never past its last wheel', () => {
  const g = bench();
  tap(g, 'dial:withCache:-100');
  assert.equal(g.state.build.withCache, 1, 'an unset dial taken down stops at 1, never 0');
  setDial(g, 'withoutCache', 90);
  tap(g, 'dial:withoutCache:-10', 'dial:withoutCache:1');
  assert.equal(g.state.build.withoutCache, 81);
  for (let i = 0; i < 11; i++) tap(g, 'dial:withoutCache:10000');
  assert.equal(g.state.build.withoutCache, 99999, 'five wheels: the top is 99,999');
  for (let i = 0; i < 11; i++) tap(g, 'dial:withCache:100');
  assert.equal(g.state.build.withCache, 999, 'three wheels: the top is 999');
  const ids = g.legal().map((a) => a.id);
  assert.ok(ids.includes('dial:withoutCache:10000') && !ids.includes('dial:withCache:1000'), 'the legal dials match the wheels');
  assert.equal(kv.act({ build: g.state.build }, 'dial:bogus:1'), false);
  assert.equal(kv.act({ build: g.state.build }, 'pick:add'), false);
});

test('key counters on both first-pass cases are accepted, with a K16 follow tag', () => {
  const g = bench();
  for (const [id, want] of [['kv-work-4', { withoutCache: 10, withCache: 4 }], ['kv-work-100', { withoutCache: 5050, withCache: 100 }]]) {
    assert.equal(g.state.case.id, id);
    assert.deepEqual(solve(g.state.case), want);
    key(g);
    assert.deepEqual(g.tags('send'), ['K16:follow']);
    g.act('send');
    assert.equal(g.state.result.ok, true);
    g.act('continue');
  }
  assert.ok(g.state.best['prefix-cache'] >= 1);
});

test('N squared is the tempting mistake: tagged violate, one lamp burnt, the retry is a new seed', () => {
  const g = bench();
  setDial(g, 'withoutCache', 16);
  setDial(g, 'withCache', 4);
  assert.deepEqual(g.tags('send'), ['K16:violate']);
  g.act('send');
  assert.equal(g.state.result.ok, false);
  assert.equal(g.state.lamps, 2);
  g.act('continue');
  assert.match(g.state.case.id, /retry/);
  assert.ok(Number.isInteger(g.state.case.positions));
  assert.deepEqual(g.state.build, { withoutCache: null, withCache: null, copy: null }, 'the new case starts with unset dials');
});

test('another wrong number carries no tag, and a counter left unset is wrong', () => {
  const g = bench();
  setDial(g, 'withoutCache', 11);
  setDial(g, 'withCache', 4);
  assert.deepEqual(g.tags('send'), []);
  const h = bench();
  setDial(h, 'withoutCache', 10);
  assert.deepEqual(h.tags('send'), []);
  h.act('send');
  assert.equal(h.state.result.ok, false);
});

test('a dial tags what it would give if tapped; the lane length carries no tag', () => {
  const g = bench();
  setDial(g, 'withCache', 4);
  setDial(g, 'withoutCache', 6);
  assert.deepEqual(g.tags('dial:withoutCache:10'), ['K16:violate'], '6 + 10 = 16 = 4 squared');
  assert.deepEqual(g.tags('dial:withoutCache:-1'), []);
  tap(g, 'dial:withoutCache:1', 'dial:withoutCache:1', 'dial:withoutCache:1');
  assert.deepEqual(g.tags('dial:withoutCache:1'), ['K16:follow'], '9 + 1 = 10 = 1+2+3+4');
  assert.deepEqual(g.tags('dial:copy:1'), []);
});

test('the test lane: an untouched or near length is refused with no lamp burnt; a length at least three away runs once', () => {
  const g = bench();
  tap(g, 'probe');
  assert.equal(g.state.probe.refused, 'same'); // no length set: the copy is the real state
  tap(g, 'dial:copy:1', 'dial:copy:1', 'dial:copy:1', 'dial:copy:1', 'probe'); // 4 = the real N
  assert.equal(g.state.probe.refused, 'same');
  tap(g, 'dial:copy:1', 'probe'); // 5 is one away
  assert.equal(g.state.probe.refused, 'near');
  assert.equal(g.state.lamps, 3);
  assert.equal(g.state.probes, 0);
  tap(g, 'dial:copy:1', 'dial:copy:1', 'probe'); // 7 is three away
  assert.deepEqual(g.state.probe.consequence, { positions: 7, withoutCache: 28, withCache: 7 });
  assert.equal(g.state.lamps, 2);
  assert.equal(g.state.probes, 1);
  assert.ok(!g.legal().some((a) => a.id === 'probe'), 'one what-if per case');
  assert.equal(g.state.case.positions, 4, 'the real case is untouched');
});

test('a counter keeps the probe slip; a change of the lane length wipes it', () => {
  const g = bench();
  setDial(g, 'copy', 9);
  tap(g, 'probe');
  assert.ok(g.state.probe.consequence);
  tap(g, 'dial:withoutCache:10', 'dial:withCache:1');
  assert.ok(g.state.probe, 'a counter moved: the slip stays');
  tap(g, 'dial:copy:1');
  assert.equal(g.state.probe, null);
});

test('ruling lines name each counter right or wrong with K16', () => {
  const g = bench();
  setDial(g, 'withoutCache', 16);
  setDial(g, 'withCache', 4);
  g.act('send');
  const lines = effects({ case: g.state.case, build: g.state.build }, g.state.result.consequence, g.state.result.left);
  assert.equal(lines.length, 2);
  assert.ok(lines.every((l) => l.includes('K16')));
  assert.match(lines[0], /Without a KV cache: you got 16; it should be 10/);
  assert.match(lines[1], /With a KV cache: 4 \(K16\)\. Right\./);
  const u = bench();
  setDial(u, 'withCache', 4);
  u.act('send');
  const unset = effects({ case: u.state.case, build: u.state.build }, u.state.result.consequence, u.state.result.left);
  assert.match(unset[0], /counter not set; it should be 10/);
  assert.deepEqual(effects({ case: g.state.case, build: g.state.build }, null, null), [], 'no ruling, no lines');
});
