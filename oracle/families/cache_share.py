"""cache-share: K17. Cache% = cached / input tokens; Hit% counts only requests that have a hit or miss verdict."""
from num import round_half_up


def solve(case, ctx):
    out = {"cachePercent": round_half_up(case["cachedTokens"] / case["inputTokens"] * 100, 1)}
    if "requests" in case:
        hits, misses = case["requestsWithHit"], case["requestsWithMiss"]
        if hits + misses:  # shortcut: with no verdicts at all Hit% is undefined and left out
            out["hitPercent"] = round_half_up(hits / (hits + misses) * 100, 1)
        out["requestsWithoutVerdict"] = case["requests"] - hits - misses
    return out
