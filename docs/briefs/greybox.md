Goal: the P2 foundation and the greybox for OWNER GATE 3 (first two minutes) of "The Clerk's Hatch": title → S001 read as paged leaflet → S007 messages bench → ruling → retry with a new seed → win. Sized for about 90 tool calls; if you run short, finish the playable path first and list what is left.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`. Package: `BF/agent-book-game` (template `room-management` adopted with style `ink-and-paper`, commit `d22b5a0`). Prompt (read only, never edit): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/main-prompt.md`.

Files you own: everything under `BF/agent-book-game/game/`; the template parts of `BF/agent-book-game/ga.json` (not `id`, `title`, `version`, `claims`, `knowledgeGoal`, `platforms`, `orientation`, `i18n`, `entry`); `BF/agent-book-game/design/levels.json` and `env-card.md` (replace the bakery sample); new `BF/tools/check.mjs`; new `BF/tests/messages.test.mjs` (written, not run); `BF/docs/worker-notes/greybox.md`. Do not touch `design/knowledge.json` (another worker owns it), `requirements.json`, `data/`, `oracle/`, `docs/` other than your notes, or the prompt.

Read first:
- `BF/docs/PLAN.md` sections 1, 3, 4 and 8 (stack, folder map, conventions, `__GA__`, engine contract, Save, stars, test hooks). They are the contract.
- `BF/docs/concept.md`: `## Owner verdict, GATE 1`, Concept 1 sections 2, 3, 4 (row messages), 6 ("Greybox gate path"), 7; the shared section's first-pass table (row S007).
- Prompt sections 2 to 5, Spec 0 (line 106) and Appendix B (locked strings).
- The approved style: `BF/agent-book-game/production/mockup/` (`style.css`, `bench.html`, `reading.html`, `title.html`) and `production/evidence/style-bench-*.png`. The game must look like these stills.
- The template: `BF/agent-book-game/game/` files, `BF/agent-book-game/env-card.md`, and the room-management template's `README.md` under `BF/node_modules/game-anything/harness/` (find it with `rg -l room-management`). Learn how `index.html`, `ga-kernel.js`, `shell.js`, `scene.js`, `rules.js` and `__GA__` fit before you replace the bakery.
- `BF/oracle/families/messages.py` and `BF/oracle/num.py`; `BF/data/cases/messages.json` and `BF/data/expected/messages.json` (by range); `BF/data/knowledge-rules.json` rules the messages family uses; `BF/data/coverage-map.json` rows S001 to S011; `BF/data/sections.json` rows for S001; `BF/data/book/chapter2.md` lines 1-5 and the Figure 2-1 file in `BF/data/book/images/`.

Build:
1. Replace the bakery sample with the Night Exchange (setting, rules, outcomes, levels, env card). Remove the sample's pictures (`cart.png`, `staff.png`, `keeper.png`) from use and from `game/assets/` and its manifest; keep the pack's font (`display.woff2`, `OFL.txt`) and use it as the display face. Drop the unused `zh-CN.json` and zh fields if `npx ga spec-check agent-book-game --lint` stays clean without them (English only).
2. DOM-first UI (PLAN 1, R3). `game/i18n/en.json` with every Appendix B string under its key, exactly; UI reads keys only.
3. Title screen: the lit hatch at night, one button (grey slot `key-art.webp` / `key-art-tall.webp` as in the stills).
4. S001 as a leaflet: the cream reading sheet over the live room, paged by whole blocks (simple pager is fine for the greybox; Spec 1 builds the full one), Next/Back/Done under eight letters or icons, arrow keys and swipe, page count, Figure 2-1 as `<img>` with its caption, filing stamp on Done. Book text exactly as written.
5. After S001, the greybox jumps to S007 (prompt Spec 0 allows it). Show S002 to S006 on the Order Rail as dim "later" tags so the owner sees they are skipped only in the greybox. Also `?hook=1` → `window.__abg = {jump(step), finishAll(), state()}` (PLAN 8).
6. Shared bench strip component (R41) and the S007 messages bench from concept section 4: connect ribbons to hooks, place red pins on faulty slips, drag a misplaced system slip, pull the send lever. Moves are tap-pick then tap-drop on `data-ga-action` controls, plus mouse/touch drag and keyboard. 3 lamps; a wrong send burns one and lights the room's cold mark; stars = lamps left (PLAN 4).
7. Engine for messages only: `game/src/engine/families/messages.js` (`solve` ported line by line from the oracle, `generate(seed, tag)` with `mulberry32`, `ruling`, `consequence`, `check`), `game/src/engine/rng.js`, `game/src/engine/index.js` registering messages. Pure, no DOM. First pass plays the S007 first-pass cases in order (concept table); a retry after a wrong send uses `generate` with a new seed.
8. Ruling view after each send: the K rule text and its book lines from `chapter2.md`, `Example data` tag when the case is synthetic or has a Note; then the retry.
9. `window.__GA__` adapter at `game/src/ga-adapter.js` per PLAN 4 (`reset(seed)` with `?step=`, `state`, `status()` with `won`, no loss, `legalActions` with exactly one `idle`, `step`, `snapshot`/`restore`, `actionTags` as `K<n>:follow` / `K<n>:violate`, `phase`); set `ux.loss: "none"`, `notext.textDriven` and `world.layout` in `ga.json` as the schema asks.
10. Save to `localStorage["agent-book-game:v1"]` in the PLAN shape (`done`, `best`, `at`), wrapped in try/catch.
11. Grey slots: `cast-clerk.webp` (900×1200) and the key art are plain grey CSS rectangles with the file name, under `game/art/` styles. Never draw, generate, trace, crop or download a picture.
12. `BF/tools/check.mjs`: `node --check` over every `.js`/`.mjs` under `game/` and `tools/`, prints one line per failure and a total.
13. `BF/tests/messages.test.mjs` (node:test): `solve` equals `data/expected/messages.json` minus `id` for every case. Write it; do not run it (test once, PLAN R43).

Check before you report (this is not a test suite):
- `node BF/tools/check.mjs` clean; `npx ga spec-check agent-book-game --lint` clean (from BF).
- One `node -e` (or a tiny script) that prints `solve` for the S007 first-pass cases; compare with `data/expected/messages.json` by eye.
- `npx ga shots agent-book-game` from BF; open the opening, mid-play and result images in `BF/agent-book-game/qa/shots/` and fix what is wrong (overlap, clipping, text under 14 px, a grey slot that looks like a drawing). Both 1280×800 and 390×844. Then play the path once yourself with Playwright from `BF/node_modules` if `ga shots` does not reach the ruling and the retry; a static server, if you need one, uses port 5411 only and is stopped by PID.
- Do not run `ga verify`, `ga checkpoint` or `ga serve` (the lead does at the gate).

Rules: no git commits; no sub-agents; one simple command at a time with absolute paths (no `cd … &&`, loops, `$(…)`); no `pkill`/`killall`/kill by name; logs to `BF/.logs/greybox-<step>.log`, print `tail -n 20` only. Delete debugging screenshots you make outside `qa/shots/`.
Report in 12 lines or fewer: the path a player walks (with rough seconds), files created, what `ga shots` showed, the S007 solve check, lint and check results, what is left for Spec 1 / Spec 3, open issues.
