# PLAN — Agent Book game, area 1 (Chapter 2, Context Engineering)

The contract every worker follows. Spec: `main-prompt.md` at
`/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/main-prompt.md`
(read only the range your brief names). Build folder (BF) = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Game package slug and folder: `agent-book-game` → `BF/agent-book-game/`. Run every `ga` command from BF: `npx ga <cmd> agent-book-game`.

## 1. Stack and pins
- Game-Anything 0.1.1, commit `7c16186727f937c0a5867d16f800a1b27e39d1a5`, installed in BF (`node_modules/game-anything`). Browser engine template (plain HTML, CSS and ES modules; no bundler, no framework at run time). Genre template and style pack are chosen at OWNER GATE 1 and 2 (filled in section 7 after the gates).
- Node ≥ 20.10 (machine: check `node --version`). Tests use Node's built-in `node:test` (no test library).
- Build-time only (devDependencies in BF `package.json`, exact versions from `npm view <pkg> version`, recorded here by the Spec 1 worker): `markdown-it` (Markdown → HTML), `temml` or `katex` with MathML output (math pre-rendered to MathML at build time). Nothing from a CDN; nothing loaded from the network at run time.
- Image conversion: `cwebp` (fig2-7.png → WebP ≤ 1600 px wide). Never generate, draw, crop or download pictures.
- Python 3 for the oracle (standard library only).

## 2. Local setup
- Database: none. Sign-in: none. No Docker, no container, no `DATABASE_URL`.
- Review server: `npx ga serve agent-book-game` (the lead starts it only at gates). Workers that need their own static server use port `5410 + n` (n = worker number in its brief), only that port, stopped by PID. Ports 5678 and 54449 belong to other services: never touch them.
- Parallel workers in P3 get a git worktree at `BF/.worktrees/<id>` on branch `w/<id>`; run `ga` from BF with the worktree's package path, e.g. `npx ga shots .worktrees/<id>/agent-book-game`.
- Logs go to `BF/.logs/<worker>-<step>.log`; print `tail -n 20` only.

## 3. Folder map and owners
| Path | What | Owner |
|---|---|---|
| `data/` | package copy: book, cases, answer keys | never edited |
| `assets/` | owner images (empty, D-1) | dispatcher only |
| `oracle/run.py` | oracle runner | lead |
| `oracle/families/*.py`, `oracle/transfer.py` | oracle solvers | oracle-a, oracle-b |
| `agent-book-game/ga.json`, `requirements.json`, `design/knowledge.json` | clarify files | clarify |
| `agent-book-game/design/concept.md` | concepts and scores | concept, concept-review |
| `agent-book-game/game/` | the static game (entry `index.html`) | specs, per brief |
| `agent-book-game/game/data/ch2/` | chapter data built from `data/` (generated) | Spec 1 (book), Spec 3 (cases) |
| `agent-book-game/game/src/engine/` | pure challenge engine, ported from the oracle | Specs 3 to 5 |
| `agent-book-game/game/src/book/` | reading pipeline at run time, pager | Spec 1 |
| `agent-book-game/game/src/seq/` | sequence, save, index, review, transfer | Spec 2, Spec 7 |
| `agent-book-game/game/src/ui/` | screens and world | Spec 0 greybox, then per spec |
| `tools/` | build scripts (`build-book.mjs`, `build-data.mjs`, `check.mjs`) | Spec 1 / foundation |
| `tests/` | `node:test` files (answer keys, replay vs oracle, transfer, pager) | per spec; written, not run before P4 |
| `docs/` | plan, briefs, worker notes, red-team, verify | lead (notes: each worker its own file) |
| `vercel.json` | static output | Spec 8 |

