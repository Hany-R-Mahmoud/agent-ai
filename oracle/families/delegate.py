"""delegate: K47 (isolate work with a clear deliverable and much intermediate material; brief and reply fields)."""

BRIEF = ["goal", "scope", "constraints", "returnFormat", "ambiguityHandling"]
REPLY = ["conclusions", "evidenceLocations", "unresolvedQuestions"]


def solve(case, ctx):
    if "briefHas" in case:
        return {"missing": [f for f in BRIEF if f not in case["briefHas"]]}
    if "replyHas" in case:
        return {"missing": [f for f in REPLY if f not in case["replyHas"]]}
    both = case["clearDeliverable"] and case["muchIntermediateMaterial"]  # both conditions are needed
    return {"decision": "sub_agent" if both else "main_agent"}
