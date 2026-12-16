# Pre-publish review: performance

Verdict: **ready with fixes**. No blockers. The landing page is fast on desktop (Lighthouse 99) but slow to reach its largest paint on a throttled phone (LCP 4.7 s) because six images load at once. The game's first visit also starts a 7.9 MB service-worker download.

Method: `node tools/serve-headers.mjs 8784`, agent-browser session `claude-prepublish-perf`, Lighthouse 13 via `npx` (Chrome present), Chrome trace via `agent-browser profiler`. Loopback timings are not real-network timings; the throttled numbers below are Lighthouse simulated Slow 4G / 4x CPU.

## Findings

| id | severity | what is wrong | evidence | suggested fix | effort |
|---|---|---|---|---|---|
| P1 | should | Mobile LCP on `/` is 4.7 s (score 32). All six landing images (1,052 KiB) start together, with no priority hints, so the hero `panel-walk.webp` (328 KB) shares the slow link with 700 KB it does not need yet. | Lighthouse mobile simulate: LCP 4.7 s, FCP 0.9 s, perf 83. `lcp-discovery`: `fetchpriority=high` not applied (request is discoverable and eager). `index.html:26` has no `fetchpriority`; no `loading` attributes on lines 26-52. Network: 13 requests, 1,069,494 B at 390 px. | Add `fetchpriority="high"` to `panel-walk` (`index.html:26`) and `fetchpriority="low"` (and `decoding="async"`) to the other five. Re-measure; expect LCP to drop toward the hero's own transfer time. | S |
| P2 | should | Images are oversized for what they show; no phone variant. Lighthouse estimates 474 KiB saved. | `image-delivery-insight`: `panel-walk` 328 KB (195 KB wasted), `panel-face` 284 KB (173 KB), `panel-steps` 131 KB (35 KB), `inset-boot` 41 KB, `inset-hand` 30 KB, `rise` 47 KB. Displayed size vs file at 390 px wide (DPR 1): `panel-walk` 401x529 from 1536x1024, `panel-face` 232x284 from 1024x1536, `inset-hand` 124x126 from 400x414, `inset-boot` 119x91 from 400x414. At 1280: `panel-walk` 1152x768 from 1536x1024 (fine), `panel-face` 460x563 from 1024x1536. | Re-encode at lower quality (webp q70-75) first. Then add a 768 px-wide variant of the two big panels via `srcset`/`sizes` for viewports under 600 px. AVIF is a hypothesis (typically 30-50% smaller than webp for flat inked art); I did not test it. | M |
| P3 | should | First visit to `/play.html` starts a service-worker install of 885 files, 7.9 MB, during game boot. It competes with the game's own requests and uses data for chapters the player may never open. `cache: 'reload'` also bypasses the HTTP cache, so files already fetched are fetched again. | `sw.js:899-901` `addAll(FILES.map(... cache:'reload'))`. Byte count from the `FILES` list on disk: data 594 files 3.63 MB, assets 113 files 1.13 MB, art 17 files 0.93 MB (includes `social.png` 311 KB, which no page needs offline), landing 8 files 0.88 MB, src 119 files 0.87 MB, fonts 0.29 MB. `registerOffline()` is called inside boot, `src/main.js:216`, not on idle. | Register after `load` and an idle callback. Drop `art/social.png` and `landing/*` from the list (or precache only the chapter being played, others on demand). Warn players on metered data, or accept the cost and say so. | M |
| P4 | should | `/play.html` loads 151 requests: 95 un-bundled ES modules, 38 render-blocking stylesheets (22 are per-bench CSS). Lighthouse mobile perf 85, FCP 3.3 s, TTI 5.0 s. The module chain is 4+ levels deep, so each level costs a round trip on a slow link. 159 KiB of CSS and 61 KiB of JS are unused at first paint. | `play.html:12-48` (37 `<link rel=stylesheet>`); resource timing: 95 script, 39 link, 12 fetch; Lighthouse `render-blocking-insight` est. 2,690 ms, `unused-css-rules` 159 KiB (`style.css` 64 KB of 65 KB unused at load, bench CSS 100% unused), CLS 0.027. | Cheapest: concatenate the bench CSS files (build step already exists: `tools/build-*.mjs`) or load a bench's CSS when its room opens. Add `<link rel="modulepreload">` for the first two module levels. Full bundling is optional. | M |
| P5 | should | No cache lifetime beyond Vercel's default: every file, including fonts and webp art, is revalidated on each visit (conditional request) instead of served from cache. `vercel.json` sets no `Cache-Control`. | Local server response for `/`: `cache-control: public, max-age=0, must-revalidate` (same as Vercel's static default; I could not check the live host). `vercel.json:11-31` has only CSP, nosniff, referrer and content-type rules. File names are not fingerprinted, so `immutable` is not safe. | Add a header rule for `/fonts/(.*)`, `/landing/img/(.*)`, `/art/(.*)`: `public, max-age=86400, stale-while-revalidate=604800`. Keep html, `sw.js`, `manifest` on revalidate. | S |
| P6 | nice | Fonts are not preloaded, so the headline first paints in the fallback and swaps in (small layout shift). `font-display: swap` is set on all faces, which is right. | `index.html:10`, no `<link rel=preload as=font>`. Fonts requested at 41 ms, after `fonts.css`; mobile CLS 0.001-0.0024, desktop 0.0005 (all good). On desktop the LCP is the H1 (156 ms), so it waits on the swap. Three woff2 on `/`: IM Fell normal 59.9 KB, italic 57.8 KB, Special Elite 53.3 KB (171 KB). No unused weights download: Outfit and Plus Jakarta are declared but not fetched on `/` or `/play.html`. | Optional: preload `special-elite` and `im-fell-english-latin-400-normal` (needs `crossorigin`). Subsetting the two IM Fell files to the glyphs used could save about half. | S |
| P7 | nice | `/` pulls `fonts/fonts.css` (declares 8 faces) and a separate `landing.css`; both block render. Lighthouse flags 280 ms est. | `render-blocking-insight`: `fonts.css` 3.4 KB, `landing.css` 7.6 KB. | Inline `landing.css` in `<head>` or merge with the three faces it needs. Minor. | S |
| P8 | nice | Large `data/` payload (4.6 MB on disk) is only reached through the precache (P3); first play fetches `i18n/en.json` 85 KB (no transform-time minify visible) and the chapter files it opens. | `en.json` 84,930 B transferred on `/play.html`; `data/ch*/key-points.json` 20-116 KB each. | Minify JSON in the build step. Vercel compresses text with brotli, so the gain is small; low priority. | S |

