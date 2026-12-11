"""skills: K31/K32 (routing by description conditions) and K33 (four questions a Skill answers)."""

DRAFT_PARTS = ["name", "description", "appliesTo", "order", "confirmWhen", "doneWhen"]
# Layer 3 reference per (skill, task) in the book's PPTX example (L792, L810); none for the other catalog skills.
REFERENCE = {("pptx", "create_deck"): "html2pptx.md", ("pptx", "edit_deck"): "XML reference"}


def solve(case, ctx):
    if "present" in case:
        return {"missing": [p for p in DRAFT_PARTS if p not in case["present"]]}
    intent = case["taskIntent"]
    pick = next((s for s in case["catalog"] if intent in s["use"] and intent not in s["skip"]), None)
    if pick is None:
        return {"skill": None, "bodyArrives": "none", "nextReference": None}
    arrives = "client_expands_body_directly" if case["userTypedSlashCommand"] else "model_loads_body_via_skill_or_read_tool"
    return {"skill": pick["name"], "bodyArrives": arrives, "nextReference": REFERENCE.get((pick["name"], intent))}
