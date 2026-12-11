"""layout: K20. Order by stability (scopeOrder, stable inside one scope); fields before shared content multiply the prefixes."""
import math


def solve(case, ctx):
    if "items" in case:
        rank = {s: i for i, s in enumerate(case["scopeOrder"])}
        items = sorted(case["items"], key=lambda it: rank[it["scope"]])  # sorted() is stable
        return {"order": [it["name"] for it in items]}
    opts = case["optionsPerField"]
    return {"prefixVariants": math.prod(opts[f] for f in case["fieldsBeforeSharedContent"])}
