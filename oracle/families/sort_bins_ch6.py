"""Chapter 6 decision functions for the existing sort-bins family."""


def event_strategy(facts):  # C6-K16, lines 233-244
    if facts.get("stop_command"):
        return "cancel"
    if facts.get("independent") and facts.get("needs_timely_reply"):
        return "parallel"
    if facts.get("routine_addition") or facts.get("progress_update"):
        return "queue"


def grounding_route(facts):  # C6-K40, C6-K38, C6-K39, lines 617-662
    if facts.get("structure_complete"):
        return "index"
    if facts.get("grounding_trained"):
        return "coords"
    if facts.get("general_vision"):
        return "som"


def control_layer(facts):  # C6-K46, lines 756-768
    if facts.get("safety_limit") or facts.get("tracking"):
        return "low"
    if facts.get("skill_motion"):
        return "skill"
    if facts.get("orders_tasks"):
        return "planning"


RULES = {
    ("C6-K16",): event_strategy,
    ("C6-K40", "C6-K38", "C6-K39"): grounding_route,
    ("C6-K46",): control_layer,
}
