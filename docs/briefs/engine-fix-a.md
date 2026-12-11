Goal: fix the engine review's findings in billing, cache-share, attention, layout and cache-cost (engine files only). Sized for about 45 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. You work in the worktree WT = `BF/.worktrees/engine-fix-a` (branch `w/engine-fix-a`); every path below is inside WT unless it says BF. Worker number 38 (port 5448 if you need a server; you shouldn't).

Read first: `WT/docs/reviews/engines.md` — your findings: E-01, E-02, E-10, E-17 and E-18 (billing part) in `billing.js`; E-03 and E-16 (cache-share part) in `cache-share.js`; E-06 in `attention.js`; E-08, E-13 and E-19 in `layout.js`; E-12 in `cache-cost.js`. Each finding names the function and lines, the evidence and a fix. Then only the functions you change in `WT/agent-book-game/game/src/engine/families/<module>.js`, the module's contract in `WT/docs/worker-notes/eng-*.md` (Grep `-n` the module name), its K rules' `verification` in `WT/agent-book-game/design/knowledge.json`, and `WT/tools/check-engine.mjs`. No file read whole over 300 lines.

Files you own: `agent-book-game/game/src/engine/families/billing.js`, `cache-share.js`, `attention.js`, `layout.js`, `cache-cost.js`; `tests/engine-fix-a.test.mjs` (written, not run); `docs/worker-notes/engine-fix-a.md`. Don't edit benches, `game.js`, `data/`, `content/`, `design/`, `oracle/` or other engines. Bench plugins call these engines while other workers build benches: keep every exported function's name, arguments and return shape; you may change values, add refusals and add fields. If a fix needs a new refusal reason, reuse the existing reasons (`'invalid'`, `'same'`) so no bench needs a new string; write in your notes which bench shows the refusal and what it says.

Fix rules:
1. Refusals (E-03, E-06, E-08): a what-if copy is refused when its `consequence` would equal the real case's consequence or reveal the real answer, not only when the inputs are identical. Compare consequences (after the module's own rounding), not input positions.
2. Probes (E-02, E-10, E-12): `consequence` shows observable quantities only — never the verdict, a pass/fail flag, fault labels or a list of faulty items. Keep what the ruling needs in the ruling.
3. `check` (E-01, E-13): compare every field the K rule's `verification` names (billing phone: the rounding mode, not only `chargedUSD`); `actionTags` gives `K<n>:follow` only when `check(...).ok` for that field.
4. E-17 guard non-finite input; E-18 billing odd seeds draw more than two distinct cases; E-19 just check the counter-case numbers stay within the case data's ranges and note the largest value (the layout bench reads it).
5. E-16 cache-share: add `requestsWithoutVerdict` to the compared fields only if the bench sends it (Grep `requestsWithoutVerdict` in `WT/agent-book-game/game/src/ui/benches/cache-share.js`); else note it.
6. Keep `node WT/tools/check-engine.mjs <family>` at 0 mismatches for billing, cache-share, attention, layout, cache-cost (keys and oracle seeds). If a fix would change a keyed answer, don't make it: the answer key wins; note it.

Check before you report: `node WT/tools/check.mjs` clean; `node WT/tools/check-engine.mjs <family>` for each of your 5 families (log to `BF/.logs/engine-fix-a-<family>.log`, print a grep for `mismatch`); one short node script per finding that shows the before/after (e.g. E-03: the copy that leaked is now refused); write `tests/engine-fix-a.test.mjs` with those cases (not run).

Rules: no git commits; no sub-agents; no test suites, `ga` commands or browsers. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/engine-fix-a-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name.
Step cap: after about 45 tool calls, stop starting new work, write what is done and what remains to your notes, and report.
Report in 12 lines or fewer: each finding fixed or not (one line each, with the evidence), check-engine for 5 families, refusal reasons a bench must show, open issues.
