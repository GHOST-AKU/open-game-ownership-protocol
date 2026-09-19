"""Expand hand-authored scenarios; never calls either model to obtain expectations."""
import copy
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
cases = []


def cp(x):
    return copy.deepcopy(x)


def add(name, x, expected, note):
    cases.append({"id": name, "input": cp(x), "expected": cp(expected), "note": note})


def reject(name, x, error, note):
    add(name, x, {"result": error}, note)


def accept_state(name, x, s, note):
    add(name, x, {"result": "ACCEPT", "state": s}, note)


empty = {"ref": "profile-a/registry-a/1", "product": "game-a", "rights": "rights-a",
         "owner": "alice", "oe": 1, "ae": 1, "status": "ACTIVE", "nonce": 0,
         "issuer_active": True, "policy": {"M": 2, "D": 1, "G": 1000, "W": 100,
                                           "F": 25, "scope": ["run", "verified_save"]},
         "slots": [{"generation": 0, "grant": None, "reuse": 0} for _ in range(2)],
         "grants": {}}
g = {"id": "g1", "ref": empty["ref"], "rights": "rights-a", "owner": "alice",
     "oe": 1, "ae": 1, "slot": 0, "gen": 1, "device": "device-a", "role": "OWNER",
     "player": None, "scope": ["run"], "nb": 90, "exp": 500}
active = cp(empty)
active["slots"][0].update(generation=1, grant="g1")
active["grants"]["g1"] = {"body": cp(g), "registered": 100, "active": True}
registration = {"op": "register", "state": empty, "grant": g, "time": 100,
                "authorized": True, "device_ok": True}
accept_state("register-owner", registration, active, "First owner-authorized registration.")
x = cp(registration); x["state"] = cp(active); x["time"] = 120
accept_state("register-idempotent-other-verifier", x, active, "No changed registration time, quota or generation.")
x = cp(registration); x["authorized"] = False
reject("operator-cannot-register", x, "UNAUTHORIZED", "Adapter must not treat NFT operator as Owner for device grants.")
x = cp(registration); x["device_ok"] = False
reject("register-no-device-key", x, "DEVICE_PROOF_INVALID", "Device possession is required.")
for field, value, error in [("ref", "other-chain/registry/1", "DOMAIN_MISMATCH"),
                            ("rights", "other-rights", "DOMAIN_MISMATCH"),
                            ("owner", "bob", "OWNER_OR_EPOCH_MISMATCH"),
                            ("oe", 0, "OWNER_OR_EPOCH_MISMATCH"),
                            ("ae", 0, "OWNER_OR_EPOCH_MISMATCH"),
                            ("slot", 2, "SLOT_UNAVAILABLE"),
                            ("gen", 2, "GENERATION_MISMATCH"),
                            ("nb", 101, "INVALID_GRANT"),
                            ("exp", 100, "INVALID_GRANT"),
                            ("exp", 1091, "INVALID_GRANT"),
                            ("scope", ["transfer"], "INVALID_GRANT"),
                            ("scope", ["run", "run"], "INVALID_GRANT"),
                            ("scope", ["verified_save", "run"], "INVALID_GRANT"),
                            ("scope", [], "INVALID_GRANT"),
                            ("role", "OPERATOR", "INVALID_GRANT")]:
    x = cp(registration); x["grant"][field] = value
    reject("register-invalid-" + field + "-" + str(len(cases)), x, error, "Single invalid registration field.")

body = {"ref": empty["ref"], "rights": "rights-a", "grant": "g1", "oe": 1, "ae": 1,
        "device": "device-a", "scope": ["run"], "block": "b100", "nb": 100,
        "exp": 200, "refresh": 125}
cap = {"op": "derive", "state": active, "grant": g,
       "evidence": {"verified": True, "assurance": "INDEPENDENT", "time": 100, "block": "b100"},
       "now": 110, "manifest": True, "conflict": False, "device_ok": True}
add("derive", cap, {"result": "ACCEPT", "body": body}, "Expiry is evidence time plus W, not now plus W.")
for now in [100, 124]:
    x = cp(cap); x["now"] = now
    add("derive-same-evidence-" + str(now), x, {"result": "ACCEPT", "body": body}, "Identical body across fresh replays.")
