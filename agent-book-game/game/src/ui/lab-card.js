// The lab card (Spec 6b): the lab's title, its stars from the book, "Open lab" (the experiment folder at the pinned commit, a new tab),
// an optional "I ran it" mark (saved in `labs`: a badge, never a point) and Next. Lab 2-7 has no code: a note instead of the link.
// Moves go through game.act: `mark`, `continue`.
import { h } from './dom.js';
import { t } from '../i18n.js';

// data/ch2/lab-stars.json (tools/build-data.mjs, from content/lab-stars.json): {"2-1": {stars, line}}; a missing file leaves the stars out
import { fetchJson } from '../seq/chapter.js';

export const loadLabStars = (base) => fetchJson(`${base}lab-stars.json`);

let refocus = false; // the mark redraws the whole screen: put focus back on the mark button afterwards

// `st` is the lab step, `stars` the loadLabStars result.
export function labCard(game, st, stars = {}, onContinue) {
  const lab = game.labs.find((l) => l.id === st.lab);
  const marked = game.state.labs.includes(st.step);
  const n = stars[st.lab]?.stars;
  const code = Boolean(lab?.url);
  if (refocus) queueMicrotask(() => document.querySelector('.labcard [data-ga-action="mark"]')?.focus());
  refocus = false;
  return h('div.stepcard.labcard', null,
    h('small', null, t('lab.label', { id: st.lab })),
    h('h2', null, lab?.title ?? st.heading),
    n || marked ? h('div.lmeta', null,
      n ? h('span.lstars', null, h('span.lrate', null, t('lab.rating')), h('span.lst', { role: 'img', 'aria-label': t('lab.stars', { n }) }, '★'.repeat(n) + '☆'.repeat(3 - n))) : null,
      marked ? h('span.labbadge', null, t('lab.badge')) : null) : null,
    n ? h('p.lnote', null, t('lab.ratingExplain', { n })) : null,
    h('div.cardrow', null,
      code ? h('a.pill', { href: lab.url, target: '_blank', rel: 'noopener', 'aria-label': t('lab.linkAria', { id: st.lab }) }, t('lab.link')) : null,
      h('button.pill', { type: 'button', 'data-ga-action': 'mark', 'aria-pressed': String(marked), onclick: () => { refocus = true; } }, t(code ? 'lab.mark' : 'lab.markNo')),
      h('button.pill.fwd', { type: 'button', 'data-ga-action': onContinue ? null : 'continue', onclick: onContinue }, t('lab.continue'))));
}
