Common rules for Spec 6–8 workers (read with your own brief `docs/briefs/<id>.md`, which names the goal, worker number n, files owned and checks).

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. You work in the worktree WT = `BF/.worktrees/<id>` (branch `w/<id>`); every path is inside WT unless it says BF. Your static server uses only port 5410 + n, stopped by its PID.

Read first (Grep `-n` for the part you need, then Read with offset and limit; no file read whole over 300 lines): the package prompt `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/main-prompt.md` (§ named in your brief; Appendix B locked strings at lines 150–170), `WT/docs/PLAN.md` §4 (Grep `-n "^### \|^## \|^- \*\*"` first), `WT/docs/worker-notes/seq-play.md` (step machine, phases, `__GA__`, `?hook=1` and `__abg`), `seq-ui.md` (top bar, index, menu), `seq-data.md` (`save.js`, `chapter.js`).

Files: only those your brief names. Never edit `data/`, `oracle/`, `tokens.css`, the engines, the benches or the prompt; the global `.pile` and `.hint` classes in `style.css` stay as they are. Needed changes elsewhere go in your notes with the exact change.

Look: after visible changes run `node WT/tools/stills.mjs BF/agent-book-game/qa/shots/<id> --only=<your flag>` (add your stills behind that flag; check its port option) and open each with Read at 390×844 and 1280×800. Fix overlap, clipping, unreadable text, a hidden control on phone or a dead end.

Check before you report: `node WT/tools/check.mjs` clean; from BF `npx ga spec-check .worktrees/<id>/agent-book-game --lint` clean; the play check your brief names (Playwright, fresh profile; `?hook=1` runs use an in-memory scratch save: read state from `__abg.state()`); no console errors.

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint`, `ga serve` or `ga shots`. Test files your brief names are written, not run. UI: tokens from `game/tokens.css` only, fonts from `game/fonts/fonts.css`, text contrast ≥ 4.5:1, targets ≥ 44 px, reduced motion honoured, focus visible (3 px outline kept); buttons short (under eight letters) or icons, never a row of worded choices. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/<id>-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. Delete debugging screenshots you make outside `qa/shots/`.
Step cap: after about 45 tool calls, stop starting new work, write what is done and what remains to `docs/worker-notes/<id>.md`, and report.
Report in 12 lines or fewer: files, play check result, stills looked at (count) and what you fixed, items for other owners, strings added, open issues. Details go to `docs/worker-notes/<id>.md`.
