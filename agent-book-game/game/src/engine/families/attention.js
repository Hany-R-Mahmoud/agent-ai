// attention: K11, causal mask (a position reads itself and earlier ones), visible weights sum to 1, first-column sink.
// Pure, no DOM. `solve` is a line-by-line port of oracle/families/attention.py.
// Three case kinds, told apart by their keys (as the oracle does): `weights` (hidden gap), `query` (mask), `matrix` (first-column average).
// Build (what the bench sends, by kind):
//   weights: {missing}          the bead on the rod
//   mask:    {masked: int[]}    the shutters laid on blocks (or {visible: int[]}, the lit blocks); open blocks are the rest
//   matrix:  {firstColumnAverage}  the mark on the gauge
//   any:     {copy}             the what-if row or matrix, see `refusal`
const NEAR = 1; // concept: the hidden-weight and matrix copies are stock rows, never one step from the real numbers
import { mulberry32, pickInt } from '../rng.js';

// Round half up on the shortest decimal string (R20), like oracle/num.py: integer scaling, no float arithmetic on the digits.
export function roundHalfUp(x, places) {
  const m = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/.exec(String(x));
  if (!m) throw new Error(`cannot round ${x}`);
  const [, sign, int, frac = '', exp = '0'] = m;
  const digits = BigInt(int + frac);
  const shift = Number(exp) - frac.length + places; // x * 10^places = digits * 10^shift
  let q;
  if (shift >= 0) q = digits * 10n ** BigInt(shift);
  else {
    const d = 10n ** BigInt(-shift);
    q = digits / d;
    if (2n * (digits % d) >= d) q += 1n; // a tie goes away from zero
  }
  return q === 0n ? 0 : Number(`${sign}${q}e-${places}`);
}

// Python's sum() of floats (3.12+) is compensated (Neumaier); a plain loop can differ in the last bit, which a rounding tie would show.
function pySum(xs) {
  let s = 0;
  let c = 0;
  for (const x of xs) {
    const t = s + x;
    c += Math.abs(s) >= Math.abs(x) ? s - t + x : x - t + s;
    s = t;
  }
  return c && Number.isFinite(c) ? s + c : s;
}

const range = (from, to) => Array.from({ length: Math.max(0, to - from) }, (_, i) => from + i);

export const kindOf = (c) => ('weights' in c ? 'weights' : 'query' in c ? 'mask' : 'matrix');

export function solve(c) {
  if ('weights' in c) {
    const known = pySum(c.weights.filter((w) => w !== null));
    return { missing: roundHalfUp(1 - known, 2) };
  }
  if ('query' in c) {
    const n = c.tokens.length;
    return { visible: range(0, c.query + 1), masked: range(c.query + 1, n) };
  }
  const rows = c.matrix;
  // shortcut (oracle I-3): rounded to 4 places, upgrade if a case needs more digits
  return { firstColumnAverage: roundHalfUp(pySum(rows.map((r) => r[0])) / rows.length, 4) };
}

// The positions the player left open: from `visible`, else every block without a shutter. null when the build placed neither.
function openBlocks(c, build) {
  const n = c.tokens.length;
  if (Array.isArray(build.visible)) return range(0, n).filter((i) => build.visible.includes(i));
  if (Array.isArray(build.masked)) return range(0, n).filter((i) => !build.masked.includes(i));
  return null;
}

// ok when the build gives solve(c)'s answer; `fields` says which part is right: the bead, each block (true when its shutter state is right), the gauge mark.
// Placed numbers are read at the answer's own precision (2 and 4 places), so a slider float like 0.15000000000000002 counts as 0.15.
export function check(c, build = {}) {
  const answer = solve(c);
  const num = (v, places) => typeof v === 'number' && Number.isFinite(v) && roundHalfUp(v, places);
  if ('weights' in c) {
    const fields = { missing: num(build.missing, 2) === answer.missing };
    return { ok: fields.missing, answer, fields };
  }
  if ('query' in c) {
    const open = openBlocks(c, build);
    const positions = range(0, c.tokens.length).map((i) => open !== null && open.includes(i) === (i <= c.query));
    return { ok: positions.every(Boolean), answer, fields: { positions } };
  }
  const fields = { firstColumnAverage: num(build.firstColumnAverage, 4) === answer.firstColumnAverage };
  return { ok: fields.firstColumnAverage, answer, fields };
}

const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const differing = (a, b) => a.filter((x, i) => x !== b[i]).length;
// 'same' when the copy's gauge reads what the case's own reads (compared on the rounded readings, not on positions), else 'near' one position away.
const nearOrSame = (d, sameGauge) => (sameGauge ? 'same' : d <= NEAR ? 'near' : null);
const knownSum = (w) => roundHalfUp(pySum(w.filter((x) => x !== null)), 2); // the rod's sum without the gap: what a bead is added to

