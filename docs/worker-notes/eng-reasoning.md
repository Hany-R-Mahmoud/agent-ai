# Worker notes: eng-reasoning (Spec 3 to 5, engine `reasoning`)

Status: done. Engine only, no UI. Not committed. `engine/index.js` is not edited: the lead registers `reasoning` (`import * as reasoning from './families/reasoning.js'`). One module serves both benches (S016 passback, S026 prefix-binding), told apart by the case keys as in the oracle.

## Files
- `agent-book-game/game/src/engine/families/reasoning.js` (new): `solve`, `generate`, `ruling`, `consequence`, `check`, `refusal`, `actionTags`, plus helpers `kindOf`, `applyBuild`, `menuOf`, `pinsOf`.
- `tests/reasoning.test.mjs` (written, not run; `node --check` ok).

## Checks (logs `BF/.logs/eng-reasoning-*.log`)
- `check-engine.mjs reasoning`: answer keys 19/19, oracle seeds 400/400 (200 per tag: passback, prefix-binding), seed checks ok, 0 mismatches.
- `tools/check.mjs`: checked 33 files, 0 failed.
- `tools/check-engine.mjs` runs this family as is.

## Case kinds and answers
`kindOf(c)`: `'passback'` (key `protocol`) -> `{outcome}`; `'edit'` (key `change`) -> `{invalidated: Tn[], result}`; `'trim'` (neither) -> `{allowed, why}`. Edit and trim cases are tag `prefix-binding`. Layout `m1..m5` and ask `T1..T5` are always five (the solver reads the count from them).

## Bench contract

### S016 passback (K21, K22)
Build object: `{outcome}`, the door the capsule was dragged to, one of the six `outcome` values: `ok` (gate), `error_400` (400 stamp), `ignored_by_service` (bin), `breaks_protocol` (broken seal), `may_be_read_as_new_query` (question slip), `read_as_tool_feedback` (tool bell). The bench sends `outcome` only after a drop; unset is wrong.
Moves: **drag** the packed capsule to a door (commit); what-if: **flip / hand back / reorder / strip** on a copy capsule, then fire.
What-if (one lamp): `build.copy` = the changed fields only, from the protocol's menu (`menuOf(c)` gives field -> allowed values, so the UI draws only moves the case's data has):
- DeepSeek: `requestHasTools` (true/false), `reasoningPassedBack` (`full`, `missing`, `only_for_replies_with_tool_calls`).
- GLM: `reasoningPassedBack` (`full_in_order`, `full_reordered`), `clearThinking` (true/false).
- Claude: `blocksStoredWithSignature` (true/false). Qwen: `toolResultSentAs` (`tool`, `user`).
Refusal (no lamp burns): `'invalid'` (copy not an object, a field outside the menu, a value outside its list) or `'same'` (the copy changes nothing; `{}` counts). No near-copy limit (not a numeric bench). `consequence(c, {copy})` = `{outcome}`, the copy's door (the wall shows it); `null` with no copy; `{refused}` when refused. Never the real case's door.
K tags (`actionTags`): Qwen cases use K21, all other protocols K22. `Kn:follow` = `check` ok. `K21:violate` = tool bell on a role sent as `user`. `K22:violate` = gate (`ok`) on a capsule whose key is not `ok` (passing every cloud, or dropping them, is "safe"). Any other wrong door: no tag. knowledge.json: K21 follow think-qwen-tool-as-tool, violate think-qwen-tool-as-user at the tool bell; K22 follow think-deepseek-tools-full and think-deepseek-chat-full, violate think-deepseek-tools-missing at the gate and think-glm-preserved-reordered. Matches.
First pass S016: `think-deepseek-tools-full`, `think-deepseek-tools-missing`, `think-qwen-tool-as-user`.

