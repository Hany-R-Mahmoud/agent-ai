// Dev page: mounts readingSheet on one built unit with a small stub game, rebuilding the sheet on every change as app.js does.
// The viewport is the page box: set it in the browser (Playwright setViewportSize), not here. window.__reader exposes the stub state.
import { readingSheet } from '../../../agent-book-game/game/src/ui/reading.js';
import { setStrings } from '../../../agent-book-game/game/src/i18n.js';
import { h } from '../../../agent-book-game/game/src/ui/dom.js';

const q = new URLSearchParams(location.search);
const get = (p) => fetch(p).then((r) => r.json());
const [unit, notes, en] = await Promise.all([get(`data/ch2/book/units/${q.get('unit') ?? 'intro'}.json`), get('data/ch2/book/footnotes.json'), get('i18n/en.json')]);
// strings the pager needs that i18n/en.json may not have yet (listed in docs/worker-notes/pager.md)
setStrings({ 'read.code': 'Code', 'read.table': 'Table', 'read.formula': 'Formula', 'read.frame': 'Scrolling text', 'read.zoom': 'Open full size: {caption}', 'read.notes': 'Notes', 'read.note': 'Note {n}', ...en });

await Promise.all(['500 17px "Plus Jakarta Sans"', '700 17px "Plus Jakarta Sans"', 'italic 400 20px "IM Fell English"', '400 14px "Special Elite"'].map((f) => document.fonts.load(f))); // the game has its fonts before the sheet opens

const s = { phase: 'read', step: q.get('step') ?? 'S001', view: 'full', page: Number(q.get('page') ?? 0), pages: 1, block: Number(q.get('block') ?? 0), done: false };
const subs = new Set();
const game = {
  state: s,
  act(id) {
    if (id === 'next' && s.page < s.pages - 1) s.page += 1;
    else if (id === 'back' && s.page > 0) s.page -= 1;
    else if (id === 'done' && s.page === s.pages - 1) s.done = true;
    else return false;
    subs.forEach((f) => f());
    return true;
  },
  setPages(k, at = s.page) { s.pages = Math.max(1, k); s.page = Math.min(at, s.pages - 1); },
  atBlock(b) { s.block = b; },
  subscribe: (f) => subs.add(f),
};
window.__reader = { state: s, unit, closed: false };

let jump = q.has('jump') ? Number(q.get('jump')) : null;
function mount() {
  const sheet = readingSheet(game, unit, { room: 'Fixture', points: [], notes, jump, onClose: () => { window.__reader.closed = true; } });
  jump = null;
  const main = h('main.screen.bench', null, h('div.room'), h('div.dim'), sheet);
  document.getElementById('app').replaceChildren(main);
  main.firstChild.inert = true;
  sheet.layout();
  main.querySelector('.tab.next')?.focus({ preventScroll: true });
}
subs.add(mount);
document.addEventListener('click', (e) => {
  const a = e.target.closest('[data-ga-action]');
  if (a) game.act(a.dataset.gaAction);
});
mount();
document.documentElement.dataset.ready = '1';
