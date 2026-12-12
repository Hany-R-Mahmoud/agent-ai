// pet-shop family: the engine's solve equals data/expected/pet-shop.json (minus id); generator, check, ruling and the route probe.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as petShop from '../agent-book-game/game/src/engine/families/pet-shop.js';

const { solve, generate, check, ruling, consequence, actionTags, kind, resolve, questionText, ROUTES } = petShop;
const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const readJson = (rel) => JSON.parse(readFileSync(join(bf, rel), 'utf8'));
const ctx = { load: (rel) => readJson(join('data', rel)) };
const cases = readJson('data/cases/pet-shop.json').cases;
const answers = readJson('data/expected/pet-shop.json').answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => solve(c, ctx);

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c, ctx), want, c.id);
  }
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const c = generate(seed, 'pet-shop');
    assert.deepEqual(c, generate(seed, 'pet-shop'));
    assert.equal(c.id, `pet-shop-s${seed}-pet-shop`);
    assert.equal(generate(seed).id, `pet-shop-s${seed}`);
    assert.equal(c.synthetic, true);
    assert.equal(c.cages.length, 100);
    assert.equal(c.cages.filter((x) => x.cat === 'white').length, 10);
    assert.deepEqual(c.rules, [kind(c) === 'events' ? 'K40' : 'K39']);
    solve(c); // no ctx: the cages are inline
  }
});

test('authored pet-shop retry and review keep the cases for each step', () => {
  const cases = readJson('data/ch3/cases/pet-shop.json').cases;
  for (const [step, mode] of [['C3-S030', 'count'], ['C3-S032', 'new_dimension']]) {
    const pool = cases.filter(({ id }) => id.startsWith(`${step}-`));
    assert.equal(pool.length, 2);
    for (const variant of ['retry', 'review']) {
      const draw = generate(1, pool[0].tag, variant, pool, pool[0]);
      assert.equal(draw, pool[1]);
      assert.equal(kind(draw), mode);
      assert.deepEqual(actionTags(draw, solve(draw)), [`${draw.rules[0]}:follow`]);
    }
  }
});

test('generated questions match the parser shapes (cages A-B, odd or even numbered, optional colour)', () => {
  const shapes = [/^How many( white| black)? cats live in (odd|even)-numbered cages\?$/, /^How many( white| black)? cats are in cages \d+-\d+\?$/];
  let seen = 0;
  for (let seed = 2; seed <= 400; seed += 2) {
    const c = generate(seed);
    if (kind(c) !== 'new_dimension') continue;
    seen += 1;
    assert.ok(shapes.some((re) => re.test(c.query.question)), c.query.question);
    const m = /cages (\d+)-(\d+)/.exec(c.query.question);
    if (m) assert.ok(1 <= Number(m[1]) && Number(m[1]) < Number(m[2]) && Number(m[2]) <= 100, c.query.question);
    assert.equal(solve(c).route, 'raw_records');
  }
  assert.ok(seen > 20);
});

test('seeds 1 and 2 give different cases; the cages are shuffled between seeds', () => {
  const { id: a, ...one } = generate(1);
  const { id: b, ...two } = generate(2);
  assert.notDeepEqual(one, two);
  assert.notDeepEqual(generate(3).cages, generate(5).cages);
});

test('odd seeds are counter-cases: a totals question, or events that cancel out', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 199; seed += 2) {
    const c = generate(seed);
    const key = solve(c);
    seen.add(kind(c));
    if (kind(c) === 'count') assert.deepEqual([key.route, key.answer], ['summary', { black: 90, white: 10 }], `seed ${seed}`);
    else assert.deepEqual(key, { totals: { black: 90, white: 10 }, summaryUpdates: 2 }, `seed ${seed}`);
  }
  assert.deepEqual([...seen].sort(), ['count', 'events']);
});

test('even seeds are a plain draw of every shape', () => {
  const seen = new Set();
  for (let seed = 2; seed <= 200; seed += 2) seen.add(kind(generate(seed)));
  assert.deepEqual([...seen].sort(), ['count', 'events', 'new_dimension', 'single']);
});

test('generated events replay on the wall: a change flips the colour, a remove names a live cage, new cages start at 101', () => {
  for (let seed = 2; seed <= 200; seed += 2) {
    const c = generate(seed);
    if (kind(c) !== 'events') continue;
    const live = new Map(c.cages.map((x) => [x.cage, x.cat]));
    for (const e of c.events) {
      if (e.op === 'add') assert.ok(e.cage > 100 && !live.has(e.cage), `seed ${seed}`);
      else assert.ok(live.has(e.cage), `seed ${seed}`);
      if (e.op === 'remove') live.delete(e.cage);
      else live.set(e.cage, e.cat);
    }
    assert.equal(solve(c).summaryUpdates, c.events.length);
  }
});

