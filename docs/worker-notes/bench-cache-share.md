# Worker notes: bench-cache-share (Spec 3 to 5, worker 14, S021)

Status: bench built and play-checked. Not committed. Tests written, not run: `tests/cache-share-bench.test.mjs` (`node --check` only).

## Files
- `game/src/ui/benches/cache-share.js` (new): plugin `{init, legal, act, tags, engineBuild, desk, maxProbes: 1, effects, after}`; `benches/index.js`: one import, one entry (`'cache-share'`).
- `game/src/ui/benches/cache-share.css` (new, `sh-` classes, tokens only); one `<link>` after `run-loop.css` in `game/index.html`.
- `game/i18n/en.json`: 44 new `share.*` keys. `content/ch2-key-points.json`: `rules` entry K17 (6 bullets, lines 572 and 574); `check-key-points.mjs`: 0 problems.
- `tools/stills.mjs`: `shareStills()` (bench, probe, ruling, review draw) plus `--only=share`; the `jump` helper now clicks the room card's Continue; the S001 key-points note no longer aborts the run (see "Items for other owners").
- Play check: `BF/.logs/bench-cache-share-playcheck.mjs` (port 5424). Stills: `BF/agent-book-game/qa/shots/bench-cache-share/` (`node tools/stills.mjs <out> 5424 --only=share`).

## How the bench works
- Build `{cachePercent, hitPercent, cached, stamps}`: the two needles start `null` (shown as a dash), `cached` and `stamps` are the test stack (a clone of the run, `stamps` null when the run has no receipts). `engineBuild` drops unset needles and always sends `copy` (`cachedTokens`, and `requestsWithHit`, `requestsWithMiss`, `requests` when there are receipts), so an untouched copy is refused as `same` (no lamp).
- Needles: `needle:cache|hit:<-10|-1|-0.1|0.1|1|10>` buttons (44 px), clamp 0 to 100, one decimal; first tap from unset starts from 0, so a placed 0 is a real reading. The Hit gauge and every Hit move exist only when the case has receipts (`'requests' in c`); `share-sliding-window` shows the Cache gauge and the note "No receipts came with this run".
- The run (solid tray): input and cached token totals, receipts as stamped slips (hit check, miss cross, blank dashed; glyph plus word). The data has totals only, so the stack is drawn hits, then misses, then blanks.
- Test stack (dashed tray): `cached:<-1000|-100|100|1000>` slides the copy's cached total (clamped 0 to input); tools `pick:hit|miss|blank|remove`, then `put:<tool>:<i>` on a receipt (tool stays in hand until `cancel`; `remove` keeps at least one receipt; a stamp equal to the current one is not offered); Probe button in the tool row. After a probe the note shows the copy's own Cache% and Hit% on two mini gauges (`consequence`, never the real answer). A refusal shows `share.refused.same|invalid`, "No lamp burnt".
- `act` returns `true` (arrangement changed), `'same'` for pick up, cancel and a clamped move, `false` for a foreign id. Note: `game.js` still wipes the probe on any truthy result, so until the machine tests for `'same'` a pick or cancel also wipes it.
- `tags`: needle moves and `send` use `fam.actionTags` on the build as it would sit (`K17:violate` for Cache% on the Hit% reading or Hit over all requests; `K17:follow` on the key); test-stack moves carry none.
- `effects` (ruling only): Cache% and Hit% each right or wrong with the key and its reason ("768 cached of 7,567 input tokens", "2 hits and 0 misses counted; 1 blank left out", "no receipts, so no Hit%"). `requestsWithoutVerdict` is not sent, so it is not listed.
- Review draws: odd seed = counter-case (hits, no misses, blank receipts, Cache% 5 to 15); same layout, drawn by the same desk (`style-share-review-*`).

## Checks (logs in `BF/.logs/bench-cache-share-*.log`)
- `tools/check.mjs`: 45 files, 0 failed. `ga spec-check .worktrees/bench-cache-share/agent-book-game --lint`: contract well formed. `check-engine.mjs cache-share`: keys 3/3, seeds 200/200, 0 mismatches.
- Play check (fresh profile with every required step before S021 saved as done, 1280x800, no console errors): wrong commit (Cache needle on 100) burned a lamp (3 to 2) and returned `cache-share-s547495619-retry`; untouched copy refused `same` (lamps stay 2, probes 0); a slid copy probed (Cache% 18.8 on the copy, lamps 1); key builds accepted on the retry (Cache 7, Hit 100), `share-kimi-reordered` (3.4 / 100), `share-sliding-window` (67.9, no Hit gauge, no stamps offered, untouched copy refused); then S022 (read) opened, `done` holds S021, `best.cache-share` 1.
- Stills at 390x844 and 1280x800 (8): bench, probe, ruling, review counter-case. Fixed after the first look: the probe note clipped the desktop capsule (Probe button moved into the tool row, the two readings side by side; capsule now 324/324 in the probe state); `5` blank receipts wrapped on phone (receipt 58 px). Layout notes: 0 text nodes under 14 px at both sizes. Phone capsule scrolls (738 px of content in 352): the first screen shows the run and the Cache% gauge with its buttons, the Hit% gauge and test stack are one scroll down, Send stays in view.
- `ga shots` (once): `qa/shots/path-000.png` and `path-006.png` (default path: S001 reopened); it does not reach S021, so the bench is covered by the stills and the play check.

## Items for other owners
- `tools/stills.mjs` (earlier stills, not mine): a room card ("Continue") now covers the S001 reading screen, so the old S001 note and `.sheet .tab.back` click fail; I made the note non-fatal and the `jump` helper dismisses the card, but the full run (without `--only=share`) was not re-run past the reading stills.
- `data/ch2/key-points.json` has no K17 `rules` entry until the lead runs `tools/build-data.mjs`; until then the ruling shows the K17 statement as its one bullet (`style-share-ruling-*`).
- `game.js`: honour the `'same'` return of `act` (keep the probe slip on pick up and cancel); today any truthy value wipes it.
- Drag for the stamps is not wired (no shared drag helper yet); tap-pick then tap works and is keyboard reachable.

## Open issues
- The Hit% needle on a copy with no verdict at all (every receipt blank) reads "none" on the mini gauge; the UI can reach it by restamping hits to blank.
- Tests not run (`node --test tests/cache-share-bench.test.mjs` at the next test phase; needs `tools/build-data.mjs` first).
