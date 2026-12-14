# Brief: visual v3, how to build the remaining review items (plan only)

You are one of three planners working apart from each other. Each of you writes a plan on your own; the lead compares the three and builds the best one. Do not edit any file except your own plan file. No commits.

## Project

- Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
- Static browser game teaching an AI-agents book, ten chapters. Plain JS (`h()` element builder in `agent-book-game/game/src/ui/dom.js`), CSS token files.
- Read first: `DESIGN.md`, `docs/reviews/visual-2026-12-14-summary.md` (the review this round finishes), `agent-book-game/game/tokens.css`, `style.css`, `art.css`, `flat.css`, `src/ui/app.js`, `src/ui/mascot.js`, `src/ui/benches/messages.js`, `docs/visual-assets-prompts-v2.md`.
- Current look (visual v2, just finished): flat geometric vector art, `#1E293B` outlines, palette `#FFFDF5` paper, `#FBBF24` amber, `#D97706`, `#7C3AED` violet, `#F472B6` pink, `#34D399` mint. Work screens on plain paper. Pictures only in frames: title, chapter opening (also every room opening), chapter end. Clerk mascot: two 3x3 sprite sheets `art/clerk-directions.webp` and `art/clerk-reactions.webp` (1080x1080, cells chosen by `background-position`).

## Rules the plan must keep

- Book text in `data/*/book/` stays word for word.
- One shared look for every chapter: shared code only, no per-chapter forks of components.
- The page CSP blocks inline `style` attributes: styles go in CSS classes or through CSSOM (`el.style.x = ...`).
- No `Element.animate()` and no constant `requestAnimationFrame` loops (they hang a test suite); motion is CSS keyframes, small and slow, off under reduced motion.
- No loss state. Keep every control reachable at 390x844 and 1280x800.
- Journeys in `tests/e2e/` look for some class names (for example `.band .blamps`, `.opening .openleaf`, `.pausebtn`, `.idxbtn`, `[data-ga-ui="pause"]`). Name what your plan would break.
- New images: the owner draws them from prompts we write; say if your plan needs any and write the prompt.

## The items (plan each one)

1. **Top bar.** At 1280 it holds 7 equal pills (area name, room name, family and stars, points, Pause, Index, Book hall). On a phone the room name shows 4 letters. Make the bar calmer and give the room name room.
2. **Clerk shoulders.** Both mascot sheets fade the shoulders out with a soft airbrushed edge; inside the hard-edged Clerk window it looks smudged. Fix it (CSS mask, image edit, or redraw; say which and why). The source PNGs are at `/private/tmp/claude-502/-Users-hanyramadan-new-era-ops-apexyard-portfolio-workspace-unpublished-agent-book-game/aa23abf8-6125-49ba-9e67-e2083dd561b6/scratchpad/mascot-v2/characters/clerk/`.
3. **Message bench part tags.** `drawParts` in `messages.js` puts labels ("slip tag", "pin ring", "hook" and others) on the first capsule. They no longer overlap but still crowd the bench. Decide when and how they show.
4. **Chapter accent colour** (optional idea from one reviewer). A light per-chapter tint so chapters feel different. Yes or no, and if yes, where it shows and the ten colours (contrast must stay AA).
5. **Room icons** (optional idea). A small icon per room (about 50 rooms across ten chapters, listed in `content/*/rooms.json` and `content/rooms.json`). Yes or no; if yes, where they appear and how they are made (inline SVG drawn in code, an icon set, or owner-drawn).
6. **Ruling card.** Today: a centred card with title, penalty text, the wrong item's note, then the rule (see `app.js` ruling render). One reviewer wants: verdict first, then what in the case was wrong, then penalty and rule. Another wanted a side or bottom sheet so the bench stays visible. Pick and say why.
7. **Step rail.** The bottom rail of step chips (Leaflet 1, Bench 2 ...). Ideas were: a progress bar with the current label, a solid footer that reserves its space, or hide it under full sheets. Pick and say why.

## How to look

- Run the game's own play tool for screenshots, only into `/private/tmp/codex-debug-screenshots/v3-<your name>/` (never inside the repo): `node tools/play-chapter.mjs ch4 --out /private/tmp/codex-debug-screenshots/v3-<your name>/ch4` from the BF (it serves the page itself; sizes 390x844 and 1280x800). Chapter 6 has the message bench (`messages` family). Run one simple command at a time with absolute paths. Delete your screenshots when you are done.
- Read the code; don't change it.

## Output

Write `docs/reviews/v3-plan-<your name>.md` (your name: `sonnet`, `sol` or `gemini`). For each item 1 to 7:
- decision (do it / don't, and which option);
- the change, concrete: files, selectors, markup, colours, sizes;
- what tests or class names it would affect;
- effort (S, M, L) and risk.
End with your order of work and anything the owner must decide or draw. Keep it under about 250 lines.
