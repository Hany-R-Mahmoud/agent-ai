// Builds the game's chapter data. Only this script writes agent-book-game/game/data/ch2/ (PLAN R40).
// Part 1: key points. Part 2 (Spec 1): the book (units, footnotes, index) from tools/build-book.mjs.
// Usage: node tools/build-data.mjs   (exit 1 and no output files if the key-points check or the book build finds a problem)
import { mkdirSync, writeFileSync } from 'node:fs';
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
const file = join(outDir, 'key-points.json');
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
