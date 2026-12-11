# Worker notes: bench-prompt-b (prompt-rules part b: S034 sop, K25; worker 32, port 5442)

Status: bench built and play-checked, S032 (part a) re-checked. Not committed. Tests added to `tests/prompt-rules-bench.test.mjs` (written, not run; `node --check` only). Part a notes: `bench-prompt-rules.md`.

## Files
- `game/src/ui/benches/prompt-rules-sop.js` (new): the sop plugin `{init, legal, act, tags, engineBuild, effects, desk}`, imported by `prompt-rules.js`, which hands every case with a `file` to it (`isSop`) and keeps part a unchanged (the `icon` helper now lives in the sop file and is imported back; the `soon` card, its string and its CSS are gone).
- `game/src/ui/benches/prompt-rules.css`: sop styles appended (`sop-` classes; `ps-` is taken by pet-shop, a first draft collided and was renamed). No new `<link>`.
- `game/i18n/en.json`: 49 new `prules.sop.*` keys, `prules.soon` removed. `content/ch2-key-points.json`: `rules` entry K25 (6 bullets, lines 673, 675, 682, 687-689); `check-key-points.mjs` -> 0 problems (build-data not run; the ruling shows the K25 statement as its one bullet until the lead regenerates).
- `tools/stills.mjs`: `--only=sop` block (hand, bench, probe, ruling, review).

## How the bench works
- Build `{endsAt, actions, copy: {exists, isConfig, sizeMB}}`. The pin starts unplaced (`endsAt: null`, a commit without a pin is wrong); no extras; the copy starts as the real parcel, so an untouched probe is refused as `same` and burns no lamp. `engineBuild` always sends the copy.
- Moves (all `data-ga-action`, at least 44 px, tap-pick then tap-drop): `pick:pin|backup|stream` (a tool on the shelf, on a gate or on the parcel; the held tool's own button is `cancel`), `drop:gate:<check|classify|preprocess|execute|verify>` (pin in hand, every gate but the one it sits on), `drop:parcel` (stamp or coil in hand, not already attached), `drop:shelf` ("Put back on the shelf", only for a tool that is placed), `cancel`. Lane: `copy:exists`, `copy:config` (lamp buttons), `copy:size:-1|-0.1|0.1|1` (dial; snaps to the tenth grid, never moves against its button, 0.1 to 9.9 MB; 0.01 plus 1 gives exactly 1). `act` returns `'same'` for pick, cancel, drop where it sits, and a lane tap that changes nothing.
- `tags`: `send` and a `drop` as the rail would sit use `fam.actionTags` (follow on the key; violate for an extra the procedure does not give, or a pin past the key's gate); lane moves give none.
- Probe: one lamp, `consequence` is the copy's walk `{steps, actions, endsAt}`: a five-cell strip (walked cells lit, the end cell with a pin) and two lines ("goes through n of 5 gates and ends at X", "Extras on the copy: ..."). A missing-file copy shows the log slip as an extra (the world adds it). A refused copy shows "No lamp burnt".
- `effects` (ruling): right = one line; otherwise a pin line (right, wrong gate, or none placed), then one line per extra or missing token, or "Extras: right". The log slip is never counted as a placed or a missing token.
- Phone: the parcel and its attach slot stay pinned on top, the shelf, the rail and the lane scroll under them (`scroll-padding-top` keeps a scrolled-to control clear of the pinned part).
- Review draws: the counter-case is the same case shape (a missing file, or exactly 1 MB), so the same desk draws it (`style-sop-review-*`).

## What S032 does now
Unchanged: `isSop` only routes; part a's moves, tags, effects and desk are the same code. Re-ran part a's play check against this worktree: ALL OK.

## Checks (logs in `BF/.logs/bench-prompt-b-*.log`)
- `tools/check.mjs`: 56 files, 0 failed. `ga spec-check .worktrees/bench-prompt-b/agent-book-game --lint`: contract well formed. `check-engine.mjs prompt-rules`: keys 10/10, seeds 400/400, 0 mismatches.
- Play check `BF/.logs/bench-prompt-b-playcheck.mjs` (Playwright, fresh profile, `?hook=1`, jump S033 then S034, 1280x800), ALL OK, no console errors: pin and stamp moves (place, move, attach, put back); an untouched copy refused (`same`, lamps 3, probes 0); a wrong commit (pin at Verify, no stamp on `sop-config`) burned a lamp and the machine returned `prompt-rules-s547495619-retry`; a probe on a changed copy burned one lamp; key builds on the retry draw, `sop-missing` (pin at Check, nothing attached) and `sop-exactly-1mb` (pin at Verify, nothing attached) accepted; tags: coil on exactly 1 MB is `K25:violate`, the key is `K25:follow`; a copy at 1.1 MB shows the stream coil; S034 entered `done`, `best['prompt-rules']` 1, and the machine walked on to S001 (the jump left S001-S030 undone in the scratch save). Part a's check (`bench-prompt-b-playcheck-s032.mjs`): ALL OK.
- Stills `agent-book-game/qa/shots/bench-prompt-b/` (390x844 and 1280x800): hand, bench, probe, ruling, review. Desktop capsule 324/324, hint bottom 281 against the hall map at 320, no text under 14 px. Phone capsule scrolls (689/341). Fixed after the first look: the shelf overlapped the rail on phone (flex children shrank; now `flex: none`), the shelf wrapped on desktop (now a three-column grid), the probe slip pushed the lane past the capsule (probe button now shares the size row), a `ps-` class clash with pet-shop (renamed `sop-`).

## Items for other owners / open issues
- Ruling bullets: `data/ch2/key-points.json` is generated; the K25 bullets show after the lead runs `tools/build-data.mjs`.
- `rules.json` K25 exists already (L673-698), no change needed.
- Extras are a set, not graded by gate (engine contract); the bench draws no gate for the stamp or the coil. The book puts both under Preprocess.
- Drag is not wired (tap-pick and tap-drop only); the shared drag helper can wrap `pick:<tool>` then `drop:gate:<g>` / `drop:parcel`.
- `?step=` and `jump` runs on a scratch save walk to the next required step (S001), not S035.
- The probe is capped at one per case (`maxProbes: 1`, prediction family), shared with part a.
- Strings added (all `prules.sop.*`): parcel, shelf, rail, gate.* (5), tool.* (3), tok.log, exists, type, type.config, type.other, size, size.mb, f.* (3), existsAria, configAria, sizeUp, sizeDown, toolAria, dropPin, dropHere, attachAria, attachHere, attachNone, back, hint, held.pin, held.extra, held.placed, probe.ends, probe.extras, probe.none, refused.same, refused.invalid, right, rightLog, rightNone, pinRight, pinWrong, pinNone, extra, missing, actionsRight. Removed: `prules.soon`.

## Not done
- `npx ga shots .worktrees/bench-prompt-b/agent-book-game`: started once from BF, no image after about 8 minutes (no `qa/shots` folder written, same as part a and other benches), stopped by PID. Not looked at; the bench is covered by the stills (also `style-sop-missing-*`, the missing-file case at both sizes, from `BF/.logs/bench-prompt-b-missing.mjs`) and the play check. A fresh worker can rerun it once.
- `tests/prompt-rules-bench.test.mjs` sop tests: written, not run.
