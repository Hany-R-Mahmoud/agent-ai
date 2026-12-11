// status-bar: K35/K36 (counts kept by code, notices merged by call id), K37 (TODO statuses), K38 (replace vs append cost).
// Pure, no DOM. `solve` is a line-by-line port of oracle/families/status_bar.py; K38 sums are exact decimals (BigInt), never float arithmetic.
// Build (what the bench sends), by case kind:
//   call-count {dockets: [{peg, merged}|null per event]}  (peg = merchant peg the docket was dropped on; merged = dropped on its call's earlier docket)
//   todo {valid: boolean}  |  status-cost {cheaper: 'replace'|'append'|'equal', replaceCost, appendCost}
import { mulberry32, pickInt } from '../rng.js';

const TODO_STATUSES = new Set(['pending', 'in_progress', 'completed', 'cancelled']);

const statusLines = (counts, limit) => Object.keys(counts).sort().map((m) => `phone_call invoked ${counts[m]} times (${m}: ${counts[m]}/${limit} max)`);
const board = (counts, limit) => ({
  counts,
  statusLines: statusLines(counts, limit),
  mayCallAgain: Object.fromEntries(Object.keys(counts).map((m) => [m, counts[m] < limit])),
});

function count(c) {
  const per = {};
  for (const e of c.events) (per[e.merchant] ??= []).push(e);
  const counts = {};
  for (const [m, evs] of Object.entries(per)) {
    if (c.budgetCounts === 'executions') {
      // K36: a duplicated notice counts once; a genuine retry has its own execution id and counts
      counts[m] = new Set(evs.filter((e) => e.event === 'accepted').map((e) => e.callId)).size + evs.filter((e) => e.event === 'retry').length;
    } else {
      counts[m] = new Set(evs.map((e) => e.callId)).size; // a retry is the same call
    }
  }
  return board(counts, c.limitPerMerchant);
}

// K38 in exact decimals: both costs share the denominator 10^s of alpha. replace = (N-1)(1-alpha)R, append = alpha*S*N(N-1)/2.
function costParts({ statusTokens: S, injections: N, cachedPriceFactor, cachedSuffixTokens: R }) {
  const [int, frac = ''] = String(cachedPriceFactor).split('.');
  const s = frac.length;
  const a = BigInt(int + frac);
  const one = 10n ** BigInt(s);
  return { s, replace: BigInt(N - 1) * (one - a) * BigInt(R), append: a * BigInt(S) * BigInt((N * (N - 1)) / 2) };
}
const asNumber = (n, s) => Number(`${n}e-${s}`);

function cost(c) {
  const { s, replace, append } = costParts(c);
  return {
    replaceCost: asNumber(replace, s),
    appendCost: asNumber(append, s),
    cheaper: append < replace ? 'append' : replace < append ? 'replace' : 'equal',
  };
}

export function solve(c) {
  if ('events' in c) return count(c);
  if ('status' in c) return { valid: TODO_STATUSES.has(c.status) };
  return cost(c);
}

const kindOf = (c) => ('events' in c ? 'count' : 'status' in c ? 'todo' : 'cost');
const sortKeys = (o) => Object.fromEntries(Object.keys(o).sort().map((k) => [k, o[k]]));
// Field equality; objects (counts, mayCallAgain) ignore key order, a missing field is wrong.
const same = (a, b) => (a && typeof a === 'object' && !Array.isArray(a) ? JSON.stringify(sortKeys(a)) === JSON.stringify(sortKeys(b ?? {})) : JSON.stringify(a) === JSON.stringify(b));

// The answer the placed build gives: the pegs' counts and gate (a merged docket adds nothing), the stamp, or the placed costs and lane.
export function buildAnswer(c, build = {}) {
  const kind = kindOf(c);
  if (kind === 'todo') return { valid: build.valid };
  if (kind === 'cost') return { replaceCost: build.replaceCost, appendCost: build.appendCost, cheaper: build.cheaper };
  const counts = {};
  c.events.forEach((_, i) => {
    const d = build.dockets?.[i];
    if (d && !d.merged) counts[d.peg] = (counts[d.peg] ?? 0) + 1;
  });
  return board(counts, c.limitPerMerchant);
}

// E-22: a slider float (0.1 + 0.2 on a 0.05 dial) counts as its own last decimal place; the key has the decimals of alpha (`costParts().s`).
const dial = (x, s) => (typeof x === 'number' && Number.isFinite(x) ? Number(x.toFixed(s)) : x);

// ok when every field equals solve(c); `fields` says which are right (a field left unset is wrong).
export function check(c, build = {}) {
  const answer = solve(c);
  const placed = buildAnswer(c, build);
  if (kindOf(c) === 'cost') {
    const { s } = costParts(c);
    placed.replaceCost = dial(placed.replaceCost, s);
    placed.appendCost = dial(placed.appendCost, s);
  }
  const fields = Object.fromEntries(Object.keys(answer).map((f) => [f, same(answer[f], placed[f])]));
  return { ok: Object.values(fields).every(Boolean), answer, fields };
}

// What the world does with the build as placed (never the key): call-count = the board's counts and gate for the pegs as placed;
// status-cost = the till of the lane the chip sits in. null when nothing is placed, and for a TODO stamp (no probe on that bench).
export function consequence(c, build = {}) {
  const kind = kindOf(c);
  if (kind === 'count') return build.dockets?.some(Boolean) ? buildAnswer(c, build) : null;
  if (kind !== 'cost' || !['replace', 'append'].includes(build.cheaper)) return null;
  const k = cost(c);
  return { lane: build.cheaper, cost: build.cheaper === 'replace' ? k.replaceCost : k.appendCost };
}

