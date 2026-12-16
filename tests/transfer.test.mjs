// Transfer code (D11): every sample, the merge and the rejected codes in data/expected/transfer-code.json, plus shape and prototype cases.
// Written, not run before P4 (PLAN R43).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { encode, decode, merge, encodeBook, decodeBook, mergeBook } from '../agent-book-game/game/src/seq/transfer.js';

const key = JSON.parse(fs.readFileSync(new URL('../data/expected/transfer-code.json', import.meta.url), 'utf8'));
const plain = (x) => JSON.parse(JSON.stringify(x)); // decode returns objects with no prototype; deepStrictEqual wants ordinary ones
const empty = { v: 1, done: [], best: {}, answers: {} };
// a code built outside transfer.js, so a bad shape can be encoded
const raw = (o, prefix = 'AB1') => {
  const b = Buffer.from(JSON.stringify(o));
  return `${prefix}-${b.toString('base64url')}-${zlib.crc32(b).toString(16).padStart(8, '0')}`;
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

test('a pasted code over 64 KiB is rejected before parsing', () => {
  assert.deepEqual(decode(`AB1-${'A'.repeat(64 * 1024)}-00000000`), { ok: false, error: 'encoding' });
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

test('the AB1 fixture maps to Chapter 2 and the plan AB2 example round trips', () => {
  const { v, ...legacy } = key.samples[0].progress;
  const { v: emptyVersion, ...emptyProgress } = empty;
  assert.deepEqual(plain(decodeBook(key.samples[0].code).data), { v: 2, chapters: { ch2: legacy } });
  const book = { v: 2, chapters: { ch2: key.samples[0].progress, ch1: { ...empty, labs: ['local'] } } };
  const code = 'AB2-eyJjaGFwdGVycyI6eyJjaDEiOnsiYW5zd2VycyI6e30sImJlc3QiOnt9LCJkb25lIjpbXX0sImNoMiI6eyJhbnN3ZXJzIjp7IlExIjoiS2VlcCB0b29sIHBhaXJzLiJ9LCJiZXN0Ijp7Im1lc3NhZ2VzIjozfSwiZG9uZSI6WyJTMDAxIiwiUzAwMiIsIlMwMDMiXX19LCJ2IjoyfQ-c04cb27f';
  assert.equal(encodeBook(book), code);
  assert.deepEqual(plain(decodeBook(code).data), { v: 2, chapters: { ch1: emptyProgress, ch2: legacy } });
});

test('merging an empty AB1 grants Chapter 2 access', () => {
  const merged = mergeBook({ v: 2, chapters: {} }, decodeBook(encode(empty)).data);
  assert.deepEqual(plain(merged.chapters.ch2), {
    ...empty, at: { step: null, block: 0 }, reads: {}, reviews: {}, labs: [], seals: {},
  });
});

test('book merge applies progress per chapter and keeps device fields', () => {
  const device = { at: { step: 'S002', block: 3 }, reads: { intro: 1 }, reviews: { S002: 1 }, labs: ['S002'], seals: { messages: 1 } };
  const local = { v: 2, chapters: { ch2: { ...empty, ...device, done: ['S002'], best: { messages: 3 }, answers: { Q1: 'ab' } }, ch9: empty } };
  const incoming = { v: 2, chapters: {
    ch1: { done: ['S001'], best: {}, answers: {} },
    ch2: { done: ['S001', 'S002'], best: { messages: 1, 'run-loop': 2 }, answers: { Q1: '😀', Q2: '' } },
  } };
  const merged = mergeBook(local, decodeBook(encodeBook(incoming)).data);
  assert.deepEqual(plain(merged.chapters.ch2), { ...empty, ...device, done: ['S001', 'S002'], best: { messages: 3, 'run-loop': 2 }, answers: { Q1: 'ab', Q2: '' } });
  assert.deepEqual(merged.chapters.ch1.done, ['S001']);
  assert.deepEqual(merged.chapters.ch9, empty);
});

test('book import rejects invalid chapters and keeps __proto__ answer keys as data', () => {
  const progress = { done: [], best: {}, answers: JSON.parse('{"__proto__":"answer"}') };
  const payload = { v: 2, chapters: { ch9: progress } };
  assert.deepEqual(decodeBook(raw({ ...payload, chapters: { ['__proto__']: progress } }, 'AB2')), { ok: false, error: 'shape' });
  assert.deepEqual(decodeBook(raw({ ...payload, chapters: { ch1: { ...progress, done: [4] } } }, 'AB2')), { ok: false, error: 'shape' });
  const decoded = decodeBook(encodeBook(payload)).data;
  assert.equal(Object.getPrototypeOf(decoded.chapters), null);
  assert.equal(Object.getPrototypeOf(decoded.chapters.ch9.answers), null);
  const merged = mergeBook({ v: 2, chapters: {} }, decoded);
  assert.equal(merged.chapters.ch9.answers.__proto__, 'answer');
  assert.equal(Object.getPrototypeOf(merged.chapters.ch9.answers), null);
});
