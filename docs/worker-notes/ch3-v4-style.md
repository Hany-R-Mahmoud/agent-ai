# Chapter 3 bench styling

- Rank List puts the rule, source lists and numbered results on a solid tray. The arrow buttons retain accessible names, and a browser drag from B to A moved B to first place.
- Chunk Overlap uses the full document as the scale for each chunk and draws the rule span as a dashed marker. Both compression modes use cards with visible selection marks.
- Knowledge Review gives the steps and labeled outcomes separate columns on desktop. On phones an instruction above the choices tells players to choose an outcome after the steps.

The first capsule of each of the four steps accepted the correct answer at 390 × 844 and 1280 × 800. Sixteen before-and-after screenshots are in `/private/tmp/codex-debug-screenshots/ch3-v4/`.

`node tools/build-sw.mjs` precached 329 files. `node tools/check.mjs` checked 87 files with zero failures. `node --test tests/rank-list.test.mjs tests/compression.test.mjs tests/prompt-rules.test.mjs tests/offline.test.mjs` passed all 28 tests.
