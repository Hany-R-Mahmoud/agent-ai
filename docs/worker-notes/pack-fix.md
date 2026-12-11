# pack-fix notes

## Files
- `vercel.json`: `headers` added; `framework`, `outputDirectory` and `git.deploymentEnabled` unchanged.
- `tools/serve-headers.mjs` (new): `node tools/serve-headers.mjs <port>`, no dependencies, serves `outputDirectory` and applies the `headers` of `vercel.json`. `source` is read as path-to-regexp (literals, `\x` escapes, `(regex)` groups, `:name` with `* + ?`); later rules override earlier ones for the same key, as on Vercel. No has/missing, rewrites or redirects (shortcut noted in the file). Adds `cache-control: public, max-age=0, must-revalidate` like Vercel's static default.
- `agent-book-game/game/fonts/temml/LICENSE` (new): MIT, copied from `node_modules/temml` 0.14.1.
- `agent-book-game/game/assets/manifest.json`: `Temml.woff2` moved from `outside` to `reuse` (`licenseFile` `fonts/temml/LICENSE`, version 0.14.1, MIT); the file note now names Temml under `reuse` only.
- `content/rooms.json` (+ generated `agent-book-game/game/data/ch2/rooms.json`): `close` room art `area-ch2.webp` -> `chapter-end.webp`.
- `agent-book-game/game/src/seq/chapter.js:27`: shape comment now lists `answers: {questionId: {points}}`.
- `agent-book-game/game/sw.js`: rebuilt, 202 files (adds `fonts/temml/LICENSE`).

## Headers as written (`source: "/(.*)"`)
- `Content-Security-Policy: default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'; worker-src 'self'; manifest-src 'self'; connect-src 'self'`
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`
- `source: "/(.*)\\.json"`: `Content-Type: application/json; charset=utf-8`
- `source: "/(.*)\\.webmanifest"`: `Content-Type: application/manifest+json; charset=utf-8`

## CSP play check
Script `.logs/pack-fix-csp.mjs` (BF), Playwright, a fresh context per viewport (1280x800 and 390x844), server `serve-headers.mjs` on 5462 (stopped by PID).
- Plain load: title "The Clerk's Hatch", CSP/nosniff/referrer headers on `index.html`, service worker registered (scope `/`), credits with the licence panel.
- `?hook=1`: S001 leaflet (6 key points) and full text, S017 book page with Temml MathML (1 `math`) and a figure image, S007 bench, probe-free commit and ruling ("The Clerk sends the capsule back."), index (83 rows), credits from the index, Export code view, S074 opening, chapter-end scene.
- Result at both sizes: 0 `securitypolicyviolation` events, 0 console errors or warnings, 0 failed requests. Positive control (an inline `style` attribute inserted by script) fires `style-src-attr`, so the listener and the policy both work.
- Relaxations: none. No `style=` anywhere in `game/data`, `game/src`, `game/art` or `index.html`; Temml output carries no inline styles; the only script in `index.html` is a `src` module.
- Not covered by this run: the service worker was checked as registered, not by an offline reload; benches other than S007 were not opened (their SVG goes through `innerHTML` without `style=`, grep-checked).

## Close room opening
Players see it: `openingFor` shows a room's art card the first time its first step (S074) opens and it is not done, not a `?step=` run and not resumed. The run showed `art/chapter-end.webp` 1200x900 (`room-open.js` defaults to 1200x900, no `SIZE` change needed) at 536x400 desktop and 386x290 phone. The chapter-complete scene shows the same image later (`chapter-end.js`); the owner may want a different picture for one of the two.

## Checks
`tools/check.mjs` 74 files, 0 failed; `ga spec-check .worktrees/pack-fix/agent-book-game --lint` clean; `ga art-check .worktrees/pack-fix/agent-book-game --only assets` PASS; `build-data.mjs` 0 problems, 0 chapter problems. No stills run (no layout change; geometry read from the play check).

## Open issues
- `tools/serve-headers.mjs` mirrors Vercel's header matching only for the pattern subset above; P4 should re-check against the live deployment headers once.
