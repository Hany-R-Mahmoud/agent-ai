// skills family (skill-routing, skill-draft): the engine's solve equals data/expected/skills.json (minus id); generator, check, ruling, consequence and tags.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as skills from '../agent-book-game/game/src/engine/families/skills.js';

const { solve, generate, check, ruling, consequence, actionTags, answerOf, shape } = skills;
const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/skills.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/skills.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const keyBuild = (c) => {
  const a = solve(c);
  return 'missing' in a ? { missing: a.missing } : { ...a };
};
const TAGS = ['skill-routing', 'skill-draft'];

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('a skip match beats a use match, and the first matching skill wins', () => {
  const c = { ...byId('skill-new-deck'), catalog: [{ name: 'a', use: ['create_deck'], skip: ['create_deck'] }, ...byId('skill-new-deck').catalog] };
  assert.equal(solve(c).skill, 'pptx');
  assert.equal(solve({ ...c, taskIntent: 'edit_deck', userTypedSlashCommand: true }).bodyArrives, 'client_expands_body_directly');
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (const tag of TAGS) {
    for (let seed = 1; seed <= 60; seed++) {
      const c = generate(seed, tag);
      assert.deepEqual(c, generate(seed, tag));
      assert.equal(c.id, `skills-s${seed}-${tag}`);
      assert.equal(c.tag, tag);
      assert.equal(c.synthetic, true);
      assert.equal(shape(c), tag === 'skill-draft' ? 'draft' : 'routing');
      assert.ok(solve(c));
    }
  }
  assert.equal(generate(3).id, 'skills-s3');
  assert.equal(generate(3).tag, 'skill-routing');
});

test('seeds 1 and 2 give different cases for each tag', () => {
  for (const tag of TAGS) {
    const { id: a, ...one } = generate(1, tag);
    const { id: b, ...two } = generate(2, tag);
    assert.notDeepEqual(one, two, tag);
  }
});

test('odd seeds are counter-cases: a typed command, or a task no spine matches; a draft that needs nothing', () => {
  for (let seed = 1; seed <= 59; seed += 2) {
    const c = generate(seed, 'skill-routing');
    const a = solve(c);
    if (c.userTypedSlashCommand) assert.equal(a.bodyArrives, 'client_expands_body_directly', `seed ${seed}`);
    else assert.deepEqual(a, { skill: null, bodyArrives: 'none', nextReference: null }, `seed ${seed}`);
    assert.deepEqual(solve(generate(seed, 'skill-draft')), { missing: [] }, `seed ${seed}`);
  }
});

test('the generated catalog keeps the book skill set and the intent comes from it', () => {
  for (let seed = 1; seed <= 60; seed++) {
    const c = generate(seed, 'skill-routing');
    const book = byId('skill-new-deck').catalog;
    for (const s of c.catalog) assert.deepEqual(s, book.find((b) => b.name === s.name));
    assert.ok(book.some((s) => [...s.use, ...s.skip].includes(c.taskIntent)));
  }
});

test('check is true for the key build and false for the traps (routing)', () => {
  for (const c of cases) assert.equal(check(c, keyBuild(c)).ok, true, c.id);
  const deck = byId('skill-new-deck');
  const wrongThread = check(deck, { skill: 'pptx', bodyArrives: 'model_loads_body_via_skill_or_read_tool', nextReference: 'XML reference' });
  assert.equal(wrongThread.ok, false);
  assert.deepEqual(wrongThread.fields, { skill: true, bodyArrives: true, nextReference: false });
  const broad = byId('skill-api-design-chat'); // no spine matches; sending it to a spine is the K32 mistake
  assert.equal(check(broad, { skill: 'api-integration-tests', bodyArrives: 'model_loads_body_via_skill_or_read_tool', nextReference: null }).ok, false);
  assert.equal(check(broad, { skill: null, bodyArrives: 'none', nextReference: null }).ok, true); // null is a real answer
  assert.equal(check(broad, {}).ok, false); // nothing placed is wrong, not null
  assert.equal(check(byId('skill-slash-pptx'), { skill: 'pptx', bodyArrives: 'model_loads_body_via_skill_or_read_tool', nextReference: 'html2pptx.md' }).ok, false);
});

