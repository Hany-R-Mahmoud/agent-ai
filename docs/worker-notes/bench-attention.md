# Worker notes: bench-attention (worker 13, S014, K11)

Status: bench built and play-checked; stills opened at both sizes; `ga shots` not run (see Remaining). Not committed. Tests written, not run: `tests/attention-bench.test.mjs` (`node --check` only).

## Files
- `game/src/ui/benches/attention.js` (new): plugin `{init, legal, act, tags, engineBuild, desk, maxProbes: 1, effects, after}`; `benches/index.js` has one import and one entry (`attention`).
- `game/src/ui/benches/attention.css` (new, `at-` classes, tokens only); one `<link>` after `run-loop.css` in `game/index.html`.
- `game/i18n/en.json`: 52 new `att.*` keys. `content/ch2-key-points.json`: K11 `rules` entry, 6 bullets on L482-501 (`check-key-points.mjs`: 0 problems; `build-data.mjs` not run, so the ruling shows the K11 statement until the lead regenerates).
- `tools/stills.mjs`: attention section after the run-loop one (`att-bench`, `att-probe`, `att-ruling`, `att-counter`, `att-matrix`). Not exercised through that script (see Items); the same code ran from `BF/.logs/bench-attention-stills.mjs`.
- Play check: `BF/.logs/bench-attention-playcheck.mjs` (port 5423). Stills: `BF/agent-book-game/qa/shots/bench-attention/style-att-*-{1280x800,390x844}-en.png`.

## How the bench works
- One plugin, three kinds picked by `kindOf(c)`. Build: mask `{masked: int[], copy: {query}}`; weights `{missing, copy: {weights, bead}}` (hundredths, `null` = dash); matrix `{mark, copy: {firsts, touched}}` (ten-thousandths).
- Mask: tap-pick `pick:shutter`, then `shut:<i>` toggles a shutter on a block (the tool stays in hand); the query lamp on the real row sits on `c.query` (a back-pointing beam icon, no block lit). `masked` is always sent, so an untouched row is "all open" (right for the odd-seed query-last counter-case). Test lane: `pick:query` then `query:<i>` moves the lamp on a copy row (starts on the real query: refused `same`); the probe lights the beam, dark blocks are dashed.
- Weights: `bead:<±10|±5|±1>` hundredths on the real row; test lane holds a seeded stock row (differs from the case in 3 or more entries, one gap) with its own `cbead:` bead; probe shows a rod against the 1 mark (no digits; bar runs to 1.5).
- Matrix: gauge = four digit places (`gauge:<±1000|100|10|1>`), needle track under it. Test lane = seeded stock lower-triangular matrix; `row:<i>:<±1>` changes a row's first weight by 0.1 (row 0 fixed at 1); the probe shows the copy's gauge reading.
- The copy is sent only after the player changed it (weights: bead placed; matrix: a row stepped). Untouched copies are refused by the engine (`invalid` or `same`), no lamp burnt; notes under the lane say so.
- `act` returns `true` on a change, `'same'` for pick, cancel and a clamped step, `false` for foreign ids. `tags`: `send`, `bead:*`, `gauge:*` use `fam.actionTags`; shutter and copy moves carry none.
- `effects` (ruling): mask = one line per block (state and right or wrong, K11), weights and matrix = one line with what was set, the key, K11. Probe slip lines are also returned (the desk draws its own note).

## Checks (logs in `BF/.logs/bench-attention-*`)
- `tools/check.mjs`: 44 files, 0 failed. `ga spec-check .worktrees/bench-attention/agent-book-game --lint`: well formed. `check-engine.mjs attention`: 5/5 keys, 200/200 seeds, 0 mismatches.
- Play check (fresh profile with S001-S013 done, 1280x800, no console errors): untouched copy refused (`invalid`, lamps 3); a bead on the copy burnt a lamp and showed the rod; a wrong commit burnt a lamp and returned `attention-s547495619-retry` (a mask), solved by the UI; `att-mask-1`: look-ahead build tagged `K11:violate`, same-query copy refused (lamps 3), query probe lit blocks 1 to 4, key build 2 stars; `att-sink`: matrix probe 0.8333, key build ok; S014 done, next step S015, `best.attention` 1. Four review seeds (query first on 6 tokens, query last on 8, a 7-row matrix, an 8-token hidden weight) drew and took the key build at both sizes with no page overflow.
- Stills opened (8 at 1280 and 390: probe both sizes, bench 1280, counter-case 1280 and 390, matrix 1280, ruling 390). Fixed after the first look: the real row and test lane both reserved a lamp slot (now mask only), the bead's label stacked above its buttons on desktop (now beside), the matrix and its copy stacked to 913 px (now side by side on desktop, 534 px).

## Items for other owners
- `tools/stills.mjs` stops at line 69 on this tree: `.sheet .controls` is null on the S001 key-points screen (the pager changed). The attention stills could not run through it; the S001 note needs a fix by its owner. My section is after the run-loop part.
- K11 key points need `node tools/build-data.mjs` (content file is done); until then the ruling shows the statement (`style-att-ruling-390x844-en.png`).
- Machine: `act` in `game.js` still wipes the probe on any truthy result, so `'same'` (pick up, cancel, clamped step) also wipes the slip. The brief's rule 2 (keep the probe on `'same'`) needs `plug().act(...) === true` there.
- `__abg.jump('S014')` does not mark S001-S013 done; with a bare profile the walk after S014 goes to S001. The play check seeds the save with S001-S013 done instead.
- Drag is not wired (tap-pick then tap only). Number keys `att.*` are English only.

## Remaining
1. `npx ga shots .worktrees/bench-attention/agent-book-game` from BF once, open opening, mid-play and result (the default path does not reach S014, so low value).
2. Phone: the capsule scrolls (roll rows, dials, then the test lane; matrix of 7 rows is 1017 px in 352). The send lever stays reachable. If that reads as a dead end, move the probe into the first lane.
3. Run `tests/attention-bench.test.mjs` at the next test phase.
4. Mask copy only moves the query; "one more row lit" for the matrix is not built (the engine has no such what-if, see eng-attn-share notes).
