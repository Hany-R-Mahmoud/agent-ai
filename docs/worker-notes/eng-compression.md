# Worker notes: eng-compression (Spec 5, engine only)

Status: done. Engine only, no UI. Not committed. `engine/index.js` is not edited: the lead registers `compression` (import `* as compression from './families/compression.js'`).

## Files
- `agent-book-game/game/src/engine/families/compression.js` (new): `solve`, `generate`, `ruling`, `consequence`, `check`, `actionTags`, plus `kind(c)`, `roundHalfUp`, and the constants `ACTIONS`, `ACTION_LIST`, `MECHANISMS`, `SITUATIONS`, `FACT_PARTS`, `FAILURE_PATH`.
- `tests/compression.test.mjs` (written, not run; `node --check` only).
- This file.

## Checks (logs in `BF/.logs/eng-compression-*.log`)
- `tools/check-engine.mjs compression`: answer keys 17/17, oracle seeds 400/400 (200 per tag: `compress-trigger`, `compress-keep`), seed checks ok, 0 mismatches. `check-engine.mjs` works on this family as is.
- `tools/check.mjs`: checked 33 files, 0 failed.

## One family, two benches, seven case shapes
`kind(c)` follows the oracle's dispatch. Answer keys are the oracle's minus `id`.

| Bench (step, tag) | Shape (`kind`) | Case fields | Answer |
|---|---|---|---|
| S068 `compress-trigger`, route bench, 1 probe | `threshold` | `budget, thresholdShare, latestRequestInput` | `{threshold, compress}` |
| | `usage` | `budget, thresholdShare, requestInputs[]` | `{cumulative, cumulativeTriggers, latestTriggers}` |
| | `tagged` | `toolResults[{id, tagged}]` | `{summarizeTogether: id[]}` |
| | `ratio` | `processedChars, originalChars` | `{ratioPercent}` (half-up, 1 place) |
| S070 `compress-keep`, build bench, 3 probes | `keep` | `items[]` | `{actions: {item: action}}` |
| | `layer` | `situation` | `{mechanism: 1..5, name, also?}` |
| | `fact` | `fact{person?, time?, action?, organization?}` | `{missing: part[]}` |

## Bench contract: the build object
`check(c, build)` returns `{ok, answer, fields}`. `fields` says which field is right (for `keep`, `fields.actions` is one boolean per item). A field left unset is wrong, never a default; send a field only after the player placed it. The build is read per shape:

- `threshold`: `{compress: bool}` = the press handle pulled (`true`) or held (`false`). The 80% line is painted, so `threshold` is not placed; if the bench sends `threshold` it is compared with the key.
- `usage`: `{cumulative: number, cumulativeTriggers: bool, latestTriggers: bool}` = a number tile placed on the running-total dial, and one handle per gauge (running total, latest request), each pulled or held.
- `tagged`: `{summarizeTogether: id[]}` = the jar ids dragged into the press, any order, each once. An id not in the case makes the build wrong. `[]` (press nothing) is a real answer when every jar is tagged.
- `ratio`: `{ratioPercent: number}` = a dial; read at the answer's precision (one decimal, half-up), so a slider float counts as its tenth.
- `keep`: `{actions: {<item>: <action>}}`, `action` one of `ACTION_LIST` (seven values, below). An item left out is wrong.
- `layer`: `{mechanism: 1..5, also?: true}` = the situation card dropped on one of five mechanism slots; for the failing-repeatedly case also pin the failure-path card (retry cap or circuit breaker, saved recoverable state, shrink or hand off): `also: true`. `also` pinned on any other case, or missing on that one, is wrong. `name` is derived from `mechanism`, not placed.
- `fact`: `{missing: part[]}` = the tiles (`person`, `time`, `action`, `organization`) the player joined onto the fragment before it goes to the shelf. Order does not matter. A whole fact is `{missing: []}` (send the empty list; unset is wrong).

