# art-wire (worker notes)

Brief: `docs/briefs/art-wire.md`. Date: 2026-12-11. Status: done.

## Done
- All 15 images copied from `assets/` to `agent-book-game/game/art/` (same names, bytes untouched).
- Title (`src/ui/app.js` `titleView`): `<picture>` with a `(max-width: 600px)` source `art/key-art-tall.webp` (1080 x 1920) and an `<img.key>` `art/key-art.webp` (1600 x 1200); `width`/`height` set, `alt=""`. CSS `object-fit: cover; object-position: 50% 0` in `art/slots.css`. The title card (`.plate`) is unchanged and covers only the lower part.
- Bench (`hatch()` in `app.js`): `<img.clerk>` `art/cast-clerk.webp` (900 x 1200, `alt=""`, decorative) replaces the grey Clerk slot inside `.window`; same box as the old slot (202 x 270 desktop, 150 x 200 phone), `object-fit: contain`. The transparent areas show the window's white.
- Icon: `index.html` now has `<link rel="icon" type="image/png" sizes="192x192" href="art/icon-192.png">` (the empty `data:,` icon is gone).
- `art/slots.css`: grey `.slot` rules removed (no screen uses one now). It keeps only the title and clerk placement rules; the file name stays so `index.html` and the `tokens.css` comment still match. The `--slot` token in `tokens.css` is now unused (not mine to edit).
- `app.js`: the `slot()` helper replaced by `art(file, width, height, cls)`.
- `i18n/en.json`: unused `slot.file`, `slot.size`, `slot.note` removed. No new key: every image here is decorative.

## Looked at
`node tools/stills.mjs agent-book-game/qa/shots/art`: title and bench at 1280x800 and 390x844 opened. Hatch is visible above the card at both sizes; no stretch, no overlap. On the phone the key art leaves a plain cream band between the hatch and the card (that is the picture's own empty space, not a gap in the layout). `npx ga shots agent-book-game`: path-000 (title), path-016 (mid-play), path-029 (result) opened; clerk shows in all three. The result slip covers part of the hatch at 1280 wide: that was already so before this change.

## Checks
`node tools/check.mjs`: 17 files, 0 failed. `npx ga spec-check agent-book-game --lint`: contract well formed. Every `<img>` in `game/src` has `width`, `height` and `alt` (the owner images, plus the book figures in `reading.js`).

## For Spec 7 (web manifest, not created here)
Icons, all in `game/art/`:
- `art/icon-192.png`, 192x192, `purpose: any`
- `art/icon-512.png`, 512x512, `purpose: any`
- `art/icon-maskable-512.png`, 512x512, `purpose: maskable`

## Vendored, not shown yet
- `area-ch2.webp` (1600x1200): Spec 2, the area opening for chapter 2.
- `part-api.webp`, `part-cache.webp`, `part-prompts.webp`, `part-skills.webp`, `part-status.webp`, `part-compression.webp` (1200x900 each): Spec 2, the part openings.
- `chapter-end.webp` (1200x900): Spec 8, the chapter end screen.
- `social.png` (1200x630): only if the owner publishes (share card meta tags).

## Manifest
The harness reads `game/assets/manifest.json`, but `checkManifest` (`node_modules/game-anything/harness/cli/lib/assets.mjs`) only walks `game/assets/` and reports any listed path that is not there as "missing on disk". The owner images live in `game/art/`, so listing them would fail the check. Left `manifest.json` unchanged. If the owner images should be recorded, move them under `game/assets/` and add `owner-authorized` entries (holder, evidence, scope) in a later pass.
Side note: `game/assets/book/fig2-1.svg` is on disk but `manifest.assets` is empty, so `ga` asset check will likely flag it (not from this work; not run here).

## Remaining
Nothing from the brief. Not run (by rule): test suites, `ga verify`, `ga checkpoint`, `ga serve`.
