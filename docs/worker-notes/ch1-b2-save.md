# Chapter 1 B2 save and transfer

The book store reads legacy Chapter 2 progress into a sparse v2 book. Its first successful write saves the book under the v2 key and leaves the v1 record intact. Each chapter store has its own scratch state.

Call `bookSaveIssue()` after reading to get `corrupt`, `future`, or `null`. For a confirmed import or deliberate recovery, pass `{ replaceCorrupt: true }` as the second argument to `writeBookSave`. Ordinary writes leave corrupt data in place. Future saves always reject writes.

The AB1 fixture still decodes to the same payload. AB2 matches the plan example, including checksum `c04cb27f`. `decodeBook` maps AB1 to Chapter 2. `mergeBook` preserves device fields and rejects invalid payloads before applying any chapter.

The two focused test files passed all 29 tests. `node tools/check.mjs` checked 78 files with zero failures. The service worker is a shared generated file outside this brief. Regenerate it during integration with the hall and game UI.
