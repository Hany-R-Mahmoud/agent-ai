import test from 'node:test';
import assert from 'node:assert/strict';
import { chapterStatus } from '../agent-book-game/game/src/seq/world.js';

const [ch1, ch2, ch3, ch4] = [1, 2, 3, 4].map((number) => ({ id: `ch${number}`, number, built: number < 4 }));
const catalog = { chapters: [ch1, ch2, ch3, ch4] };
const summaries = {
  ch1: { requiredSteps: ['read', 'bench'] },
  ch2: { requiredSteps: ['a', 'b'] },
  ch3: { requiredSteps: ['x'] },
};
const status = (entry, chapters = {}, loaded = summaries) => chapterStatus(entry, catalog, loaded, { chapters });

test('chapter one opens, later built chapters are locked, and an unbuilt chapter stays locked', () => {
  assert.deepEqual(status(ch1), { open: true, done: false, completedSteps: 0, requiredSteps: 2, unavailable: false });
  assert.equal(status(ch2).open, false);
  assert.equal(status(ch3).open, false);
  assert.deepEqual(status(ch4, { ch3: { done: ['x'] }, ch4: { done: ['y'] } }),
    { open: false, done: false, completedSteps: 0, requiredSteps: 0, unavailable: false });
});

test('only required steps count and unlock the next chapter', () => {
  const chapters = { ch1: { done: ['read', 'optional', 'read'] } };
  assert.equal(status(ch1, chapters).completedSteps, 1);
  assert.equal(status(ch2, chapters).open, false);
  chapters.ch1.done.push('bench');
  assert.deepEqual(status(ch1, chapters), { open: true, done: true, completedSteps: 2, requiredSteps: 2, unavailable: false });
  assert.equal(status(ch2, chapters).open, true);
});

test('a legacy chapter two entry and a previously completed chapter remain accessible', () => {
  assert.equal(status(ch2, { ch2: { done: [] } }).open, true);
  assert.equal(status(ch3, { ch3: { done: ['x'] } }).open, true);
  assert.equal(status(ch3, { ch3: { done: [] } }).open, false);
});

test('missing summaries mark uncertain or unloadable chapters unavailable', () => {
  assert.deepEqual(status(ch1, {}, {}), { open: false, done: false, completedSteps: 0, requiredSteps: 0, unavailable: true });
  assert.equal(status(ch2, {}, { ch2: summaries.ch2 }).unavailable, true);
  assert.equal(status(ch2, { ch2: { done: [] } }, { ch2: summaries.ch2 }).unavailable, false);
  assert.equal(status(ch3, { ch3: { done: ['x'] } }, { ch3: summaries.ch3 }).unavailable, false);
});
