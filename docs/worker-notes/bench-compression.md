# Worker notes: bench-compression (part a, S068 compress-trigger, worker 29)

Status: part a built and play-checked; not committed. Tool calls ran past the 45 cap (about 70). `ga shots` was not run (see Remaining). Tests written, not run: `tests/compression-bench.test.mjs` (`node --check` only).

## Files
- `game/src/ui/benches/compression.js` and `compression.css` (new, `cp-` classes, tokens only); one `<link>` after `skills.css` in `game/index.html`; one import and one entry (`compression`) in `benches/index.js`.
- `game/i18n/en.json`: 61 new `cmp.*` keys. `content/ch2-key-points.json`: `rules` K41 and K42 (6 bullets each, `check-key-points` 0 problems).
- `tools/stills.mjs`: `--only=compress` block (bench, probe, ruling, tagged bench and probe, one review counter-case, then review draws by state seed until a usage and a ratio case are drawn). Stills in `BF/agent-book-game/qa/shots/bench-compression-a/` (`style-cp-*`, both sizes, 16 files).
- Play check: `BF/.logs/bench-compression-a-playcheck.mjs [width]` (port 5439).

## How it plays (the case kind picks the panel; `kind` from the engine)
- `threshold` (trig-90k, trig-at-threshold): window gauge with the painted 80% line and one press handle. The handle has two stops (arrow pulls, bars hold), glyph only, words in `aria-label`; the readout shows `pulled` / `held` or a dash. Build `{compress}`, unset = dash.
- `usage` (trig-cumulative-vs-latest, and even-seed draws): request tiles are tapped into a running-total dial (`cumulative` = the sum of the tiles in; a dash while none is in), plus one handle on the total and one on the latest request (gauge with the line). Build `{tiles, cumulativeTriggers, latestTriggers}`; the engine build adds `cumulative`.
- `tagged` (trig-tagged): jars on a shelf; tap moves one into the press, tap again takes it back. A tagged jar is allowed in the press (it bounces in the probe, K41 violate on commit). Build `{summarizeTogether}`.
- `ratio` (ratio-citations, even-seed draws): dial with `-10 -1 -0.1 +0.1 +1 +10`, 0 to 100, one decimal, unset dash; the first tap from unset starts at 0 plus the step.
- Moves: `handle:<press|total|latest>:<pull|hold>`, `tile:<i>`, `jar:<id>`, `dial:<n>`; `act` returns `'same'` for a handle already on that stop or a dial at its clamp. No pick state (`held` unused). All controls are buttons of at least 44 px with `data-ga-action`.
- Probe (`maxProbes: 1`, route bench): the engine's `consequence` as plain lines (latest input, percent of the window, tokens left, what the press does at the placed handle; usage: requests, latest, placed total; tagged: pressed and bounced ids; ratio: saved characters, placed ratio). No verdict. No `refusal` (engine has none), so no copy to refuse.
- Ruling `effects`: one line per field with the key and its K rule (`compress`, `summarizeTogether` K41; total, both usage handles and the ratio K42).
- `tags`: `send` and every handle, tile, jar and dial move use `fam.actionTags` on the build as it would sit.
- Review counter-cases render: odd seed gives `threshold` just under the line or `tagged` with tagged jars (still `cp-review`).

## Checks (logs `BF/.logs/bench-compression-a-*.log`)
- `tools/check.mjs`: 60 files, 0 failed. `ga spec-check .worktrees/bench-compression-a/agent-book-game --lint`: contract well formed. `check-engine.mjs compression`: keys 17/17, seeds 400/400, 0 mismatches. `check-key-points.mjs`: 0 problems.
- Play check, 1280 and 390 (fresh profile, `__abg.jump` S067 to S068, no console errors): probe on trig-90k burns a lamp (3 to 2) and shows 70.3%; placing a handle wipes the slip; wrong commit (pull at 90,000) burns a lamp (to 1) and returns `compression-s547495619-retry` (a threshold draw); key build on the retry, then trig-at-threshold and trig-tagged key builds all pass; S068 in `done`, `best.compression` 1. No `soon` phase on S068.
- "Next step": with the scratch save the machine walks to the first undone required step (S001), not S069, because only S068 is in `done`. A full run would reach S069.
- Stills looked at: 9 (bench 1280 and 390, probe 1280, ruling 390, usage 1280 twice and 390, ratio 390, tagged probe 390). Fixed after the first look: the shared `.hint` slot ran into a long customer slip on desktop, so the hint now sits inside the capsule; the usage panel scrolled past its tiles after a probe on desktop, so the two handle rows sit side by side and the probe note sits beside the Probe button.

## What S070 does now (part b not merged)
`compression` is registered for the whole family, so S070 (compress-keep) opens a bench for `keep`, `layer` and `fact` cases with an empty capsule note (`cmp.hint.later`: "This press bench is not open yet. Pull Send to move on."), no moves and the lever. Send gives an unset build, which is wrong: it burns lamps and retries. Part b adds its kinds in `compression.js` (`init`, `legal`, `act`, `engineBuild`, `effects`, `desk`, `tags`), or in `compression-keep.js` imported by it, and removes the `cmp.hint.later` branch. `effects` already returns `[]` for those kinds.

## Items for other owners
- `data/ch2/key-points.json` is regenerated by the lead (`tools/build-data.mjs`); until then the K41 and K42 rulings show the one-line statement fallback (390 still `style-cp-ruling-390x844-en.png`).
- The shared `.hint` slot (style.css, `left: 420px; top: -190px`) overlaps a customer slip that wraps to four lines plus the Example data chip (seen on usage at 1280 before the fix; other benches that use `.hint` with a long case ask may show it). Owner of style.css.
- `engine/index.js` must register `compression` (the bench works, so it is already registered in this worktree).

## Open issues and shortcuts
- `tagged` starts with an empty press, which is the key only when every jar is already tagged; the first-pass case and counter-cases always hold an untagged jar, but a plain even draw can (about 1 in 16 for three jars) have all jars tagged, so the player sends the key without a move. A "press nothing" stop would fix it.
- The handle is a two-stop control with a readout, not a drag; a drag helper comes later.
- Phone: the capsule scrolls on the usage panel (tiles, total, latest gauge, probe and note); the lever stays outside it. `usage` and `ratio` gauges follow the contract note (handles plus a dial, no gauge in the concept), but the latest request still draws the same window gauge as the threshold case.
- Not yet looked at: `ga shots` images (opening, mid-play, result) and the `cp-review` still at 1280.

## Remaining
1. `npx ga shots .worktrees/bench-compression-a/agent-book-game` once and open its opening, mid-play and result images.
2. Open `style-cp-review-*`, `style-cp-tagged-*` at 1280 and `style-cp-ratio-1280x800-en.png`.
3. Run `tests/compression-bench.test.mjs` at the next test phase.
