# Pre-publish findings: judge decisions

Owner decision, 2026-12-16: fix every "should" and "nice" finding that can be fixed now. Opus judges each finding; Sonnet workers implement. Reports: `docs/reviews/prepublish-{seo,security,pwa,performance,tester}.md`.

Assumed public URL: `https://agent-book-game.vercel.app` (the owner has not chosen a domain). Every absolute URL (canonical, Open Graph, sitemap, robots, JSON-LD, llms.txt) uses it; when the real domain is chosen, replace that one string with `rg -l "agent-book-game.vercel.app"`.

| Finding | Decision | Worker |
|---|---|---|
| S-1 licence scope private | Fix: owner art stays owner-held (all rights reserved, used in this game), drop "private staging" wording, `scope: "public"` | W2 |
| S-2 clickjacking | Fix: `frame-ancestors 'none'` in the CSP header and `X-Frame-Options: DENY` | W2 |
| S-3 stale landing via SW | Fix: the service worker serves page navigations network-first with cache fallback | W2 |
| S-4 email and local paths in history | Skip: history rewrite is irreversible and the email already shows on every GitHub commit; local paths are only in docs, not served | none |
| S-5 Permissions-Policy | Fix | W2 |
| S-6 innerHTML | Skip: only build-time data reaches it, no player text | none |
| S-7 transfer code size | Fix: cap pasted code length; keep all current checks | W2 |
| S-8 HSTS | Check after the first deploy (Vercel sends it); no change now | none |
| S-9 meta CSP drift | Fix: meta CSP equals the header CSP (minus `frame-ancestors`, which meta ignores) on both pages | W1 (`index.html`), W2 (`play.html`) |
| S-10, S-11 | No action needed (reviewer confirmed fine) | none |
| SEO S1 OG and Twitter tags | Fix | W1 |
| SEO S2 share image | Fix: new 1200x630 `art/social.png` composed from the landing ink panels and the title (no new generation) | W2 |
| SEO S3 `/play.html` head | Fix: description, `noscript`, theme colour | W2 |
| SEO S4 index `/play.html`? | Fix: `noindex,follow` on `/play.html` | W2 |
| SEO S5, S8 robots, sitemap, llms.txt | Fix | W1 |
| SEO S6 canonical | Fix | W1 |
| SEO S7 JSON-LD | Fix: `VideoGame` with `isBasedOn` the book, visible-text only | W1 |
| SEO S9, T9 favicon, apple-touch-icon, theme-color on `/` | Fix: W2 makes the files, W1 links them | W1, W2 |
| SEO S10 title | Skip: already good | none |
| SEO S11 manifest description | Fix | W2 |
| SEO S12, T1 chapter cards all link to play.html | Fix: chapter cards become a plain list (no links); one Play button under the list | W1 |
| PWA P1, P2, P8 icons old look, maskable not full-bleed, 180 px | Fix: new icons composed from the landing ink art, maskable full-bleed, 180 px apple icon | W2 |
| PWA P3 update only inside game | Covered by S-3 | W2 |
| PWA P4 old installs launch `/` | Fix: landing redirects to `play.html` when opened in standalone display mode | W1 |
| PWA P5 no manifest link on `/` | Fix: add the link; no custom install button | W1 |
| PWA P6 theme-color on `/` | Fix | W1 |
| PWA P7, Perf P3 7.6 MB precache during boot | Fix: register the service worker only after the page `load` event and an idle moment; keep full offline precache | W2 |
| PWA manifest `lang`, `categories` | Fix; screenshots skipped | W2 |
| Perf P1 hero priority | Fix: `fetchpriority="high"` on the first panel, low priority on the rest | W1 |
| Perf P2 oversized images | Fix: phone-size variants with `srcset`/`sizes` | W1 |
| Perf P4 95 modules, 38 stylesheets | Skip: a bundler step is a large build change with regression risk; record in REPORT | none |
| Perf P5 Cache-Control | Fix: fonts 1 year; images and art 1 week with stale-while-revalidate; HTML, `sw.js`, JSON stay default | W2 |
| Perf P6 font preload | Fix: preload the two faces used above the fold on `/` | W1 |
| Perf P7 inline CSS | Skip: CSP forbids inline styles | none |
| Perf P8 minify JSON | Skip: Vercel brotli covers most of it | none |
| T2 step count 40 vs 35 | Fix: one number, or "35 steps plus 5 optional" | W3 |
| T3 caption over counter at 768 | Fix | W1 |
| T4 ending CTA not reachable by Tab | Fix | W1 |
| T5 counter and two Play buttons on the red ending | Fix: hide counter and header Play when the ending is open | W1 |
| T6 play.html noscript | Fix | W2 |
| T7 no h1 on room intro | Fix | W3 |
| T8 320 px ruling cut | Skip: the "More below" cue works | none |
| T10 nav label | Fix: label "Play" | W1 |
| T11 domain | Covered by the assumed URL | W1 |
| GA verify i18n, readability: top bar covered by `h1` / `span.where`, 17 px label | Fix, one round | W3 |
| GA verify onboarding, copy: missing `[data-ga-goal]` | Fix, one round | W3 |
| GA verify spec: review older than build | Refresh with the spec tool, one round | W3 |
