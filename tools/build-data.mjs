// Builds the game's chapter data. Only this script writes agent-book-game/game/data/ch2/ (PLAN R40).
// Part 1: key points. Part 2 (Spec 1): the book (units, footnotes, index) from tools/build-book.mjs.
// Usage: node tools/build-data.mjs   (exit 1 and no output files if the key-points check or the book build finds a problem)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { checkKeyPoints } from './check-key-points.mjs';
import { buildBook, buildQuestions } from './build-book.mjs';
import { buildChapter } from './build-chapter.mjs';

const bf = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(bf, 'agent-book-game', 'game', 'data', 'ch2');

const { kp, problems } = checkKeyPoints();
const book = buildBook();
problems.push(...book.problems);
const qs = buildQuestions();
problems.push(...qs.problems);
// Lab part (Spec 6b): content/lab-stars.json {"2-1": {stars, line}} must match the book's "Experiment 2-1 ★" line for every lab in data/labs.json.
const labStars = JSON.parse(readFileSync(join(bf, 'content/lab-stars.json'), 'utf8'));
const bookText = readFileSync(join(bf, 'data/book/chapter2.md'), 'utf8').split('\n');
for (const { id } of JSON.parse(readFileSync(join(bf, 'data/labs.json'), 'utf8')).labs) {
  const e = labStars[id];
  const m = e && new RegExp(`^> \\*\\*Experiment ${id} (★+):`).exec(bookText[e.line - 1] ?? '');
  if (!m) problems.push(`lab-stars: ${id} has no entry or line ${e?.line} is not its "Experiment ${id}" line`);
  else if (m[1].length !== e.stars) problems.push(`lab-stars: ${id} says ${e.stars} stars, the book line ${e.line} has ${m[1].length}`);
}
for (const p of problems) console.log(p);
console.log(`${problems.length} problems`);
if (problems.length) process.exit(1);

buildChapter(bf, outDir); // chapter part (Spec 2a): steps, rules, rooms, first-pass, cases; exits 1 on a problem before writing

const points = (list) => list.map(({ text, lines }) => ({ text, lines }));
const out = {
  v: 1,
  units: Object.fromEntries(kp.units.map((u) => [u.id, { lines: u.lines, points: points(u.points) }])),
  rules: Object.fromEntries(kp.rules.map((r) => [r.id, { points: points(r.points) }])),
  answers: Object.fromEntries(Object.entries(kp.answers).map(([id, a]) => [id, { lines: a.lines, points: points(a.points) }])), // read as keyPoints.answers?.[questionId]?.points (src/ui/question.js)
};

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'lab-stars.json'), `${JSON.stringify(labStars, null, 1)}\n`); // read by src/ui/lab-card.js (loadLabStars)
const file =join(outDir, 'key-points.json');
writeFileSync(file, `${JSON.stringify(out, null, 1)}\n`);
console.log(`wrote ${file.replace(`${bf}/`, '')}: ${kp.units.length} units, ${kp.rules.length} rules, ${Object.keys(kp.answers).length} answers`);

const bookDir = join(outDir, 'book');
mkdirSync(join(bookDir, 'units'), { recursive: true });
const put = (path, data) => writeFileSync(path, `${JSON.stringify(data, null, 1)}\n`);
for (const u of book.units) put(join(bookDir, 'units', `${u.id}.json`), u);
put(join(bookDir, 'footnotes.json'), book.footnotes);
put(join(bookDir, 'index.json'), book.index);
put(join(outDir, 'questions.json'), { v: 1, questions: qs.questions }); // Spec 6a: the thought questions and their reference answers as html
console.log(`wrote ${bookDir.replace(`${bf}/`, '')}: ${book.units.length} units, ${Object.keys(book.footnotes).length} notes`);
