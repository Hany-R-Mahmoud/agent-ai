import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { check, solve } from '../agent-book-game/game/src/engine/families/cache-cost.js';
import { choices, rows, want } from '../agent-book-game/game/src/engine/families/cache-cost-rl.js';
import * as pr from '../agent-book-game/game/src/engine/families/prompt-rules.js';
import * as pw from '../agent-book-game/game/src/engine/families/prompt-rules-reward.js';

const load = (family) => JSON.parse(readFileSync(new URL(`../data/ch8/cases/${family}.json`, import.meta.url), 'utf8')).cases;
const rl = load('cache-cost');
const picks = load('prompt-rules').filter(pw.isPick);

test('rl-numbers: the key passes, every row offers its key, and one wrong number or tick fails', () => {
  assert.deepEqual([...new Set(rl.map((c) => c.kind))].sort(), ['clip', 'group', 'passk', 'path']);
  for (const c of rl) {
    const key = solve(c);
    const build = {};
    for (const r of rows(c)) {
      const v = want(key, r);
      if (r.kind === 'tick') { if (v) (build[r.field] ??= {})[r.id] = true; } else (build[r.field] ??= {})[r.id] = v;
    }
    assert.equal(check(c, build).ok, true, c.id);
    for (const r of rows(c)) {
      const bad = structuredClone(build);
      if (r.kind === 'tick') {
        bad[r.field] ??= {};
        if (want(key, r)) delete bad[r.field][r.id]; else bad[r.field][r.id] = true;
      } else {
        const options = choices(c, r);
        assert.ok(options.includes(want(key, r)), `${c.id} ${r.field} offers the key`);
        assert.ok(options.length >= 4, `${c.id} ${r.field} has wrong choices`);
        bad[r.field][r.id] = options.find((v) => v !== want(key, r));
      }
      assert.deepEqual(check(c, bad).wrong.map((x) => `${x.field}:${x.id}`), [`${r.field}:${r.id}`], c.id);
    }
  }
});

test('rl-numbers: unset rows are wrong, duplicate ids and a penalty with no turn raise', () => {
  const c = rl.find((x) => x.kind === 'path');
  assert.equal(check(c, {}).ok, false);
  assert.throws(() => solve({ ...c, items: [c.items[0], c.items[0]] }), /unique/);
  assert.throws(() => solve({ ...c, items: [{ ...c.items[0], facts: { ...c.items[0].facts, violationTurn: null } }] }), /penalty/);
});

test('reward-check and first-break: the key passes and one wrong pick or mark fails', () => {
  assert.deepEqual([...new Set(picks.map((c) => c.mode))].sort(), ['first-break', 'reward-check']);
  for (const c of picks) {
    const key = pr.solve(c);
    const [pf, mf] = [pw.pickField(c), pw.markField(c)];
    const build = { [pf]: { ...key[pf] }, [mf]: [...key[mf]] };
    assert.equal(pr.check(c, build).ok, true, c.id);
    for (const { id } of c.items) {
      const pick = structuredClone(build);
      pick[pf][id] = pw.options(c).find((v) => v !== key[pf][id]);
      assert.deepEqual(pr.check(c, pick).wrong, [`pick:${id}`], c.id);
      const mark = structuredClone(build);
      mark[mf] = key[mf].includes(id) ? key[mf].filter((x) => x !== id) : [...key[mf], id];
      assert.deepEqual(pr.check(c, mark).wrong, [`mark:${id}`], c.id);
    }
    assert.equal(pr.check(c, {}).ok, false);
  }
  assert.throws(() => pr.solve({ ...picks[0], items: [picks[0].items[0], picks[0].items[0]] }), /unique/);
});
