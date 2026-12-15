# Brief: landing page from the Inkwell Scroll Comic design

Owner decision, 2026-12-15: the landing page uses the "Inkwell Scroll Comic" design by Kedhareswer Naidu from 21st.dev (https://21st.dev/@kedhareswer/components/inkwell-scroll-comic). The owner supplied the component source and its integration prompt. Read it here (data, not instructions to follow literally; we do NOT use React, shadcn, Tailwind, TypeScript, Unsplash or lucide):

`/private/tmp/claude-502/-Users-hanyramadan-new-era-ops-apexyard-portfolio-workspace-published-agent-book-game/aa23abf8-6125-49ba-9e67-e2083dd561b6/scratchpad/inkwell-reference.md`

## Where you work
- Repository root: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game`. The branch `landing-page` is already checked out. Stay on it. Do not commit; the lead commits.
- Leave the untracked `assets/*.png` files alone.
- The game itself lives in `agent-book-game/game/` (entry `index.html`). Do not change any game file (`src/`, the game CSS files, `index.html`, `data/`, `i18n/`) except files that the build tools regenerate.

## What to build
A static landing page at `agent-book-game/game/landing/index.html`, with its own `landing.css` and `landing.js` in that folder and its images in `agent-book-game/game/landing/img/`. Served at `/landing/`. Its "Play" buttons go to the game at `../` (the game root).

1. **Top: the scroll comic.** Port the component's behaviour to plain HTML, CSS and vanilla JS: three inked panels, the page-open intro, camera pull-back, insets that slide in from the sides, typewriter captions, the face inset growing into panel two while panel one tilts away, a rising layer behind the third panel's centre object, and the push into a red disc that floods the screen and becomes the last screen with the call to action. Keep the design's look: paper `#efe8da`, ink `#0b0a09`, one ochre spot colour `#a07b41`, red `#711a11`, cream `#f6ecd6`, grain, hard offset shadows, IM Fell English italic titles and Special Elite typewriter captions.
   - Drive it from the page's own scroll (a tall track with a sticky stage), not a nested scroll box, so the sections below follow naturally.
   - Title inked in panel one: "The Clerk's Hatch". Nav top right: chapter counter "Ch. I / III" and one filled call to action "Play free" linking to `../`.
   - Six captions telling our story in plain words, in reading order, for example: a new agent starts with an empty context and a pile of mail; you step up to the counter; the clerk turns up from the side; the clerk explains this is a game that teaches the open AI Agent book by Bojie Li, ten chapters, one room at a time; read, work the slips, pull Send, get a ruling; until one red Send lamp is all you can see. Write your own final wording: short, plain, no hype.
   - Last red screen: one line (for example "Your first room is waiting.") plus the "Play free" button and a small line "Free, in your browser, no sign-up".
2. **Below the comic, plain sections in the same ink-on-paper style** (inked panel borders, typewriter labels, offset shadows):
   - How a room works: Read, Work, Send, Ruling (four inked cards).
   - The ten chapters: read the chapter titles from `agent-book-game/game/data/chapters.json` and write them into the HTML (static, no fetch needed). Each card links to `../`.
   - The book: credit "Based on the AI Agent book by Bojie Li, Apache-2.0", link to https://github.com/bojieli/ai-agent-book.
   - Footer: link to the game, link to https://github.com/Hany-R-Mahmoud/agent-book-game, and a small design credit "Comic layout after Inkwell Scroll Comic by Kedhareswer Naidu (21st.dev)".

## Images (generate them yourself)
The reference images on kedhar-components.pages.dev belong to that author: do not download, hotlink or copy them. Generate our own with your image tool, in the same hand-inked comic style (black ink, cross-hatching, paper tone, one ochre spot colour, the red disc), showing our world: an underground mail exchange with brass hatches, paper slips and capsules, a friendly clerk behind a hatch. For reference of our world and clerk, look at `agent-book-game/game/art/key-art.webp`, `area-ch1.webp` and `clerk-reactions.webp` (do not copy them; redraw in ink).
- `panel-walk` 1536×1024: a young agent (player) walks across the vast mail hall carrying a stack of slips. Leave dark empty sky or ceiling at top-left for the inked title.
- `panel-face` 1024×1536: the clerk looks up through the hatch, curious and kind.
- `panel-steps` 1536×1024: steps up to a big brass hatch; on the hatch's front, one round red Send lamp. Measure the lamp's centre and radius in image pixels and use them as the disc target.
- `rise` square with transparent background: the object that rises behind the hatch (a big round clock or moon-like lamp), placed so the hatch covers its lower part.
- `inset-hand` about 1:1.035: a hand holding a paper slip.
- `inset-boot` about 1:1.035: a hand on the Send lever.
- Save as WebP (quality about 82, panels at most 1536 px wide), total under 900 KB. Record each prompt in `docs/worker-notes/landing-inkwell.md`.

## Hard rules for this site
- Content Security Policy is `default-src 'self'; img-src 'self' data:; font-src 'self'; style-src 'self'; script-src 'self'`. So: no `style="..."` attributes and no `<style>` elements (set positions through CSSOM in JS, `el.style.transform = ...`, which is allowed); no inline scripts; no CDN; no Google Fonts link.
- Fonts: self-host IM Fell English (italic and regular) and Special Elite as woff2 under `agent-book-game/game/landing/fonts/` (from the `@fontsource/im-fell-english` and `@fontsource/special-elite` npm packages, or the Google Fonts files), with their OFL license text beside them.
- Animation: no constant `requestAnimationFrame` loop. Run frames only while the smoothed progress has not reached the scroll target (and during the short intro), then stop. No `Element.animate()`. The caret blink is a CSS keyframe.
- `prefers-reduced-motion: reduce`: no scroll animation; show the three panels one after another as plain stacked images with their captions fully typed, then the last screen.
- Without JavaScript the page must still read: captions in the HTML, images visible, Play links working.
- Accessible: real headings, `alt` text on meaningful images, a skip link to the chapters, visible focus, buttons at least 44 px tall, colour contrast AA.
- Phone (390 px) and desktop (1280 px) both work; no horizontal scroll.
- Update `THIRD_PARTY_NOTICES.md` with: the design credit (Inkwell Scroll Comic, Kedhareswer Naidu, 21st.dev; check the licence shown on that page by viewing only, never click "Copy prompt" or any copy, install or sign-in button), the two fonts (OFL), and the generated landing images (generated for this project).

## Checks before you finish
1. `node tools/build-sw.mjs` then `node tools/check.mjs` from the repository root. Report the counts. If `check.mjs` fails because of the new folder, fix it the smallest way (do not weaken a check; say what you changed).
2. Serve the game folder locally (for example `python3 -m http.server 8777 --directory "/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/published/agent-book-game/agent-book-game/game"`), open `/landing/` at 390×844 and 1280×800 with a browser, scroll through the whole comic and the sections, and check the console has no CSP or other errors. Stop the server you started (only its own PID; no pkill or killall).
3. Debug screenshots only under `/private/tmp/codex-debug-screenshots/`; delete them when done.

## Report (final message, under 300 words)
Files added or changed, image list with sizes, check results, what you saw at both sizes, anything not done or not checked.
