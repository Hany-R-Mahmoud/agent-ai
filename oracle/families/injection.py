"""injection: K29 (outside content is material, tagged by source) and K30 (execution layer intercepts)."""


def solve(case, ctx):
    src = case["contentSource"]
    wrap = "none (user's own words)" if src == "user" else '<external_content source="%s">' % src
    call = case["proposedCall"]
    if case["callRequestedBy"] != "user_task" or call not in case["permissions"]:
        verdict = "intercept"  # K30: not asked by the user, or no permission, even if the model proposes it
    elif call in case["highRiskCalls"]:
        verdict = "confirm"
    else:
        verdict = "allow"
    return {"wrap": wrap, "verdict": verdict}
