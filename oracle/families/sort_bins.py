"""Apply the cited Chapter 1 rule to each card's facts."""


def agent_parts(facts):
    if facts.get("chooses_next_call") and facts.get("uses_current_input"):
        return "model"
    if facts.get("can_be_invoked") and facts.get("exposes_operation"):
        return "tools"
    if facts.get("included_in_request") and facts.get("available_to_decider"):
        return "context"
    if facts.get("holds_live_state") and facts.get("outside_request"):
        return "environment"


def spaces(facts):
    if facts.get("received_by_system") and facts.get("read_allowed"):
        return "observation"
    if facts.get("issued_by_system") and facts.get("operation_allowed"):
        return "action"


def orchestration(facts):
    if facts.get("route_predefined") and not facts.get("can_choose_new_route"):
        return "workflow"
    if facts.get("uses_feedback") and facts.get("can_choose_new_route") and not facts.get("route_predefined"):
        return "agent"


def pending(facts):
    if facts.get("decision_pending") and facts.get("depends_on_decision"):
        return "wait"
    if facts.get("already_authorized") and facts.get("within_preset_rules") and not facts.get("depends_on_decision"):
        return "continue"


def harness(facts):
    if facts.get("failure_detected") and facts.get("changes_next_step"):
        return "correction"
    if facts.get("after_execution") and facts.get("compares_actual_state"):
        return "verification"
    if facts.get("before_execution") and facts.get("enforces_policy"):
        return "constraints"
    if facts.get("exposes_operation") and facts.get("adapts_arguments"):
        return "tools"
    if facts.get("before_request") and facts.get("includes_relevant_material"):
        return "context"


RULES = {
    ("C1-K02",): agent_parts,
    ("C1-K03",): spaces,
    ("C1-K12",): orchestration,
    ("C1-K18",): pending,
    ("C1-K14",): harness,
}


def solve(case, ctx):
    decide = RULES[tuple(case["rules"])]
    bins = {item["id"] for item in case["bins"]}
    if len(bins) != len(case["bins"]):
        raise ValueError("Bin IDs must be unique")
    assignments = {}
    for card in case["cards"]:
        card_id = card["id"]
        if card_id in assignments:
            raise ValueError("Card IDs must be unique")
        bin_id = decide(card["facts"])
        if bin_id not in bins:
            raise ValueError(f"{case['id']} {card_id}: facts do not place card in a declared bin")
        assignments[card_id] = bin_id
    return {"assignments": assignments}
