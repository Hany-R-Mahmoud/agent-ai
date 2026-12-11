// billing: K26 (billing types, commission, rounding order) and K27 (thresholds). Pure, no DOM.
// `solve` is a line-by-line port of oracle/families/billing.py; decimals are BigInt-scaled (R20), never float arithmetic.
// Build (what the bench sends), by case kind; send a field only after the player placed it:
//   type {billingType} | commission {savingsUSD, commissionUSD} | avoided {countedSavingsUSD}
//   phone {rounding: 'after'|'before'} (the wheel against the adder) | threshold {mode}
import { mulberry32, pickInt } from '../rng.js';

const TYPES = {
  negotiate_existing_bill_down: 'percentage_based_one_time',
  cancel_service: 'fixed_fee',
  refund: 'fixed_fee',
  service_task: 'fixed_fee',
  difficult_task_meeting_conditions: 'prepayment',
};

// The exact decimal of a number's shortest string (JS and Python print the same digits): {n: BigInt, s: scale}.
function dec(x) {
  const m = /^(-?)(\d+)(?:\.(\d+))?(?:e([+-]?\d+))?$/i.exec(String(x));
  const frac = m[3] ?? '';
  let s = frac.length - Number(m[4] ?? 0);
  let n = BigInt(m[1] + m[2] + frac);
  if (s < 0) {
    n *= 10n ** BigInt(-s);
    s = 0;
  }
  return { n, s };
}
const num = ({ n, s }) => Number(`${n}e-${s}`); // correctly rounded, like python float(Fraction)
const mul = (a, b) => ({ n: a.n * b.n, s: a.s + b.s });
const pow10 = (s) => 10n ** BigInt(s);

// R20: round half up (ties away from zero) on the decimal string of x.
export function roundHalfUp(x, places) {
  const { n, s } = dec(x);
  if (s <= places) return Number(x);
  const div = pow10(s - places);
  const a = n < 0n ? -n : n;
  let q = a / div;
  if ((a % div) * 2n >= div) q += 1n;
  return Number(`${n < 0n ? '-' : ''}${q}e-${places}`);
}
const halfUpInt = ({ n, s }) => Number((2n * n + pow10(s)) / (2n * pow10(s))); // floor(x + 1/2), x >= 0

export function solve(c) {
  if ('taskKind' in c) return { billingType: TYPES[c.taskKind] };
  if ('oldMonthlyUSD' in c) {
    const savings = c.oldMonthlyUSD - c.newMonthlyUSD;
    return { savingsUSD: savings, commissionUSD: commission(savings, c.rate) };
  }
  if ('currentUSD' in c) return { countedSavingsUSD: c.preAgreedDefinition ? c.possibleFutureUSD - c.currentUSD : 0 };
  if ('minutes' in c) {
    const rate = dec(c.usdPerMinute);
    const total = c.minutes.reduce((a, m) => a + m, 0);
    const exact = mul({ n: BigInt(total), s: 0 }, rate);
    const perCall = c.minutes.reduce((a, m) => a + halfUpInt(mul({ n: BigInt(m), s: 0 }, rate)), 0);
    return { exactUSD: roundHalfUp(num(exact), 2), chargedUSD: halfUpInt(exact), wrongPerCallRoundingUSD: perCall };
  }
  const p = c.successLikelihood; // K27: 30%, 60% and between are undefined
  if (p > 0.6) return { mode: 'refundable' };
  if (p < 0.3) return { mode: 'decline' };
  return { mode: 'undefined_needs_rule' };
}

const commission = (savings, rate) => roundHalfUp(num(mul(dec(savings), dec(rate))), 2);

const kindOf = (c) => ('taskKind' in c ? 'type' : 'oldMonthlyUSD' in c ? 'commission' : 'currentUSD' in c ? 'avoided' : 'minutes' in c ? 'phone' : 'threshold');
const FIELDS = { type: ['billingType'], commission: ['savingsUSD', 'commissionUSD'], avoided: ['countedSavingsUSD'], phone: ['chargedUSD'], threshold: ['mode'] };

// The answer the placed build gives. Phone: the wheel decides which sum is charged (after the adder = K26, before = per-call rounding).
export function buildAnswer(c, build = {}) {
  const key = solve(c);
  if (kindOf(c) !== 'phone') return { ...key, ...Object.fromEntries(FIELDS[kindOf(c)].map((f) => [f, build[f]])) };
  const charged = { after: key.chargedUSD, before: key.wrongPerCallRoundingUSD }[build.rounding];
  return { ...key, chargedUSD: charged };
}

// ok when every field the bench asks for equals solve(c) (numbers compared numerically); a field left unset is wrong.
export function check(c, build = {}) {
  const answer = solve(c);
  const placed = buildAnswer(c, build);
  const fields = Object.fromEntries(FIELDS[kindOf(c)].map((f) => [f, placed[f] === answer[f]]));
  return { ok: Object.values(fields).every(Boolean), answer, fields };
}

