// skills: K31/K32 (routing by description conditions, progressive disclosure) and K33 (the four questions a Skill answers).
// Pure, no DOM. `solve` is a line-by-line port of oracle/families/skills.py.
// Two case shapes: routing (tag skill-routing: catalog, taskIntent, userTypedSlashCommand -> skill, bodyArrives, nextReference)
// and draft (tag skill-draft: present -> missing).
// Build: routing {skill: name|null, bodyArrives, nextReference: name|null}, a field left undefined is not placed (null is a real answer);
// draft {missing: part[]} (the strips the player added to the written draft; [] = leave it as drafted).
import { authoredDraw } from '../authored.js';
import { mulberry32, pickInt } from '../rng.js';

export const DRAFT_PARTS = ['name', 'description', 'appliesTo', 'order', 'confirmWhen', 'doneWhen'];
// Layer 3 reference per (skill, task) in the book's PPTX example (L792, L810); none for the other catalog skills (I-8).
const REFERENCE = new Map([
  ['pptx/create_deck', 'html2pptx.md'],
  ['pptx/edit_deck', 'XML reference'],
]);
const ROUTE_KEYS = ['skill', 'bodyArrives', 'nextReference'];
// The three test errands of the draft bench: each runs through its parts in order and stalls at the first one the card lacks.
const ERRANDS = [
  { id: 'pick', needs: ['name', 'description', 'appliesTo'] },
  { id: 'follow', needs: ['order', 'confirmWhen'] },
  { id: 'finish', needs: ['doneWhen'] },
];

export const shape = (c) => ('present' in c ? 'draft' : 'routing');
const matches = (s, intent) => s.use.includes(intent) && !s.skip.includes(intent); // a skip match beats a use match

export function solve(c) {
  if ('present' in c) return { missing: DRAFT_PARTS.filter((p) => !c.present.includes(p)) };
  const pick = c.catalog.find((s) => matches(s, c.taskIntent));
  if (!pick) return { skill: null, bodyArrives: 'none', nextReference: null };
  const arrives = c.userTypedSlashCommand ? 'client_expands_body_directly' : 'model_loads_body_via_skill_or_read_tool';
  return { skill: pick.name, bodyArrives: arrives, nextReference: REFERENCE.get(`${pick.name}/${c.taskIntent}`) ?? null };
}

// The answer the build gives, in the key's shape; a routing field not placed stays undefined, a draft with no `missing` gives {}.
export function answerOf(c, build = {}) {
  if (shape(c) === 'routing') return Object.fromEntries(ROUTE_KEYS.map((k) => [k, build[k]]));
  return Array.isArray(build.missing) ? { missing: DRAFT_PARTS.filter((p) => build.missing.includes(p)) } : {};
}

// ok when the build equals solve(c). `fields`: routing, each of the three right or wrong (an unplaced one is wrong);
// draft, per part whether the player's call (added or left) is right, when a draft was sent.
export function check(c, build = {}) {
  const answer = solve(c);
  const got = answerOf(c, build);
  if (shape(c) === 'routing') {
    const fields = Object.fromEntries(ROUTE_KEYS.map((k) => [k, got[k] === answer[k]]));
    return { ok: ROUTE_KEYS.every((k) => fields[k]), answer, fields };
  }
  const ok = JSON.stringify(got.missing) === JSON.stringify(answer.missing);
  const fields = got.missing && Object.fromEntries(DRAFT_PARTS.map((p) => [p, got.missing.includes(p) === answer.missing.includes(p)]));
  return { ok, answer, ...(fields && { fields }) };
}

// What the world does with the build as it stands (the probe), observable only, never the verdict.
// routing: {spine, bodyLoads} for the spine the errand was dragged to (null when nothing is placed or the name is no spine).
// draft: {errands: [{id, moved, of}]}, how far each test errand gets on the card as written plus the added strips.
export function consequence(c, build = {}) {
  if (shape(c) === 'routing') {
    if (build.skill === undefined) return null;
    const spine = c.catalog.find((s) => s.name === build.skill);
    if (build.skill !== null && !spine) return null;
    return { spine: build.skill, bodyLoads: Boolean(spine && matches(spine, c.taskIntent)) };
  }
  const card = new Set([...c.present, ...(Array.isArray(build.missing) ? build.missing : [])]);
  return {
    errands: ERRANDS.map(({ id, needs }) => {
      const stall = needs.findIndex((p) => !card.has(p));
      return { id, moved: stall < 0 ? needs.length : stall, of: needs.length };
    }),
  };
}

