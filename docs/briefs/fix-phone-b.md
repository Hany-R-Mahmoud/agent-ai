Read `docs/briefs/spec-common.md` in the build folder first, then `docs/briefs/fix-phone.md`: this brief continues it (fix round 2 for the phone layout), with the same sizes, rules and play check.

- id: `fix-phone-b` (WT `BF/.worktrees/fix-phone-b`, branch `w/fix-phone-b`); n = 76, port 5486 only. Sized for about 45 tool calls.
- Read first: `docs/worker-notes/fix-phone.md` (what round 1 changed, the grid `--col`, and its open items).
- Goals, in this order:
  1. The lab and bare hatch still use fixed px (`game/style.css` about lines 185–193) and are likely clipped at 320: move them onto the same grid as the bench hatch.
  2. Sweep the 19 bench steps round 1 did not still, plus one lab, one leaflet, one thought question, the index and the chapter end, at 390×844, 360×740 and 320×640: no clip, no overlap, no cut text, targets ≥ 44 px. Fix what you find in your files; list the rest with step and size.
  3. The dock: a half chip still peeks at the right edge ("Leaflet" cut at 320). Show whole chips only, or make the cut read as a scroll cue (a fade), whichever is smaller.
  4. S034 at 360 and 320 needs a scroll to reach gate 5; long asks (S019, S068) make the band 290–310 px at 320. Tighten if a CSS change does it; otherwise note it.
  5. Delete the dead `.cuetxt` and `[data-cue]` rules in `style.css` (`fix-play` removed their markup; Grep the JS first to confirm nothing uses them).
- Files owned: `game/style.css` phone rules and the rules in goal 5 (another worker, `fix-ga-c`, edits the title `.plate` entrance in the same file: leave the title plate rules alone), `offline.css`, `drag.css`, every bench CSS file under `game/src/ui/benches/`, `lab.css`, `book.css`, `question.css`, `end.css`. Not owned: JS, `art.css`, `app.js`: write needed changes under "For <owner>" in your notes.
- Stills go in `BF/agent-book-game/qa/shots/fix-phone-b/`; open at least one per step family you changed.
