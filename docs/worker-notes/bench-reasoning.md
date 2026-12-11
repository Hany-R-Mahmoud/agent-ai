# Worker notes: bench-reasoning-a (S016 passback, part a)

Status: bench built and play-checked, stills opened at both sizes. Not committed. Tests written, not run: `tests/reasoning-bench.test.mjs` (`node --check` only). Part b (S026 prefix-binding) is not built.

## Needs a change outside my files (engine or machine)
`engine/families/reasoning.js` `generate(seed, tag)` throws `unknown reasoning tag` for the tags the machine passes (`game.js`: `generate(seed, 'review')` on a replay, `generate(caseSeed(1000 + n), 'retry')` after a wrong commit). So on a real merge a wrong commit crashes at Continue and a replay crashes at open. Exact change, one line in `generate`:
`const family = tag ?? 'passback';` becomes `const family = tag === 'prefix-binding' ? tag : 'passback';`
(S016 then draws passback cases for `review` and `retry`; ids stay `reasoning-s<seed>-review|retry`.) Part b needs more: S026 replays and retries would draw passback cases, so the machine (or the engine plus a step tag) must tell the two steps apart, for example `game.js` passing the step's `tag` to `generate`. Lead decides; until then my play check and stills patch that one line in the served file with `page.route`, they edit nothing on disk.

## Files
- `game/src/ui/benches/reasoning.js` (new): plugin `{init, legal, act, tags, engineBuild, desk, maxProbes: 1, effects, after}`; `benches/index.js`: one import, one entry. `reasoning.css` (new, `th-` classes, tokens only), one `<link>` after `injection.css`.
- `game/i18n/en.json`: 75 new `think.*` keys. `content/ch2-key-points.json`: `rules` entries K21 and K22 (6 bullets each, `check-key-points` 0 problems; `build-data.mjs` not run, so the ruling still shows the K21 statement until the lead regenerates).
- `tools/stills.mjs`: `thinkStills` block (`--only=reasoning`, also runs in the full run after the share stills) plus three review seeds at the top.

## How the bench works
- Build `{outcome, copy}`: `outcome` null until the capsule is dropped on a door (unset is wrong); `copy` is the test lane's capsule, a clone of the protocol menu's fields. `engineBuild` sends `outcome` only after a drop and always sends `copy`, so an untouched copy is refused by the engine as `same` (no lamp).
- Desk: 1 packed capsule (protocol plate with a letter emblem, three or two past replies with their cloud slips, flag lamp, or the Qwen tool slip with its role stamp), 2 test lane (the copy capsule, Probe), 3 service wall (six doors: gate, 400 stamp, bin, broken seal, question slip, tool bell).
- Moves: `pick:capsule` then `door:<outcome>` (tap-pick, tap-drop; tapping the capsule again or Put down is `cancel`). On the copy each part that has a menu is one button `flip:<field>` that steps to the next value of the engine's `menuOf` list, so every copy state is a legal engine copy: DeepSeek tools flag and clouds handed back (all, none, only tool-call replies), GLM `clear_thinking` and cloud order (in order, two swapped), Claude signatures, Qwen tool slip role. `clearThinking: true` is only reachable by flipping the copy (I-7).
- `act`: `true` for a door change or a flip (wipes the probe slip), `'same'` for pick, cancel and a drop on the door it already holds. `tags`: doors and `send` use `fam.actionTags` as the build would sit; flips give none. `effects`: ruling line "Door: ... Right/you chose X; it should be Y (K21|K22)" (K21 for Qwen, K22 otherwise); probe slip: "The copy reached the <door>." plus what the wall does there, or the refusal line. `maxProbes` 1.
- Replies in the capsule drawing (3 for DeepSeek and GLM, 2 for Claude, 1 for Qwen, the last of the tool task a plain reply) are an illustration of the case state; the data names no counts. Cloud numbers say which reply a cloud was thought for (GLM reordered shows 2, 1, 3).
- `after`: keeps capsule scroll, focus on the same control (`data-th`), scrolls the probe note into view after a probe and the service wall into view when the capsule is picked up (phone).
- S026 now: the machine opens the bench (the plugin is registered for the family), `init` returns `{}`, `legal` gives no moves and the desk is one dashed card "The thinking-block bench of this step is not built yet." with no lever. Edit and trim cases from replays draw the same card. Part b adds its kinds in `reasoning.js` (or `reasoning-<kind>.js` imported by it): it should branch `init`, `legal`, `act`, `tags`, `engineBuild`, `desk`, `effects` and `maxProbes` on `kindOf(c)`; `isPassback(c)` is the part a branch.

## Checks (logs in `BF/.logs/`)
- `tools/check.mjs`: 51 files, 0 failed. `ga spec-check .worktrees/bench-reasoning-a/agent-book-game --lint`: contract well formed. `check-engine.mjs reasoning`: 19/19 keys, 400/400 seeds, 0 mismatches. `check-key-points`: 0 problems.
- Play check `BF/.logs/bench-reasoning-a-playcheck.mjs` (port 5431, fresh profile with S001-S015 done, 1280x800, no console errors): S016 opens as a bench; tap targets all at least 44 px; doors disabled until the capsule is in hand; case 1 untouched copy refused (`same`, lamps 3), tools-off copy probed (lamps 2, copy door `ignored_by_service`, copy marker on one door), key door wins with 2 stars; case 2 gate commit is wrong, burns a lamp, Continue draws `reasoning-s547495619-retry` (needs the engine patch above), its key door wins; case 3 Qwen role flipped and probed (`read_as_tool_feedback`), key door `may_be_read_as_new_query` wins; S016 in `done`, `best.reasoning` 2, next step S017 (read). All 9 passback cases plus 8 review draws drawn by the plugin: flip controls equal the protocol's menu size and each flip changes the copy. S026 draws the card.
- Stills `BF/agent-book-game/qa/shots/bench-reasoning-a/` (390x844 and 1280x800): `think-bench`, `think-held`, `think-probe`, `think-ruling`, `think-counter` (odd draw: DeepSeek with no tools), `think-glm` (reordered), `think-claude` (unsigned). No text under 14 px. Desktop capsule 337 of 324 px (13 px scroll), counter and GLM 394 of 324; phone 921 of 352 (capsule, then copy, then wall scroll inside the capsule; the Send lever and the hint stay below it).
- Fixed after the first look: the six doors were cut off on desktop (two columns); now three columns in a wider wall column. On phone the wall sat below the fold after picking the capsule up; the capsule now scrolls it into view.

## Items for other owners
- Engine or machine change above (generate tags). Without it every wrong commit and every replay on S016 throws.
- Ruling lead rule: the case data lists `rules: ["K21","K22"]` for every passback case, so the ruling leads with K21 (`think-ruling-390x844-en.png`: a DeepSeek case opens on "RULE K21", the Qwen template). The ruling should lead with the rule the tag names (K22 unless the protocol is Qwen), for example `ruling` ordering `ids` by `actionTags` or by protocol in `engine/families/reasoning.js`.
- `game/data/ch2/key-points.json` needs `tools/build-data.mjs` to pick up my K21 and K22 bullets; until then the ruling shows the statements (the app's fallback).
- `ga shots` default path (start, done, open:S001) does not reach S016; the bench is covered by `stills.mjs` and the play check.

## Remaining
1. Open `ga shots` output if it finished after this note (it ran past three minutes in the background).
2. Run `tests/reasoning-bench.test.mjs` at the next test phase (needs `build-data.mjs` and the engine fix for nothing in this file: it does not use retry or review draws).
