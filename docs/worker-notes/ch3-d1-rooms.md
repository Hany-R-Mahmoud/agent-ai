# Chapter 3 room playthrough

Played Log Workshop, Retrieval Room, Index Library and Evidence Desk from their first step to their end at 390×844 and 1280×800. Used the browser test hook to start at Log Workshop with the Memory Desk's required steps on file. The rest progressed through the game's controls.

At each size, all eight benches rejected one wrong Send and accepted the retry and any remaining capsules. All nine thought questions revealed their book answers. All ten lab cards opened and closed through Continue. Evidence Desk ended at Chapter 3 complete. Chapter 3 credits opened and Book hall returned to the hall.

- The phone room chip showed one clipped letter on benches. It now wraps the room name and visually hides the family and best-stars chip on phones. Replayed Chapter 1's C1-S003 and Chapter 2's S009 at both sizes and reached the end of each bench.
- Sort benches now place the hint and Send side by side at the foot of the scrolling desk. The task slip stays directly above the work area. On the phone, C3-S009 showed Send immediately and a touch swipe brought Send into view on C3-S027. Longer benches can still require a scroll.
- The chapter end heading now uses the active chapter number. The ruling skips the empty effects list on a correct sort while still showing its verdict and governing rule. Wrong sorts still show their corrections.
- The end illustration appeared after the image decoded. The desktop Book hall label was visible in this pass. Existing room art placeholders remain. External experiment links were outside the in-game card check.

Screenshots are in `/private/tmp/codex-debug-screenshots/ch3-d1/`. Each Chapter 3 bench has one before and one after screenshot per size.

- `node tools/build-sw.mjs` rebuilt the 317-file precache.
- `node tools/check.mjs` checked 85 files with zero failures.
- `node --test tests/seq-ui.test.mjs tests/seq-ui-fix.test.mjs tests/credits.test.mjs tests/sort-bins.test.mjs tests/offline.test.mjs` passed 25 tests.
- `git diff --check` passed.
