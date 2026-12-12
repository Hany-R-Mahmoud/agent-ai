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

test('built chapters open on a fresh save and unbuilt chapters stay closed', () => {
  assert.deepEqual(status(ch1), { open: true, done: false, completedSteps: 0, requiredSteps: 2, unavailable: false, outOfOrder: false });
  assert.equal(status(ch2).open, true);
  assert.equal(status(ch2).outOfOrder, true);
  assert.equal(status(ch3).earlierChapter, 1);
  assert.deepEqual(status(ch4, { ch3: { done: ['x'] }, ch4: { done: ['y'] } }),
    { open: false, done: false, completedSteps: 0, requiredSteps: 0, unavailable: false, outOfOrder: false });
});

test('only required steps count and remove the notice for the next chapter', () => {
  const chapters = { ch1: { done: ['read', 'optional', 'read'] } };
  assert.equal(status(ch1, chapters).completedSteps, 1);
  assert.equal(status(ch2, chapters).outOfOrder, true);
  chapters.ch1.done.push('bench');
  assert.deepEqual(status(ch1, chapters), { open: true, done: true, completedSteps: 2, requiredSteps: 2, unavailable: false, outOfOrder: false });
  assert.equal(status(ch2, chapters).outOfOrder, false);
  assert.equal(status(ch3, chapters).earlierChapter, 2);
});

test('a started or completed chapter opens without the notice even if earlier chapters are unfinished', () => {
  assert.equal(status(ch2, { ch2: { done: [] } }).outOfOrder, false);
  assert.equal(status(ch3, { ch2: { done: ['a', 'b'] } }).earlierChapter, 1);
  assert.equal(status(ch3, { ch3: { done: ['x'] } }).outOfOrder, false);
});

test('a missing summary blocks only that chapter', () => {
  assert.deepEqual(status(ch1, {}, {}), { open: false, done: false, completedSteps: 0, requiredSteps: 0, unavailable: true, outOfOrder: false });
  assert.equal(status(ch2, {}, { ch2: summaries.ch2 }).open, true);
  assert.equal(status(ch2, {}, { ch2: summaries.ch2 }).outOfOrder, true);
});
