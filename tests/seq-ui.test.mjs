// Spec 2c: review mode, seals, openStep, room openings, index states. Needs `node tools/build-data.mjs` run first. Written, not run (R43).
import test from 'node:test';
import { readDone } from './read-helper.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/data/ch2/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { createGame } = await import('../agent-book-game/game/src/game.js');
const { readSave } = await import('../agent-book-game/game/src/save.js');
const { stepState, sealsOfRoom, maxPoints } = await import('../agent-book-game/game/src/ui/index-view.js');
const { openingFor } = await import('../agent-book-game/game/src/ui/room-open.js');

const chapter = { steps: json('steps.json'), rules: json('rules.json'), rooms: json('rooms.json'), firstPass: json('first-pass.json'), keyPoints: json('key-points.json'), unit: async () => ({ blocks: [] }), cases: async (f) => json(`cases/${f}.json`) };
const make = () => { store.clear(); return createGame({ chapter, cases: { messages: json('cases/messages.json') }, labs: json('labs.json').labs }); };
const key = (g) => g.legal().filter((a) => a.id.startsWith('pin:') && g.tags(a.id).length).map((a) => a.id); // pins on the capsule's own defects = the key build
const replay = (g) => { g.jump('S007'); for (const id of key(g)) g.act(id); g.act('send'); const ok = g.state.result.ok; g.act('continue'); return ok; };

test('replay: odd seed is a counter-case and its first right send earns a seal; even seed earns none; best and done stay', () => {
  const g = make();
  g.finishAll();
  const best = readSave().best.messages;
  assert.equal(replay(g), true); // review 1: caseSeed(1) is odd for seed 1
  assert.deepEqual([readSave().reviews.S007, readSave().seals.messages], [1, 1]);
  assert.equal(replay(g), true); // review 2: even
  assert.deepEqual([readSave().reviews.S007, readSave().seals.messages], [2, 1]);
  assert.equal(readSave().best.messages, best);
  assert.equal(readSave().done.length, 83);
});

test('a wrong first send in a replay never earns a seal', () => {
  const g = make();
  g.finishAll();
  g.jump('S007');
  g.act('send'); // the untouched capsule has defects, so no pins is wrong
  if (g.state.result.ok) return; // a plain draw with no defect: nothing to assert
  g.act('continue');
  for (const id of key(g)) g.act(id);
  g.act('send');
  g.act('continue');
  assert.equal(readSave().seals.messages ?? 0, 0);
});

test('openStep: opens a done or open step, refuses a locked one', () => {
  const g = make();
  g.act('start');
  assert.equal(g.openStep('S005'), false);
  assert.equal(g.openStep('S001'), true);
  readDone(g);
  assert.equal(g.openStep('S001'), true);
  assert.equal(g.state.review, true); // a finished leaflet reopens as a review
});

test('index states and points total', () => {
  const g = make();
  const sv = readSave();
  const st = (id) => stepState(g, chapter.steps.find((x) => x.step === id), sv);
  assert.equal(st('S001'), 'open');
  assert.equal(st('S003'), 'locked');
  assert.equal(st('S075'), 'locked'); // a question step follows the same open/locked rule as the others
  assert.equal(maxPoints(chapter.steps), 73);
  assert.equal(sealsOfRoom(chapter.steps, { seals: { messages: 2 } }, 'api'), 2);
  assert.equal(sealsOfRoom(chapter.steps, { seals: { messages: 2 } }, 'cache'), 0);
});

test('room opening is due only on a room\'s first step that is not done, and not in a solo run or a resumed page', () => {
  const s = { step: 'S012', solo: false, block: 0, done: [] };
  assert.equal(openingFor(chapter, s)?.id, 'cache');
  assert.equal(openingFor(chapter, { ...s, step: 'S013' }), null);
  assert.equal(openingFor(chapter, { ...s, done: ['S012'] }), null);
  assert.equal(openingFor(chapter, { ...s, solo: true }), null);
  assert.equal(openingFor(chapter, { ...s, block: 4 }), null);
});
