# Chapter 4 build and play (ch4-build)

Chapter 4, Tools, is built from the Stage A package: `data/ch4/` (package data plus `build-checks.json`), `content/ch4/` (key points, four placeholder rooms, first-pass), catalog entry `ch4` built with `art/area-ch4.webp` (not requested: the first room is a placeholder), four figures in `game/assets/book/ch4/` and the manifest, notices and the Chapter 4 credits line, requirement R39.

- New family `retry-ledger`: engine `engine/families/retry-ledger.js`, bench `ui/benches/retry-ledger.js` and `.css` (classes `rt-`, because `rl-` belongs to run-loop), oracle `oracle/families/retry_ledger.py`, test `tests/retry-ledger.test.mjs`.
- Chapter 4 sorting rules: `sort-bins-ch4.js` and `sort_bins_ch4.py`.
- Shared fixes the play found: `prefix-cache.js` named Chapter 2 rule ids (K12 and so on) for authored cases, which crashed the ruling; `generate` in prefix-cache, skills, delegate and injection ignored the step's authored pool, so a retry drew a Chapter 2 style case. All four now use `authoredDraw` first; Chapter 2 pools are not authored, so they behave as before.
- `tools/build-data.mjs`: a lab with 0 stars (`active-tool-selection`, no experiment number) gets no star line instead of failing the check.
- Play: a script in the session scratch folder (hall, opening and first reading through the real hall; the rest with `?chapter=ch4&hook=1`). At 390x844 and 1280x800 it read every unit to its last page, answered every question, opened every lab, played every bench (one wrong Send, then right, then a replay) and reached Chapter 4 complete, Credits (lists Chapter 4) and the hall. The two benches that end a room (C4-S007, C4-S022) were replayed in a second pass after `finishAll`, because the replay button goes away with the room. No console errors or missing files.
- Screenshots: `/private/tmp/codex-debug-screenshots/ch4-build/`.
- Still open: prefix-cache strip on desktop shows the new capsule partly under the test lane (existing Chapter 2 layout, not changed). Delegate and the other reused benches were not restyled.
