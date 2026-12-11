// Room openings: the first time a room's first step opens, its owner art, its name and one Continue. Never again once that step is done.
// No Save field: "first time" is derived from `done`; `seen` only keeps a room from showing twice in one visit (reload on an unfinished first step shows it again).
import { h } from './dom.js';
import { t } from '../i18n.js';

const seen = new Set();

// The room whose opening is due for game state `s`, or null. A `?step=` run, a resumed page and a finished step never get one.
export function openingFor(chapter, s) {
  if (!s.step || s.solo || s.block > 0 || s.done.includes(s.step)) return null;
  const room = chapter.rooms.find((r) => r.steps?.[0] === s.step);
  return room && !seen.has(room.id) ? room : null;
}

export function roomOpening(chapter, room, onContinue) {
  const go = () => { seen.add(room.id); onContinue(); };
  const n = chapter.steps.filter((x) => x.room === room.id).length;
  const btn = h('button.openleaf', { type: 'button', 'data-primary': '', onclick: go }, t('roomOpen.continue'));
  const el = h('article.sheet.compact.opening', { 'aria-label': t(room.nameKey) },
    h('img.openart', { src: `art/${room.art}`, width: 1200, height: 900, alt: '' }),
    h('div.opentext', null,
      h('span.eyebrow', null, t('roomOpen.eyebrow')),
      h('h2', null, t(room.nameKey)),
      h('p', null, t('roomOpen.count', { n })),
      btn));
  return { el, focus: () => btn.focus({ preventScroll: true }), go };
}
