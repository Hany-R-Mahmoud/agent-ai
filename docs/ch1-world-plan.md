# Chapter 1 Stage B world plan

Stage B adds the book hall and the shared chapter plumbing. Stage C is the first owner-playable Chapter 1 room. Stage D finishes its content in book order. Repo paths below are relative to the game repository root. Package paths are relative to `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/02-agent-book-ch1`.

## Current state

- `tools/build-data.mjs:12` writes to Chapter 2 only. Lines 14–26 load the Chapter 2 sources and require stars for every lab.
- `tools/build-book.mjs:11` uses one figure directory. Lines 12–13 hardcode currency exclusions and 42 units. Lines 183–193 and 237–249 read one chapter and expect 30 notes and nine questions.
- `tools/build-chapter.mjs:16` reads one set of coverage, rules, rooms, first-pass lists and cases. Lines 30–34 require 83 steps and 73 required. Inspect the shared pet-shop copy when branching the output by catalog entry.
- `tools/check-key-points.mjs:28` loads one content file and one set of source maps. Lines 101–108 read one appendix and construct Q IDs from headings.
- `tools/check.mjs:7` already checks JavaScript recursively across the package and tools. No chapter-specific path to change.
- `tools/build-sw.mjs:10` precaches only `data/ch2` under generated data.
- `oracle/run.py:20` binds loading to one data root. Lines 43–52 discover families there and special-case the legacy transfer fixture. Line 70 also uses the global context for `--solve`.
- `agent-book-game/game/src/main.js:9` loads Chapter 2 and its labs eagerly, then fetches a case file for every installed bench plugin at line 16.
- `agent-book-game/game/src/game.js:40` binds one chapter and its steps per instance. Lines 61–85 and 197–205 read and write one flat save. Line 167 marks chapter end. Line 255 seeds accelerated episodes with S001. Line 399 subscribes to the single save.
- `agent-book-game/game/src/save.js:4` names the legacy key. Lines 13–35 normalize the flat shape. Lines 42–85 share one scratch save and one storage feed.
- `agent-book-game/game/src/seq/sequence.js:8` already accepts steps and done IDs; lines 33–34 derive completion. Chapter 2 counts in comments are examples. A world summary must reject absent or empty required metadata before using completion.
- `agent-book-game/game/src/seq/chapter.js:5` defaults to Chapter 2. Lines 18–39 load the chapter's step files and special-case pet-shop assets within that base.
- `agent-book-game/game/src/seq/transfer.js:31` writes a flat AB1 payload. Lines 39–66 validate that shape and lines 72–77 merge one chapter.
- `agent-book-game/game/src/ga-adapter.js:18` resets one game synchronously. Lines 39–44 expose direct step and Chapter 2 builder flows that must bypass the hall.
- `agent-book-game/game/src/ui/app.js:21` fetches Chapter 2 notes at module load. Line 181 mounts chapter end without a hall callback. Lines 323 and 540–543 use the chapter room opening flow.
- `agent-book-game/game/src/ui/chapter-end.js:9` receives index and credits callbacks only. `agent-book-game/game/src/ui/room-open.js:10` determines the opening due from chapter and step state.
- `agent-book-game/game/src/ui/question.js:8` and `agent-book-game/game/src/ui/lab-card.js:8` default their loaders to Chapter 2.
- `content/rooms.json:2` starts a Chapter 2-only room roster, with sections anchored to S IDs through line 9.
- `agent-book-game/requirements.json:4` records the original owner words, followed by R1–R19; line 178 introduces Chapter 2 rule sources.
- `agent-book-game/design/knowledge.json:3` has the Chapter 2 goal and line 5 begins its K-rule list.
- Exact `agent-book-game/ga.json` field lines and any additional title/transfer UI literals need inspection before editing. The discovery limit stopped those targeted reads.

## Chapter catalog

