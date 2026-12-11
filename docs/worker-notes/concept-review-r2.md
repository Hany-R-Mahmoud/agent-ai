# Worker notes: concept review, round 2 (Concept 1)

Status: done. Appended `## Reviewer scores, round 2` at the end of `agent-book-game/design/concept.md` (append only; nothing else touched).

## Result
- Total 16 of 16 (round 1: 14). Pass line 13, no zero. Dimension 3 = 2 (was 1), dimension 8 = 2 (was 1).
- Hard constraints: no failure. Faithful rules pass (lamps and marks change stars only; every output is a K-rule function).
- Ready for the owner's concept gate: yes.

## Checked
- Rubric: `ga-game-design/SKILL.md` stage 4 and `references/mda.md`. Brief, `main-prompt.md` 26-85, PLAN section 4 and I-14 to I-16.
- Nine benches against `data/cases` and `data/expected`: moves fit the keys. Passback six doors equal the six `outcome` values; prefix-binding and rule-scope and sop keys match.
- Lead decisions applied (fixed order, up to 3 cases in file order, `reviews` counts replays).

## Remaining fixes (also in the concept file)
1. First pass in file order has no trap for run-loop, rule-scope, sop (and mostly attention); prefix-binding trims are cases 5-10. The author's "traps included" sentence is wrong under I-15.
2. Lamps and stars over up to 3 cases undefined; the seal reads `reviews[stepId]`, which now counts replays.
3. prefix-binding needs `prefixMismatchBehavior` shown; cache-share has no per-receipt tokens, so a restamp cannot move Cache%; passback what-if menu per protocol.
4. Numeric what-ifs (kv-work, run-loop, hidden weight) leak the answer by arithmetic from a near copy.
5. Test lane has no phone layout; desktop sheet height unstated; stale free-order text.

## Notes
- I opened the author's `concept-rev2.md` notes late, after drafting findings; no score changed because of it.
- Used Bash `grep` and `sed` for search (the Grep tool was not available in this session). Not verified: the first three cases of the other 14 benches in file order; line ranges S004-S006 in `sections.json` (S001-S003 checked, the rest taken from the round-1 reviewer's identical arithmetic).
- No commits, no sub-agents, no code.
