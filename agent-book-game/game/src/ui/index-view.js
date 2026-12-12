// The chapter index (R42): all steps in book order, grouped by room. Also the pure helpers the top bar and the family tag share.
import { h } from './dom.js';
import { t } from '../i18n.js';
import { plugins } from './benches/index.js';
import { readSave } from '../save.js';
import { points, chapterComplete } from '../seq/sequence.js';
import { progressUi } from './progress-view.js';

const KIND = { read: 'read', challenge: 'bench', question: 'question', lab: 'lab' };
// a step the machine can play today: a leaflet, a thought question, a lab card, or a bench whose family has a plugin
const built = (x) => x.type === 'read' || x.type === 'question' || x.type === 'lab' || (x.type === 'challenge' && Boolean(plugins[x.family]));

export function stepState(game, x, save) {
  const s = game.state;
  if (s.done.includes(x.step) || (x.type === 'lab' && save.labs.includes(x.step))) return 'done';
  if (!built(x)) return 'soon';
  return game.isOpen(x.step) ? 'open' : 'locked';
}

export const maxPoints = (steps) => steps.filter((x) => x.type !== 'lab').length;
export const familyName = (f) => f.replace(/-/g, ' '); // CSS capitalises it
export const sealsOfRoom = (steps, save, roomId) => [...new Set(steps.filter((x) => x.room === roomId && x.family).map((x) => x.family))].reduce((n, f) => n + (save.seals[f] ?? 0), 0);
export const pointsOf = (game, save) => points(game.chapter.steps, { ...save, done: game.state.done });

// The star run for a family: three marks, filled up to `best`.
export const starRun = (n) => h('span.starrun', { role: 'img', 'aria-label': t('index.stars', { n }) }, ...[1, 2, 3].map((i) => h(`i${i <= n ? '.on' : ''}`)));

// onPick(id) opens a step; onClose() closes the index.
export function indexView(game, { onPick, onClose }) {
  const { steps, rooms } = game.chapter;
  const save = readSave();
  const s = game.state;
  const required = steps.filter((x) => x.required);
  const doneN = required.filter((x) => s.done.includes(x.step)).length;
  const complete = chapterComplete(steps, s.done);

  const row = (x) => {
    const st = stepState(game, x, save);
    const tap = st === 'done' || st === 'open';
    const here = x.step === s.step;
    const reviews = x.type === 'challenge' ? save.reviews[x.step] ?? 0 : x.type === 'read' ? Math.max(0, (save.reads[x.unit] ?? 0) - 1) : 0;
    const best = x.family ? save.best[x.family] ?? 0 : 0;
    const body = [
      h('b.sid', null, x.step),
      h('span.ititle', null, x.heading),
      h('span.imeta', null,
        h('span.kind', null, t(`index.kind.${KIND[x.type]}`)),
        h(`span.state.${st}`, null, t(`index.state.${st}`)),
        x.family && st !== 'soon' ? starRun(best) : null,
        reviews ? h('span.revn', null, t('index.reviews', { n: reviews })) : null),
    ];
    const cls = `.irow.${st}${here ? '.here' : ''}`;
    return h('li', null, tap
      ? h(`button${cls}`, { type: 'button', 'aria-current': here ? 'step' : null, onclick: () => onPick(x.step) }, ...body)
      : h(`div${cls}`, null, ...body));
  };

  const group = (r) => {
    const own = steps.filter((x) => x.room === r.id);
    const need = own.filter((x) => x.required);
    const lit = game.roomLit(r.id);
    const sealed = sealsOfRoom(steps, save, r.id);
    return h('section.iroom', { 'aria-labelledby': `ir-${r.id}` },
      h('header', null,
        h(`div.lamp${lit ? '' : '.dark'}${sealed ? '.sealed' : ''}`, { role: 'img', 'aria-label': t(lit ? 'index.lampLit' : 'index.lampDark') }),
        h('h3', { id: `ir-${r.id}` }, t(r.nameKey)),
        h('span.rcount', null, t('index.roomDone', { done: need.filter((x) => s.done.includes(x.step)).length, total: need.length })),
        sealed ? h('span.sealchip', null, h('i.seal'), t('index.seals', { n: sealed })) : null),
      h('ol.irows', null, ...own.map(row)));
  };

  const back = h('button.pill.iback', { type: 'button', onclick: onClose }, t('index.back'));
  const el = h('article.sheet.index', { 'aria-label': t('index.title') },
    h('header', null, h('h2', null, t('index.title')), back),
    h('div.isum', null,
      h('span', null, t('index.progress', { done: doneN, total: required.length })),
      h('span', null, t('points.of', { n: pointsOf(game, save), total: maxPoints(steps) })),
      complete ? h('b.icomplete', { role: 'status' }, t('index.complete', { n: required.length })) : null),
    h('div.ibody', null, ...rooms.map(group)));
  const prog = progressUi(game, el); // Export and Import (Spec 7a): two buttons in the summary row, and the page they open over this sheet
  el.querySelector('.isum').append(prog.actions);
  return { el, focus: () => prog.focus() || (el.querySelector('button.irow.here') ?? back).focus({ preventScroll: true }), reveal: () => el.querySelector('.irow.here')?.scrollIntoView({ block: 'center' }) };
}
