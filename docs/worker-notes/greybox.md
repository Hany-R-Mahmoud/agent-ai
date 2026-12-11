# Worker notes: greybox (P2 foundation)

Status: playable path done; `ga shots` did not produce images (see open issues). Not committed.

## Path a player walks (rough seconds)
- 0:00 title, one button "Open the hatch".
- 0:05 S001 leaflet, 2 pages (text; Figure 2-1 with caption). Next, Done: filing stamp, 0.7 s.
- 0:25 S007 bench, case 1 `msg-ok-before-second-call` (ribbons pre-connected as the case states). A natural wrong move (cross two ribbons) then Send: ruling shows the K7 effects, one lamp burns, cold mark lit.
- 0:50 "New capsule": generated case (`generate(seed,'retry')`, tagged Example data), win at 2 lamps.
- 1:30 to 2:30 cases 2 (`msg-swapped-ids`) and 3 (`msg-missing-result`), then "Capsules accepted", 2 stars, S006 glows on the rail.
- `?hook=1`: `window.__abg = {jump('S001'|'S007'), finishAll(), state()}`. `?step=S001|S007` and `?seed=N` work for `__GA__.reset`.

## Decisions
- Build model for messages (engine `messages.js`): the player's build is `{order, wires, pins}`. Ribbons start connected as the case states; re-wiring changes a tool message's `tool_call_id`; dragging reorders slips; pins name defects. `check` is right when the pins equal the defect indexes the capsule has as sent (`solve` run on the repaired list; end gap index = `messages.length`). So fixing a defect and pinning nothing is right, and pinning the defects of an untouched capsule is right. Untouched build equals the answer key. `consequence` returns the observable effects of the sent list; `ruling` lists the K rules of the key's defects and of what the player left (system_not_first K2, unknown_call_id and missing_result K5, id_swap K7 then K4, bad args K6; clean: K4, K5, or K6 for the error-reported bad-JSON twist).
- Moves are held-object actions in the game state (`pick:ribbon:t`, `pick:slip:p`, `wire:t:callId`, `move:p:to`, `cancel`; `pin:p` toggles in one tap, `send`, `continue`). Mouse/touch drag calls pick then drop; keyboard uses the buttons.
- Lamps: 3 per case, wrong send burns one (floor 0), stars = max(1, lamps left), bench stars = lowest case. Wrong send lights `cold` (no later bench in the greybox to use it). No loss state.
- Data for the greybox: `game/data/greybox.json` (S001 blocks, rules K2 K4 K5 K6 K7 with their book lines, the 3 first-pass cases), made by a one-off script copying from `data/`. Spec 1 and 3 replace it with `game/data/ch2/`.
- Removed with the bakery: scene/shell/cast/draw/rules/sound/tutorial files, `data/*` bakery sources, `i18n/zh-CN.json`, the three sprites and their license in the manifest. Kept: `ga-kernel.js` (unused), `style-pack/`, `agents/` (bakery policy, now unused), pack font and contact.ogg. `ga.json`: bakery `env`, `baselines`, `anim`, `art.staging`, `onboarding`, zh copy removed; `ux.loss: "none"`, `notext.textDriven`, `world.layout: "spatial"` added; lint clean.

## Left for Spec 1 / Spec 3
- Spec 1: real pager (sentence splits, footnotes, frames, resize keeps the saved block, figure tap-to-open, 17 px floor check), temml math, `game/data/ch2/` units. The greybox pager packs whole blocks by measuring a hidden probe; `at.block` is the page index.
- Spec 2: step router and the real rail (the greybox rail is a fixed list S001 to S011 with S002 to S006 and S008 to S011 as "later" tags).
- Spec 3: `?step=` for other steps, family benches reuse `ui/strip.js`; the test lane drawer; `first-pass.json`; `consequence`/`check` oracle mirrors; messages `generate` only varies the defect, names, ids and result order.
- Phone bench: capsule scrolls inside itself if a generated case has more than 5 slips.
- `knowledge.json` `actionTags` for K2/K4 to K7 (adapter emits `K4:follow`, `K7:violate`, `K2:follow`, `K5/K6/K2/K7:follow` on pins, `Kn:violate` on a wrong send).

## Open issues
- `npx ga shots agent-book-game` ran about 7 minutes, printed nothing and wrote no `qa/shots`. It replays the manifest's `informed` baseline through `__GA__`; the bakery `baselines`/`env` were removed (claims.agents is false) and `agents/informed.mjs` still reads the deleted `game/data/rules.json`. The lead may want a small `agents/informed.mjs` for the browser path before `ga verify`.
- Stills from my own Playwright run (1280x800 and 390x844, same path) are in `agent-book-game/qa/shots/greybox/` (title, read pages, bench, crossed ribbons, wrong ruling, retry, pinned, right ruling, done).
- `ga verify` was not run: `ux` (hook and ribbon targets are 44 px but spacing was not measured), `world` text budget, `life` cast and `feel` are unchecked.
- `tests/messages.test.mjs` written, not run (R43).
