Common rules for every bench worker (read with your own brief `docs/briefs/bench-<family>.md`, which names FAMILY, STEPS, FIRST-PASS IDs, CONTRACT file, worker number n and anything special).

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. You work in the worktree WT = `BF/.worktrees/<id>` (branch `w/<id>`, `<id>` from your brief); every path below is inside WT unless it says BF. Your static server uses only port 5410 + n, stopped by its PID.

Goal: the bench plugin for FAMILY, so a fresh profile plays through STEPS (every first-pass case with the key build) and on to the next step, with no `soon` phase on STEPS. Sized for about 45 tool calls; one bench per worker.

Read first (Grep `-n` for the part you need, then Read with offset and limit; no file read whole over 300 lines):
- The plugin interface at the top of `WT/agent-book-game/game/src/ui/benches/index.js` and `WT/docs/worker-notes/seq-play.md`.
- The finished bench to copy: `WT/agent-book-game/game/src/ui/benches/run-loop.js` and `run-loop.css`, and `WT/docs/worker-notes/run-loop-bench.md`.
- Your CONTRACT file in `WT/docs/worker-notes/` (build object, moves, what-if and refusal, action tags, first-pass, defaults) and the engine `WT/agent-book-game/game/src/engine/families/<FAMILY>.js`.
- `WT/docs/concept.md` rows for FAMILY (Grep `-n "<FAMILY>"` and the step IDs): families table, probes table, counter-case twist, near-copy limit, first-pass table.
- `WT/docs/PLAN.md` §4 Challenges, Look, Accessibility, Stars (Grep `-n "^### \|^## "` first).
- `WT/agent-book-game/game/tokens.css`; case data `WT/agent-book-game/game/data/ch2/cases/<FAMILY>.json`; your K rules in `WT/agent-book-game/game/data/ch2/rules.json` and `WT/agent-book-game/design/knowledge.json`.

Files you own:
- `agent-book-game/game/src/ui/benches/<FAMILY>.js` and `<FAMILY>.css` (new; one `<link>` line in `game/index.html` after the last bench `<link>`);
- one import and one entry in `benches/index.js`;
- `game/i18n/en.json`: new keys with your family's own prefix only;
- `content/ch2-key-points.json`: the `rules` entries for your K rules (3–6 bullets each, each bullet tied to its book lines, no new claims, at most 20 words); run `node WT/tools/check-key-points.mjs` → 0 problems. Don't run `tools/build-data.mjs` (the lead regenerates at merge);
- `tools/stills.mjs`: add your bench, probe and ruling stills only;
- `tests/<FAMILY>-bench.test.mjs` (written, not run); `docs/worker-notes/bench-<FAMILY>.md`.
Don't edit `game.js`, `app.js`, `style.css`, `reading.js`, `save.js`, `book/`, `seq/`, `engine/`, `tokens.css`, `data/`, `oracle/` or the prompt. If the machine or engine needs a change, write the exact change in your notes and work around it.

Plugin rules:
1. Moves are placements on objects (tap-pick then tap-drop, or +/− on a dial, or connect/cut), never a choice between worded buttons. Each move is a `data-ga-action`, at least 44 px, keyboard-reachable. Drag is not required now (a shared drag helper comes later); build tap-pick/tap-drop.
2. `act(ctx, id)` returns `false` when the id is not yours, `true` when the move changed the arrangement (the machine wipes the probe slip), and the string `'same'` for a legal move that changes nothing (pick up, cancel); the machine keeps the probe then.
3. Dials and counters never start at 0 or at the answer: use the engine's start values or show an unset dash.
4. `tags` from the engine's `actionTags`; `maxProbes` as the concept's probes table says (prediction 1, route 1, build 3); a what-if copy the engine's `refusal` rejects burns no lamp; the probe shows only `consequence` (observable quantities, never the verdict or a fault list); `effects` lists each field right or wrong with its K rule, for the ruling only.
5. Ruling shows the K rules' key points (`rules[0]` bullets first, as messages and run-loop do) and their book lines.
6. Review draws (odd seed = counter-case) must render: if the engine's counter-case uses a different case kind or layout, the bench draws it too.

Look: after visible changes run `node WT/tools/stills.mjs BF/agent-book-game/qa/shots/<id>` (it serves WT; check its port option) and open with Read at 390×844 and 1280×800: your bench, probe, ruling, and one review counter-case. Then from BF `npx ga shots .worktrees/<id>/agent-book-game` once and open its opening, mid-play and result images. Fix overlap, clipping, unreadable text or a dead end (the first screen on phone must show what to do; scrolling is fine if the send lever stays reachable). List anything in files you don't own in your notes with the still's path.

Check before you report: `node WT/tools/check.mjs` clean; from BF `npx ga spec-check .worktrees/<id>/agent-book-game --lint` clean; `node WT/tools/check-engine.mjs <FAMILY>` still 0 mismatches; one short Playwright run on a fresh profile (`?hook=1`, `__abg.jump` to the step before STEPS is fine) that plays every first-pass case with the key build and reaches the next step, plus one wrong commit that burns a lamp and returns a new seed, plus (if the bench has a what-if) one refused copy that burns none. No console errors. `__abg.jump` and `?step=` runs use an in-memory scratch save: read `done`/`best` from `__abg.state()`, not `localStorage`. `tools/stills.mjs` already dismisses the room card in `jump`; add your stills behind an `--only=<family>` flag like the cache-share block.

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint` or `ga serve`. UI: tokens from `game/tokens.css` only, fonts from `game/fonts/fonts.css`, text contrast ≥ 4.5:1, reduced motion honoured, focus visible. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/<id>-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. Delete debugging screenshots you make outside `qa/shots/`.
Step cap: after about 45 tool calls, stop starting new work, write what is done and what remains to your notes, and report.
Report in 12 lines or fewer: files, play check result, stills looked at (count) and what you fixed, items for other owners, strings added, open issues.
