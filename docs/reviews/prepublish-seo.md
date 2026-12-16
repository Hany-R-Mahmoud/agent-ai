# Pre-publish review: SEO and AI-search readiness

Reviewer: seo (skill `agent-seo`). Date: 2026-12-16. Report only; no project file besides this one was touched.

**Verdict: ready with fixes.** The landing page is crawlable and has a good title, description, one H1 and real text in the HTML. Nothing blocks publishing, but link previews are bare, `/play.html` has almost no metadata, and robots, sitemap and llms.txt do not exist. Most fixes are small.

Counts: blocker 0, should 6, nice 6.

Paths are relative to `agent-book-game/game/` unless noted.

## Findings

| id | severity | what is wrong | evidence | suggested fix | effort |
|---|---|---|---|---|---|
| S1 | should | `/` has no Open Graph or Twitter/X tags. A pasted link shows a bare title with no image. | `index.html:3-13` has no `og:*` or `twitter:*`. `seo_audit.py --url http://localhost:8781/` reports `missing_open_graph=[og:title, og:description, og:image, og:url, og:type]`, `twitter_card=missing`. | Add `og:type=website`, `og:title`, `og:description`, `og:image` (+ `og:image:width/height/alt`), `og:url`, `twitter:card=summary_large_image` and matching title/description/image. Needs the real domain for absolute `og:image` and `og:url` (see D1). | S |
| S2 | should | The existing share image `art/social.png` is a poor card. The left half (about 590 of 1200 px) is empty cream, with no title or words. It is also in the older "Night Exchange / Playful Geometric" look, not the new ink-on-paper look of the landing page. | Viewed the file: 1200x630 PNG, 318 KB, blank left half, grey clerk silhouette on the right. `docs/briefs/art-wire.md:5` says it was made for the old design. Not in the service worker precache (`docs/worker-notes/spec7-offline.md`), so it is fine to replace. | Make a new 1200x630 card from the landing art (panel-walk or panel-face) with "The Clerk's Hatch" in the title face and one short line. Keep the key text inside the middle 1000x500 so it survives crops. Keep it under 1 MB. | M |
| S3 | should | `/play.html` has a title but no meta description, no canonical, no Open Graph, no `h1`, and an empty body for crawlers. | `play.html:6` title only; body is `<div id="app"></div>` plus a module script. Rendered DOM in Chrome: title "The Clerk's Hatch", `h1 = "The Book"` (a screen heading, not the page), no description, no canonical. Audit: `h1_count=0`, `main=False`, `description=missing`. | Add a description, canonical and OG tags to `play.html` (static, in the head). Add `<noscript>` with one line and a link to `/`. Decide indexing first (see S4). | S |
| S4 | should | No decision on whether `/play.html` should be indexed. As built it can be indexed with a thin, JS-only page that competes with `/` for the same brand query. | `play.html` has no `robots` meta; `vercel.json` has no `X-Robots-Tag`. | Recommended: `<meta name="robots" content="noindex,follow">` on `/play.html`, so `/` is the one result and the play link stays crawlable. Do not also block it in robots.txt, or Google cannot see the noindex. If the owner wants the game itself to rank, keep it indexable with the S3 fixes and a distinct title such as "Play The Clerk's Hatch". Owner decision. | S |
| S5 | should | No `robots.txt`, `sitemap.xml` or `llms.txt`. Each returns 404. | `curl` on the local server: `/robots.txt` 404, `/sitemap.xml` 404, `/llms.txt` 404. Nothing in `agent-book-game/game/` or `vercel.json`. | Add `robots.txt` with `User-agent: *` / `Allow: /`. Add a `Sitemap:` line and a `sitemap.xml` (only `/`, plus `/play.html` if indexable) only once the domain is known. Until then, keep a SITE_URL-gated generator (`agent-seo/scripts/generate_sitemap.py`) and do not commit a final sitemap. Needs the real domain. | S |
| S6 | should | No canonical on `/`. Vercel serves `/`, `/index.html` and any `?x` query as separate URLs. | `index.html` has no `<link rel="canonical">`. Audit: `canonical=missing`. | Add `<link rel="canonical" href="https://DOMAIN/">`. Needs the real domain. Also pick one host (apex or www) and redirect the other in Vercel domain settings. | S |
| S7 | nice | No structured data. | `seo_audit.py`: `json_ld_types=none` on both pages. | Optional JSON-LD on `/` only, matching visible text: `VideoGame` (or `WebApplication` with `applicationCategory: "EducationalApplication"` or `GameApplication`), `inLanguage: en`, `isAccessibleForFree: true`, `isBasedOn` a `Book` with the author Bojie Li and the GitHub URL, plus `license` Apache-2.0 for the source. Do not promise rich results. CSP allows inline `script` only with a hash or nonce: `script-src 'self'` blocks an inline JSON-LD block only if it executes, and `application/ld+json` is not executed, so it is allowed. Needs the domain for `url`. | S |
| S8 | nice | `llms.txt` is missing. It is not a ranking or citation lever, but it helps coding agents and AI readers that fetch it. | `/llms.txt` 404. | Add a short `llms.txt`: one-line summary, link to `/`, link to `/play.html`, the book and repo links, the licence note. A short plain "What this is" paragraph in the landing page is worth more than the file. | S |
| S9 | nice | Favicon setup is thin. Only `art/icon-192.png` is declared; `/favicon.ico` is 404. `index.html` has no `apple-touch-icon` or `theme-color` (`play.html` has both). | `index.html:9`; `curl /favicon.ico` 404; `play.html:7-10`. | Add `apple-touch-icon` and `theme-color` to `index.html`. Optional: a small SVG or 48 px icon for the tab. Google accepts the 192 px PNG, so this is polish. | S |
| S10 | nice | The page title and description are fine but can say more about what the game teaches. Title is 38 characters; description is about 150. | `index.html:7-8`: "The Clerk's Hatch \| AI Agent Book Game". | Optional: keep the title; make sure the first words of the description carry the topic ("Learn how AI agents work..."), which they already do. No change needed unless the owner wants "free" or "ten chapters" in the snippet. | S |
| S11 | nice | Manifest description is out of date with the landing copy. | `manifest.webmanifest:3`: "Pack each night request so the Clerk behind the hatch has what he needs..." | Align with the landing description. Install prompts and some app stores show it. | S |
| S12 | nice | All ten chapter links on `/` go to the same `play.html`, so the anchor texts add no distinct targets. | `index.html:79-88`. | Fine for now. If chapter deep links ever exist, point each at its own URL. | S |

