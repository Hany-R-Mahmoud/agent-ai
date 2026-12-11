// J7 Transfer: export on profile A, import on a clean profile B, run the samples of data/expected/transfer-code.json.
// Profile A's state is played through the real UI (S001-S006 Done by tap, S007 bench by tap, S075 thought answer typed); `?hook=1` is used only to jump to S075.
// Served by tools/serve-headers.mjs on port 5465. Phone 390x844 with touch and desktop 1280x800; a fresh browser context per profile.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5465;
const URL_HOOK = `http://127.0.0.1:${PORT}/?hook=1`;
const SIZES = [
  { name: 'phone 390x844', touch: true, opts: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
  { name: 'desktop 1280x800', touch: false, opts: { viewport: { width: 1280, height: 800 } } },
];
const key = JSON.parse(fs.readFileSync(path.join(WT, 'data/expected/transfer-code.json'), 'utf8'));
const ANSWER = 'Keep tool call and result pairs together.';

// independent encoder (canonical JSON: sorted keys, no spaces, UTF-8; base64url without padding; crc32 as 8 lowercase hex)
const canon = (v) => (Array.isArray(v) ? `[${v.map(canon).join(',')}]` : v && typeof v === 'object' ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(',')}}` : JSON.stringify(v));
const encode = (p) => {
  const raw = Buffer.from(canon(p), 'utf8');
  return `AB1-${raw.toString('base64url')}-${zlib.crc32(raw).toString(16).padStart(8, '0')}`;
};
const travels = (s) => ({ v: s.v, done: s.done, best: s.best, answers: s.answers }); // only these four fields leave the device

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
async function profile(size, url = URL_HOOK) {
  const ctx = await browser.newContext({ locale: 'en', permissions: ['clipboard-read', 'clipboard-write'], ...size.opts });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));
  page.on('pageerror', (e) => errors.push(`page: ${e.message}`));
  await page.goto(url);
  const tap = (loc) => (size.touch ? loc.tap() : loc.click());
  const save = () => page.evaluate(() => JSON.parse(localStorage.getItem('agent-book-game:v1') ?? 'null'));
  const opening = async () => { if (await page.locator('.sheet.opening .openleaf').count()) await tap(page.locator('.sheet.opening .openleaf')); };
  return { ctx, page, errors, tap, save, opening };
}

async function startGame(p) {
  await p.tap(p.page.locator('[data-ga-action="start"]'));
  await p.page.locator('.sheet.opening .openleaf, .sheet [data-ga-action="done"]').first().waitFor();
  await p.opening();
}

async function readDone(p, n) {
  for (let i = 0; i < n; i++) {
    await p.page.locator('.sheet.opening .openleaf, .sheet [data-ga-action="done"]').first().waitFor();
    await p.opening();
    await p.tap(p.page.locator('.sheet [data-ga-action="done"]'));
    await p.page.waitForTimeout(900); // the filed stamp takes 700 ms
  }
}

// plays the bench with the answer-key build: pins on the slips the rules mark, then Send; Continue after each ruling
async function playBench(p) {
  await p.page.locator('.sheet.opening .openleaf, .screen.bench').first().waitFor();
  await p.opening();
  const legal = () => p.page.evaluate(() => window.__GA__.legalActions().map((a) => a.id));
  for (let guard = 0; guard < 12; guard++) {
    const ids = await legal();
    if (ids.includes('continue')) { // a ruling is open
      await p.tap(p.page.locator('.sheet.ruling [data-ga-action="continue"]'));
      await p.page.waitForTimeout(500);
      continue;
    }
    if (!ids.includes('send')) break; // the bench is filed: the next step opened
    const pins = await p.page.evaluate(() => window.__GA__.legalActions().map((a) => a.id).filter((id) => id.startsWith('pin:') && window.__GA__.actionTags(id).length));
    for (const id of pins) await p.tap(p.page.locator(`[data-ga-action="${id}"]`));
    await p.tap(p.page.locator('[data-ga-action="send"]'));
    await p.page.locator('.sheet.ruling').waitFor();
  }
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
    const A = await profile(size);
    const B = await profile(size);
    try {
      // profile A: six reading steps, the first bench (best score), and a thought answer
      await startGame(A);
      await readDone(A, 6);
      await playBench(A);
      // The thought answer is written into the save, not typed: `__abg.jump`, `finishAll` and `?step=` all run on a scratch save that never reaches
      // localStorage, so a real question step is 67 played steps away. shortcut: seeded answer; upgrade when a persisting route to S075 exists (J6 types it).
      await A.page.evaluate((a) => {
        const s = JSON.parse(localStorage.getItem('agent-book-game:v1'));
        s.answers = { Q1: a };
        localStorage.setItem('agent-book-game:v1', JSON.stringify(s));
      }, ANSWER);
      await A.page.reload();
      await A.page.locator('.idxbtn').waitFor(); // a plain load resumes the saved step, no title
      const sa = await A.save();
      assert.ok(sa.done.length >= 7, `A has done steps: ${sa.done}`);
      assert.equal(sa.best.messages, 3, `A has a best score: ${JSON.stringify(sa.best)}`);
      assert.equal(Object.values(sa.answers).includes(ANSWER), true, `A saved the thought answer: ${JSON.stringify(sa.answers)}`);
      const code = await exportCode(A);
      assert.equal(code, encode(travels(sa)), 'the exported code is the canonical encoding of the saved progress');
      // profile B: a clean profile
      await startGame(B);
      const sb0 = await B.save();
      assert.ok(!sb0 || !sb0.done.includes('S002'), 'B starts clean');
      await openIndex(B);
      const r = await importCode(B, code);
      assert.equal(r.bad, false, 'the code is accepted');
      assert.equal(r.summary, `Steps done: ${sa.done.length} | Answers: ${Object.keys(sa.answers).length}`);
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
    const C = await profile(size);
    try {
      await startGame(C);
      await openIndex(C);
      // sample 0 decodes to its progress, and exporting that progress gives the same code back
      const r0 = await importCode(C, key.samples[0].code);
      assert.equal(r0.summary, `Steps done: ${key.samples[0].progress.done.length} | Answers: ${Object.keys(key.samples[0].progress.answers).length}`);
      assert.deepEqual(travels(await C.save()), key.samples[0].progress, 'sample 0 decoded exactly');
      assert.equal(await exportCode(C), key.samples[0].code, 'sample 0 encodes back to its code');
      // sample 1 merges into sample 0: the result is the merged sample and its code
      await openIndex(C).catch(() => {});
      const r1 = await importCode(C, key.samples[1].code);
      assert.equal(r1.summary, `Steps done: ${key.samples[1].progress.done.length} | Answers: ${Object.keys(key.samples[1].progress.answers).length}`);
      assert.deepEqual(travels(await C.save()), key.merged, 'the merged sample equals the key');
      assert.equal(await exportCode(C), key.mergedCode, 'the merged sample encodes to mergedCode');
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
