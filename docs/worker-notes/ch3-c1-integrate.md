# Chapter 3 first-room integration

Chapter 3 opens from the book hall. The catalog, five placeholder rooms, 58 steps, 15 licensed figures, cited key points, questions and lab cards are built from the Stage A sources. Chapter 1 requires three points per entry. Chapter 3 sorting decisions live in separate browser and oracle modules. Pet-shop retries and reviews use the authored whole-shop count cases. U33 and U34 quote round 3 verbatim, and R37 cites the execution prompt.

The book builder renders the new formula spacing and table alignment without inline CSS. The lab builder checks stars against the cited experiment heading, which can supply more than one lab card. The room completion card now also appears when the final step is reading.

- `node tools/build-data.mjs`: zero problems in all three chapters. `git status --short -- agent-book-game/game/data/ch2` returned no changes.
- `python3 oracle/run.py`: 0 mismatches in 190 keys, including all 20 Chapter 3 cases.
- `npx ga spec-check agent-book-game --lint`: contract is well formed.
- `node tools/build-sw.mjs`: 317 files. `node tools/check.mjs`: 85 files checked, zero failures.
- 55 focused tests passed. Log: `.logs/ch3-c1-integrate-units.log`. The release journeys were left for the chapter close.
- Played from the hall to “Memory Desk complete” at 390×844 and 1280×800 using the game's action selectors. Each bench rejected the first submission, accepted the retry and accepted the remaining capsule. Neither run requested missing room or chapter art.
- Visual observations: the grey opening art area is intentionally empty. On the phone, the room chip truncates and the Send button on the second bench starts below the scroll edge. The desktop screenshot of that bench shows a blank Book hall button label. No other overlap was observed in the reviewed screens.

Screenshots are in `/private/tmp/codex-debug-screenshots/ch3-c1/`. Each size has hall, opening, reading, both benches before the answer and after rejection and acceptance, and room end.
