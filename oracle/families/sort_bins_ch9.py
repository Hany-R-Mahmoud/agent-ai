"""Chapter 9 decision functions for sort-bins, merged into RULES by sort_bins.py."""


def update_place(facts):  # C9-K05, lines 65-80
    for name, bin_id in (("stale_fact", "knowledge"), ("needs_context_judgment", "prompt"),
                         ("needs_hard_check", "program"), ("needs_learned_perception", "params")):
        if facts.get(name):
            return bin_id


def skill_or_harness(facts):  # C9-K13, lines 164-172
    for name, bin_id in (("harness_blocks", "harness"), ("skill_guides", "skill"), ("user_input_judgment", "model")):
        if facts.get(name):
            return bin_id


def maintenance_task(facts):  # C9-K33, lines 403-408
    for name, bin_id in (("duplicate_entries", "merge"), ("domain_local_rule", "move"), ("unused_tool", "revalidate"),
                         ("overturned_knowledge", "retire"), ("accumulated_drift", "retrain")):
        if facts.get(name):
            return bin_id


RULES = {
    ("C9-K05",): update_place,
    ("C9-K13",): skill_or_harness,
    ("C9-K33",): maintenance_task,
}
