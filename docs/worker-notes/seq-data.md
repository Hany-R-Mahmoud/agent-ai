# seq-data (worker 5, Spec 2a: chapter data, pure sequence, full save)

Status: done. No UI change; the greybox imports (`save.js`: `writeSave`, `union`) are unchanged. Tests are written, not run (R43).

## Files
- `tools/build-chapter.mjs` (new): chapter part, called by `tools/build-data.mjs` (one import, one call after the key-points check; key-points code untouched). Prints every problem and exits 1 before any file is written.
- `content/first-pass.json`, `content/rooms.json` (new).
- Generated in `agent-book-game/game/data/ch2/`: `steps.json` (83), `rules.json` (47, keyed by id), `rooms.json` (8), `first-pass.json` (23 lists), `cases/<family>.json` x16 (`{family, replay, cases}`, no answer keys) and `cases/petshop-cages.json` (extra, see below). Build log: `.logs/seq-data-build.log`: 0 problems.
- `game/src/seq/sequence.js`, `game/src/seq/chapter.js` (new), `game/src/save.js` (rewritten, old exports kept).
- `tests/seq.test.mjs`, `tests/save.test.mjs`.

## Build checks (fail the build)
83 steps; 73 required; 23 challenge steps; every step's unit in `sections.json`; every step in exactly one room (ranges by step id); room `nameKey` = `room.<id>`; room art file exists in `game/art/`; every challenge step has 1 to 3 first-pass ids, no repeats, each id in `data/cases/<family>.json` with tag = step tag (or the family name when the step tag is null); no first-pass entry for a non-challenge step.

## Rooms (hall order, step ranges, my reading of each boundary)
| id | English name (for `en.json` `room.<id>`) | steps | art |
|---|---|---|---|
| entry | The Entry Door | S001-S002 | area-ch2.webp |
| api | Tube Room | S003-S011 | part-api.webp |
| cache | Warm Shelf | S012-S028 | part-cache.webp |
| prompts | Rule Desk | S029-S043 | part-prompts.webp |
| skills | Pattern Library | S044-S052 | part-skills.webp |
| status | Lamp Board | S053-S061 | part-status.webp |
| compression | Press and Annex | S062-S073 | part-compression.webp |
| close | Letter Rack | S074-S083 | area-ch2.webp |

- entry: the concept says "S001, S002: the book's opening and its context"; S001 is the chapter intro (no part), S002 is its own `##` section, not one of the six parts.
- api: S003 opens the "How Agents Call LLMs" part (concept rail); S011 is the lab after S010 and ends the room before S012.
- cache: S012 opens "KV Cache-Friendly Context Design"; S028 ("From Cache Mechanics to Designing Context Content") is the part's last unit; labs S013 and S018 sit inside.
- prompts: S029 opens "Prompt Engineering"; the concept's Rule Desk also holds tool definitions (S038-S040) and injection (S041-S043), which the data also keeps in that part.
- skills: S044 opens "Dynamic Prompts and Agent Skills"; the two labs S051, S052 end the room.
- status: S053 opens "Agent Status Bar"; S061 (status-cost bench) is its last step.
- compression: S062 opens "Context Compression Strategies"; sub-agents (S072, S073) stay here (Press and Annex), as the concept says.
- close: S074 chapter summary plus the nine thought questions S075-S083 (unit `thought-questions` has no read step, I-1).
The ranges equal the data's `part` field in `sections.json` for every unit; no concept/data mismatch on rooms. Rooms follow coverage-map order, so S006 stays before S007 (GATE 1: book order stands, I-14); an S007-first override would not change room membership.

## Decisions (flippable)
- `nextRequired` returns the step id (or `null`); `roomOf` returns the room id (or `null`).
- `isOpen`: finished steps open; a lab opens when the nearest earlier non-lab step is open (so S051/S052 open with S050); any other step opens when every required step before it is done. Unknown id: false.
- `points`: one point per read Done, per challenge done, per saved answer of at least 20 code points (answer keyed by the step's `question`, `Q1`..`Q9`); a lab id gives nothing; duplicates in `done` count once. All 64 non-answer points plus up to 9 answers. `badges` = marked lab ids in step order.
- `rules.json` carries `{id, statement, section, lines}`; the data has no `lines`, so `lines` is derived from the `L…` numbers in `section` as `[[from,to],…]` (matches the engine `ruling` shape). K36 ("Chapter 2, answer 4") has none, so no `lines`.
- `chapter.js`: `loadChapter(base)` returns `{base, steps, rules, rooms, firstPass, keyPoints, unit(id), cases(family)}`; each file fetched once per chapter object, a failed fetch is not cached, 15 s timeout, relative URLs only. `cases('petshop-cages')` also works.
- Extra file `cases/petshop-cages.json` (unchanged copy): every pet-shop case names it as `cagesFile`, so the pet-shop engine needs it beside the 16 family files.
- `save.js`: reads are normalised field by field (wrong types dropped, the rest kept; `done` and `labs` sorted and unique; unknown version or corrupt JSON gives a blank save); `writeSave` re-reads, normalises, returns true/false; `isSaved()` is false after a failed storage call and true after a write succeeds (drives the "not saved" note); `onSaveChange(fn)` calls `fn(readSave())` on a `storage` event for this key or a clear and returns a stop function; `seals: {family: n}` added (local only, not in the transfer code, so Spec 7 must leave it out).

## Open items
- The concept table says the family owner confirms each "book example" when the first-pass file is written; I copied the table as is and checked only ids, family and tag.
- `en.json` needs `room.<id>` keys for the eight names above (lead).
- `seq-play` rewires `game.js` and `app.js` onto these modules; the greybox still uses `data/greybox.json` and the old `RAIL`.
- Tests need `node tools/build-data.mjs` run first (they read the generated `steps.json`).
