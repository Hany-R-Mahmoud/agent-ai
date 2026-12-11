"""billing: K26 (billing types, commission, rounding order) and K27 (thresholds)."""
import math
from fractions import Fraction

from num import round_half_up

TYPES = {
    "negotiate_existing_bill_down": "percentage_based_one_time",
    "cancel_service": "fixed_fee",
    "refund": "fixed_fee",
    "service_task": "fixed_fee",
    "difficult_task_meeting_conditions": "prepayment",
}


def _half_up(x):
    return math.floor(x + Fraction(1, 2))


def solve(case, ctx):
    if "taskKind" in case:
        return {"billingType": TYPES[case["taskKind"]]}
    if "oldMonthlyUSD" in case:  # commission only on savings from an existing bill
        savings = case["oldMonthlyUSD"] - case["newMonthlyUSD"]
        return {"savingsUSD": savings, "commissionUSD": round_half_up(float(Fraction(str(savings)) * Fraction(str(case["rate"]))), 2)}
    if "currentUSD" in case:  # avoided increase counts only if pre-agreed
        extra = case["possibleFutureUSD"] - case["currentUSD"] if case.get("preAgreedDefinition") else 0
        return {"countedSavingsUSD": extra}
    if "minutes" in case:  # sum the minutes at the rate, then round
        rate = Fraction(str(case["usdPerMinute"]))
        exact = sum(case["minutes"]) * rate
        per_call = sum(_half_up(m * rate) for m in case["minutes"])
        return {"exactUSD": round_half_up(float(exact), 2), "chargedUSD": _half_up(exact), "wrongPerCallRoundingUSD": per_call}
    p = case["successLikelihood"]  # K27: 30%, 60% and between are undefined
    if p > 0.6:
        return {"mode": "refundable"}
    if p < 0.3:
        return {"mode": "decline"}
    return {"mode": "undefined_needs_rule"}
