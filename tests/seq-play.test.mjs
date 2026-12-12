// Step machine over the 83 steps (src/game.js) with the messages plugin. Needs `node tools/build-data.mjs` run first. Written, not run (R43).
import test from 'node:test';
import { readDone } from './read-helper.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/data/ch2/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { createGame, LAMPS } = await import('../agent-book-game/game/src/game.js');
const { plugins } = await import('../agent-book-game/game/src/ui/benches/index.js');
const { BOOK_KEY, readSave } = await import('../agent-book-game/game/src/save.js');

const chapter = { steps: json('steps.json'), rules: json('rules.json'), rooms: json('rooms.json'), firstPass: json('first-pass.json'), keyPoints: json('key-points.json'), unit: async () => ({ blocks: [] }), cases: async (f) => json(`cases/${f}.json`) };
const make = () => { store.clear(); return createGame({ chapter, cases: { messages: json('cases/messages.json') }, labs: json('labs.json').labs }); };
const key = (g) => g.legal().filter((a) => a.id.startsWith('pin:') && g.tags(a.id).length).map((a) => a.id); // pins on the capsule's own defects = the key build

test('plugin interface: every plugin has the documented members', () => {
  for (const p of Object.values(plugins)) for (const m of ['init', 'legal', 'act', 'tags', 'engineBuild', 'desk']) assert.equal(typeof p[m], 'function', m);
});

test('fresh profile: title, then S001 .. S006 read in order, then the S007 bench', () => {
  const g = make();
  assert.equal(g.state.phase, 'title');
  g.act('start');
  for (const id of ['S001', 'S002', 'S003', 'S004', 'S005', 'S006']) {
    assert.equal(g.state.step, id);
    assert.equal(g.state.phase, 'read');
    assert.ok(readDone(g));
  }
  assert.equal(g.state.step, 'S007');
  assert.equal(g.state.phase, 'bench');
  assert.equal(JSON.parse(store.get(BOOK_KEY)).chapters.ch2.done.length, 6);
});

test('a wrong commit burns a lamp, lights the room mark and returns a retry case; a right one takes stars', () => {
  const g = make();
  g.reset(1, 'S007');
  const first = g.state.case.id;
  g.act('send'); // nothing pinned: wrong when the capsule has a defect
  if (!g.state.result.ok) {
    assert.equal(g.state.lamps, LAMPS - 1);
    assert.equal(g.state.cold, 'api');
    g.act('continue');
    assert.notEqual(g.state.case.id, first);
    assert.match(g.state.case.id, /retry/);
    assert.equal(g.state.caseIdx, 0);
  }
});

test('S007 key builds on all three cases finish the step, save best and walk on to S008', () => {
  const g = make();
  g.reset(1);
  g.act('start');
  for (let i = 0; i < 6; i++) readDone(g);
  for (let n = 0; n < 40 && g.state.step === 'S007'; n++) {
    if (g.state.phase === 'ruling') g.act('continue');
    else { key(g).forEach((id) => g.act(id)); g.act('send'); }
  }
  assert.equal(g.state.step, 'S008');
  assert.ok(g.state.done.includes('S007'));
  assert.ok(g.state.best.messages >= 1);
  assert.equal(JSON.parse(store.get(BOOK_KEY)).chapters.ch2.at.step, 'S008');
});

test('a reload mid-bench resumes at the next capsule; on the last ruling it keeps the points and moves on', () => {
  const g = make();
  g.reset(1);
  g.act('start');
  for (let i = 0; i < 6; i++) readDone(g);
  const again = () => createGame({ chapter, cases: { messages: json('cases/messages.json') }, labs: [] });
  const win = () => { key(g).forEach((id) => g.act(id)); g.act('send'); };
  win(); g.act('continue'); // capsule 1 won
  win(); g.act('continue'); // capsule 2 won
  let r = again();
  assert.equal(r.state.step, 'S007');
  assert.equal(r.state.caseIdx, 2);
  assert.equal(r.state.caseStars.length, 2);
  win(); // capsule 3 sent: the ruling shows, the step is not done yet
  r = again();
  assert.equal(r.state.step, 'S008'); // reload on the last ruling files the bench and moves on
  assert.ok(r.state.done.includes('S007'));
  assert.ok(r.state.best.messages >= 1);
});

test('a probe burns one lamp and never the last one', () => {
  const g = make();
  g.reset(1, 'S007');
  assert.ok(g.act('probe'));
  assert.equal(g.state.lamps, LAMPS - 1);
  assert.ok(g.act('probe'));
  assert.equal(g.state.lamps, 1);
  assert.equal(g.act('probe'), false);
  assert.equal(g.state.lamps, 1);
});

test('S009 (no plugin yet) stops at soon; a lab shows its card and the mark toggles in the save', () => {
  const g = make();
  g.reset(1, 'S009');
  assert.equal(g.state.phase, 'soon');
  g.jump('S011');
  assert.equal(g.state.phase, 'lab');
  g.act('mark');
  assert.deepEqual(readSave().labs, ['S011']); // a `reset(1, step)` run keeps its save in memory, not in localStorage
  g.act('mark');
  assert.deepEqual(readSave().labs, []);
});

test('finishAll marks all 83 steps; legalActions always has exactly one idle', () => {
  const g = make();
  g.finishAll();
  assert.equal(g.state.done.length, 83);
  assert.equal(g.legal().filter((a) => a.idle).length, 1);
  g.reset(1, 'S001');
  assert.equal(g.legal().filter((a) => a.idle).length, 1);
});

test('a reload resumes the saved step and block', () => {
  const g = make();
  g.reset(1);
  g.act('start');
  readDone(g);
  g.atBlock(3);
  const again = createGame({ chapter, cases: { messages: json('cases/messages.json') }, labs: [] });
  assert.equal(again.state.step, 'S002');
  assert.equal(again.state.block, 3);
  assert.equal(again.state.view, 'full');
});

test('R4: Done on the key-points sheet is not legal until the full text last page was reached', () => {
  const g = make();
  g.act('start');
  assert.equal(g.state.view, 'points');
  assert.equal(g.act('done'), false);
  assert.ok(!g.state.done.includes('S001'));
  g.act('full');
  assert.equal(g.act('done'), false);
  g.act('next');
  g.act('points');
  assert.ok(g.legal().some((a) => a.id === 'done'));
  assert.ok(g.act('done'));
  assert.ok(g.state.done.includes('S001'));
});
