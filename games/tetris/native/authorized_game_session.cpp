// SPDX-License-Identifier: Apache-2.0
// THE GAME SESSION: real Tetris rules meet the native authorization gate.
// Reading route: initialize() -> gate() -> start()/move()/advance() -> snapshot().
// Every normal gameplay entry checks the gate; modifying the program remains outside this guarantee.

// Make these declarations available to the module below.
#include "authorized_game_session.h"
// Turn backend JSON reports into engine-readable values.
#include <godot_cpp/classes/json.hpp>
// Register this class and its callable methods with Godot.
#include <godot_cpp/core/class_db.hpp>
// Use collection helpers such as copy, transform, min/max, and swap.
#include <algorithm>
// Use fixed-size records for keys or rotation-kick offsets.
#include <array>
// Compute the level-based gravity interval.
#include <cmath>
// Look up trie nodes or rotation transitions by their keys.
#include <map>

// Group these names together so they do not collide with unrelated game code.
namespace godot
{
// Map native piece numbers 0..6 to the letters used by the presentation layer.
static const char *NAMES[] = {"I", "J", "L", "O", "S", "T", "Z"};
// Convert Godot UTF-8 text into a standard C++ string for the backend.
static std::string native(const String &s)
{
    return std::string(s.utf8().get_data());
}
// Convert a backend JSON result into the Godot Dictionary used by the UI.
Dictionary AuthorizedGameSession::dictionary(const ogop::Json &value)
{
    // Convert a backend report into a Godot-readable display value.
    return JSON::parse_string(String::utf8(value.dump().c_str()));
}
// Register the methods scripts may call; unregistered internals stay out of that API.
void AuthorizedGameSession::_bind_methods()
{
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("initialize", "directory"), &AuthorizedGameSession::initialize);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("request_refresh"), &AuthorizedGameSession::request_refresh);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("prepare_grant", "owner", "token_id"),
                         &AuthorizedGameSession::prepare_grant);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("finish_activation", "tx_hash"),
                         &AuthorizedGameSession::finish_activation);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("cancel_pending"), &AuthorizedGameSession::cancel_pending);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("shutdown"), &AuthorizedGameSession::shutdown);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("poll_operation"), &AuthorizedGameSession::poll_operation);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("auth_status"), &AuthorizedGameSession::auth_status);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("start", "seed"), &AuthorizedGameSession::start);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("pause"), &AuthorizedGameSession::pause);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("resume"), &AuthorizedGameSession::resume);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("move", "direction"), &AuthorizedGameSession::move);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("rotate", "direction"), &AuthorizedGameSession::rotate);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("soft_drop"), &AuthorizedGameSession::soft_drop);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("hard_drop"), &AuthorizedGameSession::hard_drop);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("hold"), &AuthorizedGameSession::hold);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("advance", "milliseconds"), &AuthorizedGameSession::advance);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("ghost_y"), &AuthorizedGameSession::ghost_y);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("snapshot"), &AuthorizedGameSession::snapshot);
    // Expose this native method to GDScript under the exact registered name.
    ClassDB::bind_method(D_METHOD("drain_events"), &AuthorizedGameSession::drain_events);
}
// Create the random source and an initial empty board.
AuthorizedGameSession::AuthorizedGameSession()
{
    rng_.instantiate();
    reset(1);
}
// Wait for owned background work before releasing the session object.
AuthorizedGameSession::~AuthorizedGameSession()
{
    // Check whether a background result still owns the backend before continuing.
    if (operation_.valid())
        // Join owned work before destroying state that the worker may still use.
        operation_.wait();
}
// Start cache restoration in the background and report whether that job was accepted.
bool AuthorizedGameSession::initialize(const String &directory)
{
    // Check whether a background result still owns the backend before continuing.
    if (closed_ || operation_.valid() || auth_)
        return false;
    // Copy the storage path before sending it to the background worker.
    auto path = native(directory);
    // Remember the worker phase so startup and later cancellations are handled correctly.
    operation_kind_ = "startup";
    // Do the slow verification work on the owned worker instead of stalling every game frame.
    operation_ = std::async(std::launch::async,
                            [this, path]
                            {
                                try
                                {
                                    auth_ = std::make_unique<ogop::Activation>(
                                        std::filesystem::u8path(path));
                                    return auth_->load_cached();
                                }
                                catch (const std::exception &e)
                                {
                                    return ogop::Json{{"state", "error"}, {"reason", e.what()}};
                                }
                            });
    return true;
}
// Start one authorization job at a time and pause board progression while it runs.
bool AuthorizedGameSession::launch(const std::string &kind, const std::string &first,
                                   const std::string &second)
{
    // Check whether a background result still owns the backend before continuing.
    if (closed_ || operation_.valid() || !auth_)
        return false;
    pause();
    // Attach a new cancellation generation to this verification job.
    auth_->begin_operation();
    // Remember the worker phase so startup and later cancellations are handled correctly.
    operation_kind_ = kind;
    // Do the slow verification work on the owned worker instead of stalling every game frame.
    operation_ = std::async(std::launch::async,
                            [this, kind, first, second]
                            {
                                try
                                {
                                    // Reuse an existing owner grant when fresh evidence is enough.
                                    if (kind == "refresh")
                                        return auth_->refresh();
                                    // Prepare an owner-signable grant for the selected license and device key.
                                    if (kind == "prepare")
                                        return auth_->prepare_grant(first, second);
                                    // Complete only the grant this session already prepared.
                                    return auth_->finish_activation(first);
                                }
                                catch (const std::exception &e)
                                {
                                    return ogop::Json{{"state", "error"}, {"reason", e.what()}};
                                }
                            });
    return true;
}
// Request fresh evidence through the session's single-job launcher.
bool AuthorizedGameSession::request_refresh()
{
    return launch("refresh");
}
// Verify ownership, find a usable slot, and prepare the exact grant the owner will sign.
bool AuthorizedGameSession::prepare_grant(const String &owner, const String &token)
{
    return launch("prepare", native(owner), native(token));
}
// Match the submitted transaction to the pending grant and verify it independently.
bool AuthorizedGameSession::finish_activation(const String &hash)
{
    return launch("finish", native(hash));
}
// Invalidate pending acceptance without racing startup or undoing submitted transactions.
void AuthorizedGameSession::cancel_pending()
{
    // During startup the worker may still be constructing auth_; never race that pointer.
    // Check whether a background result still owns the backend before continuing.
    if (operation_.valid() && operation_kind_ == "startup")
        return;
    // Use the backend only after startup has created it and no worker owns it.
    if (auth_)
    {
        auth_->request_cancel();
        // Check whether a background result still owns the backend before continuing.
        if (!operation_.valid())
            auth_->clear_pending();
    }
}
// Cancel unfinished acceptance, collect the worker, and save the final local state.
Dictionary AuthorizedGameSession::shutdown()
{
    // Once closing begins, refuse another shutdown or new authorization work.
    if (closed_)
        return dictionary(ogop::Json{{"state", "closed"}});
    closed_ = true;
    try
    {
        cancel_pending();
        // Check whether a background result still owns the backend before continuing.
        if (operation_.valid())
            // Collect the worker result once; the future is consumed by this read.
            operation_.get();
        operation_kind_.clear();
        // Use the backend only after startup has created it and no worker owns it.
        if (auth_)
            auth_->flush_state();
        return dictionary(ogop::Json{{"state", "closed"}});
    }
    catch (const std::exception &e)
    {
        return dictionary(ogop::Json{{"state", "error"}, {"reason", e.what()}});
    }
}
// Pick up a completed worker result without blocking the game loop.
Dictionary AuthorizedGameSession::poll_operation()
{
    // Check whether a background result still owns the backend before continuing.
    if (!operation_.valid())
        return Dictionary();
    // Peek for completion without blocking the main loop.
    if (operation_.wait_for(std::chrono::milliseconds(0)) != std::future_status::ready)
        return dictionary(ogop::Json{{"state", "verifying"}});
    // Collect the worker result once; the future is consumed by this read.
    last_auth_ = operation_.get();
    if (operation_kind_ != "startup" && auth_ && auth_->cancelled())
    {
        auth_->clear_pending();
        last_auth_ = ogop::Json{{"state", "cancelled"}, {"reason", "已取消未完成的授权接纳"}};
    }
    operation_kind_.clear();
    return dictionary(last_auth_);
}
// Describe current permission without touching backend state owned by a live worker.
Dictionary AuthorizedGameSession::auth_status()
{
    // Check whether a background result still owns the backend before continuing.
    if (operation_.valid())
        return dictionary(ogop::Json{{"state", "verifying"}, {"reason", "正在由游戏原生内核验证"}});
    // Use the backend only after startup has created it and no worker owns it.
    if (auth_)
    {
        auto value = auth_->status();
        if (value.at("state") != "valid" && last_auth_.at("state") == "error")
            value["reason"] = last_auth_.value("reason", std::string());
        return dictionary(value);
    }
    return dictionary(last_auth_);
}
// The gameplay checkpoint: only a ready, currently allowed backend can advance the board.
bool AuthorizedGameSession::gate()
{
    // The actual checkpoint: pending work, missing verifier, or denied permission stops progression.
    if (operation_.valid() || !auth_ || !auth_->allowed())
    {
        // Check the gameplay phase as well as the authorization guard before changing the board.
        // Pause a running round when the surrounding guard decides progression must stop.
        if (status_ == "playing")
            pause();
        return false;
    }
    return true;
}
// Return the occupied-cell matrix for one of the seven tetromino types.
AuthorizedGameSession::Matrix AuthorizedGameSession::shape(int type)
{
    switch (type)
    {
    case 0:
        return {{0, 0, 0, 0}, {1, 1, 1, 1}, {0, 0, 0, 0}, {0, 0, 0, 0}};
    case 1:
        return {{1, 0, 0}, {1, 1, 1}, {0, 0, 0}};
    case 2:
        return {{0, 0, 1}, {1, 1, 1}, {0, 0, 0}};
    case 3:
        return {{1, 1}, {1, 1}};
    case 4:
        return {{0, 1, 1}, {1, 1, 0}, {0, 0, 0}};
    case 5:
        return {{0, 1, 0}, {1, 1, 1}, {0, 0, 0}};
    default:
        return {{1, 1, 0}, {0, 1, 1}, {0, 0, 0}};
    }
}
// Queue a small gameplay notification for the UI and bump the display revision.
void AuthorizedGameSession::event(const String &kind, const Dictionary &data)
{
    Dictionary value;
    value["kind"] = kind;
    value["data"] = data;
    // Queue or consume a small gameplay event for the view.
    events_.append(value);
    // Queue or consume a small gameplay event for the view.
    if (events_.size() > 128)
        // Queue or consume a small gameplay event for the view.
        events_.remove_at(0);
    ++revision_;
}
// Clear the current round and reset its timers, score, queue, and random sequence.
void AuthorizedGameSession::reset(uint64_t seed)
{
    seed_ = seed;
    // Seed the gameplay generator so this round's piece sequence can be reproduced.
    rng_->set_seed(seed);
    // Build independent board rows so changing one row cannot secretly change another.
    // Create twenty independent rows of ten empty cells.
    board_.assign(20, std::vector<int>(10, 0));
    active_ = Piece();
    queue_.clear();
    bag_.clear();
    held_ = -1;
    can_hold_ = true;
    status_ = "ready";
    // Update the score-related value for the current round or display.
    score_ = lines_ = pieces_ = 0;
    level_ = 1;
    // Track the piece gravity or lock delay; these timers are separate from the license deadline.
    fall_elapsed_ = lock_elapsed_ = 0;
    lock_resets_ = 0;
    // Queue or consume a small gameplay event for the view.
    events_.clear();
    fill_queue();
    ++revision_;
}
// Refill upcoming pieces using shuffled bags with one of each of the seven types.
void AuthorizedGameSession::fill_queue()
{
    while (queue_.size() < 7)
    {
        if (bag_.empty())
        {
            // Put one of each piece into the bag before shuffling; no piece gets a bonus copy.
            bag_ = {0, 1, 2, 3, 4, 5, 6};
            for (int index = 6; index > 0; --index)
            {
                // Choose a bounded shuffle index for the piece bag.
                auto other = int(rng_->randi_range(0, index));
                // Swap two bag entries as the shuffle walks through its remaining positions.
                std::swap(bag_[index], bag_[other]);
            }
        }
        // Move the next shuffled type into the upcoming-piece queue.
        queue_.push_back(bag_.back());
        bag_.pop_back();
    }
}
// Place the next piece above the visible board and detect a blocked entrance.
void AuthorizedGameSession::spawn(int type)
{
    if (type < 0)
    {
        type = queue_.front();
        queue_.pop_front();
        fill_queue();
    }
    auto matrix = shape(type);
    // Place the new piece just above the visible board with its initial rotation.
    active_ = Piece{type, int((10 - matrix.size()) / 2), -1, 0, matrix};
    // Track the piece gravity or lock delay; these timers are separate from the license deadline.
    fall_elapsed_ = lock_elapsed_ = 0;
    lock_resets_ = 0;
    // A blocked spawn means game over; do not overwrite settled cells.
    if (!fits(active_))
    {
        status_ = "gameover";
        event("gameover");
    }
    ++revision_;
}
// Check wall, floor, and occupied-cell collisions before committing a piece position.
bool AuthorizedGameSession::fits(const Piece &piece, int dx, int dy,
                                 const Matrix *replacement) const
{
    // Use the candidate rotation when checking it, otherwise use the live shape.
    const auto &matrix = replacement ? *replacement : piece.matrix;
    for (size_t y = 0; y < matrix.size(); ++y)
        for (size_t x = 0; x < matrix[y].size(); ++x)
            if (matrix[y][x])
            {
                // Translate a shape cell from its local matrix into board coordinates.
                int px = piece.x + dx + int(x), py = piece.y + dy + int(y);
                // Reject walls and floor; cells above the visible board are allowed during spawn.
                if (px < 0 || px >= 10 || py >= 20)
                    return false;
                // Visible occupied cells are solid; the falling piece cannot pass through them.
                if (py >= 0 && board_[py][px])
                    return false;
            }
    return true;
}
// Ask whether moving the active piece down one row would collide.
bool AuthorizedGameSession::grounded() const
{
    return active_.type >= 0 && !fits(active_, 0, 1);
}
// Compute the current gravity delay while retaining the minimum speed limit.
double AuthorizedGameSession::fall_interval() const
{
    // Increase gravity speed with level while keeping a 65 ms minimum interval.
    return std::max(65.0, 800.0 * std::pow(.78, level_ - 1));
}
// Allow a bounded lock-delay reset after a move on the floor.
void AuthorizedGameSession::reset_lock(bool was_grounded)
{
    // Allow at most fifteen floor-move lock resets, so shuffling cannot stall forever.
    if (was_grounded && lock_resets_ < 15)
    {
        // Track the piece gravity or lock delay; these timers are separate from the license deadline.
        lock_elapsed_ = 0;
        ++lock_resets_;
    }
}
// Start a round through the relevant game state checks.
bool AuthorizedGameSession::start(int64_t seed)
{
    // Check current permission before this gameplay mutation; a rejected action leaves progression paused.
    // Check the license before starting or advancing authorized gameplay.
    if (!gate())
        return false;
    reset(uint64_t(seed));
    status_ = "playing";
    spawn();
    event("start");
    return true;
}
// Pause progression while keeping the current board in memory.
bool AuthorizedGameSession::pause()
{
    // Check the gameplay phase as well as the authorization guard before changing the board.
    if (status_ != "playing")
        return false;
    status_ = "paused";
    event("pause");
    return true;
}
// Resume only through the normal state and authorization checks.
bool AuthorizedGameSession::resume()
{
    // Check current permission before this gameplay mutation; a rejected action leaves progression paused.
    // Require permission and the right game phase before performing this action.
    if (!gate() || status_ != "paused")
        return false;
    status_ = "playing";
    event("resume");
    return true;
}
// Try a one-column move, then update lock timing and the display revision.
bool AuthorizedGameSession::move(int direction)
{
    // Check the gameplay phase as well as the authorization guard before changing the board.
    // Require permission and the right game phase before performing this action.
    if (!gate() || status_ != "playing" || (direction != -1 && direction != 1))
        return false;
    bool was = grounded();
    if (!fits(active_, direction, 0))
        return false;
    active_.x += direction;
    reset_lock(was);
    ++revision_;
    return true;
}
// Rotate the shape and try the rotation-system kick offsets in order.
bool AuthorizedGameSession::rotate(int direction)
{
    // Check the gameplay phase as well as the authorization guard before changing the board.
    // Require permission and the right game phase before performing this action.
    if (!gate() || status_ != "playing" || (direction != -1 && direction != 1) || active_.type == 3)
        return false;
    // Compute the next rotation index and the square matrix size.
    int previous = active_.rotation, next = (previous + direction + 4) % 4,
        n = int(active_.matrix.size());
    Matrix matrix(n, std::vector<int>(n, 0));
    for (int y = 0; y < n; ++y)
        for (int x = 0; x < n; ++x)
            matrix[y][x] =
                direction == 1 ? active_.matrix[n - 1 - x][y] : active_.matrix[x][n - 1 - y];
    // Give this frequently used type a short local name.
    using Kicks = std::array<std::pair<int, int>, 5>;
    // Use the ordinary-piece SRS wall-kick offsets for each rotation transition.
    static const std::map<std::pair<int, int>, Kicks> ordinary = {
        {{0, 1}, {{{0, 0}, {-1, 0}, {-1, 1}, {0, -2}, {-1, -2}}}},
        {{1, 0}, {{{0, 0}, {1, 0}, {1, -1}, {0, 2}, {1, 2}}}},
        {{1, 2}, {{{0, 0}, {1, 0}, {1, -1}, {0, 2}, {1, 2}}}},
        {{2, 1}, {{{0, 0}, {-1, 0}, {-1, 1}, {0, -2}, {-1, -2}}}},
        {{2, 3}, {{{0, 0}, {1, 0}, {1, 1}, {0, -2}, {1, -2}}}},
        {{3, 2}, {{{0, 0}, {-1, 0}, {-1, -1}, {0, 2}, {-1, 2}}}},
        {{3, 0}, {{{0, 0}, {-1, 0}, {-1, -1}, {0, 2}, {-1, 2}}}},
        {{0, 3}, {{{0, 0}, {1, 0}, {1, 1}, {0, -2}, {1, -2}}}}};
    // The long I piece has its own SRS kick table.
    static const std::map<std::pair<int, int>, Kicks> straight = {
        {{0, 1}, {{{0, 0}, {-2, 0}, {1, 0}, {-2, -1}, {1, 2}}}},
        {{1, 0}, {{{0, 0}, {2, 0}, {-1, 0}, {2, 1}, {-1, -2}}}},
        {{1, 2}, {{{0, 0}, {-1, 0}, {2, 0}, {-1, 2}, {2, -1}}}},
        {{2, 1}, {{{0, 0}, {1, 0}, {-2, 0}, {1, -2}, {-2, 1}}}},
        {{2, 3}, {{{0, 0}, {2, 0}, {-1, 0}, {2, 1}, {-1, -2}}}},
        {{3, 2}, {{{0, 0}, {-2, 0}, {1, 0}, {-2, -1}, {1, 2}}}},
        {{3, 0}, {{{0, 0}, {1, 0}, {-2, 0}, {1, -2}, {-2, 1}}}},
        {{0, 3}, {{{0, 0}, {-1, 0}, {2, 0}, {-1, 2}, {2, -1}}}}};
    bool was = grounded();
    const auto &kicks = (active_.type == 0 ? straight : ordinary).at({previous, next});
    // Try kick offsets in order and commit only the first collision-free position.
    for (auto [dx, dy] : kicks)
        if (fits(active_, dx, -dy, &matrix))
        {
            active_.x += dx;
            active_.y -= dy;
            active_.matrix = matrix;
            active_.rotation = next;
            reset_lock(was);
            ++revision_;
            return true;
        }
    return false;
}
// Move down one row when possible and award the soft-drop point.
bool AuthorizedGameSession::soft_drop()
{
    // Check the gameplay phase as well as the authorization guard before changing the board.
    // Require permission and the right game phase before performing this action.
    if (!gate() || status_ != "playing" || !fits(active_, 0, 1))
        return false;
    ++active_.y;
    ++score_;
    // Track the piece gravity or lock delay; these timers are separate from the license deadline.
    fall_elapsed_ = 0;
    ++revision_;
    return true;
}
// Find the landing row for the preview without changing the live piece.
int AuthorizedGameSession::ghost_y() const
{
    // No active piece means there is nothing to lock or draw.
    if (active_.type < 0)
        return -1;
    int distance = 0;
    while (fits(active_, 0, distance + 1))
        ++distance;
    return active_.y + distance;
}
// Move straight to the landing row, score the distance, and lock the piece.
bool AuthorizedGameSession::hard_drop()
{
    // Check the gameplay phase as well as the authorization guard before changing the board.
    // Require permission and the right game phase before performing this action.
    if (!gate() || status_ != "playing")
        return false;
    int landing = ghost_y();
    // Update the score-related value for the current round or display.
    score_ += (landing - active_.y) * 2;
    active_.y = landing;
    lock_piece();
    return true;
}
// Swap with the hold slot once per falling piece.
bool AuthorizedGameSession::hold()
{
    // Check the gameplay phase as well as the authorization guard before changing the board.
    // Require permission and the right game phase before performing this action.
    if (!gate() || status_ != "playing" || !can_hold_)
        return false;
    int type = active_.type, previous = held_;
    held_ = type;
    spawn(previous);
    can_hold_ = false;
    ++revision_;
    return true;
}
// Commit cells, clear full rows, update the score, and spawn the next piece.
void AuthorizedGameSession::lock_piece()
{
    // Check the gameplay phase as well as the authorization guard before changing the board.
    // Require permission and the right game phase before performing this action.
    if (!gate() || status_ != "playing")
        return;
    for (size_t y = 0; y < active_.matrix.size(); ++y)
        if (active_.y + int(y) < 0 && std::find(active_.matrix[y].begin(), active_.matrix[y].end(),
                                                1) != active_.matrix[y].end())
        {
            status_ = "gameover";
            event("gameover");
            return;
        }
    for (size_t y = 0; y < active_.matrix.size(); ++y)
        for (size_t x = 0; x < active_.matrix[y].size(); ++x)
            if (active_.matrix[y][x])
                board_[active_.y + y][active_.x + x] = active_.type + 1;
    std::vector<std::vector<int>> remaining;
    for (const auto &row : board_)
        if (std::find(row.begin(), row.end(), 0) != row.end())
            remaining.push_back(row);
    int cleared = 20 - int(remaining.size());
    static const int points[] = {0, 100, 300, 500, 800};
    // Update the score-related value for the current round or display.
    score_ += points[cleared] * level_;
    lines_ += cleared;
    level_ = int(lines_ / 10) + 1;
    // Build independent board rows so changing one row cannot secretly change another.
    // Create twenty independent rows of ten empty cells.
    board_.assign(cleared, std::vector<int>(10, 0));
    board_.insert(board_.end(), remaining.begin(), remaining.end());
    ++pieces_;
    can_hold_ = true;
    Dictionary data;
    data["cleared"] = cleared;
    event("lock", data);
    spawn();
}
// Advance gravity and lock timers through the native authorization gate.
void AuthorizedGameSession::advance(double milliseconds)
{
    // Check the gameplay phase as well as the authorization guard before changing the board.
    // Require permission and the right game phase before performing this action.
    if (!gate() || status_ != "playing" || !std::isfinite(milliseconds) || milliseconds <= 0)
        return;
    double delta = std::min(milliseconds, 100.0);
    // Add this frame's elapsed time to gravity, independently of the license deadline.
    fall_elapsed_ += delta;
    // Track the piece gravity or lock delay; these timers are separate from the license deadline.
    while (fall_elapsed_ >= fall_interval())
    {
        // Track the piece gravity or lock delay; these timers are separate from the license deadline.
        fall_elapsed_ -= fall_interval();
        if (!fits(active_, 0, 1))
        {
            // Track the piece gravity or lock delay; these timers are separate from the license deadline.
            fall_elapsed_ = 0;
            break;
        }
        ++active_.y;
        ++revision_;
    }
    if (grounded())
    {
        // Count grounded time toward the lock delay for this falling piece.
        lock_elapsed_ += delta;
        // After half a second grounded, lock the piece into the board.
        if (lock_elapsed_ >= 500)
            lock_piece();
    }
    else
        // Track the piece gravity or lock delay; these timers are separate from the license deadline.
        lock_elapsed_ = 0;
}
// Return a display snapshot rather than a writable handle to the live board.
Dictionary AuthorizedGameSession::snapshot() const
{
    Dictionary result;
    result["status"] = String(status_.c_str());
    // Build a Godot Array copy of the live native board for the presentation snapshot.
    Array board;
    for (const auto &row : board_)
    {
        Array out;
        for (auto cell : row)
            out.append(cell ? String(NAMES[cell - 1]) : String());
        // Build independent board rows so changing one row cannot secretly change another.
        board.append(out);
    }
    result["board"] = board;
    Dictionary active;
    if (active_.type >= 0)
    {
        active["type"] = NAMES[active_.type];
        active["x"] = active_.x;
        active["y"] = active_.y;
        active["rotation"] = active_.rotation;
        Array matrix;
        for (const auto &row : active_.matrix)
        {
            Array out;
            for (int cell : row)
                out.append(cell);
            matrix.append(out);
        }
        active["matrix"] = matrix;
    }
    result["active"] = active;
    result["ghost_y"] = ghost_y();
    result["held"] = held_ < 0 ? String() : String(NAMES[held_]);
    result["can_hold"] = can_hold_;
    Array next, queue;
    for (size_t i = 0; i < queue_.size(); ++i)
    {
        queue.append(NAMES[queue_[i]]);
        if (i < 3)
            next.append(NAMES[queue_[i]]);
    }
    result["queue"] = queue;
    result["next"] = next;
    // Update the score-related value for the current round or display.
    result["score"] = score_;
    result["lines"] = lines_;
    result["level"] = level_;
    result["pieces"] = pieces_;
    result["seed"] = int64_t(seed_);
    result["revision"] = revision_;
    return result;
}
// Hand queued notifications to the caller and empty the queue.
Array AuthorizedGameSession::drain_events()
{
    // Copy nested display data so this view cannot mutate the source by accident.
    Array out = events_.duplicate(true);
    // Queue or consume a small gameplay event for the view.
    events_.clear();
    return out;
}
}
