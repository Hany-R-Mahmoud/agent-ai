// The layout bench plugin (S025): moves, tags, engine build, effects and the machine's probe and commit rules. Written, not run.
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
const { solve } = await import('../agent-book-game/game/src/engine/families/layout.js');
setStrings(json('i18n/en.json'));

const chapter = () => { const c = (f) => json(`data/ch2/${f}`); return { steps: c('steps.json'), rules: c('rules.json'), rooms: c('rooms.json'), firstPass: c('first-pass.json'), keyPoints: c('key-points.json'), unit: async () => ({ blocks: [] }) }; };
const make = () => { store.clear(); return createGame({ chapter: chapter(), cases: { layout: json('data/ch2/cases/layout.json'), messages: json('data/ch2/cases/messages.json') }, labs: json('data/ch2/labs.json').labs }); };
const tap = (g, ...ids) => ids.forEach((id) => assert.ok(g.act(id), id));
const bench = () => { const g = make(); g.reset(1, 'S025'); assert.equal(g.state.case.id, 'layout-order'); return g; };
const next = (g) => { tap(g, 'send', 'continue'); };

test('the order board starts as the case gives it and a move is tagged', () => {
  const g = bench();
  const c = g.state.case;
  assert.deepEqual(g.state.build.order, c.items.map((it) => it.name));
  tap(g, 'pick:slip:3');
  assert.equal(g.state.held.kind, 'slip');
  tap(g, 'move:3:0');
  assert.equal(g.state.held, null);
  assert.deepEqual(g.tags('send'), ['K20:violate']);
});

test('a pick keeps the probe slip, a move wipes it; a probe burns one lamp', () => {
  const g = bench();
  tap(g, 'probe');
  assert.equal(g.state.lamps, 2);
  assert.equal(g.state.probe.consequence.kind, 'order');
  tap(g, 'pick:slip:1');
  assert.ok(g.state.probe, 'pick keeps the slip');
  tap(g, 'move:1:2');
  assert.equal(g.state.probe, null, 'a move wipes the slip');
});

test('the key order is right and carries K20:follow', () => {
  const g = bench();
  const key = solve(g.state.case).order;
  for (let i = 0; i < key.length; i += 1) {
    const j = g.state.build.order.indexOf(key[i]);
    if (j !== i) tap(g, `pick:slip:${j}`, `move:${j}:${i}`);
  }
  assert.deepEqual(g.tags('send'), ['K20:follow']);
  tap(g, 'send');
  assert.equal(g.state.result.ok, true);
});

function toVariants(g) {
  const key = solve(g.state.case).order;
  for (let i = 0; i < key.length; i += 1) {
    const j = g.state.build.order.indexOf(key[i]);
    if (j !== i) tap(g, `pick:slip:${j}`, `move:${j}:${i}`);
  }
  next(g);
  assert.equal(g.state.case.id, 'layout-variants-book-three-before');
}

test('variants: an untouched test lane is refused and burns no lamp; a moved field is probed; the dial starts unset', () => {
  const g = bench();
  toVariants(g);
  assert.equal(g.state.build.shelves, null);
  const lamps = g.state.lamps;
  tap(g, 'probe');
  assert.equal(g.state.probe.refused, 'same');
  assert.equal(g.state.lamps, lamps);
  tap(g, 'pick:field:os', 'put:after', 'probe');
  assert.equal(g.state.probe.consequence.shelves, 4);
  assert.equal(g.state.lamps, lamps - 1);
  tap(g, 'wheel:0:1');
  assert.ok(g.state.probe, 'the dial keeps the probe slip');
});

test('variants: 1 is a real answer (violate here), 8 is right', () => {
  const g = bench();
  toVariants(g);
  tap(g, 'wheel:0:1');
  assert.deepEqual(g.tags('send'), ['K20:violate']);
  for (let i = 0; i < 7; i += 1) tap(g, 'wheel:0:1');
  assert.equal(g.state.build.shelves, 8);
  assert.deepEqual(g.tags('send'), ['K20:follow']);
  tap(g, 'send');
  assert.equal(g.state.result.ok, true);
});

test('the shelf dial wraps its wheel and reaches the largest generated count', () => {
  const g = bench();
  toVariants(g);
  tap(g, 'wheel:0:-1');
  assert.equal(g.state.build.shelves, 9);
  tap(g, 'wheel:0:1');
  assert.equal(g.state.build.shelves, 0);
  for (const [p, n] of [[4, 2], [3, 0], [2, 7], [1, 3], [0, 6]]) for (let i = 0; i < n; i += 1) tap(g, `wheel:${p}:1`);
  assert.equal(g.state.build.shelves, 20736);
});
