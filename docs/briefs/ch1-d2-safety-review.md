# Brief: Chapter 1 Stage D2, rooms 4 and 5 (id `ch1-d2-safety-review`)

Read `docs/briefs/ch1-d-common.md` first.

Rooms: `C1-room-safety` (C1-S023 to C1-S027: reading, `injection` bench C1-S024, `sort-bins` benches C1-S025 and C1-S027) and `C1-room-review` (C1-S028 to C1-S040: reading, `prefix-cache` bench C1-S031 tag `kv-work`, ten thought questions C1-S030 and C1-S032 to C1-S040, then the chapter end back to the hall with Chapter 1 done and Chapter 2 open).

## Files you own

`agent-book-game/game/src/ui/benches/injection.*`, `agent-book-game/game/src/ui/benches/prefix-cache.*`, `agent-book-game/game/src/ui/benches/sort-bins.*`, `agent-book-game/game/src/engine/families/injection.js`, `agent-book-game/game/src/engine/families/prefix-cache.js`, `agent-book-game/game/src/engine/families/sort-bins.js`, `agent-book-game/game/src/ui/question.js`, `agent-book-game/game/src/ui/chapter-end.js`, and their unit tests.

Any change to the `injection` or `prefix-cache` engine or bench, `question.js` or `chapter-end.js` must keep Chapter 2 identical: run their existing unit tests and screenshot one Chapter 2 step of each before and after. Check that every thought question shows the book's answer from `data/ch1/thought-questions.json` after a written answer, and that the chapter end lists Chapter 1's credits (book, author, licence, pinned commit) the way Chapter 2's does.
