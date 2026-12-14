import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { families } from '../agent-book-game/game/src/engine/index.js';
import { chapterInputs, readJson, root, validateCatalog } from '../tools/chapter-inputs.mjs';

const catalog = readJson(join(root, 'agent-book-game/game/data/chapters.json'));

test('catalog lists all ten chapters in order and rejects invalid paths and duplicate IDs', () => {
  assert.equal(validateCatalog(catalog), catalog);
  assert.deepEqual(catalog.chapters.map((e) => e.id), Array.from({ length: 10 }, (_, i) => `ch${i + 1}`));
  assert.deepEqual(chapterInputs().map(({ entry }) => entry.id), ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9', 'ch10']);
  for (const [index, change] of [
    [1, { id: 'ch1' }],
    [1, { number: 3 }],
    [0, { dataFolder: 'data/../ch1/' }],
    [0, { openingArt: 'art/../../local.webp' }],
    [0, { openingArt: 'art/%2e%2e/local.webp' }],
  ]) {
    const invalid = structuredClone(catalog);
    Object.assign(invalid.chapters[index], change);
    assert.throws(() => validateCatalog(invalid), /Invalid catalog/);
  }
});

test('summaries list the required steps of built chapters in order', () => {
  const totals = { ch1: [40, 35], ch2: [83, 73], ch3: [58, 44], ch4: [53, 47], ch5: [85, 70], ch6: [94, 80], ch7: [97, 84], ch8: [88, 70], ch9: [65, 54], ch10: [81, 75] };
  for (const { entry, outDir } of chapterInputs()) {
    const steps = readJson(join(outDir, 'steps.json'));
    const { requiredSteps } = readJson(join(outDir, 'summary.json'));
    assert.deepEqual([steps.length, requiredSteps.length], totals[entry.id]);
    assert.deepEqual(requiredSteps, steps.filter((s) => s.required).map((s) => s.step));
    assert.equal(new Set(requiredSteps).size, requiredSteps.length);
  }
});

test('Chapter 3 ships five rooms and the authored challenge sequence across six families', () => {
  const [{ entry, outDir, dataRoot }] = chapterInputs('ch3');
  const output = (file) => readJson(join(outDir, file));
  const { rooms, steps } = readJson(join(dataRoot, 'coverage-map.json'));
  assert.equal(entry.openingArt, 'art/area-ch3.webp');
  assert.equal(output('book/index.json').length, 25);
  assert.equal(output('rooms.json').length, 5);
  // visual v2: every room shows the chapter image instead of the room image named in the coverage map
  assert.deepEqual(output('rooms.json'), rooms.map((room) => ({ ...room, art: 'area-ch3.webp', placeholder: false })));
  const counts = {};
  for (const step of output('steps.json').filter(({ type }) => type === 'challenge')) {
    counts[step.family] = (counts[step.family] ?? 0) + 1;
  }
  assert.deepEqual(counts, { 'sort-bins': 3, compression: 2, 'rank-list': 1, 'pet-shop': 2, 'prompt-rules': 1, 'run-loop': 1 });
  assert.deepEqual(output('first-pass.json'), Object.fromEntries(steps.filter((s) => s.type === 'challenge').map((s) => [s.step, s.firstPass])));
});

test('Chapter 1 generated counts and challenge lists match the accepted package', () => {
  const [{ outDir, dataRoot }] = chapterInputs('ch1');
  const output = (file) => readJson(join(outDir, file));
  const steps = output('steps.json');
  const source = readJson(join(dataRoot, 'coverage-map.json'));
  assert.deepEqual(steps.map((s) => s.step), source.steps.map((s) => s.step));
  assert.equal(output('book/index.json').length, 16);
  assert.equal(output('rooms.json').length, 5);
  assert.equal(output('questions.json').questions.length, 10);
  assert.equal(output('labs.json').labs.length, 5);
  assert.deepEqual(output('first-pass.json'), Object.fromEntries(source.steps.filter((s) => s.type === 'challenge').map((s) => [s.step, s.firstPass])));
});

test('Chapter 4 ships four rooms and nine challenges in six families, and every engine matches its key', () => {
  const [{ entry, outDir, dataRoot }] = chapterInputs('ch4');
  const output = (file) => readJson(join(outDir, file));
  assert.equal(entry.openingArt, 'art/area-ch4.webp');
  assert.equal(output('book/index.json').length, 34);
  assert.equal(output('rooms.json').length, 4);
  assert.ok(output('rooms.json').every((room) => room.placeholder === false));
  const counts = {};
  for (const step of output('steps.json').filter(({ type }) => type === 'challenge')) counts[step.family] = (counts[step.family] ?? 0) + 1;
  assert.deepEqual(counts, { 'sort-bins': 3, 'prefix-cache': 1, skills: 1, injection: 1, 'retry-ledger': 1, delegate: 2 });
  const ctx = { load: (path) => readJson(join(dataRoot, path)) };
  for (const family of Object.keys(counts)) {
    const { cases } = ctx.load(`cases/${family}.json`);
    const { answers } = ctx.load(`expected/${family}.json`);
    for (const { id, ...answer } of answers) assert.deepEqual(families[family].solve(cases.find((c) => c.id === id), ctx), answer, id);
  }
});

test('Chapter 5 ships six rooms and 13 challenges in nine families, and every engine matches its key', () => {
  const [{ entry, outDir, dataRoot }] = chapterInputs('ch5');
  const output = (file) => readJson(join(outDir, file));
  assert.equal(entry.openingArt, 'art/area-ch5.webp');
  assert.equal(output('book/index.json').length, 48);
  assert.equal(output('rooms.json').length, 6);
  assert.ok(output('rooms.json').every((room) => room.placeholder === false));
  const counts = {};
  for (const step of output('steps.json').filter(({ type }) => type === 'challenge')) counts[step.family] = (counts[step.family] ?? 0) + 1;
  assert.deepEqual(counts, { 'sort-bins': 3, messages: 2, 'prefix-cache': 1, 'rank-list': 1, injection: 2, 'prompt-rules': 1, 'retry-ledger': 1, delegate: 1, 'run-loop': 1 });
  const ctx = { load: (path) => readJson(join(dataRoot, path)) };
  for (const family of Object.keys(counts)) {
    const { cases } = ctx.load(`cases/${family}.json`);
    const { answers } = ctx.load(`expected/${family}.json`);
    for (const { id, ...answer } of answers) assert.deepEqual(families[family].solve(cases.find((c) => c.id === id), ctx), answer, id);
  }
});

test('Chapter 6 ships five rooms and 13 challenges in six families, and every engine matches its key', () => {
  const [{ entry, outDir, dataRoot }] = chapterInputs('ch6');
  const output = (file) => readJson(join(outDir, file));
  assert.equal(entry.openingArt, 'art/area-ch6.webp');
  assert.equal(output('book/index.json').length, 53);
  assert.equal(output('rooms.json').length, 5);
  assert.ok(output('rooms.json').every((room) => room.placeholder === false));
  const counts = {};
  for (const step of output('steps.json').filter(({ type }) => type === 'challenge')) counts[step.family] = (counts[step.family] ?? 0) + 1;
  assert.deepEqual(counts, { 'retry-ledger': 2, 'sort-bins': 3, injection: 1, messages: 1, 'cache-cost': 3, 'run-loop': 3 });
  const ctx = { load: (path) => readJson(join(dataRoot, path)) };
  for (const family of Object.keys(counts)) {
    const { cases } = ctx.load(`cases/${family}.json`);
    const { answers } = ctx.load(`expected/${family}.json`);
    for (const { id, ...answer } of answers) assert.deepEqual(families[family].solve(cases.find((c) => c.id === id), ctx), answer, id);
  }
});

test('Chapter 7 ships five rooms and 13 challenges in six families, and every engine matches its key', () => {
  const [{ entry, outDir, dataRoot }] = chapterInputs('ch7');
  const output = (file) => readJson(join(outDir, file));
  assert.equal(entry.openingArt, 'art/area-ch7.webp');
  assert.equal(output('book/index.json').length, 61);
  assert.equal(output('rooms.json').length, 5);
  assert.ok(output('rooms.json').every((room) => room.placeholder === false));
  const counts = {};
  for (const step of output('steps.json').filter(({ type }) => type === 'challenge')) counts[step.family] = (counts[step.family] ?? 0) + 1;
  assert.deepEqual(counts, { 'sort-bins': 3, 'retry-ledger': 1, 'prompt-rules': 2, 'cache-cost': 4, 'prefix-cache': 2, 'run-loop': 1 });
  const ctx = { load: (path) => readJson(join(dataRoot, path)) };
  for (const family of Object.keys(counts)) {
    const { cases } = ctx.load(`cases/${family}.json`);
    const { answers } = ctx.load(`expected/${family}.json`);
    for (const { id, ...answer } of answers) assert.deepEqual(families[family].solve(cases.find((c) => c.id === id), ctx), answer, id);
  }
});

test('Chapter 8 ships five rooms and 12 challenges in four families, and every engine matches its key', () => {
  const [{ entry, outDir, dataRoot }] = chapterInputs('ch8');
  const output = (file) => readJson(join(outDir, file));
  assert.equal(entry.openingArt, 'art/area-ch8.webp');
  assert.equal(output('book/index.json').length, 45);
  assert.equal(output('rooms.json').length, 5);
  assert.ok(output('rooms.json').every((room) => room.placeholder === false));
  const counts = {};
  for (const step of output('steps.json').filter(({ type }) => type === 'challenge')) counts[step.family] = (counts[step.family] ?? 0) + 1;
  assert.deepEqual(counts, { 'sort-bins': 3, 'cache-cost': 4, 'prompt-rules': 3, 'run-loop': 2 });
  const ctx = { load: (path) => readJson(join(dataRoot, path)) };
  for (const family of Object.keys(counts)) {
    const { cases } = ctx.load(`cases/${family}.json`);
    const { answers } = ctx.load(`expected/${family}.json`);
    for (const { id, ...answer } of answers) assert.deepEqual(families[family].solve(cases.find((c) => c.id === id), ctx), answer, id);
  }
});

test('Chapter 9 ships five rooms and 12 challenges in eight families, and every engine matches its key', () => {
  const [{ entry, outDir, dataRoot }] = chapterInputs('ch9');
  const output = (file) => readJson(join(outDir, file));
  assert.equal(entry.openingArt, 'art/area-ch9.webp');
  assert.equal(output('book/index.json').length, 35);
  assert.equal(output('rooms.json').length, 5);
  assert.ok(output('rooms.json').every((room) => room.placeholder === false));
  const counts = {};
  for (const step of output('steps.json').filter(({ type }) => type === 'challenge')) counts[step.family] = (counts[step.family] ?? 0) + 1;
  assert.deepEqual(counts, { 'sort-bins': 3, 'prompt-rules': 2, 'cache-cost': 1, 'retry-ledger': 2, 'run-loop': 1, 'prefix-cache': 1, skills: 1, injection: 1 });
  const ctx = { load: (path) => readJson(join(dataRoot, path)) };
  for (const family of Object.keys(counts)) {
    const { cases } = ctx.load(`cases/${family}.json`);
    const { answers } = ctx.load(`expected/${family}.json`);
    for (const { id, ...answer } of answers) assert.deepEqual(families[family].solve(cases.find((c) => c.id === id), ctx), answer, id);
  }
});

test('Chapter 10 ships six rooms and 14 challenges in seven families, and every engine matches its key', () => {
  const [{ entry, outDir, dataRoot }] = chapterInputs('ch10');
  const output = (file) => readJson(join(outDir, file));
  assert.equal(entry.openingArt, 'art/area-ch10.webp');
  assert.equal(output('book/index.json').length, 50);
  assert.equal(output('rooms.json').length, 6);
  assert.ok(output('rooms.json').every((room) => room.placeholder === false));
  const counts = {};
  for (const step of output('steps.json').filter(({ type }) => type === 'challenge')) counts[step.family] = (counts[step.family] ?? 0) + 1;
  assert.deepEqual(counts, { 'sort-bins': 3, 'prefix-cache': 1, delegate: 3, 'run-loop': 3, 'prompt-rules': 2, 'retry-ledger': 1, injection: 1 });
  const ctx = { load: (path) => readJson(join(dataRoot, path)) };
  for (const family of Object.keys(counts)) {
    const { cases } = ctx.load(`cases/${family}.json`);
    const { answers } = ctx.load(`expected/${family}.json`);
    for (const { id, ...answer } of answers) assert.deepEqual(families[family].solve(cases.find((c) => c.id === id), ctx), answer, id);
  }
});
