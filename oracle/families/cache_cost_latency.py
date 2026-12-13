"""cache-cost, new mode "latency": add up the waits of serial voice stages.

Three kinds (Chapter 6):
- serial (lines 420, 432-434): stages run one after another, so their times add. The backend wait counts the
  stages marked where="backend"; the user also waits for the stages marked where="edge" (endpoint decision,
  network, playback buffer).
- queue (line 424): mean total time = service / (1 - utilization). The rest is queue time.
- handoff (lines 494-498): direct call 2*Lf + T, delegation 2*Lf + 2*Lb + T, memory put in context Lf + T,
  memory looked up before the user spoke Lf.
All times are whole milliseconds. The solver raises when a result would not be a whole number.
"""
from fractions import Fraction


def _unique(rows):
    ids = [row["id"] for row in rows]
    if len(set(ids)) != len(ids):
        raise ValueError("IDs must be unique")


def _serial(case):
    stages = case["stages"]
    _unique(stages)
    if any(s["where"] not in ("backend", "edge") or type(s["ms"]) is not int for s in stages):
        raise ValueError("Each stage needs whole milliseconds and where backend or edge")
    longest = max(stages, key=lambda s: s["ms"])
    return {"backendMs": sum(s["ms"] for s in stages if s["where"] == "backend"),
            "heardMs": sum(s["ms"] for s in stages), "longest": longest["id"]}


def _queue(case):
    items = case["items"]
    _unique(items)
    total, queue = {}, {}
    for item in items:
        service, pct = item["facts"]["serviceMs"], item["facts"]["utilizationPct"]
        if type(service) is not int or type(pct) is not int or not 0 <= pct < 100:
            raise ValueError("Service must be whole milliseconds and utilization from 0 to 99 percent")
        wait = Fraction(service * 100, 100 - pct)
        if wait.denominator != 1:
            raise ValueError("Result is not a whole number of milliseconds")
        total[item["id"]] = int(wait)
        queue[item["id"]] = int(wait) - service
    return {"totalMs": total, "queueMs": queue}


def _handoff(case):
    items = case["items"]
    _unique(items)
    lf, lb = case["lfMs"], case["lbMs"]
    waits = {}
    for item in items:
        route, tool = item["facts"]["route"], item["facts"].get("toolMs", 0)
        if route == "direct":
            waits[item["id"]] = 2 * lf + tool
        elif route == "delegated":
            waits[item["id"]] = 2 * lf + 2 * lb + tool
        elif route == "context":
            waits[item["id"]] = lf + tool
        elif route == "prefetched":
            waits[item["id"]] = lf
        else:
            raise ValueError("unknown route " + str(route))
    return {"waitMs": waits, "slowest": max(waits, key=waits.get)}


def solve(case, ctx):
    if case.get("mode") != "latency":
        raise ValueError("only the latency mode is defined in this file")
    return {"serial": _serial, "queue": _queue, "handoff": _handoff}[case["kind"]](case)
