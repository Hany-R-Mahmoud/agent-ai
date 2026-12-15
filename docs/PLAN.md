# PLAN — Agent Book game, area 1 (Chapter 2, Context Engineering)

The contract every worker follows. Spec: `main-prompt.md` at
`/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/main-prompt.md`
(read only the range your brief names). Build folder (BF) = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Game package slug and folder: `agent-book-game` → `BF/agent-book-game/`. Run every `ga` command from BF: `npx ga <cmd> agent-book-game`.
Revised after the red-team (`docs/red-team.md`, findings R1–R43 below).

## 1. Stack and pins
- Game-Anything 0.1.1, commit `7c16186727f937c0a5867d16f800a1b27e39d1a5`, installed in BF (`node_modules/game-anything`). Genre template and style pack are chosen at OWNER GATE 1 and 2 (section 7).
- UI is DOM-first (reading needs DOM: MathML, selectable text, focus, measuring). Canvas only for a world scene if the template needs it (R3). The P2 brief maps this onto the template's `game/` files.
- Node 24.13 on this machine (plan floor: Node ≥ 22.7). `game/package.json` `{"type":"module"}` if the template lacks one (R9). Tests: Node's built-in `node:test`; browser journeys: Playwright from `BF/node_modules` (no download).
- Build-time only (BF `package.json` devDependencies, exact versions from `npm view <pkg> version`, recorded here by the Spec 1 worker): `markdown-it` with `html: false` and no footnote plugin; `temml` (MathML) with its `Temml.woff2` and CSS shipped under `game/fonts/` (R15, R16). Fonts (O-3, owner-approved one-time download): Outfit (original headings) and Plus Jakarta Sans (body) from the `@fontsource/outfit` and `@fontsource/plus-jakarta-sans` npm tarballs, latin woff2 and OFL texts only, in `game/fonts/` with `game/fonts/fonts.css` (versions in `docs/worker-notes/fonts.md`); mono is a system stack; wait for `document.fonts.ready` before paging.
- Image conversion: `cwebp` (`/opt/homebrew/bin/cwebp`) for fig2-7.png → WebP ≤ 1600 px wide. Never generate, draw, crop or download pictures.
- Python 3 for the oracle (standard library only).

## 2. Local setup
- Database: none. Sign-in: none. No Docker, no container, no `DATABASE_URL`.
- Review server: `npx ga serve agent-book-game` / `ga checkpoint` (loopback port 22000–31999), started only by the lead at gates and stopped by PID. Workers that need their own static server use port `5410 + n` (n = worker number in its brief), only that port, stopped by PID. Ports 5678 and 54449 belong to other services.
- Parallel workers in P3 get a git worktree at `BF/.worktrees/<id>` on branch `w/<id>`; worktrees inside BF resolve `BF/node_modules`, no install needed. Run `ga` from BF with the worktree path: `npx ga shots .worktrees/<id>/agent-book-game`. At teardown, clear that worktree's sticky preview port (R8).
- Logs go to `BF/.logs/<worker>-<step>.log`; print `tail -n 20` only.
- Under `ga serve` the game is at `/game/play.html`. On Vercel the comic opens at `/` and the game at `/play.html`. Every URL in the game is relative (R33).

