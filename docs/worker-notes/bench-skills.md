# Worker notes: bench-skills part a (S046 skill-routing, family `skills`, K31 and K32)

Status: part a built, play-checked, stills looked at. Not committed. Test written, not run: `tests/skills-bench.test.mjs` (`node --check` only). `ga shots` not run (it hung for other benches on this machine; lead: run it when the machine is quiet).

## Files
- `game/src/ui/benches/skills.js`, `skills.css` (new, `sk-` classes, tokens only); one `<link>` after `prompt-rules.css` in `game/index.html`; one import and one entry in `benches/index.js`.
- `game/i18n/en.json`: 66 new `sk.*` keys. `content/ch2-key-points.json`: `rules` entries K32 (6 bullets, lines 804, 806, 842) and K31 (6 bullets, lines 792, 802, 806, 810); `node tools/check-key-points.mjs` gives 0 problems. `tools/build-data.mjs` not run (lead regenerates).
- `tools/stills.mjs`: `skillsStills` (also `--only=skills`, and in the full run after `delegateStills`): sk-hand, sk-probe, sk-bench, sk-ruling, sk-review.
- Play script: `BF/.logs/bench-skills-a-playcheck.mjs`. Stills: `BF/agent-book-game/qa/shots/bench-skills-a/`.

## How the bench works
- Build `{skill?, bodyArrives?, nextReference?}`, starts `{}`; a field not placed is absent (wrong), `null` (the pile, no folder) and `'none'` (the shelf) are real answers.
- Three stations. Moves (all tap-pick then tap-drop, every control a `data-ga-action`, at least 44 px):
  - Errand parcel (shows the task and, when `userTypedSlashCommand`, a clip chip) -> a spine (`skill:<name>`) or the pile (`skill:pile` = `null`). Spines show Use and Skip glyph rows (check and x with the words).
  - Body card -> one of three objects at the capsule tail: typed-command clip (`carry:clip` = client_expands_body_directly), Skill-tool hand (`carry:hand` = model_loads_body_via_skill_or_read_tool), shelf (`carry:shelf` = none). No worded buttons.
  - Thread -> folder html2pptx.md, XML reference, or No folder (`thread:html2pptx|xml|none`).
  - `pick:<item>`, `lift:<item>` (a placed item goes back into the hand, field unplaced), `cancel`. Another item may be picked while one is held.
- `tags`: send and each placement use `fam.actionTags` for the build as it would sit, filtered to the field's rule (spine and carrier K32, thread K31).
- `maxProbes: 1`. Probe button disabled until the errand is placed (UI side). Probe note: only whether the spine opens and its body loads, or that nothing opens for the pile. No what-if, no refusal.
- `effects` (ruling): the errand's facts, then spine, body and reference each right or wrong with the key and its rule.
- `after` keeps capsule scroll and focus (`data-sk`).
- Review draws: an odd seed gives a typed command on a matching task (clip chip shown) or a task no spine fits (pile is the key); same layout. Catalog size 1 to 4 spines renders.

## What S048 (skill-draft) does
Part b (below) is built: S048 opens the draft bench. The placeholder card and its keys `sk.draft.title`, `sk.draft.soon` are gone.

## Checks
- `tools/check.mjs`: 58 files, 0 failed. `ga spec-check .worktrees/bench-skills-a/agent-book-game --lint`: contract well formed. `check-engine.mjs skills`: 10/10 keys, 400/400 seeds, 0 mismatches.
- Play check (fresh profile, save pre-filled with every step before S046, 1280x800, no console errors): run A key builds on `skill-new-deck` (with one probe: "The pptx spine opens"), `skill-slash-pptx`, `skill-api-design-chat` (lamps 2, 3, 3; `best.skills` 2), then S047 opens as a read step, S046 in `done`, no `soon`. A review draw (`skills-s506992619-review`, odd: task `browse_styles`, no spine fits) solved with the key build. Run B: a wrong commit on case 1 (errand in the pile: lamps 3 to 2, retry `skills-s547495619-retry` with a new seed), then key builds, S047 opens. The probe is disabled with nothing placed.
- Stills opened: probe 1280x800, hand 390x844 (found a global `.pile` rule in `game/style.css` that wrecked the pile tile; renamed my class to `nospine`), hand 1280x800, bench 390x844, review 390x844 (all after the fix, except the probe 1280 still, taken before it and not affected).
- Not opened: ruling stills (both sizes), sk-review 1280, sk-bench 1280, sk-probe 390. The ruling text was printed by the still script and matches the play check.

## Items for other owners
- `game/style.css` has a global `.pile` rule (position absolute, 70 px wide). Any later bench that uses the class `pile` hits it. Not edited.
- Engine, optional: `consequence` is `null` until a spine is placed, but the machine would still burn a lamp on a probe then (only reachable through `__GA__` legalActions; the desk button is disabled). Same note as delegate: `export const refusal = (c, build) => (consequence(c, build) ? null : 'unset')`, plus a refused-line in the desk; tests assert no `refusal`.
- The three reference folders are fixed (html2pptx.md, XML reference, No folder) for every case, since the engine only knows the pptx pair (I-8).
- Phone: the capsule scrolls (three stations, about 900 px in about 440); the first screen shows the errand and the first spines, the hint with the instruction sits under the capsule, and the Send lever stays reachable.
- `data/ch2/key-points.json` needs `node tools/build-data.mjs` to pick up the K31 and K32 bullets (until then the ruling shows the statements).

## Strings added
66 keys with prefix `sk.` (hint, held lines, station captions, item and target names, carrier and folder names, probe lines, ruling lines, intent labels, draft placeholder).

