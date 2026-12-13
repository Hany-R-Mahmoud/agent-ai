"""Chapter 8 decision functions for sort-bins, merged into RULES by sort_bins.py."""


def loss_mask(facts):  # C8-K05, lines 52-54: only what the model must write at deployment is scored
    if facts.get("generated_at_deployment"):
        return "loss"
    if facts.get("supplied_at_deployment"):
        return "context"


def stage_symptom(facts):  # C8-K19, lines 400-405 (Table 8-4 and the four steps)
    if facts.get("baseline_meets_need") or facts.get("dynamic_facts"):
        return "keep"
    if facts.get("weak_domain"):
        return "mid"
    if facts.get("unstable_format") or facts.get("offline_demos_only"):
        return "sft"
    if facts.get("occasional_success"):
        return "rl"


def signal_source(facts):  # C8-K36, lines 728-734
    if facts.get("student_states") and facts.get("teacher_token_probs"):
        return "opd"
    if facts.get("student_states") and facts.get("reward_signal"):
        return "rl"
    if facts.get("demo_states"):
        return "sft"


RULES = {
    ("C8-K05",): loss_mask,
    ("C8-K19",): stage_symptom,
    ("C8-K36",): signal_source,
}
