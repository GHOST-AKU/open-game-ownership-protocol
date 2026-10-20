// SPDX-License-Identifier: Apache-2.0
// THE LICENSE DESK: restore, validate, and renew this device's permission to play.
// Reading route: load_cached() -> prepare_grant()/finish_activation() -> allowed().
// Restarting is not a free refill: the same evidence keeps the same expiry time.
// This MVP trusts its local node to choose the chain head; proofs do not add production finality.

// Bring in the license-activation types used at this boundary.
#include "ogop/activation.h"
// Read the generated deployment identity pinned into this native build.
#include "ogop/embedded_deployment.h"
// Use collection helpers such as copy, transform, min/max, and swap.
#include <algorithm>
// Measure wall-clock seconds and monotonic elapsed time separately.
#include <chrono>
// Use numeric range information when checking integer and time boundaries.
#include <limits>
// Bring in hashing or signature helpers; gameplay randomness is not used for keys.
#include <openssl/crypto.h>

// Group these names together so they do not collide with unrelated game code.
namespace ogop
{
// Read wall-clock seconds and reject a clock value that cannot be represented safely.
static uint64_t utc()
{
    // Read UTC-like wall time in whole seconds; the monotonic clock is handled separately.
    auto seconds = std::chrono::duration_cast<std::chrono::seconds>(
                       std::chrono::system_clock::now().time_since_epoch())
                       .count();
    // Reject a wall-clock value outside the supported time range.
    require(seconds >= 0, "CLOCK_INVALID");
    return uint64_t(seconds);
}
// Add two time values with an overflow guard before doing the arithmetic.
static uint64_t plus(uint64_t a, uint64_t b)
{
    // Check the sum before adding; wraparound must not create a fresh lease.
    require(a <= UINT64_MAX - b, "TIME_OVERFLOW");
    return a + b;
}
// Require the exact hexadecimal hash shape expected by the protocol.
static void check_hash(const Json &v)
{
    // Read the claimed hash or address as text before decoding its exact bytes.
    auto text = v.get<std::string>();
    require(text.size() == 64 && unhex(text).size() == 32, "HASH_FORMAT");
}
// Require the exact address shape before using it as an identity.
static void check_address(const Json &v)
{
    // Read the claimed hash or address as text before decoding its exact bytes.
    auto text = v.get<std::string>();
    require(text.size() == 42 && text.rfind("0x", 0) == 0 && unhex(text).size() == 20,
            "ADDRESS_FORMAT");
}
// Load the pinned deployment, open this profile's device key, and prepare local state.
Activation::Activation(const std::filesystem::path &directory) : directory_(directory)
{
    // Require the build-pinned deployment before opening the license desk.
    require(std::string(DEPLOYMENT_JSON).size() > 0, "DEPLOYMENT_NOT_EMBEDDED");
    deployment_ = parse(DEPLOYMENT_JSON);
    require(deployment_.at("format") == "ogop-local-mvp-0.1" &&
                deployment_.at("profile").at("chain_id") == "31337",
            // Keep this prototype on its explicitly supported local chain.
            "LOCAL_PROFILE_REQUIRED");
    require(hex(object_hash("ChainProfile", deployment_.at("profile"))) ==
                    deployment_.at("profile_hash") &&
                hex(object_hash("RightsManifest", deployment_.at("rights"))) ==
                    deployment_.at("rights_hash"),
            // Recompute committed identities instead of trusting the supplied labels.
            "MANIFEST_HASH_MISMATCH");
    auto terms = utf8(deployment_.at("terms"));
    // Require the preserved terms and their exact byte/hash commitments.
    require(hex(sha256(terms)) == deployment_.at("terms_sha256"), "MISSING_MANIFEST");
    const auto &term = deployment_.at("rights").at("terms").at(0);
    require(term.at("sha256") == deployment_.at("terms_sha256") &&
                integer(term.at("byte_length")) == terms.size(),
            // Require the preserved terms and their exact byte/hash commitments.
            "MISSING_MANIFEST");
    const auto &policy = deployment_.at("rights").at("policy");
    require(policy.at("transfer") == "SALE_ONLY_LOCAL_MVP" &&
                integer(policy.at("max_devices")) == 5 &&
                integer(policy.at("max_offline_seconds")) == 86400 &&
                integer(policy.at("refresh_age_seconds")) == 300 &&
                integer(policy.at("max_grant_seconds")) == 2592000,
            // Require the development policy this implementation actually supports.
            "POLICY_MISMATCH");
    // Keep this profile's device key in its own local storage folder.
    auto keyPath = directory_ / "device.key";
    if (std::filesystem::exists(keyPath))
    {
        auto bytes = protected_read(keyPath);
        // A secp256k1 secret has exactly 32 bytes.
        require(bytes.size() == 32, "DEVICE_KEY_SIZE");
        std::copy(bytes.begin(), bytes.end(), secret_.begin());
        // Wipe this temporary secret buffer when its useful job is finished.
        OPENSSL_cleanse(bytes.data(), bytes.size());
        // Deriving the public key also rejects an invalid secret scalar.
        public_key(secret_);
    }
    else
    {
        // First visit? Create a device key locally; do not ask the wallet for its private key.
        secret_ = create_secret();
        protected_write(keyPath, Bytes(secret_.begin(), secret_.end()));
    }
    // Start with no accepted capability; a fresh cache starts locked.
    state_ = Json{{"format", "local-state-0.1"},
                  {"deployment_hash", hex(sha256(utf8(DEPLOYMENT_JSON)))},
                  {"highest_header", nullptr},
                  {"max_time", "0"},
                  {"invalidated", false},
                  {"bundle", nullptr},
                  {"latest", nullptr},
                  {"capability", nullptr},
                  {"last_reason", ""}};
    // Rate-limit persisted time updates so ordinary gameplay does not write on every input.
    started_ = last_saved_ = std::chrono::steady_clock::now();
    // Remember this process's wall-clock starting point for later elapsed-time checks.
    session_time_ = utc();
    // Use the development profile's local chain reader for online verification.
    node_ = std::make_unique<LocalNode>(deployment_);
}
// Wipe the in-memory secret when its owner goes away; no souvenir key bytes, please.
Activation::~Activation()
{
    // Wipe this temporary secret buffer when its useful job is finished.
    OPENSSL_cleanse(secret_.data(), secret_.size());
}
// Sign the cache body and write it through the platform storage helper.
void Activation::save()
{
    // Bind every cached state field into the digest signed by this device.
    auto digest = object_hash("LocalState", state_);
    // Sign this digest with the device key; the NFT owner's wallet key stays elsewhere.
    auto signature = sign(secret_, digest);
    protected_write(directory_ / "state.json",
                    utf8(canonical(Json{{"body", state_}, {"signature", hex(signature)}})));
    // Rate-limit persisted time updates so ordinary gameplay does not write on every input.
    last_saved_ = std::chrono::steady_clock::now();
}
// Combine wall time, monotonic elapsed time, and saved high-water marks.
uint64_t Activation::now()
{
    // Read the current clock and the highest time already recorded in this cache.
    auto wall = utc(), stored = integer(state_.at("max_time"));
    // Refuse a visible backwards jump, rather than allowing its old remaining time to grow.
    // Refuse a visible clock rollback; the remaining time must not grow backwards.
    require(plus(wall, 5) >= stored && plus(wall, 5) >= session_time_, "CLOCK_ROLLBACK");
    // Measure elapsed process time with a clock that does not jump when wall time changes.
    auto elapsed = std::chrono::duration_cast<std::chrono::seconds>(
                       // Use monotonic elapsed time so ordinary wall-clock adjustments do not stretch the session.
                       std::chrono::steady_clock::now() - started_)
                       .count();
    // Use the furthest observed time, so an ordinary clock adjustment cannot refill the timer.
    auto current =
        std::max({wall, stored, plus(session_time_, uint64_t(std::max<int64_t>(0, elapsed)))});
    if (!state_.at("highest_header").is_null())
        // Do not move time behind the timestamp of an already accepted block.
        current = std::max(current, integer(state_.at("highest_header").at("time")));
    // Keep this time high-water mark for the next save and restart.
    state_["max_time"] = std::to_string(current);
    return current;
}
// Check that this grant belongs to the pinned game, policy, and local device key.
void Activation::validate_grant(const Json &g)
{
    // Require the complete DeviceGrant schema, with no hidden bonus fields.
    fields(g, {"version", "license_ref", "rights_hash", "owner", "ownership_epoch",
               "authorization_epoch", "slot", "generation", "device_key", "subject", "scope",
               "not_before", "expires_at"});
    // The license identity is a profile, registry, and token ID together.
    fields(g.at("license_ref"), {"profile_hash", "registry_id", "token_id"});
    // The device-key object names both its algorithm and its public bytes.
    fields(g.at("device_key"), {"scheme", "public_key"});
    // This MVP supports the owner role; delegated player identities are not implemented.
    fields(g.at("subject"), {"role", "player_key_or_null"});
    require(g.at("version") == "0.2" &&
                g.at("license_ref").at("profile_hash") == deployment_.at("profile_hash") &&
                g.at("license_ref").at("registry_id") == deployment_.at("registry") &&
                g.at("rights_hash") == deployment_.at("rights_hash"),
            // Keep this object inside the pinned game, registry, and profile domain.
            "DOMAIN_MISMATCH");
    // Check that the token ID is a canonical decimal integer fitting uint256.
    uint256(g.at("license_ref").at("token_id").get<std::string>());
    check_hash(g.at("rights_hash"));
    check_address(g.at("owner"));
    require(g.at("device_key").at("scheme") == "secp256k1" &&
                g.at("device_key").at("public_key") == hex(public_key(secret_)),
            // Require proof tied to this device key and the expected run challenge.
            "DEVICE_PROOF_INVALID");
    require(g.at("subject").at("role") == "OWNER" &&
                g.at("subject").at("player_key_or_null").is_null() &&
                g.at("scope") == Json::array({"run"}),
            // Check the grant's supported scope, slot, generations, and time structure.
            "INVALID_GRANT");
    // Read the signed grant start and end as exact integer seconds.
    auto first = integer(g.at("not_before")), last = integer(g.at("expires_at"));
    require(first < last && last - first <= 2592000 && integer(g.at("slot")) < 5 &&
                integer(g.at("generation")) > 0 && integer(g.at("ownership_epoch")) > 0 &&
                integer(g.at("authorization_epoch")) > 0,
            // Check the grant's supported scope, slot, generations, and time structure.
            "INVALID_GRANT");
}
// Connect the license, active grant, slot generation, epochs, and owner signature.
void Activation::validate_snapshot(const Json &b)
{
    // Take the license facts already authenticated by verify_bundle().
    const auto &l = b.at("license");
    // Take the registration record paired with those license facts.
    const auto &r = b.at("grant");
    // Require an active registration in the exact current slot generation.
    require(!r.is_null(), "GRANT_INACTIVE");
    fields(l, {"authorization_epoch", "basis", "fixture", "next_action_nonce", "owner",
               "ownership_epoch", "rights_hash", "slots", "status", "token_id"});
    fields(r, {"grant", "owner_signature", "registered_at", "status"});
    // Inspect the full grant body, not just the registration's active flag.
    const auto &g = r.at("grant");
    validate_grant(g);
    // A burned or migrated license cannot authorize a new run here.
    require(l.at("status") == "ACTIVE", "LICENSE_INACTIVE");
    require(l.at("token_id") == g.at("license_ref").at("token_id") &&
                l.at("rights_hash") == g.at("rights_hash"),
            // Keep this object inside the pinned game, registry, and profile domain.
            "DOMAIN_MISMATCH");
    require(l.at("owner") == g.at("owner") && l.at("ownership_epoch") == g.at("ownership_epoch") &&
                l.at("authorization_epoch") == g.at("authorization_epoch"),
            // New ownership or authorization versions retire old grants.
            "OWNER_OR_EPOCH_MISMATCH");
    require(r.at("status") == "ACTIVE" && l.at("slots").is_array() && l.at("slots").size() == 5,
            // Require an active registration in the exact current slot generation.
            "GRANT_INACTIVE");
    // Locate the grant's selected device slot in the current license.
    auto slot = integer(g.at("slot"));
    // Read the slot that must still point to this exact grant and generation.
    const auto &s = l.at("slots").at(slot);
    fields(s, {"slot", "generation", "grant_id_or_null", "reusable_after"});
    // Compute the grant ID from its body; do not trust a label supplied by the browser.
    auto id = object_hash("DeviceGrant", g);
    require(integer(s.at("slot")) == slot && s.at("generation") == g.at("generation") &&
                s.at("grant_id_or_null") == hex(id),
            // Require an active registration in the exact current slot generation.
            "GRANT_INACTIVE");
    // Compare registration time with the signed grant window and evidence block time.
    auto registered = integer(r.at("registered_at"));
    require(integer(g.at("not_before")) <= registered && registered < integer(g.at("expires_at")) &&
                registered <= integer(b.at("header").at("time")),
            // Check the grant's supported scope, slot, generations, and time structure.
            "INVALID_GRANT");
    // Decode the owner signature stored alongside the registered grant.
    auto signature = unhex(r.at("owner_signature"));
    require(recover_address(signature, grant_digest(deployment_, id)) == g.at("owner"),
            // Recover the signer and compare it with the recorded owner.
            "OWNER_SIGNATURE_INVALID");
}
// Apply newer known license facts before accepting an older offline capability.
void Activation::validate_latest(const Json &g)
{
    // Without newer accepted facts, there is no additional revocation snapshot to compare.
    if (state_.at("latest").is_null())
        return;
    const auto &l = state_.at("latest").at("license");
    // Facts about a different token do not establish revocation of this grant.
    if (l.at("token_id") != g.at("license_ref").at("token_id"))
        return;
    // A burned or migrated license cannot authorize a new run here.
    require(l.at("status") == "ACTIVE", "LICENSE_INACTIVE");
    require(l.at("owner") == g.at("owner") && l.at("ownership_epoch") == g.at("ownership_epoch") &&
                l.at("authorization_epoch") == g.at("authorization_epoch"),
            // New ownership or authorization versions retire old grants.
            "OWNER_OR_EPOCH_MISMATCH");
    // Read the slot that must still point to this exact grant and generation.
    const auto &s = l.at("slots").at(integer(g.at("slot")));
    require(s.at("grant_id_or_null") == hex(object_hash("DeviceGrant", g)) &&
                s.at("generation") == g.at("generation"),
            // Require an active registration in the exact current slot generation.
            "GRANT_INACTIVE");
}
// Check history continuity and remember newly verified state, including revocations.
void Activation::accept_header(const Json &bundle)
{
    // Ask the local node to confirm that this header extends the accepted history.
    node_->check_history(state_.at("highest_header"), bundle.at("header"));
    // Remember the accepted block identity to detect a later rollback or branch switch.
    state_["highest_header"] = bundle.at("header");
    // Keep the freshest authenticated license/slot facts, even if a later grant step fails.
    state_["latest"] = bundle;
    // Keep this time high-water mark for the next save and restart.
    state_["max_time"] = std::to_string(
        std::max(integer(state_.at("max_time")), integer(bundle.at("header").at("time"))));
    if (!state_.at("capability").is_null())
    {
        try
        {
            // Apply known revocations or epoch changes before allowing this older grant to run.
            validate_latest(state_.at("bundle").at("grant").at("grant"));
        }
        catch (const std::exception &e)
        {
            // Latch a known invalidation into saved state; restarting must not erase it.
            state_["invalidated"] = true;
            // Preserve the reason so the next startup can explain the locked state.
            state_["last_reason"] = e.what();
            // Remember whether this run answered its fresh device-key challenge.
            run_proved_ = false;
        }
    }
    save();
}
// Build the deterministic run capability from verified facts, then commit it safely.
void Activation::derive(const Json &bundle)
{
    validate_snapshot(bundle);
    const auto &g = bundle.at("grant").at("grant");
    // Compare local protected time with the block timestamp used by this evidence.
    auto time = now(), evidenceTime = integer(bundle.at("header").at("time"));
    // Fresh derivation needs fresh evidence; saved offline use follows its own expiry.
    require(evidenceTime <= time && time < plus(evidenceTime, 300), "STALE_EVIDENCE");
    // The capability may start only after the grant, registration, and evidence all exist.
    auto first = std::max({integer(g.at("not_before")),
                           integer(bundle.at("grant").at("registered_at")), evidenceTime});
    // Use the earlier deadline: the grant expiry or 24 hours after this evidence block.
    auto expires = std::min(integer(g.at("expires_at")), plus(evidenceTime, 86400));
    // The right edge is exclusive: reaching the deadline is already too late.
    require(first <= time && time < expires, "EXPIRED");
    // Build the run capability locally from checked facts; no website issues this object.
    Json capability{{"version", "0.2"},
                    // Identify the license by profile, registry, and token together.
                    {"license_ref", g.at("license_ref")},
                    // Commit to the exact rights manifest; a similar title is not the same rights document.
                    {"rights_hash", g.at("rights_hash")},
                    // Name the canonical DeviceGrant body by its domain-separated hash.
                    {"grant_id", hex(object_hash("DeviceGrant", g))},
                    // Retire grants created for an earlier owner version.
                    {"ownership_epoch", g.at("ownership_epoch")},
                    // Retire all earlier device authorizations without changing the NFT owner.
                    {"authorization_epoch", g.at("authorization_epoch")},
                    // Bind the grant or capability to the device public key, never its secret.
                    {"device_key", g.at("device_key")},
                    // This MVP grants run permission only.
                    {"scope", g.at("scope")},
                    // Record which evidence block supports this capability.
                    {"evidence_block_id", bundle.at("header").at("hash")},
                    // Earliest permitted use, in absolute integer seconds.
                    {"not_before", std::to_string(first)},
                    // Absolute exclusive deadline; reopening the game never adds time to this value.
                    {"expires_at", std::to_string(expires)},
                    // Suggest when to refresh evidence; this is not the offline expiry itself.
                    {"refresh_after", std::to_string(std::min(expires, plus(evidenceTime, 300)))}};
    // Cancellation and the final authorization commit have one linearization point.
    // Verified revocations accepted earlier remain effective even if this commit is cancelled.
    // Hold the acceptance lock while cancellation and commit must agree on one order.
    std::lock_guard<std::mutex> acceptance(acceptance_mutex_);
    // Do not commit a result after its cancellation generation has changed.
    require(!cancelled(), "CANCELLED");
    // Save the evidence that explains exactly why this capability was derived.
    state_["bundle"] = bundle;
    // Store the derived capability together with that evidence.
    state_["capability"] = capability;
    // Clear the invalidation latch only while accepting a newly checked capability.
    state_["invalidated"] = false;
    state_["last_reason"] = "";
    // Prove possession of the capability's device key before marking this process usable.
    prove_run();
    save();
}
// Answer a fresh, one-use challenge with this device key for this game session.
void Activation::prove_run()
{
    // Give this process a fresh random challenge rather than reusing yesterday's answer.
    auto challenge = random_bytes(32);
    // Bind the fresh challenge to this capability and the game audience.
    Json proof{{"kind", "RunProof"},
               {"version", "0.2"},
               {"capability_id", hex(object_hash("LocalCapability", state_.at("capability")))},
               {"audience", "ogo.blocks"},
               {"challenge", hex(challenge)}};
    auto digest = object_hash("RunProof", proof);
    // Sign this digest with the device key; the NFT owner's wallet key stays elsewhere.
    auto signature = sign(secret_, digest);
    require(recover_address(signature, digest) ==
                key_address(unhex(state_.at("capability").at("device_key").at("public_key"))),
            // Require proof tied to this device key and the expected run challenge.
            "DEVICE_PROOF_INVALID");
    // Neither challenge nor signature is exposed for a second acceptance.
    // Wipe this temporary secret buffer when its useful job is finished.
    OPENSSL_cleanse(challenge.data(), challenge.size());
    // Remember whether this run answered its fresh device-key challenge.
    run_proved_ = true;
}
// Recheck saved bytes and original expiry; restarting does not buy more time.
Json Activation::load_cached()
{
    // Look for the saved state belonging to this device-key profile.
    auto path = directory_ / "state.json";
    // A first launch needs an owner-authorized grant before gameplay can begin.
    if (!std::filesystem::exists(path))
        return Json{{"state", "needs_wallet"}, {"reason", "首次启动，需要连接钱包验证"}};
    auto bytes = protected_read(path);
    // Parse the saved body/signature envelope after the storage layer reads it.
    auto envelope = parse(std::string(bytes.begin(), bytes.end()));
    fields(envelope, {"body", "signature"});
    const auto &body = envelope.at("body");
    fields(body, {"format", "deployment_hash", "highest_header", "max_time", "invalidated",
                  "bundle", "latest", "capability", "last_reason"});
    require(body.at("format") == "local-state-0.1" &&
                body.at("deployment_hash") == state_.at("deployment_hash"),
            // Keep this object inside the pinned game, registry, and profile domain.
            "DOMAIN_MISMATCH");
    require(recover_address(unhex(envelope.at("signature")), object_hash("LocalState", body)) ==
                key_address(public_key(secret_)),
            // Verify the saved cache signature before trusting its contents.
            "CACHE_INTEGRITY_FAILED");
    // Adopt the cached body only after its device signature and deployment binding pass.
    state_ = body;
    integer(state_.at("max_time"));
    if (state_.at("capability").is_null())
        return Json{{"state", "needs_wallet"}, {"reason", "没有已完成的设备激活"}};
    // Recheck stored Merkle proofs offline instead of trusting a cached valid flag.
    verify_bundle(deployment_, state_.at("bundle"));
    validate_snapshot(state_.at("bundle"));
    if (!state_.at("latest").is_null())
        // Recheck stored Merkle proofs offline instead of trusting a cached valid flag.
        verify_bundle(deployment_, state_.at("latest"));
    const auto &g = state_.at("bundle").at("grant").at("grant");
    validate_latest(g);
    const auto &b = state_.at("bundle");
    auto time = integer(b.at("header").at("time"));
    // Use the earlier deadline: the grant expiry or 24 hours after this evidence block.
    auto expires = std::min(integer(g.at("expires_at")), plus(time, 86400));
    // Reconstruct the capability from the original saved evidence, with its original deadline.
    Json expected{{"version", "0.2"},
                  // Identify the license by profile, registry, and token together.
                  {"license_ref", g.at("license_ref")},
                  // Commit to the exact rights manifest; a similar title is not the same rights document.
                  {"rights_hash", g.at("rights_hash")},
                  // Name the canonical DeviceGrant body by its domain-separated hash.
                  {"grant_id", hex(object_hash("DeviceGrant", g))},
                  // Retire grants created for an earlier owner version.
                  {"ownership_epoch", g.at("ownership_epoch")},
                  // Retire all earlier device authorizations without changing the NFT owner.
                  {"authorization_epoch", g.at("authorization_epoch")},
                  // Bind the grant or capability to the device public key, never its secret.
                  {"device_key", g.at("device_key")},
                  // This MVP grants run permission only.
                  {"scope", g.at("scope")},
                  // Record which evidence block supports this capability.
                  {"evidence_block_id", b.at("header").at("hash")},
                  // Earliest permitted use, in absolute integer seconds.
                  {"not_before",
                   std::to_string(std::max({integer(g.at("not_before")),
                                            integer(b.at("grant").at("registered_at")), time}))},
                  // Absolute exclusive deadline; reopening the game never adds time to this value.
                  {"expires_at", std::to_string(expires)},
                  // Suggest when to refresh evidence; this is not the offline expiry itself.
                  {"refresh_after", std::to_string(std::min(expires, plus(time, 300)))}};
    // Rebuild the expected capability and compare every committed field.
    require(expected == state_.at("capability"), "CAPABILITY_MISMATCH");
    if (state_.at("invalidated").get<bool>())
        return Json{{"state", "needs_wallet"}, {"reason", state_.at("last_reason")}};
    // Reopening the game after this absolute deadline requires fresh verification.
    if (now() >= expires)
        return Json{{"state", "expired"}, {"reason", "离线凭证已到期，需要重新验证"}};
    // Do not start before the capability's permitted time interval begins.
    require(now() >= integer(expected.at("not_before")), "NOT_YET_VALID");
    // Prove possession of the capability's device key before marking this process usable.
    prove_run();
    save();
    return status();
}
// Fetch fresh evidence and derive again if the registered device grant still qualifies.
Json Activation::refresh()
{
    if (state_.at("capability").is_null())
        return Json{{"state", "needs_wallet"}, {"reason", "没有本地设备授权"}};
    auto token = state_.at("capability").at("license_ref").at("token_id").get<std::string>();
    auto id = state_.at("capability").at("grant_id").get<std::string>();
    // Fetch block-consistent public facts and proofs for this license and optional grant.
    auto bundle = node_->bundle(token, id);
    // Accept verified newer facts before trying to derive or prepare fresh permission.
    accept_header(bundle);
    validate_snapshot(bundle);
    if (now() >= integer(bundle.at("grant").at("grant").at("expires_at")))
        return Json{{"state", "needs_wallet"}, {"reason", "设备授权已到期，需要持有人重新签名"}};
    // Derive a capability only after evidence, ownership, signature, time, and cancellation checks.
    derive(bundle);
    return status();
}
// Verify ownership, find a usable slot, and prepare the exact grant the owner will sign.
Json Activation::prepare_grant(const std::string &owner, const std::string &token)
{
    check_address(Json(owner));
    uint256(token);
    // Fetch block-consistent public facts and proofs for this license and optional grant.
    auto bundle = node_->bundle(token);
    // Accept verified newer facts before trying to derive or prepare fresh permission.
    accept_header(bundle);
    const auto &l = bundle.at("license");
    // New ownership or authorization versions retire old grants.
    require(l.at("status") == "ACTIVE" && l.at("owner") == owner, "OWNER_OR_EPOCH_MISMATCH");
    auto chainTime = integer(bundle.at("header").at("time"));
    // Fresh derivation needs fresh evidence; saved offline use follows its own expiry.
    require(chainTime <= now() && now() < plus(chainTime, 300), "STALE_EVIDENCE");
    // Use -1 as the explicit no-slot-found marker.
    int selected = -1;
    // Remember the chosen slot's previous generation before incrementing it.
    uint64_t generation = 0;
    // Inspect at most the five device slots supported by this development policy.
    for (size_t i = 0; i < 5; ++i)
    {
        // Inspect this candidate slot's cooldown, current grant, and generation.
        const auto &s = l.at("slots").at(i);
        // Respect the slot cooldown before considering it for a new device grant.
        if (integer(s.at("reusable_after")) > chainTime)
            continue;
        // An empty slot is immediately eligible once its cooldown has passed.
        bool available = s.at("grant_id_or_null").is_null();
        if (!available)
        {
            // For an occupied slot, read its actual grant expiry before deciding it can be reused.
            auto existing = node_->bundle(token, s.at("grant_id_or_null").get<std::string>());
            available = integer(existing.at("grant").at("grant").at("expires_at")) <= chainTime;
        }
        if (available)
        {
            selected = int(i);
            // Carry forward this slot's generation so the new registration cannot revive an old grant.
            generation = integer(s.at("generation"));
            break;
        }
    }
    // Find a genuinely reusable device slot instead of exceeding the quota.
    require(selected >= 0 && generation < UINT64_MAX, "SLOT_UNAVAILABLE");
    // Do not commit a result after its cancellation generation has changed.
    require(!cancelled(), "CANCELLED");
    // Prepare the exact owner-signable grant; completing activation must match this body.
    pending_ = Json{
        {"version", "0.2"},
        // Identify the license by profile, registry, and token together.
        {"license_ref", Json{{"profile_hash", deployment_.at("profile_hash")},
                             {"registry_id", deployment_.at("registry")},
                             {"token_id", token}}},
        // Commit to the exact rights manifest; a similar title is not the same rights document.
        {"rights_hash", deployment_.at("rights_hash")},
        {"owner", owner},
        // Retire grants created for an earlier owner version.
        {"ownership_epoch", l.at("ownership_epoch")},
        // Retire all earlier device authorizations without changing the NFT owner.
        {"authorization_epoch", l.at("authorization_epoch")},
        {"slot", std::to_string(selected)},
        {"generation", std::to_string(generation + 1)},
        // Bind the grant or capability to the device public key, never its secret.
        {"device_key", Json{{"scheme", "secp256k1"}, {"public_key", hex(public_key(secret_))}}},
        {"subject", Json{{"role", "OWNER"}, {"player_key_or_null", nullptr}}},
        // This MVP grants run permission only.
        {"scope", Json::array({"run"})},
        // Earliest permitted use, in absolute integer seconds.
        {"not_before", std::to_string(chainTime)},
        // Absolute exclusive deadline; reopening the game never adds time to this value.
        {"expires_at", std::to_string(plus(chainTime, 2592000))}};
    validate_grant(pending_);
    auto id = hex(object_hash("DeviceGrant", pending_));
    // Prove this device holds the key named in the grant before asking the owner to authorize it.
    auto deviceProof =
        sign(secret_,
             object_hash("RegisterProof",
                         Json{{"audience", "ogo.blocks"}, {"grant_id", id}, {"version", "0.2"}}));
    return Json{{"state", "sign"},
                {"grant", pending_},
                // Name the canonical DeviceGrant body by its domain-separated hash.
                {"grant_id", id},
                {"device_proof", hex(deviceProof)}};
}
// Match the submitted transaction to the pending grant and verify it independently.
Json Activation::finish_activation(const std::string &hash)
{
    // A transaction can only finish the grant that this session prepared.
    require(!pending_.is_null(), "NO_PENDING_GRANT");
    // A submitted hash is not success: require an executed transaction to this registry.
    node_->verify_receipt(hash);
    auto token = pending_.at("license_ref").at("token_id").get<std::string>();
    auto id = hex(object_hash("DeviceGrant", pending_));
    // Fetch block-consistent public facts and proofs for this license and optional grant.
    auto bundle = node_->bundle(token, id);
    // Accept verified newer facts before trying to derive or prepare fresh permission.
    accept_header(bundle);
    // Rebuild the expected capability and compare every committed field.
    require(bundle.at("grant").at("grant") == pending_, "CAPABILITY_MISMATCH");
    // Derive a capability only after evidence, ownership, signature, time, and cancellation checks.
    derive(bundle);
    // Consume the prepared grant so it cannot be finished again as another pending request.
    pending_ = nullptr;
    return status();
}
// Evaluate current local run permission; this does not contact a wallet or renew expiry.
bool Activation::allowed()
{
    try
    {
        // Remember whether this run answered its fresh device-key challenge.
        if (!run_proved_ || state_.at("capability").is_null() ||
            state_.at("invalidated").get<bool>())
            return false;
        // Evaluate permission against protected local time without making an RPC request.
        auto time = now();
        // Read the accepted capability's absolute time window.
        const auto &cap = state_.at("capability");
        // Apply known revocations or epoch changes before allowing this older grant to run.
        validate_latest(state_.at("bundle").at("grant").at("grant"));
        if (time < integer(cap.at("not_before")) || time >= integer(cap.at("expires_at")))
        {
            // The right edge is exclusive: reaching the deadline is already too late.
            last_error_ = "EXPIRED";
            return false;
        }
        // Rate-limit persisted time updates so ordinary gameplay does not write on every input.
        if (std::chrono::steady_clock::now() - last_saved_ >= std::chrono::seconds(15))
            save();
        // Clear an old transient error only after this permission check succeeds.
        last_error_.clear();
        return true;
    }
    catch (const std::exception &e)
    {
        // Keep the actual failed check available to the UI; a failure leaves gameplay locked.
        last_error_ = e.what();
        return false;
    }
}
// Package permission and remaining time for display, keeping failures visible.
Json Activation::status()
{
    bool valid = allowed();
    Json result{{"state", valid ? "valid" : "needs_wallet"},
                {"reason", last_error_},
                {"mode", "本地开发链：自运行节点信任，非生产最终性"}};
    if (!state_.at("capability").is_null())
    {
        // Read the accepted capability's absolute time window.
        const auto &cap = state_.at("capability");
        auto expires = integer(cap.at("expires_at"));
        uint64_t time = integer(state_.at("max_time"));
        result["expires_at"] = cap.at("expires_at");
        result["remaining"] = std::to_string(valid && expires > time ? expires - time : 0);
        result["token_id"] = cap.at("license_ref").at("token_id");
        result["owner"] = state_.at("bundle").at("grant").at("grant").at("owner");
        result["grant_expires_at"] = state_.at("bundle").at("grant").at("grant").at("expires_at");
        if (!valid && time >= expires)
            result["state"] = "expired";
    }
    if (state_.at("invalidated").get<bool>())
        result["reason"] = state_.at("last_reason");
    return result;
}
// Give this task a new generation so later cancellation can identify stale results.
void Activation::begin_operation()
{
    // Hold the acceptance lock while cancellation and commit must agree on one order.
    std::lock_guard<std::mutex> guard(acceptance_mutex_);
    // Capture the generation owned by this verification operation.
    active_generation_ = generation_.fetch_add(1) + 1;
}
// Advance the cancellation generation under the same lock used for final acceptance.
void Activation::request_cancel()
{
    // Hold the acceptance lock while cancellation and commit must agree on one order.
    std::lock_guard<std::mutex> guard(acceptance_mutex_);
    // Advance the generation so unfinished work cannot commit under an older request.
    generation_.fetch_add(1);
}
// Compare the task generation with the latest cancellation generation.
bool Activation::cancelled() const
{
    return generation_.load() != active_generation_;
}
// Forget an unfinished signing request without undoing any real chain transaction.
void Activation::clear_pending()
{
    // Consume the prepared grant so it cannot be finished again as another pending request.
    pending_ = nullptr;
}
// Record the latest used time before writing a final cache snapshot.
void Activation::flush_state()
{
    now();
    save();
}
}
