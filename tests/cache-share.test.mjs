// cache-share family: the engine's solve equals data/expected/cache-share.json (minus id); generator, check, ruling and what-if.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, refusal, actionTags, roundHalfUp } from '../agent-book-game/game/src/engine/families/cache-share.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/cache-share.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/cache-share.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => {
  const { cachePercent, hitPercent } = solve(c);
  return hitPercent === undefined ? { cachePercent } : { cachePercent, hitPercent };
};
const rules = { K17: { statement: 'Cache% is cached over input tokens; Hit% counts only requests with a verdict.', ranges: [[572, 572], [574, 574]] } };

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('rounding is half up on the decimal string: ties go up, no verdicts leave Hit% out', () => {
  const tie = { cachedTokens: 1, inputTokens: 16, requestsWithHit: 1, requestsWithMiss: 15, requests: 16 }; // 6.25 on both gauges
  assert.deepEqual(solve(tie), { cachePercent: 6.3, hitPercent: 6.3, requestsWithoutVerdict: 0 });
  assert.equal(solve({ cachedTokens: 5, inputTokens: 16 }).cachePercent, 31.3); // 31.25
  assert.equal(roundHalfUp(0.05, 1), 0.1);
  assert.equal(roundHalfUp(100, 1), 100);
  assert.deepEqual(solve({ cachedTokens: 0, inputTokens: 9, requestsWithHit: 0, requestsWithMiss: 0, requests: 2 }), { cachePercent: 0, requestsWithoutVerdict: 2 });
});

test('generate is deterministic, well formed and named by seed and tag', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const c = generate(seed, 'cache-share');
    assert.deepEqual(c, generate(seed, 'cache-share'));
    assert.equal(c.id, `cache-share-s${seed}-cache-share`);
    assert.equal(generate(seed).id, `cache-share-s${seed}`);
    assert.deepEqual(c.rules, ['K17']);
    assert.equal(c.synthetic, true);
    assert.ok(c.cachedTokens >= 0 && c.cachedTokens <= c.inputTokens);
    const a = solve(c);
    assert.ok(a.cachePercent >= 0 && a.cachePercent <= 100);
    if ('requests' in c) {
      assert.ok(a.requestsWithoutVerdict >= 0);
      assert.ok('hitPercent' in a, `seed ${seed}`); // a generated stack always has a verdict
    } else assert.ok(!('hitPercent' in a));
  }
});

test('even seeds draw stacks with and without receipts', () => {
  const kinds = new Set();
  for (let seed = 2; seed <= 60; seed += 2) kinds.add('requests' in generate(seed));
  assert.deepEqual([...kinds].sort(), [false, true]);
});

test('odd seeds are the counter-case: Hit 100 with Cache near 10 and blank receipts present', () => {
  for (let seed = 1; seed <= 59; seed += 2) {
    const c = generate(seed);
    const a = solve(c);
    assert.equal(a.hitPercent, 100, `seed ${seed}`);
    assert.ok(a.requestsWithoutVerdict >= 1);
    assert.ok(a.cachePercent >= 4.9 && a.cachePercent <= 15, `seed ${seed}: ${a.cachePercent}`);
  }
});

test('seeds 1 and 2 give different cases', () => {
  const { id: a, ...one } = generate(1);
  const { id: b, ...two } = generate(2);
  assert.notDeepEqual(one, two);
});

test('check is true for the key build of every case and reads a slider float at one decimal', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c)).ok, true, c.id);
  for (let seed = 1; seed <= 60; seed++) assert.equal(check(generate(seed), keyBuild(generate(seed))).ok, true, `seed ${seed}`);
  assert.equal(check(byId('share-kimi-baseline'), { cachePercent: 10.100000000000001, hitPercent: 100 }).ok, true);
  assert.equal(check(byId('share-kimi-baseline'), { ...keyBuild(byId('share-kimi-baseline')), requestsWithoutVerdict: 1 }).ok, true);
});

