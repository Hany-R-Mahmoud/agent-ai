"""cache-cost, mode "rl-numbers": small exact calculations from the post-training chapter.

Four kinds (Chapter 8). Every number is computed exactly and rounded once at the end.
- passk (lines 70-78): chance of at least one success in k tries is 1 - (1 - p)^k, in percent to 2 decimals;
  the first success takes about 100 / p tries (p must divide 100).
- clip (lines 457-459): the PPO term is min(ratio * advantage, clip(ratio, 1 - eps, 1 + eps) * advantage).
  "noMoreGain" lists items whose clipped term is strictly smaller than the plain one.
- group (lines 503-507): the best attempt's advantage is (best reward - mean) / population standard deviation,
  to 2 decimals; a group with equal rewards has advantage 0 and gives no signal.
- path (lines 697-706): per action token, the outcome share is (outcome - group mean) / tokens in the batch; the
  penalty is subtracted only in the violating turn, spread over that turn's tokens. 4 decimals, two turns.
The solver raises on another mode, duplicate IDs, or facts of the wrong type.
"""
from fractions import Fraction
import math


def _unique(rows):
    ids = [row["id"] for row in rows]
    if len(set(ids)) != len(ids):
        raise ValueError("IDs must be unique")


def _num(value):
    if type(value) is bool or not isinstance(value, (int, float)):
        raise ValueError("numbers expected")
    return Fraction(str(value))


def _passk(case):
    _unique(case["items"])
    chance, first = {}, {}
    for item in case["items"]:
        p, k = item["facts"]["pPct"], item["facts"]["k"]
        if type(p) is not int or type(k) is not int or not 0 < p <= 100 or k < 1:
            raise ValueError("p must be a whole percent from 1 to 100 and k a positive whole number")
        tries = Fraction(100, p)
        if tries.denominator != 1:
            raise ValueError("100 / p must be a whole number")
        chance[item["id"]] = round(float(100 * (1 - (1 - Fraction(p, 100)) ** k)), 2)
        first[item["id"]] = int(tries)
    return {"passAtK": chance, "firstSuccess": first}


def _clip(case):
    _unique(case["items"])
    eps = _num(case["epsilon"])
    term, blocked = {}, []
    for item in case["items"]:
        advantage, ratio = _num(item["facts"]["advantage"]), _num(item["facts"]["ratio"])
        plain = ratio * advantage
        clipped = min(max(ratio, 1 - eps), 1 + eps) * advantage
        term[item["id"]] = round(float(min(plain, clipped)), 2)
        if clipped < plain:
            blocked.append(item["id"])
    return {"term": term, "noMoreGain": blocked}


def _group(case):
    _unique(case["items"])
    best, quiet = {}, []
    for item in case["items"]:
        rewards = [_num(r) for r in item["facts"]["rewards"]]
        if len(rewards) < 2:
            raise ValueError("a group needs at least two attempts")
        mean = sum(rewards) / len(rewards)
        variance = sum((r - mean) ** 2 for r in rewards) / len(rewards)
        if variance == 0:
            best[item["id"]] = 0.0
            quiet.append(item["id"])
        else:
            best[item["id"]] = round(float(max(rewards) - mean) / math.sqrt(float(variance)), 2)
    return {"best": best, "noSignal": quiet}


def _path(case):
    _unique(case["items"])
    weights, opposite = {}, []
    for item in case["items"]:
        f = item["facts"]
        tokens, turn = f["batchTokens"], f["violationTurn"]
        if type(tokens) is not int or tokens < 1 or turn not in (1, 2, None):
            raise ValueError("batchTokens must be a positive whole number and violationTurn 1, 2 or none")
        share = (_num(f["outcome"]) - _num(f["mean"])) / tokens
        turns = [share, share]
        if turn is not None:
            turns[turn - 1] -= _num(f["penalty"]) / f["turnTokens"]
        elif _num(f["penalty"]) != 0:
            raise ValueError("a penalty needs a violating turn")
        weights[item["id"]] = [round(float(w), 4) for w in turns]
        if turns[0] * turns[1] < 0:
            opposite.append(item["id"])
    return {"weights": weights, "opposite": opposite}


def solve(case, ctx):
    if case.get("mode") != "rl-numbers":
        raise ValueError("only the rl-numbers mode is defined in this file")
    return {"passk": _passk, "clip": _clip, "group": _group, "path": _path}[case["kind"]](case)
