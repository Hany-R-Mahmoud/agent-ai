// compression family: the engine's solve equals data/expected/compression.json (minus id); generator, check, ruling, consequence and action tags.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as engine from '../agent-book-game/game/src/engine/families/compression.js';
import { solve, generate, check, ruling, consequence, actionTags, kind, roundHalfUp } from '../agent-book-game/game/src/engine/families/compression.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/compression.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/compression.json'), 'utf8')).answers;
const byId = (id) => cases.find((c) => c.id === id);
const TAGS = ['compress-trigger', 'compress-keep'];

test('authored compression cases match the key and retry within their own mode', () => {
  const authored = JSON.parse(readFileSync(join(bf, 'data/ch3/cases/compression.json'), 'utf8')).cases;
  const keys = JSON.parse(readFileSync(join(bf, 'data/ch3/expected/compression.json'), 'utf8')).answers;
  for (const c of authored) {
    const { id, ...answer } = keys.find((key) => key.id === c.id);
    assert.deepEqual(solve(c), answer, id);
    assert.equal(check(c, {}).ok, false);
    assert.equal(check(c, answer).ok, true);
    const pool = authored.filter(({ mode }) => mode === c.mode);
    assert.equal(generate(1, c.tag, 'retry', pool, c), pool.find((row) => row !== c));
  }
  assert.deepEqual(engine.chunks(authored[0]).at(-1), { id: 3, left: 13, right: 20 });
  assert.deepEqual(engine.chunks({ ...authored[0], documentTokens: 21 }).at(-1), { id: 4, left: 19, right: 21 });
});

// The build a player who read the case right would send, per case shape.
const keyBuild = (c) => {
  const a = solve(c);
  switch (kind(c)) {
    case 'threshold': return { compress: a.compress };
    case 'usage': return { cumulative: a.cumulative, cumulativeTriggers: a.cumulativeTriggers, latestTriggers: a.latestTriggers };
    case 'tagged': return { summarizeTogether: [...a.summarizeTogether].reverse() }; // drop order does not matter
    case 'ratio': return { ratioPercent: a.ratioPercent };
    case 'keep': return { actions: { ...a.actions } };
    case 'layer': return a.also ? { mechanism: a.mechanism, also: true } : { mechanism: a.mechanism };
    default: return { missing: [...a.missing] };
  }
};
const rules = {
  K41: { statement: 'Compress when the latest request exceeds 80% of the budget.', ranges: [[1058, 1058], [1068, 1068]] },
  K42: { statement: 'Request input, cumulative usage and the compression ratio are different quantities.', ranges: [[1040, 1040], [1064, 1064]] },
  K43: { statement: 'Keep the prefix stable and tool calls paired with results.', ranges: [[1032, 1036]] },
  K44: { statement: 'Keep decisions; drop boilerplate; archive and store outside.', ranges: [[432, 432], [997, 997], [1074, 1075], [1088, 1088]] },
  K45: { statement: 'Five layered mechanisms.', ranges: [[1072, 1080]] },
  K46: { statement: 'A fact keeps person, time, action and organization together.', ranges: [[1089, 1089]] },
};

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('the threshold is exact and ratios round half up on the decimal string', () => {
  assert.equal(solve({ budget: 128000, thresholdShare: 0.8, latestRequestInput: 102400 }).compress, false); // exactly on the line
  assert.equal(solve({ budget: 100, thresholdShare: 0.55, latestRequestInput: 55 }).compress, false);
  assert.equal(solve({ budget: 100, thresholdShare: 0.55, latestRequestInput: 56 }).compress, true);
  assert.deepEqual(solve({ budget: 128001, thresholdShare: 0.8, latestRequestInput: 102401 }), { threshold: 102400.8, compress: true });
  assert.deepEqual(solve({ budget: 3, thresholdShare: 0.5, requestInputs: [1, 2] }), { cumulative: 3, cumulativeTriggers: true, latestTriggers: true });
  assert.equal(roundHalfUp(4.05, 1), 4.1);
  assert.equal(roundHalfUp(0.25, 1), 0.3);
  assert.equal(solve({ processedChars: 1, originalChars: 16 }).ratioPercent, 6.3); // 6.25
  assert.equal(solve({ processedChars: 52891, originalChars: 1295044 }).ratioPercent, 4.1);
});