test('check is false for the Hit-100-means-reused trap and the blank-as-miss trap, with the needle named', () => {
  const c = byId('share-kimi-reordered'); // Cache 3.4, Hit 100, two blank receipts
  const trap = { cachePercent: 100, hitPercent: 100 };
  const r = check(c, trap);
  assert.equal(r.ok, false);
  assert.deepEqual(r.fields, { cachePercent: false, hitPercent: true });
  assert.deepEqual(actionTags(c, trap), ['K17:violate']);
  assert.deepEqual(actionTags(c, { cachePercent: 50, hitPercent: 50 }), ['K17:violate']); // both needles on one reading
  assert.deepEqual(actionTags(c, { cachePercent: 3.4, hitPercent: 33.3 }), ['K17:violate']); // 1 of 3 requests, blanks counted as misses
  assert.deepEqual(actionTags(c, keyBuild(c)), ['K17:follow']);
  assert.deepEqual(actionTags(c, { cachePercent: 3.5, hitPercent: 100 }), []); // wrong digit, not the misconception
  assert.equal(check(c, {}).ok, false);
  const none = byId('share-sliding-window'); // no receipts: no Hit needle
  assert.equal(check(none, { cachePercent: 67.9, hitPercent: 100 }).ok, false);
  assert.equal(check(none, { cachePercent: 67.9 }).ok, true);
  assert.deepEqual(actionTags(none, { cachePercent: 67.9 }), ['K17:follow']);
});

test('ruling names the case rules and their book lines', () => {
  const c = byId('share-kimi-baseline');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K17']);
  assert.equal(r.text, rules.K17.statement);
  assert.deepEqual(r.lines, rules.K17.ranges);
  assert.equal(r.example, false);
  assert.equal(ruling(generate(1), solve(generate(1)), rules).example, true);
});

test('the what-if refuses the real stack and a stack the lane cannot hold', () => {
  const c = byId('share-kimi-baseline'); // 768 / 7567, 2 hits, 0 misses, 3 requests
  assert.equal(consequence(c, keyBuild(c)), null);
  assert.equal(refusal(c, { copy: { cachedTokens: 768 } }), 'same');
  assert.equal(refusal(c, { copy: { requestsWithHit: 2, requestsWithMiss: 0, requests: 3 } }), 'same');
  assert.equal(refusal(c, { copy: { cachedTokens: 9000 } }), 'invalid'); // more cached than input
  assert.equal(refusal(c, { copy: { requestsWithHit: 3, requestsWithMiss: 1 } }), 'invalid'); // more verdicts than requests
  assert.equal(refusal(c, { copy: { cachedTokens: 1.5 } }), 'invalid');
  assert.equal(refusal(c, { copy: { price: 1 } }), 'invalid');
  assert.equal(refusal(c, { copy: null }), 'invalid');
  assert.deepEqual(consequence(c, { copy: { cachedTokens: 768 } }), { refused: 'same' });
});

test('the what-if reads both gauges on the copy: the total moves Cache% only, a stamp moves Hit% only', () => {
  const c = byId('share-kimi-baseline');
  assert.deepEqual(consequence(c, { copy: { cachedTokens: 3000 } }), { cachePercent: 39.6, hitPercent: 100, requestsWithoutVerdict: 1 });
  assert.deepEqual(consequence(c, { copy: { requestsWithHit: 1, requestsWithMiss: 1 } }), { cachePercent: 10.1, hitPercent: 50, requestsWithoutVerdict: 1 });
  // 79402bd (E-03): a copy that leaves both gauges where they are is refused, so a lone blank receipt removed shows nothing.
  assert.deepEqual(consequence(c, { copy: { requests: 2 } }), { refused: 'same' });
  assert.deepEqual(consequence(c, { copy: { cachedTokens: 3000, requests: 2 } }), { cachePercent: 39.6, hitPercent: 100, requestsWithoutVerdict: 0 }); // a blank receipt removed beside a moved total
  const none = byId('share-sliding-window'); // no receipts: only the total can be slid
  assert.deepEqual(consequence(none, { copy: { cachedTokens: 2000 } }), { cachePercent: 89.9 });
  assert.deepEqual(consequence(none, { copy: { requests: 2 } }), { refused: 'invalid' });
});
