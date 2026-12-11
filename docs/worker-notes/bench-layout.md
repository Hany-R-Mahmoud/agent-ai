# Worker notes: bench-layout (S025, family `layout`, K20, worker 16)

Status: bench built and play-checked, stills looked at. Not committed. Tests written, not run: `tests/layout-bench.test.mjs` (`node --check` only).

## Files
- `game/src/ui/benches/layout.js`, `layout.css` (new, `ly-` classes, tokens only). `benches/index.js`: one import, one entry. `game/index.html`: one `<link>` after `attention.css`.
- `game/i18n/en.json`: 46 new `layout.*` keys.
- `content/ch2-key-points.json`: `rules` entry K20 (5 bullets, all lines `[596, 596]`, `check-key-points.mjs` 0 problems). `data/ch2/key-points.json` is not regenerated (lead, at merge); until then the K20 ruling shows the statement as its one bullet.
- `tools/stills.mjs`: layout block (bench, probe, ruling, a plain variants review draw, a counter-case review draw) plus a seed finder at the top.
- Play check `BF/.logs/bench-layout-playcheck.mjs` (port 5426); lean stills script `BF/.logs/bench-layout-stills.mjs`; stills `BF/agent-book-game/qa/shots/bench-layout/`.

## How the bench works
Two views in one plugin, chosen by the case shape.
- Order (`items`): the strip of slips, each with a scope edge colour and the scope word, position number badge. Tap a slip to pick it up (`pick:slip:<pos>`), tap the place it should take (`move:<from>:<to>`, the others shift), tap its own place or Put down to cancel. Desktop: one row of cards; phone: seven 44 px rows. Build `{order}` starts as the case gives it. The strip is the build, so the probe reads it as it stands: reuse per changing scope (workspace, user, session, turn) as "N of 7 slips stay shared" with a seven-cell bar. Never the key.
- Variants (`fieldsBeforeSharedContent`): the case's own lane (read only), a dashed test lane where field slips cross the shared block (`pick:field:<name>`, then `put:before|after` on the empty slot; the lane always keeps the case's field order), and the shelf dial. Probe = the test lane: "Fields before the shared block: x, y. Shelves the cache keeps: N." The engine refuses a lane equal to the case (`same`, no lamp). The dial is five odometer wheels (`wheel:<place 4..0>:<1|-1>`, wrapping 0-9, so 20736 = 12^4 is reachable) and starts as five dashes (unset); a first tap starts from 0. `wheel` returns `'same'`, so a probe slip stays while the player dials.
- Build `{order}` or `{before, shelves}`. `engineBuild` sends `before` always and `prefixVariants` only when the dial is placed (1 and 0 are real answers).
- `tags`: `send`, order `move` and `wheel` use `actionTags` on the build as it would sit (order move: violate while a slip sits ahead of a more stable one). Field placement has none (probe only).
- `maxProbes: 3` (build bench). `effects`: ruling lines show K20's numbers, order: per scope "your order keeps N, the key keeps M" (plus a tie line when only the order inside one scope differs); variants: "you set N, the key counts M" and the product line (`2 × 2 × 2 = 8`) or "no field before the shared block".
- `after`: keeps the capsule scroll and focus (`data-ly` keys) and scrolls the probe note into view.
- Counter-cases (odd seeds) are variants with large option counts (up to 12 x 12 x 12 x 12) or no field before the block; both draw through the variants view.

## Checks (logs `BF/.logs/bench-layout-*.log`)
- `tools/check.mjs`: 46 files, 0 failed. `ga spec-check ... --lint`: contract well formed. `check-engine.mjs layout`: keys 5/5, seeds 200/200, 0 mismatches. `check-key-points.mjs`: 0 problems.
- Play check (fresh profile with S001-S024 done, `?hook=1`, jump to S025, 1280x800, no console errors): `layout-order` (a move tagged `K20:violate`, a probe burns a lamp 3 to 2 and shows reuse per scope, a wrong commit burns a lamp, ruling lines, retry case `layout-s547495619-retry` played with the key build, `K20:follow`), `layout-variants-book-three-before` (untouched lane refused `same`, lamps stayed 3; a field moved after probed = 4 shelves, lamp burnt; a dial of 1 tagged `K20:violate`; 8 accepted, 2 stars), `layout-variants-moved-after` (key 1 accepted), then S026 (the `soon` card, no plugin yet), `best.layout` 1. Four review draws (large options before the block, none before, long order of 8 slips, four-field variants) drew at 1280x800 and 390x844 without horizontal overflow and played with the key build.
- Stills at both sizes (11 opened or measured): the order bench held (390), moved and probed (1280), ruling, variants and counter-case review draws (1280 and 390). Fixes after the first look: the probe note vanished when the dial was turned (the wheel now keeps the slip).

## Items for other owners
- `tools/stills.mjs` stops before my block in a clean checkout: line 81 reads `.sheet .controls` on the S001 key-points screen and gets `null` (the reading sheet no longer has that class). Pre-existing, not mine; my block is in the file but was run only through the lean copy `BF/.logs/bench-layout-stills.mjs`.
- Machine: a Playwright run with `?hook=1` leaves `localStorage` empty after `jump` (the save lives in memory); read `__abg.state()` for `done` and `best`.
- `data/ch2/key-points.json` needs regeneration (`tools/build-data.mjs`) for the K20 bullets.
- Drag is not wired (tap-pick, tap-drop only; the shared drag helper is later).
- Phone: the variants capsule is about 800 px of content in 352 (case lane, dial, test lane, note); the hint and the Send lever stay in view under it. Desktop variants scroll about 40 px.

## Cut / defaults
- The ghost queue of three waiting customers (concept cut-first item 3) is not built; the probe's per-scope reuse bars stand in for it.
- No token counts in the cases, so reuse is counted in slips (engine default).
- The scope order is not shown (it would be the answer); each slip carries its scope word and colour only.

## Strings added
46 keys, prefix `layout.` (board, count, stripAria, hint.*, held.*, slipAria, putDown, dropAt, scope.*, real, copy, shared, sharedNote, zone.*, empty, options, fieldAria, putDownField, slotText, slot.*, dial*, wheelUp/Down, none, probeNone, probe.*, refused.*, rule.*).
