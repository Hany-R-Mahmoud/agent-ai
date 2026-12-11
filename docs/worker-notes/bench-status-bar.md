# Worker notes: bench-status-bar, part a (S056 call-count; worker 27)

Status: part a built and play-checked. Not committed. Tests written, not run: `tests/status-bar-bench.test.mjs` (`node --check` only). Part b (S061 status-cost, K38) is the next owner of `benches/status-bar.js`.

## Files
- `game/src/ui/benches/status-bar.js` (new): plugin `{init, legal, act, tags, engineBuild, desk, maxProbes: 3, effects, after}`, `kindOf` exported (`count` | `todo` | `cost`, by the case's fields, same split as the engine). `status-bar.css` (new, `st-` classes, tokens only), one `<link>` after `prompt-rules.css` in `game/index.html`, one import and one entry in `benches/index.js`.
- `game/i18n/en.json`: 45 new `stat.*` keys at the end of the file.
- `content/ch2-key-points.json`: `rules` entries K35 (6 bullets, L884-934 and L991) and K37 (4 bullets, L983). `check-key-points.mjs`: 0 problems. K36: none, see below.
- `tools/stills.mjs`: `statusStills`, behind `--only=status`.

## How part a works
- Build `{dockets: [{peg, merged} | null per event]}`, all `null` at the start; nothing is counted until the player probes. `engineBuild` sends it as is.
- Moves: `pick:<i>` (a docket in the spike; tapping the held one again is `cancel`), `put:<merchant>` (the docket stands as its own docket on that peg), `merge:<j>` (drop onto docket j on the board: same call id, earlier, standing alone). Merge is legal only while its root is placed; moving or merging the root settles dependants (a merged docket follows its root's peg, or goes back to the spike). A retry placed alone shows an "own execution" chip. All 44 px, keyboard reachable, `data-ga-action`.
- Probe (3 lamps, button in the probe bar, disabled until something is placed): the board as the pegs print it, the engine's `statusLines` and one gate line per merchant. Never the key. `act` returns `'same'` for pick, cancel and a drop that changes nothing, so the slip stays.
- Ruling: one line per merchant (the count the board reads against the key and the gate), then K35 and/or K36 lines from `actionTags` violate tags. K35 bullets come first (case `rules[0]`); K36 shows its statement (no key points, see below).
- Ticket: limit per merchant, what the limit counts (`budgetCounts`: calls or executions) and the case's `eventMeaning` legend. The question is on the customer slip.

## Other kinds (part a's only STEPS = S056)
- TODO stamp (K37, `todo-valid`/`todo-invalid` and the generator's even-seed draws, which include retry draws after a wrong commit in first pass): built interactive in every phase, not read-only, because a retry draw can be a TODO and a read-only desk would be a dead end. Pick the status docket, drop it on an accept or refuse socket (`{valid}`); no probe button (consequence is `null`).
- status-cost (S061, K38): was part b's; the "not built yet" card is gone, see "Part b" below (the history of part a alone: `legal` returned no moves, Send committed an empty build).
- Part b: add the cost kind in the same file or `status-bar-cost.js` imported by it; `init` already returns `{}` for cost, `engineBuild` passes it through, and `desk` has the `else` branch to replace.

## Checks (logs in `BF/.logs/bench-status-a-*.log`)
- `tools/check.mjs`: 58 files, 0 failed. `ga spec-check .worktrees/bench-status-a/agent-book-game --lint`: contract well formed. `check-engine.mjs status-bar`: 11/11 keys, 400/400 seeds, 0 mismatches.
- Play check (`BF/.logs/bench-status-a-playcheck.mjs`, fresh profile, 1280x800, port 5437, `?step=S056`): the three first-pass cases with the key build (xfinity 3/3 gate shut, duplicate merged 2/3 gate open, retry counted by executions 3/3), one probe burning a lamp and printing the board, a no-change placement keeping the probe slip, S056 done with `best['status-bar']` 2, an empty commit burning a lamp (3 to 2) and returning `status-bar-s547495619-retry`, a TODO retry draw rendered and answered right, a review counter-case (`status-bar-s506992619-review`, 9 dockets, merges) played right. 0 console errors. No what-if, so no refused-copy check. The first pass was played in a solo run: it ends `finished`, it does not walk on.
- Stills `BF/agent-book-game/qa/shots/bench-status-a/` (both sizes): `status-hand`, `status-bench`, `status-probe`, `status-ruling`, `status-todo`, `status-review`. Opened: hand (390), probe (1280), review (390). Look notes: phone first screen shows the ticket, the dockets and the peg (the first screen says what to do); in the 9-docket review the board is below the fold (scroll; Send stays in the lower row); no text under 14 px; the long count hint wraps to 5 lines on phone in the review case.

## Items for other owners
- K36 key points: `knowledge-rules.json` section is "Chapter 2, answer 4", which has no `L` range, so `tools/check-key-points.mjs` rejects any bullet for it (the ranges list is empty). The ruling shows the K36 statement as its bullet. Fix: let the checker take a reference-answer range for K36 (answers file `data/book/reference-answers-ch2.md` lines 19 to 21 hold the duplicate-notice and retry text) or give K36 an `L` section.
- Lead regenerates `data/ch2/key-points.json` (`tools/build-data.mjs`) at merge; until then the ruling shows the K35 statement as one bullet.
- `refusal` is not defined for the engine (contract), so the machine lets `probe` on a TODO docket burn a lamp for a `null` consequence (the desk shows no probe button there, only `__GA__` legalActions list it). Optional engine change: `refusal(c, build)` returning `'nothing'` when `kindOf(c)` is `todo` or nothing is placed.
- Review draws with many events (9 dockets in the counter-case, up to 15) take two taps each; no drag helper yet. Dockets stay in the spike list (dimmed) when placed, so a mistake is fixed by picking the docket again.
- `ga shots` default path (start, done, open:S001) does not reach S056; the bench is covered by `stills.mjs --only=status` and the play check.

## Strings added
45 keys with the prefix `stat.`: ticket, facts, basis, event words, spike and board labels, docket and peg labels, drop slot, hints (count, todo, cost), held lines, probe none, gate open and shut, ruling lines (right, wrong, unset, K35, K36, TODO right and wrong), TODO sockets, "not built yet".
- Not done: `npx ga shots .worktrees/bench-status-a/agent-book-game` was started in the background and had not finished (empty log `BF/.logs/bench-status-a-shots.log`) when this worker stopped at the tool cap; run it once and open its opening, mid-play and result images. Also not opened: the 1280 and 390 `status-todo`, `status-ruling`, `status-bench` and the 1280 review stills.

# Part b (S061 status-cost, K38; worker 28, bench-status-b)

Status: built and play-checked. Not committed. Tests written, not run: `tests/status-bar-cost-bench.test.mjs` (`node --check` only). S061 now has no `soon` phase and no "not built yet" card; part a's S056 play check passes again on this worktree.

## Files
- `game/src/ui/benches/status-bar-cost.js` (new): the cost kind `{init, legal, act, tags, engineBuild, effects, desk}`. `status-bar.js` imports it and dispatches by `kindOf(c) === 'cost'` in `init`, `engineBuild` (by the build's `cheaper` key), `legal`, `act`, `tags`, `effects`, `desk`; `maxProbes` is now a function of ctx (1 for cost, 3 for call-count and TODO). The `else` card branch and `stat.later` are gone.
- `status-bar.css`: `.st-later` removed, a `.sc-` block appended (all under the capsule's own `.capsule.st.sc`; no global `.pile` or `.hint`: the hint is a `p.sc-hint` inside the capsule, with its own cancel button). No new `<link>`.
- `game/i18n/en.json`: `stat.later` removed, `stat.hint.cost` reworded, 34 new keys `stat.cost.*`.
- `content/ch2-key-points.json`: `rules` K38 (6 bullets, L965 to L973); `check-key-points.mjs` 0 problems.
- `tools/stills.mjs`: `statusCostStills` behind `--only=status-cost`.

## How it plays
- Build `{cheaper, replaceCost, appendCost}`, each `null` at the start (dials show a dash, never 0; 0 is a real answer when R = 0). `engineBuild` drops the nulls.
- Moves: `pick:chip` / `cancel`; `put:replace` (old spot on the tape), `put:append` (tail), `put:equal` (the pivot, break-even); `dial:<field>:<step>` with steps 10000, 1000, 100, 10, 1 and 0.05, plus and minus (12 buttons per dial, 44 px). 0.05 is the finest step because alpha is on a 0.05 grid, so both costs are too (shortcut: a case with a finer alpha needs a finer step). Dial range 0 to 300,000 (draws top out near 220,000).
- Ticket: S, N, alpha and R as read-only figures, plus the unit line. Probe: one lamp, `consequence` only: "The till for <lane> prints an extra <cost>." (the cost of the lane the chip sits in, never the other lane, never the key); no probe while the chip is unplaced or on the pivot.
- Ruling: three lines (replace cost, append cost, cheaper lane), each right or wrong with K38; key points (6 bullets) come from the K38 `rules` entry once the lead regenerates `data/ch2/key-points.json`.
- `status-cost-long-status`: replace is right (3420 against 9500), append is the trap and tags `K38:violate`; `knowledge.json` K38 verification wording is still the engine note's open issue (not mine to edit).

## Checks (logs `BF/.logs/bench-status-b-*.log`)
- `tools/check.mjs`: 63 files, 0 failed. `ga spec-check .worktrees/bench-status-b/agent-book-game --lint`: well formed. `check-engine.mjs status-bar`: 11/11 keys, 400/400 seeds, 0 mismatches.
- Play check `bench-status-b-playcheck.mjs` (fresh profile, 1280x800, port 5438, `__abg.jump('S061')`): the three first-pass cases with the key build (book 450 append, long status 3420 replace, break-even on the pivot), probe on the first two (lane till printed, lamp 3 to 2), commit to a ruling each, S061 done with `best['status-bar']` 2 and the machine walked on (to S001, the first unfinished required step of the scratch profile); a review counter-case (`status-bar-s506992619-review`, append wins) with the wrong lane: ruling with three lines, lamps 3 to 2, new seed `status-bar-s547495619-retry`, then the key build right; a fresh dial shows a dash; 0 console errors. No what-if, so no refused-copy check.
- Part a re-run (`bench-status-b-s056check.mjs`, copy of part a's script): all ok, 0 console errors.
- Stills `BF/agent-book-game/qa/shots/bench-status-b/` (both sizes): `statuscost-hand`, `-bench`, `-probe`, `-ruling`, `-review`. Opened: bench 1280, hand 390, probe 1280, probe 390. Look notes: no text under 14 px; on phone the ticket, the held line, the chip, the tape and the pivot fill the first screen and the dials follow by scrolling (Send stays in the lower row); on 1280x800 the capsule scrolls (the dials and probe bar sit below the fold, as in part a's review case). The probe slip was only checked in the scrolled state.

## Not done / items for other owners
- `npx ga shots .worktrees/bench-status-b/agent-book-game` was not run (cap); its default path does not reach S061 anyway.
- Not opened: `statuscost-ruling` and `statuscost-review` stills (both sizes), and the 390 bench still.
- Lead: `data/ch2/key-points.json` regenerates from `content/ch2-key-points.json` (`tools/build-data.mjs`) at merge; until then the ruling shows the K38 statement as one bullet.
- Lead: K38 `verification` line in `design/knowledge.json` still says replace-by-habit is the trap on `status-cost-long-status` (it is the append lane there). Engine notes already list it.
- No `refusal` is needed: a probe with no lane placed is `null` and the desk disables the button (only `__GA__` legalActions can still send `probe`, which burns a lamp for `null`, same note as part a).