// Why the what-if is refused (no lamp burns), or null.
//   weights: copy = {weights: (number|null)[], bead?}: a stock row of the same length with exactly one gap whose known weights do not sum to the case's (any permutation does) and are not one weight apart.
//   mask:    copy = {query}: another position of the case's own row.
//   matrix:  copy = {matrix}: a stock square matrix of the same size whose first-column average is not the case's and whose first column is not one row apart.
export function refusal(c, build = {}) {
  const k = build.copy ?? {};
  if ('weights' in c) {
    const w = k.weights;
    const ok = Array.isArray(w) && w.length === c.weights.length && w.filter((x) => x === null).length === 1 && w.every((x) => x === null || isNum(x));
    if (!ok || (k.bead !== undefined && !isNum(k.bead))) return 'invalid';
    return nearOrSame(differing(w, c.weights), knownSum(w) === knownSum(c.weights));
  }
  if ('query' in c) {
    if (!Number.isInteger(k.query) || k.query < 0 || k.query >= c.tokens.length) return 'invalid';
    return k.query === c.query ? 'same' : null;
  }
  const n = c.matrix.length;
  const m = k.matrix;
  if (!Array.isArray(m) || m.length !== n || !m.every((r) => Array.isArray(r) && r.length === n && r.every(isNum))) return 'invalid';
  return nearOrSame(differing(m.map((r) => r[0]), c.matrix.map((r) => r[0])), solve({ ...c, matrix: m }).firstColumnAverage === solve(c).firstColumnAverage);
}

// What the world does with the what-if copy: only what the K11 functions show on the copy, never the real case's answer.
//   weights: {total}, the rod's sum with the bead as placed (the bar against 1); mask: {query, visible, masked}, the beam; matrix: {firstColumnAverage}, the gauge.
// null when the build has no copy; {refused} when the lane refuses it.
export function consequence(c, build = {}) {
  if (build.copy === undefined) return null;
  const refused = refusal(c, build);
  if (refused) return { refused };
  const k = build.copy;
  if ('weights' in c) return { total: roundHalfUp(pySum(k.weights.map((w) => w ?? k.bead ?? 0)), 2) };
  if ('query' in c) return { query: k.query, ...solve({ ...c, query: k.query }) };
  return { firstColumnAverage: solve({ ...c, matrix: k.matrix }).firstColumnAverage };
}

// Harness tags: violate = a block after the query left lit (K11's look-ahead); follow = the key build. Other wrong builds carry no tag.
export function actionTags(c, build = {}) {
  const tags = new Set();
  if ('query' in c) {
    const open = openBlocks(c, build);
    if (open?.some((i) => i > c.query)) tags.add('K11:violate');
  }
  if (check(c, build).ok) tags.add('K11:follow');
  return [...tags];
}

// `rules` maps K id -> {statement, ranges: [[from, to]...]} (K11: L482-501).
export function ruling(c, answer, rules) {
  const ids = c.rules?.length ? c.rules : ['K11'];
  const items = ids.map((id) => ({ id, ...rules[id] }));
  return {
    rules: ids,
    text: items.map((r) => r.statement).join(' '),
    lines: items.flatMap((r) => r.ranges),
    example: Boolean(c.synthetic || c.Note),
    items,
  };
}

const WORDS = ['Beijing', "'s", 'weather', 'today', 'and', 'tomorrow', 'in', 'Shanghai?'];
const ASK_WEIGHT = 'One weight in this attention row is hidden. What must it be?';
const ASK_AVERAGE = 'Averaged over all rows, how much weight goes to the first token?';

// n whole-cent weights, each at least 0.01, summing to exactly 1.00 (cut points on 1..99).
function cents(r, n) {
  const cuts = new Set();
  while (cuts.size < n - 1) cuts.add(1 + pickInt(r, 99));
  const pts = [0, ...[...cuts].sort((a, b) => a - b), 100];
  return pts.slice(1).map((p, i) => (p - pts[i]) / 100);
}

// Same seed, same case. Varies what the family's `replay` names: token count (3 to 8), visible weights (two decimals, sum 1), query position.
// Odd seed = counter-case (concept): a mask case with the query at the first position (all later blocks masked) or, on 8 tokens, at the last (none masked).
// Even seed = a plain draw of any of the three kinds.
export function generate(seed, tag, variant) {
  const sfx = variant ?? tag; // id suffix: a retry or review draw is named by its variant
  const odd = seed % 2 === 1 && variant !== 'retry'; // counter-case: an odd seed, never on a retry draw
  const r = mulberry32(seed);
  const base = { id: `attention-s${seed}${sfx ? `-${sfx}` : ''}`, tag: tag ?? 'attention', rules: ['K11'], synthetic: true };
  const mask = (n, q) => ({
    ...base,
    ask: `Which positions can the query at position ${q} (${WORDS[q]}) read?`,
    tokens: WORDS.slice(0, n),
    query: q,
  });
  if (odd) return pickInt(r, 2) ? mask(8, 7) : mask(3 + pickInt(r, 6), 0);
  const n = 3 + pickInt(r, 6);
  const kind = pickInt(r, 3);
  if (kind === 0) {
    const weights = cents(r, n);
    weights[pickInt(r, n)] = null;
    return { ...base, ask: ASK_WEIGHT, tokens: WORDS.slice(0, n), weights };
  }
  if (kind === 1) return mask(n, pickInt(r, n));
  const matrix = Array.from({ length: n }, (_, i) => [...cents(r, i + 1), ...Array(n - i - 1).fill(0)]);
  return { ...base, ask: ASK_AVERAGE, matrix };
}
