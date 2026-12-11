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
- status-cost (S061, K38): part b. Now `legal` returns no moves and the desk shows a card "This bench is not built yet. Come back later."; Send commits an empty build (wrong, burns a lamp). The lead should not merge part a ahead of part b into a profile that has to pass S061, or should gate S061 as `soon` until part b merges.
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
