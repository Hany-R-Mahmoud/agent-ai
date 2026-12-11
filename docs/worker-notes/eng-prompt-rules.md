# Worker notes: eng-prompt-rules (engines only, no UI)

Status: done. Not committed. `engine/index.js` is not edited: the lead registers `'prompt-rules': promptRules` (import `* as promptRules from './families/prompt-rules.js'`).

## Files
- `agent-book-game/game/src/engine/families/prompt-rules.js` (new): `solve`, `generate`, `ruling`, `consequence`, `check`, `applyBuild`, `refusal`, `actionTags`, `buildAnswer`, `cards`. One module for both tags (`rule-scope`, `sop`); `solve` dispatches on `'file' in c` like the oracle.
- `tests/prompt-rules.test.mjs` (written, not run; `node --check` only).

## Checks (logs in `BF/.logs/eng-prompt-rules-*.log`)
- `check-engine.mjs prompt-rules`: answer keys 10/10, oracle seeds 400/400 (200 per tag), seed checks ok, 0 mismatches.
- `tools/check.mjs`: checked 44 files, 0 failed.
- `check-engine.mjs` step (c) (seeds 1 vs 2, same seed twice) looks at the first tag only (`rule-scope`); `sop` is covered by `tests/prompt-rules.test.mjs`.
- A scratch run (not the test suite) printed: odd seeds give only counter-cases (no rule applies, or N1+N2+N3; a missing file or exactly 1 MB); even seeds never do; all outcomes seen over 200 seeds.

## Case and answer
- rule-scope case: `{id, tag:'rule-scope', rules:['K24'], ask, prompt:{file_operation:[F1,F2], network_request:[N1,N2,N3]}, action:{scope, kind:'read'|'modify'|'retry', externalSideEffects}}`. Answer `{applies: ruleId[]}` (prompt order).
- sop case: `{id, tag:'sop', rules:['K25'], ask, file:{exists, extension, isConfig, sizeMB}}`. Answer `{steps, actions, endsAt}`; `steps` is the gates up to `endsAt`, `actions` is `log_error_and_stop` (stop at check), or `backup` (config), `stream` (over 1 MB, strictly).
- No value is rounded in this family (R20 does not apply). `sizeMB > 1` compares the number as given.
- `ruling` needs `rules.K24 = {statement, ranges:[[648,669]]}` and `rules.K25 = {statement, ranges:[[673,698]]}` (sections L648-669, L673-698; greybox.json has only K2, K4 to K7, so the lead adds both). `example` true for generated cases (`synthetic`).

## Bench contract: rule-scope (S032, K24)
- Wall: `cards(c)` = all five rule cards `{id, text, scope}` with their tag frame (`file_operation`, `network_request`), in prompt order. The action token is `c.action`.
- Build: `{applies: ruleId[], copy?: {scope, kind, externalSideEffects}}`. `applies` is the tray (order does not matter; an unset tray is an empty tray, which is the right build when no rule applies, so the bench must commit only on the lever). `copy` is the what-if token.
- Moves: **drag** a rule card into the tray (and out again). What-if lane: **change** the copy token's scope (swap the tag frame) or kind (read, modify, retry) or flip the side-effects lamp; **fire**.
- `check(c, build)` -> `{ok, answer, extra, missing}`; `extra` = cards in the tray that do not apply, `missing` = applying cards left out (each named in the ruling).
- What-if: one per case, one lamp (UI). `refusal(c, build)` -> `'invalid'` (copy not a token: unknown scope or kind, not an object), `'same'` (scope, kind and side effects all equal the real action; `externalSideEffects` unset counts as false, and a partial copy is laid over the real action), else `null`. `consequence(c, build)` -> `null` (no copy), `{refused}`, or `{count}` (how many cards apply to the copy, never which, never the real answer).
- Tags: `K24:follow` when `ok`; `K24:violate` when the tray holds a card that does not apply (a card from the other tag, or N3 without side effects); a tray that only misses a card carries no tag. knowledge.json: follow `scope-read-config`, `scope-get-timed-out`; violate `scope-file-write-failed-retry` with N3 in the tray. Matches.
- First-pass for S032: `scope-read-config`, `scope-post-payment-timed-out`, `scope-file-write-failed-retry` (F1 alone; N3 joins N1 and N2; no rule applies).

