# Chapter 1 handoff: what the next chapter packages need

For the agent that writes the packages for Chapters 3 to 10. Chapter 1 package: `workspace/prompts/library/collections/ai-agent-book-games/02-agent-book-ch1/`. Build: this folder.

## What is already built (don't ask for it again)

- The book hall with 10 chapter cards, the whole-book save (`agent-book-game:v2` in `localStorage`, per browser), `AB2` transfer codes, and old Chapter 2 saves and `AB1` codes.
- Every built chapter is open. Entering a chapter for the first time before the earlier chapters are done shows a notice with "Go anyway" and "Back" (U35).
- Per-chapter data: `content/chN/`, `data/chN/`, `game/data/chN/`, catalog `game/data/chapters.json`, room art `game/art/chN-*.webp`. `node tools/build-data.mjs` builds every chapter.
- Bench families: the Chapter 2 families plus `sort-bins` (Chapter 1). List the family for each challenge in the package's `PREP.md` before asking for a new one.

## A chapter run is now four stages

A (package data), C (first room, screenshots to the owner, no wait), D (rest of the chapter), E (end-of-chapter checks once, `REPORT.md`). Stage B (the book world) is done. The owner does not play each chapter (owner decision, 2026-12-12; see `AGENTS.md` "Rules for later chapters").

## Ship these in the package so the build doesn't need a repair round

Each item below cost a separate round in Chapter 1.

1. Key points (owner decision O-1): 3 to 6 per reading unit and per rule, 5 to 6 per book answer. Each point cites its book lines and says something the others in that entry don't. Chapter 1 shipped 1 per unit and needed a full round (D4).
2. Cases for a new or reused family must test the rule, not match a label to a bin: a solver that decides from hidden facts, at least 6 cards, one card built on the common misconception, and one replay case per step. The Chapter 1 `sort-bins` cases were tautological at first.
3. Every step in `coverage-map.json` has its family tag. Three Chapter 1 steps were missing one.
4. IDs: `C{n}-K..`, `C{n}-S..`, `C{n}-Q..`, `C{n}-room-..`. Chapter 2 keeps bare `K`, `S`, `R`. Nothing in shared code may name a chapter's IDs; the build keeps Chapter 2 output byte-identical.
5. Requirements quote the owner's words exactly (spec lint fails otherwise).
6. Short, plain sentences in reading text (the `copy` check flags long ones).
7. New book figures go in the asset manifest (the `assets` check).
8. Art: one hall-area image and one image per room, delivered as PNG; the build converts to WebP and sizes rooms 1200×900. Grey shapes stand in until they arrive.

## Owner words that hold for every chapter

- Still backgrounds and a still Clerk: no moving circles or bobbing character (U28, U29).
- The customer slip sits right above the work area (U30).
- A visible way back to the book hall, and browser Back works (U31).
- The game layer stays clearly apart from the paper background: solid panels, readable text (U33, U34).
- The hall page stays plain for now; a redesign is deferred (U32).

## Known test-tool results to expect, not to chase

`anim`, `art`, `world`, `render`, `feel` and `outcome` fail on this game's design (still scenes by owner request, a desk interface, no loss state). They are listed in `REPORT.md` and `PROGRESS.md` Appendix D. Run `ux` in its own `ga verify --only ux` call with a time limit.
