# SPDX-License-Identifier: Apache-2.0
# THE PAINTBRUSH: draw the board, falling piece, and landing preview.
# Drawing a block does not move it; the native session owns all gameplay changes.

extends Control
## Native Godot drawing only. Gameplay authority belongs to the C++ session.

# Read board dimensions and display shapes from the presentation adapter.
const Rules = preload("res://rules_view.gd")
const COLORS = {
	# Choose a display color from the game's palette.
	"I": Color("75d5d9"), "J": Color("8faaf0"), "L": Color("eead71"),
	# Choose a display color from the game's palette.
	"O": Color("e9d77e"), "S": Color("a4d993"), "T": Color("b4a0df"), "Z": Color("e88e8d")
}
# Keep the shared rules adapter used by drawing, input, and activation UI.
var model: Rules


# Connect this node to its model, signals, and initial display state.
func _ready() -> void:
	# Connect this signal to the handler that performs the next named step.
	resized.connect(queue_redraw)
	# Let input pass through this drawing surface to the surrounding controls.
	mouse_filter = Control.MOUSE_FILTER_IGNORE


# Paint the current display snapshot without changing the game state.
func _draw() -> void:
	# Paint this visual element using the current geometry and palette.
	draw_rect(Rect2(Vector2.ZERO, size), Color("121a16"))
	if model == null:
		return
	# Size each grid cell from the current board width.
	var unit := size.x / float(Rules.WIDTH)
	# Draw vertical grid lines between columns.
	for x in range(1, Rules.WIDTH):
		# Paint this visual element using the current geometry and palette.
		draw_line(Vector2(x * unit, 0), Vector2(x * unit, size.y), Color("25332a"), 1.0)
	# Draw horizontal grid lines between rows.
	for y in range(1, Rules.HEIGHT):
		# Paint this visual element using the current geometry and palette.
		draw_line(Vector2(0, y * unit), Vector2(size.x, y * unit), Color("25332a"), 1.0)
	# Paint the settled cells from the current native snapshot.
	for y in range(Rules.HEIGHT):
		for x in range(Rules.WIDTH):
			# An empty string means an empty cell; a letter picks its display color.
			var type_id: String = model.board[y][x]
			if type_id != "":
				_cell(x, y, type_id, unit)
	# Draw an active piece only when the snapshot contains one.
	if not model.active.is_empty():
		var piece: Dictionary = model.active
		if model.status == "playing":
			# Paint the ghost at the predicted landing row before the solid falling piece.
			_piece(piece, model.ghost_y(), unit, true)
		_piece(piece, piece.y, unit, false)
	# Paint this visual element using the current geometry and palette.
	draw_rect(Rect2(Vector2.ZERO, size), Color("52634f"), false, 1.0)


# Paint only the occupied cells of this piece, clipping cells above and below the board.
func _piece(piece: Dictionary, row: int, unit: float, ghost: bool) -> void:
	for y in range(piece.matrix.size()):
		for x in range(piece.matrix[y].size()):
			if piece.matrix[y][x] != 0 and row + y >= 0 and row + y < Rules.HEIGHT:
				_cell(piece.x + x, row + y, piece.type, unit, ghost)


# Draw one occupied cell with the matching palette and spacing.
func _cell(x: int, y: int, type_id: String, unit: float, ghost: bool = false) -> void:
	# Compute screen or board geometry for the current position and cell size.
	var box := Rect2(Vector2(x, y) * unit + Vector2(2, 2), Vector2.ONE * (unit - 4))
	var color: Color = COLORS[type_id]
	if ghost:
		# Use transparency to distinguish a landing preview from a real settled block.
		color.a = 0.6
		# Paint this visual element using the current geometry and palette.
		draw_rect(box.grow(-1), color, false, 1.5)
	else:
		# Paint this visual element using the current geometry and palette.
		draw_rect(box, color)
		# Paint this visual element using the current geometry and palette.
		draw_rect(Rect2(box.position, Vector2(box.size.x, 3)), Color(1, 1, 1, 0.2))
		# Paint this visual element using the current geometry and palette.
		draw_rect(Rect2(box.position + Vector2(0, box.size.y - 3), Vector2(box.size.x, 3)), Color(0, 0, 0, 0.14))
