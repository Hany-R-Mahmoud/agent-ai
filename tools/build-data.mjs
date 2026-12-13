// Builds validated chapter data. Usage: node tools/build-data.mjs [chN].
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { checkKeyPoints } from './check-key-points.mjs';
import { buildBook, buildQuestions } from './build-book.mjs';
import { buildChapter } from './build-chapter.mjs';
import { chapterInputs, readJson, root } from './chapter-inputs.mjs';

function prepare(inputs) {
  const { entry, contentRoot, dataRoot, bookFile } = inputs;
  const { kp, problems } = checkKeyPoints(inputs);
  const book = buildBook(inputs);
  const qs = buildQuestions(inputs);
  const chapter = buildChapter(inputs);
  problems.push(...book.problems.map((p) => bookFile + ': ' + p), ...qs.problems, ...chapter.problems);

  // Lab part (Spec 6b): stars must match the book's "Experiment n-m ★" line.
  const labs = readJson(join(dataRoot, 'labs.json')).labs;
  const legacy = entry.id === 'ch2';
  const labStars = legacy ? readJson(join(contentRoot, 'lab-stars.json')) :
    Object.fromEntries(labs.filter((lab) => lab.stars).map(({ id, stars, bookLine }) => [id, { stars, line: bookLine }]));
  const bookText = readFileSync(bookFile, 'utf8').split('\n');
  for (const { id, bookLine, sourceExperiments = [id] } of labs) {
    const e = labStars[id];
    const line = e?.line ?? bookLine;
    const m = /^> \*\*Experiment (\S+) (★+):/.exec(bookText[line - 1] ?? '');
    if (!legacy && !e && (!m || !sourceExperiments.length)) continue; // a card with no experiment of its own (phone-agent) sits beside another card's star line
    if (!e || !sourceExperiments.includes(m?.[1])) problems.push(bookFile + ': lab-stars: invalid source line ' + line + ' for ' + id);
    else if (m[2].length !== e.stars) problems.push(bookFile + ': lab-stars: incorrect star count for ' + id + ' at line ' + line);
  }
  for (const p of problems) console.log(entry.id + ': ' + p);
  console.log(entry.id + ': ' + problems.length + ' problems');
  return { inputs, kp, book, qs, chapter, labStars, problems };
}

const builds = chapterInputs(process.argv[2]).map(prepare);
if (builds.some((b) => b.problems.length)) process.exit(1);

const points = (list) => list.map(({ text, lines }) => ({ text, lines }));
for (const { inputs: { outDir }, kp, book, qs, chapter, labStars } of builds) {
  const out = {
    v: 1,
    units: Object.fromEntries(kp.units.map((u) => [u.id, { lines: u.lines, points: points(u.points) }])),
    rules: Object.fromEntries(kp.rules.map((r) => [r.id, { points: points(r.points) }])),
    answers: Object.fromEntries(Object.entries(kp.answers).map(([id, a]) => [id, { lines: a.lines, points: points(a.points) }])), // read as keyPoints.answers?.[questionId]?.points (src/ui/question.js)
  };
  for (const [name, text] of Object.entries(chapter.out)) {
    const file = join(outDir, name);
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, text);
  }
  console.log('wrote ' + relative(root, outDir) + ': ' + chapter.counts);

  const bookDir = join(outDir, 'book');
  mkdirSync(join(bookDir, 'units'), { recursive: true });
  const put = (path, data) => writeFileSync(path, JSON.stringify(data, null, 1) + '\n');
  put(join(outDir, 'lab-stars.json'), labStars); // read by src/ui/lab-card.js (loadLabStars)
  put(join(outDir, 'key-points.json'), out);
  for (const u of book.units) put(join(bookDir, 'units', u.id + '.json'), u);
  put(join(bookDir, 'footnotes.json'), book.footnotes);
  put(join(bookDir, 'index.json'), book.index);
  put(join(outDir, 'questions.json'), { v: 1, questions: qs.questions }); // Spec 6a: the thought questions and their reference answers as html
  console.log('wrote ' + relative(root, bookDir) + ': ' + book.units.length + ' units, ' + Object.keys(book.footnotes).length + ' notes');
}
