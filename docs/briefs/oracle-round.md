Goal: make every rounded value in the Python oracle use round-half-up on the exact decimal, so the JavaScript engine can match it on every seed (red-team R20), and keep `python3 oracle/run.py` at `TOTAL mismatches: 0`. Sized for about 20 tool calls.

Build folder (BF): `/Users/hanyramadan/new era/ops/apexyard-portfolio/workspace/unpublished/agent-book-game`.
Files you own: `BF/oracle/families/*.py` (only the lines that round), a new `BF/oracle/num.py` with one helper `round_half_up(x, places)`, `BF/docs/worker-notes/oracle-round.md`. Don't edit `oracle/run.py` or `data/`.
Read: `BF/docs/PLAN.md` section 4 bullet "Rounding"; `BF/docs/red-team.md` line 20 (finding 20). Find every rounding with `rg -n "round\(|:\.[0-9]f|format\(" BF/oracle/families`.

How: `round_half_up(x, places)` = `float(Decimal(repr(x)).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP))` (return an int when `places == 0` if the call site needs an int — keep each call site's current type). Replace every `round(...)` and every rounding format in the solvers with it. Then run `python3 BF/oracle/run.py` and print its output. Add to your notes the list of call sites (file, line, value, places) so the engine port uses the same places, and a two-line JS recipe for the same rounding (scale the decimal string, not the float).

Rules: no git commits; no sub-agents. Read with Read, search with `rg`; one simple command at a time with absolute paths.
Done when: every rounding goes through the helper and `TOTAL mismatches: 0 of 151`.
Report in 8 lines or fewer: call sites changed, oracle result, anything whose key changed meaning.
