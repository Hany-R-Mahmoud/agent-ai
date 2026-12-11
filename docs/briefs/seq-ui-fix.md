Goal (Spec 2 fixes, view side): fix the review's view findings and the seq-ui and run-loop open items, in the view, the two existing benches and the messages engine's generator. Sized for about 40 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. You work in the worktree WT = `BF/.worktrees/seq-ui-fix` (branch `w/seq-ui-fix`); every path below is inside WT unless it says BF. Worker number 12: your static server uses only port 5422, stopped by its PID.

Read first: `WT/docs/reviews/seq-play.md` (line numbers are at commit `7ebe043`; find each place again on today's code); `WT/docs/worker-notes/seq-ui.md`, `run-loop-bench.md`, `messages`-related notes in `seq-play.md`; the interface at the top of `WT/agent-book-game/game/src/ui/benches/index.js`; `WT/docs/concept.md` lines 9–24 and 41 (Read with offset/limit); PLAN §4 Look and Accessibility (Grep `-n` the headings in `WT/docs/PLAN.md`); `WT/agent-book-game/game/tokens.css`.

Files you own: `agent-book-game/game/src/ui/app.js`, `game/style.css`, `game/src/book/reading.js` (the leaflet label only), `game/src/ui/benches/messages.js`, `game/src/ui/benches/run-loop.js` (the `act` return values only), `game/src/engine/families/messages.js` (`generate` only), `game/i18n/en.json`, `content/ch2-key-points.json` (the K8 rule entry only), `tools/stills.mjs`, `tests/seq-ui-fix.test.mjs` (written, not run), `docs/worker-notes/seq-ui-fix.md`. A second worker (`seq-core-fix`) owns `game.js`, `save.js` and `ga-adapter.js` at the same time: don't edit those; write any machine change you need in your notes.

Do:
1. Major 1: the messages probe slip shows only what the Clerk reads and the tray (the observable result), with no slip numbers, no per-defect lines and no "clean capsule" line. The per-slip lines stay for the ruling only.
2. `act` returns: in `messages.js` and `run-loop.js`, pick up and cancel return the string `'same'` (legal, nothing changed); moves that change the arrangement return `true`; unknown ids `false`. (The machine is taught `'same'` by seq-core-fix.)
3. Minor (cold mark and ruling text): the hatch shows the cold mark from `s.stake`, not `s.cold`; the ruling text after a commit is picked by `s.review` (no "cold mark is lit" and no star count in review).
4. Minor (effects optional): guard `plugins[family].effects` with `?.` and a default built from the consequence.
5. Minor (unused strings): delete `rail.skip` and the `done.*` keys if nothing in `src` or `tools` uses them (Grep first).
6. Messages `generate`: odd review seeds give the concept's counter-case for messages, even seeds a plain draw; `node WT/tools/check-engine.mjs messages` stays 0 mismatches on keys and seeds.
7. seq-ui open items: the index button stays reachable while a sheet is open; "1 points" plural (use a `{n}`-aware key pair or a plural rule in `en.json`); the hall-map seal pip shows on phone too.
8. Pager label "LEAFLET S008 · TUBE ROOM" wraps on phone: keep it on one line at 390 px (shorter label or ellipsis with the full text in `aria-label`).
9. K8 key points: add the `K8` entry to `rules` in `content/ch2-key-points.json` (3–6 bullets from K8's book lines `[[249,249],[339,369]]`, each tied to its lines, no new claims, at most 20 words); `node WT/tools/check-key-points.mjs` → 0 problems; don't run `build-data.mjs`.

Look: `node WT/tools/stills.mjs BF/agent-book-game/qa/shots/seq-ui-fix` (check its port option), open with Read at 390×844 and 1280×800: S007 probe slip, S007 ruling, S008 reading label, index over an open sheet, hall map with a seal. Fix overlap or clipping in your files.

Check before you report: `node WT/tools/check.mjs` clean; from BF `npx ga spec-check .worktrees/seq-ui-fix/agent-book-game --lint` clean; check-engine messages and run-loop 0 mismatches; one short Playwright run on a fresh profile: S007 probe shows no slip number or clean line, a pick then cancel is legal, review of S007 with an odd seed draws the counter-case. No console errors.

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint` or `ga serve`. UI: tokens from `game/tokens.css` only, contrast ≥ 4.5:1, reduced motion honoured, focus visible. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/seq-ui-fix-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. Delete debugging screenshots you make outside `qa/shots/`.
Step cap: after about 40 tool calls, stop starting new work, write what is done and what remains to your notes, and report.
Report in 12 lines or fewer: files, each numbered item done or not, play check result, stills looked at, items for other owners, open issues.
