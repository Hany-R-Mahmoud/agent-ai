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

## What S048 (skill-draft, part b) does now
The plugin registers for family `skills`, so S048 no longer shows the `soon` card: it opens a bench whose capsule is one card "Skill draft bench: This bench is not built yet." with only the Send lever. Sending burns a lamp (empty build is wrong). Part b replaces `desk`, `init`, `legal`, `act`, `tags`, `engineBuild` and `effects` for the draft shape (dispatch on `shape(c)`; routing helpers already return `false`/`[]` for a draft case).
- Part b needs `maxProbes` 3 for the draft but the plugin field is a plain number read by `game.js` (`plug().maxProbes > s.probes`). Exact machine change (lead, `game.js` line 234): `const max = typeof plug().maxProbes === 'function' ? plug().maxProbes(ctx()) : plug().maxProbes;` and use `max`. Part b then sets `maxProbes: ({ case: c }) => (shape(c) === 'draft' ? 3 : 1)`.
- If S048 must stay `soon` until part b merges, merge part a only with part b (or the lead hides S048).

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
