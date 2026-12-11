Read `docs/briefs/bench-common.md` and `docs/briefs/bench-two-part.md` in the build folder first. This brief fills them in.

- id: `bench-skills-b` (WT `BF/.worktrees/bench-skills-b`, branch `w/bench-skills-b`); worker number n = 26 (port 5436).
- FAMILY: `skills`, part b (part a, S046, is merged). STEPS: S048 (tag `skill-draft`). FIRST-PASS IDs: `skilldraft-complete`, `skilldraft-vague-description`, `skilldraft-no-done-check`.
- CONTRACT: `docs/worker-notes/eng-delegate-skills.md` (skills part) and `docs/worker-notes/bench-skills.md` (part a). The draft build is "place the missing slips": the drawer holds every slip kind, including ones already on the card; `skilldraft-vague-description` = `description` absent. Re-run part a's S046 play check after your change.
- `maxProbes` may now be a function of `ctx` (lead changed `game.js` line 234, commit `0440b64`): set `maxProbes: (ctx) => (<draft case> ? 3 : 1)` as part a's notes say. Part a left S048 as a placeholder with only the Send lever: replace it.