## 4. Conventions
- **Chapters as data.** Engine code never names Chapter 2. It loads `game/data/<chapter>/` (sections, coverage map, cases, expected, thought questions, labs, knowledge rules, rendered book units, figures, footnotes). Chapter 3 later = new data folder + area entry.
- **Book text unchanged.** Slice `data/book/chapter2.md` by `sections.json` line ranges. Pre-render each unit at build time to HTML with MathML (`tools/build-book.mjs` → `game/data/ch2/book/units/<unit-id>.json` as `{id, heading, blocks:[{kind, html}]}`; blocks are unsplittable: paragraph, list item, code, table, blockquote, figure+caption, display math, heading). The generated files are committed (Vercel has no build command). Strip Pandoc attributes like `{height=55%}`. Links open in a new tab with `rel="noopener noreferrer"`. Footnotes use the global map in `footnotes.json`; each page shows the notes referenced on it.
- **Figures** `<img>` only (never inline SVG markup), with the book caption; tap/click opens full size. `fig2-7.png` → `fig2-7.webp`, ≤ 1600 px wide.
- **Pager** fits each page in the viewport at 390×844 and 1280×800 with no vertical page scroll; packs whole blocks; a block taller than a page sits alone and scrolls inside its frame. Body ≥ 17 px on phone; 60–75 characters per line on desktop; code monospace, scrolls sideways in its block.
- **Locked strings** (Appendix B of the prompt) live in `game/src/ui/strings.js` exactly as written; UI uses keys, never retyped text. English only.
- **Challenges** are played by moves on things in the space (place, drag, route, order, time, connect, cut), never by picking from two or three worded buttons (product rule 5). Reading controls Next, Back, Done stay under eight letters. Every move works by touch, mouse and keyboard.
- **Engine module contract** (`game/src/engine/families/<family>.js`, pure, no DOM):
  - `export function solve(c, ctx)` → the answer object, same keys and values as `data/expected/<family>.json` minus `id`. Ported line by line from `oracle/families/<family>.py`.
  - `export function generate(seed, tag)` → a new case with the same shape as `data/cases/<family>.json` cases, varying only what that file's `replay` field names; `id` = `<family>-s<seed>` (+ `-<tag>` when tagged). Same seed → same case.
  - `export function ruling(c, answer, rules)` → `{rules: [Kn...], text, lines: [[from,to]...], example: bool}`; `text` from the K rule's plain statement, `lines` from the K rule's `section`/line range; `example` true when the case is `synthetic` or has a `Note` field (shown as `Example data`).
  - `game/src/engine/rng.js`: `mulberry32(seed)`; seeds are integers 1 … 2^31−1. No `Math.random` in the engine.
  - `game/src/engine/index.js` maps family name → module.
