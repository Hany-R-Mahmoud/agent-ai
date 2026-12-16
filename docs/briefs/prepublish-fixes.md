# Brief: pre-publish fixes (three Sonnet workers in parallel)

Decisions: `docs/reviews/prepublish-judge.md` (read it; do only the rows for your worker). Evidence for each finding: `docs/reviews/prepublish-{seo,security,pwa,performance,tester}.md`.

## Rules for every worker
- Repo root: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game`, branch `prepublish-fixes` (checked out). Do not switch branch. Do not commit.
- Edit only the files your section owns. Two other workers edit other files at the same time. If you need a change in a file you do not own, write it in your report instead.
- Leave the untracked `assets/*.png` alone. Book text in `data/*/book/` stays verbatim.
- CSP: no `style="..."` attributes, no `<style>` elements, no inline scripts (JSON-LD `<script type="application/ld+json">` is data and is allowed). Use classes or CSSOM. No `Element.animate()`, no constant `requestAnimationFrame`. Keep reduced motion and 44 px touch targets.
- Shell: no `cd`, absolute paths, one simple command at a time. Never `pkill` or `killall`; stop only your own PIDs. Do not use port 8777.
- Local server for checks: `node tools/serve-headers.mjs <your port>` from the repo root, in the background. Browser: `agent-browser` (run `agent-browser skills get core` first), your own session, closed at the end.
- Screenshots only under `/private/tmp/codex-debug-screenshots/<worker>/`; delete them when done.
- Do not run `tools/build-sw.mjs`, the unit suite or the journeys; the lead runs them once after all three finish. Run only the focused tests for your files.
- Assumed public URL: `https://agent-book-game.vercel.app`.
- Report (final message, under 250 words): files changed, each judge row done or not (with reason), focused checks run and results, anything another worker must do.

## W1: landing page and SEO (port 8791, session `claude-fix-w1`)
Owns: `agent-book-game/game/index.html`, `agent-book-game/game/landing/` (`landing.js`, `landing.css`, `img/`), new `agent-book-game/game/robots.txt`, `sitemap.xml`, `llms.txt`.
- Head of `index.html`: canonical; Open Graph (`og:type website`, title, description, `og:url`, `og:image` = absolute URL of `art/social.png` with width 1200, height 630 and alt) and Twitter `summary_large_image`; JSON-LD `VideoGame` (name, description, url, inLanguage en, isAccessibleForFree, genre, `isBasedOn` Book "AI Agent" by Bojie Li with the GitHub URL and Apache-2.0 licence); `<link rel="manifest" href="manifest.webmanifest">`; `theme-color` `#0B0A09`; `apple-touch-icon` `art/apple-touch-icon.png`; `<link rel="icon" href="favicon.ico" sizes="any">` plus the 192 px PNG; preload the two woff2 faces used above the fold (check which in `landing.css` and `fonts/fonts.css`), with `crossorigin`; make the meta CSP equal to the `vercel.json` header CSP without `frame-ancestors`.
- Images: `fetchpriority="high"` on the first panel image, `fetchpriority="low"` and `decoding="async"` on the others. Phone variants: make `-768.webp` copies at 768 px wide with `cwebp -q 80 -resize 768 0` (insets at 400 px), add `srcset` and `sizes` that match how `landing.js` sizes them; check the camera code still computes sizes from the natural image ratio, not the file width.
- Chapters: the ten cards become a plain list (no links, keep the titles), followed by one "Play free" button to `play.html`.
- Standalone redirect: in `landing.js`, if `matchMedia('(display-mode: standalone)').matches` then `location.replace('play.html')`, before any layout work.
- T3: the "Ch. I / III" counter stays above the captions at every width (z-index or caption offset).
- T4: the ending heading and its Play button are reachable by Tab: keep them in the tab order (opacity instead of visibility) and when one receives focus, scroll to the end of the track so it shows.
- T5: when the red ending is fully open, hide the counter and the header Play link (class toggle).
- T10: `<nav aria-label="Play">`.
- `robots.txt`: allow all, `Sitemap: https://agent-book-game.vercel.app/sitemap.xml`. `sitemap.xml`: only `/`. `llms.txt`: one-line summary, links to `/`, `/play.html`, the book, the repo, the licence note.
- Check at 390x844, 768x1024 and 1280x800: scroll the whole comic, Tab through the page, no console or CSP errors, no horizontal scroll; `curl -I` that robots, sitemap and llms return 200.

