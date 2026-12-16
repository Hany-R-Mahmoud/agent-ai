# Pre-publish review: PWA (reviewer "pwa")

Date 2026-12-16. Skill `agent-pwa`, audit route. Local server `tools/serve-headers.mjs 8783`, browser session `claude-prepublish-pwa` (Chrome 158, headless).

**Verdict: ready with fixes.** The PWA works after the move to `/play.html`: install data is valid, offline play works after one visit, saved progress survives the route change. No blockers. The Game-Anything subset has 5 failing suites (section 3); none is a PWA problem.

## 1. Findings

| id | severity | what is wrong | evidence | suggested fix | effort |
|---|---|---|---|---|---|
| P1 | should | Icons still show the old look (cream `#FFFDF5` tile, navy, purple/green marks). The manifest colours moved to ink-on-paper (`#0B0A09`, `#EFE8DA`), so the home-screen icon and the splash screen no longer match. | `art/icon-192.png` and `art/icon-maskable-512.png` viewed; old manifest had `#FFFDF5` / `#1E293B` (`git show 779b8c0:agent-book-game/game/manifest.webmanifest`). | Redraw the three icons in the new look (owner art). Keep the Clerk mark inside the middle 80%. | M |
| P2 | should | The maskable icon is not full-bleed. It is a rounded cream tile inside a white frame, so square or squircle masks show a white edge. The circle mask is fine. | `art/icon-maskable-512.png` viewed (white border around a rounded tile, mark spans roughly 25% to 80%). | Make the maskable background fill the whole 512 square with the paper colour. | S |
| P3 | should | Update is manual and only happens inside the game. The worker never calls `skipWaiting`; the "Update" notice is created only by `src/ui/update-notice.js`, loaded from `play.html`. A returning player (or a player who opens `/` first) gets the old cached page (cache-first) and sees no prompt on the landing page. For players who cached the old game at `/`, the old game boots, finds the new worker and shows the notice, so they do get the landing page after tapping Update. If they never tap, they stay on the old game. | `sw.js:894-920` (waiting worker, `message` `skip` only), `update-notice.js:25-37`. `landing/` has no `register` call (`grep` found none). | Accept as designed, and note it for launch: first deploy reaches old players only after they tap Update. Optional: let the landing page show the same notice. | S |
| P4 | should | Players who installed the old version keep the old manifest until the browser refreshes it. Until then the installed icon launches `/`, which after the update is the landing page, not the game. Identity is not duplicated: the old manifest had no `id` and `start_url` `./`, so its id was `/`; the new `id: "./"` resolves to `/` too. | Old manifest (`git show 779b8c0:...manifest.webmanifest`) vs `manifest.webmanifest:6-8`. | No code change needed. Make sure the landing page has a clear "Play" button (it has 11 links to `play.html`, `index.html:21,59,79-88,97`). | S |
| P5 | nice | Install is browser-native only. There is no `beforeinstallprompt` capture, no install button, no iOS "Add to Home Screen" hint. The landing page (the first page most visitors see) has no `<link rel="manifest">`, so the browser install icon appears only after a visitor reaches `/play.html`. | `grep -n "manifest" index.html` returns nothing; `pwa_inventory.py` found no `beforeinstallprompt`, `appinstalled` or standalone code. | Optional: add the manifest link and `theme-color` to `index.html`. The install UI is a product choice. | S |
| P6 | nice | `index.html` has no `theme-color`. In a standalone window opened at `/`, the bar colour comes from the manifest, so it works, but a browser tab on the landing page keeps the default. | Browser: `/` returned `theme: null`; `/play.html` returned `#0B0A09`. Page background on both is `rgb(239,232,218)`. | Add `<meta name="theme-color" content="#0B0A09">` (or the paper colour) to `index.html`. | S |
| P7 | nice | First visit to the game downloads about 7.6 MiB in the background (885 files) because the worker installs everything at once. About 0.9 MiB of it is landing files. One failed file fails the whole install (all-or-nothing `addAll`), so offline would then not be ready, although the game would still play online. | `build-sw.mjs` file list measured: 885 files, 7.57 MiB; `landing/*` plus `index.html` 880,791 bytes; biggest file 328 KB. `sw.js:901`. | Fine for a static game. Optional: split the precache so only the active chapter is cached first. | M |
| P8 | nice | `apple-touch-icon` points at the 192 px "any" icon (iOS prefers 180). No `lang`, `categories` or `screenshots` in the manifest (the richer install dialog on Android/desktop uses screenshots). | `play.html:10`, `manifest.webmanifest`. | Optional polish. | S |

## 2. What I checked

Evidence is from the browser unless a file path is given.