- **Oracle module contract** (`oracle/families/<family with _>.py`): `solve(case, ctx) -> dict`, standard library only, a literal reading of the K rules in `data/knowledge-rules.json`. `oracle/transfer.py`: `check(expected) -> list[str]` that encodes/decodes the samples, applies the merge rule, and confirms the three rejects fail. `python3 oracle/run.py` prints `TOTAL mismatches: 0`. `python3 oracle/run.py --solve <family> <cases.json>` solves generated cases (J5).
- **Save** `localStorage["agent-book-game:v1"]` = `{v:1, done:[stepIds], best:{family:score}, answers:{questionId:text}, at:{step, page}, reads:{unitId:n}, reviews:{stepId:n}, labs:[stepIds], points:n, badges:[ids]}`. Saved after every finished step and every page turn; reload returns to the same page. The transfer code carries exactly the fields of `data/expected/transfer-code.json` `canonicalJson`/samples; extra local fields are kept on import.
- **Transfer code** `AB1-<base64url(canonical JSON, no padding)>-<crc32 hex8>`; canonical JSON = sorted keys, no spaces, UTF-8. Merge = union of done; max best per family; longer answer per question. Bad code → `progress.bad`, nothing changes; good code → summary, `progress.confirm`, merge only on yes.
- **Points and achievements**: reading Done gives points once (rereads count in `reads`, no points); a challenge gives points on first success and updates `best`; a saved thought answer (≥ 20 characters, A3) gives points once; a lab mark gives a badge only. Chapter complete when all 73 required steps are done.
- **No network at run time** except lab links the player opens. No analytics, no accounts.
- **Offline**: service worker caches the game, all chapter data, units and figures on first load; a new version shows `update.ready` and reloads only on tap; saved progress never touched.
- **Accessibility**: touch targets ≥ 44 px; safe areas; `prefers-reduced-motion` honoured; visible focus; keyboard: arrows page, Enter/Space act.
- **Images**: owner images only, from `assets/` vendored to `game/art/`. Until then a plain grey shape (a CSS box with the slot name for builders, no picture). Never draw, generate, crop or download pictures. Book figures are content, not art.
- **Security headers** (static): `vercel.json` headers with a CSP allowing only self (`img-src 'self' data:`; no remote scripts), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`.
- **Shell rule for workers**: Read/Grep/`rg` for files; one simple command at a time with absolute paths; no `cd … &&`, loops, `$(…)`; no `pkill`/`killall`/kill by name.

## 5. Data model
Data comes from `data/` as is (see `data/README.md`): 42 units (`sections.json`), 83 steps (`coverage-map.json`: 41 read, 23 challenge, 9 question, 10 lab; 73 required), 47 rules (`knowledge-rules.json`), 16 families / 150 cases (`cases/`, `expected/`), 9 questions, 10 labs, 30 footnotes. Runtime state: section 4 Save.

## 6. Interpretations (one line each, flippable)
- I-1: 42 units vs 41 read steps — to check (which unit has no read step, and how J3 "every unit shown" holds). Filled by the oracle/foundation worker.
- I-2 messages: a defect's index is the offending message's index; `missing_result` sits at the message that closed the turn without the result (or `len(messages)` at the end), one entry per missing call; error results are recognised only by `result_of == "error"`.
- I-3 attention: `firstColumnAverage` rounded to 4 places.
- I-4 prefix-cache: `reusedTokens` rounds the first change down to a multiple of `blockSize`; when one list is a prefix of the other, the first change is the end of the shorter list.
- I-5 cache-cost: a request exactly `ttl` minutes after the write is expired; costs are unrounded floats, so the JS port keeps the oracle's operation order.
- I-6 cache-share: `hitPercent` left out when there are no verdicts.
- I-7 reasoning: GLM with `clearThinking: true` is ok (rule silent); message count m1..m5 and trim block count T1..T5 read from the layout and the ask.
- I-8 skills: `nextReference` is not in case data; the solver holds the book's PPTX pair (create_deck → `html2pptx.md`, edit_deck → `XML reference`), null otherwise; a `skip` match beats a `use` match. Generators keep the book's skill set.
- I-9 pet-shop: the new-dimension question is parsed from its text (`cages A-B`, odd/even-numbered, optional white/black); generators keep these shapes; `summaryUpdates` = number of events.
- I-10 prompt-rules K24: rules matched by their text keywords; generators keep the F1/F2/N1–N3 texts.
- I-11 billing: an avoided increase counts only when pre-agreed; K27 and K25 compare strictly (above 60 %, below 30 %, over 1 MB).
- I-12 status-bar K36: a retry counts only in "executions" mode; status lines sorted by merchant name.
- I-13 transfer: canonical JSON keeps non-ASCII as UTF-8 (`ensure_ascii=False` / `JSON.stringify` with sorted keys); merged `done` sorted; on an answer-length tie the device's (first) text wins.
- Details: `docs/worker-notes/oracle-a.md`, `oracle-b.md`.

## 7. Order of work
| Step | Worker | Scope | Files owned | Check |
|---|---|---|---|---|
| P1-a | clarify | ga.json, requirements.json, design/knowledge.json | section 3 rows | `npx ga spec-check agent-book-game --lint` |
| P1-b | oracle-a | families messages, run-loop, attention, prefix-cache, cache-share, cache-cost, layout, reasoning | `oracle/families/` those 8 | `python3 oracle/run.py <those>` 0 mismatches |
| P1-c | oracle-b | prompt-rules, billing, injection, skills, status-bar, pet-shop, compression, delegate, transfer-code | `oracle/families/` those 8, `oracle/transfer.py` | same |
| P1-d | concept | 2–3 concepts (ga-game-design stage 4) | `design/concept.md` | written |
| P1-e | concept-review | score on the experience-first rubric, ≤ 3 revision rounds | `design/concept.md` scores section | scored |
| P1-f | red-team | read-only | `docs/red-team.md` | written |
| GATE 1 | lead | concept | — | owner |
| P1-g | style | mock-up stills 1280×800 and 390×844 | `production/evidence/target-set.json`, mock-up files | stills looked at |
| GATE 2 | lead | style | — | owner |
| P2 | foundation | `ga init --adopt`, scaffold, data build, greybox S001 → S007 with ruling and retry | per brief | typecheck, shots |
| GATE 3 | lead | first two minutes | — | owner |
| P3 | Specs 1–8 in waves (prompt order), slice S001–S011 first for GATE 4 | per brief | typecheck, shots |
| GATE 4 | lead | feedback rounds | — | owner |
| P4 | domain reviewer, review/art-review/blind, checker (`ga verify`, J1–J11) | — | reports |
| P5 | finish | — | REPORT.md |

## 8. Contracts between steps
- Section 4 engine and oracle contracts; Save shape; transfer code.
- Steps: `coverage-map.json` `steps[]` `{step, type: read|challenge|question|lab, unit, lines?, family?, tag?, required}`.
- Rendered unit: `{id, heading, blocks:[{kind, html}]}`; pager input = blocks, output = pages of block indexes.
- Test hooks (builder only, off unless `?hook=1`): `window.__abg = {jump(step), finishAll(), state()}` for J1 greybox jump to S007 and J3.
