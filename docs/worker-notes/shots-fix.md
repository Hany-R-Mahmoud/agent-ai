# shots-fix notes

## Cause
`ga shots` calls `capturePath` (harness `lib/suites.mjs`). It plays 12 `informed` episodes (seeds 1000-1011) in the page with the harness's own browser agent (`lib/agents.browser.js`), then replays the first win slowly and screenshots every 8th step.

- The `informed` agent is a Monte Carlo search over `__GA__.snapshot/restore/step` (4 rollouts x depth 24 x greedy over every legal action, per decision).
- The game calls `emit()` on every `step` and `restore`, and `ui/app.js` does `game.subscribe(render)`, a full synchronous DOM render. The search does tens of thousands of these per decision.
- `__GA__` has no `withoutNotifications`, which the agent uses to silence views during search (`ga-build` skill, "Never redraw per agent step or restore").
- Measured: same agent, same game, no DOM (node, stubbed localStorage): one episode, 19 steps, won, 0.9 s. In the browser: about 90 s per episode (2/12 done at 180 s; the older `.logs/greybox-shots.log` shows 5/12 when killed). 12 episodes would take about 18 minutes.
- `agents/informed.mjs` and `agents/policy.mjs` are not involved. Only `manifest.baselines.informed` (absent in `ga.json`) or `manifest.env` makes the harness load them, and `claims.agents:false` skips the env gate. They are dead template files that would throw on import (`../game/data/rules.json` is gone). Left in place; safe to delete.

## Fix (needs files I do not own)
Tested on a copy at `/private/tmp/claude-502/s/351761453882/scratchpad/abg-copy`: `ga shots` finished with exit 0 in 9.9 s, four images. Same patch applies to the real package.

`agent-book-game/game/src/game.js`:
```js
  let quiet = false;
  const emit = () => { if (!quiet) listeners.forEach((f) => f(s)); };   // replaces: const emit = () => listeners.forEach((f) => f(s));
  ...
  // in the returned object, before `snapshot`:
    withoutNotifications(run) {
      const previous = quiet;
      quiet = true;
      try { return run(); } finally { quiet = previous; }
    },
```
`agent-book-game/game/src/ga-adapter.js`, in `api` after `version: 1,`:
```js
    withoutNotifications: (run) => game.withoutNotifications(run),
```
No other change. The chosen move is applied outside the quiet block, so the UI still renders it.

## Files changed by me
- Removed `agent-book-game/game/ga-kernel.js`. Nothing loads it: only harness `env.mjs` reads it, and only when `ga.json` has `env`/`baselines` and `claims.agents` is not false. `rules.js` it pairs with does not exist. No hit in the package, `tools/`, or `index.html`. `tools/check.mjs` and `ga spec-check --lint` pass after removal.
- `agents/` untouched.

## What `ga shots` produces (patched copy)
In `qa/shots/`: `path-000.png` (title: key-art placeholder, "The Clerk's Hatch", Open the hatch), `path-008.png` (S007 bench: slip in hand, five slips, red wires between tool results and calls, Send lever), `path-016.png`, `path-019.png` (ruling card "Capsules accepted", 3 stars, win at step 19), plus `path.json` (seed + trace).
The real `qa/shots/` still has only the old `greybox/` folder because the real run times out.

## Not done
- Run 2 on the real package: skipped, since nothing it loads changed; it would hang the same way until the patch above is applied.
- After the patch lands: run `npx ga shots agent-book-game` once from the build folder and read `qa/shots/path-*.png`.
