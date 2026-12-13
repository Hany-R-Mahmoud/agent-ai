// Renders chapter reading units to JSON (PLAN section 4, "Chapters as data" and "Book text unchanged").
// buildBook() returns { units, footnotes, index, problems } and writes nothing; tools/build-data.mjs writes the files.
// Figures and Temml fonts are copied by hand into game/assets/book/ and game/fonts/temml/; this script only checks them.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { basename, join } from 'node:path';
import MarkdownIt from 'markdown-it';
import temml from 'temml';
import { chapterInputs, readJson } from './chapter-inputs.mjs';

const DEF = /^\[\^[^\]]+\]:/; // footnote definition line (R12)
const PANDOC_ATTR = /(!\[[^\]]*\]\([^)]*\))\{[^}]*\}/; // {height=55%} after an image

// ---- markdown-it rules -----------------------------------------------------

// Pandoc rule: opening $ not before a space; closing $ not after a space and not before a digit.
function mathInline(state, silent) {
  const { src, pos } = state;
  if (src[pos] !== '$' || src[pos + 1] === '$' || !src[pos + 1] || /\s/.test(src[pos + 1])) return false;
  for (let end = src.indexOf('$', pos + 1); end !== -1; end = src.indexOf('$', end + 1)) {
    if (src[end - 1] === '\\' || /\s/.test(src[end - 1]) || /[0-9]/.test(src[end + 1] ?? '')) continue;
    if (!silent) state.push('math_inline', 'math', 0).content = src.slice(pos + 1, end);
    state.pos = end + 1;
    return true;
  }
  return false;
}

// "$$" on its own line, formula lines, "$$" on its own line.
function mathBlock(state, start, end, silent) {
  const line = (n) => state.src.slice(state.bMarks[n] + state.tShift[n], state.eMarks[n]).trim();
  if (state.sCount[start] - state.blkIndent >= 4 || line(start) !== '$$') return false;
  let close = start + 1;
  while (close < end && line(close) !== '$$') close += 1;
  if (close >= end) return false;
  if (silent) return true;
  const t = state.push('math_block', 'math', 0);
  t.content = state.getLines(start + 1, close, state.blkIndent, false);
  t.map = [start, close + 1];
  state.line = close + 1;
  return true;
}

// [^id] becomes a marker; the pager numbers it per page. No footnote plugin: refs cross units.
function footnoteRef(state, silent) {
  const m = /^\[\^([^\]\s]+)\]/.exec(state.src.slice(state.pos, state.pos + 80));
  if (!m) return false;
  if (!silent) state.push('fnref', 'sup', 0).meta = { id: m[1] };
  state.pos += m[0].length;
  return true;
}

function makeMd() {
  const md = new MarkdownIt({ html: false });
  md.block.ruler.before('fence', 'math_block', mathBlock, { alt: ['paragraph', 'reference', 'blockquote', 'list'] });
  md.inline.ruler.before('escape', 'math_inline', mathInline);
  md.inline.ruler.before('link', 'fnref', footnoteRef);
  const tex = (content, displayMode, env) => {
    try {
      // Temml adds style="display:block math;" to display math; the CSP forbids style attributes (R17).
      // The math[display="block"] default and Temml-Local.css (math.tml-display) give the same layout.
      return temml.renderToString(content, { displayMode, throwOnError: true })
        .replace(' style="display:block math;"', '')
        .replaceAll(' style="margin-left:-0.1667em;"', ' class="math-tight"')
        .replaceAll(' style="math-depth:0;"', ' scriptlevel="0"')
        .replaceAll(' style="math-depth:2;"', ' scriptlevel="2"');
    } catch (e) {
      env.problems.push(`math "${content.slice(0, 40)}": ${e.message.split('\n')[0]}`);
      return md.utils.escapeHtml(content);
    }
  };
  const rules = md.renderer.rules;
  rules.th_open = rules.td_open = (tokens, i, options, env, self) => {
    const token = tokens[i];
    const style = token.attrIndex('style');
    if (style >= 0) {
      const align = /^text-align:(left|center|right)$/.exec(token.attrs[style][1]);
      if (align) token.attrs[style] = ['class', `book-align-${align[1]}`];
    }
    return self.renderToken(tokens, i, options);
  };
  rules.math_inline = (tokens, i, o, env) => tex(tokens[i].content, false, env);
  rules.math_block = (tokens, i, o, env) => tex(tokens[i].content, true, env);
  rules.fnref = (tokens, i) => `<sup class="fn" data-fn="${md.utils.escapeHtml(tokens[i].meta.id)}"></sup>`;
  rules.image = (tokens, i, o, env) => {
    env.problems.push(`image "${tokens[i].attrGet('src')}" outside a figure paragraph`);
    return '';
  };
  rules.link_open = (tokens, i, options, env, self) => {
    tokens[i].attrSet('target', '_blank');
    tokens[i].attrSet('rel', 'noopener noreferrer');
    return self.renderToken(tokens, i, options);
  };
  return md;
}

