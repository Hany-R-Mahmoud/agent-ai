// Gate 4 reading/text regressions (E2E at 1280x800, 390x844, 320x640):
// rail non-clipping & paging, key-points overflow cue, ruling separator & topic button, index hierarchy,
// 620px reading sheet width, >5-page indicator, bullet-to-page jump, footnote popover, figure lightbox.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const WT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5466;
const BASE = `http://127.0.0.1:${PORT}/play.html`;
let server;
let browser;

before(async () => {
  server = spawn(process.execPath, [path.join(WT, 'tools/serve-headers.mjs'), String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
  await new Promise((ok, no) => { server.stdout.once('data', ok); server.once('exit', (c) => no(new Error(`server exited ${c}`))); });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); server?.kill(); });

const passOpening = async (page) => {
  const op = page.locator('.opening .openleaf');
  if (await op.count()) {
    await op.click();
    await page.locator('.opening').waitFor({ state: 'detached' });
  }
};

const clippedRailLabels = () => {
  const clipped = [];
  for (const tag of document.querySelectorAll('.rail .tag:not([hidden])')) {
    const tr = tag.getBoundingClientRect();
    if (!tr.width || !tr.height) continue;
    if (tr.left < -1 || tr.right > innerWidth + 1) clipped.push(`tag:${tag.textContent}`);
    for (const child of tag.querySelectorAll('b, span')) {
      const cr = child.getBoundingClientRect();
      if (cr.left < tr.left - 1 || cr.right > tr.right + 1) clipped.push(`inner:${child.textContent}`);
    }
  }
  return clipped;
};

for (const [name, vp] of [['desktop-1280', { width: 1280, height: 800 }], ['phone-390', { width: 390, height: 844 }], ['narrow-320', { width: 320, height: 640 }]]) {
  test(`reading-r1 ${name}: rail, key-points cue, ruling labels, and index hierarchy`, { timeout: 90000 }, async () => {
    const ctx = await browser.newContext({ viewport: vp });
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));

    // 1. Rail non-clipping across 17-step cache room (S020) and 15-step prompts room (S036)
    await page.goto(`${BASE}?hook=1`);
    await page.waitForFunction(() => window.__abg);
    for (const step of ['S020', 'S036']) {
      await page.evaluate((id) => window.__abg.jump(id), step);
      await passOpening(page);
      await page.waitForSelector('.rail .tag:not([hidden])');
      assert.deepEqual(await page.evaluate(clippedRailLabels), [], `${step} rail must not clip at ${name}`);
      if (vp.width <= 600) {
        const prevBtn = page.locator('.rail-nav.prev');
        assert.ok(await prevBtn.isVisible() && await prevBtn.isEnabled(), `${step} phone rail shows enabled prev paging button`);
        await prevBtn.click();
        assert.deepEqual(await page.evaluate(clippedRailLabels), [], `${step} rail after paging prev must not clip`);
      }
    }
    if (vp.width === 1280) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.waitForSelector('.rail.paged .here:not([hidden])');
      assert.deepEqual(await page.evaluate(clippedRailLabels), [], 'rail keeps whole chips after a live resize');
      await page.setViewportSize(vp);
    }

    // 2. S001 key points + non-overlapping More below cue on overflow
    await page.evaluate(() => window.__abg.jump('S001'));
    await passOpening(page);
    await page.locator('.sheet.kp .pt').first().waitFor();
    const kpCheck = await page.evaluate(() => {
      const pg = document.querySelector('.sheet.kp .page');
      const cue = document.querySelector('.sheet.kp .morecue');
      const pgR = pg.getBoundingClientRect();
      const cueR = cue?.getBoundingClientRect();
      const sh = document.querySelector('.sheet.kp');
      return {
        sheetW: Math.round(sh.getBoundingClientRect().width),
        overflows: pg.scrollHeight > pg.clientHeight + 4,
        cueHidden: cue?.hidden ?? true,
        cueBelowPage: !cue || cue.hidden ? true : cueR.top >= pgR.bottom - 1,
      };
    });
    if (vp.width >= 1280) assert.equal(kpCheck.sheetW, 620, 'desktop reading sheet matches 620px spec');
    if (kpCheck.overflows) {
      assert.equal(kpCheck.cueHidden, false, 'overflowing key-points list shows More below cue');
      assert.equal(kpCheck.cueBelowPage, true, 'More below cue sits below .page without covering key points');
      await page.evaluate(() => {
        const pg = document.querySelector('.sheet.kp .page');
        pg.scrollTop = pg.scrollHeight;
      });
      await page.waitForFunction(() => document.querySelector('.sheet.kp .morecue')?.hidden === true);
    }

    // 3. Ruling separator, topic-based next button, and non-overlapping More below cue
    await page.evaluate(() => window.__abg.jump('S007'));
    await passOpening(page);
    for (let cap = 0; cap < 3; cap++) {
      await page.locator('.lever').waitFor();
      await page.evaluate(() => {
        for (const a of window.__GA__.legalActions()) {
          if (a.id.startsWith('pin:') && window.__GA__.actionTags(a.id).length) window.__GA__.step(a.id);
        }
        window.__GA__.step('send');
      });
      await page.locator('.sheet.ruling').waitFor();
      if (cap < 2) {
        await page.locator('.sheet.ruling [data-ga-action="continue"]').click();
        await page.locator('.sheet.ruling').waitFor({ state: 'detached' });
      }
    }
    const ruling = await page.evaluate(() => {
      const pg = document.querySelector('.sheet.ruling .page');
      const cue = document.querySelector('.sheet.ruling .morecue');
      return {
        verdict: document.querySelector('.sheet.ruling .verdict')?.textContent?.trim(),
        nextText: document.querySelector('.sheet.ruling [data-ga-action="continue"]')?.textContent?.trim(),
        cueBelow: !cue || cue.hidden ? true : cue.getBoundingClientRect().top >= pg.getBoundingClientRect().bottom - 1,
      };
    });
    assert.match(ruling.verdict, /^Stars for this capsule: 3\. This bench is filed: \+1 point\.$/);
    assert.doesNotMatch(ruling.nextText, /S\d{3}/, 'next button does not expose internal step ID');
    assert.match(ruling.nextText, /Next leaflet:/);
    assert.equal(ruling.cueBelow, true, 'ruling More below cue does not overlap ruling text');
    await page.locator('.sheet.ruling [data-ga-action="continue"]').click();
    await passOpening(page);

    // 4. Index room-card hierarchy: Entry expanded, locked rooms collapsed and toggleable
    await page.locator('.idxbtn').click();
    await page.locator('.sheet.index').waitFor();
    const firstHead = page.locator('.iroom').first().locator('.iroom-head');
    const secondRoom = page.locator('.iroom').nth(1);
    const secondHead = secondRoom.locator('.iroom-head');
    assert.equal(await firstHead.getAttribute('aria-expanded'), 'true');
    assert.equal(await secondHead.getAttribute('aria-expanded'), 'false');
    await secondHead.click();
    assert.equal(await secondHead.getAttribute('aria-expanded'), 'true');
    assert.ok(await secondRoom.locator('.irows').isVisible());

    assert.deepEqual(errors, [], 'no console or page errors');
    await ctx.close();
  });
}

