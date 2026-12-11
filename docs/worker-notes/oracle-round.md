# oracle-round (P1, red-team R20)

Result: every `round(...)` in `oracle/families/` now calls `round_half_up` from the new `oracle/num.py`. `python3 oracle/run.py` prints `TOTAL mismatches: 0 of 151`. No answer key changed meaning.

## Helper

`oracle/num.py`: `round_half_up(x, places)` = `Decimal(repr(x)).quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)`; returns `float`, or `int` when `places == 0` (no call site uses 0). Rounds the shortest round-trip decimal string of the float (what JS `String(x)` also gives), not the binary value. Examples: `2.675 -> 2.68` (Python `round` gave 2.67), `62.25 -> 62.3`, `0.125 -> 0.13`. Ties go away from zero, so `-0.125 -> -0.13`; JS `Math.round` goes toward +infinity, so the engine must not use it on negatives. No call site can be negative today.

Families import it with `from num import round_half_up`; this works because `python3 oracle/run.py` puts `oracle/` on `sys.path`. Another entry point must add `oracle/` to `sys.path` first.

## Call sites (the engine port uses the same places)

| File | Line | Value | Places |
|---|---|---|---|
| `oracle/families/attention.py` | 8 | `missing` = `1 - known` (float sum of visible weights) | 2 |
| `oracle/families/attention.py` | 15 | `firstColumnAverage` = mean of column 0 | 4 |
| `oracle/families/cache_share.py` | 6 | `cachePercent` = `cachedTokens / inputTokens * 100` | 1 |
| `oracle/families/cache_share.py` | 10 | `hitPercent` = `hits / (hits + misses) * 100` | 1 |
| `oracle/families/compression.py` | 50 | `ratioPercent` = `processedChars / originalChars * 100` | 1 |
| `oracle/families/billing.py` | 25 | `commissionUSD` = `float(savings * rate)` (exact Fraction product, then float) | 2 |
| `oracle/families/billing.py` | 33 | `exactUSD` = `float(sum(minutes) * usdPerMinute)` (exact Fraction product, then float) | 2 |

Not changed on purpose: `billing._half_up` (`chargedUSD` and the per-call sum) already does floor(x + 1/2) on an exact Fraction, which is half-up; `cache_cost` stays unrounded float math; `compression._num` and `status_bar` only convert types.

Engine notes: compute each value with the same float expression order as the oracle (divide, then multiply by 100; sum in array order; `1 - known`), then round the printed string. For the two billing sites the oracle multiplies exactly first and converts to float once; JS must either do the same with integer scaling of the decimal strings or the float product may land one ulp away (this only matters if the repr then sits on a tie).

## JS recipe (scale the decimal string, not the float)

```js
// x: finite non-negative number; places: integer >= 0. String(x) is the same shortest round-trip form as Python repr (except exponent forms such as 1e-7: expand those first).
const [i, f = ""] = String(x).split("."), pad = (f + "0".repeat(places)).slice(0, places);
const n = BigInt(i + pad) + (f[places] >= "5" ? 1n : 0n);  // digit after the cut decides; round-half-up on the string
return Number(n) / 10 ** places;  // or format n back into a decimal string
```

Check: `2.675, 2 -> 2.68`; `62.25, 1 -> 62.3`; `0.125, 2 -> 0.13`. Tests should include tie values (X.5 at the cut digit) for each site above.