test('generate is deterministic, solvable and named by seed and tag', () => {
  for (const tag of TAGS) {
    for (let seed = 1; seed <= 60; seed++) {
      const c = generate(seed, tag);
      assert.deepEqual(c, generate(seed, tag));
      assert.equal(c.id, `compression-s${seed}-${tag}`);
      assert.equal(c.tag, tag);
      assert.equal(c.synthetic, true);
      assert.ok(c.rules.length >= 1 && c.ask);
      assert.equal(check(c, keyBuild(c)).ok, true, c.id);
    }
  }
  assert.equal(generate(7).id, 'compression-s7');
  const budgets = Array.from({ length: 60 }, (_, i) => generate(i + 1, 'compress-trigger').budget).filter(Boolean);
  assert.ok(budgets.every((b) => b >= 32000 && b <= 1000000 && b % 1000 === 0));
});

test('seeds 1 and 2 give different cases for both tags', () => {
  for (const tag of TAGS) {
    const { id: a, ...one } = generate(1, tag);
    const { id: b, ...two } = generate(2, tag);
    assert.notDeepEqual(one, two);
  }
});

test('odd seeds are counter-cases', () => {
  let usageCases = 0;
  for (let seed = 1; seed <= 99; seed += 2) {
    const t = generate(seed, 'compress-trigger'); // threshold, tagged results, or a cumulative/latest disagreement
    if (kind(t) === 'threshold') assert.equal(solve(t).compress, false, `seed ${seed}`);
    else if (kind(t) === 'usage') {
      usageCases += 1;
      assert.equal(solve(t).cumulativeTriggers, true, `seed ${seed}`);
      assert.equal(solve(t).latestTriggers, false, `seed ${seed}`);
    }
    else {
      assert.equal(kind(t), 'tagged');
      assert.ok(t.toolResults.some((r) => r.tagged) && t.toolResults.some((r) => !r.tagged), `seed ${seed}`);
    }
    const k = generate(seed, 'compress-keep');
    if (kind(k) === 'keep') assert.ok(['checked_irrelevant_page', 'large_tool_output'].every((i) => k.items.includes(i)), `seed ${seed}`);
    else if (kind(k) === 'layer') assert.notEqual(k.situation, 'stage_finished_record_needed');
    else assert.ok(Object.keys(k.fact).length <= 2 && solve(k).missing.length >= 2, `seed ${seed}`); // a fragment, not a fact
  }
  assert.ok(usageCases > 0);
});

test('check is true for the key build of every case and false for the unset build', () => {
  for (const c of cases) {
    assert.equal(check(c, keyBuild(c)).ok, true, c.id);
    assert.equal(check(c, {}).ok, false, c.id); // an unset field is wrong, never a default
    assert.deepEqual(check(c, keyBuild(c)).answer, solve(c));
  }
});

test('check is false for the trap builds and tags the rule', () => {
  const tagged = byId('trig-tagged');
  const again = { summarizeTogether: ['r1', 'r2', 'r3', 'r5'] }; // r2 is already [COMPRESSED]
  assert.equal(check(tagged, again).ok, false);
  assert.deepEqual(actionTags(tagged, again), ['K41:violate']);
  assert.deepEqual(actionTags(tagged, { summarizeTogether: ['r1', 'r3', 'r5'] }), ['K41:follow']);
  assert.equal(check(tagged, { summarizeTogether: ['r1', 'r9'] }).ok, false); // a jar not from the case

  const line = byId('trig-at-threshold');
  assert.equal(check(line, { compress: true }).ok, false);
  assert.deepEqual(actionTags(line, { compress: true }), ['K41:violate']);
  assert.deepEqual(actionTags(line, { compress: false }), ['K41:follow']);
  assert.equal(check(line, { compress: false, threshold: 102400 }).ok, true);
  assert.equal(check(line, { compress: false, threshold: 100000 }).ok, false);

  const usage = byId('trig-cumulative-vs-latest');
  const onCumulative = { cumulative: 150000, cumulativeTriggers: true, latestTriggers: true }; // pulled on the running total
  assert.equal(check(usage, onCumulative).ok, false);
  assert.deepEqual(check(usage, onCumulative).fields, { cumulative: true, cumulativeTriggers: true, latestTriggers: false });
  assert.deepEqual(actionTags(usage, onCumulative), ['K42:violate']);
  assert.deepEqual(actionTags(usage, keyBuild(usage)), ['K42:follow']);
  assert.equal(check(byId('ratio-citations'), { ratioPercent: 4.08 }).ok, true); // a slider float counts as its tenth
  assert.equal(check(byId('ratio-citations'), { ratioPercent: 4 }).ok, false);

  const sort = byId('keep-sort');
  const key = solve(sort).actions;
  const binned = { actions: { ...key, checked_irrelevant_page: 'drop', citation: 'drop', recent_tool_call_with_result: 'drop' } };
  assert.equal(check(sort, binned).ok, false);
  assert.deepEqual(check(sort, binned).fields.actions.citation, false);
  assert.equal(check(sort, binned).fields.actions.decision, true);
  assert.deepEqual(actionTags(sort, binned).sort(), ['K43:follow', 'K43:violate', 'K44:follow', 'K44:violate']);
  assert.deepEqual(actionTags(sort, keyBuild(sort)).sort(), ['K43:follow', 'K44:follow']);
  assert.equal(check(sort, { actions: { ...key, advertisement: undefined } }).ok, false); // an item left unsorted

  const layer = byId('layer-2mb-log');
  assert.equal(check(layer, { mechanism: 5 }).ok, false);
  assert.deepEqual(actionTags(layer, { mechanism: 5 }), ['K45:violate']);
  assert.equal(check(layer, { mechanism: 1, also: true }).ok, false); // the failure path belongs to the failing case only
  const failing = byId('layer-keeps-failing');
  assert.equal(check(failing, { mechanism: 5 }).ok, false); // the retry cap and hand-off are part of the answer
  assert.equal(check(failing, { mechanism: 5, also: true }).ok, true);

  const fragment = byId('fact-fragment');
  assert.equal(check(fragment, { missing: [] }).ok, false);
  assert.deepEqual(actionTags(fragment, { missing: [] }), ['K46:violate']);
  assert.deepEqual(actionTags(fragment, { missing: ['time'] }), ['K46:violate']); // fact-no-time's fragment is still a fragment
  assert.equal(check(fragment, { missing: ['organization', 'time'] }).ok, true); // order of the joined tiles does not matter
  assert.deepEqual(actionTags(fragment, { missing: ['time', 'organization'] }), ['K46:follow']);
  assert.equal(check(byId('fact-whole'), { missing: [] }).ok, true);
  assert.equal(check(byId('fact-whole'), { missing: ['person'] }).ok, false);
});

