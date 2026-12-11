Goal: an independent check of every key-point bullet against its book lines (owner decision O-1: written from the book, no new claims, numbers exact). You did not write them. Sized for about 35 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.

Files you own: `BF/docs/kp-review.md` (new), `BF/content/ch2-key-points.json` (corrections only, each one listed in your review), `BF/docs/worker-notes/kp-review.md`. Don't edit anything else; `data/` is read only. Another worker restyles `BF/agent-book-game/game/`; never touch it.

Read: `BF/content/ch2-key-points.json`; for each bullet, its `lines` in `BF/data/book/chapter2.md` (Read with offset and limit); for rule bullets also the rule in `BF/data/knowledge-rules.json` (`K2`, `K4`, `K5`, `K6`, `K7`).

For every bullet decide one verdict:
- OK: every claim is in its lines; numbers, names, roles, API and field names and terms exactly as the book writes them.
- LINES: the claim is in the book, but its `lines` are wrong or too wide; give the right range.
- WRONG: a claim not in the lines, a changed number or term, a meaning shift, an added example, advice or opinion, or a misleading simplification.
- UNCLEAR: true but a reader would likely misread it.
Then per unit and rule: do the bullets together cover the main points of the unit in book order, with nothing important missing? Name a missing point with its lines.

Fix LINES, WRONG and UNCLEAR bullets in `content/ch2-key-points.json` yourself, keeping the file's rules (3–6 bullets, 20 words or fewer, narrowest lines, plain words), and run `node BF/tools/check-key-points.mjs` after: 0 problems.

Write `BF/docs/kp-review.md`: a table with unit or rule, bullet number, verdict, the book's words that settle it (a short quote of at most 15 words), and the fix if any; then the coverage notes; then counts per verdict before your fixes.

Rules: no git commits; no sub-agents; no browser checks. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`.
Step cap: after about 35 tool calls, stop starting new work, write what is done and what remains to your notes, and report.
Report in 10 lines or fewer: bullets checked, counts per verdict, fixes made, coverage gaps, checker result.
