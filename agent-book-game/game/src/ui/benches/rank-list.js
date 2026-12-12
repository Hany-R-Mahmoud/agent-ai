import { h } from '../dom.js';
import { t } from '../../i18n.js';
import { check } from '../../engine/families/rank-list.js';

const move = (id, to) => `rank:${id}:${to}`;

function legal({ build: { order } }) {
  return order.flatMap((id, from) => order.flatMap((_, to) => from === to ? [] : [{ id: move(id, to) }]));
}

function act(ctx, action) {
  if (!legal(ctx).some(({ id }) => id === action)) return false;
  const [, id, to] = action.split(':');
  const { order } = ctx.build;
  order.splice(Number(to), 0, ...order.splice(order.indexOf(id), 1));
  return true;
}

function desk({ state: { case: c, build: { order } } }) {
  const controls = (id, index, direction, label) => {
    const to = index + direction;
    return h('button.rank-move', {
      type: 'button',
      'aria-label': `${label} ${id}`,
      'data-rank-direction': direction,
      'data-ga-action': move(id, to),
      disabled: to < 0 || to >= order.length,
    }, h('span', { 'aria-hidden': 'true' }, direction < 0 ? '↑' : '↓'));
  };
  const label = ({ id, text }) => `${id}. ${text}`;
  return h('section.desk.rank-desk', { 'aria-label': 'Rank results' },
    h('div.capsule.rank-capsule', null,
    h('p', null, c.rule),
    h('div.rank-sources', null, ...c.lists.map((name, list) => h('section', null,
      h('h3', null, name),
      h('ol', null, ...c.items.filter(({ ranks }) => ranks[list] !== null)
        .sort((a, b) => a.ranks[list] - b.ranks[list])
        .map((item) => h('li', { value: item.ranks[list] }, label(item))))))),
    h('h3', null, 'Merged order'),
    h('ol.rank-order', null, ...order.map((id, index) => h('li.rank-row', { 'data-rank-item': id },
      h('span.rank-number', { 'aria-hidden': 'true' }, String(index + 1)),
      h('span.rank-grip', null, label(c.items.find((item) => item.id === id))),
      controls(id, index, -1, 'Up'), controls(id, index, 1, 'Down'))))),
    h('button.lever', { type: 'button', 'data-ga-action': 'send' },
      h('span.lever-art', { 'aria-hidden': 'true' }, h('span.slot-line'), h('span.ball')),
      h('span.lbl', null, t('bench.send'))));
}

// Rendering replaces the buttons after every move, so return focus to the moved item.
const focused = new WeakMap();
function after(root, game) {
  const desk = root.querySelector('.rank-desk');
  const previous = focused.get(game);
  focused.delete(game);
  if (!desk) return;
  if (previous && previous.case === game.state.case) {
    const row = [...desk.querySelectorAll('.rank-row')].find((el) => el.dataset.rankItem === previous.id);
    const buttons = [...(row?.querySelectorAll('button:not(:disabled)') ?? [])];
    (buttons.find((el) => el.dataset.rankDirection === previous.direction) ?? buttons[0])?.focus();
  }
  desk.addEventListener('click', (event) => {
    const button = event.target.closest('.rank-move');
    if (button && event.detail === 0) focused.set(game, {
      case: game.state.case,
      id: button.closest('.rank-row').dataset.rankItem,
      direction: button.dataset.rankDirection,
    });
  });
}

export const rankDrag = {
  sources: '.rank-grip',
  targets: '.rank-row',
  pair(src, dst) {
    const id = src.closest('.rank-row').dataset.rankItem;
    const to = [...dst.parentNode.children].indexOf(dst);
    return id === dst.dataset.rankItem ? null : [move(id, to)];
  },
};

export default {
  init: (c) => ({ order: c.items.map(({ id }) => id) }),
  legal,
  act,
  tags: (ctx, id) => id === 'send' ? ctx.case.rules.map((rule) =>
    `${rule}:${check(ctx.case, ctx.build).ok ? 'follow' : 'violate'}`) : [],
  engineBuild: ({ build }) => build,
  maxProbes: 0,
  rulingAnswer: (result) => result,
  effects: (ctx, consequence, left, { firstMismatch, order }) => firstMismatch < 0 ? [] : [
    `Position ${firstMismatch + 1} should be ${order[firstMismatch]}. Correct order: ${order.join(', ')}.`,
  ],
  desk,
  after,
};
