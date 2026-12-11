# Worker notes: bench-compression-b (part b, S070 compress-keep, worker 30)

Status: part b built and play-checked at 1280 and 390; not committed. About 55 tool calls (over the 45 cap). `ga shots` was not run (see Remaining). `tests/compression-keep-bench.test.mjs` was run once by mistake as a single file (7 of 7 pass); the suite was not run.

## Files
- `game/src/ui/benches/compression-keep.js` (new): the keep, layer and fact panels, moves, tags and effects. `compression.js` hands any case of those kinds to it (`isKeep`) and keeps the hint, probe button and slip, lever and scroll/focus keeping (`after`). The `cmp.hint.later` note is gone.
- `game/src/ui/benches/compression.js`: dispatch only; `maxProbes` is now a function (3 on keep, layer and fact; 1 on trigger cases).
- `game/src/ui/benches/compression.css`: the keep bench rules are appended at the end, all under `.ck` (the capsule class, `div.capsule.cp.ck`), classes start with `ck-`; the global `.pile` and `.hint` are not used. No new `<link>` (index.html is untouched). The unused `.cp-later` rule is removed.
- `game/i18n/en.json`: `cmp.hint.later` replaced by `cmp.hint.keep|layer|fact`; about 75 new `cmp.*` keys (items, places, situations, layers, parts, probe and field lines).
- `content/ch2-key-points.json`: `rules` K43 (6), K44 (6), K45 (6), K46 (3); `check-key-points` 0 problems.
- `tools/stills.mjs`: `--only=compress-keep` block. Stills in `BF/agent-book-game/qa/shots/bench-compression-b/` (`style-ck-*`, both sizes, 20 files).
- Play checks: `BF/.logs/bench-compression-b-playcheck.mjs [width]` (S070) and `bench-compression-b-s068check.mjs [width]` (part a's S068 check pointed at this worktree), port 5440.

## The settled moves (K45 five mechanisms vs four bins plus a join tray; seven actions vs four bays)
- **keep**: the key has seven distinct actions, so the build carries seven place strings. The four bays hold seven places: the keep shelf is one bay with four labelled slots (stable at the front, kept as it is, call and result paired, status into the summary), then the archive cabinet (return tag), the outside store (keep a preview) and the bin. No four-bay key was invented.
  - The item in hand is the first waiting item (`held.item` overrides when the player picks another). Moves: `put:<action>` drops the item in hand on a place; `pick:<item>` (a waiting item, or one already placed, which moves it again) and `cancel` (put it back) change nothing, so the probe slip stays. A put on the same place is `'same'`. Build `{actions}`; nothing starts sorted.
  - Phone: the item in hand first, then the bays (shelf slots two by two, three small bays in a row), then the waiting items; the capsule scrolls, Send stays out of it. Desktop: belt in a left column, bays on the right.
- **layer** (K45): the situation card waits in a tray and is sent to one of five layer slots (`slot:<n>`, the card then rides on that slot). The failure-path card is always on offer and pins to the situation (`pin`, a toggle): offering it only on the failing-repeatedly case would give the answer away. Build `{mechanism, also}`; unset mechanism is a missing field, `also` is sent only when pinned.
- **fact** (K46): the fragment is the case's own words (engine `consequence({missing: []}).says`); four tiles (person, time, action, organization); tap the ones the fragment lacks to join them (`join:<part>`, a toggle; joined tiles sit on the fragment). The probe shows `says` with the joined tiles (a tile with no text shows its slot, e.g. `[time]`).
- Probes: `maxProbes` 3; the slip is the engine's `consequence` only (keep: counts in context, archived, outside, gone, unsorted; layer: where the card sits, plus whether the path card is pinned from the build; fact: what the fragment says). No `refusal` (the engine has none).
- Ruling `effects`: one line per item (keep), the layer and the pin (layer), the joined tiles (fact), each with its K rule (items K43 for system instruction, tool definitions, recent call and unfinished operation, else K44, same split as the engine).
- Tags: `send` and each `put`, `slot`, `pin`, `join` use `fam.actionTags` on the build as it would sit.
- Review counter-cases: odd seeds draw keep with the checked page and large output, layer from two situations, fact with one or two parts; all render with the same panels (seed 1 looked at, `style-ck-review-*`).

## Checks (logs `BF/.logs/bench-compression-b-*.log`)
- `tools/check.mjs`: 63 files, 0 failed. `ga spec-check .worktrees/bench-compression-b/agent-book-game --lint`: contract well formed. `check-engine.mjs compression`: keys 17/17, seeds 400/400, 0 mismatches. `check-key-points.mjs`: 0 problems.
- S070 play check, 1280 and 390 (fresh profile, `__abg.jump` S069 to S070): a probe after two puts burns a lamp (3 to 2) and shows counts only; picking an item keeps the slip; a put wipes it and empties the hand; a wrong commit (rest to the bin) burns a lamp and returns `compression-s547495619-retry` (a fact draw); key builds on the retry, `layer-2mb-log` (a probe before and after a slot) and `fact-fragment` all pass; S070 in `done`, `best.compression` 1. No `soon` phase, no console errors. "Next step" shows S001 because the scratch save has only S070 done (as in part a).
- Part a's S068 check re-run on this worktree at 1280: ALL OK (probe, wrong commit and retry, three key builds, S068 done, no console errors).
- Stills looked at: 6 (keep probe 1280, keep bench 1280 and 390, layer probe 390, fact probe 390; the first keep look at 1280 showed the belt scrolled away after a probe, so the belt moved to a left column on desktop and the bays sit above the waiting items on phone).

## Items for other owners
- `data/ch2/key-points.json` is regenerated by the lead (`tools/build-data.mjs`); until then the K43 to K46 rulings show the one-line statement fallback.
- The probe slip heading is part a's `bench.probeTitle` ("What the clerk does now"), shared.

## Open issues and shortcuts
- `fact` starts with `missing: []` (nothing joined), which is the key only for a whole fact (`fact-whole`, review draws; about 1 in 4 plain even draws). On a fragment the bare Send is wrong. An explicit "nothing missing" stamp would fix it (the build then starts unset).
- `ITEM_RULE` (which K rule an item belongs to) is copied from the engine because it is not exported; an engine export would remove the copy.
- Tap-pick then tap-drop only; no drag (a shared helper comes later).
- The phone first screen of a layer or fact case shows the hint, the card and the controls, but a probe scrolls the capsule to the slip, which hides the top of the panel until scrolled back.

## Remaining
1. `npx ga shots .worktrees/bench-compression-b/agent-book-game` once and open its opening, mid-play and result images.
2. Open `style-ck-ruling-*`, `style-ck-layer-ruling-*`, `style-ck-review-*` at both sizes and `style-ck-hand-*`.
3. Run `tests/compression-keep-bench.test.mjs` at the next test phase (it already passes 7 of 7).
