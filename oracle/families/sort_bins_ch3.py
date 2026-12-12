"""Chapter 3 decision functions for the existing sort-bins family."""

def memory_level(facts):
    if facts.get("unstated_check"):
        return "proactive"
    if facts.get("entity_choices"):
        return "sessions"
    if facts.get("stated_fact"):
        return "recall"


def sanitize_log(facts):
    if facts.get("credential") or facts.get("identifies_person"):
        return "redact"
    if facts.get("diagnostic"):
        return "retain"


def route_index(facts):
    if facts.get("edge_chain"):
        return "graph"
    if facts.get("exact_detail"):
        return "source"
    if facts.get("breadth"):
        return "summary"


def memory_format(facts):
    if facts.get("field_update"):
        return "advanced" if facts.get("needs_provenance") else "json"
    if facts.get("needs_background"):
        return "enhanced"
    if facts.get("standalone_fact"):
        return "simple"


def chunk_boundary(facts):
    if facts.get("uses_structure"):
        return "structure"
    if facts.get("uses_topic_shift"):
        return "semantic"
    if facts.get("uses_token_count"):
        return "fixed"


def retrieval_route(facts):
    exact = facts.get("exact_match_matters")
    paraphrase = facts.get("different_wording")
    if exact and paraphrase:
        return "hybrid"
    if exact:
        return "sparse"
    if paraphrase:
        return "dense"


def filesystem_route(facts):
    if facts.get("known_path"):
        return "navigate"
    if facts.get("known_identifier"):
        return "keyword"
    if facts.get("only_meaning_known"):
        return "semantic"


def chunk_prefix(facts):
    if facts.get("in_chunk"):
        return "original"
    if facts.get("in_document") and facts.get("resolves_scope"):
        return "prefix"
    if facts.get("unsupported") or facts.get("unrelated"):
        return "omit"


RULES = {
    ("C3-K03",): memory_level,
    ("C3-K05",): memory_format,
    ("C3-K10",): sanitize_log,
    ("C3-K12",): chunk_boundary,
    ("C3-K15",): retrieval_route,
    ("C3-K17",): route_index,
    ("C3-K18",): filesystem_route,
    ("C3-K21",): chunk_prefix,
}
