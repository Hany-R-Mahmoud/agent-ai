// cache-cost family: the engine's solve equals data/expected/cache-cost.json (minus id); generator, check, ruling, stamp pricing and tags.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, price, actionTags } from '../agent-book-game/game/src/engine/families/cache-cost.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/cache-cost.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/cache-cost.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyStamps = (c) => solve(c).perRequest.map((p) => p.prefix);

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('generate is deterministic and named by seed and tag', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const c = generate(seed, 'cache-cost');
    assert.deepEqual(c, generate(seed, 'cache-cost'));
    assert.equal(c.id, `cache-cost-s${seed}-cache-cost`);
    assert.equal(c.requests[0].minute, 0);
    assert.ok(c.prefixTokens >= 1000 && c.prefixTokens <= 50000);
    // no request sits exactly ttl minutes after the write (I-5 edge)
    let w = null;
    for (const r of c.requests) {
      assert.notEqual(r.minute - w, c.timeToLiveMinutes);
      if (w === null || r.minute - w >= c.timeToLiveMinutes) w = r.minute;
    }
  }
  assert.equal(generate(4).id, 'cache-cost-s4');
});

test('seeds 1 and 2 give different cases', () => {
  const { id: a, ...one } = generate(1);
  const { id: b, ...two } = generate(2);
  assert.notDeepEqual(one, two);
});

test('odd seeds are counter-cases: every request pays the write, so caching loses', () => {
  for (let seed = 1; seed <= 49; seed += 2) {
    const a = solve(generate(seed));
    assert.ok(a.perRequest.every((p) => p.prefix === 'write'), `seed ${seed}`);
    assert.ok(a.saved < 0, `seed ${seed}`);
  }
});

test('pricing the key stamps gives the key, for every case', () => {
  for (const c of cases) {
    const { live, misses, ...built } = price(c, keyStamps(c));
    assert.deepEqual(built, solve(c), c.id);
    assert.equal(check(c, { stamps: keyStamps(c) }).ok, true, c.id);
    assert.deepEqual(actionTags(c, { stamps: keyStamps(c) }), ['K18:follow', 'K19:follow'], c.id);
  }
});

test('check is false for a read stamp after the cache expired (K18) and for a second write (K19)', () => {
  const gap = byId('cost-gap-over-ttl');
  const late = { stamps: ['write', 'read', 'read', 'read'] }; // the request at minute 20 finds no stored prefix
  const r = check(gap, late);
  assert.equal(r.ok, false);
  assert.deepEqual(r.fields.stamps, [true, true, false, true]);
  assert.deepEqual(actionTags(gap, late), ['K18:violate']);
  // 79402bd (E-12): the probe no longer lists the faulty stamps; the check (the ruling) keeps them.
  assert.ok(!('misses' in consequence(gap, late)));
  assert.deepEqual(r.built.misses, [2]); // a miss pays the write price again
  assert.equal(consequence(gap, late).perRequest[2].cost, 12700);
  const five = byId('cost-five-in-ttl');
  assert.deepEqual(actionTags(five, { stamps: ['write', 'write', 'read', 'read', 'read'] }), ['K19:violate']);
  assert.equal(check(five, {}).ok, false); // nothing stamped
});

test('the till prices the stamps as they stand: a one-use prefix is a net loss, plain pays full', () => {
  const one = byId('cost-single-request');
  const cached = consequence(one, { stamps: ['write'] });
  assert.deepEqual([cached.total, cached.noCacheTotal, cached.saved, cached.unstamped], [13000, 10500, -2500, 0]);
  const plain = consequence(one, { stamps: ['plain'] });
  assert.deepEqual([plain.total, plain.saved], [10500, 0]);
  assert.equal(consequence(one, {}), null);
  const half = consequence(byId('cost-five-in-ttl'), { stamps: ['write', 'read'] }); // three requests left unstamped count as plain
  assert.equal(half.unstamped, 3);
  assert.equal(half.perRequest[2].cost, 10300);
});

test('ruling names the case rules and their book lines', () => {
  const rules = { K18: { statement: 'The cache expires.', ranges: [[584, 586]] }, K19: { statement: 'Write once, then read.', ranges: [[588, 588]] } };
  const c = byId('cost-five-in-ttl');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K18', 'K19']);
  assert.equal(r.text, 'The cache expires. Write once, then read.');
  assert.deepEqual(r.lines, [[584, 586], [588, 588]]);
  assert.equal(r.example, false);
  assert.equal(ruling(generate(1), solve(generate(1)), rules).example, true);
});
