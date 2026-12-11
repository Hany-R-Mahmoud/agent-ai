"""attention: K11, causal mask (a position reads itself and earlier ones), visible weights sum to 1, first-column sink."""
from num import round_half_up


def solve(case, ctx):
    if "weights" in case:
        known = sum(w for w in case["weights"] if w is not None)
        return {"missing": round_half_up(1 - known, 2)}
    if "query" in case:
        q = case["query"]
        n = len(case["tokens"])
        return {"visible": list(range(q + 1)), "masked": list(range(q + 1, n))}
    rows = case["matrix"]
    # shortcut: rounded to 4 places (the key shows 0.7), upgrade if a case needs more digits
    return {"firstColumnAverage": round_half_up(sum(r[0] for r in rows) / len(rows), 4)}
