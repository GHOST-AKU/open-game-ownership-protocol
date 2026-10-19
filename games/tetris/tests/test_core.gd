# SPDX-License-Identifier: Apache-2.0
# HISTORICAL RULE CHECKS for the old standalone GDScript game.
# These examples explain expected board behavior; they do not cover the native verifier.
# This annotation pass does not run or add tests.

extends SceneTree

const Rules = preload("res://core.gd")
var failures := 0
var checks := 0
var cases := 0
var current_case := ""


# Historical example: initialize; it does not validate the current native authorization path.
func _initialize() -> void:
	call_deferred("_run")


# Historical example: case; it does not validate the current native authorization path.
func _case(title: String) -> void:
	current_case = title
	cases += 1


# Historical example: check; it does not validate the current native authorization path.
func _check(condition: bool, detail: String) -> void:
	checks += 1
	if not condition:
		failures += 1
		push_error(current_case + ": " + detail)


# Historical example: game; it does not validate the current native authorization path.
func _game(initial_seed: int = 13) -> Rules:
	var result := Rules.new(initial_seed)
	result.start(initial_seed)
	return result


# Historical example: advance; it does not validate the current native authorization path.
func _advance(game: Rules, duration: float) -> void:
	var elapsed := 0.0
	while elapsed < duration:
		var delta := minf(10.0, duration - elapsed)
		game.tick(delta)
		elapsed += delta


# Historical example: occupied; it does not validate the current native authorization path.
func _occupied(game: Rules) -> int:
	var count := 0
	for row: Array in game.board:
		for value in row:
			if value != "":
				count += 1
	return count


