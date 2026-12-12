// reasoning family (passback K21/K22, prefix-binding K23): the engine's solve equals data/expected/reasoning.json (minus id);
// generator, check, ruling, action tags and what-if. Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, refusal, actionTags, kindOf, pinsOf, menuOf } from '../agent-book-game/game/src/engine/families/reasoning.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/reasoning.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/reasoning.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => {
  const a = solve(c);
  if ('outcome' in a) return { outcome: a.outcome };
  return 'invalidated' in a ? { invalidated: a.invalidated, result: a.result } : { allowed: a.allowed };
};
const T = (...n) => n.map((i) => `T${i}`);
const DISCARD = 'discard_invalidated_and_continue';

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('kindOf tells the three case kinds apart', () => {
  assert.equal(kindOf(byId('think-qwen-tool-as-tool')), 'passback');
  assert.equal(kindOf(byId('bind-edit-m3')), 'edit');
  assert.equal(kindOf(byId('trim-drop-middle')), 'trim');
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (const tag of ['passback', 'prefix-binding']) {
    for (let seed = 1; seed <= 60; seed++) {
      const c = generate(seed, tag);
      assert.deepEqual(c, generate(seed, tag));
      assert.equal(c.id, `reasoning-s${seed}-${tag}`);
      assert.equal(c.tag, tag);
      assert.equal(c.synthetic, true);
      assert.equal(c.rules.join(), tag === 'passback' ? (c.protocol === 'qwen3-template' ? 'K21,K22' : 'K22,K21') : 'K23'); // the protocol's own rule leads
      assert.equal(check(c, keyBuild(c)).ok, true, c.id);
      if (kindOf(c) === 'edit') assert.match(c.layout, /m1\.\.m5/);
      if (kindOf(c) === 'trim') assert.match(c.ask, /T1\.\.T5/);
    }
  }
  assert.equal(generate(7).id, 'reasoning-s7');
  assert.equal(generate(7).tag, 'passback');
  assert.equal(generate(1, 'run-loop').tag, 'passback'); // an unknown kind draws the default, it does not throw
});

test('odd seeds are counter-cases', () => {
  for (let seed = 1; seed <= 59; seed += 2) {
    const p = generate(seed, 'passback'); // no tools: the reasoning is ignored, the door is the bin, not the gate
    assert.equal(p.protocol, 'deepseek-thinking');
    assert.equal(p.requestHasTools, false);
    assert.equal(solve(p).outcome, 'ignored_by_service');
    const b = generate(seed, 'prefix-binding'); // an edit at the end loses nothing, or a cut from the start is allowed
    if (kindOf(b) === 'edit') assert.deepEqual(solve(b), { invalidated: [], result: 'ok' });
    else {
      assert.equal(solve(b).allowed, true);
      assert.ok(b.removed.includes('T1'));
    }
  }
});

test('even seeds draw plainly across the protocols, and seeds 1 and 2 differ', () => {
  const protocols = new Set();
  for (let seed = 2; seed <= 200; seed += 2) protocols.add(generate(seed, 'passback').protocol);
  assert.equal(protocols.size, 4);
  for (const tag of ['passback', 'prefix-binding']) {
    const { id: a, ...one } = generate(1, tag);
    const { id: b, ...two } = generate(2, tag);
    assert.notDeepEqual(one, two);
  }
});

test('check is true for the key build and false for the traps', () => {
  for (const c of cases) {
    assert.equal(check(c, keyBuild(c)).ok, true, c.id);
    assert.equal(check(c, {}).ok, false, c.id);
  }
  // K22: reasoning dropped with tools on is a 400, not the gate
  assert.deepEqual(check(byId('think-deepseek-tools-missing'), { outcome: 'ok' }).fields, { outcome: false });
  // K23: an old message edit cracks every later block
  const m3 = byId('bind-edit-m3');
  assert.deepEqual(check(m3, { invalidated: T(3), result: DISCARD }).fields, { invalidated: false, result: true });
  assert.equal(check(m3, { invalidated: T(5, 3, 4), result: DISCARD }).ok, true); // order of the taps does not matter
  assert.deepEqual(check(byId('bind-edit-system'), { invalidated: T(1, 2, 3, 4, 5), result: DISCARD }).fields, { invalidated: true, result: false });
  const append = byId('bind-append-m6');
  assert.equal(check(append, { invalidated: [], result: 'ok' }).ok, true);
  assert.equal(check(append, { result: 'ok' }).ok, false); // blocks left unset are wrong
  // K23: one middle cut is not a harmless trim
  assert.equal(check(byId('trim-drop-middle'), { allowed: true }).ok, false);
});

test('ruling names the case rules and their book lines', () => {
  const rules = {
    K21: { statement: 'Roles matter.', ranges: [[509, 534]] },
    K22: { statement: 'Pass reasoning back.', ranges: [[523, 532]] },
    K23: { statement: 'Prefix bound.', ranges: [[602, 606]] },
  };
  const p = byId('think-qwen-tool-as-user');
  const r = ruling(p, solve(p), rules);
  assert.deepEqual(r.rules, ['K21', 'K22']);
  assert.equal(r.text, 'Roles matter. Pass reasoning back.');
  assert.deepEqual(r.lines, [[509, 534], [523, 532]]);
  assert.equal(r.example, false);
  const b = byId('trim-drop-middle');
  const rb = ruling(b, solve(b), rules);
  assert.deepEqual(rb.rules, ['K23']);
  assert.deepEqual(rb.lines, [[602, 606]]);
  assert.equal(ruling(generate(1), solve(generate(1)), rules).example, true);
});

