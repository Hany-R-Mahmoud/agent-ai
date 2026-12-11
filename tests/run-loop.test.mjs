// run-loop family: the engine's solve equals data/expected/run-loop.json (minus id); generator, check, ruling and what-if.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, refusal, actionTags } from '../agent-book-game/game/src/engine/families/run-loop.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/run-loop.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/run-loop.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => {
  const { modelCalls, toolMessages, totalMessages, outcome } = solve(c);
  return { modelCalls, toolMessages, totalMessages, outcome };
};
const search = (n) => Array.from({ length: n }, () => ({ tool_calls: ['search'] }));

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (let seed = 1; seed <= 50; seed++) {
    const c = generate(seed, 'run-loop');
    assert.deepEqual(c, generate(seed, 'run-loop'));
    assert.equal(c.id, `run-loop-s${seed}-run-loop`);
    assert.equal(generate(seed).id, `run-loop-s${seed}`);
    assert.equal(c.modelReplies.at(-1), 'final');
    assert.ok(c.modelReplies.length - 1 <= 12);
    assert.ok(['answered', 'round_limit'].includes(solve(c).outcome));
  }
});

test('odd seeds are counter-cases: the final reply is past the cap of eight', () => {
  for (let seed = 1; seed <= 49; seed += 2) {
    const a = solve(generate(seed));
    assert.equal(a.outcome, 'round_limit', `seed ${seed}`);
    assert.equal(a.modelCalls, 8);
  }
});

test('seeds 1 and 2 give different cases', () => {
  const { id: a, ...one } = generate(1);
  const { id: b, ...two } = generate(2);
  assert.notDeepEqual(one, two);
});

test('check is true for the key build and false for the follow-to-final trap', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c)).ok, true, c.id);
  const c = byId('loop-final-on-call-nine');
  const trap = { modelCalls: 9, toolMessages: 8, totalMessages: 19, outcome: 'answered' };
  const r = check(c, trap);
  assert.equal(r.ok, false);
  assert.deepEqual(r.fields, { modelCalls: false, toolMessages: true, totalMessages: false, outcome: false });
  assert.deepEqual(actionTags(c, trap), ['K8:violate']);
  assert.deepEqual(actionTags(c, keyBuild(c)), ['K8:follow']);
  assert.equal(check(c, {}).ok, false); // dials left unset are wrong, not zero
});

test('ruling names the case rules and their book lines', () => {
  const rules = { K8: { statement: 'The run loop calls the model at most eight times.', ranges: [[249, 249], [339, 369]] } };
  const c = byId('loop-vancouver');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K8']);
  assert.equal(r.text, rules.K8.statement);
  assert.deepEqual(r.lines, rules.K8.ranges);
  assert.equal(r.example, false);
  assert.equal(ruling(generate(1), solve(generate(1)), rules).example, true);
});

test('the what-if copy is refused when it is the real roll or fewer than three replies away', () => {
  const c = byId('loop-vancouver'); // two replies
  assert.equal(consequence(c, keyBuild(c)), null);
  assert.equal(refusal(c, { copy: c.modelReplies }), 'same');
  assert.equal(refusal(c, { copy: [...c.modelReplies, ...search(2)] }), 'near');
  assert.equal(refusal(c, { copy: 'final' }), 'invalid');
  assert.deepEqual(consequence(c, { copy: search(2) }), { refused: 'near' });
});

test('the what-if shows where the copy ends, the cap included, never the real answer', () => {
  const c = byId('loop-vancouver');
  const short = consequence(c, { copy: [...search(4), 'final'] }); // five replies, three more than the real two
  assert.deepEqual([short.modelCalls, short.toolMessages, short.totalMessages, short.outcome], [5, 4, 11, 'answered']);
  const capped = consequence(c, { copy: [...search(9), 'final'] }); // lengthened past eight calls
  assert.deepEqual([capped.modelCalls, capped.toolMessages, capped.totalMessages, capped.outcome], [8, 8, 18, 'round_limit']);
  assert.equal(capped.roles.length, 18);
});