test('check is true for the key build and false for the tempting builds', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c), ctx).ok, true, c.id);
  const dim = byId('pet-odd-cages'); // a new dimension answered from the totals ledger
  const trap = { route: 'summary', answer: { black: 90, white: 10 } };
  const r = check(dim, trap, ctx);
  assert.equal(r.ok, false);
  assert.deepEqual(r.fields, { route: false, answer: false });
  assert.deepEqual(r.answer, { route: 'raw_records', answer: 50 });
  assert.deepEqual(actionTags(dim, trap, ctx), ['K39:violate']);
  assert.deepEqual(actionTags(dim, keyBuild(dim), ctx), ['K39:follow']);
  const right = check(dim, { route: 'raw_records', answer: 49 }, ctx); // the right source, a miscount
  assert.deepEqual([right.ok, right.fields], [false, { route: true, answer: false }]);
  assert.equal(check(byId('pet-cage-37'), { route: 'raw_records', answer: 'black' }, ctx).ok, false); // slow source is not the fastest
  assert.equal(check(byId('pet-totals'), { route: 'summary' }, ctx).ok, false); // answer left unplaced
  const swap = byId('pet-events-swap-37'); // the whole wall recounted: no update was made
  const recount = { totals: { black: 89, white: 11 }, summaryUpdates: 0 };
  assert.equal(check(swap, recount, ctx).ok, false);
  assert.deepEqual(actionTags(swap, recount, ctx), ['K40:violate']);
  assert.deepEqual(actionTags(swap, keyBuild(swap), ctx), ['K40:follow']);
  assert.equal(check(byId('pet-events-three-events'), { totals: { black: 90, white: 10 }, summaryUpdates: 2 }, ctx).ok, false);
  assert.deepEqual(actionTags(swap, {}, ctx), []);
  assert.deepEqual(actionTags(dim, {}, ctx), []);
});

test('ruling names the case rules and their book lines', () => {
  const rules = {
    K39: { statement: 'Single-record questions read the record or its index.', ranges: [[1015, 1020]] },
    K40: { statement: 'Code keeps the summary counts up to date from events.', ranges: [[1018, 1018]] },
  };
  const c = byId('pet-cage-37');
  const r = ruling(c, solve(c, ctx), rules);
  assert.deepEqual(r.rules, ['K39']);
  assert.equal(r.text, rules.K39.statement);
  assert.deepEqual(r.lines, [[1015, 1020]]);
  assert.equal(r.example, false);
  const e = ruling(byId('pet-events-swap-37'), null, rules);
  assert.deepEqual([e.rules, e.lines], [['K40'], [[1018, 1018]]]);
  assert.equal(ruling(generate(1), null, rules).example, true);
});

test('the clock shows reads and whether the source can answer, never the value; no what-if lane to refuse', () => {
  assert.equal(petShop.refusal, undefined);
  const single = byId('pet-cage-37');
  assert.equal(consequence(single, {}, ctx), null); // no route placed
  assert.deepEqual(consequence(single, { route: 'record_index' }, ctx), { kind: 'query', route: 'record_index', reads: 1, answered: true });
  assert.deepEqual(consequence(single, { route: 'summary' }, ctx), { kind: 'query', route: 'summary', reads: 1, answered: false });
  assert.deepEqual(consequence(single, { route: 'raw_records' }, ctx), { kind: 'query', route: 'raw_records', reads: 100, answered: true });
  assert.equal(consequence(byId('pet-totals'), { route: 'summary' }, ctx).answered, true);
  assert.equal(consequence(byId('pet-odd-cages'), { route: 'summary' }, ctx).answered, false);
  const swap = byId('pet-events-swap-37');
  assert.equal(consequence(swap, {}, ctx), null);
  assert.deepEqual(consequence(swap, { summaryUpdates: 1 }, ctx), { kind: 'events', touches: 1 });
  assert.deepEqual(consequence(swap, { summaryUpdates: 0 }, ctx), { kind: 'events', touches: 100 }); // recount the whole wall
  const grown = byId('pet-events-add-and-remove'); // 101 added, cage 2 removed: still 100 on the wall
  assert.equal(consequence(grown, { summaryUpdates: 0 }, ctx).touches, 100);
});

test('the cheapest source that can answer is the key route, for the data and for generated cases', () => {
  const fastest = (c) => {
    const ok = ROUTES.map((route) => consequence(c, { route }, ctx)).filter((x) => x.answered);
    const min = Math.min(...ok.map((x) => x.reads));
    const best = ok.filter((x) => x.reads === min);
    assert.equal(best.length, 1, c.id);
    return best[0].route;
  };
  for (const c of cases.filter((x) => kind(x) !== 'events')) assert.equal(fastest(c), solve(c, ctx).route, c.id);
  for (let seed = 1; seed <= 100; seed++) {
    const c = generate(seed);
    if (kind(c) !== 'events') assert.equal(fastest(c), solve(c).route, c.id);
  }
});

test('resolve inlines the wall of a cagesFile case; the question card text comes from the query', () => {
  const c = byId('pet-cage-37');
  const rc = resolve(c, ctx);
  assert.equal(rc.cages.length, 100);
  assert.deepEqual(solve(rc), solve(c, ctx));
  assert.equal(resolve(rc), rc);
  assert.equal(consequence(rc, { route: 'raw_records' }).reads, 100); // no ctx needed once resolved
  assert.equal(questionText(c), 'What colour is the cat in cage 37?');
  assert.equal(questionText(byId('pet-totals')), 'How many cats of each colour are there?');
  assert.equal(questionText(byId('pet-odd-cages')), 'How many cats live in odd-numbered cages?');
  assert.equal(questionText(byId('pet-events-swap-37')), byId('pet-events-swap-37').ask);
});
