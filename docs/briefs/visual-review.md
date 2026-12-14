# Brief: independent visual review of UI components and background images (id `visual-review`)

You are one of three independent reviewers. Work alone; don't look for other reviewers' reports. This is a review: change no code, art or data. The only file you write is your own report (path in your call).

## The product

"Agent Book Game": a static browser game that teaches the ten chapters of a book about AI agents. The player reads short leaflets from the book, then solves small challenges ("benches": sort cards into bins, rank items, set dials, fix a prompt...) at a "Clerk's hatch" in a night-time brass mail exchange ("the Night Exchange"). A ruling card says right or wrong and why. Each chapter has an area entrance image (1600×1200) and 4-6 room backdrop images (1200×900); the room image is drawn full-screen behind the play layer on a canvas with a cream scrim (`src/ui/stage.js`), plus a slow lamp-glow breath. The Clerk is a small mascot in a window (head follows the mouse, reacts to presses).

Root: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`
- Play package: `agent-book-game/game/` (`index.html`, `tokens.css`, `style.css`, `art.css`, `hall.css`, `book.css`, `end.css`, `question.css`, `lab.css`, `src/ui/*.js`, benches in `src/ui/benches/*.{js,css}`).
- Design rules: `DESIGN.md`. Owner feedback history: `docs/ch1-slice-feedback.md`.
- Art: `agent-book-game/game/art/` (all images). Prompts that made the room art: `docs/visual-assets-prompts-ch4-ch10.md`.
- Screenshots (same set for every reviewer, 1280×800 and 390×844): `/private/tmp/codex-debug-screenshots/visual-review/` — read `INDEX.md` there first; `00-art-contact-sheet.png` shows every background image.

## Owner's concern (their words, translated)

"In many places the background images make noise on the screen and pull the eye away from the text content. Right now they are not useful, on mobile or desktop." The owner is ready to change the background-image design system completely and to regenerate all images if that gives a better result. Earlier owner rules still stand: no big or fast motion, no moving background shapes (U28), the Clerk has no idle loop (U29).

## What to review

1. **Background images**: do they help or hurt? Per screen kind (title, book hall, chapter/room opening, reading, bench, ruling, lab, question, chapter end, credits), at both sizes. Contrast and legibility over them, visual noise, how much the scrim hides them, whether the art style fits the content, consistency across chapters, file sizes and loading.
2. **UI components**: top bar, step rail, hatch/Clerk window, sheets/cards, bench components (cards, bins, dials, slips), buttons, badges, ruling card, reading pager, room-end and chapter-end cards. Hierarchy, spacing, type, colour, consistency, touch targets, what competes with the text.
3. **A new direction for the visual assets**, if you think one is needed: where images should appear and where they should not, what they should look like (style, palette, density, composition, how much empty space), sizes and crops for desktop and phone, and how the UI should sit on them. Be concrete enough that the owner can generate new images from it.

You may open the game yourself to check something: serve `agent-book-game/` statically on port `{PORT}` (any static server, or read how `tools/play-chapter.mjs` serves it), stop only your own server, and put any screenshots you take under `/private/tmp/codex-debug-screenshots/visual-review-{NAME}/`. No network beyond localhost.

## Report

Write `{REPORT}` (Markdown, plain English, no hype), with these sections:
1. **Verdict** (3-5 lines): keep, adjust, or replace the background-image system, and why.
2. **Findings**: a numbered list. Each: area (background / component name), screen(s) and size, what is wrong, evidence (screenshot file name or `file:line`), severity (high / medium / low), and the fix.
3. **What works** (short list).
4. **Proposed visual direction** (only if you recommend change): placement rules per screen kind, image style spec, palette (hex), composition and safe areas, sizes per device, how many images, and 2-3 sample image prompts.
5. **Component changes** in priority order.

Reply with 5 lines or fewer: your verdict and your top 3 findings.
