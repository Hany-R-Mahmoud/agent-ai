"""messages: K4 (match by id), K5 (every call answered, no stray result), K6 (bad JSON args), K7 (id swap)."""
import json


def _valid_json(s):
    try:
        json.loads(s)
        return True
    except (TypeError, ValueError):
        return False


def solve(case, ctx):
    msgs = case["messages"]
    defects = []
    open_calls = {}  # id -> call, calls of the latest assistant message not yet answered

    def close(at):
        # K5: a non-tool message arrives while calls are unanswered; the result belonged here
        for _ in open_calls:
            defects.append({"index": at, "defect": "missing_result"})
        open_calls.clear()

    for i, m in enumerate(msgs):
        role = m["role"]
        if role == "tool":
            call = open_calls.pop(m["tool_call_id"], None)
            if call is None:
                defects.append({"index": i, "defect": "unknown_call_id"})
            elif m.get("result_of") != "error":
                if m.get("result_of") != call["name"]:
                    defects.append({"index": i, "defect": "id_swap"})  # K7
                elif not _valid_json(call["arguments"]):
                    defects.append({"index": i, "defect": "bad_arguments_not_reported"})  # K6
            continue
        close(i)
        if role == "system" and i != 0:
            defects.append({"index": i, "defect": "system_not_first"})
        if role == "assistant":
            open_calls.update({c["id"]: c for c in m.get("tool_calls", [])})
    close(len(msgs))
    defects.sort(key=lambda d: d["index"])  # stable: keeps detection order inside one index
    return {"ready": not defects, "defects": defects}
