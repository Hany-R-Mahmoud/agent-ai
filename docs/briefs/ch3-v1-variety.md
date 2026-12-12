# Brief: Chapter 3 challenge variety, package side (id `ch3-v1-variety`)

PKG3 = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/03-agent-book-ch3`. You write only in PKG3 (and scratch under `/private/tmp/ch3-variety/`). BF is read-only. Rules: `docs/briefs/ch3-stage-a-writer.md` "Must hold" applies to every case. Owner request U36 (`BF/docs/ch1-slice-feedback.md` round 5): "Yes, we need some varieties here."

## Now

10 challenges: `sort-bins` 8, `pet-shop` 1, `run-loop` 1 (`PKG3/STAGE-A-REPORT.md`). Players sort cards eight times.

## Target

- At most 3 `sort-bins` challenges, and 10 to 12 challenges in all, each room at least 2 (privacy may keep 1).
- At least 4 different families, chosen from what the book's rule really decides. Read each family's engine and solver before choosing: `BF/oracle/families/*.py`, `BF/agent-book-game/game/src/engine/families/*.js`, and `BF/content/rooms.json` / `BF/data/coverage-map.json` for how Chapter 2 uses them. Good fits to check first:
  - Knowledge updates with a proposer and a reviewer (lines 572–610, thought question 9): `prompt-rules` (`sop`).
  - Contextual retrieval, what a chunk prefix must carry (649–688), or chunking (306–321): `compression`.
  - Memory that changes over time (move, temporary stay, correction; thought question 1): `pet-shop` or `status-bar`.
  - Agentic RAG, search again until enough evidence (611–648): `run-loop` (keep).
- One new family `rank-list`, for the retrieval room: the player orders a short list (4 to 6 items) by the book's rule, for example BM25 term saturation and length normalisation (387–436) or reciprocal rank fusion of two ranked lists (437–482). Small exact numbers; the solver computes the order from hidden counts or ranks, ties broken by a stated rule. Write `PKG3/oracle/families/rank_list.py` and the reason in `STAGE-A-REPORT.md` (no existing family orders items).
- Keep every existing step ID; a converted challenge keeps its step and gets new cases. New challenge steps get new IDs only if no existing reading step can host them; say which.

## Each challenge

First-pass and replay cases, a misconception case or item, a solver proof in a scratch copy (change one hidden fact to the misconception and show the answer changes), family tag in `coverage-map.json`, rule cited with book lines. Generator deterministic (run twice, same hashes). `python3 PKG3/_writer/check_ch03.py`: `N/N match`, exit 0.

## Report

Update `STAGE-A-REPORT.md`: challenge table (step, family, rule), the `rank-list` case shape (fields the browser bench needs: items with visible text, hidden values, the stated rule, expected order) and its reason, proofs, counts, check line. Add "Build needs" for the BF side (new engine and bench for `rank-list`; any other family that needs authored-pool support like `pet-shop` got).

## Reply

10 lines or fewer: challenges per room and family, case count, check line, hash re-run, build needs.
