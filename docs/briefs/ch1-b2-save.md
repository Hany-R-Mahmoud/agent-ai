# Brief: Chapter 1 Stage B2, book save and transfer (id `ch1-b2-save`)

Read `docs/briefs/ch1-common.md` first, then `docs/ch1-world-plan.md` sections "Device save", "Book transfer" and part 2 of "Verification and work split".

## Goal

Whole-book progress on the device and in one transfer code, without losing any Chapter 2 progress.

## Files you own

`agent-book-game/game/src/save.js`, `agent-book-game/game/src/seq/transfer.js`, `tests/save.test.mjs`, `tests/transfer.test.mjs`, new `tests/fixtures/legacy-ch2-save.json`, new `tests/book-save.test.mjs` if you prefer separate files.

## Contracts (others build on these; keep the names)

- Storage key `agent-book-game:v2`, shape `{v:2, chapters:{chN: ChapterSave}}`; ChapterSave is today's normalized v1 object.
- `readBookSave()`, `writeBookSave(update)`, `onBookSaveChange(fn)` (returns unsubscribe).
- `chapterStore(chapterId)` returns the same methods today's save API gives the game (read, write, subscribe, scratch), bound to one chapter. Keep today's exported functions working as `chapterStore('ch2')` aliases so current callers and tests still pass until B3 switches them.
- `encodeBook(book)`, `decodeBook(code)` (accepts `AB2` and `AB1`; `AB1` maps to `ch2`), `mergeBook(local, payload)`. Keep the existing `AB1` encode/decode exports and fixtures unchanged.
- A chapter has "Chapter 2 access" when `chapters.ch2` exists as a valid entry (from a migrated v1 save or an imported `AB1`, even if empty).

## Steps

1. Read the current `save.js`, `transfer.js` and their tests. Keep every existing test passing.
2. Implement migration exactly as the plan: v1 read-through into `chapters.ch2`, v2 written on the next successful write, old key kept. Corrupt v2: warning, keep the bad record, fall back. Future version: read-only with message flag. Unknown `chN` entries preserved.
3. Implement `AB2` exactly as the plan, with canonical sorted JSON, base64url without padding, CRC32 lowercase hex. Confirm the plan's example code reproduces; if your checksum differs, trust your code built on the existing CRC32 and record the correct example in your notes.
4. Merge rules per chapter: union `done`, max per-family `best`, longer answer by code points (local on ties); device-only fields kept; invalid import writes nothing.
5. Tests: legacy resume (fixture from a real v1 shape), corrupt and future saves, scratch isolation, null storage, AB1 import into ch2, AB2 round trip, empty AB1 gives ch2 access, per-chapter merge, prototype-safe keys (`__proto__` as a chapter or answer key).

## Done when

`node --test tests/save.test.mjs tests/transfer.test.mjs` (and your new test file if any) pass; `node tools/check.mjs` passes; the plan's AB1 fixture still decodes to the same payload.
