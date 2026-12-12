# fix-onboard (round 1 of 3)

Result: root cause found, fix verified, but the fix is in a file this brief does not own (`game/src/ga-adapter.js`). I reverted my test edit; nothing in the worktree is changed except this note. The lead applies the patch below (or hands it to an owner).

## What the check counts
`ga verify` onboarding (`node_modules/game-anything/harness/cli/lib/suites.mjs`, function `onboarding`, line 765) opens `index.html?seed=1&fast=1`, clicks a visible `[data-ga-ui="start"]` if any, then counts `window.__GA__.legalActions()`. It is not a count of buttons on screen. Limit is 4.

## Why it counts 21 now
`fix-ga-c` (8e165d5) made a `?fast=1` load call `api.reset()` in `ga-adapter.js` (so i18n, art and world replays start on the recorded bench). `reset()` with no `?step=` goes to `game.episodeStep(seed)`: seed 1 gives the S009 run-loop bench, solo, no room opening. Its legal actions are 12 `dial:*`, 2 `flag:*`, 4 `pick:*`, `probe`, `send`, `idle` = 21. Run 1 passed because a `fast=1` load still stopped at the title (2 actions).

A real player never sees this: a plain load is the title, 2 legal actions (`start`, `idle`), 2 visible controls ("Open the hatch", "Credits") at 1280x800 and 390x844. After Open the hatch: room opening with Continue (`continue`, `idle`); after Continue: leaflet (`full`, `done`, `idle`). All as before. The phone-hatch fixes and `index.html`/`app.js` are not the cause. Nothing in owned files could lower the count (it comes from `game.legal()` of the bench).

## Patch for the lead (file not owned by fix-onboard)
`agent-book-game/game/src/ga-adapter.js`, the line after the "plain load keeps the game" comment:

```
-  if (params.get('step') || params.get('fast') === '1') api.reset();
+  if (params.get('step') || (params.get('fast') === '1' && Number(params.get('seed')) > 1)) api.reset();
```

Meaning: seed 1 is the default run, so a `fast=1` load stays at the title; any other seed (recorded episodes use 7, 17, 1001, 2000+; `ga.json` anim and i18n use 1001) still starts on its bench. `__GA_AGENTS__.episode` and `capturePath` call `reset(seed)` themselves, so they are unaffected.

Verified with this patch applied in the worktree (then reverted):
- `npx ga verify .worktrees/fix-onboard/agent-book-game --only onboarding --details`: PASS ("shipped locales show the goal and first prompt, then confirm the action and show the next prompt"). Log `BF/.logs/fix-onboard-ga.log` is the passing run. Before the patch the same command printed FAIL, 21 choices.
- `--only launch,restart,life,controls,input`: launch, restart, life, input PASS; controls NOT_RUN ("No data-ga-state on <html>"), which is independent of this change (no `reset` involved). Log `BF/.logs/fix-onboard-ga-reg.log`.
- Not re-run with the patch: art, world, i18n, ux, anim (they use seeds 1001 or call `reset(seed)`; confirm in the next verify run). Risk: any check that opens `seed=1&fast=1` and expects a bench would now see the title.

## Look
Playwright (`BF/.logs/fix-onboard-look.mjs`), fresh profile, both sizes: title, after Start, leaflet. 8 stills taken, 3 opened and looked at (title 1280, title 390, leaflet 390); the other states were read from the state log. No overlap or clipping seen; no console errors. Debugging pngs were in the session scratchpad, outside the repo.

## Files
No game file changed. `node tools/check.mjs`: 75 files, 0 failed. Strings added: none. For fix-play-b: nothing. `ga verify` subset folders it wrote in `qa/subsets/` were removed.