Authoritative list: `agent-book-game/game/data/chapters.json`, shaped as `{ v: 1, hallArt: "art/world-map.webp", chapters: [...] }`. Each row has `id` (`ch1` through `ch10`), `number`, `title`, `built`, `dataFolder` (e.g. `data/ch1/`), `openingArt` (e.g. `art/area-ch1.webp`). For unbuilt entries set both paths to null. Chapter 2 uses `art/area-ch2.webp`. Keep list validation in the build: unique ID/number, consecutive book order, and safe relative paths. Runtime, JS build/check tools and Python oracle read the same catalog. Service worker walks `data/`, including this list. Only built entries are loaded or built.

Copy these English headings from `visual-assets-prompt.md:23`, checked in `STAGE-A-REPORT.md:78` against the English table of contents at pinned Bojie Li `bojieli/ai-agent-book` commit `2531d2b58129fb6d625ddcb6f924e068b8fcd076`.

1. Getting Started with AI Agents
2. Context Engineering
3. User Memory and Knowledge Base
4. Tools
5. Coding Agents and General-Purpose Agents
6. Interaction: Expanding the Observation and Action Spaces
7. Evaluating Agents
8. Model Post-Training
9. Continual Evolution of Agents
10. Multi-Agent Collaboration

## Data pipeline

