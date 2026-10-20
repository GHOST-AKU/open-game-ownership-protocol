# SPDX-License-Identifier: Apache-2.0
# HISTORICAL GAME RULES: the original standalone 0.1.0 script implementation.
# The current authorized game uses C++ rules instead; this file is not an unlock fallback.
# The old rule examples are useful reading, but do not validate the current OGOP path.

extends RefCounted
## Offline game rules. No scene tree, renderer, filesystem, or network dependency.

const WIDTH = 10
const HEIGHT = 20
const LOCK_DELAY = 500.0
const MAX_LOCK_RESETS = 15
const TYPES = ["I", "J", "L", "O", "S", "T", "Z"]
# Read the shape or rotation-offset table used by the rule implementation.
const SHAPES = {
	"I": [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
	"J": [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
	"L": [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
	"O": [[1, 1], [1, 1]],
	"S": [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
	"T": [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
	"Z": [[1, 1, 0], [0, 1, 1], [0, 0, 0]]
}
# Standard rotation offsets use upward-positive Y; subtract their Y in rotate().
# Read the shape or rotation-offset table used by the rule implementation.
const KICKS = {
	# Compute screen or board geometry for the current position and cell size.
	"0>1": [Vector2i(0, 0), Vector2i(-1, 0), Vector2i(-1, 1), Vector2i(0, -2), Vector2i(-1, -2)],
	# Compute screen or board geometry for the current position and cell size.
	"1>0": [Vector2i(0, 0), Vector2i(1, 0), Vector2i(1, -1), Vector2i(0, 2), Vector2i(1, 2)],
	# Compute screen or board geometry for the current position and cell size.
	"1>2": [Vector2i(0, 0), Vector2i(1, 0), Vector2i(1, -1), Vector2i(0, 2), Vector2i(1, 2)],
	# Compute screen or board geometry for the current position and cell size.
	"2>1": [Vector2i(0, 0), Vector2i(-1, 0), Vector2i(-1, 1), Vector2i(0, -2), Vector2i(-1, -2)],
	# Compute screen or board geometry for the current position and cell size.
	"2>3": [Vector2i(0, 0), Vector2i(1, 0), Vector2i(1, 1), Vector2i(0, -2), Vector2i(1, -2)],
	# Compute screen or board geometry for the current position and cell size.
	"3>2": [Vector2i(0, 0), Vector2i(-1, 0), Vector2i(-1, -1), Vector2i(0, 2), Vector2i(-1, 2)],
	# Compute screen or board geometry for the current position and cell size.
	"3>0": [Vector2i(0, 0), Vector2i(-1, 0), Vector2i(-1, -1), Vector2i(0, 2), Vector2i(-1, 2)],
	# Compute screen or board geometry for the current position and cell size.
	"0>3": [Vector2i(0, 0), Vector2i(1, 0), Vector2i(1, 1), Vector2i(0, -2), Vector2i(1, -2)]
}
# Read the shape or rotation-offset table used by the rule implementation.
const I_KICKS = {
	# Compute screen or board geometry for the current position and cell size.
	"0>1": [Vector2i(0, 0), Vector2i(-2, 0), Vector2i(1, 0), Vector2i(-2, -1), Vector2i(1, 2)],
	# Compute screen or board geometry for the current position and cell size.
	"1>0": [Vector2i(0, 0), Vector2i(2, 0), Vector2i(-1, 0), Vector2i(2, 1), Vector2i(-1, -2)],
	# Compute screen or board geometry for the current position and cell size.
	"1>2": [Vector2i(0, 0), Vector2i(-1, 0), Vector2i(2, 0), Vector2i(-1, 2), Vector2i(2, -1)],
	# Compute screen or board geometry for the current position and cell size.
	"2>1": [Vector2i(0, 0), Vector2i(1, 0), Vector2i(-2, 0), Vector2i(1, -2), Vector2i(-2, 1)],
	# Compute screen or board geometry for the current position and cell size.
	"2>3": [Vector2i(0, 0), Vector2i(2, 0), Vector2i(-1, 0), Vector2i(2, 1), Vector2i(-1, -2)],
	# Compute screen or board geometry for the current position and cell size.
	"3>2": [Vector2i(0, 0), Vector2i(-2, 0), Vector2i(1, 0), Vector2i(-2, -1), Vector2i(1, 2)],
	# Compute screen or board geometry for the current position and cell size.
	"3>0": [Vector2i(0, 0), Vector2i(1, 0), Vector2i(-2, 0), Vector2i(1, -2), Vector2i(-2, 1)],
	# Compute screen or board geometry for the current position and cell size.
	"0>3": [Vector2i(0, 0), Vector2i(-1, 0), Vector2i(2, 0), Vector2i(-1, 2), Vector2i(2, -1)]
}

# Store this historical rule model's board; the current authorized game uses C++ instead.
var board: Array = []
# Store the historical script model's currently falling piece.
var active: Dictionary = {}
# Keep this historical model's upcoming piece types.
var queue: Array[String] = []
# Keep the remaining types in this historical model's shuffled seven-bag.
var bag: Array[String] = []
# Remember the historical model's held type, or an empty string for no held piece.
var held: String = ""
# Limit hold swaps to once before the current piece locks.
var can_hold: bool = true
var status: String = "ready"
# Update the score-related value for the current round or display.
var score: int = 0
var lines: int = 0
var level: int = 1
var pieces: int = 0
var seed_value: int = 1
# Bump this counter when the display should redraw changed rule state.
var revision: int = 0
# Accumulate gravity time while retaining a responsive frame loop.
var fall_elapsed: float = 0.0
# Measure how long the grounded piece has waited before locking.
var lock_elapsed: float = 0.0
# Count floor-move lock resets so a piece cannot postpone locking forever.
var lock_resets: int = 0
# Collect rule notifications until the view takes them.
var events: Array = []
# Keep the seeded gameplay random generator for repeatable bag shuffles.
var rng := RandomNumberGenerator.new()


# Prepare this object's initial state before its scene lifecycle begins.
func _init(initial_seed: int = 1) -> void:
	reset(initial_seed)


# Create a fresh empty board row so rows do not accidentally share one array.
static func empty_row() -> Array:
	var row: Array = []
	row.resize(WIDTH)
	row.fill("")
	return row


# Copy a piece template and place it at its initial board coordinates.
static func make_piece(type_id: String) -> Dictionary:
	# Copy nested display data so this view cannot mutate the source by accident.
	var matrix: Array = SHAPES[type_id].duplicate(true)
	return {"type": type_id, "matrix": matrix, "rotation": 0, "x": int((WIDTH - matrix.size()) / 2.0), "y": -1}


# Clear the current round and reset its timers, score, queue, and random sequence.
func reset(initial_seed: int = 1) -> void:
	seed_value = initial_seed
	# Seed the gameplay generator so this round's piece sequence can be reproduced.
	rng.seed = initial_seed
	board.clear()
	for _row in range(HEIGHT):
		# Build independent board rows so changing one row cannot secretly change another.
		board.append(empty_row())
	active = {}
	queue.clear()
	bag.clear()
	held = ""
	can_hold = true
	status = "ready"
	# Update the score-related value for the current round or display.
	score = 0
	lines = 0
	level = 1
	pieces = 0
	# Track the piece gravity or lock delay; these timers are separate from the license deadline.
	fall_elapsed = 0.0
	# Track the piece gravity or lock delay; these timers are separate from the license deadline.
	lock_elapsed = 0.0
	lock_resets = 0
	# Queue or consume a small gameplay event for the view.
	events.clear()
	_fill_queue()
	revision += 1


# Start a round through the relevant game state checks.
func start(initial_seed: int = 1) -> void:
	reset(initial_seed)
	status = "playing"
	spawn()
	_event("start")


# Record a historical game-rule event for the presentation to consume.
func _event(kind: String, data: Dictionary = {}) -> void:
	# Queue or consume a small gameplay event for the view.
	events.append({"kind": kind, "data": data})
	# Queue or consume a small gameplay event for the view.
	if events.size() > 128:
		# Queue or consume a small gameplay event for the view.
		events.pop_front()
	revision += 1


# Hand queued notifications to the caller and empty the queue.
func drain_events() -> Array:
	# Copy nested display data so this view cannot mutate the source by accident.
	var result := events.duplicate(true)
	# Queue or consume a small gameplay event for the view.
	events.clear()
	return result


# Refill the historical script's seven-piece random bag and preview queue.
func _fill_queue() -> void:
	while queue.size() < 7:
		if bag.is_empty():
			bag.assign(TYPES)
			for index in range(bag.size() - 1, 0, -1):
				# Choose a bounded shuffle index for the piece bag.
				var other := rng.randi_range(0, index)
				var temporary: String = bag[index]
				bag[index] = bag[other]
				bag[other] = temporary
		queue.append(bag.pop_back())


# Place the next piece above the visible board and detect a blocked entrance.
func spawn(type_id: String = "") -> void:
	if type_id.is_empty():
		type_id = queue.pop_front()
		_fill_queue()
	active = make_piece(type_id)
	# Track the piece gravity or lock delay; these timers are separate from the license deadline.
	fall_elapsed = 0.0
	# Track the piece gravity or lock delay; these timers are separate from the license deadline.
	lock_elapsed = 0.0
	lock_resets = 0
	if not fits(active):
		status = "gameover"
		_event("gameover")
	revision += 1


# Check wall, floor, and occupied-cell collisions before committing a piece position.
func fits(piece: Dictionary, offset_x: int = 0, offset_y: int = 0, matrix: Array = []) -> bool:
	if matrix.is_empty():
		matrix = piece.matrix
	for row in range(matrix.size()):
		for column in range(matrix[row].size()):
			if matrix[row][column] == 0:
				continue
			var px: int = piece.x + offset_x + column
			var py: int = piece.y + offset_y + row
			if px < 0 or px >= WIDTH or py >= HEIGHT:
				return false
			if py >= 0 and board[py][px] != "":
				return false
	return true


# Ask whether moving the active piece down one row would collide.
func grounded() -> bool:
	return not active.is_empty() and not fits(active, 0, 1)


# Compute the current gravity delay while retaining the minimum speed limit.
func fall_interval() -> float:
	return maxf(65.0, 800.0 * pow(0.78, level - 1))


# Reset lock delay only when the floor-move reset budget allows it.
func _reset_lock(was_grounded: bool) -> void:
	if was_grounded and lock_resets < MAX_LOCK_RESETS:
		# Track the piece gravity or lock delay; these timers are separate from the license deadline.
		lock_elapsed = 0.0
		lock_resets += 1


# Try a one-column move, then update lock timing and the display revision.
func move(direction: int) -> bool:
	if status != "playing" or direction not in [-1, 1]:
		return false
	var was_grounded := grounded()
	if not fits(active, direction, 0):
		return false
	active.x += direction
	_reset_lock(was_grounded)
	revision += 1
	return true


# Rotate the shape and try the rotation-system kick offsets in order.
func rotate(direction: int = 1) -> bool:
	if status != "playing" or direction not in [-1, 1] or active.type == "O":
		return false
	var previous: int = active.rotation
	var following: int = (previous + direction + 4) % 4
	var source: Array = active.matrix
	var matrix: Array = []
	var edge := source.size()
	for y in range(edge):
		var row: Array = []
		for x in range(edge):
			row.append(source[edge - 1 - x][y] if direction == 1 else source[x][edge - 1 - y])
		matrix.append(row)
	# Read the shape or rotation-offset table used by the rule implementation.
	var kicks: Array = (I_KICKS if active.type == "I" else KICKS)["%d>%d" % [previous, following]]
	var was_grounded := grounded()
	# Compute screen or board geometry for the current position and cell size.
	for offset: Vector2i in kicks:
		if fits(active, offset.x, -offset.y, matrix):
			active.x += offset.x
			active.y -= offset.y
			active.matrix = matrix
			active.rotation = following
			_reset_lock(was_grounded)
			revision += 1
			return true
	return false


# Move down one row when possible and award the soft-drop point.
func soft_drop() -> bool:
	if status != "playing" or not fits(active, 0, 1):
		return false
	active.y += 1
	# Update the score-related value for the current round or display.
	score += 1
	# Track the piece gravity or lock delay; these timers are separate from the license deadline.
	fall_elapsed = 0.0
	revision += 1
	return true


# Find the landing row for the preview without changing the live piece.
func ghost_y() -> int:
	if active.is_empty():
		return -1
	var distance := 0
	while fits(active, 0, distance + 1):
		distance += 1
	return active.y + distance


# Move straight to the landing row, score the distance, and lock the piece.
func hard_drop() -> bool:
	if status != "playing":
		return false
	var landing := ghost_y()
	# Update the score-related value for the current round or display.
	score += (landing - int(active.y)) * 2
	active.y = landing
	lock_piece()
	return true


# Swap with the hold slot once per falling piece.
func hold() -> bool:
	if status != "playing" or not can_hold:
		return false
	var type_id: String = active.type
	var previous := held
	held = type_id
	spawn(previous)
	can_hold = false
	revision += 1
	return true


# Commit cells, clear full rows, update the score, and spawn the next piece.
func lock_piece() -> void:
	if status != "playing":
		return
	for y in range(active.matrix.size()):
		if active.y + y < 0 and active.matrix[y].has(1):
			status = "gameover"
			_event("gameover")
			return
	for y in range(active.matrix.size()):
		for x in range(active.matrix[y].size()):
			if active.matrix[y][x] != 0:
				board[active.y + y][active.x + x] = active.type
	var remaining: Array = []
	for row: Array in board:
		if row.has(""):
			remaining.append(row)
	var cleared := HEIGHT - remaining.size()
	# Update the score-related value for the current round or display.
	score += int([0, 100, 300, 500, 800][cleared]) * level
	lines += cleared
	level = int(lines / 10.0) + 1
	board = []
	for _row in range(cleared):
		# Build independent board rows so changing one row cannot secretly change another.
		board.append(empty_row())
	# Build independent board rows so changing one row cannot secretly change another.
	board.append_array(remaining)
	pieces += 1
	can_hold = true
	_event("lock", {"cleared": cleared})
	spawn()


# Advance the model by the supplied duration through its normal update entry.
func tick(milliseconds: float) -> void:
	if status != "playing" or not is_finite(milliseconds) or milliseconds <= 0.0:
		return
	var delta := minf(milliseconds, 100.0)
	# Track the piece gravity or lock delay; these timers are separate from the license deadline.
	fall_elapsed += delta
	# Track the piece gravity or lock delay; these timers are separate from the license deadline.
	while fall_elapsed >= fall_interval():
		# Track the piece gravity or lock delay; these timers are separate from the license deadline.
		fall_elapsed -= fall_interval()
		if not fits(active, 0, 1):
			# Track the piece gravity or lock delay; these timers are separate from the license deadline.
			fall_elapsed = 0.0
			break
		active.y += 1
		revision += 1
	if grounded():
		# Track the piece gravity or lock delay; these timers are separate from the license deadline.
		lock_elapsed += delta
		# Track the piece gravity or lock delay; these timers are separate from the license deadline.
		if lock_elapsed >= LOCK_DELAY:
			lock_piece()
	else:
		# Track the piece gravity or lock delay; these timers are separate from the license deadline.
		lock_elapsed = 0.0


# Pause progression while keeping the current board in memory.
func pause() -> bool:
	if status != "playing":
		return false
	status = "paused"
	_event("pause")
	return true


# Resume only through the normal state and authorization checks.
func resume() -> bool:
	if status != "paused":
		return false
	status = "playing"
	_event("resume")
	return true


# Return a display snapshot rather than a writable handle to the live board.
func snapshot() -> Dictionary:
	return {
		# Copy nested display data so this view cannot mutate the source by accident.
		"status": status, "board": board.duplicate(true), "active": active.duplicate(true),
		"ghost_y": ghost_y(), "held": held, "can_hold": can_hold, "next": queue.slice(0, 3),
		"score": score, "lines": lines, "level": level, "pieces": pieces, "seed": seed_value
	}
