#!/usr/bin/env python3
"""Oracle runner. Compares every family solver with data/expected/.

Usage:
  python3 oracle/run.py                 # all families + transfer code
  python3 oracle/run.py <family> ...    # only these families
  python3 oracle/run.py --solve <family> <cases.json>   # print answers for generated cases (J5)

Each family module is oracle/families/<family with - as _>.py and exports
solve(case: dict, ctx: dict) -> dict  (the expected answer without "id").
ctx = {"data": <path of data/>, "load": callable(relpath) -> parsed JSON}.
oracle/transfer.py exports check(expected: dict) -> list[str] (problems, empty when equal).
"""
import importlib.util
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")


def load(rel):
    with open(os.path.join(DATA, rel), encoding="utf-8") as f:
        return json.load(f)


CTX = {"data": DATA, "load": load}


def module(name):
    path = os.path.join(ROOT, "oracle", "families", name.replace("-", "_") + ".py")
    if name == "transfer-code":
        path = os.path.join(ROOT, "oracle", "transfer.py")
    if not os.path.exists(path):
        return None
    spec = importlib.util.spec_from_file_location("oracle_" + name.replace("-", "_"), path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def families():
    return sorted(f[:-5] for f in os.listdir(os.path.join(DATA, "expected")) if f.endswith(".json"))


def check_family(fam):
    mod = module(fam)
    if mod is None:
        return 0, ["missing module"]
    if fam == "transfer-code":
        probs = mod.check(load("expected/transfer-code.json"))
        return 1, probs
    cases = {c["id"]: c for c in load(f"cases/{fam}.json")["cases"]}
    probs = []
    answers = load(f"expected/{fam}.json")["answers"]
    for exp in answers:
        want = {k: v for k, v in exp.items() if k != "id"}
        try:
            got = mod.solve(cases[exp["id"]], CTX)
        except Exception as e:  # report, keep going
            probs.append(f"{exp['id']}: error {type(e).__name__}: {e}")
            continue
        if got != want:
            probs.append(f"{exp['id']}: want {json.dumps(want)[:160]} got {json.dumps(got)[:160]}")
    return len(answers), probs


def main(argv):
    if argv[:1] == ["--solve"]:
        fam, path = argv[1], argv[2]
        with open(path, encoding="utf-8") as f:
            cases = json.load(f)
        mod = module(fam)
        print(json.dumps([dict(id=c["id"], **mod.solve(c, CTX)) for c in cases], sort_keys=True))
        return 0
    fams = argv or families()
    total = bad = 0
    for fam in fams:
        n, probs = check_family(fam)
        total += n
        bad += len(probs)
        print(f"{'OK  ' if not probs else 'FAIL'} {fam}: {n - len(probs) if n else 0}/{n}")
        for p in probs[:5]:
            print("   ", p)
    print(f"TOTAL mismatches: {bad} of {total}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
