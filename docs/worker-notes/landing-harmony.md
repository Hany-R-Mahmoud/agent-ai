# Landing and game

Use the comic’s warm paper, dark ink and ochre rules from the first panel through the book hall and rooms.
Reserve lamp red for the main action, including Send. Keep violet for the assistant and selected tools.
Give the hall the same numbered cream cards as the chapter list, with an ink border and a hard shadow.
Set large headings in italic IM Fell English and use Special Elite for short labels and counts.
Keep Plus Jakarta Sans at the current reading sizes and system monospace for code and transfers.
Keep the owner’s full-colour art and Clerk sheets in paper frames. Role names and shapes stay in place.
Use a sibling `play.html` so the game keeps its relative paths, storage origin and worker scope.

## Verification

- The local header server returned 200 for `/` and `/play.html` and 404 for `/landing/`. All 13 game links use `play.html`. The installed app keeps its previous ID and opens the game. The worker caches both pages, the comic and the shared fonts.
- The foreground and fill pairs measured 9.12:1 for system, 10.36:1 for user, 6.85:1 for assistant and 7.97:1 for tool. Send measured 9.63:1.
- `node tools/build-sw.mjs` cached 885 files. `node tools/check.mjs` passed 110 files. The serial unit run passed 483 of 483. No book content changed.
- The serial journeys passed 63 of 65 initially. J1 found the reacting Clerk 1 px outside the phone viewport. J11 found fractional tile edges after scrolling. Extra space on the left of the Clerk and a scroll margin on chapter tiles fixed both. Each failed case passed on the focused rerun. J8 played offline from the comic at both sizes.
- `node tools/play-chapter.mjs` passed 30 of 30 rows for Chapter 1 and 38 of 38 for Chapter 6, including 44 challenge replays. Both summaries had empty errors, overflow, offscreen and covered lists.
- At 390 × 844 and 1280 × 800, the three panels scrolled to the footer and Play opened the hall. The room art stayed in its frame and the book text remained at 18 px. Replay screenshots showed distinct slip labels, the Clerk’s ruling and room completion. No console errors appeared.
- The live phone check caught a cropped Book hall label on the chapter opening. The text button now measures 112 × 44 px. After this last CSS change, the worker was rebuilt, the file checks and six offline unit tests passed, and the phone opening was checked again. Full journeys and replays were not repeated.