test('ruling names the case rules and their book lines', () => {
  const c = byId('trig-cumulative-vs-latest');
  const r = ruling(c, solve(c), rules);
  assert.deepEqual(r.rules, ['K41', 'K42']);
  assert.equal(r.text, `${rules.K41.statement} ${rules.K42.statement}`);
  assert.deepEqual(r.lines, [...rules.K41.ranges, ...rules.K42.ranges]);
  assert.equal(r.example, false);
  const keep = byId('keep-sort');
  assert.deepEqual(ruling(keep, solve(keep), rules).rules, ['K43', 'K44']);
  assert.equal(ruling(generate(1), solve(generate(1)), rules).example, true);
  assert.equal(ruling({ ...c, synthetic: undefined, Note: 'x' }, solve(c), rules).example, true);
});

test('there is no what-if lane, so the engine has no refusal', () => {
  assert.equal(engine.refusal, undefined);
});

test('consequence shows observable quantities, never the verdict', () => {
  assert.deepEqual(consequence(byId('trig-90k'), { compress: true }), { latestRequestInput: 90000, usedPercent: 70.3, windowLeft: 38000, pressRuns: true });
  assert.equal(consequence(byId('trig-90k'), {}).pressRuns, null);
  assert.deepEqual(consequence(byId('trig-tagged'), { summarizeTogether: ['r1', 'r2'] }), { pressed: ['r1'], bounced: ['r2'] });
  assert.deepEqual(consequence(byId('trig-cumulative-vs-latest'), {}), { requests: 3, latestRequestInput: 60000, latestUsedPercent: 46.9, placedTotal: null });
  assert.deepEqual(consequence(byId('ratio-citations'), { ratioPercent: 4.1 }), { savedChars: 1242153, placed: 4.1 });
  const sort = byId('keep-sort');
  const key = solve(sort).actions;
  assert.deepEqual(consequence(sort, { actions: key }), { inContext: 8, archived: 1, outside: 1, gone: 3, unsorted: 0 });
  assert.deepEqual(consequence(sort, { actions: { ...key, citation: 'drop' } }), { inContext: 7, archived: 1, outside: 1, gone: 4, unsorted: 0 });
  assert.equal(consequence(sort, {}).unsorted, 13);
  assert.deepEqual(consequence(byId('layer-keeps-failing'), { mechanism: 3 }), { picked: 'API-level context editing' });
  assert.deepEqual(consequence(byId('fact-fragment'), { missing: ['time'] }), { says: 'Sutskever left in [time]' });
  assert.deepEqual(consequence(byId('fact-whole'), { missing: [] }), { says: 'Sutskever left OpenAI in May 2024' });
  for (const c of cases) {
    const answerKeys = Object.keys(solve(c));
    for (const k of Object.keys(consequence(c, keyBuild(c)))) assert.ok(!answerKeys.includes(k), `${c.id}: ${k} is an answer field`);
  }
});
