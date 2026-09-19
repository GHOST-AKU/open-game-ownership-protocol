"""OGOP semantic model A. No network, signatures, chain proofs or production API."""
import copy
import json
import sys


def fail(code):
    return {"result": code}


def eligible(s, g):
    if (s["ref"], s["rights"]) != (g["ref"], g["rights"]):
        return "DOMAIN_MISMATCH"
    if s["status"] != "ACTIVE":
        return "LICENSE_INACTIVE"
    if (s["owner"], s["oe"], s["ae"]) != (g["owner"], g["oe"], g["ae"]):
        return "OWNER_OR_EPOCH_MISMATCH"
    rec = s["grants"].get(g["id"])
    if not rec or not rec["active"] or rec["body"] != g:
        return "GRANT_INACTIVE"
    if not 0 <= g["slot"] < len(s["slots"]):
        return "GRANT_INACTIVE"
    slot = s["slots"][g["slot"]]
    if slot["grant"] != g["id"] or slot["generation"] != g["gen"]:
        return "GRANT_INACTIVE"
    p = s["policy"]
    if (g["role"] not in ("OWNER", "DELEGATE") or
            (g["role"] == "DELEGATE" and not g["player"]) or
            not g["device"] or not g["scope"] or
            g["scope"] != sorted(set(g["scope"])) or
            not set(g["scope"]).issubset(p["scope"]) or
            not g["nb"] <= rec["registered"] < g["exp"] or
            g["exp"] - g["nb"] > p["G"]):
        return "INVALID_GRANT"
    return None


def capability(x):
    s, g, e = x["state"], x["grant"], x["evidence"]
    if not e["verified"] or e["assurance"] != "INDEPENDENT":
        return fail("UNVERIFIED_EVIDENCE")
    if x["conflict"]:
        return fail("CHAIN_CONFLICT")
    if not x["manifest"]:
        return fail("MISSING_MANIFEST")
    error = eligible(s, g)
    if error:
        return fail(error)
    if x.get("latest") is not None:
        latest = x["latest"]
        if not latest["verified"]:
            return fail("UNVERIFIED_EVIDENCE")
        error = eligible(latest["state"], g)
        if error:
            return fail(error)
    p = s["policy"]
    if x["op"] == "derive" and not e["time"] <= x["now"] < e["time"] + p["F"]:
        return fail("STALE_EVIDENCE")
    rec = s["grants"][g["id"]]
    nb = max(g["nb"], rec["registered"], e["time"])
    end = min(g["exp"], e["time"] + p["W"])
    if x["now"] < nb:
        return fail("NOT_YET_VALID")
    if x["now"] >= end:
        return fail("EXPIRED")
    body = {"ref": s["ref"], "rights": s["rights"], "grant": g["id"],
            "oe": g["oe"], "ae": g["ae"], "device": g["device"],
            "scope": g["scope"], "block": e["block"], "nb": nb,
            "exp": end, "refresh": min(end, e["time"] + p["F"])}
    if x.get("body") is not None and x["body"] != body:
        return fail("CAPABILITY_MISMATCH")
    if not x["device_ok"]:
        return fail("DEVICE_PROOF_INVALID")
    return {"result": "ACCEPT", "body": body}


