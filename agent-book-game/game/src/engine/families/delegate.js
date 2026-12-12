// delegate: K47, isolate a sub-agent for work with a clear deliverable and much intermediate material; the brief and reply carry fixed fields.
// Pure, no DOM. `solve` is a line-by-line port of oracle/families/delegate.py.
// Three case shapes: 'route' (clearDeliverable + muchIntermediateMaterial -> decision), 'brief' (briefHas -> missing), 'reply' (replyHas -> missing).
// Build (what the bench sends): route {decision: 'sub_agent'|'main_agent'}; brief or reply {missing: field[]} (the slips the player added to the written brief or reply).
// An unset build (no decision, no `missing`) is wrong; `missing: []` is a real answer (send it as written).
import { authoredDraw } from '../authored.js';
import { mulberry32, pickInt } from '../rng.js';

export const BRIEF = ['goal', 'scope', 'constraints', 'returnFormat', 'ambiguityHandling'];
export const REPLY = ['conclusions', 'evidenceLocations', 'unresolvedQuestions'];
const ROUTES = ['sub_agent', 'main_agent'];

export const shape = (c) => ('briefHas' in c ? 'brief' : 'replyHas' in c ? 'reply' : 'route');

export function solve(c) {
  if ('briefHas' in c) return { missing: BRIEF.filter((f) => !c.briefHas.includes(f)) };
  if ('replyHas' in c) return { missing: REPLY.filter((f) => !c.replyHas.includes(f)) };
  return { decision: c.clearDeliverable && c.muchIntermediateMaterial ? 'sub_agent' : 'main_agent' }; // both conditions are needed
}

// The answer the build gives, in the key's shape and order; {} while nothing is placed. Unknown field names are ignored.
export function answerOf(c, build = {}) {
  const kind = shape(c);
  if (kind === 'route') return ROUTES.includes(build.decision) ? { decision: build.decision } : {};
  const list = kind === 'brief' ? BRIEF : REPLY;
  return Array.isArray(build.missing) ? { missing: list.filter((f) => build.missing.includes(f)) } : {};
}

// ok when the build equals solve(c); `fields` says per field of a brief or reply whether the player's call (added or left) is right.
export function check(c, build = {}) {
  const answer = solve(c);
  const got = answerOf(c, build);
  const key = Object.keys(answer)[0];
  const ok = JSON.stringify(got[key]) === JSON.stringify(answer[key]);
  const list = shape(c) === 'brief' ? BRIEF : shape(c) === 'reply' ? REPLY : null;
  const fields = list && Array.isArray(got.missing) ? Object.fromEntries(list.map((f) => [f, got.missing.includes(f) === answer.missing.includes(f)])) : undefined;
  return { ok, answer, ...(fields && { fields }) };
}

// What the world does with the build as it stands (the probe): magnitudes only, never the verdict.
// route: where the parcel's load lands. brief, reply: how many of the fields the apprentice (or the main agent) now holds. null when nothing is placed.
export function consequence(c, build = {}) {
  const got = answerOf(c, build);
  const kind = shape(c);
  if (kind === 'route') {
    if (!got.decision) return null;
    return got.decision === 'sub_agent'
      ? { route: 'sub_agent', mainContext: 'brief_and_reply', deliverable: c.clearDeliverable ? 'returned' : 'unclear' }
      : { route: 'main_agent', mainContext: c.muchIntermediateMaterial ? 'intermediate_material' : 'small' };
  }
  if (!got.missing) return null;
  const [list, has] = kind === 'brief' ? [BRIEF, c.briefHas] : [REPLY, c.replyHas];
  return { shape: kind, fields: list.filter((f) => has.includes(f) || got.missing.includes(f)).length, of: list.length };
}

// Harness tags for the build as sent: the right build follows K47, a wrong one (a one-line fix sent to the annex,
// a brief sent as written with a field missing) violates it. Nothing placed gives no tag.
export function actionTags(c, build = {}) {
  if (!Object.keys(answerOf(c, build)).length) return [];
  return [check(c, build).ok ? 'K47:follow' : 'K47:violate'];
}

// `rules` maps K id -> {statement, ranges: [[from, to]...]}. K47 explains every right and wrong build.
export function ruling(c, answer, rules) {
  const ids = c.rules?.length ? c.rules : ['K47'];
  const items = ids.map((id) => ({ id, ...rules[id] }));
  return {
    rules: ids,
    text: items.map((r) => r.statement).join(' '),
    lines: items.flatMap((r) => r.ranges),
    example: Boolean(c.synthetic || c.Note),
    items,
  };
}

const ASK = {
  route: 'Hand this to a sub-agent with its own context, or keep it in the main agent?',
  brief: 'What is this delegation brief missing?',
  reply: 'What is this sub-agent reply missing?',
};

// Same seed, same case. Varies the task shape and which brief and reply fields are present (the family's `replay`).
// Odd seed = counter-case: a route missing one condition for delegation, or a brief with one field missing.
// Even seed = a plain draw of any shape.
export function generate(seed, tag, variant, pool = [], previous) {
  const authored = authoredDraw(pool, previous, mulberry32(seed)); // an authored chapter plays its own cases
  if (authored) return authored;
  const sfx = variant ?? tag; // id suffix: a retry or review draw is named by its variant
  const odd = seed % 2 === 1 && variant !== 'retry'; // counter-case: an odd seed, never on a retry draw
  const r = mulberry32(seed);
  const kind = odd ? ['route', 'brief'][pickInt(r, 2)] : ['route', 'brief', 'reply'][pickInt(r, 3)];
  const c = { id: `delegate-s${seed}${sfx ? `-${sfx}` : ''}`, tag: tag ?? 'delegate', rules: ['K47'], ask: ASK[kind], synthetic: true };
  if (kind === 'route') {
    if (odd) {
      const clearDeliverable = pickInt(r, 2) === 0;
      return { ...c, clearDeliverable, muchIntermediateMaterial: !clearDeliverable };
    }
    return { ...c, clearDeliverable: r() < 0.5, muchIntermediateMaterial: r() < 0.5 };
  }
  const list = kind === 'brief' ? BRIEF : REPLY;
  const drop = odd ? pickInt(r, list.length) : -1; // counter-case: one field left out
  const has = odd ? list.filter((_, i) => i !== drop) : list.filter(() => r() < 0.5);
  return { ...c, [kind === 'brief' ? 'briefHas' : 'replyHas']: has };
}
