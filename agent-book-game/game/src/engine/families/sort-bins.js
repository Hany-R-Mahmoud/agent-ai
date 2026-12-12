import { mulberry32 } from '../rng.js';

const rules = {
  'C1-K02': (f) => {
    if (f.chooses_next_call && f.uses_current_input) return 'model';
    if (f.can_be_invoked && f.exposes_operation) return 'tools';
    if (f.included_in_request && f.available_to_decider) return 'context';
    if (f.holds_live_state && f.outside_request) return 'environment';
  },
  'C1-K03': (f) => {
    if (f.received_by_system && f.read_allowed) return 'observation';
    if (f.issued_by_system && f.operation_allowed) return 'action';
  },
  'C1-K12': (f) => {
    if (f.route_predefined && !f.can_choose_new_route) return 'workflow';
    if (f.uses_feedback && f.can_choose_new_route && !f.route_predefined) return 'agent';
  },
  'C1-K18': (f) => {
    if (f.decision_pending && f.depends_on_decision) return 'wait';
    if (f.already_authorized && f.within_preset_rules && !f.depends_on_decision) return 'continue';
  },
  'C1-K14': (f) => {
    if (f.failure_detected && f.changes_next_step) return 'correction';
    if (f.after_execution && f.compares_actual_state) return 'verification';
    if (f.before_execution && f.enforces_policy) return 'constraints';
    if (f.exposes_operation && f.adapts_arguments) return 'tools';
    if (f.before_request && f.includes_relevant_material) return 'context';
  },
};

export function solve(c) {
  const decide = c.rules.length === 1 && Object.hasOwn(rules, c.rules[0]) && rules[c.rules[0]];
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
