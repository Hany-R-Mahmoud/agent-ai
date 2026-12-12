// Chapter part of the build (Spec 2a): steps, rules, rooms, first-pass and cases.
// Called by build-data.mjs. Returns validated output without writing any file.
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chapterInputs, readJson } from './chapter-inputs.mjs';

const pretty = (x) => `${JSON.stringify(x, null, 1)}\n`;

// "L195, L357-367, L372" -> [[195,195],[357,367],[372,372]]; sections with no L numbers give none (K36).
const lineRanges = (section) => [...section.matchAll(/L(\d+)(?:-(\d+))?/g)].map((m) => [Number(m[1]), Number(m[2] ?? m[1])]);

export function buildChapter({ entry, dataRoot, contentRoot, gameDir, checks } = chapterInputs('ch2')[0]) {
  const problems = [];
  const bad = (msg) => problems.push(msg);

  const cov = readJson(join(dataRoot, 'coverage-map.json'));
  const sections = readJson(join(dataRoot, 'sections.json')).units;
  const knowledge = readJson(join(dataRoot, 'knowledge-rules.json')).rules;
  const rooms = readJson(join(contentRoot, 'rooms.json'));
  const firstPass = readJson(join(contentRoot, 'first-pass.json'));
  const labs = readJson(join(dataRoot, 'labs.json'));
  const questions = readJson(join(dataRoot, 'thought-questions.json')).questions;
  const artDir = join(gameDir, 'art');

  const heading = Object.fromEntries(sections.map((u) => [u.id, u.heading]));
  const families = {};
  for (const f of readdirSync(join(dataRoot, 'cases')).filter((name) => name.endsWith('.json'))) {
    const j = readJson(join(dataRoot, 'cases', f));
    if (Array.isArray(j.cases)) {
      const family = f.slice(0, -5);
      if (j.family !== family) bad(`${f}: expected family ${family}`);
      if (new Set(j.cases.map((c) => c.id)).size !== j.cases.length) bad(`${f}: duplicate case id`);
      families[family] = j;
    }
  }

  // 83 steps, 73 required, every unit known.
  const steps = cov.steps;
  if (steps.length !== checks.steps) bad(`steps: ${steps.length}, want ${checks.steps}`);
  const requiredSteps = steps.filter((s) => s.required).map((s) => s.step);
  if (!requiredSteps.length || requiredSteps.length !== checks.required) bad(`required steps: ${requiredSteps.length}, want ${checks.required}`);
  if (new Set(steps.map((s) => s.step)).size !== steps.length) bad('steps: duplicate step id');
  const idPattern = entry.id === 'ch2' ? /^S\d{3}$/ : new RegExp(`^C${entry.number}-S\\d{3}$`);
  const ruleIds = new Set(knowledge.map((r) => r.id));
  for (const s of steps) {
    if (!idPattern.test(s.step)) bad(`invalid step id: ${s.step}`);
    if (!Object.hasOwn(heading, s.unit)) bad(`${s.step}: unit "${s.unit}" is not in sections.json`);
    for (const id of s.rules ?? []) if (!ruleIds.has(id)) bad(`${s.step}: unknown rule ${id}`);
  }
  const labSteps = steps.filter((s) => s.type === 'lab');
  if (labs.labs.length !== checks.labs || labSteps.length !== checks.labs) bad(`expected ${checks.labs} lab cards and steps`);
  if (new Set(labSteps.map((s) => s.lab)).size !== labSteps.length) bad('lab steps: duplicate lab id');
  let lastLabLine = 0;
  for (const step of labSteps) {
    const lab = labs.labs.find((lab) => lab.id === step.lab && lab.unit === step.unit);
    if (!lab || step.required) bad(`${step.step}: invalid optional lab ${step.lab}`);
    if (lab?.bookLine !== undefined) {
      const unit = sections.find((s) => s.id === step.unit);
      if (!unit || lab.bookLine !== step.lines[0] || lab.bookLine < unit.lines[0] ||
          lab.bookLine > unit.lines[1] || lab.bookLine < lastLabLine) bad(`${step.step}: invalid lab source line ${lab.bookLine}`);
      lastLabLine = lab.bookLine;
    }
  }
  const questionSteps = steps.filter((s) => s.type === 'question');
  if (questionSteps.length !== questions.length || questionSteps.some((s, i) => s.question !== questions[i].id)) bad('question steps do not match authored question order');

  // Rooms: each step in exactly one room (ranges by step id, in hall order).
  const index = Object.fromEntries(steps.map((s, i) => [s.step, i]));
  const roomOf = {};
  if (new Set(rooms.map((r) => r.id)).size !== rooms.length) bad('rooms: duplicate room id');
  let nextRoomStart = 0;
  for (const r of rooms) {
    if (r.nameKey !== `room.${r.id}`) bad(`room ${r.id}: nameKey must be room.${r.id}`);
    if (!r.placeholder && !existsSync(join(artDir, r.art))) bad(`room ${r.id}: art ${r.art} not in game/art`);
    const [a, b] = r.steps.map((id) => index[id]);
    if (a === undefined || b === undefined || a > b) {
      bad(`room ${r.id}: bad step range ${r.steps.join('-')}`);
      continue;
    }
    if (a !== nextRoomStart) bad(`room ${r.id}: out of step order`);
    nextRoomStart = b + 1;
    for (let i = a; i <= b; i++) (roomOf[steps[i].step] ??= []).push(r.id);
  }
  for (const s of steps) if ((roomOf[s.step] ?? []).length !== 1) bad(`${s.step}: in rooms [${(roomOf[s.step] ?? []).join(', ')}], want exactly one`);
  for (const s of steps) if (s.room && s.room !== roomOf[s.step]?.[0]) bad(`${s.step}: authored room ${s.room} differs from the room range`);

  // First pass: one list per challenge step, known case ids of the step's family and tag.
  const challenges = steps.filter((s) => s.type === 'challenge');
  for (const s of challenges) {
    const list = firstPass[s.step];
    const fam = families[s.family];
    if (!Array.isArray(list) || list.length < 1 || list.length > 3) bad(`${s.step}: first-pass needs 1 to 3 case ids`);
    if (!fam) bad(`${s.step}: no case file for family ${s.family}`);
    if (!Array.isArray(list) || !fam) continue;
    if (new Set(list).size !== list.length) bad(`${s.step}: first-pass repeats a case id`);
    for (const id of list) {
      const c = fam.cases.find((x) => x.id === id);
      if (!c) bad(`${s.step}: first-pass id ${id} is not in cases/${s.family}.json`);
      else if (c.tag !== (s.tag ?? s.family)) bad(`${s.step}: ${id} has tag ${c.tag}, step wants ${s.tag ?? s.family}`);
    }
  }
  for (const id of Object.keys(firstPass)) if (!challenges.some((s) => s.step === id)) bad(`first-pass: ${id} is not a challenge step`);
  if (challenges.length !== checks.challenges) bad(`challenge steps: ${challenges.length}, want ${checks.challenges}`);

  if (problems.length) return { problems };

  const out = {
    'steps.json': pretty(steps.map((s) => ({ ...s, heading: heading[s.unit], room: roomOf[s.step][0], ...(s.type === 'challenge' && { firstPass: firstPass[s.step] }) }))),
    'rules.json': pretty(Object.fromEntries(knowledge.map(({ id, statement, section, misconception }) => [id, {
      id, statement, section, ...(lineRanges(section).length && { lines: lineRanges(section) }),
      ...(entry.id !== 'ch2' && misconception && { misconception }), // Chapter 2 output stays byte-identical
    }]))),
    'rooms.json': pretty(rooms),
    'first-pass.json': pretty(firstPass),
    // lab cards (title, link at the pinned commit); the game reads it for the lab stub
    'labs.json': pretty(labs),
    ...Object.fromEntries(Object.entries(families).map(([f, j]) => [`cases/${f}.json`, `${JSON.stringify({ family: j.family, replay: j.replay, cases: j.cases })}\n`])),
    // The pet-shop cases name this file as `cagesFile`; shipped unchanged beside them.
  };
  const shared = new Set(Object.values(families).flatMap((f) => f.cases.map((c) => c.cagesFile).filter(Boolean)));
  for (const path of shared) {
    const file = path.replace(/^cases\//, '');
    if (!/^[\w-]+\.json$/.test(file) || !existsSync(join(dataRoot, 'cases', file))) {
      bad(`invalid or missing shared case asset: ${file}`);
      continue;
    }
    out[`cases/${file}`] = `${JSON.stringify(readJson(join(dataRoot, 'cases', file)))}\n`;
  }
  out['summary.json'] = pretty({ requiredSteps });
  const counts = `${steps.length} steps (${requiredSteps.length} required), ${rooms.length} rooms, ${Object.keys(families).length} families, ${challenges.length} first-pass lists`;
  return { out, problems, counts };
}