test('reading-r1 book mechanics: >5 pages progress bar, bullet jump, footnote popover, and figure lightbox', { timeout: 90000 }, async () => {
  for (const vp of [{ width: 1280, height: 800 }, { width: 390, height: 844 }, { width: 360, height: 640 }]) {
    const ctx = await browser.newContext({ viewport: vp });
    const page = await ctx.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
    page.on('console', (m) => m.type() === 'error' && errors.push(`console: ${m.text()}`));

    await page.goto(`${BASE}?hook=1`);
    await page.waitForFunction(() => window.__abg);

    // Bullet-to-page jump to later book lines on S005, S008, S058 (without asserting fixed page numbers)
    for (const [step, bulletIdx, expectedLine] of [['S005', 1, 74], ['S008', 2, 348], ['S058', 3, 936]]) {
      await page.evaluate((id) => window.__abg.jump(id), step);
      await passOpening(page);
      await page.locator('.sheet.kp .pt').nth(bulletIdx).click();
      await page.locator('.sheet.book .blk').first().waitFor();
      const hit = await page.evaluate((want) => {
        const st = window.__abg.state();
        const ranges = [...document.querySelectorAll('.sheet.book .blk')].map((b) => b.dataset.lines).filter(Boolean);
        const matches = ranges.some((r) => { const [a, b] = r.split('-').map(Number); return a <= want && want <= b; });
        return { page: st.page, pages: st.pages, ranges, matches };
      }, expectedLine);
      assert.ok(hit.pages >= 2, `${step} has multiple pages at ${vp.width}x${vp.height}`);
      assert.ok(hit.page > 0 && hit.matches, `${step} bullet ${bulletIdx + 1} jumped to later page holding line ${expectedLine} (${JSON.stringify(hit)})`);
    }

    // >5-page pagination progress bar, footnote popover + Esc, and figure lightbox + Esc
    await page.evaluate(() => window.__abg.jump('S012'));
    await passOpening(page);
    await page.locator('.sheet footer [data-ga-action="full"]').click();
    await page.locator('.sheet.book .blk').first().waitFor();
    const totalPages = await page.evaluate(() => window.__abg.state().pages);
    assert.ok(totalPages > 5, `S012 exceeds 5 pages (${totalPages})`);
    const barStart = await page.locator('.sheet.book .pbar-fill').evaluate((el) => el.style.width);
    await page.locator('.sheet.book [data-ga-action="next"]').click();
    const barNext = await page.locator('.sheet.book .pbar-fill').evaluate((el) => el.style.width);
    assert.notEqual(barNext, barStart, 'progress bar updates when advancing >5-page unit');

    let checkedNote = false;
    let checkedZoom = false;
    for (let i = 0; i < totalPages && !(checkedNote && checkedZoom); i++) {
      if (!checkedNote && await page.locator('.sheet.book button.fnref').count()) {
        await page.locator('.sheet.book button.fnref').first().click();
        await page.locator('.fnpop').waitFor();
        assert.ok((await page.locator('.fnpop').innerText()).trim().length > 5);
        await page.keyboard.press('Escape');
        await page.locator('.fnpop').waitFor({ state: 'detached' });
        assert.equal(await page.locator('.sheet.book').count(), 1, 'Esc closes footnote popover without closing reading sheet');
        checkedNote = true;
      }
      if (!checkedZoom && await page.locator('.sheet.book .k-figure img').count()) {
        await page.locator('.sheet.book .k-figure img').first().click();
        await page.locator('dialog.lightbox[open]').waitFor();
        const lbW = await page.locator('dialog.lightbox img').evaluate((im) => im.getBoundingClientRect().width);
        assert.ok(lbW > 100, 'lightbox renders figure');
        await page.keyboard.press('Escape');
        await page.locator('dialog.lightbox[open]').waitFor({ state: 'detached' });
        assert.equal(await page.locator('.sheet.book').count(), 1, 'Esc closes lightbox without closing reading sheet');
        checkedZoom = true;
      }
      if (checkedNote && checkedZoom) break;
      const nxt = page.locator('.sheet.book [data-ga-action="next"]');
      if (!(await nxt.count())) break;
      await nxt.click();
    }
    assert.ok(checkedNote, 'exercised footnote popover on S012');
    assert.ok(checkedZoom, 'exercised figure lightbox on S012');
    assert.deepEqual(errors, [], 'no console or page errors');
    await ctx.close();
  }
});
