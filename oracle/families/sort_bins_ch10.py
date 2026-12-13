"""Chapter 10 decision functions for the existing sort-bins family."""


def handoff_channel(facts):  # C10-K02, lines 27-31
    if facts.get("many_async_subscribers"):
        return "bus"
    if facts.get("large_or_kept_artifact"):
        return "file"
    if facts.get("small_task_wait_for_result"):
        return "params"


def file_area(facts):  # C10-K10, lines 152-158 and 168-173
    for name, bin_id in (("private_draft", "scratch"), ("handoff_between_members", "shared"),
                         ("lives_in_user_cloud", "mounted"), ("pinned_read_only_package", "system")):
        if facts.get(name):
            return bin_id


def failure_mode(facts):  # C10-K40, lines 556-608
    for name, bin_id in (("overwrote_or_broke_shared_artifact", "file"), ("meaning_changed_in_retelling", "cascade"),
                         ("same_wrong_choice_repeated", "same"), ("conflicting_goals_or_blame", "goals"),
                         ("no_stop_condition", "loop"), ("understanding_lags_output", "debt")):
        if facts.get(name):
            return bin_id


RULES = {
    ("C10-K02",): handoff_channel,
    ("C10-K10",): file_area,
    ("C10-K40",): failure_mode,
}
