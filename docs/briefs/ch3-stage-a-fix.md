# Brief: Chapter 3 Stage A, fix round 1 (challenge coverage) (id `ch3-stage-a-fix`)

PKG = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/03-agent-book-ch3`. BF read-only. Same rules as `docs/briefs/ch3-stage-a-writer.md` (its "Must hold" list applies to every new case).

## Finding

5 challenges for 53 steps is too thin, and rooms are decided by their challenges:
- `C3-room-retrieval` (C3-S018–S025) has no challenge at all.
- `C3-room-memory` has 14 steps and one challenge.
- `C3-room-evidence` has 21 steps and one challenge.
Chapter 1 had 9 challenges for 40 steps. The decision "BM25 and fusion don't fit a numeric dial" is accepted; the retrieval room still needs a challenge that decides from a rule.

## Fix

Add challenges with the existing families so that every room has at least 2 (privacy may keep 1) and the chapter has 9 to 11. Starting points; confirm each against your rules and use what the book supports:
1. Retrieval room: `sort-bins`, route a query to sparse (BM25), dense or hybrid retrieval from hidden facts (exact identifiers or error codes, paraphrased meaning, both), from the dense, sparse and hybrid sections. A second one there if the book supports it: when to rerank, or what chunking keeps (`compression`, check its fit in `BF/oracle/families/compression.py`).
2. Memory room: `sort-bins` for the four storage formats or the memory levels (lines 82–119).
3. Library room: `prompt-rules` (`sop`, a procedure with exits) for how knowledge is updated (lines 572–610, thought question 9), or `sort-bins` for the filesystem paradigm (navigation, keyword search, semantic search; thought question 7).
4. Evidence room: contextual retrieval (lines 649–688): what context a chunk prefix must carry, with `compression` or `sort-bins`; or dataset extraction (689–718).

Each new challenge: first-pass and replay cases, a misconception item, a solver proof in a scratch copy, the family tag in `coverage-map.json`. New sort-bins decisions go in `PKG/oracle/families/sort_bins.py` like the three you wrote. Re-run the generator twice (hashes stable) and `check_ch03.py` (`N/N match`, exit 0). Update `STAGE-A-REPORT.md` (rooms, challenge table, proofs, counts).

## Reply

10 lines or fewer: challenges per room, families, case count, check line, hash re-run result.
