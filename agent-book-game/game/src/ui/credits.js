// Credits (Spec 8a): the book, its author, the repository at the pinned commit, the licence and the statement of changes.
// A whole page over the screen it came from; Back (or Escape) returns there.
import { h } from './dom.js';
import { t } from '../i18n.js';

export const COMMIT = '2531d2b58129fb6d625ddcb6f924e068b8fcd076'; // the same commit data/labs.json names in `source`
export const REPO = `https://github.com/bojieli/ai-agent-book/tree/${COMMIT}`;
const out = { target: '_blank', rel: 'noopener noreferrer' };
let licenceText = null; // fetched once; the page may be drawn again (a resize) while it is open

async function loadFigureCredits() {
  const get = (path) => fetch(path, { signal: AbortSignal.timeout(8000) }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(path))));
  const { chapters } = await get('data/chapters.json');
  const rows = await Promise.all(chapters.filter((c) => c.built && c.dataFolder).map(async (c) => {
    const index = await get(`${c.dataFolder}book/index.json`);
    const figures = new Set(index.flatMap((u) => u.figures ?? []));
    return { n: c.number, count: figures.size, credit: index.find((u) => u.figureCredit)?.figureCredit ?? `Bojie Li, AI Agent book, Apache-2.0 (${COMMIT})` };
  }));
  return rows.filter((r) => r.count);
}

export function creditsView({ onClose, chapterId }) {
  const changesKey = chapterId ? `credits.changes.${chapterId}` : 'credits.changes';
  const changes = t(changesKey) !== changesKey ? t(changesKey) : t('credits.changes');
  const back = h('button.pill.crback', { type: 'button', onclick: onClose }, t('index.back'));
  const licence = h('pre.crlic', { tabindex: '0', role: 'region', 'aria-label': t('credits.licenceAria') });
  const fail = () => licence.replaceWith(h('p.crfail', { role: 'status' }, t('credits.licenceFail')));
  // Figures: each built chapter's figure count and credit, read from its book index (the credit comes from build-checks `figureCredit`; a chapter without one gets the book credit).
  const figs = h('ul.crfigs', { 'aria-live': 'polite' });
  loadFigureCredits().then((rows) => figs.replaceChildren(...rows.map((r) => h('li', null, t('credits.figuresLine', r))))).catch(() => {});
  if (licenceText) licence.textContent = licenceText;
  else {
    fetch('LICENSE-book.txt', { signal: AbortSignal.timeout(8000) })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((x) => { licenceText = x; licence.textContent = x; })
      .catch(fail);
  }
  const el = h('main.screen.credits', { 'data-ga-world': '' },
    h('article.sheet.credits', { 'aria-labelledby': 'crtitle' },
      h('header', null, h('h1#crtitle', null, t('credits.title')), back),
      h('div.crbody', null,
        h('section.crbook', null,
          h('small', null, t('credits.bookLabel')), h('h2', null, t('credits.bookTitle')),
          h('small', null, t('credits.authorLabel')), h('p.crauthor', null, t('credits.author'))),
        h('section', null,
          h('a.pill', { href: REPO, ...out }, t('credits.repo')),
          h('p.crcommit', null, t('credits.commit', { id: COMMIT }))),
        h('p.crlicensed', null, t('credits.licensed')),
        h('section', null, h('h3', null, t('credits.figuresHead')), figs),
        h('section', null, h('h3', null, t('credits.changesHead')), h('p.crchanges', null, changes)),
        h('section', null,
          h('h3', null, t('credits.licenceHead')), licence,
          h('a.pill', { href: 'LICENSE-book.txt', ...out }, t('credits.licenceFile'))),
        h('section.crfonts', null,
          h('p', null, t('credits.fonts')),
          h('div.crrow', null,
            h('a.pill', { href: 'fonts/OFL-IM-Fell-English.txt', ...out }, t('credits.ofl', { name: 'IM Fell English' })),
            h('a.pill', { href: 'fonts/Apache-2.0-Special-Elite.txt', ...out }, t('credits.ofl', { name: 'Special Elite' })),
            h('a.pill', { href: 'fonts/OFL-Outfit.txt', ...out }, t('credits.ofl', { name: 'Outfit' })),
            h('a.pill', { href: 'fonts/OFL-PlusJakartaSans.txt', ...out }, t('credits.ofl', { name: 'Plus Jakarta Sans' })))),
        h('p', null, t('credits.engine')))));
  el.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation(); // app.js would read it as "close the index"
    onClose();
  });
  return { el, focus: () => back.focus({ preventScroll: true }) };
}
