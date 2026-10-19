// SPDX-License-Identifier: Apache-2.0
// The native session owns both the live board and the activation backend.
// Scripts can request actions and read snapshots; they cannot set an authorized flag.

// Read this header once per compilation unit, even when several files include it.
#pragma once
// Bring in the license-activation types used at this boundary.
#include "ogop/activation.h"
// Expose a reference-counted native session that scripts can hold safely.
#include <godot_cpp/classes/ref_counted.hpp>
// Use Godot's seeded RNG for piece bags; it does not create cryptographic keys.
#include <godot_cpp/classes/random_number_generator.hpp>
// Return named game/status values in Godot Dictionary snapshots.
#include <godot_cpp/variant/dictionary.hpp>
// Return board rows, queues, and events as Godot Array values.
#include <godot_cpp/variant/array.hpp>
// Keep a piece queue that efficiently removes the next item from its front.
#include <deque>
// Own the result of one asynchronous verification job.
#include <future>
// Use variable-size byte buffers, board rows, and shape matrices.
#include <vector>

// Group these names together so they do not collide with unrelated game code.
namespace godot
{
// Keep authoritative game progression and its verifier in the same native object.
class AuthorizedGameSession : public RefCounted
{
    // Tell Godot this class's name and base type so its binding machinery can find it.
    GDCLASS(AuthorizedGameSession, RefCounted)
    // Give this frequently used type a short local name.
    using Matrix = std::vector<std::vector<int>>;
    // Keep these related fields together as one small data record.
    struct Piece
    {
        int type = -1, x = 0, y = -1, rotation = 0;
        Matrix matrix;
    };
    // Own the activation backend; scripts never receive its secret or mutable permission state.
    std::unique_ptr<ogop::Activation> auth_;
    // Keep the mailbox for one background job; collect it before starting another.
    std::future<ogop::Json> operation_;
    // Remember which operation is in flight so its result is handled correctly.
    std::string operation_kind_;
    // Remember that shutdown has begun and reject new work after closing.
    bool closed_ = false;
    ogop::Json last_auth_{{"state", "needs_wallet"}, {"reason", "尚未初始化原生模块"}};
    // Shuffle gameplay pieces with the seeded game RNG; cryptographic keys use another RNG.
    Ref<RandomNumberGenerator> rng_;
    // Store the real 20-by-10 board; zero means empty and 1..7 name the piece colors.
    std::vector<std::vector<int>> board_;
    // Keep the upcoming piece types in the order they will enter the board.
    std::deque<int> queue_;
    // Keep one shuffled copy of each piece type until this seven-bag is exhausted.
    std::vector<int> bag_;
    Piece active_;
    // Track this round's gameplay phase separately from license validity.
    std::string status_ = "ready";
    // Keep the held piece type; a negative value means the hold slot is empty.
    int held_ = -1, level_ = 1, lock_resets_ = 0;
    // Allow at most one hold swap before the current piece locks.
    bool can_hold_ = true;
    // Keep score and related round counters in the authoritative game state.
    int64_t score_ = 0, lines_ = 0, pieces_ = 0, revision_ = 0;
    // Remember the round seed so the same setup can reproduce the piece sequence.
    uint64_t seed_ = 1;
    // Accumulate gravity and lock time without sleeping inside the game loop.
    double fall_elapsed_ = 0, lock_elapsed_ = 0;
    // Queue small notifications for the UI without giving it write access to the board.
    Array events_;
    // The gameplay checkpoint: only a ready, currently allowed backend can advance the board.
    bool gate();
    // Clear the current round and reset its timers, score, queue, and random sequence.
    void reset(uint64_t seed);
    // Refill upcoming pieces using shuffled bags with one of each of the seven types.
    void fill_queue();
    // Place the next piece above the visible board and detect a blocked entrance.
    void spawn(int type = -1);
    // Check wall, floor, and occupied-cell collisions before committing a piece position.
    bool fits(const Piece &piece, int dx = 0, int dy = 0, const Matrix *matrix = nullptr) const;
    // Ask whether moving the active piece down one row would collide.
    bool grounded() const;
    // Compute the current gravity delay while retaining the minimum speed limit.
    double fall_interval() const;
    // Commit cells, clear full rows, update the score, and spawn the next piece.
    void lock_piece();
    // Queue a small gameplay notification for the UI and bump the display revision.
    void event(const String &kind, const Dictionary &data = Dictionary());
    // Allow a bounded lock-delay reset after a move on the floor.
    void reset_lock(bool grounded);
    // Return the occupied-cell matrix for one of the seven tetromino types.
    static Matrix shape(int type);
    // Convert a backend JSON result into the Godot Dictionary used by the UI.
    static Dictionary dictionary(const ogop::Json &json);
    bool launch(const std::string &kind, const std::string &first = "",
                const std::string &second = "");

  protected:
    // Register the methods scripts may call; unregistered internals stay out of that API.
    static void _bind_methods();

  public:
    // Create the random source and an initial empty board.
    AuthorizedGameSession();
    // Create the random source and an initial empty board.
    ~AuthorizedGameSession();
    // Start cache restoration in the background and report whether that job was accepted.
    bool initialize(const String &directory);
    // Request fresh evidence through the session's single-job launcher.
    bool request_refresh();
    // Verify ownership, find a usable slot, and prepare the exact grant the owner will sign.
    bool prepare_grant(const String &owner, const String &token_id);
    // Match the submitted transaction to the pending grant and verify it independently.
    bool finish_activation(const String &tx_hash);
    // Invalidate pending acceptance without racing startup or undoing submitted transactions.
    void cancel_pending();
    // Close owned resources and allow the helper process to finish.
    Dictionary shutdown();
    // Pick up a completed worker result without blocking the game loop.
    Dictionary poll_operation();
    // Describe current permission without touching backend state owned by a live worker.
    Dictionary auth_status();
    // Start a round through the relevant game state checks.
    bool start(int64_t seed);
    // Pause progression while keeping the current board in memory.
    bool pause();
    // Resume only through the normal state and authorization checks.
    bool resume();
    // Try a one-column move, then update lock timing and the display revision.
    bool move(int direction);
    // Rotate the shape and try the rotation-system kick offsets in order.
    bool rotate(int direction);
    // Move down one row when possible and award the soft-drop point.
    bool soft_drop();
    // Move straight to the landing row, score the distance, and lock the piece.
    bool hard_drop();
    // Swap with the hold slot once per falling piece.
    bool hold();
    // Advance gravity and lock timers through the native authorization gate.
    void advance(double milliseconds);
    // Find the landing row for the preview without changing the live piece.
    int ghost_y() const;
    // Return a display snapshot rather than a writable handle to the live board.
    Dictionary snapshot() const;
    // Hand queued notifications to the caller and empty the queue.
    Array drain_events();
};
}