for now in [99, 125, 199, 200]:
    x = cp(cap); x["now"] = now
    reject("derive-freshness-" + str(now), x, "STALE_EVIDENCE", "Freshness is left-closed right-open, checked first.")
for now in [100, 125, 199]:
    x = cp(cap); x.update(op="run", now=now, body=body)
    add("run-offline-" + str(now), x, {"result": "ACCEPT", "body": body}, "Existing capability does not require F-fresh evidence.")
for now, err in [(99, "NOT_YET_VALID"), (200, "EXPIRED"), (201, "EXPIRED")]:
    x = cp(cap); x.update(op="run", now=now)
    reject("run-time-" + str(now), x, err, "Exact lifetime endpoints.")
x = cp(cap); x["evidence"].update(time=150, block="b150"); x["now"] = 155
b = cp(body); b.update(nb=150, exp=250, refresh=175, block="b150")
add("refresh-new-evidence", x, {"result": "ACCEPT", "body": b}, "Only newer evidence extends expiry.")
x = cp(cap); x["grant"]["exp"] = 115; x["state"]["grants"]["g1"]["body"]["exp"] = 115
b = cp(body); b.update(exp=115, refresh=115)
add("grant-expiry-caps-lease", x, {"result": "ACCEPT", "body": b}, "Grant deadline caps capability and refresh.")
x["now"] = 115
reject("grant-exact-expiry", x, "EXPIRED", "Grant cannot be extended by fresh evidence.")
x = cp(cap); x["evidence"]["verified"] = False
reject("forged-rpc-proof", x, "UNVERIFIED_EVIDENCE", "Three RPC responses are not a proof.")
x = cp(cap); x["evidence"]["assurance"] = "TRUSTED_RPC"
reject("trusted-rpc-not-independent", x, "UNVERIFIED_EVIDENCE", "No silent assurance downgrade.")
x = cp(cap); x["conflict"] = True
reject("conflicting-finalized-fork", x, "CHAIN_CONFLICT", "No automatic selection among conflicting finalized histories.")
x = cp(cap); x["manifest"] = False
reject("rights-file-missing", x, "MISSING_MANIFEST", "A hash cannot reconstruct the missing rights text.")
for field, value, error in [("ref", "other", "DOMAIN_MISMATCH"), ("rights", "other", "DOMAIN_MISMATCH"),
                            ("owner", "bob", "OWNER_OR_EPOCH_MISMATCH"), ("oe", 2, "OWNER_OR_EPOCH_MISMATCH"),
                            ("ae", 2, "OWNER_OR_EPOCH_MISMATCH"), ("id", "unknown", "GRANT_INACTIVE")]:
    x = cp(cap); x["grant"][field] = value
    reject("derive-mismatch-" + field, x, error, "Reject a changed domain or authorization identity.")
x = cp(cap); x["state"]["slots"][0]["generation"] = 2
reject("slot-generation-mismatch", x, "GRANT_INACTIVE", "Proof must bind the active slot generation.")
x = cp(cap); x["state"]["grants"]["g1"]["active"] = False
reject("grant-record-released", x, "GRANT_INACTIVE", "Released grant cannot derive.")
x = cp(cap); x["device_ok"] = False
reject("wrong-device-proof", x, "DEVICE_PROOF_INVALID", "A body without device possession is insufficient.")
x = cp(cap); x["body"] = cp(body); x["body"]["exp"] = 999
reject("device-cannot-self-extend", x, "CAPABILITY_MISMATCH", "Even a device signature cannot enlarge expiry.")
x = cp(cap); x["body"] = cp(body); x["body"]["scope"] = ["run", "verified_save"]
reject("device-cannot-expand-scope", x, "CAPABILITY_MISMATCH", "Device cannot add service scope.")
x = cp(cap); x.update(manifest=False, conflict=True); x["evidence"]["verified"] = False
reject("error-priority", x, "UNVERIFIED_EVIDENCE", "Proof failure wins over all downstream conditions.")

