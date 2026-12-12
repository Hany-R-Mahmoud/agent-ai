import { authoredDraw } from '../authored.js';
import { mulberry32 } from '../rng.js';

export function solve({ k, items }) {
  if (!Number.isSafeInteger(k) || k < 0 || items.length < 4 || items.length > 6) {
    throw new Error('Expected nonnegative integer k and four to six items');
  }
  const ids = new Set();
  const ranksByList = [new Set(), new Set()];
  const scores = items.map(({ id, ranks }) => {
    if (ids.has(id) || ranks.length !== 2 || ranks.every((rank) => rank === null)) {
      throw new Error('Each item needs a unique ID and at least one rank');
    }
    ids.add(id);
    let numerator = 0n;
    let denominator = 1n;
    ranks.forEach((rank, list) => {
      if (rank === null) return;
      if (!Number.isSafeInteger(rank) || rank < 1 || ranksByList[list].has(rank)) {
        throw new Error('Each list needs unique positive integer ranks');
      }
      ranksByList[list].add(rank);
      const divisor = BigInt(k) + BigInt(rank);
      numerator = numerator * divisor + denominator;
      denominator *= divisor;
    });
    return { id, numerator, denominator };
  });
  scores.sort((a, b) => {
    const diff = b.numerator * a.denominator - a.numerator * b.denominator;
    if (diff !== 0n) return diff > 0n ? 1 : -1;
    return a.id < b.id ? -1 : Number(a.id > b.id);
  });
  return { order: scores.map(({ id }) => id) };
}

export function check(c, { order = [] } = {}) {
  const answer = solve(c);
  const firstMismatch = answer.order.findIndex((id, index) => order[index] !== id);
  const ok = firstMismatch === -1 && order.length === answer.order.length;
  return { ok, answer, firstMismatch };
}

export const consequence = () => null;

export function ruling(c, result, chapterRules) {
  const items = c.rules.map((id) => ({ id, ...chapterRules[id] }));
  return {
    rules: c.rules,
    text: items.map(({ statement }) => statement).join(' '),
    lines: items.flatMap(({ ranges }) => ranges),
    items,
    firstMismatch: result.firstMismatch,
    order: result.answer.order,
  };
}

export function generate(seed, tag, variant, pool, previous) {
  return authoredDraw(pool, previous, mulberry32(seed));
}