// ---- figures ---------------------------------------------------------------

// Width and height of an asset in game/assets/book/: SVG viewBox or WebP header (VP8, VP8L, VP8X).
function imageSize(file) {
  const buf = readFileSync(file);
  if (file.endsWith('.svg')) {
    const vb = /viewBox="([\d.\s-]+)"/.exec(buf.toString('utf8', 0, 2000));
    const [, , w, h] = vb ? vb[1].trim().split(/\s+/).map(Number) : [];
    return w && h ? { w: Math.round(w), h: Math.round(h) } : null;
  }
  if (buf.toString('latin1', 0, 4) !== 'RIFF' || buf.toString('latin1', 8, 12) !== 'WEBP') return null;
  const kind = buf.toString('latin1', 12, 16);
  if (kind === 'VP8X') return { w: 1 + buf.readUIntLE(24, 3), h: 1 + buf.readUIntLE(27, 3) };
  if (kind === 'VP8L') {
    const bits = buf.readUInt32LE(21);
    return { w: 1 + (bits & 0x3fff), h: 1 + ((bits >> 14) & 0x3fff) };
  }
  if (kind === 'VP8 ') return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
  return null;
}

// ---- blocks ----------------------------------------------------------------

const notesIn = (tokens) => [
  ...new Set(tokens.filter((t) => t.type === 'inline').flatMap((t) => t.children.filter((c) => c.type === 'fnref').map((c) => c.meta.id))),
];