- Use `tools/chapter-inputs.mjs` for `resolveChapterInputs(root, entry)`. It returns `{entry, dataRoot, contentRoot, outDir, bookFile, answersFile, keyPointsFile, checks}`. Preserve Chapter 2's `data/` and `content/` with a legacy mapping for that row. New chapters use `data/<id>/` and `content/<id>/`; use predictable `book/chapter<number>.md`, `book/reference-answers-<id>.md` and `key-points.json`. Put any count, currency-exclusion and asset options in each new chapter's input metadata, with Chapter 2's current checks retained in the legacy mapping.
- Copy accepted package inputs into `data/ch1/`: `sections.json`, `knowledge-rules.json`, `coverage-map.json`, `thought-questions.json`, `labs.json`, `cases/`, `expected/`, and `book/` with text, figures, footnotes, appendix, lab index and license. Derive `content/ch1/` key points, room and first-pass inputs from accepted cited fields and ordered coverage. Preserve exact C1 IDs and case tags. Put player-facing room names in chapter data; keep Chapter 2 name-key fallback. Chapters added later need only their source data folder (with content under it as a fallback) and catalog entry.
- `node tools/build-data.mjs [chN]` builds selected or all built chapters. Call `buildBook(inputs)`, `buildQuestions(inputs)`, `checkKeyPoints(inputs)` and `buildChapter(inputs)`. Retain no-argument helper defaults for current Chapter 2 callers. Validate all selected chapter inputs before writing output. Use Chapter 1's 16 sections, seven figures, ten thought questions and five lab cards as chapter-specific checks, not generic constants.
- Normalize ordered rooms and first-pass IDs to the existing runtime shapes. Validate all family/tag/case references and room coverage. Copy shared case assets only when referenced. Allow absent room art where a placeholder slot is declared. Keep Chapter 2's existing art checks.
- Render into `agent-book-game/game/data/ch1/` and `agent-book-game/game/data/ch2/`: steps, rules, rooms, first-pass, cases, key points, questions, labs and lab stars, and book units, footnotes and index. Add `summary.json` with `{ requiredSteps: string[] }` for the hall. Reject empty, duplicate or unknown required IDs on build. Use chapter-scoped served figure directories for new chapters (Chapter 1's seven SVGs under `agent-book-game/game/assets/book/ch1/`), retain Chapter 2 figure paths. Record figure attribution and preserve linked line ranges.
- Check Chapter 1 unit and ruling points against the local text and all ten answer ranges against the local appendix. Map heading ordinals to explicit question IDs in authored order or by explicit answer metadata. Keep per-chapter chapter/appendix paths in report errors. Validate lab stars when shown by the source. Omit stars for the supplementary Learning from Experience card. Preserve optional lab placement and source-line order, including that card's 7-1 and 7-2 references.
- `python3 oracle/run.py [--chapter chN] [family ...]` checks selected or all built chapter roots. Keep existing family positional arguments and `--solve FAMILY PATH`; default ad hoc solve to Chapter 2 and require `--chapter ch1` for the Chapter 1 solve context. Construct `{data, load}` per root and pass it to solvers. Reuse existing families and bring the accepted sorting oracle into `oracle/families/sort_bins.py`; record the accepted new-family reason in `docs/PLAN.md`. Keep the AB1 fixture under Chapter 2.
- `tools/build-sw.mjs` includes the complete `data/` tree and shipped art and book figures. Omit unavailable art paths from precache. Rebuild `agent-book-game/game/sw.js` after integrated playable changes. `tools/check.mjs` still checks syntax.

## Device save

- New key `agent-book-game:v2`, shape `{v:2,chapters:{ch1:ChapterSave,ch2:ChapterSave}}`. Entries are sparse. Each chapter retains the normalized legacy fields `v:1,done,best,answers,at,reads,reviews,labs,seals`, including current bench resume fields. Derive chapter completion and counts from its own required steps and done IDs. Presence of a valid Chapter 2 entry preserves Chapter 2 access, including from a blank legacy save or a valid empty AB1 import. Merely reading a blank fallback creates no entry.
- `readBookSave()`, `writeBookSave(update)`, and `onBookSaveChange(fn)` serve the hall and transfer UI. `chapterStore(chapterId)` returns the existing read/write/subscription/scratch methods bound to one chapter. Each chapter write merges into the latest book read, preserving other entries. Scratch is scoped to the game instance, with no local storage writes. Unsubscribe on chapter exit; listen for both keys and storage clear.
- If v2 key is absent, normalize valid v1 from `agent-book-game:v1` into `chapters.ch2`. Read-through until the next successful write to v2. Retain the old key. Example before:
  ```json
  {"v":1,"done":["S001"],"best":{},"answers":{},"at":{"step":"S002","block":3},"reads":{"intro":1},"reviews":{},"labs":[],"seals":{}}
  ```
  After the next write with the same progress:
  ```json
  {"v":2,"chapters":{"ch2":{"v":1,"done":["S001"],"best":{},"answers":{},"at":{"step":"S002","block":3},"reads":{"intro":1},"reviews":{},"labs":[],"seals":{}}}}
  ```
- Corrupt v2 data gives a recoverable warning and usable legacy progress or a blank book. Preserve the bad record until a deliberate replacement/import. Normalize damaged fields of otherwise valid records independently. A future v2-key schema version is write-protected and shown as unsaved/read-only with a clear message. Quota and blocked storage use the existing save failure notice. Preserve unknown valid `chN` entries through read, write and transfer for later versions.

## Book transfer

- `AB2-<base64url of canonical UTF-8 JSON, no padding>-<CRC32 of bytes, 8 lowercase hex>`. Fields `{v:2,chapters:{[chapterId]:{done,best,answers}}}`. Retain the device-only fields from AB1 on the receiving device: resume, reads, reviews, labs and seals. Completion derives from done. Use existing recursive sorted keys, byte encoding, checksum and fatal UTF-8 parsing.
- Accept `AB1` with existing validation and map its `done,best,answers` losslessly into `chapters.ch2`. Keep legacy codec fixtures and merge contracts. Use `encodeBook(book)`, `decodeBook(code)` and `mergeBook(local, payload)`. Validate per-chapter payloads before preview, retain null-prototype maps for imported keys, and merge all chapters in one book update after confirmation. Within each chapter, union done, take max per-family score and keep the longer answer by Unicode code points, local on ties. Preserve device-only values. Preview totals and by-chapter counts. Invalid imports make zero writes.
- No new arbitrary length cap. Keep existing large-answer support and report encoding/storage failures without applying partial imports.
- Existing exact AB1 fixture from `data/expected/transfer-code.json:20`:
  `AB1-eyJhbnN3ZXJzIjp7IlExIjoiS2VlcCB0b29sIHBhaXJzLiJ9LCJiZXN0Ijp7Im1lc3NhZ2VzIjozfSwiZG9uZSI6WyJTMDAxIiwiUzAwMiIsIlMwMDMiXSwidiI6MX0-73694996`
- Exact AB2 with a blank Chapter 1 entry and those Chapter 2 fields, canonical payload:
  `{"chapters":{"ch1":{"answers":{},"best":{},"done":[]},"ch2":{"answers":{"Q1":"Keep tool pairs."},"best":{"messages":3},"done":["S001","S002","S003"]}},"v":2}`
  Code: `AB2-eyJjaGFwdGVycyI6eyJjaDEiOnsiYW5zd2VycyI6e30sImJlc3QiOnt9LCJkb25lIjpbXX0sImNoMiI6eyJhbnN3ZXJzIjp7IlExIjoiS2VlcCB0b29sIHBhaXJzLiJ9LCJiZXN0Ijp7Im1lc3NhZ2VzIjozfSwiZG9uZSI6WyJTMDAxIiwiUzAwMiIsIlMwMDMiXX19LCJ2IjoyfQ-c04cb27f`

## Browser runtime and hall

- Plain `main.js` loads strings and catalog with timeouts, then mounts the hall and registers offline as before. Hall summaries load from built entries only. `chapterStatus(entry, catalog, summaries, book)` returns `{open, done, completedSteps, requiredSteps}`. Count the intersection of done with required IDs. Only built chapters open. Chapter 1 always opens; each later chapter needs its preceding chapter complete, with the Chapter 2 progress exception above. Already complete chapters stay available for review. Failed summary loads show built entries as unavailable where prerequisite status is unknown, with retry.
- `enterChapter(id)` rechecks access, awaits `loadChapter(entry.dataFolder)`, and loads labs, notes, questions, and cases for families referenced by that chapter's steps and supported by a plugin. Cache successful per-chapter loads, retry failures. Pass `{chapter, cases, labs, store}` to `createGame`, supply entry metadata to `mount`, and use `chapter.base` for any remaining chapter-scoped loads. Guard chapter entry against overlapping requests and discard late results after exit.
- On each hall entry into a chapter play the area opening first, then start/resume its saved step and block. Keep Chapter 2's existing opening and room transitions, and suppress duplicate area opening if resuming its entry room. Provide a grey Chapter 1 area slot. The machine still sees one chapter. Derive first-step and question opening IDs from the active chapter data, with Chapter 2 behavior preserved. Chapter end has a Book Hall action; its callback disposes the chapter's render subscriptions, keyboard listeners and save observer, then rebuilds hall state and restores focus.
- `installGA(game)` keeps the same synchronous API. Explicit `?step=`, `?hook=1`, and `?fast=1` select a chapter before mount and retain scratch isolation and direct entry. Default those harness/test URLs and unqualified S IDs to Chapter 2. Qualified `?chapter=ch1` supports Chapter 1 sandbox work. Keep the baseline harness entry aimed at Chapter 2 via the existing config location and `?fast=1` where the installed schema permits. Preserve `__GA__` reset/restore, action IDs, episode/solo wins and builder hooks. Inspect discovery and idle-action behavior before changing config. Ordinary hall play gets normal persistent saves.
- Use `DESIGN.md` and `agent-book-game/game/tokens.css`: slate backdrop, outlined warm paper controls, violet primary action and existing type, focus ring and target sizing. At 390 px use one ordered column inside a scroll frame with safe-area padding and 44 px minimum targets. At 1280 px use five equal columns in two rows in book order. Long titles wrap. Keep controls independent of art coordinates. Show `art/world-map.webp` when present, with a neutral grey hall silhouette until then. Locked unbuilt tiles show only title and lock, with an accessible Locked label. Built open tiles are buttons. Complete tiles include Done and the required step count. Built locked entries may show the prerequisite. Keep lock and completion readable without color.
- Use a heading and ordered list. Tab visits actionable buttons in book order. Enter and Space activate. Locked titles remain in reading order outside the tab order. Focus the chapter opening heading after entry, then the originating tile on return (hall heading as fallback). Reuse transfer and credits access from the hall. Retain reduced motion and visible focus.

## Requirements and knowledge

- Append R20 catalog/hall, R21 unlock and legacy access, R22 transitions and data-only addition, R23 book save and transfer, R24 Chapter 1 scope/rooms, R25 owner art slots and grey placeholders, R26 no hour budget, R27 paged in-world full Chapter 1 reading exception, R28 ten written ungraded questions exception, R29 physical challenge moves and short reading controls, R30 owner-art/book-figure exception and attribution. Keep R1–R19 and their historical scope. In R24 include five optional external labs, English phone/desktop, static offline and reuse decisions, tracing inherited user words and A1–A3 where applicable.
- Append these under `[clarify reply]` in `agent-book-game/requirements.json` `userWords`, and quote verbatim in the relevant `source: "user"` requirements. Source: `data/owner-words.md` in the Chapter 1 package.
  - U24: احنا المفروض دلوقتي هنبقى في وورلد معين جواه كل السكشنز. احنا بقينا سكشن 2 فمحتاجين نبني سكشن 1 وهيبقى حواليهم هم كلهم رابر يغطي كل التدرجات والانتقالات خلال اللعبة
  - U25: عدد الغرف اعتقد انت اللي بتحدد على حسب التشالنجز الموجودة في كل مرحلة
  - U26: لو انت محتاج اي حاجة من الفيجوال اسيتس انت بتديني البرومبت بتاعه انا بعملها جنريشن وانت اثناء البيلد بتحطها ببليس هولدر لغاية ما انا اديها لك تاني
  - U27: ميزانية الساعات… مش محتاجينه ومش عايزينه
- Repeat Chapter 2's exact exception prefixes from the package `../01-agent-book-game/main-prompt.md` section 2 where applicable, using Chapter 1 scope: in-world paged full text, ten written ungraded questions with book answers, physical moves and Next/Back/Done, owner art with grey placeholders and seven licensed book figures.
- Add pinned chapter, appendix and lab source entries to `ruleSources` as needed. Append accepted C1-K rules to `agent-book-game/design/knowledge.json` with its existing fields (`kind,boundary,statement,misconception,sourceId,section,dependsOn,mechanic,verification,actionTags`). Keep fact rules tied to reading and deciding rules to supported moves and oracle cases. Keep C1-K action tags in the existing follow/violate form. Keep the knowledge claim and agents disabled, and align package goal wording wherever the schema requires it.
- For `npx ga spec-check agent-book-game --lint`, preserve file/schema versions and accepted source types. Every new user item needs a quote present in `userWords`; every rule source and dependency must resolve. Preserve game ID, locale and platforms. Inspect the installed lint implementation for any additional ID and tag constraints before editing. Run lint once at chapter close.

## Verification and work split

1. **Data** owns `agent-book-game/game/data/chapters.json`, generated `agent-book-game/game/data/ch1/` and `agent-book-game/game/data/ch2/` (except final SW), `data/ch1/`, `content/ch1/`, `agent-book-game/game/assets/book/ch1/`, `tools/chapter-inputs.mjs`, `tools/build-data.mjs`, `tools/build-book.mjs`, `tools/build-chapter.mjs`, `tools/check-key-points.mjs`, `oracle/run.py`, `oracle/families/sort_bins.py`, `tools/build-sw.mjs`, `tests/book.test.mjs`, `tests/questions.test.mjs`, `tests/labs.test.mjs` and `tests/offline.test.mjs`. Deliver catalog and summary contracts first. Validate builds for both chapters, selected oracle checks and the named affected units.
2. **Persistence** can run alongside Data once the chapter ID contract is fixed. Owns `agent-book-game/game/src/save.js`, `agent-book-game/game/src/seq/transfer.js`, `tests/save.test.mjs`, `tests/transfer.test.mjs` and `tests/fixtures/legacy-ch2-save.json`. Deliver the store and codec signatures above. Unit cases cover legacy resume, corrupt/future saves, scratch, nullable storage, AB1 and AB2 round trip, valid empty AB1 access marker, per-chapter merge and prototype-safe keys. Run those two unit files.
3. **Runtime and hall** integrate after Data and Persistence. Owns `agent-book-game/game/src/main.js`, `game.js`, `ga-adapter.js`, `seq/chapter.js` and `seq/world.js` under that same src root, plus `agent-book-game/game/src/ui/app.js`, `room-open.js`, `chapter-end.js`, `progress.js`, `lab-card.js`, `question.js`, and new `hall.js` under that UI root, `agent-book-game/game/style.css`, `agent-book-game/game/i18n/en.json`, `agent-book-game/ga.json`, `tests/seq.test.mjs`, `tests/seq-play.test.mjs`, `tests/seq-core-fix.test.mjs`, `tests/seq-ui.test.mjs`, `tests/seq-ui-fix.test.mjs`, `tests/gate4-harness.test.mjs` and new `tests/world.test.mjs`, `tests/hall.test.mjs`. Confirm progress module path before edit. Keep existing sequence behavior using injected chapter/store; update only affected fixtures. World tests cover locked/unbuilt, unlock after required steps, legacy Ch2 access, done with counts and unavailable summaries. Hall tests cover title order, locked markup, controls and return focus. Run the affected named units.
4. **Spec and integration** can prepare metadata during part 3. Owns `agent-book-game/requirements.json`, `agent-book-game/design/knowledge.json`, `docs/PLAN.md`, `docs/run-report.md`, `PROGRESS.md`, `docs/progress-archive.md`, `agent-book-game/game/sw.js`, and journey changes. Update `## Next` at Stage B start; archive the Chapter 2 bullets. Record the Stage C sorting bench handoff (`agent-book-game/game/src/engine/families/sort-bins.js`, `agent-book-game/game/src/ui/benches/sort-bins.js` and its CSS plus the existing registries). Stage B can load Chapter 1 data before that bench is playable. Rebuild SW after merged files, verify metadata/JSON and review changed journey inputs. Run package and unit checks at merge as budgeted.

Journey edits: `tests/e2e/j1-first-two-minutes.test.mjs`, `j3-whole-chapter.test.mjs`, `j6-thought-question.test.mjs`, `j7-transfer.test.mjs`, `j8-offline.test.mjs`, and `j9-keyboard.test.mjs` under `tests/e2e/` need hall entry or v2 storage assertions. Seed a valid legacy save for Chapter 2 baseline where the real journey needs access, preserving actual play. Keep Chapter 2 direct-hook reading coverage in `tests/e2e/j2-paged-reading.test.mjs` and `tests/e2e/reading-r1.test.mjs`. Check fixtures and entry assumptions in `tests/e2e/j4-answer-keys.test.mjs`, `tests/e2e/j5-replay.test.mjs`, `tests/e2e/j10-credits.test.mjs` and `tests/e2e/fixtures/reader.js`; update only if the catalog/entry/credits contract changes their inputs. Add `tests/e2e/j11-book-hall.test.mjs` for plain hall boot, Chapter 1 entry, completion returning to hall, Chapter 2 unlocking, and 390/1280 layouts. Run journeys serially once at chapter close with package lint and verify. Run verify UX separately with its own time limit.

## Risks and defaults

- Legacy save and code loss. Keep the old key and immutable AB1 fixtures, merge once, and test resume fields plus a Chapter 2-only device.
- Regression in Chapter 2 automation. Keep a direct scratch path and prove the existing Chapter 2 bench IDs and episode reset contract.
- Partial offline cache or missing artwork. Precache actual built outputs, and render grey placeholders when owner artwork is absent.
- Concurrent tabs can interleave localStorage writes. Re-read before each merge as today, preserve sibling chapters, and verify sequential cross-tab saves. Local storage offers no atomic compare-and-swap.
- Package metadata shape and installed lint rules. Confirm exact fields before implementation; use data adapters where shapes differ and retain accepted text and IDs.
- Pre-existing Vercel baseline access. No live setting verified in B0. Check the effective config before the first build-affecting merge.
