# Worker notes: bench-prefix-a (Spec 3 to 5, worker 23, S020; prefix-cache part a)

Status: bench built and play-checked; the look pass is only half done (see "Remaining"). Not committed. Tests written, not run: `tests/prefix-cache-bench.test.mjs` (needs `tools/build-data.mjs` first), and the new refusal test in `tests/prefix-cache.test.mjs`.

## Files
- `game/src/ui/benches/prefix-cache.js` (new): plugin `{init, legal, act, tags, engineBuild, desk, maxProbes: 1, effects, after}`; `benches/index.js`: one import, one entry (`'prefix-cache'`). `prefix-cache.css` (new, `pc-` classes, tokens only); one `<link>` after `injection.css` in `game/index.html`.
- `engine/families/prefix-cache.js`: `refusal` only. A strip copy is now refused (`'same'`) when `solve(copy)` equals `solve(real)` (the four numbers), so a change after the first change, which reads the real answer, burns no lamp and shows nothing. This subsumes the old "identical strip" test. `check-engine.mjs prefix-cache`: keys 10/10, seeds 600/600, 0 mismatches. `tests/prefix-cache.test.mjs`: the old "edit the last block" assertion (it relied on the leak) now edits block 3; new test "what-if refusal" added.
- `game/i18n/en.json`: 51 new `pcache.*` keys. `content/ch2-key-points.json`: `rules` entries K12, K13, K14, K15 (5 to 6 bullets each); `check-key-points.mjs`: 0 problems.
- `tools/stills.mjs`: `prefixStills()` (bench, probe, ruling, review) plus `--only=prefix`; also called in the full run after `shareStills()`.

## How the bench works
- Build `{seam, copy}`. `seam` = token offset of the scissors, `null` until placed (a placed 0 is a real answer); `copy` = the test lane's strip (clone of `case.next`), always sent, so an untouched copy is refused as `same` (no lamp).
- The scissors: the new strip has a 44 px cut slot on every block edge (`seam:<i>`, i = index into `boundaries(c)`, 0 = very start). Tap = place or move the scissors (no pick step: a cut slot is the object). Under the strip the player's own numbers read "Cut at token X: X reused, Y recomputed, of Z". Old and new strips share one scroll box.
- Test lane: tools `pick:edit|swap|drop|add`, then `edit:<i>` (version +1, or `+` appended to a string version), `swap:<i>` (with the next block), `drop:<i>` (keeps one block), `add:<i>` (inserts a 100 token block before place i; while the add tool is held a `+` slot shows between blocks and at the end). The tool stays in hand until `cancel`. Max 10 blocks. Probe button in the tool row; after a probe the copy's blocks are amber `reuse` or pink `redo` (word and colour) and a note gives the copy's own first change, reused and recomputed. A refusal shows `pcache.refused.same|invalid`, "No lamp burnt".
- `act`: lane edits return `true` (wipes the probe slip); pick, cancel and placing the scissors return `'same'` (the probe describes the copy only, so moving the scissors keeps the slip).
- `tags`: scissors moves and `send` use `fam.actionTags` as the build would sit (`K12`..`K15:follow|violate`, rule from `ruleOf`); lane edits carry none. `effects` (ruling only): First change, Tokens reused, Tokens recomputed, each right or wrong with the key and the case rule.
- Block names come from `pcache.block.<id>` (plain words for the data's ids, `extra` for added blocks, else the id).

## What the kv-work kind does now (S019, part b)
`desk` returns a card with `pcache.later` ("This bench is still being built.") and no lever; `legal` has no family moves, `engineBuild` is `{}`, `tags` and `effects` are empty. S019 is therefore a dead end until part b adds the kv-work kind to the same file (the dispatch is `isKv(c)` = `'positions' in c`). `generate(seed, 'retry'|'review')` returns a strip case even for S019 (the tag is the machine's, not `kv-work`): part b must handle that (a wrong commit on S019 draws a strip). S040 (tool-loading) draws the same strip desk with K28; it needs no change for the desk, only K28 and K16 key points (not written: part b's).

## Checks (logs `BF/.logs/bench-prefix-a-*.log`)
- `tools/check.mjs`: 51 files, 0 failed. `ga spec-check .worktrees/bench-prefix-a/agent-book-game --lint`: contract well formed. `check-engine.mjs prefix-cache`: 0 mismatches.
- Play check (`BF/.logs/bench-prefix-a-playcheck.mjs`, port 5433, fresh profile with S001 to S019 done, no console errors): opens S020; an untouched copy and a copy edited after the first change were refused (`same`, lamps stay 3, probes 0); a copy with a block added at the front probed (lamps 2); `cache-time-in-system` (seam 0), `cache-tools-reordered` (2000), `cache-balance-in-first-message` (3500) accepted with `K13`/`K14`/`K12:follow`; S020 done, next step S021, `best.prefix-cache` 2. Review: a wrong seam burned a lamp (3 to 2) and returned `...-retry`; odd (counter-case) and even draws render and the key seam is accepted at 1280 and 390. Tap targets 44 px (cut slot, tool, probe).
- Stills `BF/agent-book-game/qa/shots/bench-prefix-a/` (4 at 1280x800, 4 at 390x844): bench, probe, ruling, review. Opened: bench 1280 and 390, probe 1280 and 390. Fixed after the first look: the cut read-out clipped on phone (moved out of the scroll box), the test lane wrapped "message" mid word at 1280 (blocks 86 px floor, 6 px padding; this last change was not re-shot). Desktop capsule 325/324 (1 px). 0 text nodes under 14 px.

## Remaining (not done)
1. Re-run `node tools/stills.mjs <out> 5433 --only=prefix` and open the ruling and review stills at both sizes (not opened), and check the test-lane wrap after the 86 px floor.
2. `npx ga shots .worktrees/bench-prefix-a/agent-book-game` once and open its images (not run; the default path does not reach S020, the stills and play check cover the bench).
3. Phone: the old and new strips scroll sideways in one box (5 blocks at 86 px); the lane headers' token totals sit at the far right of the scroll box (off screen until scrolled). If that reads badly, stack the strips as rows on phone.
4. Run `tests/prefix-cache-bench.test.mjs` and `tests/prefix-cache.test.mjs` at the next test phase.

## Items for other owners
- `game.js` (machine): a wrong commit draws `generate(seed, 'retry'|'review')` with that tag, so on S019 (kv-work) the retry and review draws are strip cases, and the S020 review draw can never be kv-work. Needs the step's tag passed to `generate`.
- K28 and K16 have no key-point `rules` entries yet (K28 is in the `rules` list of every S020 data case, so the S020 ruling shows its statement only as a fallback); part b writes both.
- `data/ch2/key-points.json` is generated: the lead runs `tools/build-data.mjs` at merge so K12 to K15 reach the ruling.
- Drag for the scissors is not wired (no shared drag helper); tap works and is keyboard reachable.
- Strings added: 51 `pcache.*` keys (block names, tools, hint, read-out, probe, refusals, ruling lines).
