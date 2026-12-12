"""prompt-rules: K24 (rule scope) and K25 (procedure with exits)."""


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


def solve(case, ctx):
    if case.get("mode") == "knowledge-review":
        return _authored(case)
    return _sop(case) if "file" in case else _scope(case)
