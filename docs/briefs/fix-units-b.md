Read `docs/briefs/spec-common.md` in the build folder first, then `docs/briefs/fix-units.md`: this brief continues it, with the same rules, decisions (stale test with a cited commit, or answer-key fix in the game; never weaken a test) and file ownership.

- id: `fix-units-b` (WT `BF/.worktrees/fix-units-b`, branch `w/fix-units-b`); n = 71, port 5481 only. Sized for about 45 tool calls.
- `fix-units` fixed 5 files and stopped at its step cap. Read `docs/worker-notes/fix-units.md` (sections "Done" and "Remaining", about 30 lines) first; append your decisions to the same file under a new heading `## fix-units-b`.
- Goal: the 10 files not started:
  1. G3 (do first, one shared cause likely): `tests/reasoning.test.mjs:156`, `cache-share:125`, `reasoning-bench:106`, `engine-fix-a:84`. Check whether commit `d90f27a` ("refusals compare consequences") made them stale (`git show --stat d90f27a`, then read only the hunks you need), or whether `refusal()` in `game/src/engine/families/reasoning.js` is wrong against the answer key.
  2. G4: `cache-cost:64`, `prompt-rules:71`, `billing:62`.
  3. G5: `prefix-cache-bench:53`, `prompt-rules-bench:29`, `run-loop-bench:43`. `run-loop.js` belongs to `fix-play`: if `run-loop-bench:43` needs a game change there, write it under "For fix-play" and leave the test failing with a note.
- Run each file once after its fix with its own log (`node --test tests/<file> > BF/.logs/fix-units-b-<file>.log 2>&1`, then `tail -n 20`). If you change `game/src/engine/**`, run `node tools/check-engine.mjs <family>` for each family changed and `python3 oracle/run.py` once.