## Open issues
- The typed-command clip does not name the command (a `/pptx` label would give the spine away).
- Drag is not wired (tap-pick then tap-drop only), as the brief allows.

---

# Part b: S048 skill-draft (K33), worker bench-skills-b

Status: built, play-checked, stills looked at. Not committed. `tests/skills-bench.test.mjs` has four new draft tests (written, `node --check` only).

## Files
- `game/src/ui/benches/skills-draft.js` (new; imported by `skills.js` as `draft`): `init`, `legal`, `act`, `tags`, `engineBuild`, `probeLines`, `rulingLines`, `desk(game, lever)`.
- `game/src/ui/benches/skills.js`: a draft case is dispatched to `draft.*` in `init`, `legal`, `act`, `tags`, `engineBuild`, `effects` (probe and ruling lines) and `desk`; `maxProbes: ({ case: c }) => (routing(c) ? 1 : 3)`. Routing behaviour is unchanged.
- `skills.css`: a draft block (`sk-card`, `sk-strip`, `sk-slip`, `sk-drop`; tokens only). `game/i18n/en.json`: 30 `sk.d.*` keys added, `sk.draft.title` and `sk.draft.soon` removed (no other user).
- `content/ch2-key-points.json`: `rules` entry K33 (6 bullets, lines 819, 821 to 826, 828; checker 0 problems).
- `tools/stills.mjs`: `skillDraftStills` (also in `--only=skills` and the full run): sk-draft-bench, -ruling, -hand, -probe, -vague-ruling, -review.
- Play script: `BF/.logs/bench-skills-b-playcheck.mjs` (log `bench-skills-b-playcheck.log`). Stills: `BF/agent-book-game/qa/shots/bench-skills-b/`.

## How the draft bench works
- Build `{missing: null | part[]}`, starts `{missing: null}` (nothing placed, wrong). `[]` = the "As drafted" stamp (a real answer, right only for `skilldraft-complete`). Lifting the last strip sets it back to `null`. A strip placed after the stamp replaces it. Same model as the delegate brief bench.
- Card: the parts already on it as strips (label and two bars), in key order; absent parts are not drawn (a gap would hand over the answer). Below, "To add to the card": placed strips (tap to lift) and, while a strip is in hand, a dashed "Put the strip on the card" button.
- Drawer: all six strips (Name, Description, Applies to, Order of steps, Confirm when, Done when) plus the stamp, including parts already on the card (a strip for a part that is there is a wrong add). A placed strip leaves a dashed gap in the drawer.
- Moves, each a `data-ga-action`, at least 44 px (checked in the browser): `pick:<part|stamp>`, `put` (drop on the card), `lift:<part|stamp>`, `cancel`. `pick` and `cancel` return `'same'` (probe slip stays); `put` and `lift` return `true`; a `put` that changes nothing returns `'same'`.
- `maxProbes` 3. The probe is allowed on the card as written (nothing placed): it runs the three test errands on the card plus the strips placed and prints "Errand 1, pick the Skill: gets through n of 3 parts" and the same for errands 2 (of 2) and 3 (of 1). No verdict, no key.
- `tags`: `send` gives the engine's `K33:follow` or `K33:violate`; strips carry none. No what-if, no refusal.
- Ruling lines: one per part, "added or left alone, was missing or already there, Right or Wrong" with `(K33)`; nothing placed gives "Nothing was placed. Missing: ...".
- Review draws: odd seed = the complete draft (counter-case, the stamp is right), even seed = a random card; both render.

## Checks
- `tools/check.mjs`: 60 files, 0 failed. `check-key-points.mjs`: 0 problems. `check-engine.mjs skills`: 10/10 keys, 400/400 seeds, 0 mismatches. `ga spec-check .worktrees/bench-skills-b/agent-book-game --lint`: well formed.
- Play check (fresh profile, save pre-filled with every step before the bench, 1280x800, no console errors): S048 run A key builds on `skilldraft-complete` (stamp), `skilldraft-vague-description` (two probes: before the strip "1 of 3", after "3 of 3"), `skilldraft-no-done-check` (confirmWhen and doneWhen), then S049 opens as a read step, S048 in `done`, no `soon`; a review draw (`skills-s506992619-review`, the complete draft) solved with the stamp. Run B: a wrong commit on case 1 (name added although present: lamps 3 to 2, retry `skills-s547495619-retry` with a new seed), then key builds, S049 opens. All draft controls at least 44 px. S046 play check re-run (runs A and B, as part a): all three cases right, wrong commit burns a lamp and gives a new seed, S047 opens, review draw solved; same results as part a.
- Stills opened: draft bench 390, hand 390, probe 390 and 1280, vague ruling 390, review 1280. Phone: the first screen shows the card, the drawer and the lever; the capsule scrolls.
- `ga shots`: see the report (it hung on this machine for part a as well).

## Items for other owners
- A probe burns a lamp and never the last one (`game.js` `canProbe`), so with 3 lamps a draft case allows 2 probes, not 3. If three probes are wanted, the machine needs the lamp rule relaxed for draft cases (lead).
- `data/ch2/key-points.json` needs `node tools/build-data.mjs` to pick up the K33 bullets.
- The concept's "card with a vague strip" has no vagueness in the data: `skilldraft-vague-description` is `description` absent, so the card shows no Description strip (engine notes).

## Strings added
30 keys with prefix `sk.d.` (hint, held lines, card and drawer captions, strip labels, slip aria labels, three probe lines, ruling lines).
