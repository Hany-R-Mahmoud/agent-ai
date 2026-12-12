export const BOOK_SAVE = 'agent-book-game:v2';
export const CH2 = '[data-hall-chapter="ch2"]';

export function seedLegacy(page, progress = {}) {
  return page.addInitScript((save) => {
    const key = 'agent-book-game:v1';
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify(save));
  }, { v: 1, ...progress });
}

export async function enterCh2(page, tap = (loc) => loc.click()) {
  await tap(page.locator(CH2));
  const go = page.getByRole('button', { name: 'Go anyway', exact: true });
  const opening = page.locator('.opening .openleaf');
  await go.or(opening).waitFor();
  if (await go.isVisible()) await tap(go);
  await tap(opening);
}

export async function playFirstBench(page, tap) {
  const plans = [
    ['.endspot'],
    ['button.ribbon[data-tool="3"]', 'button.hook[data-hook="call_def456"]',
      'button.ribbon[data-tool="4"]', 'button.hook[data-hook="call_abc123"]'],
    [],
  ];
  for (const plan of plans) {
    await page.locator('.lever').waitFor();
    for (const selector of plan) await tap(page.locator(selector));
    await tap(page.locator('.lever'));
    const ruling = page.locator('.sheet.ruling [data-ga-action="continue"]');
    await tap(ruling);
    await ruling.waitFor({ state: 'detached' });
  }
}
