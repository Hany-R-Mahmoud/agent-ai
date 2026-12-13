"""Chapter 5 decision functions for the existing sort-bins family."""


def failure_handling(facts):  # C5-K10, lines 169-180
    if facts.get("no_progress") or facts.get("recursive_recovery"):
        return "escalate"  # repeated work without progress: stop or hand over (line 178)
    if facts.get("permission_denied"):
        return "authorize"
    if facts.get("tool_missing"):
        return "other"
    if facts.get("invalid_args"):
        return "fix"
    if facts.get("transient"):
        return "retry"


def edit_outcome(facts):  # C5-K23, C5-K21, C5-K22, lines 315-331 and 321-323
    if facts.get("line_edit"):
        return "conflict" if facts.get("stale_version") else "applied"
    if facts.get("no_match"):
        return "none"
    if facts.get("many_matches"):
        return "applied" if facts.get("replace_all") else "many"
    if facts.get("unique_match"):
        return "applied"


def generation_route(facts):  # C5-K35, lines 595-605
    if facts.get("hard_dimensions") and facts.get("natural_form"):
        return "both"
    if facts.get("hard_dimensions") or facts.get("repeated_precise_edits"):
        return "code"
    if facts.get("natural_form"):
        return "model"


RULES = {
    ("C5-K10",): failure_handling,
    ("C5-K23", "C5-K21", "C5-K22"): edit_outcome,
    ("C5-K35",): generation_route,
}
