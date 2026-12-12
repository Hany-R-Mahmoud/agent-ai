"""retry-ledger: replay timed-out submissions against a server that remembers idempotency keys.

Rule (Chapter 4, lines 431-437): a request without a key creates a new order. A key seen less than
retentionHours ago returns the first result when the arguments match, and is rejected when they differ.
A key at least retentionHours old has been purged, so the request is new.
"""


def solve(case, ctx):
    limit = case["retentionHours"]
    ledger = {}
    outcomes = {}
    last_hour = None
    for request in case["requests"]:
        request_id, key, args, hour = (request[f] for f in ("id", "key", "args", "hour"))
        if request_id in outcomes or type(hour) is not int or (last_hour is not None and hour < last_hour):
            raise ValueError("Requests need unique IDs and non-decreasing integer hours")
        last_hour = hour
        entry = ledger.get(key) if key is not None else None
        if entry and hour - entry[1] < limit:
            outcomes[request_id] = "replayed" if entry[0] == args else "rejected"
        else:
            outcomes[request_id] = "created"
            if key is not None:
                ledger[key] = (args, hour)
    return {"outcomes": outcomes, "orders": sum(v == "created" for v in outcomes.values())}
