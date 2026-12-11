"""prefix-cache: K12 (reuse everything before the first changed token), K16 (KV work 1+2+..+N vs N).

K13, K14, K15, K28 name causes (time stamp, tool order, early edit, window, tool placement); all of
them act through the same rule: the first changed block ends the shared prefix.
"""


def solve(case, ctx):
    if "positions" in case:
        n = case["positions"]
        return {"withoutCache": n * (n + 1) // 2, "withCache": n}
    prev, nxt = case["previous"], case["next"]
    first = 0
    for a, b in zip(prev, nxt):
        if (a["id"], a["version"], a["tokens"]) != (b["id"], b["version"], b["tokens"]):
            break
        first += a["tokens"]
    else:
        # one list ended: everything before the shorter end matches
        first = sum(b["tokens"] for b in nxt[: min(len(prev), len(nxt))])
    total = sum(b["tokens"] for b in nxt)
    reused = first - first % case.get("blockSize", 1)
    return {"firstChangeAtToken": first, "reusedTokens": reused,
            "recomputedTokens": total - reused, "newRequestTokens": total}