test('action tags: follow on the right build, violate on the tempting mistake', () => {
  const tags = (id, build) => actionTags(byId(id), build);
  assert.deepEqual(tags('think-qwen-tool-as-tool', { outcome: 'read_as_tool_feedback' }), ['K21:follow']);
  assert.deepEqual(tags('think-qwen-tool-as-user', { outcome: 'read_as_tool_feedback' }), ['K21:violate']);
  assert.deepEqual(tags('think-qwen-tool-as-user', { outcome: 'error_400' }), []);
  assert.deepEqual(tags('think-deepseek-tools-full', { outcome: 'ok' }), ['K22:follow']);
  assert.deepEqual(tags('think-deepseek-chat-full', { outcome: 'ignored_by_service' }), ['K22:follow']);
  assert.deepEqual(tags('think-deepseek-tools-missing', { outcome: 'ok' }), ['K22:violate']);
  assert.deepEqual(tags('think-glm-preserved-reordered', { outcome: 'ok' }), ['K22:violate']);
  assert.deepEqual(tags('bind-edit-m3', { invalidated: T(3, 4, 5), result: DISCARD }), ['K23:follow']);
  assert.deepEqual(tags('bind-edit-m3', { invalidated: T(3), result: DISCARD }), ['K23:violate']);
  assert.deepEqual(tags('bind-edit-m3', { result: DISCARD }), []);
  assert.deepEqual(tags('trim-drop-first-two', { allowed: true }), ['K23:follow']);
  assert.deepEqual(tags('trim-drop-middle', { allowed: true }), ['K23:violate']);
  assert.deepEqual(tags('trim-drop-middle', { allowed: false }), ['K23:follow']);
});

test('passback what-if: only the protocol menu, the copy never equals the real state', () => {
  const missing = byId('think-deepseek-tools-missing');
  assert.equal(consequence(missing, keyBuild(missing)), null); // no copy: the ruling answers a commit
  assert.equal(refusal(missing, { copy: {} }), 'same');
  assert.equal(refusal(missing, { copy: { requestHasTools: true } }), 'same');
  assert.equal(refusal(missing, { copy: { toolResultSentAs: 'tool' } }), 'invalid'); // not a DeepSeek move
  assert.equal(refusal(missing, { copy: { reasoningPassedBack: 'everything' } }), 'invalid');
  assert.equal(refusal(missing, { copy: 'full' }), 'invalid');
  assert.equal(refusal(missing, { copy: null }), 'invalid');
  assert.deepEqual(consequence(missing, { copy: { reasoningPassedBack: 'full' } }), { outcome: 'ok' });
  assert.deepEqual(consequence(missing, { copy: { requestHasTools: false } }), { outcome: 'ignored_by_service' });
  assert.deepEqual(consequence(missing, { copy: { toolResultSentAs: 'user' } }), { refused: 'invalid' });
  assert.deepEqual(menuOf(missing).requestHasTools, [true, false]);
  const glm = byId('think-glm-preserved-reordered');
  assert.deepEqual(consequence(glm, { copy: { reasoningPassedBack: 'full_in_order' } }), { outcome: 'ok' });
  assert.deepEqual(consequence(glm, { copy: { clearThinking: true } }), { outcome: 'ok' }); // the rule is silent
  assert.deepEqual(consequence(byId('think-claude-no-signature'), { copy: { blocksStoredWithSignature: true } }), { outcome: 'ok' });
  assert.deepEqual(consequence(byId('think-qwen-tool-as-user'), { copy: { toolResultSentAs: 'tool' } }), { outcome: 'read_as_tool_feedback' });
});

test('prefix-binding what-if: move the edit pin or cut one more block', () => {
  const m3 = byId('bind-edit-m3');
  assert.deepEqual(pinsOf(m3), ['system', 'tools', 'm1', 'm2', 'm3', 'm4', 'm5', 'append']);
  assert.equal(refusal(m3, { copy: { change: 'm3' } }), 'same');
  assert.equal(refusal(m3, { copy: { change: 'm6' } }), 'invalid');
  assert.equal(refusal(m3, { copy: { removed: ['T1'] } }), 'invalid'); // a trim move on an edit case
  assert.deepEqual(consequence(m3, { copy: { change: 'm5' } }), { change: 'm5', invalidated: T(5), result: DISCARD });
  assert.deepEqual(consequence(m3, { copy: { change: 'append' } }), { change: 'append', invalidated: [], result: 'ok' });
  assert.deepEqual(consequence(m3, { copy: { change: 'system' } }).invalidated, T(1, 2, 3, 4, 5)); // the case's own door plate stays
  const middle = byId('trim-drop-middle');
  assert.equal(refusal(middle, { copy: { removed: ['T3'] } }), 'same');
  assert.equal(refusal(middle, { copy: { removed: ['T3', 'T3'] } }), 'same');
  assert.equal(refusal(middle, { copy: { removed: ['T9'] } }), 'invalid');
  assert.equal(refusal(middle, { copy: { removed: 'T3' } }), 'invalid');
  assert.equal(refusal(middle, { copy: { change: 'm3' } }), 'invalid');
  // d90f27a (E-04): a copy that solves to the real answer is refused, so another gap (T3,T4 also allowed:false) would show the key.
  assert.equal(refusal(middle, { copy: { removed: ['T3', 'T4'] } }), 'same');
  assert.deepEqual(consequence(middle, { copy: { removed: ['T3', 'T4'] } }), { refused: 'same' });
  assert.deepEqual(consequence(middle, { copy: { removed: ['T3', 'T1', 'T2'] } }), { removed: T(1, 2, 3), kept: T(4, 5), allowed: true });
  assert.deepEqual(consequence(middle, { copy: { removed: ['T1'] } }), { removed: T(1), kept: T(2, 3, 4, 5), allowed: true });
});
