"""run-loop, new mode "act-verify": act, then check the world before the next step.

Rule (Chapter 6, lines 589, 786, 792). Each object is in phase start, held or done. "take" moves start to held,
"put" moves held to done and has no effect on anything else. A listed fault makes that object's nth take fail.
- open_loop: run take and put for each object once, in order, never reading the state.
- verify_each: after every call read the state, run the first step that can run now (take for start, put for
  held), and finish with one verify_state call. At most 4 calls per object.
A signal after call k of emergency_stop, out_of_bounds or unconfirmed_state stops the run at once (no verify_state
call). Other signals change nothing.
"""

STOPS = {"emergency_stop", "out_of_bounds", "unconfirmed_state"}


def solve(case, ctx):
    if case.get("mode") != "act-verify":
        raise ValueError("only the act-verify mode is defined in this file")
    ids = [o["id"] for o in case["objects"]]
    if len(set(ids)) != len(ids) or case["strategy"] not in ("open_loop", "verify_each"):
        raise ValueError("Object IDs must be unique and strategy known")
    phase = dict.fromkeys(ids, "start")
    faults = {(f["object"], f["attempt"]) for f in case["faults"]}
    stops = {s["after"]: s["signal"] for s in case["signals"] if s["signal"] in STOPS}
    attempts = dict.fromkeys(ids, 0)
    calls, stopped = 0, None

    def act(kind, obj):
        nonlocal calls, stopped
        calls += 1
        if kind == "take" and phase[obj] == "start":
            attempts[obj] += 1
            if (obj, attempts[obj]) not in faults:
                phase[obj] = "held"
        elif kind == "put" and phase[obj] == "held":
            phase[obj] = "done"
        stopped = stops.get(calls)
        return stopped is None

    if case["strategy"] == "open_loop":
        for obj in ids:
            if not (act("take", obj) and act("put", obj)):
                break
    else:
        limit = 4 * len(ids)
        while stopped is None and calls < limit:
            todo = next((o for o in ids if phase[o] != "done"), None)
            if todo is None:
                calls += 1  # the closing verify_state call
                break
            act("take" if phase[todo] == "start" else "put", todo)
    completed = stopped is None and all(p == "done" for p in phase.values())
    return {"completed": completed, "calls": calls, "stoppedBy": stopped, "final": phase}
