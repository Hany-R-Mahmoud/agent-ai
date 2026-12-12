import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { solve, check, generate } from '../agent-book-game/game/src/engine/families/retry-ledger.js';
import bench from '../agent-book-game/game/src/ui/benches/retry-ledger.js';

const read = (path) => JSON.parse(readFileSync(new URL(`../data/ch4/${path}.json`, import.meta.url)));
const { cases } = read('cases/retry-ledger');
const { answers } = read('expected/retry-ledger');

test('the ledger matches both authored keys, including a key exactly at the retention limit', () => {
  for (const c of cases) {
    const { id, ...answer } = answers.find((key) => key.id === c.id);
    assert.deepEqual(solve(c), answer, id);
    assert.equal(check(c, answer).ok, true);
  }
  assert.equal(solve(cases[0]).outcomes.r6, 'created');
});

test('a wrong outcome or order count is listed, and bad request lists throw', () => {
  const c = cases[0];
  const answer = solve(c);
  const wrong = check(c, { outcomes: { ...answer.outcomes, r3: 'replayed' }, orders: 2 });
  assert.deepEqual(wrong.left, ['r3', 'orders']);
  assert.throws(() => solve({ ...c, requests: [c.requests[0], c.requests[0]] }), /unique IDs/);
  assert.throws(() => solve({ ...c, requests: [c.requests[1], c.requests[0], c.requests[0]].slice(0, 2).map((r, i) => ({ ...r, hour: 5 - i })) }), /non-decreasing/);
});

test('the bench records outcomes and the order count and refuses unknown moves', () => {
  const c = cases[0];
  const ctx = { case: c, build: bench.init(c) };
  assert.equal(bench.act(ctx, 'set:r1:created'), true);
  assert.equal(bench.act(ctx, 'set:r1:created'), 'same');
  assert.equal(bench.act(ctx, 'orders:3'), true);
  assert.equal(bench.act(ctx, 'set:r9:created'), false);
  assert.equal(bench.act(ctx, 'orders:7'), false);
  assert.deepEqual(ctx.build, { outcomes: { r1: 'created' }, orders: 3 });
  assert.equal(generate(1, 'retry-ledger', 'retry', cases, c), cases[1]);
});
