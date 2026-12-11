# Worker notes: concept review, round 1

Status: done. Appended `## Reviewer scores, round 1` to `agent-book-game/design/concept.md` (append only; nothing above it changed).

## Result
- Hatch 14 (round 0: 14), Wharf 13 (round 0: 11). Pass line 13, no zero, dimension 3 at 2. Both fail on dimension 3 (1).
- Neither is ready for the owner's concept gate. Hatch is closest (fixes 1 and 2 can lift dims 3 and 8). Wharf also fails the faithful-rules constraint (lift allowance is not a K rule).
- Ranking: 1 Hatch, 2 Wharf. Fault Desk not rescored (not taken forward).

## Checked against data
- Rails by room match `data/coverage-map.json` (checked S001-S083, ten labs, 73 required = 2+8+15+13+7+7+11+10).
- Units per part match `data/sections.json` (6+7+8+5+5+7).
- Line counts: 93 includes S001; 253 does not; strict order is 258.
- Case `ask` lines (all 16 families) are predictions about a given state; passback and prefix-binding moves in both concepts do not answer them. K22 makes "pass every cloud" a dominant move.
- PLAN section 4 stars rule (3 no probe, 2 one probe, 1 more) conflicts with the concept's lamps-left stars; engine contract lacks `consequence` and a build-aware `ruling`.

## Not done / not checked
- Did not read the author's worker notes (brief says judge only what is written).
- Did not read the genre teardown files, so the "rule 1, move one capsule within 30 seconds" wording is judged against the concept's own real-path timing, not against `management-sim.md`.
- Did not open `visual-assets-prompt.md`; the added cast slots (1 for Hatch, 2 for Wharf) are not checked against the owner's slot list.
- No code, no commits.