release = {"op": "release", "state": active, "time": 120, "authorized": True, "grant_id": "g1"}
released = cp(active); released["slots"][0].update(grant=None, reuse=220); released["grants"]["g1"]["active"] = False
accept_state("release", release, released, "Quarantine is release time plus W, capped by grant expiry.")
x = cp(release); x["state"] = cp(released); x["time"] = 130
accept_state("release-idempotent", x, released, "Repeated release does not extend quarantine.")
x = cp(registration); x["state"] = cp(released); x["time"] = 130
accept_state("released-grant-replay-no-reactivation", x, released, "Idempotent submission never resurrects grant.")
g2 = cp(g); g2.update(id="g2", gen=2, device="device-b", nb=120, exp=600)
x = cp(registration); x.update(state=released, grant=g2, time=219)
reject("slot-quarantine-before", x, "SLOT_UNAVAILABLE", "Cannot rotate through keys inside one offline window.")
reused = cp(released); reused["slots"][0].update(grant="g2", generation=2)
reused["grants"]["g2"] = {"body": cp(g2), "registered": 220, "active": True}
x["time"] = 220
accept_state("slot-quarantine-end", x, reused, "Slot becomes reusable at exact deadline.")
x = cp(cap); x.update(op="run", now=130, latest={"verified": True, "state": released})
reject("known-release-overrides-cached-proof", x, "GRANT_INACTIVE", "Offline capability rejected after learning release.")
x = cp(cap); x.update(op="run", now=130)
add("unknown-release-offline-overlap", x, {"result": "ACCEPT", "body": body}, "Disconnected honest device cannot learn unseen release.")
x = cp(registration); x["state"] = cp(active); x["time"] = 500; x["grant"] = cp(g2); x["grant"]["nb"] = 500
expired_replace = cp(active); expired_replace["grants"]["g1"]["active"] = False
expired_replace["slots"][0].update(generation=2, grant="g2")
expired_replace["grants"]["g2"] = {"body": cp(x["grant"]), "registered": 500, "active": True}
accept_state("expired-slot-replacement", x, expired_replace, "Expired predecessor is retired before slot replacement.")
x = cp(release); x.update(state=expired_replace, time=501)
accept_state("release-superseded-grant", x, expired_replace, "Old device cannot clear the new generation's slot.")

deleg = cp(g); deleg.update(id="family", slot=1, device="family-device", role="DELEGATE", player="player-key")
x = cp(registration); x.update(state=active, grant=deleg)
family = cp(active); family["slots"][1].update(generation=1, grant="family")
family["grants"]["family"] = {"body": cp(deleg), "registered": 100, "active": True}
accept_state("family-direct-owner-grant", x, family, "Family device shares finite slots; no wallet identity coupling.")
x = cp(registration); x["grant"] = cp(deleg); x["grant"]["player"] = None
reject("delegate-needs-player-key", x, "INVALID_GRANT", "Role alone is not a scoped player binding.")
x = cp(registration); x["grant"] = cp(deleg); x["grant"]["slot"] = 0; x["state"]["policy"]["D"] = 0
reject("delegation-disabled-product", x, "DELEGATE_LIMIT", "Zero delegated slots is explicit policy.")
# One delegation already occupies slot 1; slot 0 is free for testing the delegate limit.
one_deleg = cp(empty); one_deleg["slots"][1] = cp(family["slots"][1]); one_deleg["grants"]["family"] = cp(family["grants"]["family"])
x = cp(registration); x["state"] = one_deleg; x["grant"].update(role="DELEGATE", player="second-player")
reject("second-delegate-over-limit", x, "DELEGATE_LIMIT", "Independent verifiers observe the same active delegate count.")
x = cp(registration); x["state"] = cp(family); x["grant"]["id"] = "third"; x["grant"]["gen"] = 2
reject("third-device-occupied-slot", x, "SLOT_UNAVAILABLE", "Cannot preactivate another key in a full slot.")

manage = {"op": "transfer", "state": active, "time": 150, "authorized": True, "nonce": 0,
          "deadline": 200, "recipient": "bob"}
