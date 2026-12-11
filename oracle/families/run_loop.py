"""run-loop: K8, at most maxRounds model calls; a reply without tool calls ends the loop."""


def solve(case, ctx):
    roles = ["system", "user"]
    calls = tools = 0
    outcome = "round_limit"
    for reply in case["modelReplies"][: case["maxRounds"]]:
        calls += 1
        roles.append("assistant")
        if not isinstance(reply, dict):  # "final": no tool calls
            outcome = "answered"
            break
        roles += ["tool"] * len(reply["tool_calls"])
        tools += len(reply["tool_calls"])
    return {"modelCalls": calls, "toolMessages": tools, "totalMessages": len(roles),
            "roles": roles, "outcome": outcome}
