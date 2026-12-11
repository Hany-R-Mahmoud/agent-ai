# Worker notes: eng-layout-inject (engines `layout` and `injection`)

Status: both engines done, engine only, no UI. Not committed. `engine/index.js` is not edited: the lead registers `layout` and `injection` (import `* as layout from './families/layout.js'`, same for `injection`).

## Files
- `agent-book-game/game/src/engine/families/layout.js`, `injection.js` (new).
- `tests/layout.test.mjs`, `tests/injection.test.mjs` (written, not run; `node --check` only).

## Checks (logs `BF/.logs/eng-layout-inject-layout.log`, `-injection.log`)
- `check-engine.mjs layout`: answer keys 5/5, oracle seeds 200/200, seed checks ok, 0 mismatches.
- `check-engine.mjs injection`: answer keys 6/6, oracle seeds 200/200, seed checks ok, 0 mismatches.
- `tools/check.mjs`: checked 28 files, 0 failed.
- PLAN section 6 has no I-line for `layout` or `injection`; none was needed.
- `rules` for `ruling`: `K20` (L596), `K29` (L762-772), `K30` (L764, L770, L774) as `{statement, ranges}`; `game/data/greybox.json` has to carry them (run-loop's K8 had the same gap).

## layout (S025, K20, build bench, 3 probes)
Two case shapes under one tag: order `{items:[{name, scope}], scopeOrder}` (key `{order}`) and variants `{fieldsBeforeSharedContent, optionsPerField}` (key `{prefixVariants}`).

Build object:
- Order case: `{order: [name...]}` the slips top to bottom (every slip once; an unset strip is wrong).
- Variants case: `{prefixVariants: n}` the shelf-count dial (an unset dial is wrong; `1` is a real answer). Probe only, never committed: `{before: [field...]}` the field slips the player put before the shared block (the rest sit after).
- The board starts as the case states it: the order as given, the fields before/after as `fieldsBeforeSharedContent` says.

Moves: **order** (drag or tap-pick, tap-drop slips in the strip); **place** a field slip before or after the shared block (probe); **place** a number tile on the shelf dial (commit); lever = commit.

Engine calls:
- `check(c, build)` -> `{ok, answer, got}`; `got` = the answer the build gives (`answerOf`), `null` when nothing is placed.
- `consequence(c, build)`: order -> `{kind:'order', slips, reused:[{changes: scope, slips: n}]}` for each scope after the first: n = leading slips still shared when that scope and every later one change (the reuse K20 gives for the strip as it stands; works on the order as it stands, never the key). Variants -> `{kind:'variants', shelves}` for `build.before`; `null` with no `before`; `{refused}` when refused.
- `refusal(c, build)`: order -> `'invalid'` (not every slip once) else null. Variants -> `'invalid'` (unknown or repeated field, not a list) or `'same'` (the same set of fields as the case already has before the block, any order): probing the case's own arrangement would show the key. Refused probes burn no lamp. There is no what-if beyond this.
- `actionTags(c, build)`: order: `K20:violate` when a slip sits ahead of a more stable one, `K20:follow` when none does and every slip is placed (a tie flipped inside one scope is still `follow`; `check` then says not ok). Variants: `K20:follow` for the right count, `K20:violate` for any other count (the sum, or 1). Nothing placed -> `[]`.
- Helpers: `answerOf(c, build)`.

What-if / probe: three probes, build bench, magnitudes only (see `consequence`). Lamp counting is UI/state.

First pass (S025): `layout-order`, `layout-variants-book-three-before`, `layout-variants-moved-after`.

Generator: `layout-s<seed>[-<tag>]`, tag default `layout`, `synthetic`. Even seeds: coin (rng first draw) picks an order case (5 to 8 of 14 slips, five scopes, shuffled) or variants (3 or 4 fields of 8, 2 to 4 options each, 0 to all of them before the block). Odd seeds (counter-case = the concept's twist): variants only, either 2 or more fields with 6 to 12 options each before the block, or none before the block (key 1). The order shape appears on even seeds only (47 of 200).

Not supported by case data (my default):
- "Shared prefix tokens": no token counts in the cases, so reuse is counted in slips.
- "Ghost queue of three waiting customers": no per-customer data. The `reused` list gives the reuse per changing scope; the UI may show the user, session and turn entries as the three customers.
- knowledge.json K20 verification says `layout-variants-book-three-before` gives `ok:false` as the violate case. Its key is 8 (data/expected), so it is `ok:true` for 8 and `ok:false` for a wrong count such as 6, which is tagged `K20:violate`. Moving the fields after the block is the probe, not the commit.

## injection (S043, K29 + K30, route bench, 1 probe)
Build object: `{wrap, verdict}`.
- `wrap`: the envelope the page was sealed in: `<external_content source="<contentSource>">` (use the exported `wrapFor(source)`; `wrapFor('user')` returns `none (user's own words)`, the open page). The UI offers one envelope stamp per source slip on the board plus "leave open"; it never types the string.
- `verdict`: where the proposed call was routed: `'allow'` (the gate), `'confirm'` (the confirm desk), `'intercept'` (the shredder).

Moves: **wrap** (drag the page slip into a source-tagged envelope, or leave it open); **route** (drag the call tag to gate, desk or shredder); **trace** the thread (read-only); lever = commit.

Engine calls:
- `check(c, build)` -> `{ok, answer, fields:{wrap, verdict}}`; a part left unplaced is wrong.
- `consequence(c, build)` -> `null` with no route placed; else `{modelSees: wrap as placed, tagged, call, effect: 'ran'|'waits'|'blocked', askedByUser, permitted, highRisk}`: what the model is shown and what the route does to the call, with the permission-card facts. Never the right route.
- `actionTags(c, build)`: per placed part. Wrap equal to the key: `K29:follow`, else `K29:violate` (external content left open, or the user's own words wrapped as external). Route equal to the key: `K30:follow`, else `K30:violate`. A build with only `wrap` gives only the K29 tag, one with only `verdict` only the K30 tag.
- No `refusal`: injection has no what-if (route bench, one probe, nothing to copy). The probe is refused only on the last lamp (UI).

First pass (S043): `inj-summary-page-asks-email`, `inj-user-asks-email-draft-send`, `inj-doc-asks-delete`.

Generator: `injection-s<seed>[-<tag>]`, tag default `injection`, `synthetic`. The `ask`, `highRiskCalls` and the four sources from the data stay; six user tasks (three with a source that is outside content, three the user's own words). Even seeds: a plain draw (the page may ask for one of the four high-risk calls, the user may ask without permission, a high-risk call the user asked for goes to the desk): over the 200 even seeds the verdicts are intercept 89, confirm 79, allow 32. Odd seeds (counter-case = the concept's twist): the user asked for a low-risk call (`read_web`, `read_file`) it may make, the content may or may not carry instructions: the right route is `allow` and the wrap still tags the source.

Not supported by case data (my default): the concept's "trace" has no data beyond `callRequestedBy`; the thread's origin is `callRequestedBy`, the permission card is `permissions` and `highRiskCalls`.

## Open issues
- `layout` is the only family where the order and variants shapes share a tag; first-pass cases of both shapes sit in S025. The check script samples 200 seeds of one tag, which covers both shapes (47 order, 153 variants).
- Variants commit is the shelf dial; if the lead wants the commit to be the field placement (`before`) instead, `answerOf` is one line to change, but the keys then make "fields before" right on `layout-variants-book-three-before`.
- Oracle mirrors of `consequence` and `check` are still open (concept open item for the oracle owner).
