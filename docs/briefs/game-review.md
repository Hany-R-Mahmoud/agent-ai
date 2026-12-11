Goal: review commit `7ebe043` (the generic step machine: `agent-book-game/game/src/game.js`, `src/ui/benches/messages.js`, `src/ui/benches/index.js`, the save module, `src/ga-adapter.js`, `src/ui/app.js`) for correctness against the plan. Read-only except your report. Sized for about 35 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Read the commit with `git -C BF show 7ebe043 -- <path>` per file (one file at a time; never print the whole commit at once) and the files at that commit with `git -C BF show 7ebe043:<path>` when you need full context. Other workers are changing `game.js` and `app.js` on branches right now: review the commit, not the working tree.

Review against: `BF/docs/PLAN.md` §4 (Stars, Save, Points and achievements, `__GA__`, Challenges, Accessibility) and §6 I-15, I-17; `BF/docs/concept.md` lines 9–24 (lamps, probes, cold marks, replay, seals); `BF/docs/worker-notes/seq-play.md` (what the worker says it built).

Look for: stars and lamps (3 per bench; a probe or wrong commit burns one; a refused probe burns none; a probe never burns the last lamp; stars = lamps left at the right commit, at least 1; step stars = lowest of its cases; `best` never lowered); first-pass list order and completion; retry with a new seed after a wrong commit; Save shape exactly as PLAN §4 (`v`, `done`, `best`, `answers`, `at`, `reads`, `reviews`, `labs`, plus `seals`), re-read before write, `storage` events, try/catch with the "not saved" note; points derived, never stored; reopening a finished step adds no points; `__GA__` `legalActions` with exactly one `idle`, `status()` `won` only when the step is done, `snapshot`/`restore` round-trip, `actionTags`; resume to the same step and block; unsafe `innerHTML` with case or book text; dead code and unused strings.

Files you own: `BF/docs/reviews/seq-play.md` (new). Edit nothing else.
Write it as: one line per finding — severity (Blocker, Major, Minor), file:line at `7ebe043`, what is wrong, the rule it breaks, a fix in one sentence. Then a short list of what you checked and found right. End with a one-line verdict.

Rules: no git commits; no edits outside your report; no sub-agents; no test suites, browsers or servers. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`.
Step cap: after about 35 tool calls, stop, write what you reviewed and what you did not, and report.
Report in 12 lines or fewer: counts per severity, the Blockers and Majors in one line each, verdict.
