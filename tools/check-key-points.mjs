// Checks content/ch2-key-points.json against data/sections.json, data/coverage-map.json and data/knowledge-rules.json.
// One line per problem, then a total. Exit code 1 on any problem. Checks only the unit and rule ids present, so it also works with all 41 units.
// `answers` (Q1-Q9, lines in data/book/reference-answers-ch2.md): all nine must be present.
// Command line: node tools/check-key-points.mjs. tools/build-data.mjs imports checkKeyPoints() instead.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { chapterInputs, readJson } from './chapter-inputs.mjs';

const here = fileURLToPath(import.meta.url);

// "L52, L191-195" -> [[52, 52], [191, 195]]
const parseSection = (section) =>
  String(section)
    .split(/[,;]/) // "L1015-1020; reference answer 6": the line ranges only
    .map((p) => p.trim().match(/^L(\d+)(?:-(\d+))?$/))
    .filter(Boolean)
    .map((m) => [Number(m[1]), Number(m[2] ?? m[1])]);

const sameLines = (a, b) => Array.isArray(a) && Array.isArray(b) && a.length === 2 && a[0] === b[0] && a[1] === b[1];

// Returns { kp, problems }: the parsed content file and one "where: message" line per problem.
export function checkKeyPoints({ keyPointsFile, dataRoot, bookFile, answersFile, checks } = chapterInputs('ch2')[0]) {
  const load = (rel) => readJson(join(dataRoot, rel));
  const kp = readJson(keyPointsFile);
  const sections = load('sections.json');
  const coverage = load('coverage-map.json');
  const rules = load('knowledge-rules.json');
  const sourceLines = readFileSync(bookFile, 'utf8').trimEnd().split('\n').length;
  const { minPoints = 1, maxPoints = Infinity, maxWords = Infinity } = checks;

  const unitIds = new Set(sections.units.map((u) => u.id));
  const readSteps = new Map(); // unit id -> coverage-map read step
  for (const s of coverage.steps) if (s.type === 'read') readSteps.set(s.unit, s);
  // I-1: a unit with no read step (thought-questions) opens its first question step (S075); lines from sections.json
  for (const s of coverage.steps) if (s.type === 'question' && !readSteps.has(s.unit)) readSteps.set(s.unit, { step: s.step, lines: sections.units.find((u) => u.id === s.unit)?.lines });
  const ruleById = new Map(rules.rules.map((r) => [r.id, r]));

  const problems = [];
  const report = (where, msg) => problems.push(`${where.startsWith('answer ') ? answersFile : bookFile}: ${where}: ${msg}`);

  // ranges: allowed [from, to] pairs; the bullet must fit inside one of them.
  function checkPoints(where, points, ranges, limit = sourceLines) {
    if (!Array.isArray(points) || points.length < minPoints || points.length > maxPoints) {
      report(where, `${Array.isArray(points) ? points.length : 0} points, need ${minPoints} to ${maxPoints}`);
    }
    if (!Array.isArray(points)) return;
    points.forEach((p, i) => {
      const at = `${where} point ${i + 1}`;
      const text = typeof p?.text === 'string' ? p.text.trim() : '';
      if (!text) report(at, 'empty text');
      else {
        const words = text.split(/\s+/).length;
        if (words > maxWords) report(at, `${words} words, max ${maxWords}`);
      }
      const [from, to] = Array.isArray(p?.lines) ? p.lines : [];
      if (!Number.isInteger(from) || !Number.isInteger(to)) return report(at, 'lines must be [from, to] integers');
      if (from > to) return report(at, `lines from ${from} is after to ${to}`);
      if (from < 1 || to > limit) return report(at, `lines ${from}-${to} outside the ${limit}-line file`);
      if (!ranges.some(([a, b]) => from >= a && to <= b)) {
        report(at, `lines ${from}-${to} outside ${ranges.map(([a, b]) => `${a}-${b}`).join(', ')}`);
      }
    });
  }

  for (const u of kp.units ?? []) {
    const where = `unit ${u.id}`;
    if (!unitIds.has(u.id)) {
      report(where, 'unknown unit id (not in data/sections.json)');
      continue;
    }
    const row = readSteps.get(u.id);
    if (!row) {
      report(where, 'no read step in data/coverage-map.json');
      continue;
    }
    if (u.step !== row.step) report(where, `step ${u.step} differs from coverage-map ${row.step}`);
    if (!sameLines(u.lines, row.lines)) {
      report(where, `lines ${JSON.stringify(u.lines)} differ from coverage-map ${JSON.stringify(row.lines)}`);
    }
    checkPoints(where, u.points, [row.lines]);
  }

  for (const r of kp.rules ?? []) {
    const where = `rule ${r.id}`;
    const rule = ruleById.get(r.id);
    if (!rule) {
      report(where, 'unknown rule id (not in data/knowledge-rules.json)');
      continue;
    }
    if (r.section !== rule.section) report(where, `section "${r.section}" differs from knowledge-rules "${rule.section}"`);
    checkPoints(where, r.points, parseSection(rule.section));
  }

  // O-1 for the book's answers: every question in data/thought-questions.json needs an entry. An answer's range is derived from
  // data/book/reference-answers-ch2.md: its "> " lines under the "**n. (" heading.
  const answerText = readFileSync(answersFile, 'utf8').replace(/\n$/, '');
  const fileLines = answerText.split('\n');
  const questionIds = load('thought-questions.json').questions.map((q) => q.id);
  const answerRange = new Map(); // "Q1" -> [first, last]
  let current = null;
  fileLines.forEach((line, i) => {
    const head = line.match(/^\*\*(\d+)\. /);
    if (head) current = questionIds[Number(head[1]) - 1];
    else if (current && line.startsWith('>')) answerRange.set(current, [answerRange.get(current)?.[0] ?? i + 1, i + 1]);
  });
  const answers = kp.answers ?? {};
  for (const id of questionIds) if (!answers[id]) report(`answer ${id}`, 'missing from answers');
  for (const [id, a] of Object.entries(answers)) {
    const where = `answer ${id}`;
    const range = answerRange.get(id);
    if (!questionIds.includes(id) || !range) {
      report(where, 'unknown question id in thought-questions.json or reference answers');
      continue;
    }
    if (!sameLines(a.lines, range)) report(where, `lines ${JSON.stringify(a.lines)} differ from the answer's lines ${JSON.stringify(range)}`);
    if (!Array.isArray(a.lines) || !a.lines.every((n) => Number.isInteger(n) && n >= 1 && n <= fileLines.length)) report(where, `lines outside the ${fileLines.length}-line file`);
    checkPoints(where, a.points, [range], fileLines.length);
  }

  return { kp, problems };
}

if (process.argv[1] === here) {
  for (const inputs of chapterInputs(process.argv[2])) {
    const { problems } = checkKeyPoints(inputs);
    for (const p of problems) console.log(p);
    console.log(`${inputs.entry.id}: ${problems.length} problems`);
    if (problems.length) process.exitCode = 1;
  }
}
