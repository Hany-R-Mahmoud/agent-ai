# tag-fix (worker 34)

Contract now: `generate(seed, kind, variant)`. `kind` is the step's `tag` in `steps.json` (null or unknown = the engine's default kind); `variant` is `'review'`, `'retry'` or undefined. `game.js` passes `st.tag` and the variant at both draws (`open` for review, `next` for retry).

## Engines (all 16)
- Signature `generate(seed, tag, variant)`; the parameter keeps the name `tag` inside the engines (smaller diff).
- Id suffix is `-${variant ?? tag}`: a retry or review draw is `<family>-s<seed>-retry|review` as before; with no variant the id is unchanged (`-<tag>`), so keys, oracle seeds and data ids are untouched.
- Counter-case gate: `odd = seed % 2 === 1 && variant !== 'retry'` (messages, injection and compression keep their `counter` name; prompt-rules passes `odd` into `genScope`/`genSop` instead of `seed`). An odd seed on a retry takes the plain (even) path.
- `case.tag` of a retry or review draw is now the step's kind, not `'retry'`/`'review'` (multi-kind engines: prefix-cache, prompt-rules, reasoning, skills, status-bar, compression pick their branch from it).
- reasoning: the stopgap line is gone. `family = ['passback','prefix-binding'].includes(tag) ? tag : 'passback'`; the unreachable `throw` for an unknown tag went with it (an unknown or missing kind falls back to passback, per item 2).
- `benches/index.js`: the engine-side comment now describes `generate(seed, kind, variant)`.

## Checks (all run in WT)
- `tools/check.mjs`: 54 files, 0 failed. `ga spec-check ... --lint`: contract is well formed.
- `check-engine` for the 16 families: 0 mismatches each (`BF/.logs/tag-fix-engine.log`; one scratch script ran the 16 commands, one process per family).
- Node script over the 23 challenge steps, seeds 1-4, retry and review: kinds seen equal the step's kind on every row (S019 kv-work included), no throw, no counter-case on retry.
- Play check (`.logs/tag-fix-playcheck.mjs`, port 5444, fresh profile, `?hook=1`, `__abg.jump`): S016 and S020, first pass and review (via `finishAll`): one wrong commit, then a `-retry` case with tag `passback` / `prefix`. The retry seed 1441724647 is odd, so the old gate would have drawn a counter-case. No console errors. S019 has no plugin: node script only.

## Test
`tests/tag-fix.test.mjs` (written, not run). Per challenge step, seeds 1-6: kind of retry and review draws, id suffixes, even seeds equal between variants. The odd-seed test looks at 20 odd seeds and needs at least one where retry differs from review: a plain draw can equal the counter draw by chance (skill-routing seed 1, status-cost seeds 1/3/5, compress-keep seed 1), so a single odd seed would flake.

## Open
- `tests/reasoning.test.mjs:52` (`assert.throws(() => generate(1, 'run-loop'))`) no longer holds: reasoning falls back to passback on an unknown kind (the lead's stopgap already broke it). Not my file; either drop that line or decide reasoning should throw.
- `tests/seq-ui-fix.test.mjs:46-50` and `tests/attention-bench.test.mjs:51` still call `generate(seed, 'review')` (old shape: 'review' as kind). They still return a case (default kind, id `-review`); the new shape is `generate(seed, undefined, 'review')`.
- The machine's `counter` flag in `game.js:85` (`seed % 2 === 1`) is still computed there; it matches the engines' gate for a review draw.
