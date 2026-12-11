# seq-ui-fix (worker 12), branch `w/seq-ui-fix`

Status: all nine items done. Not committed. `tests/seq-ui-fix.test.mjs` written, `node --check` only.

## What changed
- `ui/benches/messages.js`: the probe slip is two lines for every capsule (what the Clerk reads: each call answered by what the tray holds for it; the tray counts and when the rules are read). No slip numbers, no per-defect lines, no clean line. `effects(ctx, consequence, left)` keeps the per-slip lines for the ruling only (`left` is an array). `act`: pick and cancel return `'same'`.
- `ui/benches/run-loop.js`: `act` returns `'same'` for pick and cancel, `true` for dial, flag and lane edits, `false` for unknown ids.
- `engine/families/messages.js` `generate`: odd seed = counter-case (plant none, results out of order, call arguments not valid JSON with the error already reported: ready to send untouched); even seed = the old plain draw (same stream as before). Parity applies to any call of `generate`, so a retry slot with an odd seed is also a counter-case. `check-engine messages`: keys 10/10, seeds 200/200, 0 mismatches; run-loop also 0.
- `ui/app.js`: cold mark in the hatch from `s.stake`; ruling `effects` guarded with `?.` and a default built from `r.consequence` (`d.text` or `String(d)`); points unit uses `points.unitOne` at 1; the top bar stays live under a leaflet or ruling sheet (other room children inert, `main.livebar`); the opening and index overlays still freeze the whole room. The ruling text was already picked by `s.review` in `verdict` (item 3 second half needed no change).
- `ui/reading.js` (the brief says `book/reading.js`; that folder only holds `pager.js`): leaflet label is `<span.lfw>Leaflet </span>S008 · TUBE ROOM`, the word is hidden on a phone (still read aloud), full text in `title` and in the sheet's `aria-label`; one line at 390 px (label 178x26).
- `style.css` (one appended block): `.livebar .bar` above the dim; on wide screens the sheet starts below the bar; `.leaf` nowrap with ellipsis; hall map and its seal pip on a phone (14 px lamps at left 204, top 268), cold mark moved up beside the lamp captions on a phone; on wide screens the probe slip is an overlay on the capsule's empty foot (the desk has no spare row at 800 px; before, the slip squeezed the capsule and ribbon strands ran across its text).
- `i18n/en.json`: removed `rail.skip`, `done.*` (no use in `src` or `tools`); added `probe.*`, `points.unitOne`, `read.leafWord`.
- `content/ch2-key-points.json`: K8, six bullets (lines 249, 339-341, 348-349, 351-354, 356-366, 368-369). `check-key-points`: 0 problems.
- `tools/stills.mjs`: `jump` now continues past a room's opening card (the old run failed at S001 since the room openings landed); new shots `probe-slip`, `leaflet-label`, `index-over-sheet`, `hall-seal` plus notes. Port is the second argument (5422 used).

## Checks
`tools/check.mjs` 0 failed; `ga spec-check --lint` clean; check-engine messages and run-loop 0 mismatches; `check-key-points` 0 problems. Playwright, fresh profile, 390x844 (script in the session scratchpad, not in the repo): probe slip has no slip number or clean line; pick then cancel both legal; review of S007 at replay 1 (odd seed) draws the counter-case (error slip, results out of order), untouched send is right; index button works over the ruling sheet; no console errors.
Stills: `agent-book-game/qa/shots/seq-ui-fix/style-{probe-slip,ruling,leaflet-label,index-over-sheet,hall-seal}-{390x844,1280x800}-en.png` Opened with Read: probe-slip, index-over-sheet and hall-seal at 1280 and 390, leaflet-label and ruling at 390. Not opened: ruling and leaflet-label at 1280 (the stills notes report "ruling overlap: ok" and one-line label at both sizes).

## For other owners
- `game.js` (seq-core-fix): teach the machine `'same'` (leave the probe slip), `act` is truthy for it today so pick still wipes the slip: after cancel the slip count was 0 in the play check. `ga-adapter.js`/`legal` need no change.
- `ui/benches/index.js` (not mine): the interface comment says `act(ctx, id) -> bool`; it is now `true | 'same' | false`. `effects?` default (consequence entries shown as `d.text ?? String(d)`) is worth one line there.
- `roomOpen.count` ("{n} steps in this room") has the same plural gap as points; no room has one step today.

## Open
- The probe slip on a wide screen hides the lower part of the ribbon strands while it is shown (it is wiped at the next move). A taller desk would let it sit in the flow.
- Retry slots (`caseSeed(1000 + n)`) can draw a counter-case by parity; harmless (a ready capsule), flip by gating on `tag === 'review'` in `generate` if the lead wants it.
