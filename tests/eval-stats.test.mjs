import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { check, solve } from '../agent-book-game/game/src/engine/families/cache-cost.js';
import { choices, rows, want } from '../agent-book-game/game/src/engine/families/cache-cost-eval.js';

const { cases } = JSON.parse(readFileSync(new URL('../data/ch7/cases/cache-cost.json', import.meta.url), 'utf8'));
const best = (c) => {
  const answer = solve(c);
  const build = {};
  for (const r of rows(c)) {
    if (r.id === null) build[r.field] = want(answer, r);
    else (build[r.field] ??= {})[r.id] = want(answer, r);
  }
  return build;
};

test('eval-stats: the key passes, every row offers its key, and a wrong pick or number fails', () => {
  assert.deepEqual([...new Set(cases.map((c) => c.kind))].sort(), ['elo', 'paired', 'rubric', 'unit-cost']);
  for (const c of cases) {
    const build = best(c);
    assert.equal(check(c, build).ok, true, c.id);
    for (const r of rows(c)) {
      const options = choices(c, r);
      assert.ok(options.includes(want(solve(c), r)), `${c.id} ${r.field} offers the key`);
      assert.ok(options.length >= 2, `${c.id} ${r.field} has a wrong choice`);
      const other = options.find((v) => v !== want(solve(c), r));
      const bad = structuredClone(build);
      if (r.id === null) bad[r.field] = other;
      else bad[r.field][r.id] = other;
      assert.deepEqual(check(c, bad).wrong.map((x) => `${x.field}:${x.id}`), [`${r.field}:${r.id}`], c.id);
    }
  }
});

test('eval-stats: unset rows are wrong, duplicate ids and non-whole results raise', () => {
  const c = cases.find((x) => x.kind === 'unit-cost');
  assert.equal(check(c, {}).ok, false);
  assert.throws(() => solve({ ...c, items: [c.items[0], c.items[0]] }), /unique/);
  assert.throws(() => solve({ ...c, items: [{ ...c.items[0], facts: { ...c.items[0].facts, costYuan: 7, tasks: 3 } }] }), /whole/);
});
