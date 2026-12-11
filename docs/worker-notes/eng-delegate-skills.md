# Worker notes: eng-delegate-skills (Spec 3 to 5, engines only)

Status: done. Engines and tests only, no UI. Not committed. `engine/index.js` is not edited: the lead registers `delegate` (`import * as delegate from './families/delegate.js'`) and `skills` (`import * as skills from './families/skills.js'`).

## Files
- `agent-book-game/game/src/engine/families/delegate.js`, `skills.js` (new): `solve`, `generate`, `ruling`, `consequence`, `check`, `actionTags`, `answerOf` (build -> the answer it gives), `shape(c)`. `delegate.js` also exports `BRIEF`, `REPLY`; `skills.js` exports `DRAFT_PARTS`.
- `tests/delegate.test.mjs`, `tests/skills.test.mjs` (written, not run; `node --check` only).
- No `refusal` in either module: neither bench has a what-if (concept: delegate, skill-routing are route benches, skill-draft a build bench; their probe is `consequence`). Tests assert `refusal` is not exported.
- `tools/check-engine.mjs` runs both families unchanged (it takes the tags from the cases file: `delegate`; `skill-routing`, `skill-draft`).

## Checks (logs in `BF/.logs/eng-delegate-skills-<family>.log`)
- `check-engine.mjs delegate`: answer keys 8/8, oracle seeds 200/200, seed checks ok, 0 mismatches.
- `check-engine.mjs skills`: answer keys 10/10, oracle seeds 400/400 (200 per tag), seed checks ok, 0 mismatches.
- `tools/check.mjs`: checked 28 files, 0 failed.

## Rules map the ruling needs (`rules[id] = {statement, ranges}`; greybox has none of these)
K47 `[[1097,1101]]`; K31 `[[792,810]]`; K32 `[[804,806],[842,842]]`; K33 `[[819,828]]` (knowledge-rules.json `section`).

---

## delegate (S073, K47)

Cases have three shapes (`shape(c)`): `route` (`clearDeliverable`, `muchIntermediateMaterial`), `brief` (`briefHas`), `reply` (`replyHas`). The answer is `{decision: 'sub_agent'|'main_agent'}` (sub-agent only when both are true) or `{missing: field[]}` in key order. `BRIEF` = goal, scope, constraints, returnFormat, ambiguityHandling; `REPLY` = conclusions, evidenceLocations, unresolvedQuestions.

### Build object
- route: `{decision}`, set by the move **route** (drag the parcel to the annex door or onto the main desk).
- brief and reply: `{missing: field[]}`, set by the move **place**: the player drops slips from the drawer into a "to add" tray for the fields the written brief or reply lacks. `[]` (send it as written) is a real answer and is right for `brief-complete`, `reply-book-example`. Order of placing is free; unknown names are ignored.
- Nothing placed (no `decision`, no `missing`) is wrong and gives no tag, never a default.
- The drawer must hold every slip kind, including the ones already on the written brief; if the UI offers only the empty sockets, the answer is the empty sockets and the bench has no choice. A slip placed for a field already there is a wrong add.

### Engine calls
- `check(c, build)` -> `{ok, answer, fields?}`; `fields` (brief and reply only) says per field whether the call is right (added when missing, left when present).
- `consequence(c, build)` (the one probe; `null` while nothing is placed; magnitudes, never the verdict):
  - route: `{route:'sub_agent', mainContext:'brief_and_reply', deliverable:'returned'|'unclear'}` or `{route:'main_agent', mainContext:'intermediate_material'|'small'}` (what the main context ends up holding).
  - brief or reply: `{shape, fields, of}`, the count of the five (or three) fields held after the player's adds.
- `actionTags(c, build)` -> `['K47:follow']` when `check.ok`, `['K47:violate']` when not (a one-line fix sent to the annex, a brief sent as written with a field missing), `[]` when nothing is placed.
- `ruling` -> `{rules:['K47'], text, lines, example, items}`.

### What-if and refusal
None (route bench: one probe at most, below the number of targets). No `refusal` export.

### First pass (S073; ids in `game/data/ch2/first-pass.json`)
`iso-payment-callback-search` (route, sub_agent), `iso-one-line-fix` (route, main_agent: K47 trap), `brief-no-format` (brief, `missing: ['returnFormat']`).

### Generator
`generate(seed, tag)`: `id` `delegate-s<seed>` plus `-<tag>`, `tag` default `delegate`, `rules` K47, `synthetic` true. Varies task shape and which fields are present. Odd seed (counter-case): a small task (`clearDeliverable` true, `muchIntermediateMaterial` false, keep it) or a brief with exactly one field missing. Even seed: a plain draw of route (each flag 50%), brief or reply (each field present 50%); a plain draw can also land on a counter-case shape. Seeds 1 and 2 differ.

---

## skills (S046 skill-routing, K31 and K32; S048 skill-draft, K33)

