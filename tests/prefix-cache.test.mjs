// prefix-cache family: the engine's solve equals data/expected/prefix-cache.json (minus id); generator, check, ruling, what-if and tags.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, refusal, actionTags, boundaries, ruleOf } from '../agent-book-game/game/src/engine/families/prefix-cache.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/prefix-cache.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/prefix-cache.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => ('positions' in c ? { withoutCache: solve(c).withoutCache, withCache: solve(c).withCache } : { seam: solve(c).firstChangeAtToken });
const sum = (l) => l.reduce((s, b) => s + b.tokens, 0);

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('generate is deterministic and named by seed and tag, for each tag', () => {
  for (const tag of ['prefix', 'tool-loading', 'kv-work']) {
    for (let seed = 1; seed <= 30; seed++) {
      const c = generate(seed, tag);
      assert.deepEqual(c, generate(seed, tag));
      assert.equal(c.id, `prefix-cache-s${seed}-${tag}`);
      assert.equal(c.synthetic, true);
      assert.ok('positions' in c === (tag === 'kv-work'));
      assert.ok(Object.values(solve(c)).every(Number.isInteger));
    }
  }
  assert.equal(generate(4).id, 'prefix-cache-s4');
});

test('seeds 1 and 2 give different cases', () => {
  for (const tag of ['prefix', 'tool-loading', 'kv-work']) {
    const { id: a, ...one } = generate(1, tag);
    const { id: b, ...two } = generate(2, tag);
    assert.notDeepEqual(one, two, tag);
  }
});

test('odd seeds are counter-cases: change at the front (nothing reused) or none (all reused); kv-work draws a large N', () => {
  for (let seed = 1; seed <= 59; seed += 2) {
    const c = generate(seed, 'prefix');
    const a = solve(c);
    assert.ok(a.reusedTokens === 0 || a.reusedTokens === sum(c.previous), `seed ${seed}`);
    assert.ok(generate(seed, 'kv-work').positions >= 50);
  }
});

test('ruleOf names the cause of each data case', () => {
  const want = { 'cache-time-in-system': 'K13', 'cache-time-appended': 'K13', 'cache-tools-reordered': 'K14', 'cache-balance-in-first-message': 'K12', 'cache-tool-appended-in-session': 'K28', 'cache-tool-added-to-front-set': 'K28', 'cache-sliding-window': 'K15', 'kv-work-100': 'K16' };
  for (const [id, rule] of Object.entries(want)) assert.equal(ruleOf(byId(id)), rule, id);
});

test('check is true for the key build and false for the tempting seam; tags follow', () => {
  for (const c of cases) {
    assert.equal(check(c, keyBuild(c)).ok, true, c.id);
    assert.deepEqual(actionTags(c, keyBuild(c)), [`${ruleOf(c)}:follow`], c.id);
  }
  const bal = byId('cache-balance-in-first-message'); // seam after only the edited field (3500 + 120)
  const r = check(bal, { seam: 3620 });
  assert.equal(r.ok, false);
  assert.equal(r.fields.firstChangeAtToken, false);
  assert.deepEqual(actionTags(bal, { seam: 3620 }), ['K12:violate']);
  assert.deepEqual(actionTags(byId('cache-time-in-system'), { seam: 10 }), ['K13:violate']);
  assert.deepEqual(actionTags(bal, { seam: 0 }), []); // too early is wrong but not the K12 mistake
  assert.equal(check(bal, {}).ok, false); // no seam placed
  const kv = byId('kv-work-100');
  const trap = { withoutCache: 10000, withCache: 100 }; // N squared
  assert.deepEqual(check(kv, trap).fields, { withoutCache: false, withCache: true });
  assert.deepEqual(actionTags(kv, trap), ['K16:violate']);
});

