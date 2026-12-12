import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { solve, check, generate } from '../agent-book-game/game/src/engine/families/rank-list.js';
import bench, { rankDrag } from '../agent-book-game/game/src/ui/benches/rank-list.js';

const read = (path) => JSON.parse(readFileSync(new URL(`../data/ch3/${path}.json`, import.meta.url)));
const { cases } = read('cases/rank-list');
const { answers } = read('expected/rank-list');

test('rank fusion matches both authored keys with exact ties broken by ID', () => {
  for (const c of cases) {
    const { id, ...answer } = answers.find((key) => key.id === c.id);
    assert.deepEqual(solve(c), answer, id);
    assert.equal(check(c, answer).ok, true);
    const wrong = check(c, { order: [...answer.order].reverse() });
    assert.equal(wrong.ok, false);
    assert.equal(wrong.firstMismatch, 0);
  }
});

test('rank controls move the item to its destination and reject out-of-range moves', () => {
  const c = cases[0];
  const ctx = { case: c, build: bench.init(c) };
  assert.equal(bench.act(ctx, 'rank:B:0'), true);
  assert.equal(bench.act(ctx, 'rank:B:-1'), false);
  const dst = { dataset: { rankItem: 'A' } };
  dst.parentNode = { children: [dst] };
  const src = { closest: () => ({ dataset: { rankItem: 'C' } }) };
  assert.deepEqual(rankDrag.pair(src, dst), ['rank:C:0']);
  assert.deepEqual(ctx.build.order, ['B', 'A', 'C', 'D']);
  assert.equal(generate(1, 'rank-list', 'retry', cases, c), cases[1]);
});