### S026 prefix-binding (K23)
Build object by case kind:
- edit: `{invalidated: ['T3','T4','T5'], result}`. `invalidated` = the waxed blocks the player cracked (a set, order and repeats ignored; send `[]` when none, unset is wrong); `result` = the door, `ok`, `error_400` or `discard_invalidated_and_continue`.
- trim: `{allowed: bool}`, the tray the rack was dragged to (accepted true, refused false).
Moves: **tap** blocks to crack them, **drag** the capsule to a door (edit); **drag** the rack to a tray (trim); what-if: **move** the edit pin, or **cut** one more block, on a copy rack, then fire.
The door plate (`prefixMismatchBehavior`, stop sign or broom) is a case field the UI reads from `c`; trim cases have no plate.
What-if (one lamp): `build.copy` = `{change}` on an edit case (`pinsOf(c)`: `system`, `tools`, `m1`..`m5`, `append`) or `{removed: ['T1', ...]}` on a trim case (names T1..T5; repeats collapse; the engine sorts them). Refusal: `'invalid'` (not an object, wrong key for the case kind, a pin or block name outside the lists) or `'same'` (same pin, or the same set of cut blocks). No near limit. `consequence` = edit `{change, invalidated, result}` (the cracks and the case's own door), trim `{removed, kept, allowed}`; `null` with no copy.
K tags: `K23:follow` = `check` ok. `K23:violate` = an edit build that leaves a block uncracked that the key cracks (an old edit is local), or a trim build that accepts a case whose key is refused (the harmless middle cut). knowledge.json: follow bind-edit-system, bind-edit-m3, trim-drop-first-two; violate bind-edit-m3 with only the pinned block cracked, or trim-drop-middle accepted. Matches.
First pass S026: `bind-edit-system`, `bind-edit-m3`, `trim-drop-middle`.

## Generator
`generate(seed, tag)`: id `reasoning-s<seed>` plus `-<tag>`; `tag` default `passback`; any other tag throws. Case `tag` = the family tag, `rules` K21,K22 (passback) or K23, `synthetic` true (Example data), same `ask` texts as the data. Odd seed = counter-case, even seed = plain draw.
- passback odd: DeepSeek with no tools, any of the three `reasoningPassedBack` values (key `ignored_by_service`, never `ok`). Even: one of four protocols; DeepSeek tools flag and passed-back value, GLM `full_in_order` or `full_reordered`, Claude signature true/false, Qwen role `tool` or `user`.
- prefix-binding odd: half an edit at the end (`append`, nothing lost), half a trim cut from the start (`T1..Tj`, j 1 to 5, allowed). Even: half an edit at a pin drawn from `system`, `tools`, `append`, `m1`..`m5`, half a trim of a random subset of T1..T5 (may be none or all).
- Seeds 1 and 2 differ for both tags; the same seed twice gives the same case.

## Rules the ruling needs
`rules.K21 = {statement, ranges:[[509,534]]}`, `K22 = [[523,532]]`, `K23 = [[602,606]]` (knowledge-rules.json sections L509-534, L523-532, L602-606). I did not check that `greybox.json` holds them. Passback rulings name both K21 and K22 (the case data's `rules`), even for protocols K21 does not decide; `items` gives each rule separately so the UI may show only the one the tag names.

## What the case data cannot support (my default)
- GLM with `clearThinking: true` is in no case; the solver returns `ok` (I-7) and the what-if menu offers the flip. The generator never draws it (replay does not name it).
- Concept counter-case "a cut from the start (all lost)": the oracle allows a trim from the start (kept blocks stay one run), so I read it as "cut from the start is allowed" and generate it as an odd-seed trim; the "all lost" reading (an edit at `m1`) is a plain even-seed draw.
- `prefixMismatchBehavior` is drawn (`error`/`discard`) with each generated edit case; the replay field does not name it, but without it a system edit and a tools edit could not differ. Fix: fix it to `error` in `genBinding` if the lead wants strict replay.
- Block counts are always five (data has no other layout), though the solver reads them from `layout` and `ask`.
- No what-if on a trim that changes the layout or on an edit that changes the behavior plate: the concept names only the pin and the cut.
- The GLM/Claude doors for a wrong commit have no extra consequence beyond the ruling; `consequence` is `null` with no copy (as run-loop).

## Open issues
- Tests were not run; expected values were worked by hand and spot-checked with a scratch script (consequences, refusals, seed spread: even seeds cover all four protocols; edit/trim split 52/48 on odd, 47/53 on even). Run `node --test tests/reasoning.test.mjs` at P4.
- Oracle mirrors of `consequence` and `check` are still open (concept open item for the oracle owner).