test('the player seam gives the player own counts (consequence without a copy)', () => {
  const c = byId('cache-time-appended');
  assert.deepEqual(boundaries(c), [0, 2000, 3500, 6500, 6510, 6560]);
  assert.deepEqual(consequence(c, { seam: 6510 }), { firstChangeAtToken: 6510, reusedTokens: 6510, recomputedTokens: 50, newRequestTokens: 6560 });
  assert.equal(consequence(c, {}), null);
});

test('ruling names the case rules and their book lines', () => {
  const rules = Object.fromEntries(['K12', 'K13', 'K14', 'K15', 'K28', 'K16'].map((k, i) => [k, { statement: `rule ${k}`, ranges: [[i + 1, i + 2]] }]));
  const c = byId('cache-time-in-system');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K13', 'K12', 'K14', 'K15', 'K28']); // the case's own rule (ruleOf) leads, the rest keep the case's order
  assert.equal(r.lines.length, 5);
  const tool = byId('cache-tool-added-to-front-set');
  assert.equal(ruling(tool, solve(tool), rules).rules[0], 'K28'); // S040 leads with K28, not K12
  assert.equal(r.example, false);
  const g = generate(3, 'prefix');
  assert.equal(ruling(g, solve(g), rules).example, true);
  assert.deepEqual(ruling(byId('kv-work-4'), solve(byId('kv-work-4')), rules).rules, ['K16']);
});

test('what-if on a strip: the real strip is refused, a changed copy shows its own seam and counts', () => {
  const c = byId('cache-time-appended');
  assert.equal(refusal(c, { copy: c.next }), 'same');
  assert.equal(refusal(c, { copy: [] }), 'invalid');
  assert.equal(refusal(c, { copy: [{ id: 'x', version: 1, tokens: 0 }] }), 'invalid');
  const copy = c.next.map((b, i) => (i === 0 ? { ...b, version: 2 } : b)); // edit the first block of the new strip
  assert.equal(refusal(c, { copy }), null);
  assert.deepEqual(consequence(c, { copy }), { firstChangeAtToken: 0, reusedTokens: 0, recomputedTokens: 6560, newRequestTokens: 6560, matchedBlocks: 0 });
  const mid = c.next.map((b, i) => (i === 2 ? { ...b, version: 2 } : b)); // edit the third block: the seam moves to 3,500
  assert.equal(consequence(c, { copy: mid }).firstChangeAtToken, 3500);
  assert.equal(consequence(c, { copy: mid }).matchedBlocks, 2);
});

test('what-if refusal: a copy that reads the real strip\'s four numbers is refused, so the lane never shows the real answer', () => {
  const c = byId('cache-time-appended'); // real seam 6,500: the old strip survives whole, a time block and the user block are new
  const late = c.next.map((b, i) => (i === 4 ? { ...b, version: 2 } : b)); // edit after the first change: same four numbers as the real strip
  assert.deepEqual(solve({ ...c, next: late }), solve(c));
  assert.equal(refusal(c, { copy: late }), 'same');
  assert.deepEqual(consequence(c, { copy: late }), { refused: 'same' });
  const swapped = [c.next[3], c.next[4], ...c.next.slice(0, 3)]; // blocks moved to the front: different numbers
  assert.equal(refusal(c, { copy: swapped }), null);
  assert.notDeepEqual(consequence(c, { copy: swapped }).reusedTokens, solve(c).reusedTokens);
});

test('what-if on kv-work: a count within two of the real one is refused', () => {
  const c = byId('kv-work-4');
  assert.equal(refusal(c, { copy: 4 }), 'same');
  assert.equal(refusal(c, { copy: 6 }), 'near');
  assert.equal(refusal(c, { copy: 2.5 }), 'invalid');
  assert.deepEqual(consequence(c, { copy: 7 }), { positions: 7, withoutCache: 28, withCache: 7 });
  assert.deepEqual(consequence(c, { copy: 1 }), { positions: 1, withoutCache: 1, withCache: 1 }); // three away
  assert.deepEqual(consequence(c, { copy: 5 }), { refused: 'near' });
  assert.equal(consequence(c, keyBuild(c)), null);
});