## 3. Folder map and owners
| Path | What | Owner |
|---|---|---|
| `data/` | package copy: book, cases, answer keys | never edited |
| `assets/` | owner images (empty, D-1) | dispatcher only |
| `oracle/` | oracle runner (lead) and solvers | lead, oracle workers |
| `agent-book-game/ga.json`, `requirements.json` | contract; frozen | lead edits title, `entry` and gate fields only; re-lint after each change (R1, R10) |
| `agent-book-game/design/knowledge.json` | K1–K47 with `mechanic` and `verification` | clarify, then P2 knowledge worker adds `mechanic`/`verification` (R6) |
| `docs/concept.md` | concepts and scores (moved out of the package after GATE 1, R7) | concept workers |
| `agent-book-game/game/` | the static game; **nothing written here before `ga init --adopt`** (R3) | per brief |
| `agent-book-game/game/i18n/en.json` | all UI copy, locked strings under Appendix B keys exactly (R4) | P2, then lead merges additions |
| `agent-book-game/game/data/ch2/` | chapter data, **only** written by `tools/build-data.mjs` (R40) | Spec 1 (book part) then Spec 3 (cases part) of the same script, sequential |
| `agent-book-game/game/src/engine/families/<f>.js`, `game/src/ui/benches/<f>.js`, `tests/<f>.test.mjs` | one family | its family worker |
| `game/src/engine/index.js`, the step router, the precache list | shared registries | lead at merge (one or two lines per family) (R40) |
| `game/src/ga-adapter.js` (`window.__GA__`) | Game-Anything adapter | P2 foundation; family actions added by family workers in their bench file (R5) |
| shared bench strip component | used by every family | P2 foundation (R41) |
| `game/src/book/` | renderer, pager | Spec 1 |
| `game/src/seq/` | sequence, save, index, review | Spec 2; transfer by Spec 7 |
| `game/fonts/` | IM Fell English, Special Elite, Outfit, Plus Jakarta Sans and Temml | fonts worker (GATE 3 revision); Spec 1 adds Temml |
| `content/ch2-key-points.json` | key points per unit and per K rule (O-1), each bullet with its book lines | kp-content worker (S001–S010, K2/K4–K7), Spec 1 the other units, Spec 3–6 the other rules; checked by `tools/check-key-points.mjs` and a reviewer worker |
| `game/sw.js`, `game/manifest.webmanifest`, grey icons | offline and install | Spec 7 |
| `game/art/` | grey slot shapes now; owner images later | P2 (shapes), images message |
| `game/LICENSE-book.txt`, Credits, chapter end | attribution | Spec 8 |
| `tools/` | `build-book.mjs`, `build-data.mjs`, `check.mjs` (syntax), `check-pages.mjs` (Playwright pager asserts + page table), `page-report.mjs` | Spec 1 (book, pages), P2 (check) |
| `tests/` | `node:test` unit files; `tests/e2e/` Playwright, one file per journey J1–J10 | per spec; written, not run before P4 (R43) |
| `vercel.json` (BF root) | static output | Spec 8 (R33) |
| `REPORT.md`, `AGENTS.md` `## This build` | finish | lead + Spec 8 inputs |

