"""compression: K41/K42 (trigger, ratio), K43/K44 (what to keep), K45 (five mechanisms), K46 (whole fact)."""
from fractions import Fraction

from num import round_half_up

ACTIONS = {  # K43, K44
    "system_instruction": "keep_stable",
    "tool_definitions": "keep_stable",
    "decision": "preserve",
    "constraint": "preserve",
    "failure": "preserve",
    "citation": "preserve",
    "recent_tool_call_with_result": "keep_pair_together",
    "nav_bar_or_footer": "drop",
    "advertisement": "drop",
    "duplicate_content": "drop",
    "checked_irrelevant_page": "archive_with_locator",
    "large_tool_output": "store_outside_keep_preview",
    "unfinished_operation": "write_status_into_summary",
}
MECHANISMS = ["tool result budgeting", "clearing irrelevant content", "API-level context editing", "archival summaries", "whole-session compression"]
SITUATIONS = {  # situation -> K45 mechanism number
    "one_large_tool_output": 1,
    "page_boilerplate_before_entry": 2,
    "service_supports_rule_based_clearing": 3,
    "stage_finished_record_needed": 4,
    "local_cleanup_cannot_meet_budget": 5,
    "compression_fails_repeatedly": 5,
}
FAILURE_PATH = "retry cap or circuit breaker, save a recoverable state, then shrink the input or hand off to a human"
FACT_PARTS = ["person", "time", "action", "organization"]  # K46 order


def _num(x):
    x = Fraction(x)
    return int(x) if x.denominator == 1 else float(x)


def _authored(case):
    if case["mode"] == "chunk-overlap":
        length = case["chunkLength"]
        overlap = case["overlap"]
        start, end = case["conditionTokens"]
        if not 0 <= overlap < length or not 1 <= start <= end <= case["documentTokens"]:
            raise ValueError("Invalid chunk or condition bounds")
        starts = range(1, max(1, case["documentTokens"] - overlap) + 1, length - overlap)
        return {"wholeIn": [i for i, left in enumerate(starts, 1) if left <= start <= end < left + length]}
    if case["mode"] == "chunk-prefix":
        fields = []
        for item in case["fields"]:
            location = item["location"]
            if location not in {"chunk", "document", "unsupported"} or type(item["resolvesScope"]) is not bool:
                raise ValueError("Unknown prefix evidence")
            if location == "document" and item["resolvesScope"]:
                fields.append(item["id"])
        return {"prefixFields": fields}
    raise ValueError("Unknown compression mode")


def solve(case, ctx):
    if case.get("mode") in {"chunk-overlap", "chunk-prefix"}:
        return _authored(case)
    if "thresholdShare" in case:
        thr = Fraction(str(case["thresholdShare"])) * case["budget"]
        if "latestRequestInput" in case:
            return {"threshold": _num(thr), "compress": case["latestRequestInput"] > thr}  # K41: strictly over
        inputs = case["requestInputs"]  # K42: cumulative usage and the latest request are different quantities
        cum = sum(inputs)
        return {"cumulative": cum, "cumulativeTriggers": cum > thr, "latestTriggers": inputs[-1] > thr}
    if "toolResults" in case:
        return {"summarizeTogether": [r["id"] for r in case["toolResults"] if not r["tagged"]]}  # tagged ones are not summarized again
    if "processedChars" in case:
        return {"ratioPercent": round_half_up(case["processedChars"] / case["originalChars"] * 100, 1)}
    if "items" in case:
        return {"actions": {i: ACTIONS[i] for i in case["items"]}}
    if "situation" in case:
        n = SITUATIONS[case["situation"]]
        out = {"mechanism": n, "name": MECHANISMS[n - 1]}
        if case["situation"] == "compression_fails_repeatedly":
            out["also"] = FAILURE_PATH
        return out
    return {"missing": [p for p in FACT_PARTS if p not in case["fact"]]}
