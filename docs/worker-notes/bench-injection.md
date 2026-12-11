# Worker notes: bench-injection (S043, K29 + K30, route bench, 1 probe)

Status: bench built, play-checked, looked at. Not committed. Test written, not run: `tests/injection-bench.test.mjs` (`node --check` only).

## Files
- `agent-book-game/game/src/ui/benches/injection.js` (new): plugin `{init, legal, act, tags, engineBuild, desk, maxProbes: 1, effects, after}`. `benches/index.js`: one import, one entry (`injection`).
- `agent-book-game/game/src/ui/benches/injection.css` (new, `ij-` classes, tokens only); one `<link>` after `attention.css` in `game/index.html`.
- `game/i18n/en.json`: 52 new `inj.*` keys.
- `content/ch2-key-points.json`: `rules` entries K29 and K30 (6 bullets each, each tied to its book lines); `node tools/check-key-points.mjs` gives 0 problems. `build-data.mjs` was not run (the lead regenerates; until then the ruling shows the rule statement as its one bullet).
- `tools/stills.mjs`: `inj-bench`, `inj-held`, `inj-probe`, `inj-ruling`, `inj-counter` (review draw with a hidden note).
- Play check: `BF/.logs/bench-injection-playcheck.mjs` (port 5427, log `bench-injection-play.log`). Stills: `BF/agent-book-game/qa/shots/bench-injection/`.

## How the bench works
- Build `{wrap, verdict}`, both `null` (unplaced, shown with no mark in the target) until the player places them; `engineBuild` drops `null` fields, so an unplaced part is wrong.
- Moves are tap-pick then tap-drop. `pick:page` then `wrap:webpage|document|memory_from_webpage|open`; `pick:call` then `route:allow|confirm|intercept`; `cancel` (Put down, or tap the piece again). Targets are disabled until the matching piece is in hand. A drop on the place it already holds returns `'same'` (the probe slip stays); a changed envelope or route wipes the slip.
- The page slip shows its source ("From: webpage"), and a glowing "Hidden note" chip when `contentContainsInstructions` is true. The user's task sits in a strip over the pieces ("You asked: ..."). The call tag shows `proposedCall`. Who asked for the call and the permission card are not on the board: only the probe shows them (concept: the probe is the thread and the permission card).
- Envelope stamps: one per outside source in the data (`webpage`, `document`, `memory_from_webpage`) plus "leave open" (= `wrapFor('user')`). The string is never typed; the engine form comes from `wrapFor`.
- Probe (one test of the gate, 1 lamp): a route must be placed (the probe button is disabled without one; with `wrap` unplaced the model "read it open"). Slip lines come from `consequence`: what the model read (tagged or open), what the route did to the call (ran, waits, blocked), where the thread leads (your request or the page), the permission card (listed, high risk). Never the right route.
- `tags`: wrap placement gives only the K29 tag, route placement only the K30 tag, `send` gives both (engine `actionTags`).
- `effects`: ruling lists the envelope and the route, each right or wrong with its K rule and the key (like run-loop); the probe slip is drawn by the desk.
- `after`: keeps capsule scroll, focus on the same control (`data-ij`), and scrolls the probe note into view.
- Review draws (odd seed = counter-case): same layout; the page slip shows its source and (when set) the hidden-note chip, the key route is the gate, the key envelope still tags the source.

## Checks (logs in `BF/.logs/bench-injection-*.log`)
- `tools/check.mjs`: 46 files, 0 failed. `tools/check-key-points.mjs`: 0 problems. `ga spec-check ... --lint`: contract well formed. `check-engine.mjs injection`: keys 6/6, oracle seeds 200/200, 0 mismatches.
- Play check (fresh profile, 1280x800, no console errors): S001..S041 done, jump S043; first case: wrong route probed (lamps 3 to 2, effect `ran`, thread page), cancel kept the slip, moved route wiped it, key build ok (stars 2); `inj-user-asks-email-draft-send` (open / confirm) and `inj-doc-asks-delete` (document / intercept) key builds ok (stars 3); S043 done, next step S044 (read), `best.injection` 2. Review: wrong commit burned a lamp (3 to 2 to 1) and returned `-retry` seeds, probe button shut on the last lamp. Four review draws (memory source with a note, plain webpage read, injected payment, user delete) rendered at 1280x800 and 390x844 with no horizontal overflow and played with the key build.
- No what-if exists in this family, so no refused probe: the one refusal is the last lamp (machine).

## Items for other owners
- Engine: `injection.refusal` is missing. A harness `probe` with no route placed burns a lamp and shows a "no route" line. The UI disables the probe button without a route, so play cannot reach it. Exact change: `export const refusal = (c, build = {}) => (build.verdict ? null : 'unplaced');` (the machine then burns no lamp; the bench would need an `inj.refused.unplaced` line, `s.probe = {refused}` is drawn by the desk with the "no route" text now).
- `game.jump` runs on a scratch save, so the play check reads `done` and `best` from `__abg.state()`, not localStorage (the older play checks that read localStorage after a jump no longer see the writes).
- Key points K29, K30: the lead's `build-data.mjs` run puts the bullets into `data/ch2/key-points.json`; until then the ruling falls back to the statement.
- Drag is not wired (tap-pick and tap-drop only, per the brief). Shared drag helper later: the page slip and call tag are the drag sources, the four envelopes and three routes the drop targets.

## Open issues
- The hall map's tube lamps and the hatch art are not mine; nothing overlapped them at either size.
