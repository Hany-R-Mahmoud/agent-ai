// engine-fix-b: review findings E-04, E-05, E-07, E-09, E-14, E-15, E-20, E-22 (reasoning, prompt-rules, prefix-cache, compression, status-bar).
// Written, not run by the worker (PLAN R43); a script with the same cases printed the values on 2026-12-11.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import * as reasoning from '../agent-book-game/game/src/engine/families/reasoning.js';
import * as rules from '../agent-book-game/game/src/engine/families/prompt-rules.js';
import * as prefix from '../agent-book-game/game/src/engine/families/prefix-cache.js';
import * as compression from '../agent-book-game/game/src/engine/families/compression.js';
import * as statusBar from '../agent-book-game/game/src/engine/families/status-bar.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const load = (f) => JSON.parse(readFileSync(join(bf, `data/cases/${f}.json`), 'utf8')).cases;
const reasoningCases = load('reasoning');
const prefixCases = load('prefix-cache');
const byId = (list, id) => list.find((c) => c.id === id);

test('E-04 reasoning: a copy that solves to the real answer is refused, a copy with another answer is not', () => {
  const ignored = byId(reasoningCases, 'think-deepseek-chat-full'); // key ignored_by_service (no tools)
  assert.equal(reasoning.solve(ignored).outcome, 'ignored_by_service');
  assert.equal(reasoning.refusal(ignored, { copy: { reasoningPassedBack: 'full' } }), 'same'); // still no tools: the real door
  assert.equal(reasoning.refusal(ignored, { copy: { requestHasTools: true } }), null);
  assert.deepEqual(reasoning.consequence(ignored, { copy: { requestHasTools: true } }), { outcome: 'ok' });
  const edit = byId(reasoningCases, 'bind-edit-system'); // system and tools crack all five blocks
  assert.equal(reasoning.refusal(edit, { copy: { change: 'tools' } }), 'same');
  assert.equal(reasoning.refusal(edit, { copy: { change: 'append' } }), null);
  const trim = { ask: 'Is this trim of thinking blocks T1..T5 allowed?', removed: ['T3'] }; // a gap: allowed false
  assert.equal(reasoning.refusal(trim, { copy: { removed: ['T2'] } }), 'same');
  assert.equal(reasoning.refusal(trim, { copy: { removed: ['T1'] } }), null);
  assert.deepEqual(reasoning.consequence(trim, { copy: { removed: ['T1'] } }).allowed, true);
});

test('E-09 reasoning: DeepSeek, GLM and Claude rulings lead with K22, Qwen with K21', () => {
  const book = { K21: { statement: 'roles', ranges: [[1, 2]] }, K22: { statement: 'pass back', ranges: [[3, 4]] } };
  assert.deepEqual(reasoning.ruling(byId(reasoningCases, 'think-deepseek-tools-full'), null, book).rules, ['K22', 'K21']);
  assert.deepEqual(reasoning.ruling(byId(reasoningCases, 'think-glm-preserved-full'), null, book).rules[0], 'K22');
  assert.deepEqual(reasoning.ruling(byId(reasoningCases, 'think-qwen-tool-as-user'), null, book).rules[0], 'K21');
  for (let seed = 1; seed <= 40; seed++) {
    const c = reasoning.generate(seed, 'passback');
    assert.equal(c.rules[0], c.protocol === 'qwen3-template' ? 'K21' : 'K22', c.id);
  }
});