transferred = cp(active); transferred.update(owner="bob", oe=2, ae=2, nonce=1)
transferred["slots"] = cp(empty["slots"])
accept_state("transfer", manage, transferred, "Transfer increments both epochs and opens new-owner slots.")
x = cp(cap); x.update(op="run", now=160, latest={"verified": True, "state": transferred})
reject("known-transfer-rejects-old-capability", x, "OWNER_OR_EPOCH_MISMATCH", "New state invalidates cached old authorization.")
x = cp(cap); x.update(op="run", now=160)
add("unknown-transfer-old-offline", x, {"result": "ACCEPT", "body": body}, "No false claim of instant offline revocation.")
x = cp(registration); x.update(state=transferred, time=160)
reject("presigned-grant-after-transfer", x, "OWNER_OR_EPOCH_MISMATCH", "Old-owner signature cannot register in a new epoch.")
gb = cp(g); gb.update(id="bob-grant", owner="bob", oe=2, ae=2, nb=150)
bob = cp(transferred); bob["slots"][0].update(generation=1, grant=gb["id"])
bob["grants"][gb["id"]] = {"body": cp(gb), "registered": 151, "active": True}
x = cp(registration); x.update(state=transferred, grant=gb, time=151)
accept_state("new-owner-registers-immediately", x, bob, "No need to wait for old capabilities.")
x = cp(cap); x.update(state=bob, grant=gb, now=152); x["evidence"].update(time=151, block="b151")
bb = cp(body); bb.update(grant="bob-grant", oe=2, ae=2, block="b151", nb=151, exp=251, refresh=176)
add("new-owner-derives", x, {"result": "ACCEPT", "body": bb}, "New-owner capability is bound to the new epoch.")
x = cp(manage); x.update(state=transferred, time=160, nonce=1, recipient="alice")
returned = cp(transferred); returned.update(owner="alice", oe=3, ae=3, nonce=2)
accept_state("a-b-a", x, returned, "Returning to same address does not return the old epoch.")
x = cp(cap); x.update(state=returned)
reject("a-b-a-old-grant-stays-invalid", x, "OWNER_OR_EPOCH_MISMATCH", "Comparing owner address alone is insufficient.")
x = cp(manage); x["recipient"] = "alice"
self_transfer = cp(transferred); self_transfer["owner"] = "alice"
accept_state("self-transfer-epoch", x, self_transfer, "Self-transfer also invalidates old grants; overlap count is not globally bounded.")
x = cp(release); x.update(state=bob, time=160)
reject("old-device-cannot-release-new-slot", x, "GRANT_INACTIVE", "Epoch-bound release cannot touch new Owner.")
x = cp(manage); x["nonce"] = 1
reject("management-nonce", x, "NONCE_MISMATCH", "Consumed state is canonical, not per-verifier.")
x = cp(manage); x["time"] = 200
reject("management-deadline", x, "EXPIRED", "Exact deadline is rejected.")
x = cp(manage); x["authorized"] = False
reject("unauthorized-transfer", x, "UNAUTHORIZED", "Transaction adapter must verify authority.")

x = cp(manage); x["op"] = "revoke"
revoked = cp(active); revoked.update(ae=2, nonce=1)
revoked["slots"][0].update(grant=None, reuse=250); revoked["grants"]["g1"]["active"] = False
accept_state("revoke-all", x, revoked, "Same-account recovery explicitly revokes grants, not the License.")
x = cp(cap); x["latest"] = {"verified": True, "state": revoked}
reject("revoked-authorization-epoch", x, "OWNER_OR_EPOCH_MISMATCH", "Authorization epoch matters even without ownership change.")
x = cp(registration); x.update(state=revoked, time=160); x["grant"].update(id="after-recovery", ae=2, gen=2)
reject("revoke-all-preserves-quarantine", x, "SLOT_UNAVAILABLE", "Recovery cannot erase same-owner cooldown.")
ex = {"op": "exit", "state": active, "time": 120, "authorized": True}
exited = cp(active); exited["issuer_active"] = False
accept_state("issuer-exit", ex, exited, "Issuer exit changes product sales state only.")
x = cp(cap); x["state"] = cp(exited)
add("derive-after-issuer-exit", x, {"result": "ACCEPT", "body": body}, "No issuer signer or server is needed.")
x = cp(registration); x.update(state=exited, grant=deleg)
exited_family = cp(family); exited_family["issuer_active"] = False
accept_state("new-device-after-exit", x, exited_family, "Available chain and archived rights allow new activation.")
x = cp(manage); x["state"] = cp(exited)
et = cp(transferred); et["issuer_active"] = False
accept_state("transfer-after-exit", x, et, "Issuer exit does not gate transfer.")
for op, status in [("burn", "BURNED"), ("migrate", "MIGRATED")]:
    x = cp(manage); x.update(op=op, migration_supported=True, target="profile-b/registry-b/bob")
    terminal = cp(active); terminal.update(status=status, oe=2, ae=2, nonce=1)
    if op == "migrate": terminal["target"] = x["target"]
    accept_state(op + "-terminal", x, terminal, "Owner-authorized terminal transition.")
    y = cp(cap); y["state"] = terminal
    reject(op + "-no-new-capability", y, "LICENSE_INACTIVE", "Terminal source cannot authorize new capabilities.")
    y = cp(manage); y["state"] = terminal
    reject(op + "-no-transfer", y, "TERMINAL_STATE", "No administrator resurrection path.")
