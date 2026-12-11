Goal: make the style mock-up for OWNER GATE 2 (style) of "The Clerk's Hatch": still images the owner approves or revises. Sized for about 40 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Package: `BF/agent-book-game`.
Files you own (all new): `BF/agent-book-game/production/mockup/` (HTML and CSS of the mock-up), `BF/agent-book-game/production/evidence/` (the PNGs and `target-set.json`), `BF/docs/worker-notes/style-mockup.md`. Write nothing under `BF/agent-book-game/game/`, and change no other file.

Read first:
- `BF/docs/concept.md`: Concept 1, the shared section, `## Owner verdict, GATE 1` (sections 2, 3, 4 rows messages and kv-work, 6 "Greybox gate path", 7 Phone and desktop, 8 Image slots).
- Style pack `ink-and-paper`: `BF/node_modules/game-anything/harness/kits/style-packs/ink-and-paper/` (`pack.json`, `theme.css`, `sample.css`, `scene.mjs`). Use its tokens (colours, type, line, texture rules) as the base; add only what the world needs (brass, amber warm slips, cold blue-grey slips, lamplight).
- Game-Anything art direction: `BF/node_modules/game-anything/harness/skills/ga-art-direction/SKILL.md` (the style-target part only).
- Viewports and the target-set format: `BF/node_modules/game-anything/harness/cli/lib/presentation.mjs` (`VIEWPORTS`) and `BF/node_modules/game-anything/harness/cli/lib/checkpoint.mjs` lines 61-90. Expected: desktop 1280×800, phone 390×844, locale `en`; confirm from the code.
- `BF/data/cases/` and `BF/data/expected/`: the S007 `messages` case the greybox gate path names (by range), so the slips, tool names and the Clerk's 13.2 degrees reading are real data, not invented.

Make, as static self-contained HTML + CSS (inline SVG allowed for UI objects; no external fonts or network):
1. Required, the main action at both sizes: the S007 messages bench in the Tube Room. The Clerk's hatch at the top (phone: top 40%), the capsule strip of five slips with loose tool ribbons and call-tag hooks, one ribbon already connected, the send lever, the 3 lamps, the room's Order Rail tags (R and B, the next one glowing), and the title "The Clerk's Hatch" small in the top bar. This one still shows the world, the main action and the interface.
2. Extra, the reading sheet at both sizes: leaflet S001 open as the cream card sheet over the dimmed live room (phone: sheet about 80% of the height with the live strip above; desktop: centred sheet 620 px wide, `100dvh` less 48 px), thumb tabs Next and Back (labels under 8 letters, or icons), the `1 / 2` page count with fold ticks, the first lines of the real S001 text from `BF/data/` (book text exactly as written; find it through `sections.json` and the chapter source it names).
3. Extra, the title screen at both sizes: the lit hatch at night, one button.

Images: every picture is an owner image that does not exist yet (deferred blocker D-1). The Clerk (`cast-clerk.webp`) and the key art (`key-art.webp`, `key-art-tall.webp`) are plain grey rectangles of the slot's shape, each with its file name in small text. Never draw, generate, trace or crop a stand-in picture, and no figure of the Clerk. Things the game draws in code (slips, ribbons, hooks, capsule, lever, lamps, tags, sheet, buttons) are normal UI and should look finished in the pack's style.
Rules for the look: text at least 16 px on the phone for reading, at least 14 px for labels; touch targets at least 44 px; contrast at least 4.5:1 for text; no vertical page scroll in any still; nothing cut off at the edges.

Render: screenshot each HTML page at exactly its viewport with Playwright from `BF/node_modules/playwright` (a small script under `BF/agent-book-game/production/mockup/`, run with `node`), device scale factor 1, so each PNG has the exact pixel size. Names: `production/evidence/style-bench-1280x800-en.png`, `style-bench-390x844-en.png`, `style-reading-1280x800-en.png`, `style-reading-390x844-en.png`, `style-title-1280x800-en.png`, `style-title-390x844-en.png`.
`production/evidence/target-set.json`: a JSON array with exactly the two bench stills, each `{ "path": "production/evidence/style-bench-<w>x<h>-en.png", "width": <w>, "height": <h>, "locale": "en" }` (paths relative to the package).
Look at all six PNGs yourself (Read them) and fix what is wrong before you report: overlap, clipping, unreadable text, a grey slot that looks like a drawing.
Check: from BF run `npx ga checkpoint agent-book-game style --help` to see the flags; do not start the checkpoint server (the lead does).

Rules: no git commits; no sub-agents; no changes to `data/`, `main-prompt.md` or anything under `game/`. One simple command at a time with absolute paths. Delete any debugging screenshot you make outside `production/evidence/`.
Report in 10 lines or fewer: the six PNG paths and sizes, `target-set.json` path, the colours and type you chose (one line), what is grey and why, open issues.
