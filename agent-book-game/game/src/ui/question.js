// The thought-question slip (Spec 6a): the question and its stars, a text area, Save; after a saved answer the book's answer opens beside it
// (below on a phone). Moves go through game.act: save, reveal, continue, open:<unit>. The typed text lives in game.state.drafts (setDraft), so a redraw keeps it.
import { h, html } from './dom.js';
import { t } from '../i18n.js';
import { enough } from '../game.js';

// data/ch2/questions.json (tools/build-book.mjs buildQuestions): [{id, stars, question (inline html), answer (html), related: [{id, heading}]}]
import { fetchJson } from '../seq/chapter.js';

export const loadQuestions = (base) => fetchJson(`${base}questions.json`).then((j) => j.questions);

let lastKey = ''; // `${step}:${revealed}` of the last slip drawn: tells a save in place from a fresh open

// `points`: keyPoints.answers?.[id]?.points, [{text}]; without them the book's answer opens on its full text.
export function questionSheet(game, q, { room, points, onClose }) {
  const s = game.state;
  const text = game.draftOf(q.id);
  const revealed = s.revealed;
  const n = Number(q.id.slice(q.id.lastIndexOf('Q') + 1));
  const justSaved = revealed && lastKey === `${s.step}:false`;
  lastKey = `${s.step}:${revealed}`;

  const area = h('textarea#qa', { rows: 6, autocomplete: 'off', spellcheck: 'true' });
  area.value = text;
  const min = h('p.qmin', { role: 'status', hidden: enough(text) }, t('question.min'));
  const save = h('button.pill.qsave', { type: 'button', 'data-ga-action': 'save', disabled: !enough(text) }, t('question.save'));
  area.addEventListener('input', () => {
    game.setDraft(area.value);
    const ok = enough(area.value);
    save.disabled = !ok;
    min.hidden = ok;
  });

  const links = q.related.filter((r) => game.legal().some((a) => a.id === `open:${r.id}`));
  const qslip = h('section.qslip', { 'aria-label': t('question.slip', { n }) },
    h('div.qhead', null,
      h('small.qno', null, t('question.no', { n })),
      h('span.qstars', { role: 'img', 'aria-label': t('question.stars', { n: q.stars }) }, '★'.repeat(q.stars) + '☆'.repeat(3 - q.stars))),
    html('h2.qtext', { tabindex: '-1', 'data-focus': '' }, q.question),
    h('label.qlabel', { for: 'qa' }, t('question.field')),
    area,
    h('div.qrow', null, min, save),
    links.length ? h('div.related', null, h('small', null, t('question.related')), h('div.rlinks', null, ...links.map((r) => h('button.pill.rel', { type: 'button', 'data-ga-action': `open:${r.id}` }, r.heading)))) : null);

  const body = [qslip];
  let answer = null;
  if (revealed) {
    const hasPts = points?.length > 0;
    const full = !hasPts || s.full;
    answer = h('section.bookans', { 'aria-label': t('question.reveal') },
      h('div.ahead', null,
        h('h3', null, t('question.reveal')),
        hasPts ? h('button.pill', { type: 'button', 'data-ga-action': 'reveal', 'aria-pressed': String(full), 'aria-label': t(full ? 'kp.pointsAria' : 'question.fullAria') }, t(full ? 'kp.points' : 'question.full')) : null),
      full ? html('div.qans', null, q.answer) : h('ol.apoints', null, ...points.map((p) => h('li', null, p.text))));
    body.push(answer);
  }

  const sheet = h('article.sheet.qsheet', { 'aria-label': t('question.slip', { n }) },
    h('header', null,
      h('span.leaf', null, `${s.step} · ${room}`),
      h('div.hbtns', null, h('button.close', { type: 'button', 'aria-label': t('read.close'), onclick: onClose }, '×'))),
    h('section.page', null, h(`div.qgrid${revealed ? '.two' : ''}`, null, ...body)),
    h('footer.controls', null, revealed ? h('button.tab.next', { type: 'button', 'data-ga-action': 'continue' }, t('question.next')) : null));
  if (justSaved) requestAnimationFrame(() => answer.scrollIntoView({ block: 'nearest' }));
  return sheet;
}
