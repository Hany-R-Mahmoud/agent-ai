# spec7-offline (Spec 7b: install, offline play, update notice)

Paths are inside `agent-book-game/game/` unless they start with `tools/` or `tests/`.

## Done
- `manifest.webmanifest`: name "The Clerk's Hatch", short name "Clerk's Hatch", standalone, `start_url` and `scope` `./`, background `#FFFDF5` (cream, `--bg`), theme `#1E293B` (slate, `--fg`), icons 192, 512 and maskable 512 from `art/`.
- `index.html` head: `rel="manifest"`, `theme-color` meta, `apple-touch-icon` (the 192 icon), and one `<link href="offline.css">` after the last `<link>`.
- `sw.js`: precaches on install, cache-first for listed files of its own origin only (everything else, lab links included, is not intercepted), never touches `localStorage`. No `skipWaiting` on install: a new worker waits; the page sends `{type:'skip'}` after the tap. `clients.claim()` on activate so the first load is controlled. Old `abg-*` caches are deleted on activate.
- `tools/build-sw.mjs [game-folder]`: writes `VERSION` and `FILES` between the `build-sw:start/end` markers in `sw.js`. 190 files: `index.html`, `manifest.webmanifest`, top-level `*.css` (book, offline, question, style, tokens), and everything under `src`, `i18n`, `data/ch2`, `fonts`, `assets/book`, `art` except `art/social.png`. The version is a hash of the listed files plus the worker's own code outside the markers. It also exports `precacheFiles` and `versionOf` (the test uses them).
- **Re-run `node tools/build-sw.mjs` at every merge** (any change to a listed file, including `data/ch2/**` and `src/**`). If it is forgotten, browsers keep the old cache and no Update notice appears. `tests/offline.test.mjs` fails on a stale list or version.
- `src/ui/update-notice.js`: `registerOffline()` (called last in `src/main.js`) registers `sw.js` only over http(s) and not with `?hook=` or `?step=` (scratch runs; they stay worker-free). `showUpdate(onTap)` adds `div.upd > button.updbtn` to `<body>` (outside `#app`, which re-renders). Notice shows only when a worker is waiting and a controller already exists (not on first install). Tap: `postMessage({type:'skip'})`, then one reload on `controllerchange`. Nothing happens without the tap; the save is never read or written.
- `offline.css`: the notice (mint pill, 44 px target; over the top bar's free space: left and icon-only on a phone, centre with the word on desktop; the word stays for screen readers) and the safe-area rules.
- `i18n/en.json`: `update.ready` = "Update" was already present; not touched.
- `tools/stills.mjs`: `--only=offline` (notice over title, a key-points sheet and a bench; on a phone also the bench and S001 with emulated safe areas top 47 / bottom 34 through CDP `Emulation.setSafeAreaInsetsOverride`).
- `tests/offline.test.mjs`: written, not run.

## Safe areas (no `style.css` edit)
`viewport-fit=cover` was already set. The fix lives in `offline.css` (loaded last), scoped to `.bar` (top bar: height and padding-top plus left/right insets), `.rail` (bottom controls: height and padding-bottom), `.skipnote`, `.plate` (title), and on width over 600 px `.livebar .sheet` (top and height move down by the top inset). Sheet controls already used `env(safe-area-inset-bottom)` in `book.css`, `question.css` and `style.css`. With zero insets every size is unchanged. With emulated insets (top 47, bottom 34): bar 93 px (44 + 2 + 47), rail 96 px (62 + 34), notice at the top inset. Not touched: `.pile`, `.hint`.

## Play check (Playwright, fresh profile, port 5457; script was in the scratchpad, not kept)
Passed, no console or request errors:
- From the worktree: first load, worker controls the page, cache `abg-<version>` holds 190/190. Context offline, reload: title shows, art loaded, "Open the hatch" opens S001, a page turns, the save is written. Offline `?hook=1` jump to S012, Book view: the figure `fig2-7.webp` shows from cache (also `fig2-1.svg` fetches).
- Scratch copy: played S001 (save 116 chars); appended a comment to `offline.css`, re-ran `build-sw.mjs`, reloaded online: the notice shows; before the tap the page, old cache and old CSS are unchanged; tap: one navigation, only the new cache remains, the new CSS is served, the save string is identical, no notice after the reload.
- One earlier run reported `requestfailed` on two art images during a navigation away (aborted by the navigation, not offline misses); two later runs were clean. It is a race in the check, not in the game.

## Stills
8 files in `agent-book-game/qa/shots/spec7-offline/` (`style-offline-<title|read|bench|safe|safe-read>-<w>x<h>-en.png`; safe ones phone only). First version put the notice under the bar at the right: on a phone it covered the sheet's close button and the capsule ticket text. Moved into the bar's free space (measured over all 83 steps at 390, 360, 320, 1280: the leftmost bar chip starts at 92 px on a 390 phone, 62 at 360). Looked at: bench and leaflet at 390 and 1280, safe-area leaflet at 390. Not re-read after the move: title at both sizes, safe bench at 390 (numbers checked instead).

## For other owners / open
- On a 320 px phone the leftmost chip of S065 starts at 22 px, so the 44 px icon covers about 30 px of it until tapped. Fixing it needs a bar change in `app.js`/`style.css` (not mine). 360 px is clear for all but S065 (touching).
- `theme_color` is slate as the brief says; the top bar is violet-deep, so the phone status bar will be slate above a violet bar. Change one value in the manifest and the head meta if that looks wrong.
- iOS standalone ignores the manifest icons; it uses `apple-touch-icon` (192 px, iOS prefers 180).
- The shortcut: `sw.js` precaches by exact URL without the query string, so `index.html?fast=1` is served from cache as `index.html`.
- Safe-area values were verified by emulation, not on a device.
