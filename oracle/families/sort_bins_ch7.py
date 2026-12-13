"""Chapter 7 decision functions for sort-bins, merged into RULES by sort_bins.py."""


def task_part(facts):  # C7-K03, lines 29-46
    if facts.get("describes_complaint"):
        return "ticket"
    if facts.get("sets_user_knowledge") or facts.get("sets_user_behavior"):
        return "scenario"
    if facts.get("sets_starting_fault"):
        return "state"
    if facts.get("sets_pass_check"):
        return "criteria"


def error_category(facts):  # C7-K25, lines 388-398
    for name, bin_id in (("distorted_check", "verification"), ("misstated_status", "report"),
                         ("stopped_with_goals_left", "early"), ("bad_tool_arguments", "tool"),
                         ("missed_dependency", "incomplete"), ("skipped_required_step", "process"),
                         ("output_truncated", "anomaly")):
        if facts.get(name):
            return bin_id


def eval_tool(facts):  # C7-K55, C7-K51..K54, lines 761-813
    for name, bin_id in (("needs_component_contribution", "ablation"), ("needs_product_effect", "ab"),
                         ("needs_fixed_condition", "flag"), ("needs_prompt_text_history", "snapshot"),
                         ("needs_evidence_fields", "collect")):
        if facts.get(name):
            return bin_id


RULES = {
    ("C7-K03",): task_part,
    ("C7-K25",): error_category,
    ("C7-K55", "C7-K51", "C7-K52", "C7-K53", "C7-K54"): eval_tool,
}
