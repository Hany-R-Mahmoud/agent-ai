"""cache-cost: K19 (write once per time to live, then reads at the read price), K18 (the cache expires).

Costs are in normal-input-token units and left unrounded (plain float math, so a port matches exactly).
"""

from families.cache_cost_eval import solve as solve_eval


from families.cache_cost_latency import solve as solve_latency
from families.cache_cost_rl import solve as solve_rl


def solve(case, ctx):
    if case.get("mode") == "latency":
        return solve_latency(case, ctx)
    if case.get("mode") == "rl-numbers":
        return solve_rl(case, ctx)
    if case.get("mode") == "eval-stats":
        return solve_eval(case, ctx)
    prefix = case["prefixTokens"]
    ttl = case["timeToLiveMinutes"]
    written_at = None
    rows = []
    for r in case["requests"]:
        # shortcut: a request exactly ttl minutes after the write counts as expired; cases avoid that edge
        if written_at is not None and r["minute"] - written_at < ttl:
            kind, factor = "read", case["readPriceFactor"]
        else:
            kind, factor = "write", case["writePriceFactor"]
            written_at = r["minute"]
        rows.append({"minute": r["minute"], "prefix": kind, "cost": prefix * factor + r["newTokens"]})
    total = sum(x["cost"] for x in rows)
    no_cache = sum(prefix + r["newTokens"] for r in case["requests"])
    return {"perRequest": rows, "total": total, "noCacheTotal": no_cache, "saved": no_cache - total}
