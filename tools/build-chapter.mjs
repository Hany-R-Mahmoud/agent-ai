// Chapter part of the build (Spec 2a): steps, rules, rooms, first-pass and cases for game/data/ch2/.
// Called by build-data.mjs. Prints every problem and exits 1 before writing any file.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const pretty = (x) => `${JSON.stringify(x, null, 1)}\n`;

// "L195, L357-367, L372" -> [[195,195],[357,367],[372,372]]; sections with no L numbers give none (K36).
const lineRanges = (section) => [...section.matchAll(/L(\d+)(?:-(\d+))?/g)].map((m) => [Number(m[1]), Number(m[2] ?? m[1])]);

export function buildChapter(bf, outDir) {
  const problems = [];
  const bad = (msg) => problems.push(msg);

  const cov = readJson(join(bf, 'data/coverage-map.json'));
  const sections = readJson(join(bf, 'data/sections.json')).units;
  const knowledge = readJson(join(bf, 'data/knowledge-rules.json')).rules;
  const rooms = readJson(join(bf, 'content/rooms.json'));
  const firstPass = readJson(join(bf, 'content/first-pass.json'));
  const artDir = join(bf, 'agent-book-game/game/art');

  const heading = Object.fromEntries(sections.map((u) => [u.id, u.heading]));
  const families = {};
  for (const f of readdirSync(join(bf, 'data/cases'))) {
    const j = readJson(join(bf, 'data/cases', f));
    if (Array.isArray(j.cases)) families[f.replace(/\.json$/, '')] = j;
  }

  // 83 steps, 73 required, every unit known.
  const steps = cov.steps;
  if (steps.length !== 83) bad(`steps: ${steps.length}, want 83`);
  const required = steps.filter((s) => s.required).length;
  if (required !== 73) bad(`required steps: ${required}, want 73`);
  for (const s of steps) if (!heading[s.unit]) bad(`${s.step}: unit "${s.unit}" is not in sections.json`);

  // Rooms: each step in exactly one room (ranges by step id, in hall order).
  const index = Object.fromEntries(steps.map((s, i) => [s.step, i]));
  const roomOf = {};
  for (const r of rooms) {
    if (r.nameKey !== `room.${r.id}`) bad(`room ${r.id}: nameKey must be room.${r.id}`);
    if (!existsSync(join(artDir, r.art))) bad(`room ${r.id}: art ${r.art} not in game/art`);
    const [a, b] = r.steps.map((id) => index[id]);
    if (a === undefined || b === undefined || a > b) {
      bad(`room ${r.id}: bad step range ${r.steps.join('-')}`);
      continue;
    }
    for (let i = a; i <= b; i++) (roomOf[steps[i].step] ??= []).push(r.id);
  }
  for (const s of steps) if ((roomOf[s.step] ?? []).length !== 1) bad(`${s.step}: in rooms [${(roomOf[s.step] ?? []).join(', ')}], want exactly one`);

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
  if (challenges.length !== 23) bad(`challenge steps: ${challenges.length}, want 23`);

  console.log(`${problems.length} chapter problems`);
  for (const p of problems) console.log(p);
  if (problems.length) process.exit(1);

  const out = {
    'steps.json': pretty(steps.map((s) => ({ ...s, heading: heading[s.unit], room: roomOf[s.step][0], ...(s.type === 'challenge' && { firstPass: firstPass[s.step] }) }))),
    'rules.json': pretty(Object.fromEntries(knowledge.map(({ id, statement, section }) => [id, { id, statement, section, ...(lineRanges(section).length && { lines: lineRanges(section) }) }]))),
    'rooms.json': pretty(rooms),
    'first-pass.json': pretty(firstPass),
    // lab cards (title, link at the pinned commit); the game reads it for the lab stub
    'labs.json': pretty(readJson(join(bf, 'data/labs.json'))),
    ...Object.fromEntries(Object.entries(families).map(([f, j]) => [`cases/${f}.json`, `${JSON.stringify({ family: j.family, replay: j.replay, cases: j.cases })}\n`])),
    // The pet-shop cases name this file as `cagesFile`; shipped unchanged beside them.
    'cases/petshop-cages.json': `${JSON.stringify(readJson(join(bf, 'data/cases/petshop-cages.json')))}\n`,
  };
  mkdirSync(join(outDir, 'cases'), { recursive: true });
  for (const [name, text] of Object.entries(out)) writeFileSync(join(outDir, name), text);
  console.log(`wrote ${Object.keys(out).length} chapter files: ${steps.length} steps (${required} required), ${rooms.length} rooms, ${Object.keys(families).length} families, ${challenges.length} first-pass lists`);
}