## Bench contract: sop (S034, K25)
- Build: `{endsAt: 'check'|'classify'|'preprocess'|'execute'|'verify', actions: token[], copy?: {exists?, isConfig?, sizeMB?}}`. `endsAt` = the gate where the player places the parcel's stop pin; `actions` = extra tokens attached, from `backup` (stamp) and `stream` (coil). `buildAnswer(c, build)` turns the build into the answer shape (`steps` = gates up to `endsAt`; `null` when no gate is placed, which `check` treats as wrong). A copy lays its tags over the real parcel (`extension` may ride along; K25 does not read it).
- Moves: **place** the stop pin at a gate; **attach** the backup stamp or the stream coil (and take them off); release the marble = commit. What-if lane: **change** one tag on a copy parcel (exists, config or not, size) and **walk** it.
- The log slip: when the pin is at `check` the answer's `log_error_and_stop` is added by the world (the marble stops with a log slip), not a token the player attaches. So a missing file is right with the pin at `check` and no tokens; tokens attached with it (or a pin later than `check`) are wrong.
- `check(c, build)` -> `{ok, answer, fields:{endsAt, actions}, extra, missing}` (token names). Token order and repeats do not matter.
- What-if: `refusal` -> `'invalid'` (merged copy has non-boolean `exists`/`isConfig`, or a size that is not a number above 0), `'same'` (exists, isConfig and sizeMB equal the real parcel), else `null`. `consequence` -> `null`, `{refused}`, or `{steps, actions, endsAt}` of the copy: the gates it passes, where it stops, the extras it takes. Never the real parcel's answer. There is no near-copy limit here (sop is not a numeric bench in the concept's list), so a copy at 1.1 MB shows the stream coil appear: that is the law the probe is meant to test.
- Tags: `K25:follow` when `ok`; `K25:violate` when an extra token is attached that the procedure does not give (stream on exactly 1 MB, any extra on a missing file) or the pin is later than the key's gate (a missing file run past `check`). A build that only leaves out a token or stops early carries no tag. knowledge.json: follow `sop-config`, `sop-missing`; violate `sop-exactly-1mb` with the stream coil. Matches.
- First-pass for S034: `sop-config`, `sop-missing`, `sop-exactly-1mb` (five gates and a backup; missing file stops at check; exactly 1 MB is not over).

## Generator
`generate(seed, tag)`: `id` `prompt-rules-s<seed>` plus `-<tag>`, `tag` default `rule-scope` (any tag but `sop` draws a rule-scope case), `synthetic` true, rule texts copied unchanged from the data (I-10). Varies only what `replay` names.
- `rule-scope`: odd seed = K24 trap: `file_operation` + `retry` (no rule applies) or a network retry with side effects (N3 joins N1 and N2). Even seed = plain: file read, file modify, or a network retry without side effects.
- `sop`: odd seed = K25 trap: a missing file (random type, size 0.1 to 5), or an existing file of exactly 1 MB. Even seed = an existing file, config or not, 0.1 to 5 MB in tenths, never exactly 1.
- Extension follows the type (config: yaml, json, toml, ini; other: log, csv, txt).

## What the case data cannot support (my default)
- The concept says "place pins at gates and attach extras" and the oracle gives no gate for `stream` (only `backup` at preprocessing in a comment). Default: extras are a set, not graded by gate; one stop pin only.
- The log slip is not a token (see above).
- Network actions in the data are all `retry`; the generator keeps that (a `network_request` + `read` token would have no reading in the book). A what-if copy may still set any scope with any kind; `network_request` + `read` gives N1 only, as the oracle does.
- A file operation never carries external side effects in the generator (the flag changes nothing in `file_operation`, which has no N3).

## Open issues
- `ruling` ranges for K24 and K25 must come from the lead (greybox.json); until then the bench passes them in.
- `ctx` is unused by `solve` (kept for the contract). Oracle mirrors of `consequence`, `check` and `refusal` do not exist (concept open item for the oracle owner).
- `check-engine.mjs` step (c) is per first tag only, as noted above.
