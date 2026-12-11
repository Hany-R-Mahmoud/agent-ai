# Worker notes: bench-prompt-a (prompt-rules part a: S032 rule-scope, K24; worker 31, port 5441)

Status: bench built and play-checked. Not committed. Tests written, not run: `tests/prompt-rules-bench.test.mjs` (`node --check` only). Part b (S034 sop) is not built.

## Files
- `game/src/ui/benches/prompt-rules.js` (new): plugin `{init, legal, act, tags, engineBuild, desk, maxProbes: 1, effects, after}`; `benches/index.js`: one import, one entry `'prompt-rules'`. `prompt-rules.css` (new, `pr-` classes, tokens only), one `<link>` after `reasoning.css` in `game/index.html`.
- `game/i18n/en.json`: 38 new `prules.*` keys. `content/ch2-key-points.json`: `rules` entry K24 (6 bullets, lines 648-669); `node tools/check-key-points.mjs` -> 0 problems (build-data not run; the ruling shows the K24 statement as its one bullet until the lead regenerates).
- `tools/stills.mjs`: `--only=prompt` block (hand, bench, probe, ruling, review).

## How the bench works
- Build `{applies: ruleId[], copy: {scope, kind, externalSideEffects}}`. The tray starts empty. The copy starts as the real token, so an untouched probe is refused as `same` and burns no lamp (`state.probe = {refused:'same'}`). `engineBuild` always sends both.
- Moves (all `data-ga-action`, at least 44 px, tap-pick then tap-drop): `pick:<F1|F2|N1|N2|N3>` (tap a card on the wall or in the tray; the held card's own button is `cancel`), `drop:tray`, `drop:wall` ("Put back on the wall" button, only while a tray card is held), `cancel` (Put down, or tap the held card again; Escape not checked). Lane: `copy:scope:<file_operation|network_request>`, `copy:kind:<read|modify|retry>`, `copy:side` (glyph-only buttons with a readout; the words are in `aria-label`/`title`). `act` returns `'same'` for pick, cancel, a drop where the card already sits, and a lane tap that changes nothing; `true` otherwise.
- `tags`: `send` and a `drop` as the tray would sit use `fam.actionTags` (K24:follow when the tray is the key, K24:violate when a card that does not apply is in it); lane moves give none.
- Probe: one lamp, `consequence` only `{count}` ("Cards that apply to the copy: n."), never which cards. A refused copy (`same`, `invalid`) shows the note with "No lamp burnt."
- `effects` (ruling): one line when the tray is right (names the cards, or "no rule applies"); otherwise one line per extra card (a card from the other frame says which frame it sits in and the action's frame) and one per missing card, each ending K24. Ruling bullets and book lines come from the machine (K24 `rules[0]` first).
- Review draws: the counter-case uses the same case shape (file retry, or network retry with side effects), so the same desk draws it; checked in `style-prules-review-*`.

## What S034 does now (part b)
Superseded: part b is built in `prompt-rules-sop.js`, see `bench-prompt-rules-b.md`. What follows is the state after part a.

`isSop(c)` (`'file' in c`) dispatches. For a sop case `init` gives `{endsAt: null, actions: []}`, `legal` is empty and the desk shows one card "This bench opens in a later build." with no lever. The machine opens S034 as a `bench` phase (not `soon`) because the plugin exists, and it cannot be finished; the player can leave through the rail. Part b adds its desk, moves, `legal`, `act`, `tags` and `effects` in the same file or in `prompt-rules-sop.js` imported by it, and replaces the `isSop` branches; the `engineBuild` sop branch already matches the engine (`{endsAt, actions}`).

## Checks (log in `BF/.logs/bench-prompt-a-*.log`)
- `tools/check.mjs`: 55 files, 0 failed. `ga spec-check .worktrees/bench-prompt-a/agent-book-game --lint`: contract well formed. `check-engine.mjs prompt-rules`: keys 10/10, seeds 400/400, 0 mismatches.
- Play check `BF/.logs/bench-prompt-a-playcheck.mjs` (Playwright, fresh profile, `?hook=1`, jump S031 then S032, 1280x800), ALL OK, no console errors: an untouched copy refused (`same`), lamps 3, probes 0; an empty tray on `scope-read-config` burned a lamp and the machine returned `prompt-rules-s547495619-retry` (a network retry with side effects; `generate(seed, 'retry')` worked, the tag-fix change was not needed); a probe on a changed copy burned one lamp and showed `{count: 2}`; key trays on the retry draw, `scope-post-payment-timed-out` (N1, N2, N3) and `scope-file-write-failed-retry` (empty tray) were accepted; S032 entered `done`, `best['prompt-rules']` 1, and the machine walked on to the next required step (S001, because the jump left S001-S030 undone in the scratch save).
- Stills `agent-book-game/qa/shots/bench-prompt-a/` (390x844 and 1280x800): hand, bench, probe, ruling, review counter-case (file retry). Desktop capsule 324/324, hint bottom 239 against the hall map at 320, no text under 14 px. Phone capsule scrolls (837/352): the action token and tray are pinned on top while the wall scrolls under them, the lane is below. Fixed after the first look: the phone lane did not fill the width (`align-items: start` carried into the phone flex column).

- `npx ga shots .worktrees/bench-prompt-a/agent-book-game`: started once from BF, no image after about 4 minutes (no `qa/shots` folder written), stopped by PID. Not looked at; the bench is covered by the stills and play check above. A fresh worker can rerun it once.

## Items for other owners / open issues
- Tray start: `scope-file-write-failed-retry` and every odd-seed "no rule applies" draw are right with a tray the player never touched, so a lazy commit wins them. That is the engine contract (an unset tray is empty), and the first-pass case is meant to be the trap, but it means the lever alone can win case 3. A fix would be a bench-side "I looked" move (for example one touch of the tray or the copy before the lever works) or an engine `build` flag; lead's call.
- Ruling bullets: `data/ch2/key-points.json` is generated; the K24 bullets show after the lead runs `tools/build-data.mjs` (until then the ruling shows the K24 statement as its one bullet, `style-prules-ruling-390x844-en.png`).
- Drag is not wired (tap-pick and tap-drop only, as the brief allows); the shared drag helper can wrap `pick:<card>` then `drop:tray`.
- `?step=` and `jump` runs on a scratch save walk to the next required step (S001), not S033; a real profile goes on to S033 (read) and then S034 (the part b card above).
- Strings added (all `prules.*`): wall, action, tray, lane, scope.* (2), kind.* (3), yes, no, side, sideAria, f.* (3), card, cardTray, trayEmpty, dropHere, dropAria, back, hint, held, held.tray, probe.none, probe.count, refused.same, refused.invalid, right, rightNone, extra, extraScope, missing, soon.
