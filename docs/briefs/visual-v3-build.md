# Brief: visual v3 build (items 1, 2, 3, 6, 7)

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Game files under `agent-book-game/game/`.

What to build is decided in `docs/reviews/v3-plan-summary.md` (column "Build"). The three plans `docs/reviews/v3-plan-{sonnet,sol,gemini}.md` hold the concrete details (files, selectors, line numbers); use them, and where they differ follow the summary. Do not build items 4 (chapter colour) or 5 (room icons).

## Items

1. **Top bar** (`src/ui/app.js` `bar()`, bar rules in `style.css`, `flat.css`): wordmark, room name, family tag and points become quiet text (no pill border or shadow); the room name takes the free width (`flex: 1 1 auto; min-width: 0`). Pause, Index and Book hall stay real buttons. At max-width 600px one row: room name, `N pts`, then Pause, Index, Book hall as 44x44 icon buttons (glyph shown, the word kept in the DOM as visually hidden text, `aria-label` equal to the old word). Keep `.pausebtn`, `.idxbtn`, `.hallbtn`, `[data-ga-ui="pause"]`, `.bar .where`, `.bar .pts b`. Prune the old bar size rules instead of stacking new ones. Target: "Async Task Desk" and "Tool Shelf" show whole at 390 px.
2. **Clerk shoulders**: the two sheets `art/clerk-directions.webp` and `art/clerk-reactions.webp` (1080x1080, 3x3, 360 px cells) fade the shoulders to transparent. Make the bottom edge a hard, clean cut with normal antialiasing, no green fringe, keeping every cell's face position exactly (the cells must not jump when `mascot.js` swaps them). Sources: `/private/tmp/claude-502/-Users-hanyramadan-new-era-ops-apexyard-portfolio-workspace-unpublished-agent-book-game/aa23abf8-6125-49ba-9e67-e2083dd561b6/scratchpad/mascot-v2/` (`characters/clerk/*.png` source sheets, `public/mascots/*.webp` the shipped atlases; the page-mascot build scripts are in `/Users/hanyramadan/.claude/skills/page-mascot/scripts/`, see whether the fade comes from a build option). Prefer a fix that keeps the shipped alignment (for example: hard alpha only in the lower band of each cell of the shipped atlas, or a rebuild with the fade turned off that passes the skill's `verify.py`). Write scripts and work files in that scratchpad folder, not in the repo. Then re-seat the Clerk in `art.css` (`.window .clerk.mascot`, phone rule, `.clerkrule .clerk.mascot`) so the cut sits on the window's bottom edge and the bun keeps headroom at 1280 and 1024 desktop widths and at 390.
3. **Message bench part tags** (`src/ui/benches/messages.js`, `style.css`, `flat.css`): remove the floating `.ptag` bubbles (`drawParts`, `.parts`, `.ptag*`, the `.capsule.intro` extra padding). Add a one-line legend `.parts-key` inside the capsule above the slips: five small swatches matching the real parts with their `bench.part.*` names. It shows on the first capsule (not review) until the player's first move. Add a small `button.partsbtn[aria-pressed]` "Name the parts" (new i18n key in `i18n/en.json`) next to the hint in the desk footer that shows or hides the legend on any capsule. Check `app.js`'s list of what moves into `.deskfoot`.
4. **Ruling card** (`rulingSheet()` in `app.js`, `art.css`, `flat.css`): keep it centred. Order: `h2` verdict (with the small `.clerkrule` portrait beside the heading only), then `ul.effects` (what in the case was wrong or right), then `p.verdict` (penalty or stars, words unchanged), then the rules and Book. Wins keep the exact `.verdict` text that `tests/e2e/reading-r1.test.mjs` asserts. Omit an empty effects list.
5. **Step rail** (`rail()` in `app.js`, `flat.css`): keep the chips and paging. Add a 4 px progress strip at the top of `nav.rail` (`span.railbar` with a `::after` fill; width from a CSS variable set by CSSOM `el.style.setProperty('--done', x)`; `role="progressbar"`, `aria-valuenow`, `aria-valuemax`, `aria-label` "Room progress", new i18n key). Make overlay sheets (key-point, book, question, ruling, index) stop above the rail instead of running under it, as in the Gemini plan item 7; check the reading pager still fits whole pages and the scroll cue still works.

## Rules

- Book text in `data/*/book/` stays word for word. Shared code only, same look in every chapter.
- The page CSP blocks inline `style` attributes: CSS classes or CSSOM only. No `Element.animate()`, no constant `requestAnimationFrame`.
- Absolute paths, no `cd`, one simple command at a time. Never commit. Leave the untracked `assets/*.png` alone.
- Screenshots only under `/private/tmp/codex-debug-screenshots/v3-build/`; delete them at the end except the ones listed in your notes for the lead (keep at most 8).

## Checks

1. While building: the unit tests for changed files.
2. At the end, from the BF: `node tools/build-sw.mjs`, `node tools/check.mjs`, `node --test --test-concurrency=1 tests/*.test.mjs`, `node --test --test-concurrency=1 tests/e2e/*.test.mjs`.
3. Replays: `node tools/play-chapter.mjs ch4 --out /private/tmp/codex-debug-screenshots/v3-build/ch4` and the same for `ch6`; report covered, off-screen and overflow counts from each `summary.json`.
4. Look at the screenshots yourself: phone bar with the room name whole, the Clerk's shoulder cut in the window and in a ruling (pink and mint), the message bench first capsule with the legend, a wrong ruling at both sizes, the rail strip.

## Notes

Write `docs/worker-notes/visual-v3-build.md`: what changed per item, file list, check results with numbers, the kept screenshot paths, anything left or unsure.
