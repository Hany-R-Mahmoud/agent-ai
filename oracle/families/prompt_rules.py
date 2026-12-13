"""prompt-rules: K24 (rule scope), K25 (procedure with exits), knowledge-review and cancel-policy (Chapter 5 rule, lines 454-459 and 502-506)."""

from families.prompt_rules_reward import solve as solve_reward


def _scope(case):
    a = case["action"]
    rules = case["prompt"].get(a["scope"], [])  # K24: a rule applies only inside its own tag
    kind = a["kind"]
    side = bool(a.get("externalSideEffects"))
    out = []
    for r in rules:
        t = r["text"].lower()
        if "before reading" in t:
            ok = kind == "read"
        elif "before modifying" in t:
            ok = kind == "modify"
        elif "timeout" in t:
            ok = True  # every network request
        elif "retry transient" in t:
            ok = kind == "retry"
        elif "external side effects" in t:
            ok = kind == "retry" and side
        else:
            ok = False
        if ok:
            out.append(r["id"])
    return {"applies": out}


def _sop(case):
    f = case["file"]
    if not f["exists"]:
        return {"steps": ["check"], "actions": ["log_error_and_stop"], "endsAt": "check"}
    actions = []
    if f["isConfig"]:
        actions.append("backup")  # at preprocessing
    if f["sizeMB"] > 1:  # exactly 1 MB is not over 1 MB
        actions.append("stream")
    return {
        "steps": ["check", "classify", "preprocess", "execute", "verify"],
        "actions": actions,
        "endsAt": "verify",
    }


def _authored(case):
    review = case["review"]
    keys = ("independentCheck", "evidencePasses", "limitReached", "automatedChecksPass")
    if any(type(review[key]) is not bool for key in keys):
        raise ValueError("Review facts must be boolean")
    steps = ["propose", "review"]
    if not (review["independentCheck"] and review["evidencePasses"]):
        outcome = "human_review" if review["limitReached"] else "revise"
    else:
        steps.append("check")
        if review["automatedChecksPass"]:
            steps.extend(["merge", "rebuild", "publish"])
            outcome = "publish"
        else:
            outcome = "fix_checks"
    return {"steps": steps, "outcome": outcome}


def _cancel_decide(facts):
    # Order: used segment refuses; 24 hours (1440 minutes, inclusive) cancels; airline cancellation; business; economy only with insurance.
    if facts["anySegmentUsed"]:
        return "refuse"
    minutes = facts["minutesSinceBooking"]
    if type(minutes) is not int or minutes < 0:
        return "refuse"
    if minutes <= 1440 or facts["flightStatus"] == "cancelled_by_airline" or facts["cabin"] == "business":
        return "cancel"
    if facts["cabin"] in ("economy", "basic_economy"):
        return "cancel" if facts["insured"] else "refuse"
    return "refuse"


def _cancel_policy(case):
    # The customer's reason and the model's expected_* values never change the decision; a mismatch with the facts is only logged.
    decisions, logged = {}, []
    for request in case["requests"]:
        request_id, facts, expected = request["id"], request["facts"], request["expected"]
        if request_id in decisions:
            raise ValueError("Request IDs must be unique")
        decisions[request_id] = _cancel_decide(facts)
        if expected["cabin"] != facts["cabin"] or expected["insured"] != facts["insured"]:
            logged.append(request_id)
    return {"decisions": decisions, "logged": logged}


def solve(case, ctx):
    if case.get("mode") in ("reward-check", "first-break"):
        return solve_reward(case, ctx)
    if case.get("mode") == "cancel-policy":
        return _cancel_policy(case)
    if case.get("mode") == "knowledge-review":
        return _authored(case)
    return _sop(case) if "file" in case else _scope(case)