test('E-05 prompt-rules: sop and rule-scope copies are refused when they show the real consequence', () => {
  const file = (f) => ({ ask: 'walk', file: { extension: 'txt', ...f } });
  const missing = file({ exists: false, isConfig: false, sizeMB: 0.5 });
  assert.equal(rules.refusal(missing, { copy: { isConfig: true } }), 'same');
  assert.equal(rules.refusal(missing, { copy: { sizeMB: 3 } }), 'same');
  assert.equal(rules.refusal(missing, { copy: { exists: true } }), null);
  const exact = file({ exists: true, isConfig: false, sizeMB: 1 });
  assert.equal(rules.refusal(exact, { copy: { sizeMB: 0.5 } }), 'same'); // same walk: no stream
  assert.equal(rules.refusal(exact, { copy: { sizeMB: 2 } }), null);
  assert.deepEqual(rules.consequence(exact, { copy: { sizeMB: 2 } }).actions, ['stream']);
  const prompt = rules.generate(1, 'rule-scope').prompt;
  const retry = { prompt, action: { scope: 'file_operation', kind: 'retry', externalSideEffects: false } }; // count 0
  assert.equal(rules.refusal(retry, { copy: { externalSideEffects: true } }), 'same');
  assert.equal(rules.refusal(retry, { copy: { kind: 'modify' } }), null);
  assert.deepEqual(rules.consequence(retry, { copy: { kind: 'modify' } }), { count: 1 });
});

test('E-07 prefix-cache: a copy with the real seam or reused count is refused, one with another seam is not', () => {
  const c = byId(prefixCases, 'cache-time-in-system'); // key {firstChangeAtToken: 0, reusedTokens: 0}
  const last = c.next.length - 1;
  const grown = c.next.map((b, i) => (i === last ? { ...b, tokens: b.tokens + 1 } : b));
  assert.equal(prefix.refusal(c, { copy: grown }), 'same'); // before: null, consequence {0, 0, 6561, 6561}
  const cutLater = c.previous.map((b, i) => (i === last ? { ...b, version: 2 } : { ...b }));
  assert.equal(prefix.refusal(c, { copy: cutLater }), null);
  assert.ok(prefix.consequence(c, { copy: cutLater }).firstChangeAtToken > 0);
  assert.equal(prefix.refusal({ positions: 10, tag: 'kv-work' }, { copy: 11 }), 'near'); // kv-work unchanged
});

test('E-20 prefix-cache: generated plain edits sometimes carry K13, and the right seam is tagged K13:follow', () => {
  const draws = Array.from({ length: 200 }, (_, i) => prefix.generate(i + 1, 'prefix'));
  const k13 = draws.filter((c) => prefix.ruleOf(c) === 'K13');
  assert.ok(k13.length > 0 && k13.length < draws.length);
  for (const c of k13) {
    assert.ok(c.rules.includes('K13'), c.id);
    assert.deepEqual(prefix.actionTags(c, { seam: prefix.solve(c).firstChangeAtToken }), ['K13:follow']);
  }
});

test('E-14 compression: threshold draws stay within the budget, usage draws vary latestTriggers', () => {
  const draws = Array.from({ length: 400 }, (_, i) => compression.generate(i + 1, 'compress-trigger'));
  const thr = draws.filter((c) => compression.kind(c) === 'threshold');
  assert.ok(thr.length > 50 && thr.every((c) => c.latestRequestInput <= c.budget));
  const usage = draws.filter((c) => compression.kind(c) === 'usage').map((c) => compression.solve(c).latestTriggers);
  assert.ok(usage.includes(true) && usage.includes(false));
});

test('E-15 compression: the keep counter pool has no whole-session situation', () => {
  for (let seed = 1; seed <= 300; seed += 2) {
    const c = compression.generate(seed, 'compress-keep');
    if ('situation' in c) assert.notEqual(c.situation, 'compression_fails_repeatedly', c.id);
  }
});

test('E-22 status-bar: a slider float on a cost dial counts as its decimal place', () => {
  const c = { id: 'x', statusTokens: 1, injections: 2, cachedPriceFactor: 0.3, cachedSuffixTokens: 10 }; // replace 7, append 0.3
  assert.deepEqual(statusBar.solve(c), { replaceCost: 7, appendCost: 0.3, cheaper: 'append' });
  assert.notEqual(0.1 + 0.2, 0.3);
  assert.equal(statusBar.check(c, { cheaper: 'append', replaceCost: 7, appendCost: 0.1 + 0.2 }).ok, true); // before: false
  assert.equal(statusBar.check(c, { cheaper: 'append', replaceCost: 7, appendCost: 0.4 }).ok, false);
});