## 4. Conventions
- **Chapters as data.** Engine code never names Chapter 2. It loads `game/data/<chapter>/`. Chapter 3 later = new data folder + area entry.
- **Book text unchanged.** Slice `data/book/chapter2.md` by `sections.json` line ranges. Strip footnote definition lines (`[^id]: …`) before building blocks (R12); strip Pandoc attributes like `{height=55%}`. Build footnote refs from the text, not from `sections.json` (R13); every ref resolves in `footnotes.json`; note text rendered with the inline renderer. Math: Pandoc-style `$` rule (opening `$` not before a space, closing `$` not after a space and not before a digit); lines 716, 726, 876, 912 give no `<math>` (R15). Pre-render each unit at build time to `game/data/ch2/book/units/<unit-id>.json` = `{id, heading, blocks:[{kind, html, lines:[from,to], quote?:true, w?, h?}]}` (R19). Blocks: paragraph, list item, code, table, figure (+caption), display math, heading. A blockquote is split into its child blocks, each marked `quote:true` and drawn in the quote style (R14). No `style=` attributes in unit HTML (build test); styles via CSS classes or CSSOM (R17). Generated files are committed (Vercel has no build command). Links open in a new tab with `rel="noopener noreferrer"`.
- **Figures** `<img>` only, never inline SVG markup, with the book caption and stored `width`/`height` (SVG viewBox or WebP size); height capped to the page minus caption; tap/click opens full size. `fig2-7.png` → `fig2-7.webp` ≤ 1600 px wide. Figures listed in `game/assets/manifest.json` if the harness asks, as "book content, Apache-2.0, not art" (R18).
- **Pager** (R22–R27): input = blocks + the footnotes each block adds; packs whole blocks into the measured page box (container size from `100dvh` and safe areas, not constants), counting each page's footnote area; paragraphs and list items that don't fit may split only at sentence ends; code, tables, figures and formulas never split: one taller than a page sits alone and scrolls inside its own frame (`overscroll-behavior: contain`). Re-pages on resize/rotate and keeps the page holding the saved block. Arrow keys page only while the reading sheet is open (world `inert`, Esc closes); a focused frame takes Left/Right for its own scroll; a swipe that starts inside a frame doesn't turn the page. Body ≥ 17 px on phone; 60–75 characters per line on desktop. Checked sizes: 390×844, 1280×800, plus 390×664, 844×390, 360×640.
- **Thought-questions unit** (`thought-questions`, lines 1113–1123) has no read step (42 units, 41 read steps): it is shown as the opening pages of S075, so J3 "every unit shown" holds (R11).
- **Key points first** (O-1, owner at GATE 3): every leaflet, ruling and book answer opens with 3–6 short bullets written from the book, each tied to its book lines, no new claims (source `content/ch2-key-points.json`, built into `game/data/ch2/` by `tools/build-data.mjs`). The unit's full text stays one tap away, unchanged, in the pager. A leaflet is done when its key points are read; J3 checks key points shown and full text reachable for every unit (F-4, I-18).
- **Look** (O-2, owner at GATE 3): the Playful Geometric design system (`/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/assets-other/design-collections/designprompts.dev/components/styles/playful-geometric/prompt.md`) on a light background, replacing ink-and-paper: cream `#FFFDF5`, slate `#1E293B`, violet `#8B5CF6`, pink `#F472B6`, amber `#FBBF24`, mint `#34D399`; 2px dark borders; hard offset shadows; bouncy motion off under `prefers-reduced-motion`. Tokens in one CSS file; the post office is bright and cheerful; story, cast and rules unchanged. Contrast ≥ 4.5:1 for text still holds.
- **Locked strings** (Appendix B) in `game/i18n/en.json` under their keys, exactly; UI reads keys, never retyped text. English only.
- **Challenges** are played by moves on things in the space (place, drag, route, order, time, connect, cut), never by picking from two or three worded buttons (product rule 5). Each move is a tap-pick then tap-drop on `data-ga-action` controls (also drag with mouse/touch and keyboard), so `__GA__` and the input checks see it; any swipe-only gesture records `inputWitness` (R5). Reading controls Next, Back, Done stay under eight letters.
- **`window.__GA__`** (R5): runs the current step (one read step or one challenge): `reset(seed)` (accepts `?step=` in the URL), `state`, `status()` (`won` when the step is done; no loss state, `ga.json` `ux.loss: "none"`), `legalActions` with exactly one `idle` action, `step`, `snapshot`/`restore`, `actionTags` (K:follow / K:violate per K rule), `phase`. `ga.json` also gets `notext.textDriven` and `world.layout` as the schema asks.
- **Engine module contract** (`game/src/engine/families/<family>.js`, pure, no DOM):
  - `solve(c, ctx)` → the answer object, same keys and values as `data/expected/<family>.json` minus `id`. Ported line by line from `oracle/families/<family>.py`.
  - `generate(seed, tag)` → a new case, same shape as `data/cases/<family>.json` cases, varying only what that file's `replay` names; `id` = `<family>-s<seed>` (+ `-<tag>`). Same seed → same case. Every generated text matches the solver's parser patterns (I-9, I-10, R21).
  - `ruling(c, answer, rules)` → `{rules:[Kn…], text, lines:[[from,to]…], example:bool}`; text from the K rule's statement; lines from its section; the ruling view renders those lines from the unit blocks (math and footnotes intact); `example` true when the case is `synthetic` or has a `Note` field (shown as `Example data`).
  - `rng.js`: `mulberry32(seed)`; seeds integers 1 … 2^31−1. No `Math.random` in the engine.
  - **Rounding** (R20): every rounded value uses round-half-up on the exact decimal, in the oracle (`decimal.Decimal` with `ROUND_HALF_UP` on the decimal string of the value) and the engine (integer scaling on the same decimal string); tests include tie values; numbers compared numerically (`1.0` == `1`).
  - `consequence(c, build)` → the world's response to the player's current build (for a probe or a wrong commit): only observable quantities computed by the same K-rule functions `solve` uses (for example reused tokens, cost, which call lacks its result, what the model would see), never the verdict and never a list that eliminates answers. No new rules.
  - `check(c, build)` → `{ok:bool, answer}`: `ok` when the build gives the same answer as `solve(c)`; the ruling then shows the rule and book lines either way.
  - Stars per challenge (R38, concept lamps): 3 lamps per bench; each probe or wrong commit burns one; a room's carried stake (cold mark) may start a bench with one burnt; stars = lamps left when the right build is committed, at least 1 on success. `best[family]` = highest stars, integer. Transfer samples may carry other integers: import keeps them as given.
