# Worker notes: bench-prefix-b (worker 24, S019 kv-work and S040 tool-loading; prefix-cache part b)

Status: S019 and S040 play through on a fresh profile. Look pass half done (see "Remaining"). Not committed. Tests not written (budget).

## Files
- `game/src/ui/benches/prefix-cache-kv.js` (new): the kv-work kind, `{init, legal, act, tags, engineBuild, desk, effects, after}`.
- `game/src/ui/benches/prefix-cache.js`: the "still being built" stub and every `isKv` guard removed; the default export dispatches on `'positions' in case` (`engineBuild` on `'withCache' in build`, because `tags` calls it without a case). Strip code unchanged otherwise.
- `prefix-cache.css`: kv rules (`kv-` classes; `.pc-lane`, `.pc-go`, `.pc-note`, `.pc-lanes` shared with the strip desk); `.pc-later` removed.
- `game/i18n/en.json`: `pcache.later` removed; 16 new keys (`pcache.kv.*`, `pcache.wrongDialUnset`).
- `content/ch2-key-points.json`: `rules` K16 (6 bullets) and K28 (5 bullets); `check-key-points.mjs` 0 problems.
- `tools/stills.mjs`: `kvStills()` plus `--only=kv` (kv probe, ruling, review, and S040's bench), also in the full run.
- S040 needs no desk change: it draws the strip desk with K28 (data cases list K12 to K15 and K28, so the ruling opens K12 and K28 is a collapsed row).

## How the kv-work desk works
- Build `{withoutCache, withCache, copy}`, all `null` (dash) until set. Each counter is a row of digit wheels (a + and a - on every place, 1 up to 10,000; `withCache` and the lane have three wheels, `withoutCache` five). Ids `dial:<field>:<signed place value>`; clamped to 1..max. 4,5 then 5,050 and 100 are reachable in 2 to 10 taps.
- Test lane: one dial "Length to try" + Probe (disabled until a length is set; also off when no lamp is spare). The probe shows only `consequence` for that length: both counts. Engine refusals: `near` (fewer than three from the real N) and `same` show a note and burn no lamp. A counter move returns `'same'` (keeps the probe slip); a lane-length move returns `true`.
- Tags: `K16:follow` (both dials right), `K16:violate` (`withoutCache` = N squared); lane carries none. `effects`: each counter right or wrong with K16 (ruling only).

## Checks (log files: `BF/.logs/bench-prefix-b-playcheck.mjs`, `bench-prefix-b-s020-playcheck.mjs`)
- `tools/check.mjs`: 58 files, 0 failed (run before the last CSS and desk edits; those are runtime-only). `ga spec-check ... --lint`: well formed. `check-engine.mjs prefix-cache`: 0 mismatches. `check-key-points.mjs`: 0 problems.
- Play check (port 5434, fresh profile, S001 to S018 done, 0 console errors): S019 opens on kv-work-4 with dials unset and probe disabled; a near length (5) refused, no lamp; length 35 probed (630 and 35), counters kept the slip; both first-pass cases accepted with the key (10/4 and 5,050/100); next step S020. S040 `cache-tool-appended-in-session` and `cache-tool-added-to-front-set` accepted with the key seam. Review draw of S019: wrong commit burnt a lamp (3 to 2), retry draw is a kv case (`...-retry`, N=125) and takes the key. Phone 390: tap targets 44 px, no sideways overflow.
- Part a's S020 play check re-run: the opening, bench drawing, tap sizes and untouched-copy refusal pass; case 1 key seam (0) accepted. Its later steps and its "block added at the front is probed" step were not re-run; that step fails on this tree (see items).

## Remaining
1. Stills: `node tools/stills.mjs <out> 5434 --only=kv` ran once and I opened only the kv probe at 1280 and 390. Fixed after the first look: the story line repeated the Clerk's slip (removed), the two counters stacked and cut off the second at 1280 (now side by side, wrapped on phone), Probe moved beside the lane dial. These were not re-shot; open `qa/shots/bench-prefix-b/style-kv-{probe,ruling,review}` and `style-tool-bench` at both sizes. `npx ga shots` not run.
2. Re-run `tools/check.mjs` (edits after its run), then the tests: add `tests/prefix-cache-kv-bench.test.mjs` (dial ids, `act` return values, tags) at the next test phase.
3. Phone: the two counters wrap into two rows, so the lever stays reachable but the lane sits below the fold (the capsule scrolls).

## Items for other owners
- Engine / part a: with the stricter `refusal` (same seam or same reused count), `cache-time-in-system` (change at the front, seam 0) has no lane copy that can be probed: edit, swap, drop and add all keep the first change at 0. Part a's play check step "block added at the front is probed" now fails for that reason. Needs either a lane tool that can move the first change later, or a probe-free first case.
- The Clerk's slip bubble overlaps the hint line at 1280 when the question text is long (kv-work asks are 25 words): `style-kv-probe-1280x800-en.png`, the shared `.slip`/`.hint` layout.
- `data/ch2/key-points.json` is generated: the lead runs `tools/build-data.mjs` at merge so K16 and K28 reach the ruling.
- Drag is not wired (tap only), as in part a.

## Strings added
16 `pcache.kv.*` / `pcache.wrongDialUnset` keys; `pcache.later` removed.
