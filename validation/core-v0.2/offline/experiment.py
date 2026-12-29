"""Offline experiment. Python 3.9+, SQLite 3.38+ with JSON functions."""
import itertools
import json
import sqlite3
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
SQL = (HERE / "verify.sql").read_text(encoding="utf-8")


def encode(obj):
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def check(db, x, query=SQL):
    """Translate the decoded facts in scope.md to SQLite parameters."""
    state, grant, evidence = x["state"], x["grant"], x["evidence"]
    policy, latest = state["policy"], x.get("latest")
    record = state["grants"].get(grant["id"], {})
    params = dict(
        state=encode(state), g=encode(grant), op=x["op"], now=x["now"],
        latest=encode(latest["state"]) if latest else None,
        verified=evidence["verified"] and evidence["assurance"] == "INDEPENDENT"
        and (latest is None or latest["verified"]),
        conflict=x["conflict"], manifest=x["manifest"], device_ok=x["device_ok"],
        registered=record.get("registered"), t=evidence["time"], block=evidence["block"],
        w=policy["W"], f=policy["F"], supplied=encode(x["body"]) if "body" in x else None,
    )
    result, body = db.execute(query, params).fetchone()
    return dict(result=result, body=json.loads(body)) if result == "ACCEPT" else dict(result=result)


def vectors(db):
    counts = Counter()
    cases = json.loads((HERE.parent / "vectors.json").read_text(encoding="utf-8"))
    for case in cases:
        x = case["input"]
        if x["op"] not in ("derive", "run"):
            continue
        actual = check(db, x)
        if actual != case["expected"]:
            raise AssertionError((case["id"], actual, case["expected"]))
        counts[x["op"], actual["result"] == "ACCEPT"] += 1
    print("Matched (operation, accepted):", dict(counts))
    return next(c["input"] for c in cases if c["id"] == "derive")


def sweep(db, x):
    # A fixed snapshot at t. The offline device never sees the later transfer.
    t, w, f = x["evidence"]["time"], 24, 6
    x["state"]["policy"].update(W=w, F=f)
    grant = x["grant"]
    x["state"]["grants"][grant["id"]]["body"] = grant
    wrong_origin = SQL.replace(":t + :w", ":now + :w")
    if wrong_origin == SQL:
        raise AssertionError("negative control missing")
    peaks, violations, total = [0, 0], [0, 0], 0
    # Derive once per expiry and receipt time, then vary the unseen transfer.
    for lifetime, delay in itertools.product(range(f, 49), range(f)):
        grant["exp"], x["now"] = t + lifetime, t + delay
        good = check(db, x)["body"]
        bad = check(db, x, wrong_origin)["body"]
        # Feed the resulting capability back into the cached-run path.
        for offset in (0, -1):
            run = dict(x, op="run", body=good, now=good["exp"] + offset)
            expected = "EXPIRED" if offset == 0 else "ACCEPT"
            if check(db, run)["result"] != expected:
                raise AssertionError((lifetime, delay, offset))
        for gap in range(w + 1):
            total += 1
            for arm, body in enumerate((good, bad)):
                residual = max(0, body["exp"] - (t + gap))
                peaks[arm] = max(peaks[arm], residual)
                violations[arm] += residual > w
    print("Combinations per arm:", total, "max R:", peaks, "R > W:", violations)
    if peaks[0] != w or violations[0] or not violations[1]:
        raise AssertionError("bound or negative control failed")


if __name__ == "__main__":
    db = sqlite3.connect(":memory:")
    db.create_function("same_json", 2, lambda a, b: json.loads(a) == json.loads(b))
    sweep(db, vectors(db))
