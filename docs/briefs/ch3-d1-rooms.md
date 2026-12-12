# Brief: Chapter 3 Stage D, the other four rooms (id `ch3-d1-rooms`)

BF main checkout, alone. Shared rules: `docs/briefs/ch1-common.md` (test limits, notes, no commits); you own any file this needs. Read `docs/worker-notes/ch3-c1-integrate.md` first: the whole chapter is already integrated; Stage C played only `C3-room-memory`.

## Do

1. Play `C3-room-privacy`, `C3-room-retrieval`, `C3-room-library` and `C3-room-evidence` from the room's first step to its room end at 390×844 and 1280×800 with the test hooks, as Stage C did. Every bench: one wrong Send, then the right answer; every question: answer shown; every lab card: opens and closes. The last room ends on the chapter end screen with Chapter 3 credits and the way back to the hall.
2. Fix what breaks or reads badly: blank, clipped or overlapping areas, a bench whose controls can't be reached, text that repeats, wrong numbering, a ruling with an empty part. One fix round per problem; anything still wrong goes in your notes with its screenshot.
3. Known from Stage C, fix both: at 390 the room chip in the top bar truncates to "M.."; show the room name in full (wrap or shorten the bar's other chips), without breaking Chapters 1 and 2. At 390 the Send button of a long sort-bins bench starts below the fold; make sure the desk scroll reaches it and the slip stays right above the work area (U30).
4. After fixes: `node tools/build-sw.mjs`, `node tools/check.mjs`, tests for the changed files. If you changed shared UI (top bar, bench layout), also replay one Chapter 1 and one Chapter 2 bench at 390 and 1280 and screenshot them.

Screenshots: `/private/tmp/codex-debug-screenshots/ch3-d1/`, named `<size>-<step>-<state>.png`. Keep only one before and one after per bench.

## Reply

12 lines or fewer: rooms played to end at both sizes (yes or no each), problems found and fixed, still open, files changed, command result lines.
