"""reasoning: K21 (template roles), K22 (pass-back per protocol), K23 (prefix-bound thinking blocks, trims)."""
import re


def _passback(c):
    p = c["protocol"]
    if p == "deepseek-thinking":
        if not c["requestHasTools"]:
            return "ignored_by_service"  # K22: without tools the service ignores reasoning
        # with tools it needs the complete history, replies without tool calls included
        return "ok" if c["reasoningPassedBack"] == "full" else "error_400"
    if p == "glm-preserved-thinking":
        # shortcut: only clear_thinking false is described; true is treated as no constraint
        if c["clearThinking"] is False and c["reasoningPassedBack"] != "full_in_order":
            return "breaks_protocol"
        return "ok"
    if p == "claude-thinking":
        return "ok" if c["blocksStoredWithSignature"] else "breaks_protocol"
    if p == "qwen3-template":  # K21
        return "read_as_tool_feedback" if c["toolResultSentAs"] == "tool" else "may_be_read_as_new_query"
    raise ValueError("unknown protocol " + p)


def _binding(c):
    n = int(re.search(r"m1\.\.m(\d+)", c["layout"]).group(1))
    blocks = ["T%d" % i for i in range(1, n + 1)]
    ch = c["change"]
    if ch in ("system", "tools"):
        bad = blocks  # the whole check scope of every block changed
    elif ch == "append":
        bad = []
    else:  # "m<k>": block Tk follows message mk, so Tk and every later block are invalid
        k = int(ch[1:])
        bad = [b for i, b in enumerate(blocks, 1) if i >= k]
    if not bad:
        return {"invalidated": [], "result": "ok"}
    return {"invalidated": bad,
            "result": "error_400" if c["prefixMismatchBehavior"] == "error" else "discard_invalidated_and_continue"}


def _trim(c):
    n = int(re.search(r"T1\.\.T(\d+)", c["ask"]).group(1))
    gone = {int(t[1:]) for t in c["removed"]}
    kept = [i for i in range(1, n + 1) if i not in gone]
    if not kept or kept[-1] - kept[0] + 1 == len(kept):
        return {"allowed": True, "why": "kept blocks stay one unbroken run"}
    return {"allowed": False, "why": "a gap in the middle affects later blocks"}


def solve(case, ctx):
    if "protocol" in case:
        return {"outcome": _passback(case)}
    if "change" in case:
        return _binding(case)
    return _trim(case)
