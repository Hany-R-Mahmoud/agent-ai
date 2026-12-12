import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';

const game = new URL('../agent-book-game/game/', import.meta.url);
const catalog = JSON.parse(readFileSync(new URL('data/chapters.json', game)));
const strings = JSON.parse(readFileSync(new URL('i18n/en.json', game)));
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

async function mount(t, options = {}) {
  const page = await browser.newPage();
  t.after(() => page.close());
  await page.route('http://hall.test/**', (route) => {
    const path = new URL(route.request().url()).pathname.slice(1);
    if (!path) return route.fulfill({ contentType: 'text/html', body: '<div id="app"></div>' });
    return route.fulfill({ contentType: 'text/javascript', body: readFileSync(new URL(path, game)) });
  });
  await page.goto('http://hall.test/');
  await page.evaluate(async ({ catalog, strings, options }) => {
    const { mountHall } = await import('/src/ui/hall.js');
    const { setStrings } = await import('/src/i18n.js');
    setStrings(strings);
    window.calls = [];
    window.hall = mountHall(document.querySelector('#app'), {
      catalog, statuses: { ch1: { open: true }, ch2: { open: true, outOfOrder: true, earlierChapter: 1 } }, issue: null, ...options,
      onEnter: (id) => calls.push(id),
      onTransfer: () => calls.push('transfer'),
      onCredits: () => calls.push('credits'),
      onRecover: () => calls.push('recover'),
    });
  }, { catalog, strings, options });
  return page;
}

test('book order, titles, open and unbuilt tiles', async (t) => {
  const page = await mount(t);
  const rows = page.locator('ol > li');
  assert.equal(await page.getByRole('heading', { name: 'The Book' }).count(), 1);
  assert.equal(await page.locator(':focus').textContent(), 'The Book');
  assert.deepEqual(await rows.locator('.book-hall-number').allTextContents(),
    catalog.chapters.map(({ number }) => `Chapter ${number}`));
  assert.deepEqual(await rows.locator('.book-hall-name').allTextContents(),
    catalog.chapters.map(({ title }) => title));
  assert.deepEqual(await rows.locator('.book-hall-label').allTextContents(),
    Array(8).fill('Coming later'));
  assert.equal(await rows.locator('button').count(), 2);
  assert.equal(await rows.locator('[tabindex]').count(), 0);
  assert.equal(await rows.locator('.book-hall-lock[aria-hidden="true"]').count(), 8);
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').getAttribute('data-hall-chapter'), 'ch1');
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').getAttribute('data-hall-chapter'), 'ch2');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  assert.deepEqual(await page.evaluate(() => calls), ['ch1', 'transfer', 'credits']);
});

test('out-of-order notice takes focus, closes on Back and Escape, and enters on Go anyway', async (t) => {
  const page = await mount(t, { focusChapter: 'ch2' });
  const tile = page.locator('[data-hall-chapter="ch2"]');
  const notice = page.getByRole('dialog', { name: 'It is better to finish Chapter 1 first.' });
  await page.keyboard.press('Enter');
  assert.equal(await notice.locator(':focus').textContent(), 'Back');
  await page.keyboard.press('Escape');
  await notice.waitFor({ state: 'hidden' });
  assert.equal(await tile.evaluate((el) => el === document.activeElement), true);
  await tile.click();
  await notice.getByRole('button', { name: 'Back' }).click();
  assert.equal(await notice.count(), 0);
  assert.deepEqual(await page.evaluate(() => calls), []);
  await tile.click();
  await notice.getByRole('button', { name: 'Go anyway' }).click();
  assert.deepEqual(await page.evaluate(() => calls), ['ch2']);
});

test('return focus, done and retry tiles, update and destroy', async (t) => {
  const page = await mount(t, { focusChapter: 'ch1' });
  assert.equal(await page.locator(':focus').getAttribute('data-hall-chapter'), 'ch1');
  await page.evaluate(() => hall.update({
    ch1: { done: true, completedSteps: 12, requiredSteps: 12 },
    ch2: { unavailable: true },
  }, null));
  assert.match(await page.locator(':focus').innerText(), /Done 12\/12/);
  assert.equal(await page.locator(':focus .book-hall-check[aria-hidden="true"]').count(), 1);
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  assert.match(await page.locator(':focus').innerText(), /Retry/);
  await page.keyboard.press('Enter');
  await page.evaluate(() => {
    const view = document.querySelector('.book-hall');
    const button = document.activeElement;
    hall.destroy();
    button.click();
    document.querySelector('#app').append(view);
    button.click();
    view.remove();
  });
  assert.equal(await page.locator('#app > *').count(), 0);
  assert.deepEqual(await page.evaluate(() => calls), ['ch1', 'ch2']);
});

test('corrupt save confirms recovery, future save has no recovery action', async (t) => {
  const page = await mount(t, { issue: 'corrupt' });
  const status = page.getByRole('status');
  const startFresh = page.getByRole('button', { name: 'Start fresh' });
  assert.equal(await status.innerText(), 'Your saved progress could not be read.');
  await page.getByRole('button', { name: /Getting Started with AI Agents/ }).click();
  page.once('dialog', (dialog) => dialog.dismiss());
  await startFresh.click();
  assert.deepEqual(await page.evaluate(() => calls), ['ch1']);
  page.once('dialog', (dialog) => dialog.accept());
  await startFresh.click();
  assert.deepEqual(await page.evaluate(() => calls), ['ch1', 'recover']);
  await page.evaluate(() => hall.update({ ch1: { open: true } }, 'future'));
  assert.equal(await status.innerText(), "This save is from a newer version; progress here won't be saved.");
  assert.equal(await startFresh.count(), 0);
  assert.equal(await page.locator(':focus').textContent(), 'The Book');
  await page.evaluate(() => hall.update({ ch1: { open: true } }, null));
  assert.equal(await status.count(), 0);
});
