// Transfer code (D11): every sample, the merge and the rejected codes in data/expected/transfer-code.json, plus shape and prototype cases.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { encode, decode, merge } from '../agent-book-game/game/src/seq/transfer.js';

const key = JSON.parse(fs.readFileSync(new URL('../data/expected/transfer-code.json', import.meta.url), 'utf8'));
const plain = (x) => JSON.parse(JSON.stringify(x)); // decode returns objects with no prototype; deepStrictEqual wants ordinary ones
const empty = { v: 1, done: [], best: {}, answers: {} };
// a code built outside transfer.js, so a bad shape can be encoded
const raw = (o) => {
  const b = Buffer.from(JSON.stringify(o));
  return `AB1-${b.toString('base64url')}-${zlib.crc32(b).toString(16).padStart(8, '0')}`;
};

test('every sample encodes to its code and decodes back', () => {
  for (const s of key.samples) {
    assert.equal(encode(s.progress), s.code);
    const r = decode(s.code);
    assert.equal(r.ok, true);
    assert.deepEqual(plain(r.data), plain(s.progress));
  }
});

test('encode keeps only v, done, best and answers', () => {
  const full = { ...key.samples[0].progress, at: { step: 'S003', block: 2 }, reads: { u: 1 }, reviews: { S007: 1 }, labs: ['S011'], seals: { messages: 1 } };
  assert.equal(encode(full), key.samples[0].code);
});

test('the merged sample equals the key and encodes to mergedCode', () => {
  const m = merge(key.samples[0].progress, key.samples[1].progress);
  assert.deepEqual(plain(m), key.merged);
  assert.equal(encode(m), key.mergedCode);
});

test('merge: union of done, highest best, longer answer by code points, a tie keeps this device', () => {
  const a = { ...empty, done: ['S002'], best: { messages: 3, 'run-loop': 1 }, answers: { Q1: 'aaa', Q2: 'x' } };
  const b = { ...empty, done: ['S001', 'S002'], best: { messages: 1, 'run-loop': 2 }, answers: { Q1: 'bbb', Q2: 'xy', Q3: 'z' } };
  assert.deepEqual(plain(merge(a, b)), { v: 1, done: ['S001', 'S002'], best: { messages: 3, 'run-loop': 2 }, answers: { Q1: 'aaa', Q2: 'xy', Q3: 'z' } });
  assert.equal(merge({ ...empty, answers: { Q1: 'ab' } }, { ...empty, answers: { Q1: '\u{1F600}' } }).answers.Q1, 'ab'); // one code point is not longer than two
});

test('the rejected codes change nothing and say why', () => {
  assert.equal(decode(key.rejects[0]).error, 'checksum');
  assert.equal(decode(key.rejects[1]).error, 'prefix');
  assert.equal(decode(key.rejects[2]).error, 'prefix');
  for (const code of key.rejects) assert.equal(decode(code).ok, false);
});

test('spaces and line breaks around the code are trimmed', () => {
  assert.equal(decode(`  ${key.samples[0].code}\n`).ok, true);
});

test('one changed character is rejected', () => {
  const code = key.samples[0].code;
  for (const i of [4, 10, 40, code.length - 10, code.length - 1]) {
    assert.equal(decode(code.slice(0, i) + (code[i] === 'A' ? 'B' : 'A') + code.slice(i + 1)).ok, false, `character ${i}`);
  }
});

test('a non-ASCII answer survives the round trip (UTF-8 through TextEncoder)', () => {
  const p = { ...empty, answers: { Q1: 'café \u{1F600} ا' } };
  assert.equal(decode(encode(p)).data.answers.Q1, p.answers.Q1);
});

test('only the shape is checked: v 1, done strings, best integers, answers strings', () => {
  assert.equal(decode(raw({ ...empty, v: 2 })).error, 'shape');
  assert.equal(decode(raw({ ...empty, done: [1] })).error, 'shape');
  assert.equal(decode(raw({ ...empty, best: { x: 1.5 } })).error, 'shape');
  assert.equal(decode(raw({ ...empty, answers: { Q1: 5 } })).error, 'shape');
  assert.equal(decode(raw({ ...empty, answers: { Q1: 'short' }, done: ['S999'] })).ok, true); // never A3 or step consistency
});

test('a __proto__ key is plain data, never the prototype', () => {
  const r = decode(raw({ ...empty, best: JSON.parse('{"__proto__":2}') }));
  assert.equal(r.ok, true);
  assert.equal(Object.getPrototypeOf(r.data.best), null);
  assert.equal(Object.keys(r.data.best)[0], '__proto__');
  assert.equal(({}).polluted, undefined);
});
