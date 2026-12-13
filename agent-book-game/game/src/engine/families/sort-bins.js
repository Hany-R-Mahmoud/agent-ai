import { mulberry32 } from '../rng.js';

import { rules as firstChapter } from './sort-bins-ch1.js';
import { rules as thirdChapter } from './sort-bins-ch3.js';
import { rules as fourthChapter } from './sort-bins-ch4.js';
import { rules as fifthChapter } from './sort-bins-ch5.js';
import { rules as sixthChapter } from './sort-bins-ch6.js';
import { rules as seventhChapter } from './sort-bins-ch7.js';
import { rules as eighthChapter } from './sort-bins-ch8.js';
import { rules as ninthChapter } from './sort-bins-ch9.js';
import { rules as tenthChapter } from './sort-bins-ch10.js';

const rules = { ...firstChapter, ...thirdChapter, ...fourthChapter, ...fifthChapter, ...sixthChapter, ...seventhChapter, ...eighthChapter, ...ninthChapter, ...tenthChapter };

export function solve(c) {
  const decide = Object.hasOwn(rules, c.rules.join(',')) && rules[c.rules.join(',')];
  if (!decide) throw new Error(`Unknown sort-bins rules: ${c.rules.join(', ')}`);
  const bins = new Set(c.bins.map(({ id }) => id));
  if (bins.size !== c.bins.length) throw new Error('Bin IDs must be unique');

  const assignments = new Map();
  for (const { id, facts } of c.cards) {
    if (assignments.has(id)) throw new Error('Card IDs must be unique');
    const bin = decide(facts);
    if (!bins.has(bin)) throw new Error(`${c.id} ${id}: facts do not place card in a declared bin`);
    assignments.set(id, bin);
  }
  return { assignments: Object.fromEntries(assignments) };
}

export function check(c, build = {}) {
  const answer = solve(c);
  const left = c.cards.filter(({ id }) => build.assignments?.[id] !== answer.assignments[id]).map(({ id }) => id);
  return { ok: left.length === 0, answer, left };
}

export function consequence() {
  return null;
}

export function ruling(c, result, chapterRules) {
  const items = c.rules.map((id) => ({ id, ...chapterRules[id] }));
  return {
    rules: c.rules,
    text: items.map(({ statement }) => statement).join(' '),
    lines: items.flatMap(({ ranges }) => ranges),
    items,
    corrections: c.cards.filter(({ id }) => result.left.includes(id)).map(({ id, text }) => ({
      card: text,
      bin: c.bins.find((bin) => bin.id === result.answer.assignments[id]).label,
      statement: items[0].statement,
      misconception: items[0].misconception,
    })),
  };
}

// The game supplies this step's authored cases for retry and review draws.
export function generate(seed, tag, variant, pool, previous) {
  const choices = pool.filter(({ id }) => id !== previous?.id);
  const candidates = choices.length ? choices : pool;
  const random = mulberry32(seed);
  const c = candidates[Math.floor(random() * candidates.length)];
  const cards = [...c.cards];
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }
  return { ...c, cards };
}
