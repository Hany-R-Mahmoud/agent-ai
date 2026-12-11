# Worker notes: eng-attn-share (Spec 3 to 5, engines `attention` and `cache-share`)

Status: done. Engines only, no UI. Not committed. `engine/index.js` is not edited: the lead registers `attention` (`./families/attention.js`) and `'cache-share'` (`./families/cache-share.js`). Tests are written and `node --check`ed, not run (PLAN R43).

## Files
- `agent-book-game/game/src/engine/families/attention.js`, `cache-share.js` (new): `solve`, `generate`, `ruling`, `consequence`, `check`, `refusal`, `actionTags`; attention adds `kindOf`; cache-share adds `applyBuild`; both export `roundHalfUp(x, places)`.
- `tests/attention.test.mjs`, `tests/cache-share.test.mjs` (written, not run).

## Checks (logs `BF/.logs/eng-attn-share-*.log`)
- `check-engine.mjs attention`: answer keys 5/5, oracle seeds 200/200, seed checks ok, 0 mismatches.
- `check-engine.mjs cache-share`: answer keys 3/3, oracle seeds 200/200, seed checks ok, 0 mismatches.
- `tools/check.mjs`: checked 28 files, 0 failed.

## Rounding (R20)
`roundHalfUp` rounds the shortest decimal string of the double (`String(x)`, same digits as Python `repr`) with BigInt integer scaling; ties go away from zero. It is duplicated in the two modules because I own no shared file: the lead may hoist it to one `engine/num.js`. Attention also ports Python's `sum()` (compensated, 3.12+) as `pySum`, so a plain loop cannot differ in the last bit on a tie. Placed needle, bead and gauge values are read at the answer's precision (1, 2, 4 places) before comparing, so a slider float counts as its decimal.

## attention (S014, K11)
Case kinds, told apart by keys as in the oracle: `weights` (tokens + weights with one null), `query` (tokens + query), `matrix` (rows). `kindOf(c)` returns `'weights' | 'mask' | 'matrix'`.

Build object (one field set per kind, never a worded choice):
- weights: `{missing}`, the bead on the rod (hundredths).
- mask: `{masked: int[]}`, the shutters laid on blocks, or `{visible: int[]}`, the lit blocks. Open = every block without a shutter. Nothing placed is wrong (it is not "all open").
- matrix: `{firstColumnAverage}`, the mark on the gauge (four places; the book key `0.7`, generated keys have up to four decimals).
- what-if: `copy` (below).

Moves: **slide** the bead; **place** shutters on blocks; **set** the gauge mark; **pull the lever** = commit (`check`). What-if: **move** the query on a copy row (mask), **slide** a bead on a stock row (hidden weight), **set** the first-token weights of a stock matrix (matrix).

`check(c, build)` returns `{ok, answer, fields}`: weights `{missing}`; mask `{positions: bool[]}` (each block's shutter state right or wrong); matrix `{firstColumnAverage}`.

What-if (one lamp), engine refuses with no lamp burnt, `refusal` returns `'invalid' | 'same' | 'near' | null`:
- mask, `copy = {query}`, a position of the case's own row. Refused: not an integer inside the row (`invalid`); the real query (`same`). `consequence` = `{query, visible, masked}` of the copy (the beam).
- weights, `copy = {weights: (number|null)[], bead?}`, a stock row of the same length with exactly one gap. Refused: wrong shape (`invalid`); the case's own row (`same`); one entry apart (`near`, concept near-copy limit, entries counted including the gap). `consequence` = `{total}`, the rod's sum with the bead as placed (draw a bar against 1, no digits; no `missing`).
- matrix, `copy = {matrix}`, a stock square matrix of the same size. Refused: wrong shape (`invalid`); first column equal to the case's (`same`); one row of the first column apart (`near`). `consequence` = `{firstColumnAverage}` of the copy (the gauge).
- No copy: `consequence` returns `null`; refused: `{refused}`. The lane never shows the real answer.

K action tags: `K11:violate` when a block after the query is left lit (mask build with any open block past `query`, the look-ahead); `K11:follow` when `check` is ok. A wrong build with no look-ahead (over-shuttering, a wrong bead or mark) carries no tag. knowledge.json K11: follow att-missing-today, att-mask-1, att-sink; violate att-mask-1 with a block lit after the query. Matches.

First-pass cases for S014 (I-15): `att-missing-today`, `att-mask-1`, `att-sink` (bead, shutters with the look-ahead trap, gauge). Step ID S014; `att-mask-3` and `att-missing-short` are not on the list.

Generator: `generate(seed, tag)`, id `attention-s<seed>[-<tag>]`, `tag` default `attention`, `synthetic` true (all generated cases show the Example data tag), 3 to 8 tokens from one eight-word row. Odd seed (counter-case, concept): a mask case with the query at position 0 (all later blocks masked, 3 to 8 tokens) or, on 8 tokens, at position 7 (none masked). Even seed: a plain draw of any of the three kinds (weights in whole cents, each at least 0.01, summing to 1.00, one gap; matrix rows lower-triangular, row `i` has `i+1` cent weights summing to 1, zero padded).

## cache-share (S021, K17)
Build object: `{cachePercent, hitPercent?, copy?}`.
- `cachePercent`, `hitPercent`: the two needles, percent with one decimal. The case with no receipts (`share-sliding-window`) has no Hit needle: `hitPercent` stays unset and a Hit value placed there is wrong (the key has no Hit%). Same when a stack has no verdict (the engine solves it, the generator never makes one).
- `requestsWithoutVerdict` is not a needle (the blank receipts on the stack show it); `check` compares it only when the build sends it.
- `check(c, build)` returns `{ok, answer, fields:{cachePercent, hitPercent, requestsWithoutVerdict?}}`.

Moves: **place** the Cache% needle, **place** the Hit% needle on their gauges, **pull the lever** = commit. What-if: on a copy stack **slide** the cached-token total, or **restamp** a receipt (hit, miss, blank) or **remove** one.

What-if (one lamp): `copy` holds any of `{cachedTokens, requestsWithHit, requestsWithMiss, requests}` altered from the case's own. `refusal`: `'invalid'` (unknown key, not whole counts, cached above input, verdicts above requests, receipt keys on a case with no receipts: there only the total can be slid); `'same'` (all four values equal the case's); else `null`. No near-copy limit (cache-share is not a numeric bench in the concept). `consequence` = the K17 function of the copy: `{cachePercent, hitPercent?, requestsWithoutVerdict?}` (both gauges and the blank count); a slid total moves Cache% only, a stamp moves Hit% only, as the concept says. Never the real stack's answer.

