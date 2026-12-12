Read `docs/briefs/spec-common.md` in the build folder first. This brief fills it in.

- id: `fix-play-b` (WT `BF/.worktrees/fix-play-b`, branch `w/fix-play-b`); n = 83, port 5493 only. Blind-driven play fix round 2 of 3. Sized for about 45 tool calls.
- Evidence: blind-2 report `BF/agent-book-game/qa/playtest-v2.json` (Grep `-n` for S009, capsule, Warm Shelf, dial, flag, Slip, lane, cold); the `blind-2` and `art-review-2` rows in `BF/PROGRESS.md` `## Rounds`. Find each step's bench family in `game/data/ch2/steps.json`.
- Goals, in this order:
  1. S009 capsule 1: one short line, where it is needed, says the dashed End slot holds the missing weather result to pin.
  2. S009 capsule 2 at 1280×800: the board re-lays out after the first ribbon move, so the second tap misses: keep the layout stable.
  3. S009 capsule 3: nothing is wrong, but the prompt says "look for what is wrong": word it so "nothing is wrong" is a fair answer.
  4. S009 bench 5: no mid-word breaks ("get_current_ti/me"), the "call_def456" pill does not wrap, callout tags sit beside what they label, not on it.
  5. Warm Shelf attention bench: two dials (HIDDEN WEIGHT, BEAD ON THE TEST ROW), the prompt says "slide the bead", the ruling grades only the hidden weight: make prompt, controls and ruling agree. Engine results tied to `data/expected/` stay unchanged. Its dock runs past the right edge at 1280 and cuts the Index button: fit it.
  6. Run loop: label the two end-flag icons (visible text or a tooltip plus `aria-label`); on phone the test lane sits below the fold: bring it into view.
  7. Rulings name "Slip 4/5" but the cards carry no slip numbers: show each card's slip number.
  8. Only if calls remain: a wrong Send "turns the room cold", but reload restores all 3 lamps. Keep lost lamps lost across reload; otherwise report it as open.
- Keep Appendix B locked strings unchanged. New strings go in every locale file under `game/i18n/` (copy how earlier strings were added to non-English files).
- Files owned: the bench JS and CSS of the S009 bench, the attention bench and the run-loop bench, `game/src/seq/**`, `game/src/save.js`, `game/i18n/*.json`, new test file `tests/fix-play-b.test.mjs` (write it, do not run it). A shared rule in `game/style.css` only as one block at the end headed `/* fix-play-b */`; no other `style.css` edits (`fix-look-b`). Not owned: `app.js`, `index.html` (`fix-onboard`), engine files, other CSS, other tests: write needed changes under "For <owner>" in your notes.
- Play check (Playwright, fresh profile): S009 capsules 1–3 and bench 5, Warm Shelf, run loop at 1280×800 and 390×844, a wrong Send then reload; stills for each, opened and looked at; no console errors. Then `node tools/check.mjs` (tail only).
