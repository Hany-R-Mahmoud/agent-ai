Goal: restyle the greybox of "The Clerk's Hatch" to the Playful Geometric design system on a light background (owner decision O-2), with the shipped fonts (O-3), and fix the phone ruling overlap. Same screens, same flow, same rules; only the look changes. Sized for about 45 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Package: `BF/agent-book-game`. Game: `BF/agent-book-game/game/`.

Files you own:
- new `game/tokens.css`: every design token (colours, type, sizes, borders, radii, shadows, motion) in this one file;
- `game/style.css` (uses tokens only, no raw colour values), `game/art/slots.css`, `game/index.html` (stylesheet links only);
- `game/src/ui/*.js` and `game/src/ui/benches/messages.js`: class names and markup needed for the look only; no change to flow, rules, `__GA__`, save or engine;
- remove `game/assets/style-ink-and-paper/` and its entries in `game/assets/manifest.json`, and `game/style-pack/`, each only if nothing loads it (`rg -n` in `game/`, and in `BF/node_modules/game-anything/harness/cli` for what `ga verify`/`ga shots` read); if something does, keep it and say what;
- `BF/agent-book-game/ga.json` fields `look` (`style`, `stylisation`, `palette`) and `style` only: describe the new look, using a value the schema allows (find the schema with `rg -n "stylisation" BF/node_modules/game-anything/harness`); then `npx ga spec-check agent-book-game --lint` must stay clean;
- new `BF/tools/stills.mjs` (see Stills);
- `BF/docs/worker-notes/restyle.md`.
Don't edit `game/fonts/` (done), `game/data/`, `game/i18n/en.json`, `game/src/engine/`, `requirements.json`, `design/`, `data/`, `content/`, `production/`, or the prompt. Another worker may be writing `BF/content/` and `BF/docs/kp-review.md`; never touch them.

Read first:
1. The design system, all of it: `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/assets-other/design-collections/designprompts.dev/components/styles/playful-geometric/prompt.md` (229 lines).
2. `BF/docs/worker-notes/fonts.md` (font files and stacks) and `game/fonts/fonts.css`.
3. `BF/docs/PLAN.md` section 4, bullets "Look", "Key points first", "Pager", "Accessibility", "Images" (find them with Grep).
4. `BF/docs/concept.md` lines 116–135 and 170–199 (setting, first two minutes, phone and desktop, image slots).
5. `game/style.css`, `game/art/slots.css`, `game/index.html`, and the UI files you own.
6. Shots: `BF/docs/worker-notes/shots-fix.md` says how `npx ga shots agent-book-game` works. The fix (`withoutNotifications` in `game.js` and `ga-adapter.js`) is now in the real package (commit `8c1ec30`), tested so far only on a copy (about 10 s, images `qa/shots/path-*.png`). Before restyling, run it once with a time limit (`timeout 180 npx ga shots agent-book-game`, log `BF/.logs/restyle-shots0.log`) and confirm it finishes; if it doesn't, stop and report.

The look:
- Cream `#FFFDF5` page, slate `#1E293B` text and 2px borders, violet `#8B5CF6`, pink `#F472B6`, amber `#FBBF24`, mint `#34D399`; hard offset shadows; the radii, patterns and bouncy motion the system describes. Outfit for headings, Plus Jakarta Sans for body, via `game/fonts/fonts.css`. Mono stays a system stack.
- The post office (the Night Exchange) becomes a bright, cheerful place: the hatch, the Tube Room bench, slips, ribbons, hooks, lever, lamps, the Order Rail, the reading sheet, the ruling view and the title screen all in this system. Story, cast, names, text and rules don't change. The message roles (system, user, assistant, tool) keep four clearly different colours from the palette, each with a text label, never colour alone.
- Text contrast at least 4.5:1 (3:1 only for bold text at 19 px or more). White on `#8B5CF6` is about 4.2:1: where a pair fails, use a darker shade of the same hue for text-bearing fills (for example `#7C3AED`) or slate text, add it as a token, and list every text/background pair with its ratio in your notes.
- Bouncy motion only under `@media (prefers-reduced-motion: no-preference)`; with reduce, no movement.
- Reading: body at least 17 px on the phone, 60–75 characters per line on desktop. Touch targets at least 44 px. Visible focus. No vertical page scroll outside the reading sheet; nothing cut off.
- Geometric decoration from the system (dots, circles, squiggles, confetti shapes in CSS) is fine as background. The image slots stay plain grey rectangles of the slot's shape with the file name in small text (`cast-clerk.webp` 900×1200, `key-art.webp` 1600×1200, `key-art-tall.webp` 1080×1920; deferred blocker D-1): no decoration inside them, never a drawing, figure, generated, cropped or downloaded picture. A grey slot may have the system's border.
- Fix: on the phone ruling sheet the "New capsule" button covers the end of the book lines (`BF/agent-book-game/qa/shots/greybox/6-ruling-wrong-390.png`). The lines must scroll fully above the button.

Stills: write `BF/tools/stills.mjs` (Node ESM, Playwright from `BF/node_modules/playwright`, device scale factor 1). Usage: `node BF/tools/stills.mjs <out-folder> [port]`. It serves `BF/agent-book-game/` statically on the port (default 5412; only that port), opens `game/index.html?hook=1`, and saves at exactly 1280×800 and 390×844, locale `en`: `style-title-<w>x<h>-en.png` (title screen), `style-reading-<w>x<h>-en.png` (S001 leaflet open, first page), `style-bench-<w>x<h>-en.png` (S007 bench, one ribbon connected if a hook allows, else fresh), `style-ruling-<w>x<h>-en.png` (ruling after a wrong send). Use `window.__abg` and `window.__GA__` to reach each screen; wait for `document.fonts.ready`. It stops its own server at the end and prints one line per file.
Run it into `BF/agent-book-game/qa/shots/restyle/` and open all eight images with Read. Fix what looks wrong (overlap, clipping, text under 14 px, unreadable contrast, a grey slot that looks like a picture, the ruling overlap), then run it again. Also run `npx ga shots agent-book-game` once and open its opening, mid-play and result images.

Check before you report: `node BF/tools/check.mjs` clean; `npx ga spec-check agent-book-game --lint` clean; `rg -n "#[0-9a-fA-F]{3,8}\b" BF/agent-book-game/game/style.css BF/agent-book-game/game/art/slots.css` finds no raw colours (only in `tokens.css`).

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint` or `ga serve`. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/restyle-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. Delete debugging screenshots you make outside `qa/shots/`.
Step cap: after about 45 tool calls, stop starting new work, write what is done and what remains to `docs/worker-notes/restyle.md`, and report.
Done when: all eight stills show the new look with no overlap or clipping, the ruling overlap is fixed, contrast pairs pass, check and lint are clean.
Report in 12 lines or fewer: files changed or removed, token file summary (one line), contrast result, what the stills show, ruling fix, `ga.json` change and lint, open issues. Details in `docs/worker-notes/restyle.md`.
