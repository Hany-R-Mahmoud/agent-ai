"""Chapter 4 decision functions for the existing sort-bins family."""


def tool_class(facts):  # C4-K02, lines 21-31
    if facts.get("wakes_on_event"):
        return "event"
    if facts.get("replies_to_user"):
        return "communication"
    if facts.get("delegates"):
        return "collaboration"
    if facts.get("changes_state") or facts.get("runs_computation"):
        return "execution"  # a general executor is an execution tool even when it only reads
    if facts.get("reads_info"):
        return "perception"


def tool_form(facts):  # C4-K05, lines 56-61 and 71-76
    if any(facts.get(f) for f in ("needs_audit", "hides_platform_diffs", "very_frequent", "complex_params")):
        return "dedicated"
    if facts.get("workflow_changes_often"):
        return "skill"
    if facts.get("open_ended_computation"):
        return "executor"


def description_part(facts):  # C4-K06, lines 88-96
    if facts.get("vague"):
        return "weak"
    if facts.get("states_result"):
        return "result"
    if facts.get("has_format_example"):
        return "format"
    if facts.get("states_scope"):
        return "scope"
    if facts.get("states_when"):
        return "purpose"


RULES = {
    ("C4-K02",): tool_class,
    ("C4-K05",): tool_form,
    ("C4-K06",): description_part,
}
