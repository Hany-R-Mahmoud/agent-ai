# Brief: landing page at `/`, and one look from the landing page into the game

Owner words, 2026-12-15:
1. The landing page must be the first thing at `/`. No `/landing/` route.
2. Today the landing page (ink on paper, ochre, red, IM Fell English, Special Elite) and the game (cream, slate, violet, pink, amber, mint, Outfit, Plus Jakarta Sans) look like two different products. Carry the landing page's colours and feel into the game, from the landing page through the hall and into the rooms, so outside and inside are in harmony. You decide how; record the decision.

## Where you work
- Repository root: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game`, branch `landing-page` (already checked out; the landing page is commit `779b8c0`). Stay on it. Do not commit; the lead commits. Leave the untracked `assets/*.png` alone.
- Read first: `AGENTS.md`, `DESIGN.md`, `agent-book-game/game/tokens.css` (every colour, type size, border, radius, shadow lives there), `agent-book-game/game/landing/` (the landing page), `docs/briefs/landing-inkwell.md`.
- A local server already serves `agent-book-game/game` at http://127.0.0.1:8777 (the owner's; do not stop it). For your own checks start another port and stop only your own PID (no pkill or killall).

## Part 1: route
- The landing page becomes `agent-book-game/game/index.html` (served at `/`). Move its CSS, JS, fonts and images so its paths work from the root (for example keep them under `landing/` and point to `landing/...`).
- The game moves to its own entry, for example `agent-book-game/game/play/index.html` or `play.html`. Pick the smallest change that keeps every relative path, the service worker, the web manifest (`start_url` should open the game), save data and transfer codes working. Remove the `/landing/` page. All landing "Play" links go to the new game entry.
- Update every reference to the old entry: `tools/build-sw.mjs`, `tools/serve-headers.mjs`, `tools/stills*.mjs`, `tools/play-chapter.mjs`, `tests/` and `tests/e2e/`, `agent-book-game/ga.json`, `vercel.json` if needed, and docs that name the entry (`AGENTS.md` "browser entry" line). Search with `rg "index\.html"` and for `localhost`/port paths in tests.
- Check that the service worker caches the game entry and that offline play still works (`tests/offline.test.mjs`).

## Part 2: harmony
Decide the approach and write it at the top of `docs/worker-notes/landing-harmony.md` (5-10 lines: what changes, what stays, why). Guidance:
- Work through `tokens.css` first: base paper, ink, the main action colour, the four object/role hues, shadows, borders, radii, and the heading and label fonts. Shared code only; the same look in every chapter. Prefer changing token values over editing many rules.
- Aim: the game reads as the same product as the landing page. Paper and ink base, ochre as the spot accent, the red as the one "Send"/main action colour if it fits, hard offset ink shadows, typewriter (Special Elite) for small labels and counters, IM Fell English for big headings. Body text must stay easy to read for long book pages: keep a plain readable body font (Plus Jakarta Sans is fine, or a readable serif) at the current sizes.
- The four object and message-role colours (system, user, assistant, tool; slips, ribbons and so on) must stay clearly different from each other, with their words and shapes, and meet WCAG AA contrast for text on them. Retune them toward muted, ink-friendly versions of the same hue families rather than removing them.
- The game's room and chapter images are the owner's flat colour art (`art/*.webp`) and stay as they are. Make the frames and surfaces around them fit (ink borders, paper mats) so they sit well inside the new look. Do not generate or replace any game image. The Clerk mascot sheets stay.
- Fonts: the landing fonts are already self-hosted under `landing/fonts/`. If the game uses them, move them to the shared `fonts/` folder and update both pages; keep the licence files beside them and update `THIRD_PARTY_NOTICES.md`.
- Keep the game's rules: page CSP blocks inline `style` attributes and `<style>` elements (use classes or CSSOM); no `Element.animate()`; no constant `requestAnimationFrame`; keep reduced motion; touch targets at least 44 px; no text change in `data/*/book/` (book text stays verbatim).
- Update `DESIGN.md` "Visual language" to describe the new look.

## Checks (in this order, once each)
1. `node tools/build-data.mjs` if you touched content, then `node tools/build-sw.mjs`, then `node tools/check.mjs`.
2. Unit tests: `node --test --test-concurrency=1 tests/*.test.mjs`.
3. Journeys (the entry changed): `node --test --test-concurrency=1 tests/e2e/*.test.mjs`.
4. Replay two rooms at both sizes and look at the shots: `node tools/play-chapter.mjs ch1 --out /private/tmp/codex-debug-screenshots/harmony-ch1` and the same for `ch6`. Read each `summary.json` (errors, overflow, offscreen, covered must be empty).
5. In a browser at 390×844 and 1280×800: `/` (landing, scroll to the end), click Play, the hall, one room, a reading page, the ruling sheet, the room end. Check contrast of the message-role colours. No console errors.
- One fix round per failure group. Report anything still failing with the command and the error.
- Screenshots only under `/private/tmp/codex-debug-screenshots/`; delete them when done.

## Report (final message, under 350 words)
The route you chose and the files changed for it; the harmony decision in 3-5 lines; token changes (old to new for the main ones); check, unit, journey and replay results with counts; what you saw at both sizes; anything not done or not checked.
