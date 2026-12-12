#!/usr/bin/env python3
"""Oracle runner. Compares family solvers with each chapter's expected answers.

Usage:
  python3 oracle/run.py                 # all families + transfer code
  python3 oracle/run.py [--chapter chN] <family> ...    # only these families
  python3 oracle/run.py --solve <family> <cases.json>   # print answers for generated cases (J5)

Each family module is oracle/families/<family with - as _>.py and exports
solve(case: dict, ctx: dict) -> dict  (the expected answer without "id").
ctx = {"data": <path of data/>, "load": callable(relpath) -> parsed JSON}.
oracle/transfer.py exports check(expected: dict) -> list[str] (problems, empty when equal).
"""
import argparse
import importlib.util
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data")
CATALOG = os.path.join(ROOT, "agent-book-game", "game", "data", "chapters.json")


def context(chapter):
    data = DATA if chapter == "ch2" else os.path.join(DATA, chapter)

    def load(rel):
        with open(os.path.join(data, rel), encoding="utf-8") as f:
            return json.load(f)

    return {"data": data, "load": load}


def module(name):
    if not re.fullmatch(r"[a-z0-9-]+", name):
        return None
    path = os.path.join(ROOT, "oracle", "families", name.replace("-", "_") + ".py")
    if name == "transfer-code":
        path = os.path.join(ROOT, "oracle", "transfer.py")
    if not os.path.exists(path):
        return None
    spec = importlib.util.spec_from_file_location("oracle_" + name.replace("-", "_"), path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def families(ctx):
    return sorted(f[:-5] for f in os.listdir(os.path.join(ctx["data"], "expected")) if f.endswith(".json"))


def check_family(fam, ctx):
    load = ctx["load"]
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
            got = mod.solve(cases[exp["id"]], ctx)
        except Exception as e:  # report, keep going
            probs.append(f"{exp['id']}: error {type(e).__name__}: {e}")
            continue
        if got != want:
            probs.append(f"{exp['id']}: want {json.dumps(want)[:160]} got {json.dumps(got)[:160]}")
    return len(answers), probs


def main(argv):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--chapter")
    parser.add_argument("--solve", nargs=2, metavar=("FAMILY", "PATH"))
    parser.add_argument("families", nargs="*")
    args = parser.parse_args(argv)
    with open(CATALOG, encoding="utf-8") as f:
        chapters = [e["id"] for e in json.load(f)["chapters"] if e["built"]]
    if any(not re.fullmatch(r"ch[1-9][0-9]*", c) for c in chapters):
        parser.error("invalid chapter ID in catalog")
    if args.chapter and args.chapter not in chapters:
        parser.error(f"unknown or unbuilt chapter: {args.chapter}")
    if args.solve:
        fam, path = args.solve
        if args.families or fam == "transfer-code":
            parser.error("--solve needs one case family and a path")
        mod = module(fam)
        if mod is None:
            parser.error(f"unknown family: {fam}")
        ctx = context(args.chapter or "ch2")
        with open(path, encoding="utf-8") as f:
            cases = json.load(f)
        print(json.dumps([dict(id=c["id"], **mod.solve(c, ctx)) for c in cases], sort_keys=True))
        return 0

    selected = {c: context(c) for c in ([args.chapter] if args.chapter else chapters)}
    available = {c: families(ctx) for c, ctx in selected.items()}
    for fam in args.families:
        if not any(fam in names for names in available.values()):
            parser.error(f"no expected answers for family: {fam}")
    total = bad = 0
    for chapter, ctx in selected.items():
        print(chapter)
        for fam in args.families or available[chapter]:
            if fam not in available[chapter]:
                continue
            n, probs = check_family(fam, ctx)
            total += n
            bad += len(probs)
            print(f"{'OK  ' if not probs else 'FAIL'} {fam}: {n - len(probs) if n else 0}/{n}")
            for p in probs[:5]:
                print("   ", p)
    print(f"TOTAL mismatches: {bad} of {total}")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