- **Oracle module contract**: `oracle/families/<f>.py` `solve(case, ctx) -> dict`; `oracle/transfer.py` `check(expected) -> list[str]`; `python3 oracle/run.py` → `TOTAL mismatches: 0`; `python3 oracle/run.py --solve <family> <cases.json>` for J5.
- **Save** `localStorage["agent-book-game:v1"]` = `{v:1, done:[stepIds], best:{family:int}, answers:{questionId:text}, at:{step, block}, reads:{unitId:n}, reviews:{stepId:n}, labs:[stepIds]}`. Points and badges are derived from `done`, `answers`, `labs`, never stored (R31). Saved after every finished step and page turn (`at.block` = first block on the page, R22). Storage wrapped in try/catch with a visible "not saved" note; re-read before write and listen to `storage` events.
- **Transfer code** `AB1-<base64url(canonical JSON, no padding)>-<crc32 hex8>`; canonical JSON = sorted keys at every level, no spaces, UTF-8 via `TextEncoder` (never plain `btoa` on text); CRC unsigned, 8 lowercase hex, zero-padded; split the checksum on the last `-`; trim spaces and line breaks; parse into `Object.create(null)`. Import validates only prefix, base64url, checksum and shape (`v` 1, `done` strings, `best` integers, `answers` strings) — never A3 or step consistency (R29, R30). Merge = union of done (sorted); max best per family; longer answer per question by code points, tie keeps this device's. Bad code → `progress.bad`, nothing changes; good code → summary, `progress.confirm`, merge only on yes.
- **Points and achievements**: reading Done counts once (rereads count in `reads`); a challenge counts on first success and updates `best`; a saved thought answer (≥ 20 characters, A3) counts once; a lab mark gives a badge only. A part's lamp lights when every required step of that part is done; the chapter-complete achievement fires when all 73 required steps are done (R35).
- **No network at run time** except lab links the player opens. No analytics, no accounts.
- **Offline** (R32): `game/sw.js`, registered only when the host is not localhost/127.0.0.1 or the URL has `?sw=1` (so gates and workers never get stale builds). Precache list generated at build from the real file list, with a content hash in the cache name (`abg-<hash>`); every unit, figure and data URL is in it; precache starts after load; no `skipWaiting` in install; a waiting worker shows `update.ready`, activates on tap via `postMessage`, page reloads on `controllerchange`; no notice on first install; old-cache cleanup deletes only its own `abg-*` caches; never touches `localStorage`. Manifest `start_url` `./play.html`, relative icons. `sw.js` served `Cache-Control: no-cache`.
- **Accessibility**: touch targets ≥ 44 px; safe areas; `prefers-reduced-motion` honoured; visible focus; keyboard complete (J9).
- **Images**: owner images only, from `assets/` vendored to `game/art/`. Until then a plain grey CSS shape. Never draw, generate, crop or download pictures. Book figures are content, not art.
- **Security headers** (static, `vercel.json`): CSP `default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'; worker-src 'self'; manifest-src 'self'; connect-src 'self'` (relax `style-src` only if Temml output proves it needs it, recorded), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`; content types for `.json` and `.webmanifest`.
- **Shell rule for workers**: Read/Grep/`rg` for files; one simple command at a time with absolute paths; no `cd … &&`, loops, `$(…)`; no `pkill`/`killall`/kill by name.

## 5. Data model
Data comes from `data/` as is (see `data/README.md`): 42 units, 83 steps (41 read, 23 challenge, 9 question, 10 lab; 73 required), 47 rules, 16 families / 150 cases, 9 questions, 10 labs, 30 footnotes. Runtime state: section 4 Save.

## 6. Interpretations (one line each, flippable)
- I-1: unit `thought-questions` has no read step; shown as the opening pages of S075 (R11). Recorded as a prompt finding.
- I-2 messages: a defect's index is the offending message's index; `missing_result` sits at the message that closed the turn without the result (or `len(messages)` at the end), one entry per missing call; error results recognised only by `result_of == "error"`.
- I-3 attention: `firstColumnAverage` rounded to 4 places (half-up, R20).
- I-4 prefix-cache: `reusedTokens` rounds the first change down to a multiple of `blockSize`; when one list is a prefix of the other, the first change is the end of the shorter list.
- I-5 cache-cost: a request exactly `ttl` minutes after the write is expired; costs unrounded floats in the oracle's operation order.
- I-6 cache-share: `hitPercent` left out when there are no verdicts.
- I-7 reasoning: GLM with `clearThinking: true` is ok (rule silent); message count m1..m5 and trim block count T1..T5 read from the layout and the ask.
- I-8 skills: `nextReference` not in case data; the solver holds the book's PPTX pair (create_deck → `html2pptx.md`, edit_deck → `XML reference`), null otherwise; a `skip` match beats a `use` match. Generators keep the book's skill set.
- I-9 pet-shop: the new-dimension question parsed from its text (`cages A-B`, odd/even-numbered, optional white/black); generators keep these shapes; `summaryUpdates` = number of events.
- I-10 prompt-rules K24: rules matched by their text keywords; generators keep the F1/F2/N1–N3 texts.
- I-11 billing: an avoided increase counts only when pre-agreed; K27 and K25 compare strictly (above 60 %, below 30 %, over 1 MB).
- I-12 status-bar K36: a retry counts only in "executions" mode; status lines sorted by merchant name.
- I-13 transfer: canonical JSON keeps non-ASCII as UTF-8; merged `done` sorted; answer-length tie keeps the first (this device's) text.
- I-14 S007 before S006 (prompt §3 allows it if S006 follows straight after as the ruling): only if the owner picks it at GATE 1; then a small order-override list in the sequence data, followed by `finishAll()` and J3 (R36). Otherwise book order, and the greybox reaches S007 through the test hook.
- I-15 challenge step done: the right build committed on a fixed first-pass list of up to 3 answer-keyed cases of the step's family and tag, chosen to include the book's example and at least one trap case (a case that tests the K rule's tempting mistake) where the tag has one; the list lives in `docs/concept.md` and later in `game/data/ch2/first-pass.json` (written by `tools/build-data.mjs`, never in `data/`). Lamps and stars count per case; the step's stars = the lowest of its cases. Review mode plays seeded cases (half are counter-cases by seed parity); `reviews[stepId]` counts replays; seals for beaten counter-cases are kept in Save `seals:{family:n}` (local only, not in the transfer code).
- I-16 consecutive benches (S019–S021, S025–S026) keep book order, fixed (D5).
- I-17 messages `check` (lead, greybox): the build is judged on the capsule as the player sent it. Pins are right when they equal `solve()` of that capsule after the player's ribbon and system-slip moves, so a capsule repaired by K-rule moves with no pins also wins. The untouched capsule with the answer-key pins is always a right build, so `data/expected/messages.json` stays the reference. Repair moves are part of the concept's bench (connect, drag the system slip).
- I-18 (O-1) a unit counts as shown for J3 when its key points were shown and its full text is reachable from them; reading Done is reached from the key points (prompt finding F-4).
- Details: `docs/worker-notes/oracle-a.md`, `oracle-b.md`.

## 7. Order of work
| Step | Worker | Scope | Check |
|---|---|---|---|
| P1 | clarify, oracle-a/b, concept, concept-review, red-team | done or running | lint, oracle 0 mismatches |
| P1 | oracle-round | switch oracle rounding to half-up (R20); still 0 mismatches | `python3 oracle/run.py` |
| P1 | concept rev1 → re-score (≤ 3 rounds) | `docs/concept.md` | reviewer pass line |
| GATE 1 | lead | concept; then set final `title` in `ga.json`, re-lint; image prompts follow (visual-assets stage 2) | owner |
| P1 | style | mock-up stills 1280×800 and 390×844 (en) listed in `production/evidence/target-set.json`, grey shapes for key art | stills looked at |
| GATE 2 | lead | `npx ga checkpoint agent-book-game style` (background, `.logs/gate-style.log`); on verdict `--revision <rev> --verdict approve|revise --note "<owner's exact words>"`; stop server by PID | owner |
| P2 | foundation | remove `entry` from `ga.json`; `npx ga init agent-book-game --adopt --id agent-book-game --title "<final title>" --template <t> --style <s>`; re-lint; map folder map onto template; `en.json` with locked strings; `__GA__` adapter; bench strip; grey art shapes; `tools/check.mjs`; greybox title → S001 (real paged reading, simple) → S007 messages bench → ruling → retry, test hook `?hook=1` | typecheck, shots |
| P2 | knowledge | `mechanic`, `verification`, `actionTags` for K1–K47 in `design/knowledge.json` | lint |
| GATE 3 | lead | `npx ga checkpoint agent-book-game greybox`, same verdict call | owner |
| P3 W1 | Spec 1 reading engine; Spec 2 sequence/save/index/review (slice-limited to S001–S011 first); Spec 3a shared engine + messages + run-loop | worktrees, no overlap | typecheck, shots |
| P3 slice | S001–S011 fully playable: reading S001–S010 units, messages (S007), run-loop (S009), lab card stub (S011), index limited to S001–S011 (R42); `blind` review worker plays it | | |
| GATE 4 | lead | `npx ga serve agent-book-game`; 2–3 feedback rounds recorded | owner |
| P3 W2+ | Spec 3b (attention, prefix-cache, cache-share, cache-cost, layout, reasoning), Spec 4 (prompt-rules, billing, injection, skills), Spec 5 (status-bar, pet-shop, compression, delegate), Spec 6 (questions, labs), Spec 7 (transfer, manifest, SW, update), Spec 8 (Credits, chapter end, `vercel.json`, sweep) | family workers own only their files | typecheck, shots |
| P4 | `spec-check` full; domain reviewer → `qa/ground-truth.json`; `review`, `art-review`, `blind` (manual host); checker: unit tests, J1–J10 Playwright, `npx ga verify agent-book-game`, console errors; ≤ 3 fix rounds | | reports |
| P5 | finish | REPORT.md with page table (both sizes), tall blocks, exceptions table (1–4) tied to `ga verify --details`, K changes by the domain reviewer | |

## 8. Contracts between steps
- Section 4 engine, oracle, Save, transfer and `__GA__` contracts.
- Steps: `coverage-map.json` `steps[]` `{step, type: read|challenge|question|lab, unit, lines?, family?, tag?, required}`.
- Rendered unit: section 4; pager input = blocks (+ footnotes), output = pages of block indexes (with sentence-split pieces).
- Test hooks (builder only, `?hook=1`): `window.__abg = {jump(step), finishAll(), state()}` for J1 greybox jump to S007 and J3.
- Tests: `tests/<area>.test.mjs` (node:test), `tests/e2e/j<n>-<name>.spec.mjs` (Playwright), `tools/check-pages.mjs` and `tools/page-report.mjs` write `docs/verify/pages.md`.
- Install and offline are verified on localhost Chromium only (build-only run, R34).

## Chapter 3 room completion

The Memory Desk ends with a reading step. Show the room completion card when Done advances to the next room, just as Continue does after a lab or ruling. Pass the prior step with the action so the view can identify its room even if saving progress has already refreshed it.

## Chapter 1 and the book world

The [Chapter 1 world plan](ch1-world-plan.md) puts all ten chapters in one Book Hall. Every built chapter opens when its data loads, with an optional order notice if the selected chapter and an earlier built chapter are unfinished (R34). Enter through each chapter's area opening, then start or resume its saved step. Chapters share reading, save and transfer flows. Future chapters add catalog and chapter data. Chapter 1 has five rooms with grey art placeholders until the owner supplies the images.

`sort-bins` is the only new family. The existing `skills` and `pet-shop` benches use rules for their own domains. `delegate` chooses between the main agent and a sub-agent, and `prompt-rules` checks file existence, type and size. These checks cannot classify the Chapter 1 examples across the bins each case declares. One sorting family handles all five sorting challenges. The widening scope of engineering remains a reading key point.

Chapter 3 uses `sort-bins` for recall, storage and privacy, `compression` for chunk boundaries and source context, `pet-shop` for counting, `prompt-rules` for knowledge review and `run-loop` for repeated search. The retrieval challenge adds `rank-list` (R38) because reciprocal rank fusion requires an ordered list of result IDs. Sorting bins checks which group holds each item. The cache-share dial and billing bench check numeric or category answers.

| Step | Family | Challenge |
|---|---|---|
| C1-S003 | `sort-bins` | Classify model, context, tools and environment |
| C1-S005 | `sort-bins` | Classify observations and actions |
| C1-S011 | `messages` | Spot a missing conversion result |
| C1-S013 | `run-loop` | Run and stop a scripted ReAct loop |
| C1-S022 | `sort-bins` | Route booking work between preset steps and adaptive exploration |
| C1-S024 | `injection` | Label outside material and decide whether to allow, intercept or confirm a call |
| C1-S025 | `sort-bins` | Sort work by whether it can proceed while approval is pending |
| C1-S027 | `sort-bins` | Classify the five harness responsibilities |
| C1-S031 | `prefix-cache` | Count cumulative history and ideal prefix reuse |
