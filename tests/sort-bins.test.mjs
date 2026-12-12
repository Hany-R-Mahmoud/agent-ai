import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { check, generate, ruling, solve } from '../agent-book-game/game/src/engine/families/sort-bins.js';
import bench from '../agent-book-game/game/src/ui/benches/sort-bins.js';
import { setStrings } from '../agent-book-game/game/src/i18n.js';

const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
const { cases } = json('../data/ch1/cases/sort-bins.json');
const { answers } = json('../data/ch1/expected/sort-bins.json');

test('matches all ten oracle answers', () => {
  assert.equal(cases.length, 10);
  assert.equal(answers.length, 10);
  for (const c of cases) {
    const { assignments } = answers.find(({ id }) => id === c.id);
    assert.deepEqual(solve(c), { assignments }, c.id);
    assert.equal(check(c, { assignments }).ok, true, c.id);
  }
});

test('Chapter 3 sorting matches all sixteen oracle keys', () => {
  const { cases: memoryCases } = json('../data/ch3/cases/sort-bins.json');
  const { answers: memoryAnswers } = json('../data/ch3/expected/sort-bins.json');
  assert.equal(memoryCases.length, 16);
  assert.deepEqual(memoryCases.map((c) => ({ id: c.id, ...solve(c) })), memoryAnswers);
});

test('a wrong placement explains the right bin, governing rule, and misconception', () => {
  setStrings(json('../agent-book-game/game/i18n/en.json'));
  const c = cases[0];
  const build = solve(c);
  const { id, text } = c.cards[0];
  build.assignments[id] = 'model';
  const { rules } = json('../data/ch1/knowledge-rules.json');
  const rule = rules.find(({ id }) => id === c.rules[0]);
  const result = check(c, build);
  const feedback = ruling(c, bench.rulingAnswer(result), { [rule.id]: { ...rule, ranges: [[9, 27]] } });
  const lines = bench.effects({ case: c, build }, null, result.left, feedback);
  assert.deepEqual(result.left, [id]);
  assert.equal(lines.length, 1);
  for (const phrase of [text, 'Tools', rule.misconception]) assert.ok(lines[0].includes(phrase), phrase);
  // the statement shows once, in the RULE box of the ruling sheet, not again in the effect line
  assert.ok(!lines[0].includes(rule.statement));
});

test('a retry draws the other authored case for the same rule', () => {
  const pool = cases.slice(0, 2);
  const retry = generate(1001, null, 'retry', pool, pool[0]);
  assert.equal(retry.id, pool[1].id);
  assert.deepEqual(solve(retry), solve(pool[1]));
});
