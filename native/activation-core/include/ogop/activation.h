// SPDX-License-Identifier: Apache-2.0
// Public declarations for the current local activation backend.
// The game owns this object; display scripts never get a writable unlock switch.

// Read this header once per compilation unit, even when several files include it.
#pragma once
// Bring in hashing or signature helpers; gameplay randomness is not used for keys.
#include "crypto.h"
// Make these declarations available to the module below.
#include "evidence.h"
// Measure wall-clock seconds and monotonic elapsed time separately.
#include <chrono>
// Let cancellation generations cross worker/main-thread boundaries safely.
#include <atomic>
// Serialize cancellation with the final acceptance of a verified capability.
#include <mutex>

// Group these names together so they do not collide with unrelated game code.
namespace ogop
{
// Own this profile's device key, evidence cache, capability, and local permission decisions.
class Activation
{
    Json deployment_, state_, pending_;
    // Keep this local profile's storage path separate from the other test profiles.
    std::filesystem::path directory_;
    // Own the local device secret; it never belongs in a browser message.
    Secret secret_{};
    // Own the explicitly local evidence source used by this development backend.
    std::unique_ptr<LocalNode> node_;
    // Keep the session start point and last cache-save point on the monotonic clock.
    std::chrono::steady_clock::time_point started_, last_saved_;
    // Anchor session time so restarting or a backwards clock cannot casually add time.
    uint64_t session_time_ = 0;
    // Record whether this session completed its device-key possession challenge.
    bool run_proved_ = false;
    // Keep the named failure available to the display instead of losing its cause.
    std::string last_error_;
    // Serialize cancellation with the final authorization commit.
    std::mutex acceptance_mutex_;
    // Advance this atomic counter when old async results must stop being accepted.
    std::atomic<uint64_t> generation_{0};
    // Remember which cancellation generation belongs to the current job.
    uint64_t active_generation_ = 0;
    // Sign the cache body and write it through the platform storage helper.
    void save();
    // Combine wall time, monotonic elapsed time, and saved high-water marks.
    uint64_t now();
    // Check that this grant belongs to the pinned game, policy, and local device key.
    void validate_grant(const Json &grant);
    // Connect the license, active grant, slot generation, epochs, and owner signature.
    void validate_snapshot(const Json &bundle);
    // Apply newer known license facts before accepting an older offline capability.
    void validate_latest(const Json &grant);
    // Check history continuity and remember newly verified state, including revocations.
    void accept_header(const Json &bundle);
    // Build the deterministic run capability from verified facts, then commit it safely.
    void derive(const Json &bundle);
    // Answer a fresh, one-use challenge with this device key for this game session.
    void prove_run();

  public:
    // Load the pinned deployment, open this profile's device key, and prepare local state.
    explicit Activation(const std::filesystem::path &directory);
    // Load the pinned deployment, open this profile's device key, and prepare local state.
    ~Activation();
    // Recheck saved bytes and original expiry; restarting does not buy more time.
    Json load_cached();
    // Fetch fresh evidence and derive again if the registered device grant still qualifies.
    Json refresh();
    // Verify ownership, find a usable slot, and prepare the exact grant the owner will sign.
    Json prepare_grant(const std::string &owner, const std::string &token_id);
    // Match the submitted transaction to the pending grant and verify it independently.
    Json finish_activation(const std::string &tx_hash);
    // Evaluate current local run permission; this does not contact a wallet or renew expiry.
    bool allowed();
    // Package permission and remaining time for display, keeping failures visible.
    Json status();
    // Give this task a new generation so later cancellation can identify stale results.
    void begin_operation();
    // Advance the cancellation generation under the same lock used for final acceptance.
    void request_cancel();
    // Compare the task generation with the latest cancellation generation.
    bool cancelled() const;
    // Forget an unfinished signing request without undoing any real chain transaction.
    void clear_pending();
    // Record the latest used time before writing a final cache snapshot.
    void flush_state();
};
}