Two shapes (`shape(c)`): `routing` (`catalog`, `taskIntent`, `userTypedSlashCommand`; tag `skill-routing`) and `draft` (`present`; tag `skill-draft`). The answer is `{skill, bodyArrives, nextReference}` or `{missing: part[]}` in `DRAFT_PARTS` order (name, description, appliesTo, order, confirmWhen, doneWhen). `nextReference` is not in the case data (I-8): the solver holds the pptx pair (create_deck -> `html2pptx.md`, edit_deck -> `XML reference`), null otherwise; a `skip` match beats a `use` match; the first matching skill wins.

### Build object
- routing: `{skill: name|null, bodyArrives: 'client_expands_body_directly'|'model_loads_body_via_skill_or_read_tool'|'none', nextReference: 'html2pptx.md'|'XML reference'|null}`. Moves: **drag** the errand to a spine (`skill`; `null` = back to the pile), **place** the body card at the capsule tail (`bodyArrives`: carried by the typed-command clip = client expands directly; carried by the Skill or file-read hand = model loads; left on the shelf = none), **thread** the body card to a reference folder (`nextReference`; `null` = no thread). A field not placed is `undefined` and is wrong; `null` and `'none'` are real answers.
- draft: `{missing: part[]}`, set by **place**: strips dropped onto the draft card for the parts it lacks (a drawer of all six). `[]` (leave it as drafted) is right only for `skilldraft-complete`.

### Engine calls
- `check(c, build)` -> routing `{ok, answer, fields:{skill, bodyArrives, nextReference}}`; draft `{ok, answer, fields?}` (per part, when a draft was sent).
- `consequence(c, build)`: routing (the one probe) `{spine, bodyLoads}` for the spine the errand was dragged to (`bodyLoads` = the spine's use matches the intent and its skip does not; `null` when no spine is placed or the name is not in the catalog). Draft (three probes) `{errands:[{id:'pick', moved, of:3},{id:'follow', moved, of:2},{id:'finish', moved, of:1}]}`: how far each test errand gets on the card as written plus the added strips (pick needs name, description, appliesTo; follow needs order, confirmWhen; finish needs doneWhen; an errand stops at the first part the card lacks). Never the key.
- `actionTags(c, build)`, per placed field: routing, `K32:follow`/`K32:violate` for `skill` and `bodyArrives` together (all placed ones equal the key), `K31:follow`/`K31:violate` for `nextReference` (thread to the right folder, or none when the key is none). Draft, `K33:follow` when the sent draft is right, `K33:violate` when left or sent wrong. `[]` when nothing is placed. Matches knowledge.json: K31 follow skill-new-deck, skill-edit-deck, violate wrong reference folder; K32 follow skill-slash-pptx, skill-endpoint-tests, violate skill-api-design-chat sent to a spine; K33 follow skilldraft-complete, violate skilldraft-vague-description, skilldraft-no-done-check as drafted.
- `ruling` -> `{rules, text, lines, example, items}`; `rules` = the case's `K31, K32` or `K33`.

### What-if and refusal
None. skill-routing is a route bench (one probe), skill-draft a build bench (three probes). No `refusal` export.

### First pass (ids in `game/data/ch2/first-pass.json`)
- S046 (skill-routing): `skill-new-deck`, `skill-slash-pptx`, `skill-api-design-chat`.
- S048 (skill-draft): `skilldraft-complete`, `skilldraft-vague-description`, `skilldraft-no-done-check`.

### Generator
`generate(seed, tag)`: `id` `skills-s<seed>` plus `-<tag>`, `tag` default `skill-routing` (pass `skill-draft` for the draft shape), `synthetic` true. Routing keeps the book's four-skill set (I-8) and varies which skills are in the catalog (pptx always, the others 75% each), the intent (any use or skip intent of the book's set) and the typed command (25%). Odd seed (counter-case): a typed command on a task a spine matches (body loads directly), or a task no spine matches (an intent from a skip list). Even seed: a plain draw. Draft: odd seed = the complete draft (needs no clause); even seed = each part present 70%.

---

## Open issues and defaults the data cannot support
- "Place the missing slips" (delegate brief and reply, skills draft) is my default for a bench whose data only says which fields are absent. Check the UI drawer holds every kind (see above).
- skill-draft: the concept's "card with a vague strip" has no vagueness in the data; `skilldraft-vague-description` is simply `description` absent. Default kept.
- skill-routing `bodyArrives` has no obvious move in the concept ("place the body card at the capsule's tail"); the carrier choice above is my default. The lead may fold `bodyArrives` into the typed-command clip (clip on the errand = client, none = model) and derive it, if a three-way choice reads as worded buttons.
- delegate route `consequence` shows `deliverable` and `mainContext`, which restate the parcel's two flags in the world's words; the UI shows them as the parcel's weight and load, not as a verdict.
- Oracle mirrors of `consequence` and `check` are still open (concept open item); tests cover them on the answer keys and hand-made builds only.
