// Thought questions (Spec 6a): the 20-code-point rule (A3) and one point per saved answer. Written, not run (PLAN R43).
// Needs `node tools/build-data.mjs` to have been run (steps.json).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { enough } from '../agent-book-game/game/src/game.js';
import { points } from '../agent-book-game/game/src/seq/sequence.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const steps = JSON.parse(readFileSync(join(bf, 'agent-book-game/game/data/ch2/steps.json'), 'utf8'));
const questionSteps = steps.filter((s) => s.type === 'question');

test('nine question steps, Q1 to Q9', () => {
  assert.deepEqual(questionSteps.map((s) => s.question), ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9']);
});

test('Chapter 1 questions have matching rendered answers and cited key points', () => {
  const dir = join(bf, 'agent-book-game/game/data/ch1');
  const questions = JSON.parse(readFileSync(join(dir, 'questions.json'), 'utf8')).questions;
  const { answers } = JSON.parse(readFileSync(join(dir, 'key-points.json'), 'utf8'));
  assert.deepEqual(questions.map((q) => q.id), Array.from({ length: 10 }, (_, i) => `C1-Q${i + 1}`));
  assert.deepEqual(Object.keys(answers), questions.map((q) => q.id));
  assert.ok(questions.every((q) => q.answer && answers[q.id].points.length));
});

test('20 code points after trimming: 19 fails, 20 passes', () => {
  assert.equal(enough('x'.repeat(19)), false);
  assert.equal(enough('x'.repeat(20)), true);
  assert.equal(enough(`   ${'x'.repeat(19)}   `), false); // spaces do not count
  assert.equal(enough(`\n ${'x'.repeat(20)} \n`), true);
  assert.equal(enough(''), false);
  assert.equal(enough(undefined), false);
});

test('emoji count as one code point each, not two UTF-16 units', () => {
  assert.equal(enough('😀'.repeat(19)), false); // 38 UTF-16 units, 19 code points
  assert.equal(enough('😀'.repeat(20)), true);
});

test('Arabic text counts by code points', () => {
  const ar = 'سؤال'; // 4 letters
  assert.equal(enough(ar.repeat(4)), false); // 16
  assert.equal(enough(ar.repeat(5)), true); // 20
});

test('one point per saved answer; saving the same question again adds none', () => {
  const answers = { Q1: 'x'.repeat(20) };
  const save = { done: ['S075'], answers };
  const once = points(steps, save);
  const again = points(steps, { ...save, answers: { Q1: 'y'.repeat(40) } }); // edited and saved again
  assert.equal(again, once);
  assert.equal(points(steps, { done: ['S075'], answers: { Q1: 'x'.repeat(19) } }), once - 1); // too short: no point
});