x = cp(manage); x.update(op="migrate", migration_supported=False)
reject("unsupported-migration", x, "UNSUPPORTED_MIGRATION", "No invented cross-chain authority.")

mint = {"op": "mint", "issuer_active": True, "signer_current": True, "authorized": True,
        "time": 100, "deadline": 200, "nonce_used": False, "license_exists": False}
add("mint-valid", mint, {"result": "ACCEPT", "consumed": True}, "Atomic authorization consumption.")
for field, value, err in [("issuer_active", False, "UNAUTHORIZED"), ("signer_current", False, "UNAUTHORIZED"),
                          ("nonce_used", True, "REPLAY"), ("license_exists", True, "REPLAY"), ("time", 200, "EXPIRED")]:
    x = cp(mint); x[field] = value
    reject("mint-" + field, x, err, "Rotation/exit prevents new mint, not existing grants.")
imp = {"op": "import", "proof_verified": True, "source_status": "MIGRATED", "target_matches": True,
       "rights_match": True, "nullifier_used": False}
add("migration-import", imp, {"result": "ACCEPT", "consumed": True}, "Verified terminal source can be consumed exactly once.")
for field, value, err in [("proof_verified", False, "UNVERIFIED_EVIDENCE"), ("source_status", "ACTIVE", "SOURCE_NOT_TERMINAL"),
                          ("target_matches", False, "DOMAIN_MISMATCH"), ("rights_match", False, "DOMAIN_MISMATCH"),
                          ("nullifier_used", True, "REPLAY")]:
    x = cp(imp); x[field] = value
    reject("migration-" + field, x, err, "Import must not duplicate or redirect the license.")

x = cp(cap); x.update(op="run", now=250)
reject("snapshot-before-rollback-expired", x, "EXPIRED", "Honest current-time evaluation rejects.")
x["now"] = 110
add("snapshot-after-rollback-accepted-counterexample", x, {"result": "ACCEPT", "body": body},
    "Restoring both time and remembered state restores acceptance: demonstrates absence of malicious-host expiry guarantee.")
x = cp(cap); x.update(op="run", now=110)
add("cloned-device-key-counterexample", x, {"result": "ACCEPT", "body": body},
    "A clone with the same key passes possession: physical-device uniqueness is not proved.")

# v0.2 validation addendum: keep the original 107 vectors byte-for-byte and in order,
# then append the five approved boundary cases.
x = cp(manage); x["recipient"] = ""
reject("transfer-empty-recipient", x, "UNAUTHORIZED", "Transfer cannot target an empty recipient.")
x = cp(manage); x.update(op="revoke", nonce=1)
reject("revoke-nonce", x, "NONCE_MISMATCH", "RevokeAll cannot bypass the management nonce.")
x = cp(ex); x["authorized"] = False
reject("issuer-exit-unauthorized", x, "UNAUTHORIZED", "Only the issuer authority can close new issuance.")
x = cp(manage); x.update(op="burn", time=200)
reject("burn-deadline", x, "EXPIRED", "Burn authorization expires at the exact deadline.")
x = cp(manage); x.update(op="migrate", migration_supported=True, target="")
reject("migrate-empty-target", x, "MALFORMED", "Migration must lock a non-empty target.")

with (ROOT / "vectors.json").open("w", encoding="utf-8", newline="\n") as output:
    output.write("[\n" + ",\n".join(json.dumps(c, ensure_ascii=False, separators=(",", ":")) for c in cases) + "\n]\n")
print(f"Wrote {len(cases)} explicit semantic vectors")
