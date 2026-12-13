"""Apply the cited sorting rule to each card's facts."""
from families.sort_bins_ch1 import RULES as FIRST_CHAPTER
from families.sort_bins_ch3 import RULES as THIRD_CHAPTER
from families.sort_bins_ch4 import RULES as FOURTH_CHAPTER
from families.sort_bins_ch5 import RULES as FIFTH_CHAPTER
from families.sort_bins_ch6 import RULES as SIXTH_CHAPTER
from families.sort_bins_ch7 import RULES as SEVENTH_CHAPTER
from families.sort_bins_ch8 import RULES as EIGHTH_CHAPTER
from families.sort_bins_ch9 import RULES as NINTH_CHAPTER
from families.sort_bins_ch10 import RULES as TENTH_CHAPTER

RULES = {**FIRST_CHAPTER, **THIRD_CHAPTER, **FOURTH_CHAPTER, **FIFTH_CHAPTER, **SIXTH_CHAPTER, **SEVENTH_CHAPTER, **EIGHTH_CHAPTER, **NINTH_CHAPTER, **TENTH_CHAPTER}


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
