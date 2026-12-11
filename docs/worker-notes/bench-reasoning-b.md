# Worker notes: bench-reasoning-b (S026 prefix-binding, part b)

Status: bench built and play-checked, stills opened at both sizes. Not committed. Tests added to `tests/reasoning-bench.test.mjs` (written, `node --check` only, not run).

## Files
- `game/src/ui/benches/reasoning-binding.js` (new): the edit and trim kinds (`init`, `engineBuild`, `legal`, `act`, `tags`, `effects`, `probeLines`, `spec`). Imported by `reasoning.js`; no new `<link>` and no `benches/index.js` change (the family is already registered).
- `game/src/ui/benches/reasoning.js`: dispatch on the case kind (`isPassback`) or on the build shape (`bind.is(build)`: `result` or `allowed` key). The desk is now one function for both parts: `passbackSpec(game)` (part a's panels, unchanged look) or `bind.spec(game)` give the labels and the three panel bodies. The "not built yet" card (`think.later`) is no longer drawn; the key stays in `en.json` unused.
- `game/src/ui/benches/reasoning.css`: part b block appended (`th-tape`, `th-run`, `th-pin`, `th-blk`, `th-set`).
- `game/i18n/en.json`: 56 new keys, all `think.bind.*`.
- `content/ch2-key-points.json`: `rules` entry K23 (6 bullets, lines 602, 604, 606; `check-key-points` 0 problems; `build-data.mjs` not run, so the ruling still shows the K23 statement until the lead regenerates).
- `tools/stills.mjs`: `bind-*` stills added to `thinkStills` (`--only=reasoning` runs S016 and S026 stills), plus `bindSeeds` (odd review seeds: an append edit, a start trim).
- `tests/reasoning-bench.test.mjs`: the old "no moves until part b" test replaced by five S026 tests.

## How the bench works
- Edit case. Build `{invalidated: null | ['T3', ...], result: door | null, copy: {change}}`. Panel 1 (packed capsule): a tape of eight frames in tape order (system, tools, m1..m5, end), four per line; the case's pin is marked on its frame; each message frame has its waxed block T under it as a button (`crack:Tn`, toggles, `aria-pressed`). Pick up the capsule (`pick:capsule`), then a door on the wall (`door:ok|error_400|discard_invalidated_and_continue`). The wall carries a plate for `prefixMismatchBehavior` (stop sign text for `error`, broom for `discard`), so a system edit and a tools edit can be told apart. Panel 2 (test lane): the copy tape with the pin as buttons (`pin:<name>`, eight of them); the copy's blocks are display only and show cracks after a probe (the copy's own cracks and door, never the real answer). `engineBuild` leaves unset parts out (wrong); a door placed with nothing cracked sends `invalidated: []`.
- Trim case. Build `{allowed: bool | null, copy: {removed}}`. Panel 1: the rack, `removed` blocks drawn as dashed cut slots (not movable). `pick:rack`, then `tray:yes` (accepted) or `tray:no` (refused). Lane: five block buttons `cut:Tn` toggle a cut on the copy (copy starts as the real cut, so an untouched probe is refused `same`).
- `act`: pick, cancel and a drop where the piece already sits give `'same'`; block taps, cuts and pin moves give `true` (pin onto the same pin: `'same'`). Tags only on door, tray and `send` (taps and lane moves carry none). `maxProbes` 1. Ruling lines: edit "Cracked blocks: ... Right/you chose X; the edit cracks Y (K23)" then "Door: ..."; trim "Tray: the refused tray. Right (K23)." Probe slip: edit "The copy is edited at message 3. Cracked blocks: T3, T4, T5." plus the door's effect; trim "The copy cuts: ... Kept: ..." plus accepted or refused.
- Review draws (odd seed): an `append` edit (no cracks, door ok) and a start trim (one kept run) both render with the same controls; 12 review draws and the 10 data cases drawn in the play check.

## Checks (logs in `BF/.logs/`)
- `tools/check.mjs`: 55 files, 0 failed. `ga spec-check ... --lint`: contract well formed. `check-engine.mjs reasoning`: 19/19 keys, 400/400 seeds, 0 mismatches. `check-key-points`: 0 problems.
- Play check `bench-reasoning-b-playcheck.mjs` (log `bench-reasoning-b-play.log`; port 5495, 1280x800, no console errors, no engine patch via `page.route`): part 1 S016 replayed (untouched copy refused, paid probe, wrong commit with `-retry` draw, Qwen case) reaches S017. Part 2 fresh profile with S001-S025 done opens S026: case 1 `bind-edit-system` untouched copy refused (lamps stay 3), end-pin copy probed (lamps 2, "Cracked blocks: none"), key build wins with 2 stars; case 2 `bind-edit-m3` with only T3 cracked is wrong (K23:violate path), burns a lamp, Continue draws `reasoning-s547495619-retry` (a trim), key tray wins; case 3 `trim-drop-middle` untouched copy refused, copy with T1 also cut probed (refused tray), refused tray wins; `done` has S026, `best.reasoning` 2, next step S027. All 22 prefix-binding cases (10 data, 12 review draws: 4 append edits, 9 start trims) drawn: every lane control changes the copy, controls match the kind, the key build gives `K23:follow`, a wrong door or tray never does. Tap targets at least 44 px (lane pin and block 61 px wide).
- Stills `BF/agent-book-game/qa/shots/bench-reasoning-b/` (`style-bind-bench`, `-held`, `-probe`, `-ruling`, `-counter-edit`, `-counter-trim`, each at 390x844 and 1280x800). No text under 14 px. Desktop capsule 342 of 324 px (18 px scroll), counter edit 438 of 324 (probe note under the lane); phone edit 951 of 341, trim 554 of 352 (panel 1, then the lane, then the wall scroll inside the capsule; hint and Send stay below it).
- Fixed after the first look: "system" was clipped by the pin icon (pin cells are now a column, 16 px icon above the label); the tape was too tall on desktop (blocks 48 px, cloud and name on one line).

## Items for other owners
- `build-data.mjs` must run at merge for the K23 bullets on the ruling (`game/data/ch2/key-points.json`).
- Port: the brief's 5410 + 22 = 5432 is the machine's Postgres, so my runs used 5495 (not touched).
- `__abg.jump('S026')` scratch saves finish into S017 (the first undone step), not S027; the play check therefore starts from a real fresh profile with S001-S025 done.
- `tools/stills.mjs` still carries part a's `page.route` patch of `const family = tag ?? 'passback';`; the engine no longer has that line, so the patch is a no-op the lead can delete.
- Part a's note item "ruling lead rule" is not an issue here: S026 cases list only K23.
- Phone: panel 1 shows the waxed blocks partly below the capsule's fold (scroll inside the capsule). A shared pager or a taller capsule on phone (`style.css`, not mine) would remove it.

## Remaining
1. Open the `ga shots` output once it finishes (`BF/.logs/bench-reasoning-b-shots.log`); its default path (start, done, open:S001) does not reach S026.
2. Run `tests/reasoning-bench.test.mjs` at the next test phase.