## What looked good
- Desktop `/`: Lighthouse 99 (FCP 0.3 s, LCP 0.9 s, TBT 0, CLS 0), accessibility 100, best practices 100, SEO 100. Mobile `/` default run: 83 (see P1).
- Scroll smoothness of the landing comic: 240 programmatic scroll steps at 1280 px, p95 frame 16.8 ms, no long tasks. At 390 px: 0 frames over 20 ms. One cold run had a 250 ms frame (first scroll, likely image decode/raster of the large panels); two warm runs had none. Chrome trace over a 240-step scroll (unthrottled, 74k events): `FireAnimationFrame` 89 ms total over 469 frames (about 0.19 ms each, max 1.55 ms), `Layout` 33.5 ms, `Paint` 22.6 ms, max single task 10.5 ms. `landing.js:130` stops the rAF loop when `progress === target`, and the scroll listener is passive. Per-frame cost is not a problem at 4x slower CPU either (extrapolated, not measured).
- Layout shifts: all images have `width`/`height`; CLS 0.0005-0.0031 on `/`, 0.014-0.027 on `/play.html` (Lighthouse "good" is below 0.1).
- TBT 0 ms on both pages.
- Page weight on `/`: 13 requests, 1,069,494 B at 390 px; 12 requests, 1,053,350 B at 1280 px. Images are 860 KB of that, fonts 171 KB, CSS+JS 22 KB.

## Biggest files

Landing `/`:
| file | bytes |
|---|---|
| `landing/img/panel-walk.webp` (LCP candidate on phone, not preloaded, not lazy, no priority) | 328,360 |
| `landing/img/panel-face.webp` | 283,566 |
| `landing/img/panel-steps.webp` | 131,512 |
| `fonts/im-fell-english-latin-400-normal.woff2` | 59,880 |
| `fonts/im-fell-english-latin-400-italic.woff2` | 57,808 |
| `fonts/special-elite-latin-400-normal.woff2` | 53,296 |
| `landing/img/rise.webp` | 47,388 |
| `landing/img/inset-boot.webp` | 40,838 |
| `landing/img/inset-hand.webp` | 29,844 |
| `landing/landing.js` + `landing.css` + `fonts.css` | 7,260 + 7,114 + 2,884 |

`/play.html` first load: 151 requests, 1,332,785 B transferred at 390 px. Largest: `i18n/en.json` 84.9 KB, `style.css` 65.3 KB, the three woff2 (171 KB), `src/ui/app.js` 37.6 KB, `src/game.js` 28.4 KB, `benches/messages.js` 21.1 KB. Chapter data and room art load as the player opens them. On disk: `data/` 4.6 MB, `assets/` 1.4 MB, `art/` 1.2 MB (`social.png` 311 KB, `clerk-reactions.webp` 186 KB, `clerk-directions.webp` 157 KB), `assets/book/ch1/n8n-workflow-grayscale.svg` 218 KB, `assets/book/fig2-7.webp` 141 KB.

Before first paint on `/`: `index.html`, `fonts/fonts.css` and `landing/landing.css` (render-blocking), `landing.js` (deferred). First paint at 116 ms (loopback). The six images and three fonts follow.

## Lighthouse scores (Lighthouse 13, run via `npx`, local server, no compression)
| page | form factor | throttling | perf | a11y | best practices | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|---|---|
| `/` | desktop | simulate | 99 | 100 | 100 | 100 | 0.3 s | 0.9 s | 0 | 0 |
| `/` | mobile | simulate (default) | 83 | 100 | 100 | 100 | 0.9 s | 4.7 s | 0 | 0.001 |
| `/` | mobile | devtools (`--preset=perf`) | 73 | n/a | n/a | n/a | 2.0 s | 6.9 s | 0 | 0.004 |
| `/play.html` | mobile | simulate | 85 | not run | not run | not run | 3.3 s | 3.3 s | 0 | 0.027 |

## Could not check
- Real-network and real-device timings; the live Vercel host (compression, real `Cache-Control`, HTTP/2 or 3). The local server does not compress, so Lighthouse text-compression results are not meaningful and I did not report them.
- AVIF and phone-variant sizes (not encoded; no files were created in the repo).
- Scroll smoothness on a throttled CPU or a real phone (extrapolated from an unthrottled trace).
- Service-worker install time on a slow link (computed from file sizes, not timed).
- `/play.html` beyond the hall screen (room, reading and bench screens, chapter data loads).
- Lighthouse was fetched through `npx` for this review; it is not installed locally.

No files other than this report were created or changed in the repo. The server (PID 80485) and browser session are stopped; temporary files are under the session scratchpad only.
