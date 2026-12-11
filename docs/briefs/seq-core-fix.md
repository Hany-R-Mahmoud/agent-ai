Goal (Spec 2 fixes, machine side): fix the step machine's review findings and walk the lab cards, in `game.js`, `save.js` and `ga-adapter.js` only. Sized for about 40 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. You work in the worktree WT = `BF/.worktrees/seq-core-fix` (branch `w/seq-core-fix`); every path below is inside WT unless it says BF. Worker number 11: your static server uses only port 5421, stopped by its PID.

Read first: `WT/docs/reviews/seq-play.md` (the review; line numbers are at commit `7ebe043`, so find each place again on today's code); `WT/docs/worker-notes/seq-play.md`, `seq-ui.md`; the interface at the top of `WT/agent-book-game/game/src/ui/benches/index.js`; `WT/agent-book-game/game/src/game.js`, `save.js`, `ga-adapter.js`; PLAN §4 Save and Stars (Grep `-n` for the headings in `WT/docs/PLAN.md`).

Files you own: `agent-book-game/game/src/game.js`, `game/src/save.js`, `game/src/ga-adapter.js`, `game/i18n/en.json` (new `lab.*` keys only, if any), `tests/seq-core-fix.test.mjs` (written, not run), `docs/worker-notes/seq-core-fix.md`. A second worker (`seq-ui-fix`) owns `app.js`, `style.css`, `reading.js`, `benches/messages.js`, `benches/run-loop.js` and `engine/families/messages.js` at the same time: don't edit those.

Do:
1. Major 2: in `createGame` call `onSaveChange` and merge another tab's `done` (union), `best` (max), `labs`, `reviews`, `seals` (max) into the state, then emit.
2. Minor (idle at chapter end): the idle-only rule depends on `s.solo`, not on `s.finished`; after the last step every `open:<id>` stays legal.
3. Minor (probe wipe): plugin `act` now returns `false` (not its id), `true` (arrangement changed: wipe the probe slip) or `'same'` (legal, nothing changed: keep the probe). Treat `'same'` as legal without wiping; update the interface comment in `benches/index.js` (that one comment block is yours).
4. Minor (lamps refunded): keep each step's bench state (lamps, probes used, current case, cold mark) in memory for the session, keyed by step, so leaving a step and coming back does not refund lamps; a reload may reset it (record this limit in your notes for PLAN §6).
5. Minor (bad first case): check the first case at `open`; a family plugin with an empty or missing first-pass case falls back to `phase = 'soon'` instead of throwing.
6. Minor (test paths write the real save): `?step=` runs and `?hook=1` helpers (`finishAll` and the rest) use a scratch save in memory, never `localStorage`; `status()` stays honest when a finished step is reopened (note in your notes how `ga.json`/harness sees it).
7. Minor (dead code): remove `result.key`, `result.lamps`, `result.retry`, `game.sent`, `s.stars` if still unread.
8. Lab walk: each lab card shows in book order after its step (S011 after S010, and the later labs the same way) as its own phase with a Continue action (a `data-ga-action`, also in `legal()`), never required: Continue goes on to the next required step, and `done`/points do not need the lab. Use the existing lab phase and `labs.json`; if `app.js` must render a Continue control, use the action id the existing lab view already offers, or write the exact `app.js` change in your notes for the lead (don't edit it).
9. `__GA__`: every `legal()` branch still ends in exactly one `idle`.

Check before you report: `node WT/tools/check.mjs` clean; from BF `npx ga spec-check .worktrees/seq-core-fix/agent-book-game --lint` clean; one short Playwright run on a fresh profile: S001 → S011 (the S011 lab card shows after S010, Continue goes on), a second tab marks a step done and the first tab's index shows it without reload, a pick then cancel keeps a paid probe slip, leaving S007 after one wrong commit and coming back keeps 2 lamps, `?hook=1` `finishAll` leaves `localStorage` unchanged. No console errors.

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint` or `ga serve`. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/seq-core-fix-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. Delete debugging screenshots you make outside `qa/shots/`.
Step cap: after about 40 tool calls, stop starting new work, write what is done and what remains to your notes, and report.
Report in 12 lines or fewer: files, each numbered item done or not, play check result, items for other owners, open issues.
