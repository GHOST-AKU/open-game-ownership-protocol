# SPDX-License-Identifier: Apache-2.0
# THE SCRIPT ADAPTER: forward gameplay requests to AuthorizedGameSession.
# The local snapshot is a display copy, not a second board that can bypass authorization.

extends RefCounted
## Presentation adapter. Every game mutation is owned and authorized by C++.

# Use the same ten-column geometry as the native rules.
const WIDTH = 10
# Use the same twenty visible rows as the native rules.
const HEIGHT = 20
# Read the shape or rotation-offset table used by the rule implementation.
const SHAPES = {
	"I": [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
	"J": [[1,0,0],[1,1,1],[0,0,0]], "L": [[0,0,1],[1,1,1],[0,0,0]],
	"O": [[1,1],[1,1]], "S": [[0,1,1],[1,1,0],[0,0,0]],
	"T": [[0,1,0],[1,1,1],[0,0,0]], "Z": [[1,1,0],[0,1,1],[0,0,0]]
}

# Hold the shared C++ session that owns both real rules and the access gate.
var native_session: RefCounted
# Keep a local display snapshot; editing it does not edit the native board.
var _view: Dictionary
# Select the isolated default, A, or B development data profile.
var profile_name := "default"
# Point at the profile's local license/cache folder.
var user_directory := ""
# Remember setup trouble so the UI can explain why the native session is unavailable.
var initial_error := ""
# Expose the gameplay phase from the native snapshot.
var status: String:
	get: return _view.status
# Expose this value from the cached native snapshot for display only.
var board: Array:
	# Copy nested display data so this view cannot mutate the source by accident.
	get: return _view.board.duplicate(true)
# Expose this value from the cached native snapshot for display only.
var active: Dictionary:
	# Copy nested display data so this view cannot mutate the source by accident.
	get: return _view.active.duplicate(true)
# Expose this value from the cached native snapshot for display only.
var queue: Array:
	get: return _view.queue.duplicate()
# Expose this value from the cached native snapshot for display only.
var held: String:
	get: return _view.held
# Expose this value from the cached native snapshot for display only.
var can_hold: bool:
	get: return _view.can_hold
# Expose the native score without a writable score setter.
var score: int:
	get: return _view.score
# Expose the native cleared-line count.
var lines: int:
	get: return _view.lines
# Expose the native level used by the gravity rules.
var level: int:
	get: return _view.level
# Expose the number of locked pieces recorded by native rules.
var pieces: int:
	get: return _view.pieces
# Bump this counter when the display should redraw changed rule state.
var revision: int:
	get: return _view.revision


# Prepare this object's initial state before its scene lifecycle begins.
func _init() -> void:
	# Create a harmless display placeholder before the native library finishes loading.
	var empty_board: Array = []
	for row in range(HEIGHT):
		var cells: Array = []
		cells.resize(WIDTH)
		cells.fill("")
		# Build independent board rows so changing one row cannot secretly change another.
		empty_board.append(cells)
	_view = {"status":"ready", "board":empty_board, "active":{}, "queue":["I","J","L"],
		"held":"", "can_hold":true, "score":0, "lines":0, "level":1, "pieces":0,
		"revision":0, "ghost_y":-1, "next":["I","J","L"], "seed":1}
	# Read the optional development profile selection from user arguments.
	for argument in OS.get_cmdline_user_args():
		if argument.begins_with("--ogop-profile="):
			profile_name = argument.trim_prefix("--ogop-profile=")
	# Allow only the three fixed profile names, keeping arbitrary text out of storage paths.
	if profile_name not in ["default", "a", "b"]:
		initial_error = "本地开发 profile 只支持 default、a、b。"
		return
	# Resolve Godot's virtual path to a real local filesystem path.
	user_directory = ProjectSettings.globalize_path("user://profiles/" + profile_name + "/license")
	# Check that the native extension actually loaded before trying to create its class.
	if ClassDB.class_exists("AuthorizedGameSession"):
		# Create the real native session; a missing library does not fall back to fake authorization.
		native_session = ClassDB.instantiate("AuthorizedGameSession")
		# Ask the shared native session to do this work, then use its checked result.
		native_session.call("initialize", user_directory)
		# Refresh the presentation copy after the native operation.
		_sync()


# Read a fresh snapshot from the native session.
func _sync() -> void:
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if native_session != null:
		# Ask the shared native session to do this work, then use its checked result.
		_view = native_session.call("snapshot")


# Forward the requested gameplay method, then refresh the display snapshot.
func _action(method: StringName, arguments: Array = []) -> bool:
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if native_session == null:
		return false
	# Ask the shared native session to do this work, then use its checked result.
	var result: bool = native_session.callv(method, arguments)
	# Refresh the presentation copy after the native operation.
	_sync()
	return result


# Start a round through the relevant game state checks.
func start(seed_value: int = 1) -> bool:
	return _action("start", [seed_value])


# Pause progression while keeping the current board in memory.
func pause() -> bool:
	return _action("pause")


# Resume only through the normal state and authorization checks.
func resume() -> bool:
	return _action("resume")


# Try a one-column move, then update lock timing and the display revision.
func move(direction: int) -> bool:
	return _action("move", [direction])


# Rotate the shape and try the rotation-system kick offsets in order.
func rotate(direction: int = 1) -> bool:
	return _action("rotate", [direction])


# Move down one row when possible and award the soft-drop point.
func soft_drop() -> bool:
	return _action("soft_drop")


# Move straight to the landing row, score the distance, and lock the piece.
func hard_drop() -> bool:
	return _action("hard_drop")


# Swap with the hold slot once per falling piece.
func hold() -> bool:
	return _action("hold")


# Advance the model by the supplied duration through its normal update entry.
func tick(milliseconds: float) -> void:
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if native_session != null:
		# Ask the shared native session to do this work, then use its checked result.
		native_session.call("advance", milliseconds)
		# Refresh the presentation copy after the native operation.
		_sync()


# Find the landing row for the preview without changing the live piece.
func ghost_y() -> int:
	return _view.ghost_y


# Return a display snapshot rather than a writable handle to the live board.
func snapshot() -> Dictionary:
	# Copy nested display data so this view cannot mutate the source by accident.
	return _view.duplicate(true)


# Hand queued notifications to the caller and empty the queue.
func drain_events() -> Array:
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if native_session != null:
		# Ask the shared native session to do this work, then use its checked result.
		return native_session.call("drain_events")
	return []
