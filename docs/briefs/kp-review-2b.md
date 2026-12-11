Goal: an independent check of the key-point bullets of units S047 to S074 and the `thought-questions` unit (batch B; `thought-questions` maps to S075) against their book lines (owner decision O-1: written from the book, no new claims, numbers exact). You did not write them. Sized for about 40 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. You work in the worktree WT = `BF/.worktrees/kp-review-2b` (branch `w/kp-review-2b`); every path below is inside WT unless it says BF.

Files you own: `WT/docs/kp-review-2b.md` (new), `WT/content/ch2-key-points.json` (corrections to batch B units only, each listed in your review), `WT/docs/worker-notes/kp-review-2b.md`. Don't edit anything else; `data/` is read only. Another reviewer checks the units S012 to S045 in parallel: never touch those.

Read: `WT/content/ch2-key-points.json` (the units whose step is S047 to S074, plus `thought-questions`; map units to steps with `WT/data/coverage-map.json` or `WT/data/sections.json`); for each bullet, its `lines` in `WT/data/book/chapter2.md` (Read with offset and limit). The method and table shape: `WT/docs/kp-review.md` (the first review, of S001–S010).

For every bullet decide one verdict:
- OK: every claim is in its lines; numbers, names, roles, API and field names and terms exactly as the book writes them.
- LINES: the claim is in the book, but its `lines` are wrong or too wide; give the right range.
- WRONG: a claim not in the lines, a changed number or term, a meaning shift, an added example, advice or opinion, or a misleading simplification.
- UNCLEAR: true but a reader would likely misread it.
Then per unit: do the bullets together cover the unit's main points in book order, with nothing important missing? Name a missing point with its lines.

Fix LINES, WRONG and UNCLEAR bullets yourself, keeping the file's rules (3–6 bullets, 20 words or fewer, narrowest lines, plain words), then run `node BF/.worktrees/kp-review-2b/tools/check-key-points.mjs`: 0 problems.

Write `WT/docs/kp-review-2b.md`: a table with unit, bullet number, verdict, the book's words that settle it (a short quote of at most 15 words), and the fix if any; then the coverage notes; then counts per verdict before your fixes.

Rules: no git commits; no sub-agents; no browser checks; don't run `tools/build-data.mjs` (the lead regenerates at merge). Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`.
Step cap: after about 40 tool calls, stop starting new work, write what is done and what remains (unit list) to your notes, and report.
Report in 10 lines or fewer: bullets checked, counts per verdict, fixes made, coverage gaps, checker result, units not reached.
