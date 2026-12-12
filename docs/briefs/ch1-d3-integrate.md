# Brief: Chapter 1 Stage D3, rooms 2-5 integration (id `ch1-d3-integrate`)

Read `docs/briefs/ch1-d-common.md` (and the `ch1-common.md` it points to), then the two notes `docs/worker-notes/ch1-d1-loop-routes.md` and `docs/worker-notes/ch1-d2-safety-review.md`. Their "Changes for the lead" / "Lead-owned changes" sections are your task list. The earlier workers stopped (provider credits ran out); their engine edits are committed. You are the only worker now, so the shared-file rule in `ch1-d-common.md` does not apply to the files listed below.

## Do

1. Tags: in `data/ch1/coverage-map.json` set `"tag": "messages"` for C1-S011, `"tag": "run-loop"` for C1-S013, `"tag": "injection"` for C1-S024. Run `node tools/build-data.mjs`.
2. Room end for every room: in `agent-book-game/game/src/ui/app.js`, replace the C1-S008-only `endIntake` and the hard-coded `C1-room-intake` lookup with the room the player just finished, so each Chapter 1 room (after C1-S008, C1-S015, C1-S022, C1-S027) shows the same room completion screen with Book hall and Continue. The last room ends with the chapter end as now. Chapter 2 rooms must behave exactly as before (check how Chapter 2 moves between rooms before you change anything; if Chapter 2 has no room completion screen, keep it that way and key the new behaviour on the chapter's room data, not on chapter IDs).
3. Rule shown once: in `content/ch1/key-points.json`, C1-K07 and C1-K12 repeat a point, so the RULE box shows the statement twice. Keep one copy of each. Rebuild data; run `node tools/check-key-points.mjs` if it exists for the chapter.
4. Customer slip: in `app.js` `customerSlip`, when the case has its own authored `ask`, show it before the family's generic task line (C1-S011 shows the conversion question). Chapter 2 cases: confirm their slips are unchanged (screenshot S007 before and after).
5. Credits: pass the active chapter id to the credits page (`app.js`, `agent-book-game/game/src/ui/credits.js`) and use a Chapter 1 statement of changes ("Chapter 1 text, figures and reference answers") from `agent-book-game/game/i18n/en.json`; Chapter 2 keeps its text.
6. Backdrops: the owner's room art just arrived (`agent-book-game/game/art/ch1-*.webp`, `world-map.webp`, `area-ch1.webp`). At 1280×800 and 390×844, check the hall, the Chapter 1 opening, and one reading step and one bench in each of the 5 rooms: the art must not hide or crowd text or controls. If it does, fix with layout/CSS only (scrim, position), never by editing the images.

## Files you own

`data/ch1/coverage-map.json`, `content/ch1/key-points.json`, `agent-book-game/game/src/ui/app.js`, `agent-book-game/game/src/ui/credits.js`, `agent-book-game/game/i18n/en.json`, `agent-book-game/game/*.css`, generated `agent-book-game/game/data/ch1/`, tests for the files you change.

## Server

`npx ga serve agent-book-game` (it has no `--port` flag; it uses 24448, which is free) in the background; stop it by PID at the end. Screenshots to `/private/tmp/codex-debug-screenshots/ch1-d3/`; look at each.

## Checks once at the end

`node tools/build-data.mjs`, `node tools/build-sw.mjs`, `node tools/check.mjs`, `node --test --test-concurrency=1 tests/*.test.mjs` (output `.logs/ch1-d3-units.log`), `node --test --test-concurrency=1 tests/e2e/j11-book-hall.test.mjs` (output `.logs/ch1-d3-j11.log`).

## Reply

12 lines or fewer: each of the six items (done / not, file), unit totals, J11 result, screenshot folder, anything left.

## Added by the lead: item 7, layer separation (owner words U33, U34 in `docs/ch1-slice-feedback.md`, round 3)

The owner says the top layer blends into the layer under it: text runs over shapes in the backdrop, and the game parts (lamps/attempts, pointers, Send, slips, cards) get lost against the paper background and the art. Fix it in both chapters, with CSS and layout only (`*.css`, and `app.js`/`stage.js` only if a wrapper element is needed):

1. Backdrop layer: put the room art and the paper pattern behind a scrim so it reads as background: dim and soften it (for example a slate or cream overlay at 55-70% plus a small blur or reduced saturation on the art). It stays recognisable but quiet.
2. Play layer: every panel, slip, card, bin, lamp row, stars/points pill, hint line, ruling and the Send control sits on a solid, fully opaque surface (no transparency on surfaces or text), with the existing 2px slate border and hard offset shadow, so its edge is clear against any art.
3. No text directly on art or on the dotted paper: any line of text that sits on the background gets its own opaque surface.
4. Decorative background dots/circles: none inside or behind play areas; keep them only in empty margins, still (U28).
5. Contrast: text on its surface meets WCAG AA (4.5:1 body, 3:1 large and UI edges); measure a few with a script and report.
6. Before and after screenshots at 1280×800 and 390×844: hall, Chapter 1 opening, one reading page and one bench in each Chapter 1 room, Chapter 2 S007 and one Chapter 2 reading page. Look at each and say in your notes whether every control is easy to tell apart from the background.
