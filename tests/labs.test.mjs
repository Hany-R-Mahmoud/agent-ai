// Lab cards (Spec 6b): the stars read from the book, the lab steps placed after the section that describes them, the mark that never gives a point.
// Needs `node tools/build-data.mjs` run first. Written, not run (R43).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const D = new URL('../agent-book-game/game/data/ch2/', import.meta.url);
const json = (f) => JSON.parse(readFileSync(new URL(f, D), 'utf8'));
const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
const { createGame } = await import('../agent-book-game/game/src/game.js');
const { points } = await import('../agent-book-game/game/src/seq/sequence.js');
const { readSave } = await import('../agent-book-game/game/src/save.js'); // a `jump` works on an in-memory copy, so read the save through the module

const book = readFileSync(new URL('../data/book/chapter2.md', import.meta.url), 'utf8').split('\n');
const labs = json('labs.json').labs;
const stars = json('lab-stars.json');
const steps = json('steps.json');
const chapter = { steps, rules: json('rules.json'), rooms: json('rooms.json'), firstPass: json('first-pass.json'), keyPoints: json('key-points.json'), unit: async () => ({ blocks: [] }), cases: async (f) => json(`cases/${f}.json`) };
const make = () => { store.clear(); return createGame({ chapter, cases: { messages: json('cases/messages.json') }, labs }); };
const saved = () => readSave();

test('stars: every lab has the stars of its "Experiment n-m" line in the book', () => {
  assert.deepEqual(Object.keys(stars).sort(), labs.map((l) => l.id).sort());
  for (const [id, { stars: n, line }] of Object.entries(stars)) {
    const m = /^> \*\*Experiment (\S+) (★+):/.exec(book[line - 1]);
    assert.equal(m?.[1], id, `${id}: line ${line}`);
    assert.equal(m[2].length, n, `${id} stars`);
  }
  assert.deepEqual(json('lab-stars.json'), JSON.parse(readFileSync(new URL('../content/lab-stars.json', import.meta.url), 'utf8')), 'the game copy is the content file');
});

test('placement: each lab step follows the read step whose book lines hold the experiment', () => {
  const labSteps = steps.filter((x) => x.type === 'lab');
  assert.equal(labSteps.length, 10);
  for (const x of labSteps) {
    const line = stars[x.lab].line;
    let i = steps.indexOf(x);
    while (steps[i].type === 'lab') i -= 1; // Lab 2-7 follows Lab 2-6 behind the same read step
    const [from, to] = steps[i].lines;
    assert.ok(steps[i].type === 'read' && from <= line && line <= to, `${x.step} (${x.lab}) sits after ${steps[i].step} lines ${from}-${to}, book line ${line}`);
  }
});

test('links: pinned commit for every lab with code, none for Lab 2-7', () => {
  for (const l of labs) {
    if (l.id === '2-7') assert.equal(l.url, null);
    else assert.match(l.url, /\/tree\/2531d2b58129fb6d625ddcb6f924e068b8fcd076\/chapter2\//, l.id);
  }
});

test('Chapter 1 lab steps follow source-line order and the supplementary lab has no stars', () => {
  const dir = new URL('../agent-book-game/game/data/ch1/', import.meta.url);
  const read = (file) => JSON.parse(readFileSync(new URL(file, dir), 'utf8'));
  const byId = new Map(read('labs.json').labs.map((lab) => [lab.id, lab]));
  const optional = read('steps.json').filter((s) => s.type === 'lab');
  assert.deepEqual(optional.map((s) => s.lab), ['learning-from-experience', '1-1', '1-2', '1-3', '1-4']);
  for (const step of optional) {
    assert.equal(step.required, false);
    assert.equal(step.lines[0], byId.get(step.lab).bookLine);
  }
  assert.deepEqual(byId.get('learning-from-experience').sourceExperiments, ['7-1', '7-2']);
  assert.deepEqual(Object.keys(read('lab-stars.json')), ['1-1', '1-2', '1-3', '1-4']);
});

test('the mark toggles `labs`, never `done` or points, and Next still walks on', () => {
  const g = make();
  g.jump('S011');
  assert.equal(g.state.phase, 'lab');
  const before = points(steps, { ...saved(), done: g.state.done });
  const doneBefore = [...g.state.done];
  g.act('mark');
  assert.deepEqual(saved().labs, ['S011']);
  assert.deepEqual(g.state.labs, ['S011']);
  assert.deepEqual(g.state.done, doneBefore);
  assert.equal(points(steps, { ...saved(), done: g.state.done }), before);
  g.act('mark');
  assert.deepEqual(saved().labs, []);
  g.act('mark');
  g.act('continue');
  assert.notEqual(g.state.step, 'S011');
  assert.ok(!g.state.done.includes('S011'), 'a lab is never done');
  assert.deepEqual(saved().labs, ['S011'], 'the mark stays');
});
