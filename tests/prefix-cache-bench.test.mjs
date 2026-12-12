// The prefix-cache bench plugin, strip kind (S020): the scissors, the test lane's moves, engine build, tags, effects and the machine's probe and commit rules.
// Written, not run (R43). Needs `node tools/build-data.mjs` run first.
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
const { effects } = await import('../agent-book-game/game/src/ui/benches/prefix-cache.js');
const { boundaries, solve } = await import('../agent-book-game/game/src/engine/families/prefix-cache.js');

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { 'prefix-cache': json('data/ch2/cases/prefix-cache.json'), messages: json('data/ch2/cases/messages.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const bench = () => { const g = make(); g.reset(1, 'S020'); assert.equal(g.state.case.id, 'cache-time-in-system'); return g; };
const cutAt = (g, at) => `seam:${boundaries(g.state.case).indexOf(at)}`;

test('the scissors start unset; only the copy travels until a seam is placed', () => {
  const g = bench();
  assert.equal(g.state.build.seam, null);
  assert.deepEqual(Object.keys(g.sent()), ['copy']);
  tap(g, 'seam:0'); // the very start of the strip: a placed 0 is a real answer
  assert.equal(g.sent().seam, 0);
});

test('key seam on the three first-pass cases is accepted, with a K12 to K14 follow tag', () => {
  const g = bench();
  for (const rule of ['K13', 'K14', 'K12']) {
    tap(g, cutAt(g, solve(g.state.case).firstChangeAtToken));
    assert.deepEqual(g.tags('send'), [`${rule}:follow`]);
    g.act('send');
    assert.equal(g.state.result.ok, true);
    g.act('continue');
  }
});

test('a seam after the first change is wrong and tagged violate; the retry is a new seed', () => {
  const g = bench();
  tap(g, `seam:${boundaries(g.state.case).length - 1}`);
  assert.deepEqual(g.tags('send'), ['K13:violate']);
  g.act('send');
  assert.equal(g.state.result.ok, false);
  assert.equal(g.state.lamps, 2);
  g.act('continue');
  assert.match(g.state.case.id, /retry/);
});

test('placing the scissors keeps the probe slip; a lane edit wipes it', () => {
  const g = bench();
  // d90f27a (E-07): a block added at 0 still changes the strip at token 0, like the real strip, so that probe is refused; undo (48f4251) moves it.
  tap(g, 'pick:add', 'add:0', 'probe');
  assert.equal(g.state.probe.refused, 'same');
  assert.equal(g.state.lamps, 3);
  tap(g, 'pick:drop', 'drop:0', 'pick:undo', 'undo:0', 'probe'); // the added block goes, the time stamp goes back to the old strip's
  assert.equal(g.state.lamps, 2);
  assert.equal(g.state.probe.consequence.firstChangeAtToken, 6510);
  tap(g, 'cancel', 'seam:1');
  assert.ok(g.state.probe);
  tap(g, 'pick:drop', 'drop:0');
  assert.equal(g.state.probe, null);
});

test('an untouched copy, and a change after the first change, are refused with no lamp burnt', () => {
  const g = bench();
  tap(g, 'probe');
  assert.equal(g.state.probe.refused, 'same');
  tap(g, 'pick:edit', 'edit:4', 'probe'); // the new message comes after the change at token 0: the copy reads the real strip's numbers
  assert.equal(g.state.probe.refused, 'same');
  assert.equal(g.state.lamps, 3);
  assert.equal(g.state.probes, 0);
});

test('lane moves: edit bumps a version, swap trades with the next block, drop keeps one block, add inserts', () => {
  const g = bench();
  const n = g.state.build.copy.length;
  tap(g, 'pick:swap', 'swap:0');
  assert.equal(g.state.build.copy[0].id, 'system-rules');
  assert.ok(!g.legal().some((a) => a.id === `swap:${n - 1}`), 'the last block has no next one to swap with');
  tap(g, 'pick:add', 'add:0');
  assert.equal(g.state.build.copy.length, n + 1);
  assert.match(g.state.build.copy[0].id, /^extra-/);
});

test('undo puts a changed block back to the old strip\'s version: only a changed block takes it, and the copy then probes (S020 time stamp)', () => {
  const g = bench();
  tap(g, 'pick:undo');
  assert.deepEqual(g.legal().filter((a) => a.id.startsWith('undo:')).map((a) => a.id), ['undo:0'], 'only the time stamp differs from the old strip');
  tap(g, 'undo:0');
  assert.equal(g.state.build.copy[0].version, '10:00');
  tap(g, 'cancel', 'probe');
  assert.equal(g.state.probe.refused, undefined);
  assert.equal(g.state.probe.consequence.firstChangeAtToken, 6510); // the old strip's 6,510 tokens are reused; only the new message is redone
  assert.equal(g.state.lamps, 2);
});

test('ruling lines name each number right or wrong with the case rule', () => {
  const g = bench();
  tap(g, cutAt(g, 2010));
  g.act('send');
  const lines = effects({ case: g.state.case, build: g.state.build }, g.state.result.consequence, g.state.result.left);
  assert.equal(lines.length, 3);
  assert.ok(lines.every((l) => l.includes('K13')));
  assert.match(lines[0], /you got 2,010/);
});
