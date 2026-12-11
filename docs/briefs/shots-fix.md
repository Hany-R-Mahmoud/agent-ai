Goal: make `npx ga shots agent-book-game` finish and write its images, so every later worker can look at the game after a visible change. Sized for about 30 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Package: `BF/agent-book-game`.

Files you own: `BF/agent-book-game/agents/` (any file in it, or the folder itself), `BF/agent-book-game/game/ga-kernel.js` (remove only under the rule below), `BF/docs/worker-notes/shots-fix.md`. Don't edit anything else. Two other workers run now: one writes only `BF/agent-book-game/game/fonts/`, one writes only `BF/content/`. Never touch those.

What is known: `npx ga shots agent-book-game` hung with no output (stopped after 10 min). The template's `agents/informed.mjs` reads `../game/data/rules.json`, which the greybox removed (the bakery sample). `ga.json` has `"claims": {..., "agents": false}`. The game itself plays in the browser at `game/index.html` with `window.__GA__` (`BF/agent-book-game/game/src/ga-adapter.js`) and `?hook=1` → `window.__abg = {jump(step), finishAll(), state()}`.

Do:
1. Find how `ga shots` works: in `BF/node_modules/game-anything/harness/cli/` find the shots command (`rg -n "shots" BF/node_modules/game-anything/harness/cli --glob '*.mjs' -l`), read only what it runs: which policy or agent files it loads, which `__GA__` calls it makes, what it waits for, where it writes. Also check what `ga verify` loads from `agents/` when `claims.agents` is false.
2. Find the cause of the hang. Run it once with a time limit so it can't hang you: `timeout 180 npx ga shots agent-book-game` from BF, output to `BF/.logs/shots-fix-run1.log`, print `tail -n 20`. (`timeout` is GNU; if it is missing use `gtimeout`, or run it in the background and stop it by its PID after 3 minutes.)
3. Fix it with the smallest change in your files: for example an `informed` policy that needs no `rules.json` and picks a legal action from the view `__GA__` gives (the `idle` action or the first legal one), or whatever `ga shots` and `ga verify` really need. If the fix needs a change in a file you don't own (for example `ga-adapter.js` or `ga.json`), stop and describe the exact change in your report instead.
4. `game/ga-kernel.js`: if nothing loads it (`rg -n "ga-kernel" BF/agent-book-game` and the harness code for `shots`/`verify`), remove it. If anything loads it, keep it and say what.
5. Run `npx ga shots agent-book-game` again (same time limit, log `shots-fix-run2.log`). It must finish. Open the opening, a mid-play and the result image in `BF/agent-book-game/qa/shots/` with Read and say what each shows. If it only reaches the title screen, say how far it gets and why.
6. `node BF/tools/check.mjs` and `npx ga spec-check agent-book-game --lint` from BF, tail only.

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint` or `ga serve`. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. A static server, if you need one, uses port 5411 only. Delete any debugging screenshot you make outside `qa/shots/`.
Step cap: after about 30 tool calls, stop starting new work, write what is done and what remains to `docs/worker-notes/shots-fix.md`, and report.
Done when: `ga shots` finishes with exit 0 in under 3 minutes and its images show the game.
Report in 12 lines or fewer: cause, fix (files), what `ga shots` produces now (image names and what they show), `ga-kernel.js` decision, check and lint results, open issues. Details in `docs/worker-notes/shots-fix.md`.