// Harness tags for the build as sent. Routing: K32 on the spine and the way the body arrives, K31 on the reference thread (a placed field only).
// Draft: K33 follow when the draft is made right, violate when it is left or sent wrong. Nothing placed gives no tag.
export function actionTags(c, build = {}) {
  const key = solve(c);
  const tags = [];
  if (shape(c) === 'draft') {
    if (Array.isArray(build.missing)) tags.push(check(c, build).ok ? 'K33:follow' : 'K33:violate');
    return tags;
  }
  const placed = ['skill', 'bodyArrives'].filter((k) => build[k] !== undefined);
  if (placed.length) tags.push(placed.every((k) => build[k] === key[k]) ? 'K32:follow' : 'K32:violate');
  if (build.nextReference !== undefined) tags.push(build.nextReference === key.nextReference ? 'K31:follow' : 'K31:violate');
  return tags;
}

// `rules` maps K id -> {statement, ranges: [[from, to]...]}.
export function ruling(c, answer, rules) {
  const ids = c.rules?.length ? c.rules : shape(c) === 'draft' ? ['K33'] : ['K31', 'K32'];
  const items = ids.map((id) => ({ id, ...rules[id] }));
  return {
    rules: ids,
    text: items.map((r) => r.statement).join(' '),
    lines: items.flatMap((r) => r.ranges),
    example: Boolean(c.synthetic || c.Note),
    items,
  };
}

// The book's skill set (I-8): generators keep it and vary which skills are in the catalog, the intent and the typed command.
const BOOK = [
  { name: 'pptx', use: ['create_deck', 'edit_deck'], skip: ['pdf_report'] },
  { name: 'api-integration-tests', use: ['write_endpoint_tests'], skip: ['discuss_api_design'] },
  { name: 'price-compare', use: ['compare_delivered_prices'], skip: ['browse_styles'] },
  { name: 'my-writing-style', use: ['write_article'], skip: ['translate_text'] },
];
const INTENTS = BOOK.flatMap((s) => [...s.use, ...s.skip]);
const SKIPS = BOOK.flatMap((s) => s.skip);
const ASK = {
  skillRouting: 'Which Skill loads, how does its body arrive, and which reference does it read next?',
  skillDraft: 'What is this Skill draft missing before it is usable?',
};

// Same seed, same case; `tag` picks the shape ('skill-routing' by default, or 'skill-draft').
// Odd seed = counter-case: routing, a typed command that loads the body directly or a task no spine matches; draft, one that needs no extra clause.
// Even seed = a plain draw.
export function generate(seed, tag, variant, pool = [], previous) {
  const authored = authoredDraw(pool, previous, mulberry32(seed)); // an authored chapter plays its own cases
  if (authored) return authored;
  const sfx = variant ?? tag; // id suffix: a retry or review draw is named by its variant
  const odd = seed % 2 === 1 && variant !== 'retry'; // counter-case: an odd seed, never on a retry draw
  const r = mulberry32(seed);
  const t = tag ?? 'skill-routing';
  const base = { id: `skills-s${seed}${sfx ? `-${sfx}` : ''}`, tag: t, synthetic: true };
  if (t === 'skill-draft') {
    const present = odd ? [...DRAFT_PARTS] : DRAFT_PARTS.filter(() => r() < 0.7);
    return { ...base, rules: ['K33'], ask: ASK.skillDraft, present };
  }
  const catalog = BOOK.filter((_, i) => i === 0 || r() < 0.75).map((s) => ({ name: s.name, use: [...s.use], skip: [...s.skip] }));
  let taskIntent;
  let typed;
  if (odd && pickInt(r, 2) === 0) {
    const uses = catalog.flatMap((s) => s.use);
    [taskIntent, typed] = [uses[pickInt(r, uses.length)], true];
  } else if (odd) {
    [taskIntent, typed] = [SKIPS[pickInt(r, SKIPS.length)], false];
  } else {
    [taskIntent, typed] = [INTENTS[pickInt(r, INTENTS.length)], r() < 0.25];
  }
  return { ...base, rules: ['K31', 'K32'], ask: ASK.skillRouting, catalog, taskIntent, userTypedSlashCommand: typed };
}
