"""Order two retrieval lists by exact Reciprocal Rank Fusion scores."""
from fractions import Fraction


def solve(case, ctx):
    k = case["k"]
    items = case["items"]
    if type(k) is not int or k < 0 or not 4 <= len(items) <= 6:
        raise ValueError("Expected nonnegative integer k and four to six items")
    scores = {}
    seen = (set(), set())
    for item in items:
        item_id = item["id"]
        ranks = item["ranks"]
        if item_id in scores or len(ranks) != 2 or all(rank is None for rank in ranks):
            raise ValueError("Each item needs a unique ID and at least one rank")
        score = Fraction(0)
        for rank, used in zip(ranks, seen, strict=True):
            if rank is None:
                continue
            if type(rank) is not int or rank < 1 or rank in used:
                raise ValueError("Each list needs unique positive integer ranks")
            used.add(rank)
            score += Fraction(1, k + rank)
        scores[item_id] = score
    return {"order": sorted(scores, key=lambda item_id: (-scores[item_id], item_id))}