- **Manifest.** Served with `application/manifest+json; charset=utf-8`, `cache-control: public, max-age=0, must-revalidate`. `id "./"`, `start_url "./play.html"`, `scope "./"`, `display standalone`, `orientation any`, name and short name present. Icons 192 and 512 `any` plus 512 `maskable`, real PNGs (192, 512, 512). `start_url` is inside `scope`. Linked once, from `play.html:8` only. Colours: `theme_color #0B0A09`, `background_color #EFE8DA`; `tokens.css:4 --bg: #EFE8DA`, the page body computes to `rgb(239, 232, 218)`, so the manifest matches the new look.
- **Identity across the route change.** Old manifest `start_url "./"` with no `id` gives id `/`; new `id "./"` also gives `/`. Same app, so an installed copy updates in place.
- **Service worker.** `sw.js` registered from `src/ui/update-notice.js:28-41` as `register('sw.js')`, scope `http://localhost:8783/` (confirmed with `getRegistrations`). It skips registration for `?hook=1` and `?step=`. Precache list includes `index.html`, `play.html`, `manifest.webmanifest`, `landing/*`, top-level CSS, `src`, `i18n`, `data`, `fonts`, `assets/book`, `art` (not `art/social.png`). Cache `abg-8cfe9d0c67a6` held 885 entries, including `/play.html` and `/index.html`. The `VERSION` in `sw.js:4` equals the hash `build-sw.mjs` computes now, so the list is up to date. Cache-first, same-origin, listed files only, GET only; `/` maps to `index.html`. Old `abg-*` caches are deleted on activate.
- **Offline.** After one visit to `/play.html`, with `set offline on` (`navigator.onLine` false): `/play.html`, `/play.html?utm=1` and `/` all loaded; the landing page showed 6 of 6 images; the game opened Chapter 1 and showed "NOW ENTERING ... Continue". Unlisted URLs (for example `/play`) have no offline fallback and the server gives 404 online too; acceptable.
- **Saved progress across the route change.** I started Chapter 1 on `/play.html`, which wrote `agent-book-game:v2` (146 bytes, `save.js:4-5` keys `agent-book-game:v1` and `:v2`). Opening `/` (same origin) and then `/play.html` offline showed the same 146 bytes. Keys did not change in the route move, and localStorage is per origin, so old players keep progress.
- **Update flow.** Read from code (`sw.js:899-910`, `update-notice.js:12-26`): new worker waits, notice shows only when a controller exists, tap posts `skip`, page reloads once on `controllerchange`. I did not run a live version bump because that needs a project edit.
- **Headers.** `sw.js` and the manifest are served with `max-age=0, must-revalidate`; CSP includes `worker-src 'self'; manifest-src 'self'`.

## 3. Could not check

- The real Chrome/Edge install prompt, the Android install dialog and an iOS "Add to Home Screen" run (headless, no device). Installability from the manifest looks complete (name, 192 and 512 icons, `start_url`, `display`) but is unverified in a UI.
- A live update from the old deployed version (no old build available; reasoned from code and git history).
- Standalone-window behaviour and the real splash screen.
- Production HTTPS origin behaviour (Vercel) and the real domain.

## 4. Game-Anything verify subset

Command (repo root, 30 minute limit): `npx ga verify agent-book-game --only launch,restart,input,coreLoop,i18n,onboarding,readability,copy,assets,difficulty,spec`. It finished in under 3 minutes with exit code 1. Log deleted after reading.

| suite | result | message |
|---|---|---|
| launch | PASS | loads, API complete, no errors |
| restart | PASS | reset and snapshot/restore are exact |
| input | PASS | clicked "continue", state changed; all 2 actions clickable |
| coreLoop | PASS | 58 episodes ran clean, 12 reached an ending |
| i18n | FAIL | `1001/informed/desktop/en step 0`: pause bar (`main.screen.bench.pausebar`) is 20% covered by `h1`; `.../phone/en step 0`: pause bar is 32% covered by `span.where` |
| onboarding | FAIL | `en`: show an explicit goal line `[data-ga-goal]` on the first screen in this language |
| readability | FAIL | 1 text under 18px at 1080p: "The Clerk's Hatch / Entry / 0 points / Pause" (17px); 2 occlusions: pause bar and live bar are 20% covered by `h1` |
| copy | FAIL | `en`: show an explicit goal line `[data-ga-goal]` on the first screen in this language |
| assets | PASS | 113 asset files (owner-authorized 113) |
| difficulty | PASS | turn pressure follows the plan (rho 1.00 >= 0.9 over 4 checkpoints and 12 matched runs) |
| spec | FAIL | 0 built, 0 missing, 0 broken, 45 not assessed of 45; R1 not assessed (review belongs to an older playable build) |

Notes:
- The `h1` and `span.where` overlap with the pause/live bars (i18n, readability) is a layout finding from the visual v3 top bar. It matches AGENTS.md known-problem territory; the owner decides. Suggested to the layout and design reviewers.
- `onboarding` and `copy` fail on the same missing `[data-ga-goal]` element: one fix clears both.
- `spec` fails because the spec review is older than the current playable build, not because of code.
- Side effect: the command rewrote the tracked file `agent-book-game/qa/subsets/launch-restart-input-coreLoop-i18n-onboarding-readability-copy-assets-difficulty-spec/verification.json` (shows as modified in `git status`). I did not revert it. Run `git checkout` on that file if you do not want the new result committed.

## 5. Cleanup

Server PID 82508 stopped, browser session closed, screenshots and the verify log deleted from `/private/tmp/codex-debug-screenshots/pwa/`. No project file edited except this report (and the `verification.json` side effect above).
