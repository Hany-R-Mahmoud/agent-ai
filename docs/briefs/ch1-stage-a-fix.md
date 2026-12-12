# Brief: Chapter 1 Stage A, fix round 1 (sort-bins)

You fix one finding in the Chapter 1 package. The rest of Stage A is accepted; don't change other files except where this fix requires.

PKG = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/02-agent-book-ch1`
BF = `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game` (read-only)

Read first: `PKG/STAGE-A-REPORT.md`, `PKG/oracle/families/sort_bins.py`, `PKG/data/cases/sort-bins.json`, `PKG/data/expected/sort-bins.json`, the sort-bins part of `PKG/_writer/gen_ch01.py`, and the rules each sort-bins case cites in `PKG/data/knowledge-rules.json`. For comparison of a rule-deciding solver, read `BF/oracle/families/delegate.py` and `BF/oracle/families/skills.py`.

## Finding

The sort-bins answer key proves nothing about the book's rules:
1. Each card carries a `signal` that maps one-to-one to a bin (`accepts`), so the solver only copies the label the writer chose. A wrong reading of the rule would still give `match`.
2. Each case has exactly one card per bin, so a player can solve the last card by elimination.
3. One case per step, while other families have a first-pass and a replay case for most challenge steps.

## Fix

1. Cards carry rule-relevant facts, not bin names. Example for C1-K02: `{"chooses_next_action": true}`, `{"part_of_current_input": true}`, `{"callable_interface": true}`, `{"state_outside_the_model": true}`, with enough facts that each card needs the rule to decide. Choose the fact names from each cited rule's `statement`. No fact name or value may equal or spell a bin ID or label.
2. `sort_bins.py` decides each card's bin by applying that step's rule to the card's facts: a small decision function per rule set, keyed by the case's `rules` (or a `test` field naming the rule's test), written from the rule statement. It must raise on a card the rule cannot place, never default.
3. Each case has more cards than bins (at least 6 cards; at least one bin gets two or more cards), and at least one card that matches the cited rule's `misconception` (the tempting mistake), with its correct bin per the rule.
4. Add a replay case for each of the 5 sort-bins steps (`C1-S00x-2`), different cards from the first-pass case, and list it in `coverage-map.json` the way other families list their replay cases.
5. Player-facing fields stay `text` and `label`; facts are hidden data like Chapter 2's hidden case fields.
6. Update `gen_ch01.py` so it writes these cases, re-run it, then run `python3 PKG/_writer/check_ch01.py` (must end `N/N match`, exit 0). Re-run `gen_ch01.py` once more and confirm hashes unchanged.
7. Proof the solver decides: change one card's facts to the misconception reading in a scratch copy (not in PKG), run the solver on it, and confirm the result differs from the key. Record the command and result in the report.
8. Update `PKG/STAGE-A-REPORT.md`: the new sort-bins design, case counts, the check line and the step 7 proof.

## Rules

Don't edit BF, `execution-prompt.md` or `PREP.md`. Simple single shell commands; no commits. Final reply, 10 lines or fewer: done or not, files changed, case count, check result line, step 7 result.
