// Step machine fixes (src/game.js, save.js, ga-adapter.js): storage merge, chapter-end opens, probe wipe, lamps kept per step,
// bad first case, scratch save for test runs, lab walk. Needs `node tools/build-data.mjs` run first. Written, not run (R43).
import test from 'node:test';
import { readDone } from './read-helper.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/data/ch2/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
const listeners = [];
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = { addEventListener: (type, f) => type === 'storage' && listeners.push(f), removeEventListener() {} };
const { createGame, LAMPS } = await import('../agent-book-game/game/src/game.js');
const { plugins } = await import('../agent-book-game/game/src/ui/benches/index.js');
const { BOOK_KEY, chapterStore } = await import('../agent-book-game/game/src/save.js');

const base = { steps: json('steps.json'), rules: json('rules.json'), rooms: json('rooms.json'), firstPass: json('first-pass.json'), keyPoints: json('key-points.json'), unit: async () => ({ blocks: [] }), cases: async (f) => json(`cases/${f}.json`) };
const make = (chapter = base) => { store.clear(); listeners.length = 0; return createGame({ chapter, cases: { messages: json('cases/messages.json') }, labs: json('labs.json').labs, store: chapterStore('ch2') }); };
const idles = (g) => g.legal().filter((a) => a.idle).length;

test('another tab: done is unioned, best takes the max, labs follow the save, then the game emits', () => {
  const g = make();
  g.act('start');
  let emitted = 0;
  g.subscribe(() => emitted++);
  store.set(BOOK_KEY, JSON.stringify({ v: 2, chapters: { ch2: { v: 1, done: ['S001', 'S002'], best: { messages: 2 }, answers: {}, at: { step: null, block: 0 }, reads: {}, reviews: {}, labs: ['S011'], seals: {} } } }));
  listeners.forEach((f) => f({ key: BOOK_KEY }));
  assert.deepEqual(g.state.done, ['S001', 'S002']);
  assert.equal(g.state.best.messages, 2);
  assert.deepEqual(g.state.labs, ['S011']);
  assert.equal(emitted, 1);
});

test('after the last step every open:<id> of the room stays legal; a ?step= run still ends on idle only', () => {
  const g = make();
  g.finishAll();
  assert.equal(g.state.finished, true);
  assert.ok(g.legal().some((a) => a.id.startsWith('open:')));
  assert.equal(idles(g), 1);
  g.reset(1, 'S001');
  readDone(g);
  assert.deepEqual(g.legal().map((a) => a.id), ['idle']);
});

test('hook helpers and ?step= runs never touch localStorage', () => {
  const g = make();
  g.act('start');
  readDone(g);
  const before = store.get(BOOK_KEY);
  g.finishAll();
  g.jump('S002');
  assert.equal(store.get(BOOK_KEY), before);
  g.reset(1, 'S001');
  readDone(g);
  assert.equal(store.get(BOOK_KEY), before);
});

test('act() returning "same" keeps the probe slip; true wipes it', () => {
  const g = make();
  g.reset(1, 'S007');
  const orig = plugins.messages.act;
  plugins.messages.act = (ctx, id) => (/^(pick|cancel)/.test(id) ? (orig(ctx, id), 'same') : orig(ctx, id));
  try {
    assert.ok(g.act('probe'));
    assert.ok(g.state.probe);
    assert.ok(g.act(g.legal().find((a) => a.id.startsWith('pick:')).id));
    assert.ok(g.act('cancel'));
    assert.ok(g.state.probe, 'pick and cancel keep the slip');
    assert.ok(g.act(g.legal().find((a) => a.id.startsWith('pin:')).id));
    assert.equal(g.state.probe, null, 'a pin changes the arrangement');
  } finally {
    plugins.messages.act = orig;
  }
});

test('leaving a bench step and coming back keeps the lamps, the case and the retry', () => {
  const g = make();
  g.act('start');
  for (let i = 0; i < 6; i++) readDone(g);
  assert.equal(g.state.step, 'S007');
  g.act('send'); // nothing pinned
  if (g.state.result.ok) return; // this seed's first capsule is clean: nothing to refund
  g.act('continue');
  const [lamps, id] = [g.state.lamps, g.state.case.id];
  assert.equal(lamps, LAMPS - 1);
  g.act(g.legal().find((a) => a.id.startsWith('open:')).id);
  assert.notEqual(g.state.step, 'S007');
  g.act('open:S007');
  assert.equal(g.state.lamps, lamps);
  assert.equal(g.state.case.id, id);
});

test('a bench with an empty or missing first-pass case falls back to soon', () => {
  for (const firstPass of [[], ['nope']]) {
    const g = make({ ...base, steps: base.steps.map((x) => (x.step === 'S007' ? { ...x, firstPass } : x)) });
    g.reset(1, 'S007');
    assert.equal(g.state.phase, 'soon');
    assert.equal(idles(g), 1);
  }
});

test('lab cards walk in book order, never block, and Continue goes to the next required step', () => {
  const g = make();
  g.jump('S010');
  readDone(g);
  assert.equal(g.state.step, 'S011');
  assert.equal(g.state.phase, 'lab');
  assert.ok(g.legal().some((a) => a.id === 'continue'));
  assert.equal(idles(g), 1);
  assert.ok(!g.state.done.includes('S011'));
  g.act('continue');
  assert.equal(g.state.step, 'S001'); // the first required step still open
  g.jump('S050');
  readDone(g);
  assert.equal(g.state.step, 'S051'); // labs in a row: S051, then S052
  g.act('continue');
  assert.equal(g.state.step, 'S052');
  g.act('continue');
  assert.notEqual(g.state.phase, 'lab');
});
