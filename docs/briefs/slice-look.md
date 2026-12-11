Goal (P3 slice look, O-5 step 2): look at the slice S001 → S011 on today's combined game (pager + step machine + messages and run-loop benches + lab card) at 390×844 and 1280×800, and fix what a player would trip on in the shell files. Sized for about 45 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. You work in the worktree WT = `BF/.worktrees/slice-look` (branch `w/slice-look`); every path below is inside WT unless it says BF. Worker number 33: your static server uses only port 5443, stopped by its PID.

Read first: `WT/docs/worker-notes/seq-ui-fix.md`, `seq-core-fix.md`, `run-loop-bench.md`, `pager.md`, `art-wire.md`; PLAN §4 Look and Accessibility (Grep `-n "^### \|^## "` in `WT/docs/PLAN.md`, then Read the ranges); `WT/agent-book-game/game/tokens.css`; `WT/tools/stills.mjs` (how it serves WT and its port option).

Files you own: `agent-book-game/game/src/ui/app.js`, `game/style.css`, `game/src/ui/reading.js`, `game/src/book/pager.js`, `game/book.css`, `game/index.html` (only to remove the `art/slots.css` link, and `art/slots.css` itself if nothing else uses it), `game/src/ui/benches/messages.js` and `run-loop.js` and `run-loop.css` (layout only, no rule changes), `game/i18n/en.json` (new keys only), `tools/stills.mjs` (slice stills only), `docs/worker-notes/slice-look.md`. Other workers are building new bench files (`benches/<family>.js/.css`) at the same time: don't edit those, `benches/index.js`, `game.js`, `save.js`, `engine/`, `data/`, `content/` or the prompt.

Do:
1. Stills: `node WT/tools/stills.mjs BF/agent-book-game/qa/shots/slice-look` (fix the script first if it fails on today's tree), then open with Read at both sizes: title, S001 key points, S002 full text, S008 full text (the long code frame) and its leaflet label, S007 bench, S007 probe slip, S007 ruling, S009 bench, S009 probe, S009 ruling, S011 lab card (with its new Continue button), chapter index, hall map.
2. Judge and fix in your files: overlap, clipping, text under 4.5:1, text under 14 px, a control under 44 px, a dead end. Known questions to settle:
   a. S009 on phone: the capsule scrolls (≈630 px in 354), the Ending flag and test lane sit below the first screen. Make the first screen show what to do and keep the lever reachable (a sticky lever row, or the lane folded under a tab); record what you chose.
   b. 1280: the messages probe slip covers the capsule's empty foot and the lower ribbon strands; give the slip its own place.
   c. Phone title: a plain cream band between the hatch art and the card; close it or give it purpose (no new image; owner art only).
   d. Focus rings visible on every control (keyboard Tab through S007 and S009); reduced motion (`prefers-reduced-motion: reduce`) stops bounce and slide.
   e. Remove the dead `art/slots.css` link and the unused `--slot` token if nothing uses them (Grep first).
3. Then from BF `npx ga shots .worktrees/slice-look/agent-book-game` once (log to `BF/.logs/slice-look-shots.log`, `tail -n 20`) and open its opening, mid-play and result images.

Check before you report: `node WT/tools/check.mjs` clean; from BF `npx ga spec-check .worktrees/slice-look/agent-book-game --lint` clean; one short Playwright run on a fresh profile at 390×844 that plays S001 → S011 (Continue on the lab card) → S012 by taps only, plus one keyboard-only pass of S007 at 1280×800. No console errors.

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint` or `ga serve`. UI: tokens from `game/tokens.css` only, fonts from `game/fonts/fonts.css`, contrast ≥ 4.5:1, reduced motion honoured, focus visible. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/slice-look-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. Delete debugging screenshots you make outside `qa/shots/`.
Step cap: after about 45 tool calls, stop starting new work, write what is done and what remains to your notes, and report.
Report in 12 lines or fewer: files, stills looked at (count), each fix, a–e settled or not, play and keyboard check result, items for other owners, open issues.
