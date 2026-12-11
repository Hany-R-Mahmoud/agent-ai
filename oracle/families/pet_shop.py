"""pet-shop: K39 (route by question kind) and K40 (summary kept current from events)."""
import re


def _cages(case, ctx):
    rows = case["cages"] if "cages" in case else ctx["load"](case["cagesFile"])["cages"]
    return {r["cage"]: r["cat"] for r in rows}


def _totals(cages):
    t = {"black": 0, "white": 0}
    for cat in cages.values():
        t[cat] = t.get(cat, 0) + 1
    return t


def _raw(question, cages):
    # K39: a question on a new dimension goes back to the raw records; two question shapes are known.
    q = question.lower()
    color = re.search(r"\b(white|black)\b", q)
    m = re.search(r"\bcages (\d+)\s*-\s*(\d+)", q)
    if m:
        pick = lambda n: int(m.group(1)) <= n <= int(m.group(2))
    elif "odd-numbered" in q:
        pick = lambda n: n % 2 == 1
    elif "even-numbered" in q:
        pick = lambda n: n % 2 == 0
    else:
        raise ValueError("unknown question: " + question)
    return sum(1 for n, cat in cages.items() if pick(n) and (not color or cat == color.group(1)))


def solve(case, ctx):
    cages = _cages(case, ctx)
    if "events" in case:
        for e in case["events"]:  # K40: each add, remove or change updates the summary once
            if e["op"] == "remove":
                cages.pop(e["cage"], None)
            else:
                cages[e["cage"]] = e["cat"]
        return {"totals": _totals(cages), "summaryUpdates": len(case["events"])}
    q = case["query"]
    if q["type"] == "single":
        return {"route": "record_index", "answer": cages[q["cage"]]}
    if q["type"] == "count":
        return {"route": "summary", "answer": _totals(cages)}
    return {"route": "raw_records", "answer": _raw(q["question"], cages)}