K action tags: `K17:violate` when the Cache% needle sits on the key's Hit% reading, or on the Hit needle's own value, while the key's two differ ("Hit% 100 means everything was reused"); or when the Hit needle sits on hits over all requests (blank receipts counted as misses). `K17:follow` when `check` is ok. knowledge.json K17: follow all three cases; violate share-kimi-reordered with Cache% 100. Matches.

First-pass cases for S021: `share-kimi-baseline`, `share-kimi-reordered`, `share-sliding-window` (all three; the trap is Hit 100 with Cache 3.4 or 10.1; the last has no receipts). Step ID S021.

Generator: id `cache-share-s<seed>[-<tag>]`, `tag` default `cache-share`, `synthetic` true, same `ask` as the data. Odd seed (counter-case): 1 to 3 hits, no misses, 1 to 3 blank receipts, Cache% 5 to 15 on 1000 to 9999 input tokens (Hit% 100 with Cache near 10, unknown requests present). Even seed: plain draw, cached tokens uniform 0 to input; one case in three has no receipts, else 0 to 3 hits, 0 to 3 misses (at least one verdict), 0 to 2 blanks.

## What the case data cannot support (my default)
- attention what-if "one more row lit" (concept line on the matrix): undefined when the matrix is on the bench; I run the matrix what-if on a stock matrix of the same size and keep the first column as the only thing compared.
- attention odd-seed counter-case exists only for the mask kind (the concept names no twist for the hidden weight or the matrix). A review of S014 that needs a given kind picks it with `kindOf(c)` from the seeds; the engine has no `kind` argument.
- attention matrix up to 8 by 8 (the replay says tokens 3 to 8 for all kinds); the UI may prefer to draw fewer rows. The gauge needs four-decimal steps for generated keys (a tie such as 0.0013 is possible).
- attention mask cases carry `tokens` text; the matrix case has none (no row labels).
- cache-share: the concept says receipts are stamped "hit, miss or blank" with run totals only, no per-receipt tokens; `requests` includes blanks.
- Rulings need `rules.K11 = {statement, ranges:[[482,501]]}` and `rules.K17 = {statement, ranges:[[572,572],[574,574]]}` (knowledge-rules.json sections L482-501 and L572, L574); I did not check that `greybox.json` holds them.

## Open issues
- `roundHalfUp` is duplicated (see Rounding).
- `check` compares placed numbers after rounding to the answer's precision; if the lead wants exact equality, drop the `num`/`needle` rounding in `check` (one line each).
- Tests were not run; the expected values were worked by hand (tie rounding, the stock-row sums, the cache copy readings 39.6, 50, 89.9). Run `node --test tests/attention.test.mjs tests/cache-share.test.mjs` at P4.
- Oracle mirrors of `consequence` and `check` are still open (concept open item for the oracle owner).
