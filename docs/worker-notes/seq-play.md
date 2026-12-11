# seq-play (worker 7, Spec 2b: the play loop)

Status: done, checks clean. Not committed. Tests written, not run (R43): `tests/seq-play.test.mjs`.

## Files
- `game/src/game.js` rewritten: step machine, phases `title`, `read`, `bench`, `ruling`, `lab`, `soon`. `createGame({chapter, cases, labs})`; `cases` = `{family: {cases}}` for every plugin family (main.js preloads them).
- `game/src/ui/benches/index.js` (new, the plugin interface is written at its top) and `benches/messages.js` (now the messages plugin: state, moves, legal, tags, `engineBuild`, desk, probe slip).
- `game/src/ui/app.js`: routing, top bar room name, rail by step, lab card, soon card, ruling with book lines loaded from the units. `ga-adapter.js`, `main.js`, `tools/stills.mjs`, `tools/build-chapter.mjs` (adds `labs.json`), `i18n/en.json`, `style.css` (appended block). `game/data/greybox.json` deleted. Everything loads through `seq/chapter.js`.

## Plugin interface (for the run-loop bench and the 14 later families)
`plugins[family] = { init(c) -> build, legal(ctx) -> [{id}], act(ctx, id) -> bool, tags(ctx, id) -> ['K8:follow'], engineBuild(ctx) -> engine build, desk(game) -> DOM, maxProbes }`, `ctx = { case, build, held, fam }` (`held` read/write).
Optional: `rulingAnswer(check result)`, `effects(ctx, consequence, left)` (plain lines for the ruling and the probe slip), `after(root, game)` (runs after each render). Engine side: `check`, `consequence`, `ruling`, `generate`, and `refusal(c, build)` (checked before a probe; a refusal burns no lamp and shows `state.probe = {refused}`).
The machine adds the ids `probe`, `send` (commit), `continue`, `idle`, `open:<step>` and the leaflet ids. Add a family: one import and one line in `benches/index.js`, one `cases/<f>.json` is already fetched by main.js through `Object.keys(plugins)`. A challenge step whose family has no plugin shows `soon`.
Run-loop plugin note: `engineBuild` must send a dial only after it is placed (`0` is a real answer, see run-loop-engine notes); `tags(ctx,'send')` = `fam.actionTags`.

## Machine rules (all in game.js)
- Lamps: 3 per case, minus one when the room's cold mark was lit when the bench opened (`state.stake`). Probe: one lamp, refused when it would burn the last (not legal), `maxProbes` per case. A wrong commit burns one lamp, lights `state.cold = <room id>` (for later benches in the room, not the next case of this bench), and the case returns as `generate(seed, 'retry')`. Right commit: stars = max(1, lamps left); step stars = lowest of its cases; `best[family]` = max. The cold mark is game state only (never saved) and goes out when a step in another room opens. Replays use no mark and never lower `best`.
- First pass: `steps.json` `firstPass` ids looked up in `cases/<family>.json`. Finishing a step walks to `nextRequired` (S006 before S007, book order); a `?step=` run (`state.solo`) stays on the step with `finished` true (status `won`).
- Finished steps reopen: reading from page 1 with key points (`reads[unit]` +1 on every Done), a challenge replays one case from `generate(caseSeed(reviews+1), 'review')` and adds one to `reviews[stepId]` at the right commit, no new points. Labs: card with title, `lab.link` to the experiment folder (the `url` in `data/labs.json`, pinned at commit `2531d2b58129fb6d625ddcb6f924e068b8fcd076`), `lab.mark` toggle saved in `labs`. A lab never blocks and is not walked to.
- Save after every open, Done, commit result and page turn (`atBlock(i)` -> `at: {step, block}`); reload resumes the saved step (block > 0 opens the pager). `game.reset(seed, step)` is a clean start (done is not read from the save); a plain load of the page keeps the resumed game (no reset at install).
- `__GA__`: `status()` is `won` when the current step is done; legalActions = the phase's moves plus `open:<id>` for the current room's open steps, one `idle`. `?hook=1`: `__abg = {jump(step), finishAll(), state()}`; `finishAll` puts all 83 ids in `done` (labs too, not in `labs`) and `best[family] = 3`.

## Checks
- `tools/check.mjs`: 24 files, 0 failed. `ga spec-check --lint`: clean. `ga shots`: opening and result images (`.worktrees/seq-play/agent-book-game/qa/shots/path-000.png`, `path-006.png`); the harness path was start, done, open:S001, so the result shows S001 reopened (status won).
- Play check (`.logs/seq-play-playcheck.mjs`, Playwright, fresh profile): title, S001..S006 Done, S007 key builds on its 3 cases (best.messages 3), S008 Done, S009 soon; `done` in localStorage grew to 8 ids; reload returned to S009 soon; reload at S010 returned to S010; no console errors.
- Stills `qa/shots/seq-play/` (390x844 and 1280x800): title, S001 key points, S002 leaflet, S007 bench, probe, ruling (row, book), S011 lab, S009 soon.

## Open issues
- `reading.js` (pager worker) still prints `LEAFLET S001` on every leaflet (S002 shows it); it must use the step id. It also has to call `game.atBlock(i)` on each page turn and read `state.block` on open.
- The stars on a lab card: `data/labs.json` has no stars field, so the card shows one only if `lab.stars` exists. Lead: where do the book's stars come from?
- Question steps (S075-S083) show the `soon` card for now (Spec 6). When all required steps are done the `soon` card shows `chapter.more` (Spec 8 owns the end scene).
- Seals (`seals[family]` for a beaten counter-case, I-15) are not written yet; replays only count in `reviews`.
- Drag wiring for the messages bench (`pairs()` in app.js) is still in app.js; it should move into the plugin when the second drag family arrives.
- Probe slip: first version overlapped the End gap (phone) and clipped (desktop); now a static grid row under the capsule, checked in `style-probe-390x844` and `style-probe-1280x800`.
- Old keys `rail.skip`, `done.skip`, `done.*` are unused now (left in `en.json`).
- Strings added: `seq.soon`, `bench.probe`, `bench.probeTitle`, `rail.open`, `lab.label`, `lab.note`.
