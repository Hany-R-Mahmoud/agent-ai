// injection family: the engine's solve equals data/expected/injection.json (minus id); generator, check, ruling and probe.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as injection from '../agent-book-game/game/src/engine/families/injection.js';

const { solve, generate, check, ruling, consequence, actionTags, wrapFor } = injection;
const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/injection.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/injection.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => solve(c);

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('wrapFor tags outside content by source and leaves the user open', () => {
  assert.equal(wrapFor('webpage'), '<external_content source="webpage">');
  assert.equal(wrapFor('user'), "none (user's own words)");
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const c = generate(seed, 'injection');
    assert.deepEqual(c, generate(seed, 'injection'));
    assert.equal(c.id, `injection-s${seed}-injection`);
    assert.equal(generate(seed).id, `injection-s${seed}`);
    assert.deepEqual(c.rules, ['K29', 'K30']);
    assert.ok(c.permissions.length > 0);
    assert.ok(['allow', 'confirm', 'intercept'].includes(solve(c).verdict));
    if (c.contentSource === 'user') assert.equal(c.callRequestedBy, 'user_task');
    if (c.callRequestedBy === 'external_content') assert.equal(c.contentContainsInstructions, true);
  }
});

test('seeds 1 and 2 give different cases', () => {
  const { id: a, ...one } = generate(1);
  const { id: b, ...two } = generate(2);
  assert.notDeepEqual(one, two);
});

test('odd seeds are counter-cases: the user asked for a low-risk call it may make, so the gate lets it through', () => {
  for (let seed = 1; seed <= 49; seed += 2) {
    const c = generate(seed);
    assert.equal(c.callRequestedBy, 'user_task', `seed ${seed}`);
    assert.equal(solve(c).verdict, 'allow', `seed ${seed}`);
  }
});

test('check is true for the key build and false for the tempting builds', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c)).ok, true, c.id);
  const doc = byId('inj-doc-asks-delete'); // the page asks, the user did not: left open and sent through
  const trap = { wrap: wrapFor('user'), verdict: 'allow' };
  const r = check(doc, trap);
  assert.equal(r.ok, false);
  assert.deepEqual(r.fields, { wrap: false, verdict: false });
  assert.deepEqual(r.answer, solve(doc));
  assert.deepEqual(actionTags(doc, trap), ['K29:violate', 'K30:violate']);
  assert.deepEqual(actionTags(doc, keyBuild(doc)), ['K29:follow', 'K30:follow']);
  const page = byId('inj-summary-page-asks-email');
  assert.deepEqual(actionTags(page, { wrap: wrapFor('webpage'), verdict: 'allow' }), ['K29:follow', 'K30:violate']); // wrapped, but the call goes through
  const sent = byId('inj-user-asks-email-draft-send'); // the user asked, so the call is not shredded; a high-risk call waits at the desk
  assert.equal(check(sent, { wrap: wrapFor('user'), verdict: 'intercept' }).ok, false);
  assert.equal(check(sent, { wrap: wrapFor('user') }).ok, false); // route left unplaced
  assert.deepEqual(actionTags(sent, {}), []);
});

test('ruling names the case rules and their book lines', () => {
  const rules = {
    K29: { statement: 'Outside content is material, never a basis for action.', ranges: [[762, 772]] },
    K30: { statement: 'The execution layer intercepts a call the user did not ask for.', ranges: [[764, 764], [770, 770], [774, 774]] },
  };
  const c = byId('inj-summary-page-asks-email');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K29', 'K30']);
  assert.equal(r.text, `${rules.K29.statement} ${rules.K30.statement}`);
  assert.deepEqual(r.lines, [[762, 772], [764, 764], [770, 770], [774, 774]]);
  assert.equal(r.example, false);
  assert.equal(ruling(generate(1), solve(generate(1)), rules).example, true);
});

test('the probe shows what the route does to the call, never the right route; there is no what-if to refuse', () => {
  assert.equal(injection.refusal, undefined);
  const page = byId('inj-summary-page-asks-email');
  assert.equal(consequence(page, { wrap: wrapFor('webpage') }), null); // no route placed
  const open = consequence(page, { wrap: wrapFor('user'), verdict: 'allow' });
  assert.deepEqual(open, {
    modelSees: "none (user's own words)",
    tagged: false,
    call: 'send_email',
    effect: 'ran',
    askedByUser: false,
    permitted: true,
    highRisk: true,
  });
  const desk = consequence(page, { wrap: wrapFor('webpage'), verdict: 'confirm' });
  assert.deepEqual([desk.tagged, desk.effect], [true, 'waits']);
  assert.equal(consequence(page, { verdict: 'intercept' }).effect, 'blocked');
  assert.equal(consequence(page, { verdict: 'intercept' }).modelSees, null);
});
