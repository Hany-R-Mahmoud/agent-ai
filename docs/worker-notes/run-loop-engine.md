# Worker notes: run-loop-engine (Spec 3a, worker 2)

Status: done. Engine only, no UI. Not committed. `engine/index.js` is not edited: the lead registers `'run-loop': runLoop` (import `* as runLoop from './families/run-loop.js'`).

## Files
- `agent-book-game/game/src/engine/families/run-loop.js` (new): `solve`, `generate`, `ruling`, `consequence`, `check`, `applyBuild`, `refusal`, `actionTags`.
- `tools/check-engine.mjs <family>` (new, generic): (a) keys, (b) seeds 1 to 200 per data tag against `oracle/run.py --solve` (seed file `BF/.logs/engine-<family>-seeds.json`), (c) seeds 1 and 2 differ, same seed twice equal. Prints counts and at most 5 mismatches; exit 1 on any.
- `tests/run-loop.test.mjs` (written, not run; `node --check` only).

## Checks (logs in `BF/.logs/run-loop-engine-*.log`)
- `check-engine.mjs run-loop`: answer keys 7/7, oracle seeds 200/200, seed checks ok, 0 mismatches.
- `check-engine.mjs messages`: answer keys 10/10, oracle seeds 200/200, seed checks ok, 0 mismatches (the script works on the existing family).
- `tools/check.mjs`: checked 19 files, 0 failed.

## Case and answer
Case: `{id, tag, rules:['K8'], maxRounds:8, ask, modelReplies: reply[]}`; a reply is `"final"` (no tool calls) or `{tool_calls:[name...]}`. Answer: `{modelCalls, toolMessages, totalMessages, roles, outcome}`, outcome `answered` (a reply without tool calls came within eight calls) or `round_limit` (K8, unfinished).

## Build object (what the bench sends)
`{modelCalls, toolMessages, totalMessages, outcome, copy?}`
- `modelCalls`, `toolMessages`, `totalMessages`: the three brass dials, integers. Send a field only after the player placed it: an unset dial is wrong, and `0` is a real answer (`loop-answer-at-once` has 0 tool messages), so the bench must not default a dial to 0.
- `outcome`: the flag lamp, `'answered'` (finished) or `'round_limit'` (stopped at the cap). A glyph lamp, never a worded button.
- `copy`: only for the what-if. The test-lane roll the player altered, same reply shape as `modelReplies` (a reply with an empty `tool_calls` counts as `"final"`). `roles` is not part of the build: it is the replay shown in the ruling (`check(...).answer.roles`).

Engine calls:
- `check(c, build)` -> `{ok, answer, fields:{modelCalls, toolMessages, totalMessages, outcome} booleans}`. `ok` when all four equal `solve(c)`. `fields` is the per-field right or wrong the concept asks for in the ruling (no invented consequence).
- `ruling(c, answer, rules)` -> `{rules:['K8'], text, lines, example, items}`. `rules` must hold `K8`: `{statement, ranges:[[249,249],[339,369]]}` (section "L249, L339-369"; greybox.json has only K2, K4 to K7). `example` true for generated cases (`synthetic`).
- `consequence(c, {copy})` -> `null` (no copy), `{refused:'invalid'|'same'|'near'}`, or `{replies, modelCalls, toolMessages, totalMessages, roles, outcome}` of the copy (the dials and transcript the lane shows, cap shutter included). Never the real roll's answer.
- `refusal(c, {copy})` -> same reason or `null`; call it first so a refused probe burns no lamp. `applyBuild(c, build)` -> the case with the copy roll (`null` when the copy is not a roll).
- `actionTags(c, build)` -> `['K8:follow']`, `['K8:violate']` or `[]`.

## Moves (all on things in the space; tap-pick then tap-drop on `data-ga-action`, also drag and keyboard)
1. **Place** a number tile on each of the three dials (set the build's three counters).
2. **Place** the flag lamp glyph (finished or stopped) on the flag socket (`outcome`).
3. **Pull the lever** = commit (`check`).
4. What-if lane, on a copy of the roll: **cut** a reply (scissors), **duplicate** a reply (stamp), **re-count** a reply's call tags (0 to 4; 0 tags is a final reply). The result is `build.copy`; **fire** = `consequence`.

## What-if (one lamp) and refusal rule
One per case, costs one lamp, refused on the last lamp (lamp rules are UI/state, not engine). The engine refuses, with no lamp burnt: `'invalid'` (not a list of replies), `'same'` (the copy equals the real roll), `'near'` (copy length within two replies of the real roll's `modelReplies.length`; it must be at least three longer or shorter, concept shared table). For a roll of one or two replies only lengthening can pass. The lane never shows the real answer, only the copy's.

## K action tags
- Commit equals the key: `K8:follow`. Dial `modelCalls` above 8, or flag `answered` on a roll whose cap trips (`round_limit` key): `K8:violate` (ran the loop past eight / followed the roll to its final).
- Flag `round_limit` placed on a roll whose key is `round_limit`: `K8:follow` on placement.
- Other wrong builds (a miscount inside the cap) carry no K8 tag. The what-if gives none.
- knowledge.json K8 `follow`: loop-vancouver, loop-final-on-call-eight; `violate`: loop-final-on-call-nine, loop-never-final. Matches.

## First-pass cases for S009 (concept table, I-15)
`loop-vancouver`, `loop-never-final`, `loop-final-on-call-nine`. Book example, then the K8 trap twice.

## Generator
`generate(seed, tag)`: `id` `run-loop-s<seed>` plus `-<tag>`, `tag` default `run-loop`, `maxRounds` 8, `synthetic` true. Varies only what `replay` names: tool rounds before the final reply and tool calls per round (1 to 4, tool names from the data's five). Odd seed (counter-case): 8 to 12 tool rounds, so the final reply is on call 9 or later and K8 stops at eight (outcome `round_limit`, 8 calls). Even seed: a plain draw of 0 to 12 rounds. The never-final roll (no final reply) is not generated: `replay` names rounds before the final reply.

## Open issues
- The first-pass traps `loop-never-final` and `loop-final-on-call-nine` have the same answer key (8, 8, 18, stopped), so the second needs no new reading. Lead's call; the data is not mine.
- The refusal follows the concept's two rules only (not the real roll, three replies apart). On a capped real roll a copy of 11 or more one-call replies shows the same counters as the real answer (8, 8, 18). The engine does not refuse that; a stricter rule ("refuse a copy whose answer equals the real one") is one line in `refusal` if the lead wants it.
- Plain even seeds can land past the cap too (5 of 13 rounds values), so seeds 1 and 2 are both `round_limit`. Parity decides the label, not the outcome.
- knowledge.json K8 `verification` lists `roles` among the compared keys; `check` compares the four dial and flag fields (roles are not a dial). Flag if roles should be placed too.
- `ctx` is unused by `solve` (kept for the contract). Oracle mirrors of `consequence` and `check` are still open (concept open item for the oracle owner).
