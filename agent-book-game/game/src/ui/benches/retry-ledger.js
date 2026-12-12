import { h } from '../dom.js';
import { t } from '../../i18n.js';
import { check, OUTCOMES } from '../../engine/families/retry-ledger.js';

const set = (id, outcome) => `set:${id}:${outcome}`;
const count = (n) => `orders:${n}`;

function legal({ case: c }) {
  return [
    ...c.requests.flatMap(({ id }) => OUTCOMES.map((outcome) => ({ id: set(id, outcome) }))),
    ...Array.from({ length: c.requests.length + 1 }, (_, n) => ({ id: count(n) })),
  ];
}

function act(ctx, action) {
  if (!legal(ctx).some(({ id }) => id === action)) return false;
  const { build } = ctx;
  if (action.startsWith('orders:')) {
    const n = Number(action.slice(7));
    const changed = build.orders !== n;
    build.orders = n;
    return changed || 'same';
  }
  const [, id, outcome] = action.split(':');
  const changed = build.outcomes[id] !== outcome;
  build.outcomes[id] = outcome;
  return changed || 'same';
}

const pill = (label, action, on) => h('button.rt-pill', {
  type: 'button', 'data-ga-action': action, 'aria-pressed': String(on),
}, h('span.rt-mark', { 'aria-hidden': 'true' }, on ? '✓' : ''), label);

function desk({ state: { case: c, build } }) {
  const ready = c.requests.every(({ id }) => build.outcomes[id]) && build.orders !== null;
  return h('section.desk.retry-desk', { 'aria-label': t('bench.retryLedger.label') },
    h('div.capsule.rt-capsule', null,
      h('p.rt-story', null, c.story),
      h('p.rt-rule', null, t('bench.retryLedger.keep', { hours: c.retentionHours })),
      h('ol.rt-requests', null, ...c.requests.map(({ id, key, args, hour }) => h('li.rt-row', { 'data-request': id },
        h('div.rt-head', null,
          h('strong', null, id),
          h('span', null, t('bench.retryLedger.hour', { hour })),
          h('span.rt-key', null, key === null ? t('bench.retryLedger.noKey') : t('bench.retryLedger.key', { key }))),
        h('p.rt-args', null, args),
        h('div.rt-choices', { role: 'group', 'aria-label': t('bench.retryLedger.choose', { id }) },
          ...OUTCOMES.map((outcome) => pill(t(`bench.retryLedger.${outcome}`), set(id, outcome), build.outcomes[id] === outcome)))))),
      h('div.rt-orders', { role: 'group', 'aria-label': t('bench.retryLedger.orders') },
        h('strong', null, t('bench.retryLedger.orders')),
        h('div.rt-counts', null, ...Array.from({ length: c.requests.length + 1 }, (_, n) => pill(String(n), count(n), build.orders === n))))),
    h('p.hint', null, t('bench.retryLedger.hint')),
    h('button.lever', { type: 'button', 'data-ga-action': 'send', disabled: !ready },
      h('span.lever-art', { 'aria-hidden': 'true' }, h('span.slot-line'), h('span.ball')),
      h('span.lbl', null, t('bench.send'))));
}

export default {
  init: () => ({ outcomes: {}, orders: null }),
  legal,
  act,
  tags: (ctx, id) => id === 'send' ? ctx.case.rules.map((rule) =>
    `${rule}:${check(ctx.case, ctx.build).ok ? 'follow' : 'violate'}`) : [],
  engineBuild: ({ build }) => build,
  maxProbes: 0,
  effects: (ctx, consequence, left, { rows, orders }) => [
    ...rows.filter(({ id }) => left.includes(id)).map(({ id, outcome, why, age }) =>
      t('bench.retryLedger.fix', { id, outcome: t(`bench.retryLedger.${outcome}`), why: t(`bench.retryLedger.why.${why}`, { age }) })),
    ...(left.includes('orders') ? [t('bench.retryLedger.fixOrders', { orders })] : []),
  ],
  desk,
};
