// J7 Transfer: export on profile A, import on a clean profile B, run the samples of data/expected/transfer-code.json.
// Profile A plays S001–S007 through the UI, then seeds a thought answer. Profile B imports from the hall.
// Served by tools/serve-headers.mjs on port 5465. Phone 390x844 with touch and desktop 1280x800; a fresh browser context per profile.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { BOOK_SAVE, enterCh2, playFirstBench, seedLegacy, readToEnd } from './fixtures/book-hall.mjs';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5465;
const BASE = `http://127.0.0.1:${PORT}/play.html`;
const SIZES = [
  { name: 'phone 390x844', touch: true, opts: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  { name: 'desktop 1280x800', touch: false, opts: { viewport: { width: 1280, height: 800 } } },
];
const key = JSON.parse(fs.readFileSync(path.join(WT, 'data/expected/transfer-code.json'), 'utf8'));
const ANSWER = 'Keep tool call and result pairs together.';

// independent encoder (canonical JSON: sorted keys, no spaces, UTF-8; base64url without padding; crc32 as 8 lowercase hex)
const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}` : JSON.stringify(v));
const encode = (p, version = 1) => {
  const raw = Buffer.from(canon(p), 'utf8');
  return `AB${version}-${raw.toString('base64url')}-${zlib.crc32(raw).toString(16).padStart(8, '0')}`;
};
const travels = (s) => ({ v: s.v, done: s.done, best: s.best, answers: s.answers }); // only these four fields leave the device
const bookCode = (s) => {
  const { v, ...progress } = travels(s);
  return encode({ v: 2, chapters: { ch2: progress } }, 2);
};
const summary = ({ done, answers }) => {
  const total = `Steps done: ${done.length} | Answers: ${Object.keys(answers).length}`;
  return `${total} | Chapter 2 · ${total.replace(' | ', ' · ')}`;
};

let server;
let browser;
before(async () => {
  server = spawn('node', [path.join(WT, 'tools/serve-headers.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { server.once('error', no); server.once('exit', () => no(new Error(`serve-headers exited: is port ${PORT} busy?`))); server.stdout.once('data', ok); });
  browser = await chromium.launch();
});
after(async () => {
  await browser?.close();
  server?.kill();
});

// a fresh profile: new context, collecting console and page errors
async function profile(size, legacy = false) {
  const ctx = await browser.newContext({ locale: 'en', permissions: ['clipboard-read', 'clipboard-write'], ...size.opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`page: ${e.message}`));
  if (legacy) await seedLegacy(page);
  await page.goto(BASE);
  const tap = (loc) => (size.touch ? loc.tap() : loc.click());
  const save = () => page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? '{}').chapters?.ch2, BOOK_SAVE);
  const opening = async () => { if (await page.locator('.sheet.opening .openleaf').count()) await tap(page.locator('.sheet.opening .openleaf')); };
  return { ctx, page, errors, tap, save, opening };
}

async function startGame(p) {
  await enterCh2(p.page, p.tap);
  await p.page.locator('.sheet.opening .openleaf, .sheet [data-ga-action="done"], .sheet.kp [data-ga-action="full"]').first().waitFor();
  await p.opening();
}

async function readDone(p, n) {
  for (let i = 0; i < n; i++) {
    await p.page.locator('.sheet.opening .openleaf, .sheet [data-ga-action="done"], .sheet.kp [data-ga-action="full"]').first().waitFor();
    await p.opening();
    await readToEnd(p.page, p.tap);
    await p.tap(p.page.locator('.sheet [data-ga-action="done"]'));
    await p.page.waitForTimeout(900); // the filed stamp takes 700 ms
  }
}

// plays the bench with the answer-key build: pins on the slips the rules mark, then Send; Continue after each ruling
async function playBench(p) {
  await p.page.locator('.sheet.opening .openleaf, .screen.bench').first().waitFor();
  await p.opening();
  await playFirstBench(p.page, p.tap);
}

async function openIndex(p) {
  if (await p.page.locator('.sheet.index').count()) return; // already open: it stays open after Back and after a merge
  await p.opening();
  await p.tap(p.page.locator('.idxbtn'));
  await p.page.locator('.sheet.index').waitFor();
}

async function exportCode(p) {
  await openIndex(p);
  await p.tap(p.page.locator('.pbtn[data-p="export"]'));
  const code = await p.page.locator('#pcode').inputValue();
  await p.tap(p.page.locator('.pback'));
  return code;
}

// Import: returns the summary text; Yes merges, No leaves
async function importCode(p, code, { yes = true } = {}) {
  await p.tap(p.page.locator('.pbtn[data-p="import"]'));
  await p.page.locator('#pcode').fill(code);
  await p.tap(p.page.locator('.pcheck'));
  const bad = await p.page.locator('.pbad').count();
  if (bad) return { bad: true, summary: null };
  const summary = (await p.page.locator('.psum').innerText()).replace(/\n/g, ' | ');
  await p.tap(p.page.locator(yes ? '.pyes' : '.pno'));
  await p.page.waitForTimeout(300);
  return { bad: false, summary };
}

for (const size of SIZES) {
  test(`J7 transfer A to B: same done steps, best scores and answers, ${size.name}`, async () => {
    const A = await profile(size, true);
    const B = await profile(size);
    try {
      // profile A: six reading steps, the first bench (best score), and a thought answer
      await startGame(A);
      await readDone(A, 6);
      await playBench(A);
      // The thought answer is written into the save, not typed: `__abg.jump`, `finishAll` and `?step=` all run on a scratch save that never reaches
      // localStorage, so a real question step is 67 played steps away. shortcut: seeded answer; upgrade when a persisting route to S075 exists (J6 types it).
      await A.page.evaluate(([key, answer]) => {
        const book = JSON.parse(localStorage.getItem(key));
        book.chapters.ch2.answers = { Q1: answer };
        localStorage.setItem(key, JSON.stringify(book));
      }, [BOOK_SAVE, ANSWER]);
      await A.page.reload();
      await enterCh2(A.page, A.tap);
      const sa = await A.save();
      assert.ok(sa.done.length >= 7, `A has done steps: ${sa.done}`);
      assert.equal(sa.best.messages, 3, `A has a best score: ${JSON.stringify(sa.best)}`);
      assert.equal(Object.values(sa.answers).includes(ANSWER), true, `A saved the thought answer: ${JSON.stringify(sa.answers)}`);
      const code = await exportCode(A);
      assert.equal(code, bookCode(sa), 'the exported AB2 code is the canonical encoding of saved progress');
      // profile B: a clean profile
      const sb0 = await B.save();
      assert.ok(!sb0 || !sb0.done.includes('S002'), 'B starts clean');
      await B.tap(B.page.locator('[data-hall-action="transfer"]'));
      const r = await importCode(B, code);
      assert.equal(r.bad, false, 'the code is accepted');
      assert.equal(r.summary, summary(sa));
      const sb = await B.save();
      assert.deepEqual(travels(sb), travels(sa), 'B has the same done steps, best scores and answers as A');
      await B.page.reload();
      assert.deepEqual(travels(await B.save()), travels(sa), 'still the same after a reload');
      assert.deepEqual(A.errors, []);
      assert.deepEqual(B.errors, []);
    } finally {
      await A.ctx.close();
      await B.ctx.close();
    }
  });

  test(`J7 samples: codes encode and decode exactly, merged sample equals the key, rejects change nothing, ${size.name}`, async () => {
    const C = await profile(size, true);
    try {
      await startGame(C);
      await openIndex(C);
      // Sample 0 imports its AB1 progress and exports the same Chapter 2 progress as AB2.
      const r0 = await importCode(C, key.samples[0].code);
      assert.equal(r0.summary, summary(key.samples[0].progress));
      assert.deepEqual(travels(await C.save()), key.samples[0].progress, 'sample 0 decoded exactly');
      assert.equal(encode(key.samples[0].progress), key.samples[0].code, 'sample 0 fixture is canonical AB1');
      assert.equal(await exportCode(C), bookCode(key.samples[0].progress), 'sample 0 exports as AB2');
      // sample 1 merges into sample 0: the result is the merged sample and its code
      await openIndex(C).catch(() => {});
      const r1 = await importCode(C, key.samples[1].code);
      assert.equal(r1.summary, summary(key.samples[1].progress));
      assert.deepEqual(travels(await C.save()), key.merged, 'the merged sample equals the key');
      assert.equal(encode(key.merged), key.mergedCode, 'merged fixture is canonical AB1');
      assert.equal(await exportCode(C), bookCode(key.merged), 'the merged sample exports as AB2');
      // the three rejects: "can't be read", no Yes button, the save untouched
      const before = JSON.stringify(await C.save());
      for (const [i, code] of key.rejects.entries()) {
        await openIndex(C).catch(() => {});
        const r = await importCode(C, code);
        assert.equal(r.bad, true, `reject ${i} is refused`);
        assert.equal(await C.page.locator('.pyes').count(), 0, `reject ${i} offers no Yes`);
        assert.equal(await C.page.locator('.pbad').innerText(), "This code can't be read. Nothing was changed.");
        assert.equal(JSON.stringify(await C.save()), before, `reject ${i} changed nothing`);
        await C.tap(C.page.locator('.pback'));
      }
      assert.deepEqual(C.errors, []);
    } finally {
      await C.ctx.close();
    }
  });
}
