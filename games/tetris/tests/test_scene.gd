# SPDX-License-Identifier: Apache-2.0
# HISTORICAL SCENE CHECKS from the standalone game stage.
# They are retained examples, not evidence that the current wallet or native gate works.
# This annotation pass does not run or add tests.

extends SceneTree
## Native scene/input checks. No screenshots, visual review, compilation or export.

const GameScene = preload("res://main.tscn")
var failures := 0
var checks := 0


# Historical example: initialize; it does not validate the current native authorization path.
func _initialize() -> void:
	call_deferred("_run")


# Historical example: check; it does not validate the current native authorization path.
func _check(condition: bool, detail: String) -> void:
	checks += 1
	if not condition:
		failures += 1
		push_error(detail)


# Historical example: key; it does not validate the current native authorization path.
func _key(code: int, pressed: bool = true) -> void:
	var event := InputEventKey.new()
	# Translate the current keyboard state into the intended game action.
	event.keycode = code
	event.physical_keycode = code
	event.pressed = pressed
	# Translate the current keyboard state into the intended game action.
	Input.parse_input_event(event)
	await process_frame


# Historical example: tap; it does not validate the current native authorization path.
func _tap(code: int) -> void:
	# Historical example: key; it does not validate the current native authorization path.
	await _key(code)
	# Historical example: key; it does not validate the current native authorization path.
	await _key(code, false)


# Historical example: run; it does not validate the current native authorization path.
func _run() -> void:
	var game = GameScene.instantiate()
	# Update the score-related value for the current round or display.
	game.save_high_score = false
	# Attach this control to its parent so Godot can lay it out and draw it.
	root.add_child(game)
	await process_frame
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.status == "ready" and game.overlay.visible, "native scene opens at the start menu")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.pause_button.disabled and game.previews.size() == 4, "HUD and previews initialize")
	game.start_button.pressed.emit()
	await process_frame
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.status == "playing" and not game.overlay.visible, "start button starts a native game")
	var before: Dictionary = game.get_snapshot()
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_LEFT)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.active.x == before.active.x - 1, "native keyboard moves left")
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_RIGHT)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.active.x == before.active.x, "native keyboard moves right")
	# Historical example: key; it does not validate the current native authorization path.
	await _key(KEY_LEFT)
	game._repeat_inputs(200.0)
	# Historical example: key; it does not validate the current native authorization path.
	await _key(KEY_LEFT, false)
	var released_x: int = game.model.active.x
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(released_x < before.active.x - 1, "held key repeats")
	game._repeat_inputs(200.0)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.active.x == released_x, "key release stops repeat")
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_C)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.held == before.active.type, "hold key stores the active piece")
	var previous_hold: String = game.model.held
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_C)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.held == previous_hold and not game.model.can_hold, "hold limited to once per piece")
	before = game.get_snapshot()
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_SPACE)
	# Update the score-related value for the current round or display.
	_check(game.model.pieces == before.pieces + 1 and game.model.score > before.score, "hard drop locks and scores")
	for _attempt in range(7):
		if game.model.active.type != "O":
			break
		# Historical example: tap; it does not validate the current native authorization path.
		await _tap(KEY_SPACE)
	before = game.get_snapshot()
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_UP)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.active.rotation == (before.active.rotation + 1) % 4, "clockwise key rotates")
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_Z)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.active.rotation == before.active.rotation, "counterclockwise key rotates back")
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_P)
	before = game.get_snapshot()
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(before.status == "paused" and game.overlay.visible, "pause key opens native pause controls")
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_DOWN)
	game.model.tick(100.0)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.get_snapshot() == before, "pause freezes input and gravity")
	game.start_button.pressed.emit()
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.status == "playing", "resume button restores gameplay")
	# Update the score-related value for the current round or display.
	var previous_score: int = game.model.score
	game.language_button.pressed.emit()
	# Update the visible label while keeping the underlying model unchanged.
	_check(game.language == "en" and game.static_labels.title.text == "Block by block.", "English UI switches")
	# Update the score-related value for the current round or display.
	_check(game.model.score == previous_score, "language switch preserves game")
	game.language_button.pressed.emit()
	# Update the visible label while keeping the underlying model unchanged.
	_check(game.language == "zh" and game.static_labels.title.text == "俄罗斯方块", "Chinese UI restores")
	# Respond to this engine lifecycle event, such as focus loss or a close request.
	game.notification(Control.NOTIFICATION_APPLICATION_FOCUS_OUT)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.status == "paused" and game.auto_paused, "losing native window focus pauses")
	# Respond to this engine lifecycle event, such as focus loss or a close request.
	game.notification(Control.NOTIFICATION_APPLICATION_FOCUS_IN)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.status == "paused", "focus return does not silently resume")
	game.start_button.pressed.emit()
	for _piece in range(120):
		if game.model.status != "playing":
			break
		# Historical example: tap; it does not validate the current native authorization path.
		await _tap(KEY_SPACE)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.status == "gameover" and game.overlay.visible, "game over has a playable restart menu")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.best > 0, "high score updated")
	game.start_button.pressed.emit()
	# Update the score-related value for the current round or display.
	_check(game.model.status == "playing" and game.model.score == 0 and game.model.held == "", "restart clears round state")
	# Historical example: tap; it does not validate the current native authorization path.
	await _tap(KEY_SPACE)
	game.restart_button.pressed.emit()
	# Update the score-related value for the current round or display.
	_check(game.model.score == 0 and game.model.pieces == 0, "toolbar restart works")
	game._toggle_help()
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.help_panel.visible and game.model.status == "paused", "controls help pauses gameplay")
	game.resume_game()
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(not game.help_panel.visible and game.model.status == "playing", "resume closes help")
	var local_path := "user://test-best-%d.cfg" % Time.get_ticks_usec()
	# Update the score-related value for the current round or display.
	game.save_high_score = true
	# Update the score-related value for the current round or display.
	game.score_file = local_path
	# Update the score-related value for the current round or display.
	game.model.score = 12345
	game._refresh()
	game._store_best()
	# Read or write the local personal-best settings, separately from license storage.
	var config := ConfigFile.new()
	# Update the score-related value for the current round or display.
	_check(config.load(local_path) == OK and config.get_value("score", "best", 0) == 12345, "native high score saves locally")
	# Update the score-related value for the current round or display.
	game.model.score = 0
	game.best = 0
	game._store_best()
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.best == 12345, "saving a lower result preserves the stored best")
	# Resolve Godot's virtual path to a real local filesystem path.
	DirAccess.remove_absolute(ProjectSettings.globalize_path(local_path))
	# Update the score-related value for the current round or display.
	game.score_file = "user://nonexistent-%d/best.cfg" % Time.get_ticks_usec()
	game._store_best()
	# Update the score-related value for the current round or display.
	_check(game.model.status == "playing", "unwritable score location does not stop gameplay")
	# Update the score-related value for the current round or display.
	game.save_high_score = false
	var snapshot: Dictionary = game.get_snapshot()
	snapshot.board[0][0] = "Z"
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.model.board[0][0] == "", "launcher snapshot cannot mutate game state")
	game.queue_free()
	await process_frame
	# Serialize the structured data for display, export, or the agreed local wire format.
	print(JSON.stringify({"suite": "native-scene", "result": "PASS" if failures == 0 else "FAIL", "checks": checks, "failures": failures, "visual_inspection": false, "exported": false}))
	quit(0 if failures == 0 else 1)