## What I checked

- Raw HTML of `/` and `/play.html` (`index.html`, `play.html`), served by `tools/serve-headers.mjs` on port 8781.
- `seo_audit.py` on both pages; status and content type of `/`, `/play.html`, `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/favicon.ico`, `/landing`, an unknown path.
- No-JS readability of the comic: the H1, all captions, alt texts, the chapter list and the book credit are in the static HTML (`index.html:24-100`). `landing/landing.js` only adds a typed overlay (`aria-hidden`) and scroll effects; it does not inject the text. The ending block is hidden by script only (`landing.js:111-114`), so crawlers see it. Result: readable without JavaScript.
- Heading order on `/`: one H1, H2 for each section, H3 inside the steps list. No skips.
- `lang="en"` on both pages. Viewport on both.
- Rendered DOM of `/play.html` in Chrome (session `claude-prepublish-seo`, closed): title, H1 "The Book", no description or canonical.
- `art/social.png` (viewed), icon sizes (192, 512, maskable 512), manifest icons.
- `vercel.json`: no redirects, rewrites, `cleanUrls`, or `X-Robots-Tag`. `/play` (no extension) will 404 on Vercel as it does locally. The CSP does not block the `social.png` request (crawlers fetch it directly).

## What I could not check

- Real-domain items (D1): canonical, `og:url`, absolute `og:image`, sitemap, `Sitemap:` line, JSON-LD `url`. Nothing here can be validated until the domain exists.
- Live Vercel behaviour: the `x-vercel-cache` static check, the real 404 page, www/apex redirects.
- Search Console, indexing, and how any social network renders the card (needs a public URL).
- AI answer (AEO) audit: the product is not published yet, so there is nothing to test.
- A Rich Results test for JSON-LD (not added yet).

## D1: where a real domain is needed

Canonical (S6), `og:url` and absolute `og:image` (S1), `sitemap.xml` and the `robots.txt` `Sitemap:` line (S5), JSON-LD `url` and `image` (S7), and the `llms.txt` links (S8, can be relative). Add them together once the domain is chosen. Do all of it as static HTML so the pages stay static on Vercel.
