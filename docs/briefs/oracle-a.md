Goal: write the Python oracle solvers for 8 families so they reproduce every answer in `data/expected/` for those families, from a literal reading of the K rules. Sized for about 40 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Families: messages, run-loop, attention, prefix-cache, cache-share, cache-cost, layout, reasoning.
Files you own: `BF/oracle/families/messages.py`, `run_loop.py`, `attention.py`, `prefix_cache.py`, `cache_share.py`, `cache_cost.py`, `layout.py`, `reasoning.py`, `BF/oracle/families/__init__.py` (empty), and `BF/docs/worker-notes/oracle-a.md`. Another worker writes the other families at the same time in the same folder: never touch its files. Don't edit `oracle/run.py` (the lead owns it); if it blocks you, say so.

Spec: `main-prompt.md` at `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/prompts/library/collections/ai-agent-book-games/01-agent-book-game/main-prompt.md`, lines 70–77 (Challenges). Read only that range.
Data and answer keys: `BF/data/cases/<family>.json` (each case's `rules`, `ask`, inputs, and the file's `replay`), `BF/data/expected/<family>.json`, `BF/data/knowledge-rules.json` (rules K4–K8, K11–K23, K28; read each rule's statement, boundary and tempting mistake). Book lines only when a rule is unclear: `BF/data/book/chapter2.md` by range.
Follow `BF/docs/PLAN.md` section 4 ("Oracle module contract"). Read `BF/oracle/run.py` for the exact contract: each module exports `solve(case, ctx) -> dict` returning the expected answer without `id`; `ctx["load"]("cases/x.json")` reads data files.

How:
1. One module per family. Decide the answer only from the case inputs and the K rules the case names. Never copy answers out of `data/expected/` into the code, and never branch on a case `id`. The solver must also work for new cases a seeded generator makes by varying what `replay` names (J5 later runs 200 generated cases per family through it).
2. Run `python3 BF/oracle/run.py <family>` after each family (absolute path). Print only its output (it is short).
3. A mismatch means a wrong reading: change the reading, not the data. If after a careful reading the answer key and the rule text truly disagree, build to the answer key and record it as a finding: rule, case, what the text says, what the key needs.

Rules: no git commits; no sub-agents; no app code. Read files with Read and search with Grep or `rg`; one simple command at a time with absolute paths, no `cd … &&`, loops or `$(…)`. Standard library only.
Step cap: after about 40 tool calls, stop, write what is done and what remains to `BF/docs/worker-notes/oracle-a.md`, and report.
Done when: `python3 BF/oracle/run.py messages run-loop attention prefix-cache cache-share cache-cost layout reasoning` prints `TOTAL mismatches: 0`.
Report in 12 lines or fewer: done or not, mismatches per family, findings (one line each: interpretation you chose that a reader could flip, or prompt-vs-key differences). Details in `BF/docs/worker-notes/oracle-a.md`.
