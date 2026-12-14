// Room openings: the first time a room's first step opens, its owner art, its name and one Continue. Never again once that step is done.
// `s.seenRooms` keeps a room from showing twice in one visit or episode (not written to Save, so reload on an unfinished first step shows it again).
import { h } from './dom.js';
import { t } from '../i18n.js';

// File sizes as delivered: the area image is 1600x1200, every part image 1200x900. CSS only fits them (object-fit), the files are never cropped.
const SIZE = { 'area-ch2.webp': [1600, 1200] };

// The room whose opening is due for game state `s`, or null. A `?step=` run, a resumed page and a finished step never get one.
export function openingFor(chapter, s) {
  if (!s.step || s.solo || s.block > 0 || s.done.includes(s.step)) return null;
  const room = chapter.rooms.find((r) => r.steps?.[0] === s.step);
  return room && !(s.seenRooms ?? []).includes(room.id) ? room : null;
}

// `art`: the picture to frame; rooms have none of their own, so a room opening shows the chapter's opening image (a path under the game folder).
export function roomOpening(chapter, room, onContinue, { focusHeading = false, art = null } = {}) {
  const go = (e) => { e?.stopPropagation?.(); onContinue(room.id); };
  const n = room.count ?? chapter.steps.filter((x) => x.room === room.id).length;
  const title = room.title ?? t(room.nameKey);
  const [width, height] = SIZE[room.art] ?? [1200, 900];
  const btn = h('button.openleaf', { type: 'button', 'data-primary': '', onclick: go }, t('roomOpen.continue'));
  const heading = h('h2', { tabindex: focusHeading ? -1 : null }, title);
  const el = h(`article.sheet.compact.opening${focusHeading && room.placeholder ? '.area-placeholder' : ''}`, { 'aria-label': title },
    // The first room (the area opening) loads at once; later openings load lazily.
    room.placeholder && !art ? h('div.openart', { 'aria-hidden': 'true' })
      : h('img.openart', { src: art ?? `art/${room.art}`, width, height, alt: title, loading: focusHeading || room === chapter.rooms[0] ? null : 'lazy' }),
    h('div.opentext', null,
      focusHeading && room.art === 'area-ch2.webp' ? h('div.opencopy', null,
        h('span.eyebrow', null, t('subtitle')), h('p.opencopy-t', null, t('title'))) : null,
      h('span.eyebrow', null, t('roomOpen.eyebrow')),
      heading,
      h('p', null, room.text ?? t('roomOpen.count', { n })),
      btn));
  return { el, focus: () => (focusHeading ? heading : btn).focus({ preventScroll: true }), go };
}
