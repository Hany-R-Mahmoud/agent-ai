"""cache-cost, new mode "eval-stats": exact evaluation arithmetic from hidden records (Chapter 7).

Seven kinds. Every result is a whole number; the solver raises when it would not be, and on duplicate IDs.
- sample  (lines 105-107): runs string of P and F, k. Pass@k = 1 - C(n-s,k)/C(n,k); Pass^k = C(s,k)/C(n,k). Whole percent.
- rubric  (299, 313, 329): scores [factual, complete, association, proactive], veto. Passes when the first three are >= 3
          and there is no veto. Reward = mean of (s-1)/3 over the four, 0 on a veto, whole percent, half up.
- swap    (291, 519): judge pick in order one (A left) and order two (B left). Mapped back to models; equal picks keep the
          winner, anything else is a conflict.
- elo     (501-513): expected score 1/(1+10^((rb-ra)/400)) in whole percent; new rating of A = ra + k(score - E), rounded.
- unit-cost (589): cost per attempt and per success in whole cents; all items must share one success definition.
- paired  (659, 683): per task both-pass, only A, only B or both fail; whole percent rates and net change.
- gate    (739, 743): token and time ratios in whole percent; ship only if success held and both ratios are within limits.
"""
from fractions import Fraction
from math import comb


def _unique(rows):
    ids = [row["id"] for row in rows]
    if len(set(ids)) != len(ids):
        raise ValueError("IDs must be unique")


def _whole(value, what):
    value = Fraction(value)
    if value.denominator != 1:
        raise ValueError(f"{what} is not a whole number")
    return int(value)


def _half_up(value):
    value = Fraction(value)
    return int((value * 2 + 1) // 2)


def _sample(case):
    _unique(case["items"])
    k = case["k"]
    at, hat = {}, {}
    for item in case["items"]:
        runs = item["facts"]["runs"]
        if set(runs) - {"P", "F"} or len(runs) < k:
            raise ValueError("Runs are P or F and at least k long")
        n, s = len(runs), runs.count("P")
        at[item["id"]] = _whole(100 * (1 - Fraction(comb(n - s, k), comb(n, k))), "Pass@k")
        hat[item["id"]] = _whole(100 * Fraction(comb(s, k), comb(n, k)), "Pass^k")
    return {"passAtK": at, "passHatK": hat}


def _rubric(case):
    _unique(case["items"])
    passed, reward = {}, {}
    for item in case["items"]:
        scores, veto = item["facts"]["scores"], item["facts"]["veto"]
        if len(scores) != 4 or any(type(s) is not int or not 1 <= s <= 4 for s in scores) or type(veto) is not bool:
            raise ValueError("Four scores from 1 to 4 and a boolean veto")
        passed[item["id"]] = (not veto) and all(s >= 3 for s in scores[:3])
        reward[item["id"]] = 0 if veto else _half_up(100 * Fraction(sum(s - 1 for s in scores), 12))
    return {"passed": passed, "rewardPct": reward}


def _swap(case):
    _unique(case["items"])
    first = {"left": "A", "right": "B", "tie": "tie"}  # order one shows A on the left
    second = {"left": "B", "right": "A", "tie": "tie"}  # order two shows B on the left
    results = {}
    for item in case["items"]:
        one, two = first[item["facts"]["order1"]], second[item["facts"]["order2"]]
        results[item["id"]] = one if one == two else "conflict"
    return {"results": results, "conflicts": sum(v == "conflict" for v in results.values())}


def _elo(case):
    _unique(case["items"])
    expected, rating = {}, {}
    for item in case["items"]:
        f = item["facts"]
        e = 1 / (1 + 10 ** ((f["rb"] - f["ra"]) / 400))
        score = {"A": 1, "draw": 0.5, "B": 0}[f["winner"]]
        for value in (100 * e, f["ra"] + f["k"] * (score - e)):
            if abs(value - int(value) - 0.5) < 0.02:
                raise ValueError("Result sits too close to a rounding edge")
        expected[item["id"]] = round(100 * e)
        rating[item["id"]] = round(f["ra"] + f["k"] * (score - e))
    return {"expectedPct": expected, "newRatingA": rating}


def _unit_cost(case):
    _unique(case["items"])
    if len({item["facts"]["definition"] for item in case["items"]}) != 1:
        raise ValueError("Success definitions differ, so unit costs cannot be compared")
    per_attempt, per_success = {}, {}
    for item in case["items"]:
        f = item["facts"]
        per_attempt[item["id"]] = _whole(Fraction(100 * f["costYuan"], f["tasks"]), "cost per attempt")
        per_success[item["id"]] = _whole(Fraction(100 * f["costYuan"], f["successes"]), "cost per success")
    return {"perAttemptCents": per_attempt, "perSuccessCents": per_success,
            "cheapest": min(per_success, key=per_success.get)}


def _paired(case):
    tasks = case["tasks"]
    _unique(tasks)
    n = len(tasks)
    gains = sorted(t["id"] for t in tasks if t["facts"]["b"] > t["facts"]["a"])
    losses = sorted(t["id"] for t in tasks if t["facts"]["b"] < t["facts"]["a"])
    a, b = sum(t["facts"]["a"] for t in tasks), sum(t["facts"]["b"] for t in tasks)
    return {"gains": gains, "losses": losses, "rateAPct": _whole(Fraction(100 * a, n), "rate A"),
            "rateBPct": _whole(Fraction(100 * b, n), "rate B"), "netPct": _whole(Fraction(100 * (b - a), n), "net change")}


def _gate(case):
    _unique(case["items"])
    token, time, ship = {}, {}, {}
    for item in case["items"]:
        f = item["facts"]
        token[item["id"]] = _whole(Fraction(100 * f["treatTokens"], f["controlTokens"]), "token ratio")
        time[item["id"]] = _whole(Fraction(100 * f["treatSec"], f["controlSec"]), "time ratio")
        ship[item["id"]] = (f["treatPassPct"] >= f["controlPassPct"] and token[item["id"]] <= case["tokenLimitPct"]
                            and time[item["id"]] <= case["timeLimitPct"])
    return {"tokenPct": token, "timePct": time, "ship": ship}


KINDS = {"sample": _sample, "rubric": _rubric, "swap": _swap, "elo": _elo, "unit-cost": _unit_cost,
         "paired": _paired, "gate": _gate}


def solve(case, ctx):
    if case.get("mode") != "eval-stats":
        raise ValueError("only the eval-stats mode is defined in this file")
    return KINDS[case["kind"]](case)
