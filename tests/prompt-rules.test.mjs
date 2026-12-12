// prompt-rules family (K24 rule-scope, K25 sop): the engine's solve equals data/expected/prompt-rules.json (minus id); generator, check, ruling and what-if.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check, ruling, consequence, refusal, actionTags, cards } from '../agent-book-game/game/src/engine/families/prompt-rules.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/prompt-rules.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/prompt-rules.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);

test('knowledge review keys, failed gates and replay stay on the authored procedure', () => {
  const authored = JSON.parse(readFileSync(join(bf, 'data/ch3/cases/prompt-rules.json'), 'utf8')).cases;
  const keys = JSON.parse(readFileSync(join(bf, 'data/ch3/expected/prompt-rules.json'), 'utf8')).answers;
  for (const c of authored) {
    const { id, ...answer } = keys.find((key) => key.id === c.id);
    assert.deepEqual(solve(c), answer, id);
    assert.equal(check(c, answer).ok, true);
    assert.equal(check(c, { ...answer, steps: [] }).ok, false);
    assert.equal(check(c, { ...answer, outcome: null }).ok, false);
    assert.equal(generate(1, c.tag, 'retry', authored, c), authored.find((row) => row !== c));
  }
  const [unsupported, verified] = authored;
  assert.equal(solve({ ...unsupported, review: { ...unsupported.review, limitReached: false } }).outcome, 'revise');
  assert.deepEqual(solve({ ...verified, review: { ...verified.review, automatedChecksPass: false } }),
    { steps: ['propose', 'review', 'check'], outcome: 'fix_checks' });
});
const keyBuild = (c) => {
  const a = solve(c);
  return 'file' in c ? { endsAt: a.endsAt, actions: a.actions.filter((t) => t !== 'log_error_and_stop') } : { applies: a.applies };
};
const rules = {
  K24: { statement: 'A rule inside a tag applies only to that tag.', ranges: [[648, 669]] },
  K25: { statement: 'A staged task is a procedure with exits.', ranges: [[673, 698]] },
};

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('generate is deterministic, named by seed and tag, and keeps the data rule texts', () => {
  const prompt = byId('scope-read-config').prompt;
  for (const tag of ['rule-scope', 'sop']) {
    for (let seed = 1; seed <= 50; seed++) {
      const c = generate(seed, tag);
      assert.deepEqual(c, generate(seed, tag));
      assert.equal(c.id, `prompt-rules-s${seed}-${tag}`);
      assert.equal(c.tag, tag);
      assert.equal(c.synthetic, true);
      if (tag === 'rule-scope') assert.deepEqual(c.prompt, prompt);
      else assert.ok(c.file.sizeMB >= 0.1 && c.file.sizeMB <= 5);
    }
  }
  assert.equal(generate(7).id, 'prompt-rules-s7');
});

test('seeds 1 and 2 give different cases, per tag', () => {
  for (const tag of ['rule-scope', 'sop']) {
    const { id: a, ...one } = generate(1, tag);
    const { id: b, ...two } = generate(2, tag);
    assert.notDeepEqual(one, two, tag);
  }
});

test('odd seeds are counter-cases, even seeds a plain draw', () => {
  for (let seed = 1; seed <= 49; seed += 2) {
    const s = solve(generate(seed, 'rule-scope')).applies;
    assert.ok(s.length === 0 || s.join() === 'N1,N2,N3', `scope seed ${seed}: ${s}`); // no rule applies, or N3 joins N1 and N2
    const f = generate(seed, 'sop').file;
    assert.ok(!f.exists || f.sizeMB === 1, `sop seed ${seed}`); // a missing file, or exactly 1 MB
    assert.equal(solve(generate(seed, 'sop')).actions.includes('stream'), false);
  }
  for (let seed = 2; seed <= 50; seed += 2) {
    const s = solve(generate(seed, 'rule-scope')).applies;
    assert.ok(s.length >= 1 && s.join() !== 'N1,N2,N3', `scope seed ${seed}`);
    const f = generate(seed, 'sop').file;
    assert.ok(f.exists && f.sizeMB !== 1, `sop seed ${seed}`);
  }
});