// A TODO stamp has nothing to probe (consequence is null for every build): the probe is refused, so no lamp burns.
export const refusal = (c) => (kindOf(c) === 'todo' ? 'none' : null);

// Harness tags. call-count: K36 violate = a duplicate notice counted as a new call, or a retry merged when executions count (or counted when calls count);
// K35 violate = a docket dropped on another merchant's peg. status-cost: K38 violate = the chip left in the wrong lane (or off the pivot at break-even).
export function actionTags(c, build = {}) {
  const kind = kindOf(c);
  const key = solve(c);
  const ids = c.rules?.length ? c.rules : { count: ['K35', 'K36'], todo: ['K37'], cost: ['K38'] }[kind];
  if (check(c, build).ok) return ids.map((id) => `${id}:follow`);
  if (kind === 'todo') return build.valid === true && key.valid === false ? ['K37:violate'] : [];
  if (kind === 'cost') return build.cheaper && build.cheaper !== key.cheaper ? ['K38:violate'] : []; // the wrong lane, by habit either way
  const tags = new Set();
  const seen = new Set();
  c.events.forEach((e, i) => {
    const d = build.dockets?.[i];
    const dup = seen.has(`${e.merchant}/${e.callId}`);
    seen.add(`${e.merchant}/${e.callId}`);
    if (!d) return;
    if (d.peg !== e.merchant) tags.add('K35:violate');
    const executions = c.budgetCounts === 'executions';
    const shouldMerge = e.event === 'retry' ? !executions : dup;
    if (Boolean(d.merged) !== shouldMerge) tags.add('K36:violate');
  });
  return [...tags];
}

// `rules` maps K id -> {statement, ranges: [[from, to]...]}.
export function ruling(c, answer, rules) {
  const ids = c.rules?.length ? c.rules : { count: ['K35', 'K36'], todo: ['K37'], cost: ['K38'] }[kindOf(c)];
  const items = ids.map((id) => ({ id, ...rules[id] }));
  return {
    rules: ids,
    text: items.map((r) => r.statement).join(' '),
    lines: items.flatMap((r) => r.ranges),
    example: Boolean(c.synthetic || c.Note),
    items,
  };
}

const MERCHANTS = ['Xfinity', 'Comcast', 'Verizon', 'Spectrum', 'AT&T'];
const COUNT_ASK = 'Limit: three calls per merchant per task. What does the status bar show, and may the agent call again?';
const COST_ASK = 'Replace the status each round or append it? Give both extra costs in normal-input-token units.';
const EVENT_MEANING = {
  accepted: 'executor accepted the call (a repeated notice with the same callId is a duplicate)',
  retry: 'a genuine retry of that call with its own execution',
};
const BAD_STATUSES = ['blocked', 'done', 'todo', 'waiting', 'started', 'failed'];

function generateCount(r, head, odd) {
  const merchants = Array.from({ length: 1 + pickInt(r, 3) }, () => MERCHANTS[pickInt(r, MERCHANTS.length)]);
  const calls = 2 + pickInt(r, 4); // two to five calls
  const events = [];
  for (let i = 1; i <= calls; i++) {
    const merchant = merchants[pickInt(r, merchants.length)];
    const event = (kind) => ({ callId: `c${i}`, merchant, event: kind });
    events.push(event('accepted'));
    if (pickInt(r, 3) === 0 || (odd && i === 1)) events.push(event('accepted')); // a duplicate notice, same callId
    if (pickInt(r, 4) === 0 || (odd && i === 2)) events.push(event('retry')); // a genuine retry
  }
  return { ...head, rules: ['K35', 'K36'], ask: COUNT_ASK, limitPerMerchant: 3, budgetCounts: pickInt(r, 2) ? 'executions' : 'calls', events, eventMeaning: EVENT_MEANING };
}

function generateCost(r, head, odd) {
  for (let tries = 0; tries < 64; tries++) {
    const c = {
      ...head,
      rules: ['K38'],
      ask: COST_ASK,
      statusTokens: 20 + pickInt(r, 981),
      injections: 2 + pickInt(r, 29),
      cachedPriceFactor: (5 + 5 * pickInt(r, 10)) / 100,
      cachedSuffixTokens: pickInt(r, 5001),
    };
    if (!odd || cost(c).cheaper === 'append') return c;
  }
  return { ...head, rules: ['K38'], ask: COST_ASK, statusTokens: 100, injections: 10, cachedPriceFactor: 0.1, cachedSuffixTokens: 1000 }; // the book's numbers: append wins
}

// Same seed, same case. Tag `status-cost` gives K38 cases, anything else call-count (and, on even seeds, an occasional K37 TODO stamp).
// Varies what `replay` names: merchants, duplicate notices, retries, the counting basis, S (20 to 1,000), N (2 to 30), alpha (0.05 to 0.5), R (0 to 5,000).
// Odd seed = counter-case: call-count always has a duplicate notice and a retry; status-cost has append winning. Even seed = a plain draw.
export function generate(seed, tag, variant) {
  const sfx = variant ?? tag; // id suffix: a retry or review draw is named by its variant
  const r = mulberry32(seed);
  const odd = seed % 2 === 1 && variant !== 'retry';
  const head = { id: `status-bar-s${seed}${sfx ? `-${sfx}` : ''}`, tag: tag ?? 'call-count', synthetic: true };
  if (tag === 'status-cost') return generateCost(r, head, odd);
  if (!odd && pickInt(r, 5) === 0) {
    const pool = pickInt(r, 2) ? [...TODO_STATUSES] : BAD_STATUSES;
    return { ...head, rules: ['K37'], ask: 'Is this a valid TODO status?', status: pool[pickInt(r, pool.length)] };
  }
  return generateCount(r, head, odd);
}
