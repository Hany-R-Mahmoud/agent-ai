"""Transfer code AB1-<base64url(canonical JSON, no padding)>-<crc32 hex8> (D11): encode, decode, merge, check."""
import base64
import binascii
import json
import re
import zlib

PREFIX = "AB1-"


def canonical(progress):
    return json.dumps(progress, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")


def encode(progress):
    raw = canonical(progress)
    return "%s%s-%08x" % (PREFIX, base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii"), zlib.crc32(raw) & 0xFFFFFFFF)


def decode(code):
    """Return the progress dict, or raise ValueError naming what is wrong (prefix, encoding, checksum)."""
    if not isinstance(code, str) or not code.startswith(PREFIX):
        raise ValueError("bad prefix")
    body, sep, crc = code[len(PREFIX):].rpartition("-")  # base64url itself may hold "-", the checksum is last
    if not sep or not re.fullmatch(r"[0-9a-f]{8}", crc) or not re.fullmatch(r"[A-Za-z0-9_-]+", body):
        raise ValueError("bad encoding")
    try:
        raw = base64.urlsafe_b64decode(body + "=" * (-len(body) % 4))
    except (binascii.Error, ValueError):
        raise ValueError("bad encoding")
    if "%08x" % (zlib.crc32(raw) & 0xFFFFFFFF) != crc:
        raise ValueError("bad checksum")
    try:
        progress = json.loads(raw.decode("utf-8"))
    except ValueError:
        raise ValueError("bad encoding")
    if not isinstance(progress, dict):
        raise ValueError("bad encoding")
    return progress


def merge(a, b):
    """Union of done; highest best per family; longer answer per thought question (a wins a tie)."""
    best = dict(a.get("best", {}))
    for fam, score in b.get("best", {}).items():
        best[fam] = max(best.get(fam, score), score)
    answers = dict(a.get("answers", {}))
    for q, text in b.get("answers", {}).items():
        if len(text) > len(answers.get(q, "")):
            answers[q] = text
    return {"v": 1, "done": sorted(set(a.get("done", [])) | set(b.get("done", []))), "best": best, "answers": answers}


def check(expected):
    probs = []
    samples = expected["samples"]
    for i, s in enumerate(samples):
        if encode(s["progress"]) != s["code"]:
            probs.append("sample %d: encode gives %s" % (i, encode(s["progress"])))
        try:
            if decode(s["code"]) != s["progress"]:
                probs.append("sample %d: decode differs from progress" % i)
        except ValueError as e:
            probs.append("sample %d: decode failed: %s" % (i, e))
    merged = merge(samples[0]["progress"], samples[1]["progress"])
    if merged != expected["merged"]:
        probs.append("merged differs: %s" % json.dumps(merged, sort_keys=True))
    if encode(merged) != expected["mergedCode"]:
        probs.append("mergedCode: encode gives %s" % encode(merged))
    for i, code in enumerate(expected["rejects"]):
        try:
            decode(code)
            probs.append("reject %d was accepted: %r" % (i, code))
        except ValueError:
            pass
    return probs
