Read `docs/briefs/spec-common.md` in the build folder first. This brief fills it in.

- id: `fix-look-b` (WT `BF/.worktrees/fix-look-b`, branch `w/fix-look-b`); n = 82, port 5492 only. Art fix round 2 of 3 and readability round 2 of 3. Sized for about 45 tool calls. CSS only.
- Evidence: `BF/agent-book-game/qa/art-review.json` (art-review-2: findings and `visualEvidenceAll` paths; open only the shots you need with Read); the `art-review-2` row in `BF/PROGRESS.md` `## Rounds`; readability: Grep `-n readability` in `BF/.logs/verify-2-ga-*.log` and `BF/docs/verify/2026-12-12-run2.md`. The look is the owner's "Playful Geometric" (O-2). No new images (O-4): existing art, CSS and tokens only.
- Goals, in this order:
  1. Bench, lab and question band (same on all 73 steps): remove the stray green triangle top right; fill or crop the half-empty hatch so the Clerk is not cut by its edge; bench panels 35–45% empty: size them to their content.
  2. Phone S068: the first hall-map pip sits over the first lamp: separate them. Step strip clipped at the left (S036 at 1280×800 and 390×844): its first item shows.
  3. Title card runs off the bottom at 1280×800 and 390×844: fit it. Leaflet key point 6 half cut with no scroll hint: fit it, or show a CSS scroll cue (fade edge).
  4. One Probe button style across all benches.
  5. Readability: each text the readability check names under 18 px at 1080p goes to at least 18 px, without breaking 390×844, 360 and 320 (no new overflow, no text over controls).
- Files owned: CSS only: `game/style.css` (edit rules in place; do not add a block at the end, `fix-play-b` may), `art.css`, `lab.css`, `book.css`, `end.css`, `tokens.css`, and every bench CSS file except those of the S009 bench, the attention bench (Warm Shelf) and `run-loop.css` (`fix-play-b`). Not owned: any JS, `index.html` and `app.js` (`fix-onboard`), `i18n`. A fix that needs a file you don't own goes under "For <owner>" in your notes, not in the file.
- Play check (Playwright, fresh profile): title, S036, S068, a leaflet with 6 key points, two benches with a Probe button, at 1280×800, 390×844 and 320×640; stills for each, opened and looked at; no console errors. Then `node tools/check.mjs` (tail only).
