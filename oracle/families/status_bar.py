"""status-bar: K35/K36 (counts kept by code, notices merged by call id), K37 (TODO statuses), K38 (replace vs append cost)."""
from fractions import Fraction

TODO_STATUSES = {"pending", "in_progress", "completed", "cancelled"}


def _count(case):
    per = {}
    for e in case["events"]:
        per.setdefault(e["merchant"], []).append(e)
    counts = {}
    for m, evs in per.items():
        if case["budgetCounts"] == "executions":
            # K36: a duplicated notice counts once; a genuine retry has its own execution id and counts
            counts[m] = len({e["callId"] for e in evs if e["event"] == "accepted"}) + sum(e["event"] == "retry" for e in evs)
        else:
            counts[m] = len({e["callId"] for e in evs})  # a retry is the same call
    limit = case["limitPerMerchant"]
    return {
        "counts": counts,
        "statusLines": ["phone_call invoked %d times (%s: %d/%d max)" % (counts[m], m, counts[m], limit) for m in sorted(counts)],
        "mayCallAgain": {m: counts[m] < limit for m in counts},
    }


def _cost(case):
    s, n = case["statusTokens"], case["injections"]
    a, r = Fraction(str(case["cachedPriceFactor"])), case["cachedSuffixTokens"]
    replace = (n - 1) * (1 - a) * r  # K38
    append = a * s * Fraction(n * (n - 1), 2)
    cheaper = "append" if append < replace else "replace" if replace < append else "equal"
    return {"replaceCost": float(replace), "appendCost": float(append), "cheaper": cheaper}


def solve(case, ctx):
    if "events" in case:
        return _count(case)
    if "status" in case:
        return {"valid": case["status"] in TODO_STATUSES}
    return _cost(case)