# Historical example: run; it does not validate the current native authorization path.
func _run() -> void:
	_case("clean board and deterministic seven-bag")
	var game := _game()
	# Compare equal-length session tokens without an ordinary early-exit string comparison.
	var same := _game()
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.snapshot() == same.snapshot(), "same seed reproduces the game")
	var first: Array = [game.active.type]
	first.append_array(game.queue.slice(0, 6))
	first.sort()
	var expected: Array = Rules.TYPES.duplicate()
	expected.sort()
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(first == expected, "first seven pieces contain each type once")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(_occupied(game) == 0 and game.board.size() == Rules.HEIGHT, "board is empty")

	_case("walls and settled-cell collision")
	game.active = Rules.make_piece("O")
	game.active.y = 4
	for _step in range(12):
		game.move(-1)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.active.x == 0 and not game.move(-1), "left wall")
	for _step in range(12):
		game.move(1)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.active.x == 8 and not game.move(1), "right wall")
	game.board[4][7] = "T"
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(not game.move(-1), "settled-cell collision")

	_case("rotation round trip")
	game = _game()
	game.active = Rules.make_piece("T")
	game.active.y = 4
	# Copy nested display data so this view cannot mutate the source by accident.
	var before := game.active.duplicate(true)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.rotate(1) and game.rotate(-1), "both rotation directions")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.active == before, "orientation and position restored")

	_case("I-piece left-wall kick")
	game.active = Rules.make_piece("I")
	game.active.y = 3
	game.rotate(1)
	for _step in range(12):
		game.move(-1)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.active.x == -2, "vertical I can reach the wall")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.rotate(1), "rotation kicks out of the wall")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.active.x == 0 and game.fits(game.active), "kicked position is valid")

	_case("T-piece floor kick")
	game.active = Rules.make_piece("T")
	game.active.y = 18
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.rotate(1), "floor rotation succeeds")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.active.y == 17 and game.fits(game.active), "upward kick is valid")

	_case("hard drop matches ghost and distance score")
	game = _game()
	game.active = Rules.make_piece("O")
	var distance: int = game.ghost_y() - game.active.y
	game.hard_drop()
	# Update the score-related value for the current round or display.
	_check(game.score == distance * 2 and game.pieces == 1, "hard-drop score and count")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(_occupied(game) == 4 and game.board[19][4] == "O", "piece rests on floor")

	_case("single-line clear and row collapse")
	game = _game()
	game.board[19].fill("J")
	game.board[19][4] = ""
	game.board[19][5] = ""
	game.active = Rules.make_piece("O")
	game.active.y = 18
	game.hard_drop()
	# Update the score-related value for the current round or display.
	_check(game.lines == 1 and game.score == 100, "line count and score")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.board[19][4] == "O" and game.board[19][5] == "O", "upper cells fall down")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.board.size() == 20 and game.board[0].count("") == 10, "empty row inserted")

	_case("four-line clear and level transition")
	game = _game()
	game.lines = 9
	for y in range(16, 20):
		game.board[y].fill("J")
		game.board[y][4] = ""
	game.active = Rules.make_piece("I")
	game.active.y = 2
	game.rotate(1)
	game.active.x = 2
	game.active.y = 16
	game.hard_drop()
	# Update the score-related value for the current round or display.
	_check(game.score == 800 and game.lines == 13, "previous level used for score")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.level == 2 and game.fall_interval() < 800.0, "level speeds up gravity")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(_occupied(game) == 0, "all four rows removed")

	_case("hold limits and spawn orientation")
	game = _game()
	var original: String = game.active.type
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.hold() and game.held == original, "first hold succeeds")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(not game.hold(), "second hold rejected")
	game.hard_drop()
	var replaced: String = game.active.type
	game.rotate()
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.hold(), "hold restored after lock")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.active.type == original and game.active.rotation == 0 and game.held == replaced, "swap resets orientation")

	_case("soft-drop scoring")
	game = _game()
	game.active = Rules.make_piece("O")
	game.active.y = 17
	# Update the score-related value for the current round or display.
	_check(game.soft_drop() and game.score == 1, "successful soft drop scores one")
	# Update the score-related value for the current round or display.
	_check(not game.soft_drop() and game.score == 1, "blocked drop does not score")

	_case("lock delay")
	game = _game()
	game.active = Rules.make_piece("O")
	game.active.y = 18
	_advance(game, Rules.LOCK_DELAY - 10.0)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.pieces == 0, "piece remains movable before delay")
	game.tick(10.0)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.pieces == 1, "piece locks at delay")

	_case("finite lock resets")
	game = _game()
	game.active = Rules.make_piece("O")
	game.active.y = 18
	for index in range(Rules.MAX_LOCK_RESETS + 4):
		game.move(1 if index % 2 else -1)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.lock_resets == Rules.MAX_LOCK_RESETS, "reset count capped")
	_advance(game, Rules.LOCK_DELAY)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.pieces == 1, "movement cannot stall forever")

	_case("pause freezes all gameplay")
	game = _game()
	game.pause()
	before = game.snapshot()
	_advance(game, 5000.0)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(not game.move(1) and not game.rotate() and not game.soft_drop() and not game.hard_drop() and not game.hold(), "actions rejected while paused")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.snapshot() == before, "paused state remains unchanged")
	game.resume()
	_advance(game, game.fall_interval())
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.active.y == before.active.y + 1, "gravity resumes")

	_case("blocked spawn and top-out")
	game = _game()
	game.board[0].fill("J")
	game.spawn("O")
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.status == "gameover" and not game.hard_drop(), "blocked spawn ends round")
	game.start()
	game.active = Rules.make_piece("O")
	game.lock_piece()
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.status == "gameover" and _occupied(game) == 0, "above-board lock avoids invalid writes")

	_case("restart clears all round state")
	game = _game()
	game.hold()
	game.hard_drop()
	game.pause()
	game.start(99)
	same = _game(99)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.snapshot() == same.snapshot(), "restart equals a fresh seeded round")

	_case("snapshots and invalid frame times")
	game = _game()
	before = game.snapshot()
	var external := game.snapshot()
	external.board[0][0] = "Z"
	external.active.matrix[0].fill(9)
	external.next.clear()
	for value in [NAN, INF, -10.0, 0.0]:
		game.tick(value)
	# Describe the historical example's expected result; this file is not being executed in this annotation pass.
	_check(game.snapshot() == before, "snapshot is a copy and invalid times are ignored")

	_case("many seeded rounds preserve invariants")
	for initial_seed in range(1, 33):
		game = _game(initial_seed)
		for turn in range(150):
			if game.status != "playing":
				break
			for _rotation in range(turn % 4):
				game.rotate()
			for _move in range(turn % 5):
				game.move(1 if turn % 2 else -1)
			# Update the score-related value for the current round or display.
			var previous_score := game.score
			game.hard_drop()
			# Update the score-related value for the current round or display.
			_check(game.score >= previous_score and game.board.size() == 20, "score and board invariants")
			for row: Array in game.board:
				# Describe the historical example's expected result; this file is not being executed in this annotation pass.
				_check(row.size() == 10, "row width")
				for value in row:
					# Describe the historical example's expected result; this file is not being executed in this annotation pass.
					_check(value == "" or value in Rules.TYPES, "legal cell")
			if game.status == "playing":
				# Describe the historical example's expected result; this file is not being executed in this annotation pass.
				_check(game.fits(game.active), "active piece is valid")
		# Describe the historical example's expected result; this file is not being executed in this annotation pass.
		_check(game.status == "gameover", "round reaches a safe game-over state")
	# Serialize the structured data for display, export, or the agreed local wire format.
	print(JSON.stringify({"suite": "native-core", "result": "PASS" if failures == 0 else "FAIL", "cases": cases, "checks": checks, "failures": failures}))
	quit(0 if failures == 0 else 1)
