Goal: put the owner's 15 images into the game and replace the grey shapes where the greybox already shows a slot (images message, game mode). Sized for about 35 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Game: `BF/agent-book-game/game/`.

The images: `BF/assets/` holds all 15, checked by the lead on 2026-12-11 (exact sizes, no text, the Night Exchange world in the Playful Geometric look): `icon-512.png`, `icon-192.png`, `icon-maskable-512.png` (512×512, 192×192, 512×512), `key-art.webp` 1600×1200, `key-art-tall.webp` 1080×1920, `cast-clerk.webp` 900×1200 with transparency, `area-ch2.webp` 1600×1200, `part-api.webp`, `part-cache.webp`, `part-prompts.webp`, `part-skills.webp`, `part-status.webp`, `part-compression.webp`, `chapter-end.webp` (each 1200×900), `social.png` 1200×630. Use them as they are: never redraw, crop, generate or edit a picture.

Files you own: `game/art/` (the image files and `slots.css`), `game/index.html` (icon `<link>` tags only), `game/src/ui/app.js` and `game/src/ui/*.js` only where a grey slot element becomes an `<img>`, `game/style.css` (image sizing and fit, tokens only), `game/assets/manifest.json` (owner image entries, if the harness reads it), `BF/docs/worker-notes/art-wire.md`. Don't edit `game/tokens.css`, `game/fonts/`, `game/src/engine/`, `game/data/`, `content/`, `data/`, `assets/` or the prompt.

Do:
1. Copy all 15 files from `BF/assets/` to `game/art/` with the same names (`cp`, one file per command, absolute paths).
2. Title screen: `key-art.webp` on desktop and `key-art-tall.webp` on the phone (a `<picture>` with a portrait media query, or the two `<img>` with CSS), `width`/`height` set, `alt=""` (decorative; the title says the name), `object-fit: cover` with the focus kept on the hatch (`object-position` top centre); the title card stays over the lower part as now.
3. Bench: `cast-clerk.webp` replaces the grey Clerk slot behind the hatch at both sizes, `alt` from a new `en.json` key only if the UI needs one (else decorative), transparent background over the hatch.
4. Icons: `<link rel="icon">` with `icon-192.png` (replace the empty `data:,` icon). The web manifest is Spec 7's file; don't create it, list the three icons for it in your notes.
5. The other images (`area-ch2`, six `part-*`, `chapter-end`, `social`) have no screen yet in the greybox: vendor them only, and list in your notes which spec shows each (Spec 2 area and part openings, Spec 8 chapter end, `social.png` only if the owner publishes).
6. Remove the grey-slot rules from `slots.css` that no screen uses anymore; keep a generic grey slot style for slots still waiting, if any.
7. `game/assets/manifest.json`: if the harness reads it (`rg -n "manifest.json" BF/node_modules/game-anything/harness/cli`), list the owner images as owner art with their sizes; else leave it.

Look: run `node BF/tools/stills.mjs BF/agent-book-game/qa/shots/art` and open the title and bench stills at both sizes with Read; then `npx ga shots agent-book-game` once and open its opening, mid-play and result images. Fix overlap, clipping, a stretched image or a hatch hidden by the title card.
Check before you report: `node BF/tools/check.mjs` clean; `npx ga spec-check agent-book-game --lint` clean; every `<img>` has `width`, `height` and `alt`.

Rules: no git commits; no sub-agents; no test suites, `ga verify`, `ga checkpoint` or `ga serve`. Read files with Read, search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Logs to `BF/.logs/art-wire-<step>.log`, print `tail -n 20` only. Never `pkill`, `killall` or kill by name; stop only a process you started, by PID. Delete debugging screenshots you make outside `qa/shots/`.
Step cap: after about 35 tool calls, stop starting new work, write what is done and what remains to your notes, and report.
Done when: all 15 images are in `game/art/`, the title and bench show the owner's images at both sizes with no grey shape left on those screens, the tab icon is set, checks are clean.
Report in 10 lines or fewer: files changed, what each still shows, images vendored but not yet shown (with the spec that shows them), check and lint, open issues.
