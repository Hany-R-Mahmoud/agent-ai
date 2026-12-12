// retry-ledger: replay timed-out submissions against a server that remembers idempotency keys.
// A request with no key creates an order. A key younger than retentionHours replays the first result when the arguments
// match and is rejected when they differ. A key at least retentionHours old is purged, so the request is new.
// Port of oracle/families/retry_ledger.py. Answer: {outcomes: {requestId: outcome}, orders}.
import { authoredDraw } from '../authored.js';
import { mulberry32 } from '../rng.js';

export const OUTCOMES = ['created', 'replayed', 'rejected'];

function run({ retentionHours: limit, requests }) {
  const ledger = new Map();
  const rows = [];
  let last = null;
  for (const { id, key, args, hour } of requests) {
    if (rows.some((r) => r.id === id) || !Number.isInteger(hour) || (last !== null && hour < last)) {
      throw new Error('Requests need unique IDs and non-decreasing integer hours');
    }
    last = hour;
    const seen = key === null ? undefined : ledger.get(key);
    const age = seen ? hour - seen.hour : null;
    if (seen && age < limit) {
      const same = seen.args === args;
      rows.push({ id, outcome: same ? 'replayed' : 'rejected', why: same ? 'sameKey' : 'otherArgs', age });
    } else {
      rows.push({ id, outcome: 'created', why: key === null ? 'noKey' : seen ? 'purged' : 'newKey', age });
      if (key !== null) ledger.set(key, { args, hour });
    }
  }
  return rows;
}

export function solve(c) {
  const rows = run(c);
  return { outcomes: Object.fromEntries(rows.map(({ id, outcome }) => [id, outcome])), orders: rows.filter((r) => r.outcome === 'created').length };
}

export function check(c, { outcomes = {}, orders = null } = {}) {
  const answer = solve(c);
  const left = c.requests.filter(({ id }) => outcomes[id] !== answer.outcomes[id]).map(({ id }) => id);
  if (orders !== answer.orders) left.push('orders');
  return { ok: left.length === 0, answer, left };
}

export const consequence = () => null;

export function ruling(c, result, chapterRules) {
  const items = c.rules.map((id) => ({ id, ...chapterRules[id] }));
  return {
    rules: c.rules,
    text: items.map(({ statement }) => statement).join(' '),
    lines: items.flatMap(({ ranges }) => ranges),
    items,
    rows: run(c),
    orders: result.orders,
  };
}

export function generate(seed, tag, variant, pool, previous) {
  return authoredDraw(pool, previous, mulberry32(seed));
}