test('check is true for the key build, false for the trap builds, with the tags', () => {
  for (const c of cases) {
    assert.equal(check(c, keyBuild(c)).ok, true, c.id);
    assert.deepEqual(actionTags(c, keyBuild(c)), [`${'file' in c ? 'K25' : 'K24'}:follow`], c.id);
  }
  // K24: N3 (or any card from another tag) in the tray when it does not apply.
  const file = byId('scope-file-write-failed-retry');
  const r = check(file, { applies: ['N3'] });
  assert.equal(r.ok, false);
  assert.deepEqual(r.extra, ['N3']);
  assert.deepEqual(actionTags(file, { applies: ['N3'] }), ['K24:violate']);
  assert.equal(check(file, { applies: [] }).ok, true); // no rule applies
  assert.equal(check(file, {}).ok, false); // an untouched tray (no answer given) never wins a "no rule" draw
  // 18bea36: the old "an unset tray is an empty tray" line contradicted the one above; an untouched tray also earns no follow tag.
  assert.deepEqual(actionTags(file, {}), []);
  const get = byId('scope-get-timed-out');
  assert.deepEqual(check(get, { applies: ['N1', 'N2', 'N3'] }).extra, ['N3']);
  assert.equal(check(get, { applies: ['N2', 'N1'] }).ok, true); // order does not matter
  const pay = byId('scope-post-payment-timed-out');
  const short = check(pay, { applies: ['N1', 'N2'] });
  assert.deepEqual([short.ok, short.missing, actionTags(pay, { applies: ['N1', 'N2'] })], [false, ['N3'], []]);
  // K25: a missing file stops at check; exactly 1 MB is not streamed.
  const missing = byId('sop-missing');
  assert.equal(check(missing, { endsAt: 'check', actions: [] }).ok, true);
  const through = check(missing, { endsAt: 'verify', actions: [] });
  assert.equal(through.ok, false);
  assert.deepEqual(actionTags(missing, { endsAt: 'verify', actions: [] }), ['K25:violate']);
  assert.equal(check(missing, { endsAt: 'check', actions: ['backup'] }).ok, false);
  const one = byId('sop-exactly-1mb');
  assert.deepEqual(check(one, { endsAt: 'verify', actions: ['stream'] }).extra, ['stream']);
  assert.deepEqual(actionTags(one, { endsAt: 'verify', actions: ['stream'] }), ['K25:violate']);
  assert.equal(check(byId('sop-big-config'), { endsAt: 'verify', actions: ['stream', 'backup'] }).ok, true);
  assert.equal(check(byId('sop-config'), { actions: ['backup'] }).ok, false); // no gate placed
  assert.deepEqual(actionTags(byId('sop-config'), { endsAt: 'verify', actions: [] }), []); // a left-out backup is not a violation
});

test('ruling names the case rules and their book lines', () => {
  for (const [id, k, lines] of [['scope-read-config', 'K24', [[648, 669]]], ['sop-config', 'K25', [[673, 698]]]]) {
    const c = byId(id);
    const r = ruling(c, solve(c), rules);
    assert.deepEqual(r.rules, [k]);
    assert.equal(r.text, rules[k].statement);
    assert.deepEqual(r.lines, lines);
    assert.equal(r.example, false);
  }
  assert.equal(ruling(generate(1, 'sop'), solve(generate(1, 'sop')), rules).example, true);
  assert.deepEqual(ruling(generate(2, 'rule-scope'), {}, rules).rules, ['K24']);
});

test('rule-scope what-if: refused when equal or not a token; otherwise only the count of cards, never which', () => {
  const c = byId('scope-read-config');
  assert.equal(cards(c).length, 5);
  assert.equal(consequence(c, keyBuild(c)), null);
  assert.equal(refusal(c, { copy: { ...c.action } }), 'same');
  assert.equal(refusal(c, { copy: { scope: 'file_operation', kind: 'read' } }), 'same'); // side effects default to false
  assert.equal(refusal(c, { copy: { scope: 'sky', kind: 'read' } }), 'invalid');
  assert.equal(refusal(c, { copy: 'network_request' }), 'invalid');
  assert.deepEqual(consequence(c, { copy: { ...c.action } }), { refused: 'same' });
  assert.deepEqual(consequence(c, { copy: { scope: 'network_request', kind: 'retry', externalSideEffects: true } }), { count: 3 });
  assert.deepEqual(consequence(c, { copy: { scope: 'file_operation', kind: 'retry' } }), { count: 0 });
});

test('sop what-if: refused when equal; otherwise the copy walked down the five gates, never the real answer', () => {
  const c = byId('sop-exactly-1mb');
  assert.equal(refusal(c, { copy: { ...c.file } }), 'same');
  assert.equal(refusal(c, { copy: { exists: true, isConfig: false, sizeMB: 0 } }), 'invalid');
  assert.equal(refusal(c, { copy: { exists: 'yes', isConfig: false, sizeMB: 1 } }), 'invalid');
  assert.deepEqual(consequence(c, { copy: { exists: true, isConfig: false, sizeMB: 1.1 } }), {
    steps: ['check', 'classify', 'preprocess', 'execute', 'verify'],
    actions: ['stream'],
    endsAt: 'verify',
  });
  assert.deepEqual(consequence(c, { copy: { exists: false } }), { steps: ['check'], actions: ['log_error_and_stop'], endsAt: 'check' });
  assert.deepEqual(solve(c).actions, []); // the real state is untouched
});
