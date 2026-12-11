# spec8-art (worker notes)

Brief: `docs/briefs/spec8-art.md`. Date: 2026-12-11. Status: done, with the open items below.

## What was already there
`game/src/ui/room-open.js` and `data/ch2/rooms.json` (`art` per room) already showed an opening card with a picture, but with `alt=""`, a fixed 1200x900 size for every image (the area image is 1600x1200) and no lazy loading. This pass fixes those, adds `art.css`, the manifest, the pack and the stills.

## Image to part mapping (from `rooms.json`; the card shows it on the room's first step)
| Image | Room (en name) | First step | Size |
| --- | --- | --- | --- |
| `area-ch2.webp` | `entry` (Entry), also `close` (Letter Rack) | S001 (S074 for `close`) | 1600x1200 |
| `part-api.webp` | `api` (Tube Room), Part 1 | S003 | 1200x900 |
| `part-cache.webp` | `cache` (Warm Shelf), Part 2 | S012 | 1200x900 |
| `part-prompts.webp` | `prompts` (Rule Desk), Part 3 | S029 | 1200x900 |
| `part-skills.webp` | `skills` (Pattern Library), Part 4 | S044 | 1200x900 |
| `part-status.webp` | `status` (Lamp Board), Part 5 | S053 | 1200x900 |
| `part-compression.webp` | `compression` (Press and Annex), Part 6 | S062 | 1200x900 |

Matches `docs/visual-assets-prompt.md` (part 1 to 6). `chapter-end.webp` is not used by the opening (Spec 8 end screen).

## Changes
- `room-open.js`: `width`/`height` per image (`SIZE` table, default 1200x900, area 1600x1200); `alt` = the room name (`t(room.nameKey)`); `loading="lazy"` on every opening except the first room's (the area opening, no attribute = eager). No file is cropped; the existing `.openart` rule (`aspect-ratio: 4 / 3`, `object-fit: cover`, `max-height: 50dvh`) only fits it.
- `game/art.css` (new, one `<link>` after `offline.css` in `index.html`): `.sheet.opening` gets `max-height: calc(100dvh - 24px)` and `overflow-y: auto` so text and Continue are reachable on a short screen; `.openart` gets a `--muted` background while it loads; under 560 px height the picture is capped at 36dvh.
- `tools/stills.mjs`: `--only=art` (needs a port as the second argument): area and the six part openings on a fresh page, logs each picture (loading, alt, natural size, network status and type, box) and whether Continue sits inside the viewport. It writes `style-art-<area|api|cache|prompts|skills|status|compression>-<size>-en.png`.

## Play check (Playwright, service worker blocked)
- Fresh profile, no hook: title, Open the hatch, the card shows `art/area-ch2.webp` (1280x800 and 390x844).
- `?hook=1` plus `__abg.jump` to S003, S012, S029, S044, S053, S062: each shows its own part image; each image answered 200 `image/webp`.
- No console error, page error or 4xx response in either size.
- Geometry: the picture box is 536x400 (desktop) and 386x290 (phone), natural 1600x1200 or 1200x900, not stretched; Continue is 154x48 and in view (bottom 675 of 800, 812 of 844).

## Stills looked at (8 opened, 14 written in `qa/shots/spec8-art/`)
Area, Tube Room, Pattern Library and Press and Annex at 1280x800 and 390x844. No overlap, no clipping, the heading, count and Continue show under the picture at both sizes. Nothing to fix. Not looked at: a short landscape screen (the 560 px rule and the scroll guard in `art.css` are untested by eye); the other three part stills (cache, prompts, status) were written but not opened.

## Manifest (`game/assets/manifest.json`)
Source: `node_modules/game-anything/harness/cli/lib/assets.mjs` (`checkManifest`, `validateReuse`); there is no separate doc. `checkManifest` walks only `game/assets/`, and `spec-check --lint` does not read the manifest. So:
- `assets`: the 17 book figures (`book/fig2-*.svg|webp`, kind `reference`), `owner-authorized`, scope `private`, licence `LicenseRef-Owner-Authorized`. `ga art-check --only assets`: PASS (17 files). It failed before (17 files not in the manifest).
- `reuse`: the 6 Outfit and Plus Jakarta Sans woff2 files (OFL-1.1, `@fontsource` 5.3.1, licence files already in `game/fonts/`).
- `outside` (own key, ignored by the harness): the 15 owner images in `game/art/` (same entry shape as `assets`, with `size` and `use`) and `fonts/temml/Temml.woff2`. A path like `../art/x.webp` in `assets` would fail the harness as "missing on disk"; moving the images under `game/assets/` is the other way, and it touches `app.js`, `room-open.js`, `rooms.json`, `index.html`, `sw.js`.
- The manifest was written by a script from the folder listing, so re-listing is one command if files change.

## `ga.json` `templateStyle.pack`
`ink-and-paper` (2.5d, ink-wash) changed to `paper-cut-theatre` (2.5d, `paper-cut`, engines plain/realtime/scene; version 1), the pack whose dimension and style equal `look.dimension` 2.5d and `look.style` paper-cut. Source: `npx ga styles --list --json`. No pack is named Playful Geometric (`flat-vector` is 2d motion-graphics, `bold-comic` is 2d pop-comic). The game does not install the pack kit (`game/style-pack/`) and keeps its own tokens, so the field is a record of the nearest pack, `status` stays `preview` (no pack is approved). `spec-check --lint`: well formed.

## For other owners
- `i18n/en.json`: alt text is the room name, which repeats the heading. For a description, add `roomOpen.alt.<room id>` keys and use them in `room-open.js` (not done: `en.json` is not mine).
- `sw.js`: rebuild the precache (`tools/build-sw.mjs`) after merge, so `art.css` is cached for offline.
- Temml font licence: copy the `temml` package `LICENSE` (MIT) into `game/fonts/temml/` and list it as `licenseFile`; then the font can move from `outside` into `reuse`.
- Book figures rights: the owner must confirm the holder and scope in the `assets` entries (written as the project owner, private).
- `close` room (S074) shows `area-ch2.webp` again; if the owner wants `chapter-end.webp` there, it is a `rooms.json` change (not mine).

## Checks
`node tools/check.mjs`: 70 files, 0 failed. `npx ga spec-check <pkg> --lint`: clean. `npx ga art-check <pkg> --only assets`: PASS. Not run (by rule): test suites, `ga verify`, `ga checkpoint`, `ga serve`, `ga shots`. Strings added: none.
