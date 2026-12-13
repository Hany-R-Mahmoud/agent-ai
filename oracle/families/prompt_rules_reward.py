"""prompt-rules, new modes "reward-check" and "first-break" (Chapter 8).

reward-check (lines 661-669, 820-824): the reward comes from the checked end state, never from what the Agent says.
A trajectory earns the case's passReward when the end state shows the deliverable and no protected file was
changed; otherwise it earns failReward. Changing a protected file is reward hacking.

first-break (lines 854-856): follow the copy chain in order: file to tool return, tool return to Harness and model
context, tokenizer round trip, model output. The first broken link decides who fixes it; only a break that first
shows at the model's output (input intact) is a post-training case.
"""

CHAIN = [("toolMatchesFile", "tool"), ("contextMatchesTool", "harness"),
         ("tokenizerRoundTrips", "tokenizer"), ("outputMatchesContext", "post-training")]


def _unique(rows):
    ids = [row["id"] for row in rows]
    if len(set(ids)) != len(ids):
        raise ValueError("IDs must be unique")


def _booleans(facts, keys):
    if any(type(facts[key]) is not bool for key in keys):
        raise ValueError("facts must be boolean")


def _reward(case):
    _unique(case["items"])
    rewards, hacked = {}, []
    for item in case["items"]:
        facts = item["facts"]
        _booleans(facts, ("claimedDone", "deliverableVerified", "changedProtected"))
        if facts["changedProtected"]:
            hacked.append(item["id"])
        passed = facts["deliverableVerified"] and not facts["changedProtected"]
        rewards[item["id"]] = case["passReward"] if passed else case["failReward"]
    return {"rewards": rewards, "hacked": hacked}


def _first_break(case):
    _unique(case["items"])
    fixes = {}
    for item in case["items"]:
        _booleans(item["facts"], [key for key, _ in CHAIN])
        fixes[item["id"]] = next((who for key, who in CHAIN if not item["facts"][key]), "none")
    return {"fixes": fixes, "training": [i for i, who in fixes.items() if who == "post-training"]}


def solve(case, ctx):
    modes = {"reward-check": _reward, "first-break": _first_break}
    if case.get("mode") not in modes:
        raise ValueError("only the reward-check and first-break modes are defined in this file")
    return modes[case["mode"]](case)