def transition(x):
    s = copy.deepcopy(x["state"])
    t, op = x["time"], x["op"]
    if op == "exit":
        if not x["authorized"]:
            return fail("UNAUTHORIZED")
        s["issuer_active"] = False
        return {"result": "ACCEPT", "state": s}
    if s["status"] != "ACTIVE":
        return fail("TERMINAL_STATE")
    if not x["authorized"]:
        return fail("UNAUTHORIZED")
    if op == "register":
        g = x["grant"]
        # Old-epoch replay cannot resurrect a prior registration.
        if (s["ref"], s["rights"]) != (g["ref"], g["rights"]):
            return fail("DOMAIN_MISMATCH")
        if (s["owner"], s["oe"], s["ae"]) != (g["owner"], g["oe"], g["ae"]):
            return fail("OWNER_OR_EPOCH_MISMATCH")
        existing = s["grants"].get(g["id"])
        if existing:
            if existing["body"] != g:
                return fail("INVALID_GRANT")
            return {"result": "ACCEPT", "state": s}
        if not 0 <= g["slot"] < len(s["slots"]):
            return fail("SLOT_UNAVAILABLE")
        slot = s["slots"][g["slot"]]
        if g["gen"] != slot["generation"] + 1:
            return fail("GENERATION_MISMATCH")
        old = s["grants"].get(slot["grant"])
        if t < slot["reuse"] or (old and old["active"] and old["body"]["exp"] > t):
            return fail("SLOT_UNAVAILABLE")
        p = s["policy"]
        if (not g["nb"] <= t < g["exp"] or g["exp"] - g["nb"] > p["G"] or
                not g["scope"] or g["scope"] != sorted(set(g["scope"])) or
                not set(g["scope"]).issubset(p["scope"]) or not g["device"] or
                g["role"] not in ("OWNER", "DELEGATE") or
                (g["role"] == "DELEGATE" and not g["player"])):
            return fail("INVALID_GRANT")
        delegates = sum(1 for r in s["grants"].values()
                        if r["active"] and r["body"]["oe"] == s["oe"] and
                        r["body"]["ae"] == s["ae"] and r["body"]["exp"] > t and
                        r["body"]["role"] == "DELEGATE")
        if g["role"] == "DELEGATE" and delegates >= p["D"]:
            return fail("DELEGATE_LIMIT")
        if not x["device_ok"]:
            return fail("DEVICE_PROOF_INVALID")
        if old:
            old["active"] = False
        slot.update(generation=g["gen"], grant=g["id"])
        s["grants"][g["id"]] = {"body": g, "registered": t, "active": True}
        return {"result": "ACCEPT", "state": s}
    if op == "release":
        rec = s["grants"].get(x["grant_id"])
        if not rec or (rec["body"]["oe"], rec["body"]["ae"]) != (s["oe"], s["ae"]):
            return fail("GRANT_INACTIVE")
        if rec["active"]:
            retire(s, rec, t)
        return {"result": "ACCEPT", "state": s}
    if x["nonce"] != s["nonce"]:
        return fail("NONCE_MISMATCH")
    if t >= x["deadline"]:
        return fail("EXPIRED")
    if op == "revoke":
        for slot in s["slots"]:
            rec = s["grants"].get(slot["grant"])
            if rec and rec["active"]:
                retire(s, rec, t)
        s["ae"] += 1
    elif op == "transfer":
        if not x["recipient"]:
            return fail("UNAUTHORIZED")
        s["owner"] = x["recipient"]
        s["oe"] += 1
        s["ae"] += 1
        s["slots"] = [{"generation": 0, "grant": None, "reuse": 0}
                      for _ in s["slots"]]
    elif op in ("burn", "migrate"):
        if op == "migrate" and not x["migration_supported"]:
            return fail("UNSUPPORTED_MIGRATION")
        if op == "migrate" and not x.get("target"):
            return fail("MALFORMED")
        s["status"] = "BURNED" if op == "burn" else "MIGRATED"
        s["oe"] += 1
        s["ae"] += 1
        if op == "migrate":
            s["target"] = x["target"]
    else:
        return fail("MALFORMED")
    s["nonce"] += 1
    return {"result": "ACCEPT", "state": s}


def retire(s, rec, t):
    slot = s["slots"][rec["body"]["slot"]]
    slot["reuse"] = max(slot["reuse"], min(rec["body"]["exp"], t + s["policy"]["W"]))
    slot["grant"] = None
    rec["active"] = False


def external_action(x):
    if x["op"] == "mint":
        if not x["issuer_active"] or not x["signer_current"] or not x["authorized"]:
            return fail("UNAUTHORIZED")
        if x["time"] >= x["deadline"]:
            return fail("EXPIRED")
        if x["nonce_used"] or x["license_exists"]:
            return fail("REPLAY")
        return {"result": "ACCEPT", "consumed": True}
    if not x["proof_verified"]:
        return fail("UNVERIFIED_EVIDENCE")
    if x["source_status"] != "MIGRATED":
        return fail("SOURCE_NOT_TERMINAL")
    if not x["target_matches"] or not x["rights_match"]:
        return fail("DOMAIN_MISMATCH")
    if x["nullifier_used"]:
        return fail("REPLAY")
    return {"result": "ACCEPT", "consumed": True}


def evaluate(x):
    if x["op"] in ("derive", "run"):
        return capability(x)
    if x["op"] in ("mint", "import"):
        return external_action(x)
    return transition(x)


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as source:
        cases = json.load(source)
    print(json.dumps([{"id": c["id"], "output": evaluate(c["input"])} for c in cases],
                     ensure_ascii=False, sort_keys=True))