Engine calls:
- `consequence(c, build)` returns observable numbers only, never the key and never a per-item or per-part verdict:
  - `threshold`: `{latestRequestInput, usedPercent, windowLeft, pressRuns: bool|null}` (what the gauge reads and what the press does at the player's timing).
  - `usage`: `{requests, latestRequestInput, latestUsedPercent, placedTotal}`.
  - `tagged`: `{pressed, bounced}`; a tagged jar dragged in bounces (K41).
  - `ratio`: `{savedChars, placed}`.
  - `keep`: `{inContext, archived, outside, gone, unsorted}`: item counts by what the press does with where the player put each one (keep shelf, summary, pair = in context; archive cabinet; outside store with preview; bin).
  - `layer`: `{picked}` the mechanism name the card sits on.
  - `fact`: `{says}`, what the fragment now says with the joined tiles, for example `Sutskever left in [time]` (a joined tile with no text in the case shows its slot).
- `ruling(c, answer, rules)` returns `{rules, text, lines, example, items}`; `rules` must hold every K id the case names (K41 to K46). `example` is true for generated cases (`synthetic`).
- `actionTags(c, build)` below. `generate(seed, tag)` below.

## Moves (all on things in the space; tap-pick then tap-drop on `data-ga-action`, also drag and keyboard)
- `threshold`, `usage`: **time** the press handle (pull or hold); on `usage` also **place** a number tile on the total dial.
- `tagged`: **drag** jars into the press (a tagged jar bounces back).
- `ratio`: **place** a number on the ratio dial.
- `keep`: **sort** each belt item into one of the seven places. `layer`: **route** the situation card to one of five mechanism slots (and pin the failure-path card). `fact`: **join** tiles onto the fragment.

## What-if and refusal
None. Neither bench is one of the nine prediction benches: `compress-trigger` is a route bench (one probe) and `compress-keep` a build bench (three probes), and both probes are `consequence` of the build as it stands. So the module has no `refusal` and no near-copy rule. A test asserts `refusal` is not exported. Lamp counts and probe limits are UI and state, not engine.

## K action tags (`actionTags(c, build)`)
Tags come from the placed move, so the bench can tag on placement.
- `threshold`: `K41:follow` when `compress` equals the key, `K41:violate` when it does not (pulling on or under the line, or holding over it). Nothing until `compress` is placed.
- `tagged`: `K41:violate` when a tagged jar is in the press; `K41:follow` for the right set; nothing for a right-but-incomplete set.
- `usage`: `K42:follow` for the right build; `K42:violate` when a placed handle disagrees with the key (the press judged on the wrong quantity, for example pulled on the running total). A wrong number tile alone gives no tag.
- `ratio`: `K42:follow` for the right ratio; nothing otherwise (a wrong number is arithmetic, not the K42 confusion; the confusion is on `usage`).
- `keep`: per placed item, `K43:follow|violate` for the prefix and pair items (`system_instruction`, `tool_definitions`, `recent_tool_call_with_result`, `unfinished_operation`) and `K44:follow|violate` for the rest. A wrong item gives the violate tag of its own rule; right items give follow tags, so one build can carry both.
- `layer`: `K45:follow` or `K45:violate` once `mechanism` is placed.
- `fact`: `K46:violate` when a part the key says is missing was not joined (a fragment kept as the fact); `K46:follow` for the right joins; nothing for over-joining.
- knowledge.json: K41 follow `trig-90k`, `trig-at-threshold`, `trig-one-over`, violate `trig-tagged` pressed again; K42 follow `trig-cumulative-vs-latest`, `ratio-citations`, violate the pull on the cumulative gauge; K43 and K44 on `keep-sort`; K45 `layer-2mb-log`, `layer-nav-bars`, `layer-keeps-failing` follow, `layer-2mb-log` to whole-session violate; K46 `fact-whole` follow, `fact-fragment` and `fact-no-time` violate. All match.

## The seven places for `keep` (`ACTION_LIST`)
`keep_stable` (system instruction, tool definitions), `preserve` (decision, constraint, failure, citation), `keep_pair_together` (recent call with its result), `drop` (nav bar or footer, advertisement, duplicate), `archive_with_locator` (checked irrelevant page), `store_outside_keep_preview` (large tool output), `write_status_into_summary` (unfinished operation).

## First-pass cases (I-15) and step IDs
- S068 (`compression`, `compress-trigger`): `trig-90k`, `trig-at-threshold`, `trig-tagged`. Over the 80% line check (hold, since 90,000 is under 102,400), exactly on the line (hold), K41 trap (tagged jars bounce).
- S070 (`compression`, `compress-keep`): `keep-sort`, `layer-2mb-log`, `fact-fragment`. The sort, the 2 MB log stays outside (mechanism 1), K46 trap (a fragment is not a fact).
- Not on the first pass (review mode only): `trig-one-over`, `trig-over-window`, `trig-cumulative-vs-latest`, `ratio-citations`, `layer-nav-bars`, `layer-service-clears`, `layer-stage-done`, `layer-still-over`, `layer-keeps-failing`, `fact-whole`, `fact-no-time`.

## Generator
`generate(seed, tag)`: `id` `compression-s<seed>` plus `-<tag>`, `tag` default `compress-trigger` (any tag but `compress-keep` draws trigger cases), `synthetic: true`, so the ruling shows Example data. Varies only what `replay` names: budget 32,000 to 1,000,000 (multiples of 1,000, so 80% is an integer; `thresholdShare` stays 0.8 as the asks say), request inputs, tagged results, item kinds, situations and fact fields (fictional people and organizations).
- `compress-trigger`, odd seed (counter-case): half a window just under the line (0 to 5% under, a third of them exactly on it, so hold is right), half tool results with at least one already tagged and one not. Even seed: a plain draw of `threshold` (anywhere from 40% to 120% of the budget, or one token either side of the line), `usage`, `tagged`, or `ratio`.
- `compress-keep`, odd seed: `keep` items always include the checked irrelevant page and the large output (the tempting move is the bin); `layer` from the one-large-output, service-clears and fails-repeatedly situations (not "one summary step handles it"); `fact` a fragment of one or two parts. Even seed: any 4 to 13 items, any situation, any one to four fact parts.
- Seeds 1 and 2 differ for both tags; the same seed twice gives equal cases (the test and `check-engine` check it).

## Exactness
`thresholdShare * budget` is held as an exact fraction (BigInt), like the oracle's `Fraction`, so "exceeds" is strict and exact; the `threshold` value comes back as an int when whole and else as the nearest float. `ratioPercent` uses `roundHalfUp` on the decimal string of `processed / original * 100`, the same float expression as the oracle (R20). Tie values are in the test (`1/16` gives 6.3, `4.05` gives 4.1).

## What the case data cannot support (my default)
- Four bins vs seven answers: the concept's phone layout has four bays (keep shelf, archive cabinet, bin, outside store) but the key has seven distinct actions, and `keep_stable`, `preserve`, `keep_pair_together` and `write_status_into_summary` are all "keep". Default: the build carries the seven action strings; the UI must offer seven places (for example the keep shelf split into four labelled slots: stable front, preserve, pair, summary). Lead's call if it wants four bays and a different key.
- Prices: the concept's probes ("next request's price for pull or hold", "tokens kept") need token sizes the cases do not carry (no summary size, no item sizes). Default: the consequences above use only given numbers (window left, used percent, chars saved, item counts by effect). No new rules, no invented sizes.
- `usage` and `ratio` have no gauge in the concept. Default: `usage` is two handles plus a total dial; `ratio` is one dial. knowledge.json K42 verification names `(threshold, compress)` for `trig-cumulative-vs-latest`; the data's answer is `(cumulative, cumulativeTriggers, latestTriggers)`, which I follow.
- "Pressing every round" (K41 misconception) and "compress in batches" (K43) have no per-round data; covered only through the threshold and tagged builds.
- The fact's joined tiles have no text for a part the case omits (`fact-fragment` has no `time` or `organization` value), so `consequence` shows `[time]`. The tile tray's texts for real cases are UI.
- Generated facts are invented (fictional names), tagged example data.

## Open issues
- Seven places vs four bays (above) is the one that changes the UI.
- `usage` counter-case is not generated on odd seeds (the concept's twist names the line and tagged results only); even seeds draw `usage` plainly, and cumulative triggers or not at random.
- Oracle mirrors of `consequence` and `check` are still open (concept open item for the oracle owner).
- `ctx` is unused by `solve` (kept for the contract).