test('check is true for the key build and false for the traps (draft)', () => {
  assert.equal(check(byId('skilldraft-complete'), { missing: [] }).ok, true);
  const vague = byId('skilldraft-vague-description');
  assert.equal(check(vague, { missing: [] }).ok, false); // left as drafted
  assert.equal(check(vague, { missing: ['description'] }).ok, true);
  const r = check(byId('skilldraft-no-done-check'), { missing: ['doneWhen', 'order'] });
  assert.equal(r.ok, false);
  assert.deepEqual(r.fields, { name: true, description: true, appliesTo: true, order: false, confirmWhen: false, doneWhen: true });
  assert.equal(check(vague, {}).ok, false);
});

test('answerOf keeps the part order and ignores unknown parts', () => {
  assert.deepEqual(answerOf(byId('skilldraft-no-done-check'), { missing: ['doneWhen', 'x', 'confirmWhen'] }), { missing: ['confirmWhen', 'doneWhen'] });
  assert.deepEqual(answerOf(byId('skilldraft-complete'), {}), {});
});

test('ruling names the case rules and their book lines', () => {
  const rules = {
    K31: { statement: 'Skills use progressive disclosure.', ranges: [[792, 810]] },
    K32: { statement: 'A Skill description is a routing condition.', ranges: [[804, 806], [842, 842]] },
    K33: { statement: 'A usable Skill answers four questions.', ranges: [[819, 828]] },
  };
  const c = byId('skill-new-deck');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K31', 'K32']);
  assert.equal(r.text, `${rules.K31.statement} ${rules.K32.statement}`);
  assert.deepEqual(r.lines, [[792, 810], [804, 806], [842, 842]]);
  assert.equal(r.example, false);
  const d = byId('skilldraft-vague-description');
  assert.deepEqual(ruling(d, solve(d), rules).lines, [[819, 828]]);
  assert.equal(ruling(generate(1), solve(generate(1)), rules).example, true);
});

test('consequence: the spine the errand reached, and how far each test errand gets', () => {
  const deck = byId('skill-new-deck');
  assert.equal(consequence(deck, {}), null);
  assert.deepEqual(consequence(deck, { skill: 'pptx' }), { spine: 'pptx', bodyLoads: true });
  assert.deepEqual(consequence(deck, { skill: 'price-compare' }), { spine: 'price-compare', bodyLoads: false });
  assert.deepEqual(consequence(deck, { skill: null }), { spine: null, bodyLoads: false });
  assert.equal(consequence(deck, { skill: 'no-such-spine' }), null);
  const noDone = byId('skilldraft-no-done-check'); // present: name, description, appliesTo, order
  assert.deepEqual(consequence(noDone, {}).errands, [
    { id: 'pick', moved: 3, of: 3 },
    { id: 'follow', moved: 1, of: 2 },
    { id: 'finish', moved: 0, of: 1 },
  ]);
  assert.deepEqual(consequence(noDone, { missing: ['confirmWhen', 'doneWhen'] }).errands.map((e) => e.moved), [3, 2, 1]);
});

test('actionTags: K32 for spine and body route, K31 for the thread, K33 for the draft', () => {
  const deck = byId('skill-new-deck');
  const key = keyBuild(deck);
  assert.deepEqual(actionTags(deck, key), ['K32:follow', 'K31:follow']);
  assert.deepEqual(actionTags(deck, { ...key, nextReference: 'XML reference' }), ['K32:follow', 'K31:violate']);
  assert.deepEqual(actionTags(deck, { skill: 'price-compare' }), ['K32:violate']);
  assert.deepEqual(actionTags(deck, {}), []);
  assert.deepEqual(actionTags(byId('skill-api-design-chat'), { skill: 'api-integration-tests' }), ['K32:violate']);
  assert.deepEqual(actionTags(byId('skilldraft-vague-description'), { missing: [] }), ['K33:violate']);
  assert.deepEqual(actionTags(byId('skilldraft-vague-description'), { missing: ['description'] }), ['K33:follow']);
  assert.deepEqual(actionTags(byId('skilldraft-vague-description'), {}), []);
});

test('the benches have no what-if, so the module exports no refusal', () => {
  assert.equal(skills.refusal, undefined);
});