// What the chosen till prints for this ticket (the one probe): the K-rule function of the placed build, never the key or another till.
// null when nothing is placed yet.
export function consequence(c, build = {}) {
  const kind = kindOf(c);
  if (kind === 'type') {
    if (!build.billingType) return null;
    const print = { percentage_based_one_time: c.taskKind === 'negotiate_existing_bill_down' ? 'commission_on_savings' : 'no_savings_base', fixed_fee: 'flat_fee', prepayment: c.taskKind === 'difficult_task_meeting_conditions' ? 'prepaid_hold' : 'no_conditions_set' }[build.billingType];
    return print && { till: build.billingType, print };
  }
  if (kind === 'commission') return build.savingsUSD === undefined ? null : { savingsUSD: build.savingsUSD, commissionUSD: commission(build.savingsUSD, c.rate) };
  if (kind === 'avoided') return build.countedSavingsUSD === undefined ? null : { preAgreedDefinition: Boolean(c.preAgreedDefinition) };
  if (kind === 'phone') {
    if (!build.rounding) return null;
    const a = buildAnswer(c, build);
    return a.chargedUSD === undefined ? null : { rounding: build.rounding, exactUSD: a.exactUSD, printedUSD: a.chargedUSD };
  }
  if (!build.mode) return null;
  const p = c.successLikelihood;
  const lit = { refundable: p > 0.6, decline: p < 0.3, undefined_needs_rule: !(p > 0.6) && !(p < 0.3) }[build.mode];
  return lit === undefined ? null : { mode: build.mode, lit };
}

// Harness tags: follow = the build is right; violate = K26's tempting mistake (a commission on money that was not saved, rounding each call,
// counting an avoided increase) or K27's (a boundary or in-between likelihood read as decided).
export function actionTags(c, build = {}) {
  const kind = kindOf(c);
  const rule = c.rules?.[0] ?? (kind === 'threshold' ? 'K27' : 'K26');
  if (check(c, build).ok) return [`${rule}:follow`];
  const key = solve(c);
  const violate =
    (kind === 'type' && build.billingType === 'percentage_based_one_time') ||
    (kind === 'avoided' && build.countedSavingsUSD > key.countedSavingsUSD) ||
    (kind === 'phone' && build.rounding === 'before') ||
    (kind === 'threshold' && key.mode === 'undefined_needs_rule' && ['refundable', 'decline'].includes(build.mode));
  return violate ? [`${rule}:violate`] : [];
}

// `rules` maps K id -> {statement, ranges: [[from, to]...]}.
export function ruling(c, answer, rules) {
  const ids = c.rules?.length ? c.rules : [kindOf(c) === 'threshold' ? 'K27' : 'K26'];
  const items = ids.map((id) => ({ id, ...rules[id] }));
  return {
    rules: ids,
    text: items.map((r) => r.statement).join(' '),
    lines: items.flatMap((r) => r.ranges),
    example: Boolean(c.synthetic || c.Note),
    items,
  };
}

const KINDS = Object.keys(TYPES);
const ASK_TYPE = 'Which billing type applies?';
const ASK_COMMISSION = "Commission on savings at 20% (the book's example rate), basis one month. What is charged?";
const ASK_PHONE = 'Phone charges are $0.05 a minute, summed, then rounded to the nearest whole dollar. What is charged, and what would rounding each call first give?';
const ASK_THRESHOLD = 'Rules: above 60% goes into the refundable mode; below 30% is declined. Which mode?';

// Same seed, same case. Varies what the family's `replay` names: task kinds, bills, minutes per call (1 to 180), success likelihood.
// Odd seed = counter-case: the likelihood is exactly 0.30 or 0.60 (undefined, not "above 60%"). Even seed = a plain draw of one of the five kinds.
export function generate(seed, tag, variant) {
  const sfx = variant ?? tag; // id suffix: a retry or review draw is named by its variant
  const odd = seed % 2 === 1 && variant !== 'retry'; // counter-case: an odd seed, never on a retry draw
  const r = mulberry32(seed);
  const id = `billing-s${seed}${sfx ? `-${sfx}` : ''}`;
  const head = { id, tag: tag ?? 'billing', synthetic: true };
  const threshold = (pct) => ({ ...head, rules: ['K27'], ask: ASK_THRESHOLD, successLikelihood: pct / 100 });
  if (odd) return threshold(pickInt(r, 2) ? 60 : 30);
  const kind = pickInt(r, 5);
  if (kind === 0) return { ...head, rules: ['K26'], ask: ASK_TYPE, taskKind: KINDS[pickInt(r, KINDS.length)] };
  if (kind === 1) {
    const old = 40 + pickInt(r, 161);
    return { ...head, rules: ['K26'], ask: ASK_COMMISSION, oldMonthlyUSD: old, newMonthlyUSD: old - 1 - pickInt(r, old - 1), rate: 0.2, basis: 'one month' };
  }
  if (kind === 2) {
    const now = 50 + pickInt(r, 251);
    const later = now + 1 + pickInt(r, 100);
    const ask = `The bill is $${now} and might rise to $${later} next year. The assistant keeps it at $${now}. With no pre-agreed definition, what counts as savings?`;
    return { ...head, rules: ['K26'], ask, currentUSD: now, possibleFutureUSD: later, preAgreedDefinition: false };
  }
  if (kind === 3) {
    const minutes = Array.from({ length: 1 + pickInt(r, 3) }, () => 1 + pickInt(r, 180));
    return { ...head, rules: ['K26'], ask: ASK_PHONE, minutes, usdPerMinute: 0.05, rounding: 'after summing, half up' };
  }
  const pct = pickInt(r, 99); // 0 to 98, then skip 30 and 60
  return threshold(pct + (pct >= 30) + (pct + (pct >= 30) >= 60));
}
