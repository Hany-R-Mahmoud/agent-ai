Read `docs/briefs/spec-common.md` in the build folder first. This brief fills it in.

- id: `fix-phone` (WT `BF/.worktrees/fix-phone`, branch `w/fix-phone`); n = 70, port 5480 only. Fix round 1 for the phone layout findings. Sized for about 40 tool calls.
- Evidence: art-review `BF/agent-book-game/qa/art-review.json` (finding 3, the 390 bench top band), blind `BF/agent-book-game/qa/blind/play-VH1jmO/playtest.json` (Grep `-n` for dock, Lamps, ribbon), `docs/worker-notes/s007-endrow.md` (S065 320 px hatch clip: measurements and the proposed `@media (max-width: 381px)` fix; Grep `-n` for S065).
- Goals, at 390×844, 360×740 and 320×640, with 1280×800 unchanged:
  1. S065 hatch: the shared phone hatch rules in `game/style.css` (about lines 420–440 and 476–486) use fixed px sized for 390 (`left:150px; width:232px`, lamps `left:254px`), so at 320 the hatch is clipped about 62 px on the right; 360 is likely clipped too. Make them fit every phone width (relative units or a narrow-phone block); check every step that uses the hatch, not only S065.
  2. Bench top band at 390: on S073 the slip text touches "Capsule stars so far"; the lamp label runs to 3 lines; the room pill truncates to "Press and Ann…"; on S034 the five-gate rail loses step 5. Every item readable, nothing touching, all five gates visible.
  3. The dock clips "Leaflet 4"; the Lamps caption wraps; S007 ribbon targets are about 30 px: make them at least 44 px.
- Files owned: `game/style.css` phone rules (edit in place; leave any `/* fix-play */` block at the end alone), `offline.css`, `drag.css`, and the bench CSS files for S034, S065 and S073 (find their families in `game/data/ch2/steps.json`). Not owned: JS files, `app.js`, tests: write needed changes under "For <owner>" in your notes.
- Play check (Playwright, fresh profile): S007, S034, S065, S073 and the dock at the three phone sizes and at 1280×800; stills for each. Nothing clipped, nothing overlapping, targets ≥ 44 px, no console errors.