## W2: PWA, headers, assets and notices (port 8792, session `claude-fix-w2`)
Owns: `vercel.json`, `agent-book-game/game/play.html`, `manifest.webmanifest`, `tools/build-sw.mjs` (the service-worker template inside it), `agent-book-game/game/src/ui/update-notice.js`, `agent-book-game/game/src/seq/transfer.js` and its unit test, `agent-book-game/game/art/` (icons, social, apple icon) and new `agent-book-game/game/favicon.ico`, `agent-book-game/game/assets/manifest.json`, `THIRD_PARTY_NOTICES.md`.
- `vercel.json`: add `frame-ancestors 'none'` to the CSP, `X-Frame-Options: DENY`, `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()`; Cache-Control: `fonts/*` `public, max-age=31536000, immutable`; `art/*`, `landing/img/*`, `assets/*` images `public, max-age=604800, stale-while-revalidate=86400`; leave HTML, `sw.js` and JSON on the default. Check with `tools/serve-headers.mjs` and `curl -I`.
- Service worker (template in `tools/build-sw.mjs`): navigation requests (`request.mode === 'navigate'`) go network-first, fall back to the cached page offline; all other files keep cache-first. Keep the version, precache list and update flow. You may run `node tools/build-sw.mjs` once to test, then run `node --test --test-concurrency=1 tests/offline.test.mjs`.
- `update-notice.js`: register the service worker only after `window` `load`, then `requestIdleCallback` (fallback `setTimeout` 2 s). Keep the Update notice behaviour.
- `play.html`: meta description, `<meta name="robots" content="noindex,follow">`, a `<noscript>` line with a link to `/`, meta CSP equal to the header CSP minus `frame-ancestors`.
- `manifest.webmanifest`: description matching the landing page, `lang: "en"`, `categories: ["games", "education"]`, icons updated (192, 512, maskable 512 with `purpose: "maskable"`).
- Art (compose with Python PIL from existing files, no image generation): source `agent-book-game/game/landing/img/panel-face.webp` (the clerk) and `panel-walk.webp`, fonts in `agent-book-game/game/fonts/` (IM Fell English italic for the title). Write the script in `/private/tmp/claude-502/-Users-hanyramadan-new-era-ops-apexyard-portfolio-workspace-published-agent-book-game/aa23abf8-6125-49ba-9e67-e2083dd561b6/scratchpad/` (not in the repo). Make: `art/social.png` 1200x630 (ink panel on paper `#EFE8DA`, title "The Clerk's Hatch", line "A free browser game for the AI Agent book", hard ink offset border); `art/icon-192.png`, `art/icon-512.png` (clerk face crop on paper with an ink border); `art/icon-maskable-512.png` full-bleed paper with the face inside the central 80 % safe zone; `art/apple-touch-icon.png` 180x180; `favicon.ico` (16, 32, 48). Look at each result before you keep it.
- `assets/manifest.json` and `THIRD_PARTY_NOTICES.md`: owner art and landing images are owner-held, all rights reserved, used in this game with the owner's permission; replace "private review/staging" and "does not grant public redistribution" wording with that; `scope: "public"`; record the new icon, social and favicon files (made from the landing images). Keep book (Apache-2.0) and font credits. Then run `node tools/check.mjs` (it validates the asset manifest).
- `transfer.js`: reject pasted codes longer than 64 KiB before parsing, with the existing invalid-code message. Add one unit test; run the transfer unit test file.

## W3: game screens and Game-Anything verify (port 8793, session `claude-fix-w3`)
Owns: `agent-book-game/game/src/main.js`, `agent-book-game/game/src/app.js` and `src/ui/*.js` except `update-notice.js`, the game CSS files (`style.css`, `flat.css`, `hall.css`, `tokens.css` and others in `agent-book-game/game/*.css`), `agent-book-game/game/i18n/en.json`, `agent-book-game/qa/`, `agent-book-game/ga.json` only if needed.
- T2: the room intro and the hall show the same step count for a chapter (use the required count; mention optional steps only if the copy needs it). Search with `rg -n "steps" agent-book-game/game/src agent-book-game/game/i18n/en.json`.
- T7: the room intro has an `h1` (visually hidden is fine), like the step screens.
- Verify failures (one fix round): run `npx ga verify agent-book-game --only i18n,onboarding,readability,copy,spec` once to see them (30 minute limit, stop only its own PID if it hangs).
  - i18n and readability: the pause bar and live bar are 20-32 % covered by the top bar `h1` and `span.where` (desktop and phone, step 0), and one label "The Clerk's Hatch / Entry / 0 points / Pause" is 17 px at 1080p. Fix the layout overlap and bring that text to at least 18 px at 1080p without breaking the phone top bar.
  - onboarding and copy: the first game screen needs an explicit goal line marked `[data-ga-goal]`. Find where it used to be (`git log -S "data-ga-goal" --oneline` and `rg -n "ga-goal"`) and restore it on the first screen of `/play.html`.
  - spec: the spec review is older than the build. Run `npx ga spec-check agent-book-game --lint` and follow what it says to refresh it.
  - Run the same verify command once more after the fixes and report the table.
- Check `/play.html` at 390x844 and 1280x800: hall, room intro, one step, top bar; no console errors.