// Turns one unit's markdown (line numbers preserved) into blocks. `from` is the unit's first book line.
function blocksOf(md, text, from, env) {
  const toks = md.parse(text, env);
  const out = [];
  const lists = [];
  let quote = 0;
  let itemStart = false; // next paragraph opens a list item
  const lines = (t) => [from + t.map[0], from + t.map[1] - 1];
  const add = (kind, html, t, own, used) => {
    const notes = notesIn(used);
    out.push({ kind, html, lines: lines(t), ...(quote ? { quote: true } : {}), ...(notes.length ? { notes } : {}), ...own });
  };
  const render = (inline) => md.renderer.renderInline(inline.children, md.options, env);

  for (let i = 0; i < toks.length; i += 1) {
    const t = toks[i];
    const keepStart = ['list_item_open', 'bullet_list_open', 'ordered_list_open', 'blockquote_open'].includes(t.type);
    if (t.type === 'blockquote_open') quote += 1;
    else if (t.type === 'blockquote_close') quote -= 1;
    else if (t.type === 'bullet_list_open') lists.push({ ordered: false });
    else if (t.type === 'ordered_list_open') lists.push({ ordered: true, n: Number(t.attrGet('start') ?? 1) });
    else if (t.type === 'bullet_list_close' || t.type === 'ordered_list_close') lists.pop();
    else if (t.type === 'list_item_open') {
      itemStart = true;
      const l = lists.at(-1);
      l.value = l.n;
      l.n += 1;
    } else if (t.type === 'heading_open') {
      const inline = toks[i + 1];
      if (lines(t)[0] !== from) add('h', `<${t.tag}>${render(inline)}</${t.tag}>`, t, {}, [inline]);
      i += 2;
    } else if (t.type === 'paragraph_open') {
      const inline = toks[i + 1];
      const kids = inline.children.filter((c) => c.type !== 'softbreak');
      if (kids.length === 1 && kids[0].type === 'image') {
        const caption = kids[0].content;
        const name = env.figureFolder + basename(kids[0].attrGet('src')).replace(/\.png$/, '.webp');
        const file = join(env.gameDir, 'assets/book', name);
        const size = existsSync(file) ? imageSize(file) : null;
        if (!size) env.problems.push(`figure file missing or unreadable: assets/book/${name}`);
        const alt = md.utils.escapeHtml(caption);
        const img = `<img src="assets/book/${name}" width="${size?.w}" height="${size?.h}" alt="${alt}" loading="lazy">`;
        add('figure', `<figure>${img}<figcaption>${alt}</figcaption></figure>`, t, size ?? {}, []);
      } else if (lists.length && itemStart) {
        const l = lists.at(-1);
        const inner = `<li>${render(inline)}</li>`;
        add('li', l.ordered ? `<ol${l.value === 1 ? '' : ` start="${l.value}"`}>${inner}</ol>` : `<ul>${inner}</ul>`, t, {}, [inline]);
      } else {
        add('p', `<p>${render(inline)}</p>`, t, {}, [inline]);
      }
      i += 2;
    } else if (t.type === 'fence' || t.type === 'code_block') {
      const lang = t.type === 'fence' ? t.info.trim().split(/\s+/)[0] : '';
      const cls = lang ? ` class="language-${md.utils.escapeHtml(lang)}"` : '';
      add('code', `<pre><code${cls}>${md.utils.escapeHtml(t.content.replace(/\n$/, ''))}</code></pre>`, t, {}, []);
    } else if (t.type === 'table_open') {
      const end = toks.findIndex((x, j) => j > i && x.type === 'table_close');
      const slice = toks.slice(i, end + 1);
      add('table', md.renderer.render(slice, md.options, env).trim(), t, {}, slice);
      i = end;
    } else if (t.type === 'math_block') {
      add('math', md.renderer.render([t], md.options, env), t, {}, []);
    }
    if (!keepStart) itemStart = false;
  }
  return out;
}

// ---- main ------------------------------------------------------------------

