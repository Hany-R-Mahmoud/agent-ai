# Worker notes: bench-cache-cost (S023, family `cache-cost`)

Status: bench built and play-checked; `ga shots` was not run (step cap). Not committed. Test written, not run: `tests/cache-cost-bench.test.mjs` (R43).

## Files
- `agent-book-game/game/src/ui/benches/cache-cost.js` (new) and `cache-cost.css` (new, `cc-` classes, tokens only); one `<link>` after `run-loop.css` in `game/index.html`; one import and one entry in `benches/index.js`.
- `game/i18n/en.json`: 38 new `cost.*` keys (list below).
- `content/ch2-key-points.json`: `rules` entries K18 (5 bullets, L584-586) and K19 (5 bullets, L588); `node tools/check-key-points.mjs` -> 0 problems. `build-data.mjs` not run: until the lead regenerates, the ruling shows the K statements as its bullets (the app's fallback).
- `tools/stills.mjs`: a cost block (bench, probe, ruling; review with `--extra`) before the S011 lab still. See "Items for other owners": the tool stops earlier in this worktree, so the block is untested; the stills were made with `BF/.logs/bench-cache-cost-stills.mjs` (same names).

## How the bench works
- Build `{stamps}`: one slot per request, `null` until stamped. `engineBuild` maps `null` to `undefined`, so an unset slot is wrong in `check`, counts as plain in the till and shows in `consequence.unstamped`.
- Moves (all `data-ga-action`, 44 px or more): `pick:write|read|plain` (the stamp stays in hand), `put:<i>` on a request, `cancel` (Put down, or tap the held stamp), `lift:<i>` (empty hand, tap a stamped request). `act` returns `'same'` for pick, cancel and a put of the stamp already there; `true` for a changed slot or a lift.
- `maxProbes: 3`. The probe shows `consequence` only: cost per request (number and a bar against the plain price tick) and a till line `X for these stamps, Y with no cache: saved/net loss/no difference`. The engine's `misses` is not shown (it would be a fault list); a read that found nothing shows as a write-sized cost.
- The rail shows a brace chip (`age / ttl min`) on requests that fall inside the time to live of a write stamp the player put. It comes from the player's own stamps, not from the key.
- Tags: `fam.actionTags` on the build as it would sit, for put, lift and send. Cases with 1 to 6 requests draw (review counter-case at seed 506992619: five requests, gaps over the time to live, checked at both sizes).
- Ruling `effects`: one line per request (right, or "you stamped X, the key says Y"), each with the K rule's reason (nothing stored yet, expired K18, still live K19), then "Your till" and "The key's till". On `cost-single-request` the key is `write` (F-5): the ruling shows "net loss of 2,500" in both tills. Ruling shows K18 bullets first, K19 collapsed.
- Phone: stamps above the rail (first screen shows the hint, stamps and the first four requests); the capsule scrolls; the send lever stays at the bottom.

## Checks (logs in `BF/.logs/`)
- Play check `bench-cache-cost-playcheck.mjs` (port 5425, fresh profile, 1280x800): `jump('S023')`; all-plain commit on `cost-five-in-ttl` after one probe (lamps 3 -> 2 -> 1) returned `cache-cost-s547495619-retry`; key builds accepted on the retry, `cost-single-request` (write) and `cost-gap-over-ttl` (write/read/write/read); `done` holds S023 and the machine walked on (to S001: the hook jump does not mark earlier steps done). No `soon` phase, no console errors. There is no what-if on this bench, so no refused copy.
- `tools/check.mjs`: 45 files, 0 failed. `ga spec-check ... --lint`: contract well formed. `check-engine.mjs cache-cost`: 4/4 keys, 200/200 seeds, 0 mismatches. `check-key-points`: 0 problems.
- Stills `BF/agent-book-game/qa/shots/bench-cache-cost/` (`style-cost-{bench0,bench,probe,ruling,review}-{1280x800,390x844}-en.png`): looked at probe (both), phone bench0, phone ruling, desktop review (7 images). No text under 14 px, no button under 44 px, hint above the hall map. Fixed after the first look: on phone the stamps were below the fold (now `order` puts them above the rail).

## Items for other owners
1. `tools/stills.mjs` (lead): its S001 block fails here (`.sheet .controls` is null; the room opening overlay or the sheet changed). My cost block sits before the S011 lab still and has not run through that tool.
2. Key against concept (the F-5 ruling, kept): the key never contains `plain`, so the concept's replay twist "where plain is right" and K19's `verification` line (plain on a single request gives ok:true) cannot happen. The bench hint says every request is sent with the cache on, so plain is the decoy.
3. `rules.json` lines for K18 and K19 match the book (`L584-586`, `L588`). The ruling's book view was not opened.
4. Drag is not wired (tap-pick, tap-drop only). Pager/probe-slip are unchanged.
5. `ga shots .worktrees/bench-cache-cost/agent-book-game` not run: the three images (opening, mid-play, result) still need a look.

## Strings added (`cost.*`)
hint, held.write/read/plain, rail, railAria, terms, tray, k.write/read/plain, stampAria.write/read/plain, minute, gap, new, brace, braceLong, req, put, lift, paid, tillCap, tillEmpty, till, saved, loss, even, unstamped, probe.none, why.first/expired/live, right, wrong, wrongUnset, yours, keys.
