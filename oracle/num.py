"""Round-half-up on the shortest decimal string of a float (red-team R20), so the JS engine can match it on every seed."""
from decimal import ROUND_HALF_UP, Decimal


def round_half_up(x, places):
    # ties go away from zero (Decimal's ROUND_HALF_UP); an int comes back when places == 0
    d = Decimal(repr(x)).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)
    return int(d) if places == 0 else float(d)
