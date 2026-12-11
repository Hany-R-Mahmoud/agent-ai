// messages family: the engine's solve equals data/expected/messages.json (minus id) for every case.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { solve, generate, check } from '../agent-book-game/game/src/engine/families/messages.js';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const cases = JSON.parse(readFileSync(join(bf, 'data/cases/messages.json'), 'utf8')).cases;
const answers = JSON.parse(readFileSync(join(bf, 'data/expected/messages.json'), 'utf8')).answers;

test('solve equals the answer key for every case', () => {
  assert.equal(cases.length, answers.length);
  for (const c of cases) {
    const { id, ...want } = answers.find((a) => a.id === c.id);
    assert.deepEqual(solve(c), want, c.id);
  }
});

test('generate is deterministic and its cases are solvable', () => {
  for (let seed = 1; seed <= 50; seed++) {
    assert.deepEqual(generate(seed), generate(seed));
    const a = solve(generate(seed));
    assert.equal(a.ready, a.defects.length === 0);
  }
});

test('pins that name the defects of the capsule as sent are right', () => {
  for (const c of cases) {
    const pins = solve(c).defects.map((d) => d.index);
    assert.equal(check(c, { pins }).ok, true, c.id);
  }
});
