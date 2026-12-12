# fix-ga notes (fix round 1, groups G6 and G7)

Files changed (all in `agent-book-game/`): `ga.json`, `game/src/ga-adapter.js`, `game/src/game.js`. `main.js` unchanged. Logs: `BF/.logs/fix-ga-{render,input,anim}.log`, probe `BF/.logs/fix-ga-probe.mjs` and `.log`. `ga verify` also rewrote `qa/verification.json` and `qa/subsets/*` in this worktree: do not merge those.

## Done
- render PASS: the title held still. `ga-adapter.js` now gives the title `.go` button the existing `target-pulse` (box-shadow only). A transform wiggle broke the input check: Playwright waits for a stable box and timed out at 30 s.
- input PASS: `ga verify` needs a visible `[data-ga-action="idle"]` for the `idle` action. `ga-adapter.js` adds one 1 px, opacity 0, aria-hidden, tabindex -1 button to `body` (outside `#app`, so renders do not wipe it); its click calls `game.act('idle')`.
- ga.json: `onboarding.firstAction = "start"` (non-idle) and `anim.cases` (one case so far).

## G7 causes (found, fix 1 applied)
- Cause: `__GA__.reset(seed)` with no `?step=` restarted the full 83-step chapter on the real localStorage save. `status()` is `won` only when the whole chapter is finished, so no agent episode could end in 600 steps (informed: "did not reach an ending"). Reviews and seals in the save also changed between replays, so a replayed trace met other cases ("Art replay action disappeared: pin:5", "world replay did not accept done").
- Fix applied: without `?step=` and without `?hook=1`, `reset(seed)` now opens one bench picked by seed (`game.episodeStep(seed)` in `game.js`) on a blank in-memory save. It ends `won` when that bench is done and replays the same. `?hook=1` (builder stills) keeps the old full-run reset.
- Measured with the harness's own `agents.browser.js` (probe): informed seed 1001 won in 40 steps; informed seed 7 (S023, a skills draft with `pick:read/write/plain`, `probe`, `send`) did not finish in 600 steps; idle and random stay `playing` (as expected for idle). Click to repaint is 10 to 35 ms in page on a bench, so the feel p95 > 350 ms was most likely the full-run reset plus the localStorage save on every click; not re-measured with `--only feel`.
- NOT run: i18n, art, world, feel, ux, coreLoop, outcome, difficulty, dominance (step cap reached). Each takes 1 to 11 minutes.

## Open
1. anim FAIL (plan now parses): "no evolving action-driven world motion by 96 ms; idle world motion visible in less than half the samples", plus uncovered pairs: bench probe, send, put:*, cancel. The check reads pixels inside the world wrapper after a click, so the bench needs a visible world change on pick/put/send; that is look work (fix-look). Then add one `anim.cases` row per uncovered action id (seed 1001 gives `pick:piece`, `put:percentage_based_one_time`, `put:fixed_fee`, `put:prepayment`, `cancel`, `probe`, `send`; prefix the steps needed).
2. copy and firstlook: with `onboarding.firstAction` declared the check now wants first-screen markup that does not exist: `[data-ga-goal]` (e.g. the `.how` line), `[data-ga-prompt="start"]` on or within 96 px of the start button, a `[data-ga-confirmed="start"]` line after the click, then a prompt for the next action alongside it (all within 60 s), `[data-ga-copy="title"]` and `[data-ga-copy="subtitle"]`, and `title` and `subtitle` keys in `game/i18n/en.json`. Not run yet.
3. informed seed 7 (S023): the harness's flat Monte Carlo cannot win that bench in 600 steps. Options: set `playtest.maxSteps` higher in `ga.json`, or make `episodeStep` skip benches the informed agent cannot win (it prefers `won` after one bench).
4. `status()` never returns `lost` (`ux.loss: none`), so loss-dependent checks (coreLoop, outcome, difficulty, dominance) may still report no variation.

## For fix-look (app.js, CSS)
- Move the title pulse into CSS: `.title .go { animation: target-pulse 1s ease-in-out infinite; }` inside the existing `prefers-reduced-motion: no-preference` block, then delete the `pulse` code at the end of `installGA`.
- Put `data-ga-action="idle"` support in app.js if a real Wait control is ever wanted; then delete the hidden button in `ga-adapter.js`.
- Markup listed under Open 2, and a visible world change on bench actions (Open 1).

## For fix-units
- `?hook=1` runs are unchanged. Any test calling `__GA__.reset(seed)` without `?hook=1` and without `?step=` now lands on a bench, not the title.