export function buildBook({ gameDir, dataRoot, bookFile, checks, figureFolder } = chapterInputs('ch2')[0]) {
  const problems = [];
  const env = { problems, gameDir, figureFolder };
  const md = makeMd();
  const sections = readJson(join(dataRoot, 'sections.json')).units;
  const noteSrc = readJson(join(dataRoot, 'book/footnotes.json'));
  const chapter = readFileSync(bookFile, 'utf8').split('\n');

  const footnotes = Object.fromEntries(Object.entries(noteSrc).map(([id, n]) => [id, md.renderInline(n.text, env)]));
  if (checks.notes !== undefined && Object.keys(footnotes).length !== checks.notes) problems.push(`expected ${checks.notes} footnotes, found ${Object.keys(footnotes).length}`);

  const units = [];
  const index = [];
  for (const s of sections) {
    const [from, to] = s.lines;
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || from > to || to > chapter.length) {
      problems.push(`${s.id}: invalid source lines ${s.lines}`);
      continue;
    }
    const text = chapter
      .slice(from - 1, to)
      .map((l) => (DEF.test(l) ? '' : l.replace(PANDOC_ATTR, '$1')))
      .join('\n');
    const blocks = blocksOf(md, text, from, env);
    units.push({ id: s.id, heading: s.heading, blocks });

    if (!blocks.length) problems.push(`${s.id}: no blocks`);
    const covered = new Set([from]); // the unit's own heading line
    for (const b of blocks) for (let n = b.lines[0]; n <= b.lines[1]; n += 1) covered.add(n);
    for (let n = from; n <= to; n += 1) {
      const raw = chapter[n - 1];
      if (!covered.has(n) && raw.replace(/^[>\s]+/, '') !== '' && !DEF.test(raw)) problems.push(`${s.id}: book line ${n} is in no block`);
    }
    for (const b of blocks) {
      const where = `${s.id}: lines ${b.lines[0]}-${b.lines[1]}`;
      for (const id of b.notes ?? []) if (!footnotes[id]) problems.push(`${where}: footnote ref [^${id}] has no note`);
      if (/\sstyle\s*=/i.test(b.html)) problems.push(`${where}: style attribute`);
      if (/<svg/i.test(b.html)) problems.push(`${where}: inline <svg`);
      if (b.html.includes('<math') && checks.currencyLines?.some((n) => n >= b.lines[0] && n <= b.lines[1])) problems.push(`${where}: <math> on a currency line`);
    }
    index.push({
      id: s.id,
      heading: s.heading,
      lines: s.lines,
      blocks: blocks.length,
      figures: blocks.filter((b) => b.kind === 'figure').map((b) => /src="assets\/book\/([^"]+)"/.exec(b.html)[1]),
      ...(checks.figureCredit && blocks.some((b) => b.kind === 'figure') && { figureCredit: checks.figureCredit }),
      notes: [...new Set(blocks.flatMap((b) => b.notes ?? []))],
    });
  }
  for (const [id, html] of Object.entries(footnotes)) {
    if (/\sstyle\s*=/i.test(html) || /<svg/i.test(html)) problems.push(`footnote ${id}: style attribute or <svg`);
  }
  if (units.length !== checks.units) problems.push(`expected ${checks.units} units, found ${units.length}`);
  const figures = index.flatMap((u) => u.figures);
  if (checks.figures !== undefined && (figures.length !== checks.figures || new Set(figures).size !== figures.length)) {
    problems.push(`expected ${checks.figures} distinct figures, found ${new Set(figures).size} of ${figures.length}`);
  }
  return { units, footnotes, index, problems };
}

// Thought questions (Spec 6a), rendered with the same markdown-it rules as the units: the question inline, the reference answer unchanged as blocks.
export function buildQuestions({ dataRoot, checks } = chapterInputs('ch2')[0]) {
  const problems = [];
  const env = { problems };
  const md = makeMd();
  const heading = Object.fromEntries(readJson(join(dataRoot, 'sections.json')).units.map((u) => [u.id, u.heading]));
  const questions = readJson(join(dataRoot, 'thought-questions.json')).questions.map((q) => {
    for (const u of q.relatedUnits) if (!heading[u]) problems.push(`${q.id}: related unit ${u} is not a unit`);
    const html = md.render(q.referenceAnswer, env);
    if (/\sstyle\s*=/i.test(html) || /<svg/i.test(html)) problems.push(`${q.id}: style attribute or <svg in the answer`);
    return { id: q.id, stars: q.stars, question: md.renderInline(q.question, env), answer: html, related: q.relatedUnits.map((id) => ({ id, heading: heading[id] })) };
  });
  if (questions.length !== checks.questions) problems.push(`expected ${checks.questions} questions, found ${questions.length}`);
  return { questions, problems };
}

// Command line: node tools/build-book.mjs prints the problem list and the counts; writes nothing.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const inputs of chapterInputs(process.argv[2])) {
    const { units, footnotes, index, problems } = buildBook(inputs);
    for (const p of problems) console.log(`${inputs.bookFile}: ${p}`);
    console.log(`${problems.length} problems; ${units.length} units, ${index.reduce((n, u) => n + u.blocks, 0)} blocks, ${Object.keys(footnotes).length} notes`);
    if (problems.length) process.exitCode = 1;
  }
}
