Goal: finish the slice fixes a first worker started (it hit its step cap with code half done and nothing looked at). Sized for about 45 tool calls; spend them on CSS, stills and the play run, not on re-reading.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. You continue in the same worktree WT = `BF/.worktrees/slice-fix` (branch `w/slice-fix`), which holds the first worker's uncommitted changes to `app.js`, `en.json` and its notes: keep them. Worker number 37: your static server uses only port 5447, stopped by its PID.

Read first, only these: `WT/docs/worker-notes/slice-fix.md` (what is done and the "Remaining" list: your plan); `git -C WT diff --stat` and the diff of `app.js` (what changed); the issues in `BF/agent-book-game/qa/playtest-v2.json`. Then, as each item needs them: `WT/agent-book-game/game/src/ui/benches/messages.js`, the messages block of `WT/agent-book-game/game/style.css` (Grep `-n` first), `WT/agent-book-game/game/tokens.css`. The full original brief is `BF/docs/briefs/slice-fix.md` (items 1–7, files you own, rules): read its "Fix" list only if the notes leave an item unclear.

Files you own: as in `slice-fix.md` — `app.js`, `style.css`, `benches/messages.js` (and a new `benches/messages.css` with one `<link>` in `index.html` if you move its styles out), `en.json` (shell, `bench.*`, messages, `title.*`, `points.*`, `ruling.*`, `probe.*`, `read.*` keys only), `tools/stills.mjs` (slice stills only), `docs/worker-notes/slice-fix.md` (add a "Worker 2" section). Don't edit `game.js`, `save.js`, `seq/`, `engine/`, `data/`, `content/`, `tokens.css`, other benches or the prompt.

Do, in this order:
1. Items 3 and 4 already in code: give them their CSS and check they read well at both sizes.
2. Item 1 rest: picked ribbon style, hook target highlight while a ribbon is picked, an obvious cancel (`bench.cancelPick`), keyboard-reachable, 44 px.
3. Item 5: phone 390×844 S007 board: every card reachable (stack or scroll inside), ribbons not squeezed, step strip visible, Send lever always reachable and at least 44 px.
4. Item 6: wire `bench.probeCost` on the probe control; the probe slip must not cover the hall map or the lever.
5. Item 2: each ribbon's two end labels readable at both sizes (no hint of right or wrong).
6. Look: `node WT/tools/stills.mjs BF/agent-book-game/qa/shots/slice-fix` (port 5447) and open with Read: title, S003 leaflet, S007 bench, S007 picked ribbon, S007 probe, S007 ruling, S008, S011 at 390×844 and 1280×800. Fix overlap, clipping or a dead end.

Check before you report: `node WT/tools/check.mjs` clean; from BF `npx ga spec-check .worktrees/slice-fix/agent-book-game --lint` clean; `node WT/tools/check-engine.mjs messages` 0 mismatches; one Playwright run on a fresh profile at 390×844 and at 1280×800, taps only (no `__abg.jump`): title → S011 lab card → S012, with one wrong commit at S007 and one picked-then-cancelled ribbon. No console errors. `?hook=1` and read `done`/`best` from `__abg.state()`.

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint`, `ga serve` or `ga shots`. UI: tokens from `game/tokens.css` only, text contrast ≥ 4.5:1, reduced motion honoured, focus visible (3 px outline). Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/slice-fix-2-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. Delete debugging screenshots you make outside `qa/shots/`.
Step cap: after about 45 tool calls, stop starting new work, write what is done and what remains to the notes, and report.
Report in 12 lines or fewer: files, items 1–7 done or not (whole slice-fix), play check at both sizes, stills looked at (count), strings added, open issues.
