"""run-loop: K8, at most maxRounds model calls; a reply without tool calls ends the loop."""


from families.run_loop_act_verify import solve as solve_act_verify


def solve(case, ctx):
    if case.get("mode") == "act-verify":
        return solve_act_verify(case, ctx)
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
