# SPDX-License-Identifier: Apache-2.0
# THE FRONT DESK: build the native game UI and route player input.
# The board state lives in C++; this script asks for actions and draws the returned snapshot.
# Reading route: _ready() -> _build_ui() -> input handlers -> _refresh_auth().

extends Control
## Native desktop UI and input. Launch locally from the Godot editor or CLI.

const Rules = preload("res://rules_view.gd")
const BoardView = preload("res://board_view.gd")
const ActivationController = preload("res://activation_controller.gd")
# Choose a display color from the game's palette.
const TEXT = Color("ecf1e7")
# Choose a display color from the game's palette.
const MUTED = Color("a4b2a5")
# Choose a display color from the game's palette.
const ACCENT = Color("c4ed89")
const MESSAGES = {
	"zh": {
		"title": "俄罗斯方块", "tagline": "找到节奏，留出空间。", "pause": "暂停", "resume": "继续", "restart": "重新开始",
		"score": "得分", "best": "最高分", "level": "等级", "lines": "消行", "next": "接下来", "hold": "暂存",
		"hold_note": "每个方块可交换一次", "hold_used": "落定后可再次交换", "help": "操作说明",
		"ready_title": "准备好了吗？", "ready_description": "拼满一行，就能腾出新的空间。", "start": "开始游戏",
		"ready_hint": "按 Enter 或空格开始", "paused_title": "休息一下", "paused_description": "棋盘会在这里等你。",
		"auto_paused": "窗口失去焦点后已自动暂停。", "resume_button": "继续游戏", "pause_hint": "按 P 或 Esc 继续",
		"over_title": "下局再来！", "over_description": "本局得分 %d · 消除 %d 行", "again": "再玩一次", "over_hint": "按 Enter 或 R 重新开始",
		"started": "游戏开始，祝你好运。", "cleared": "消除 %d 行！", "four": "漂亮！一次消除四行。",
		"paused": "游戏已暂停。", "resumed": "继续游戏。", "over": "游戏结束，得分 %d。",
		"footer": "← → 移动 · ↑ 旋转 · 空格直落 · C 暂存 · P 暂停",
		"help_text": "← / →：左右移动（可长按）　↓：加速下落　↑ / X：顺时针旋转　Z：逆时针旋转\nSpace：直接落下　C / Shift：暂存方块　P / Esc：暂停或继续　R：重新开始\n每消除 10 行升一级；单次消除 1 / 2 / 3 / 4 行得 100 / 300 / 500 / 800 × 当前等级。"
	},
	"en": {
		"title": "Block by block.", "tagline": "Find your rhythm. Make some space.", "pause": "Pause", "resume": "Resume", "restart": "Restart",
		"score": "Score", "best": "Personal best", "level": "Level", "lines": "Lines", "next": "Up next", "hold": "Hold",
		"hold_note": "One swap per piece", "hold_used": "Available after this piece lands", "help": "Controls",
		"ready_title": "Room for one more?", "ready_description": "Complete a row. Make space for what comes next.", "start": "Start playing",
		"ready_hint": "Press Enter or Space to start", "paused_title": "Take a breather.", "paused_description": "Your board will be right here.",
		"auto_paused": "Paused while this window was inactive.", "resume_button": "Back to the game", "pause_hint": "Press P or Esc to resume",
		"over_title": "One more round?", "over_description": "%d points · %d lines cleared", "again": "Play again", "over_hint": "Press Enter or R to restart",
		"started": "A fresh board. Good luck!", "cleared": "%d lines cleared!", "four": "Beautiful. Four lines at once!",
		"paused": "Game paused.", "resumed": "Back in the game.", "over": "Game over. Final score: %d.",
		"footer": "← → Move · ↑ Rotate · Space Drop · C Hold · P Pause",
		"help_text": "← / →: move (hold to repeat)   ↓: soft drop   ↑ / X: rotate clockwise   Z: counterclockwise\nSpace: hard drop   C / Shift: hold   P / Esc: pause / resume   R: restart\nLevel up every 10 lines. Clearing 1 / 2 / 3 / 4 lines scores 100 / 300 / 500 / 800 × your current level."
	}
}

# Let the caller decide whether this scene persists its personal-best score.
@export var save_high_score: bool = true
# Use a local profile-specific score file, separate from license evidence.
@export var score_file: String = "user://best.cfg"
# Keep the shared rules adapter used by drawing, input, and activation UI.
var model = Rules.new()
# Choose the UI language without changing gameplay or signed protocol bytes.
var language := "zh"
# Remember this profile's personal best separately from the current round score.
var best: int = 0
var last_revision: int = -1
var last_status := "ready"
var auto_paused := false
var feedback_key := ""
var feedback_value: int = 0
# Remember held controls and their repeat timing for responsive movement.
var held_keys: Dictionary = {}
# Remember translation keys for UI labels that need refreshing on a language switch.
var static_labels: Dictionary = {}
# Keep the preview controls that will draw the upcoming and held pieces.
var previews: Array[Control] = []
# Hold the drawing control that paints the model snapshot.
var board_view: Control
var score_label: Label
var best_label: Label
var level_label: Label
var lines_label: Label
var hold_note: Label
var feedback_label: Label
var overlay: PanelContainer
var overlay_title: Label
var overlay_description: Label
var overlay_hint: Label
var start_button: Button
var pause_button: Button
var restart_button: Button
var language_button: Button
var help_panel: PanelContainer
# Hold the coordinator that talks to the wallet helper and native verifier.
var activation: Node
var auth_label: Label
var verify_button: Button
var cancel_verify_button: Button


# Look up the selected language while retaining the existing fallback text.
func tr_game(key: String) -> String:
	return MESSAGES[language].get(key, key)


# Connect this node to its model, signals, and initial display state.
func _ready() -> void:
	# Update the score-related value for the current round or display.
	if score_file == "user://best.cfg":
		# Update the score-related value for the current round or display.
		score_file = "user://profiles/" + model.profile_name + "/best.cfg"
	_build_theme()
	_build_ui()
	activation = ActivationController.new()
	activation.setup(model)
	# Connect this signal to the handler that performs the next named step.
	activation.changed.connect(_refresh)
	# Connect this signal to the handler that performs the next named step.
	activation.activated.connect(_on_activated)
	add_child(activation)
	if save_high_score:
		# Read or write the local personal-best settings, separately from license storage.
		var config := ConfigFile.new()
		# Update the score-related value for the current round or display.
		if config.load(score_file) == OK:
			# Update the score-related value for the current round or display.
			var stored = config.get_value("score", "best", 0)
			if stored is int and stored >= 0:
				best = stored
	_translate()
	_refresh()
	start_button.grab_focus()


# Create the shared colors, fonts, spacing, and button styles.
func _build_theme() -> void:
	var font := SystemFont.new()
	font.font_names = PackedStringArray(["Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", "WenQuanYi Micro Hei", "sans-serif"])
	font.allow_system_fallback = true
	theme = Theme.new()
	theme.default_font = font
	theme.default_font_size = 15
	# Apply this presentation style; it does not affect game rules or authorization.
	theme.set_color("font_color", "Label", TEXT)
	for state in ["normal", "hover", "pressed", "focus", "disabled"]:
		var box := StyleBoxFlat.new()
		# Choose a display color from the game's palette.
		box.bg_color = Color("1a231d") if state != "hover" else Color("2b3927")
		# Choose a display color from the game's palette.
		box.border_color = ACCENT if state in ["focus", "hover"] else Color("344237")
		box.set_border_width_all(1)
		box.content_margin_left = 14
		box.content_margin_right = 14
		box.content_margin_top = 9
		box.content_margin_bottom = 9
		# Apply this presentation style; it does not affect game rules or authorization.
		theme.set_stylebox(state, "Button", box)
	# Apply this presentation style; it does not affect game rules or authorization.
	theme.set_color("font_color", "Button", TEXT)
	# Apply this presentation style; it does not affect game rules or authorization.
	theme.set_color("font_disabled_color", "Button", Color("657365"))


# Create a consistently styled text label.
func _label(text_value: String, font_size: int = 15, color: Color = TEXT) -> Label:
	var label := Label.new()
	# Update the visible label while keeping the underlying model unchanged.
	label.text = text_value
	# Apply this presentation style; it does not affect game rules or authorization.
	label.add_theme_font_size_override("font_size", font_size)
	# Apply this presentation style; it does not affect game rules or authorization.
	label.add_theme_color_override("font_color", color)
	return label


# Create a label and remember which translation key it uses.
func _translated_label(key: String, font_size: int = 13, color: Color = MUTED) -> Label:
	var label := _label(tr_game(key), font_size, color)
	static_labels[key] = label
	return label


# Create a button and connect its click to the supplied action.
func _button(key: String, callback: Callable) -> Button:
	var button := Button.new()
	# Update the visible label while keeping the underlying model unchanged.
	button.text = tr_game(key)
	button.focus_mode = Control.FOCUS_NONE
	# Connect this signal to the handler that performs the next named step.
	button.pressed.connect(callback)
	return button


# Create a flexible spacer so the layout has room to breathe.
func _spacer() -> Control:
	var spacer := Control.new()
	# Give this control its intended size or stretch behavior in the layout.
	spacer.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	return spacer


# Add a simple divider between neighboring UI sections.
func _separator(parent: Node) -> void:
	var separator := HSeparator.new()
	# Apply this presentation style; it does not affect game rules or authorization.
	separator.add_theme_constant_override("separation", 12)
	# Attach this control to its parent so Godot can lay it out and draw it.
	parent.add_child(separator)


# Assemble the board, side panels, controls, and license display.
func _build_ui() -> void:
	var margins := MarginContainer.new()
	margins.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	for side in ["left", "right", "top", "bottom"]:
		# Apply this presentation style; it does not affect game rules or authorization.
		margins.add_theme_constant_override("margin_" + side, 24 if side in ["left", "right"] else 16)
	add_child(margins)
	var column := VBoxContainer.new()
	# Apply this presentation style; it does not affect game rules or authorization.
	column.add_theme_constant_override("separation", 14)
	# Attach this control to its parent so Godot can lay it out and draw it.
	margins.add_child(column)
	var header := HBoxContainer.new()
	# Apply this presentation style; it does not affect game rules or authorization.
	header.add_theme_constant_override("separation", 12)
	# Attach this control to its parent so Godot can lay it out and draw it.
	column.add_child(header)
	# Attach this control to its parent so Godot can lay it out and draw it.
	header.add_child(_label("OGOP BLOCKS", 20, ACCENT))
	# Attach this control to its parent so Godot can lay it out and draw it.
	header.add_child(_spacer())
	language_button = _button("", _toggle_language)
	# Attach this control to its parent so Godot can lay it out and draw it.
	header.add_child(language_button)
	pause_button = _button("pause", _toggle_pause)
	# Attach this control to its parent so Godot can lay it out and draw it.
	header.add_child(pause_button)
	restart_button = _button("restart", start_new_game)
	# Attach this control to its parent so Godot can lay it out and draw it.
	header.add_child(restart_button)
	_separator(column)
	var heading := HBoxContainer.new()
	# Attach this control to its parent so Godot can lay it out and draw it.
	column.add_child(heading)
	# Attach this control to its parent so Godot can lay it out and draw it.
	heading.add_child(_translated_label("title", 30, TEXT))
	# Attach this control to its parent so Godot can lay it out and draw it.
	heading.add_child(_spacer())
	# Attach this control to its parent so Godot can lay it out and draw it.
	heading.add_child(_translated_label("tagline", 13))
	var auth_row := HBoxContainer.new()
	# Attach this control to its parent so Godot can lay it out and draw it.
	column.add_child(auth_row)
	auth_label = _label("正在读取本地验证资料", 12, MUTED)
	auth_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	# Give this control its intended size or stretch behavior in the layout.
	auth_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	# Attach this control to its parent so Godot can lay it out and draw it.
	auth_row.add_child(auth_label)
	verify_button = _button("连接钱包并验证", _begin_activation)
	# Attach this control to its parent so Godot can lay it out and draw it.
	auth_row.add_child(verify_button)
	var switch_button := _button("更换许可", _switch_license)
	# Attach this control to its parent so Godot can lay it out and draw it.
	auth_row.add_child(switch_button)
	cancel_verify_button = _button("取消", _cancel_activation)
	# Attach this control to its parent so Godot can lay it out and draw it.
	auth_row.add_child(cancel_verify_button)
	var commerce_button := _button("交易演示", _open_commerce)
	# Attach this control to its parent so Godot can lay it out and draw it.
	auth_row.add_child(commerce_button)
	var body := HBoxContainer.new()
	body.alignment = BoxContainer.ALIGNMENT_CENTER
	# Apply this presentation style; it does not affect game rules or authorization.
	body.add_theme_constant_override("separation", 28)
	# Give this control its intended size or stretch behavior in the layout.
	body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	# Attach this control to its parent so Godot can lay it out and draw it.
	column.add_child(body)
	var aspect := AspectRatioContainer.new()
	aspect.ratio = 0.5
	# Give this control its intended size or stretch behavior in the layout.
	aspect.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	# Give this control its intended size or stretch behavior in the layout.
	aspect.size_flags_vertical = Control.SIZE_EXPAND_FILL
	# Connect this signal to the handler that performs the next named step.
	body.resized.connect(func() -> void:
		# Give this control its intended size or stretch behavior in the layout.
		aspect.custom_minimum_size.x = maxf(150.0, minf(320.0, minf(body.size.y * 0.5, body.size.x - 198.0)))
	)
	# Attach this control to its parent so Godot can lay it out and draw it.
	body.add_child(aspect)
	board_view = BoardView.new()
	board_view.model = model
	# Attach this control to its parent so Godot can lay it out and draw it.
	aspect.add_child(board_view)
	_build_overlay()
	var sidebar := VBoxContainer.new()
	# Give this control its intended size or stretch behavior in the layout.
	sidebar.custom_minimum_size.x = 170
	# Apply this presentation style; it does not affect game rules or authorization.
	sidebar.add_theme_constant_override("separation", 9)
	# Attach this control to its parent so Godot can lay it out and draw it.
	body.add_child(sidebar)
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(_translated_label("score"))
	# Update the score-related value for the current round or display.
	score_label = _label("0", 40)
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(score_label)
	var best_row := HBoxContainer.new()
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(best_row)
	# Attach this control to its parent so Godot can lay it out and draw it.
	best_row.add_child(_translated_label("best", 12))
	# Attach this control to its parent so Godot can lay it out and draw it.
	best_row.add_child(_spacer())
	best_label = _label("0", 13)
	# Attach this control to its parent so Godot can lay it out and draw it.
	best_row.add_child(best_label)
	_separator(sidebar)
	var stats := HBoxContainer.new()
	# Apply this presentation style; it does not affect game rules or authorization.
	stats.add_theme_constant_override("separation", 32)
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(stats)
	for key in ["level", "lines"]:
		var stat := VBoxContainer.new()
		# Attach this control to its parent so Godot can lay it out and draw it.
		stats.add_child(stat)
		# Attach this control to its parent so Godot can lay it out and draw it.
		stat.add_child(_translated_label(key, 12))
		var value := _label("01" if key == "level" else "0", 25)
		# Attach this control to its parent so Godot can lay it out and draw it.
		stat.add_child(value)
		if key == "level":
			level_label = value
		else:
			lines_label = value
	_separator(sidebar)
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(_translated_label("next"))
	for index in range(3):
		var preview := Control.new()
		# Give this control its intended size or stretch behavior in the layout.
		preview.custom_minimum_size = Vector2(170, 42)
		# Connect this signal to the handler that performs the next named step.
		preview.draw.connect(_draw_preview.bind(preview, index))
		# Attach this control to its parent so Godot can lay it out and draw it.
		sidebar.add_child(preview)
		previews.append(preview)
	_separator(sidebar)
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(_translated_label("hold"))
	var held_preview := Control.new()
	# Give this control its intended size or stretch behavior in the layout.
	held_preview.custom_minimum_size = Vector2(170, 44)
	# Connect this signal to the handler that performs the next named step.
	held_preview.draw.connect(_draw_preview.bind(held_preview, -1))
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(held_preview)
	previews.append(held_preview)
	hold_note = _label("", 11, MUTED)
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(hold_note)
	feedback_label = _label("", 12, ACCENT)
	feedback_label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	# Give this control its intended size or stretch behavior in the layout.
	feedback_label.custom_minimum_size = Vector2(170, 36)
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(feedback_label)
	var empty := Control.new()
	# Give this control its intended size or stretch behavior in the layout.
	empty.size_flags_vertical = Control.SIZE_EXPAND_FILL
	# Attach this control to its parent so Godot can lay it out and draw it.
	sidebar.add_child(empty)
	var footer := HBoxContainer.new()
	# Attach this control to its parent so Godot can lay it out and draw it.
	column.add_child(footer)
	# Attach this control to its parent so Godot can lay it out and draw it.
	footer.add_child(_translated_label("footer", 12))
	# Attach this control to its parent so Godot can lay it out and draw it.
	footer.add_child(_spacer())
	var help_button := _button("help", _toggle_help)
	static_labels["help"] = help_button
	# Attach this control to its parent so Godot can lay it out and draw it.
	footer.add_child(help_button)
	help_panel = PanelContainer.new()
	# Show or hide this presentation element for the current screen state.
	help_panel.visible = false
	# Attach this control to its parent so Godot can lay it out and draw it.
	column.add_child(help_panel)
	var help_text := _translated_label("help_text", 13)
	help_text.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	# Attach this control to its parent so Godot can lay it out and draw it.
	help_panel.add_child(help_text)


# Build the start, pause, and game-over message layer.
func _build_overlay() -> void:
	overlay = PanelContainer.new()
	overlay.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var box := StyleBoxFlat.new()
	# Choose a display color from the game's palette.
	box.bg_color = Color(0.063, 0.082, 0.071, 0.96)
	box.set_content_margin_all(18)
	# Apply this presentation style; it does not affect game rules or authorization.
	overlay.add_theme_stylebox_override("panel", box)
	# Attach this control to its parent so Godot can lay it out and draw it.
	board_view.add_child(overlay)
	var center := CenterContainer.new()
	# Attach this control to its parent so Godot can lay it out and draw it.
	overlay.add_child(center)
	var stack := VBoxContainer.new()
	# Give this control its intended size or stretch behavior in the layout.
	stack.custom_minimum_size.x = 210
	# Apply this presentation style; it does not affect game rules or authorization.
	stack.add_theme_constant_override("separation", 18)
	# Attach this control to its parent so Godot can lay it out and draw it.
	center.add_child(stack)
	var mark := _label("■ ■ ■", 25, ACCENT)
	mark.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	# Attach this control to its parent so Godot can lay it out and draw it.
	stack.add_child(mark)
	overlay_title = _label("", 24)
	overlay_title.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay_title.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	# Attach this control to its parent so Godot can lay it out and draw it.
	stack.add_child(overlay_title)
	overlay_description = _label("", 13, MUTED)
	overlay_description.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay_description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	# Attach this control to its parent so Godot can lay it out and draw it.
	stack.add_child(overlay_description)
	start_button = _button("start", _primary_action)
	start_button.focus_mode = Control.FOCUS_ALL
	# Give this control its intended size or stretch behavior in the layout.
	start_button.custom_minimum_size.y = 44
	# Apply this presentation style; it does not affect game rules or authorization.
	start_button.add_theme_color_override("font_color", ACCENT)
	# Attach this control to its parent so Godot can lay it out and draw it.
	stack.add_child(start_button)
	overlay_hint = _label("", 11, MUTED)
	overlay_hint.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	overlay_hint.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	# Attach this control to its parent so Godot can lay it out and draw it.
	stack.add_child(overlay_hint)


# Draw a small centered preview of an upcoming or held piece.
func _draw_preview(control: Control, slot: int) -> void:
	# Paint this visual element using the current geometry and palette.
	control.draw_rect(Rect2(Vector2.ZERO, control.size), Color("1a231d"))
	var type_id: String = model.held if slot < 0 else model.queue[slot]
	if type_id.is_empty():
		return
	# Read the shape or rotation-offset table used by the rule implementation.
	var matrix: Array = Rules.SHAPES[type_id]
	# Compute screen or board geometry for the current position and cell size.
	var cells: Array[Vector2i] = []
	# Compute screen or board geometry for the current position and cell size.
	var minimum := Vector2i(4, 4)
	# Compute screen or board geometry for the current position and cell size.
	var maximum := Vector2i.ZERO
	for y in range(matrix.size()):
		for x in range(matrix[y].size()):
			if matrix[y][x] != 0:
				# Compute screen or board geometry for the current position and cell size.
				var position_value := Vector2i(x, y)
				cells.append(position_value)
				minimum = minimum.min(position_value)
				maximum = maximum.max(position_value)
	var unit := 17.0
	# Compute screen or board geometry for the current position and cell size.
	var extent := Vector2(maximum - minimum + Vector2i.ONE) * unit
	var origin := (control.size - extent) * 0.5
	var color: Color = BoardView.COLORS[type_id]
	if slot < 0 and not model.can_hold:
		color.a = 0.4
	for cell in cells:
		# Paint this visual element using the current geometry and palette.
		control.draw_rect(Rect2(origin + Vector2(cell - minimum) * unit, Vector2.ONE * (unit - 2)), color)


# Run this frame's updates, forwarding gameplay time to the native session.
func _process(delta: float) -> void:
	_repeat_inputs(minf(delta * 1000.0, 100.0))
	model.tick(delta * 1000.0)
	if last_revision != model.revision:
		_refresh()


# Handle relevant window/input events before normal gameplay key routing.
func _input(event: InputEvent) -> void:
	if event is InputEventKey and not event.pressed:
		# Translate the current keyboard state into the intended game action.
		held_keys.erase(event.physical_keycode if event.physical_keycode else event.keycode)


# Route gameplay keys that the UI has not already consumed.
func _unhandled_key_input(event: InputEvent) -> void:
	if not event is InputEventKey or not event.pressed or event.echo:
		return
	if event.ctrl_pressed or event.alt_pressed or event.meta_pressed:
		return
	# Translate the current keyboard state into the intended game action.
	var code: int = event.physical_keycode if event.physical_keycode else event.keycode
	# Translate the current keyboard state into the intended game action.
	if code in [KEY_P, KEY_ESCAPE]:
		_toggle_pause()
	# Translate the current keyboard state into the intended game action.
	elif code == KEY_R:
		start_new_game()
	# Translate the current keyboard state into the intended game action.
	elif model.status in ["ready", "gameover"] and code in [KEY_ENTER, KEY_KP_ENTER, KEY_SPACE]:
		start_new_game()
	elif model.status == "playing":
		match code:
			# Translate the current keyboard state into the intended game action.
			KEY_LEFT, KEY_RIGHT, KEY_DOWN:
				_perform_key(code)
				held_keys.erase(code)
				# Translate the current keyboard state into the intended game action.
				held_keys[code] = {"elapsed": 0.0, "next": 40.0 if code == KEY_DOWN else 150.0}
			# Translate the current keyboard state into the intended game action.
			KEY_UP, KEY_X, KEY_Z, KEY_SPACE, KEY_C, KEY_SHIFT:
				_perform_key(code)
			_:
				return
	else:
		return
	get_viewport().set_input_as_handled()
	_refresh()


# Translate a recognized key into one model action.
func _perform_key(code: int) -> void:
	match code:
		# Translate the current keyboard state into the intended game action.
		KEY_LEFT: model.move(-1)
		# Translate the current keyboard state into the intended game action.
		KEY_RIGHT: model.move(1)
		# Translate the current keyboard state into the intended game action.
		KEY_DOWN: model.soft_drop()
		# Translate the current keyboard state into the intended game action.
		KEY_UP, KEY_X: model.rotate(1)
		# Translate the current keyboard state into the intended game action.
		KEY_Z: model.rotate(-1)
		# Translate the current keyboard state into the intended game action.
		KEY_SPACE: model.hard_drop()
		# Translate the current keyboard state into the intended game action.
		KEY_C, KEY_SHIFT: model.hold()


# Implement held-key delays and repeat intervals without blocking the frame loop.
func _repeat_inputs(delta: float) -> void:
	if model.status != "playing":
		return
	var horizontal: int = 0
	for code: int in held_keys:
		# Translate the current keyboard state into the intended game action.
		if code in [KEY_LEFT, KEY_RIGHT]:
			horizontal = code
	for code: int in held_keys:
		var timer: Dictionary = held_keys[code]
		# Translate the current keyboard state into the intended game action.
		if code != KEY_DOWN and code != horizontal:
			timer.elapsed = 0.0
			timer.next = 150.0
			continue
		timer.elapsed += delta
		while timer.elapsed >= timer.next and model.status == "playing":
			timer.elapsed -= timer.next
			# Translate the current keyboard state into the intended game action.
			timer.next = 40.0 if code == KEY_DOWN else 45.0
			_perform_key(code)


## Central session boundary reserved for future OGOP authorization integration.
# Ask the model to start a new round and reset presentation-only input state.
func start_new_game() -> void:
	_store_best()
	held_keys.clear()
	auto_paused = false
	# Show or hide this presentation element for the current screen state.
	help_panel.visible = false
	model.start(Time.get_ticks_usec())
	_refresh()
	get_viewport().gui_release_focus()


# Pause the board and remember whether focus loss caused it.
func pause_game(automatic: bool = false) -> void:
	if model.pause():
		auto_paused = automatic
		held_keys.clear()
		_refresh()


# Ask the normal model entry to resume, preserving its authorization gate.
func resume_game() -> void:
	if model.resume():
		auto_paused = false
		held_keys.clear()
		# Show or hide this presentation element for the current screen state.
		help_panel.visible = false
		_refresh()
		get_viewport().gui_release_focus()


# Choose pause or resume from the current gameplay state.
func _toggle_pause() -> void:
	if model.status == "playing":
		pause_game()
	elif model.status == "paused":
		resume_game()


# Choose the main start/resume action for the current overlay.
func _primary_action() -> void:
	if model.status == "paused":
		resume_game()
	else:
		start_new_game()


# Show or hide the control instructions.
func _toggle_help() -> void:
	# Show or hide this presentation element for the current screen state.
	help_panel.visible = not help_panel.visible
	if help_panel.visible:
		pause_game()


# Switch display language without changing game rules or authorization.
func _toggle_language() -> void:
	language = "en" if language == "zh" else "zh"
	held_keys.clear()
	_translate()
	_refresh()


# Refresh remembered labels and controls using the current language.
func _translate() -> void:
	for key: String in static_labels:
		# Update the visible label while keeping the underlying model unchanged.
		static_labels[key].text = tr_game(key)
	# Update the visible label while keeping the underlying model unchanged.
	language_button.text = "EN" if language == "zh" else "中文"
	# Update the visible label while keeping the underlying model unchanged.
	restart_button.text = tr_game("restart")
	get_window().title = "OGOP Blocks · " + tr_game("title") + " · " + model.profile_name


# Refresh the visible board, counters, previews, and overlay from model data.
func _refresh() -> void:
	# Update the score-related value for the current round or display.
	best = maxi(best, model.score)
	for event: Dictionary in model.drain_events():
		match event.kind:
			"start": feedback_key = "started"
			"pause": feedback_key = "paused"
			"resume": feedback_key = "resumed"
			"gameover":
				feedback_key = "over"
				# Update the score-related value for the current round or display.
				feedback_value = model.score
			"lock":
				if event.data.cleared > 0:
					feedback_key = "four" if event.data.cleared == 4 else "cleared"
					feedback_value = event.data.cleared
		if event.kind in ["lock", "pause", "gameover"]:
			_store_best()
	# Update the visible label while keeping the underlying model unchanged.
	score_label.text = str(model.score)
	# Update the visible label while keeping the underlying model unchanged.
	best_label.text = str(best)
	# Update the visible label while keeping the underlying model unchanged.
	level_label.text = "%02d" % model.level
	# Update the visible label while keeping the underlying model unchanged.
	lines_label.text = str(model.lines)
	# Update the visible label while keeping the underlying model unchanged.
	hold_note.text = tr_game("hold_note" if model.can_hold else "hold_used")
	# Update the visible label while keeping the underlying model unchanged.
	feedback_label.text = tr_game(feedback_key) if feedback_key != "" else ""
	if feedback_key in ["cleared", "over"]:
		# Update the visible label while keeping the underlying model unchanged.
		feedback_label.text = feedback_label.text % feedback_value
	# Update the visible label while keeping the underlying model unchanged.
	pause_button.text = tr_game("resume" if model.status == "paused" else "pause")
	# Reflect availability in the UI; the native gate still checks the real action.
	pause_button.disabled = model.status not in ["playing", "paused"]
	# Reflect availability in the UI; the native gate still checks the real action.
	restart_button.disabled = model.status == "ready"
	# Show or hide this presentation element for the current screen state.
	overlay.visible = model.status != "playing"
	if model.status != "playing":
		held_keys.clear()
		var title_key := "ready_title"
		var description_key := "ready_description"
		var button_key := "start"
		var hint_key := "ready_hint"
		if model.status == "paused":
			title_key = "paused_title"
			description_key = "auto_paused" if auto_paused else "paused_description"
			button_key = "resume_button"
			hint_key = "pause_hint"
		elif model.status == "gameover":
			title_key = "over_title"
			description_key = "over_description"
			button_key = "again"
			hint_key = "over_hint"
		# Update the visible label while keeping the underlying model unchanged.
		overlay_title.text = tr_game(title_key)
		# Update the visible label while keeping the underlying model unchanged.
		overlay_description.text = tr_game(description_key)
		if model.status == "gameover":
			# Update the visible label while keeping the underlying model unchanged.
			overlay_description.text = overlay_description.text % [model.score, model.lines]
		# Update the visible label while keeping the underlying model unchanged.
		start_button.text = tr_game(button_key)
		# Update the visible label while keeping the underlying model unchanged.
		overlay_hint.text = tr_game(hint_key)
		if last_status != model.status:
			start_button.grab_focus()
	# Ask Godot to repaint on its normal draw cycle.
	board_view.queue_redraw()
	for preview in previews:
		# Ask Godot to repaint on its normal draw cycle.
		preview.queue_redraw()
	last_revision = model.revision
	last_status = model.status
	_refresh_auth()


# Clear held inputs and ask the activation coordinator to begin.
func _begin_activation() -> void:
	pause_game()
	activation.begin_activation()


# Ask the activation coordinator to cancel its pending request.
func _cancel_activation() -> void:
	activation.cancel()


# Start a deliberate wallet selection for another license.
func _switch_license() -> void:
	pause_game()
	activation.begin_activation(true)


# Open the local transaction demonstration through the wallet coordinator.
func _open_commerce() -> void:
	pause_game()
	activation.open_commerce()


# Refresh the view after native verification reports a usable capability.
func _on_activated() -> void:
	if model.status == "paused":
		resume_game()
	else:
		start_new_game()


# Render authorization progress, expiry, and errors; this display cannot unlock play.
func _refresh_auth() -> void:
	if activation == null:
		return
	var state: Dictionary = activation.auth
	var valid: bool = state.get("state") == "valid"
	# Distinguish normal first-connection events from later account or network changes.
	var busy: bool = state.get("state") in ["verifying", "connecting", "sign"]
	# Reflect availability in the UI; the native gate still checks the real action.
	verify_button.disabled = busy
	# Update the visible label while keeping the underlying model unchanged.
	verify_button.text = ("重新验证" if valid else "连接钱包并验证") if language == "zh" else ("Reverify" if valid else "Connect wallet")
	# Show or hide this presentation element for the current screen state.
	cancel_verify_button.visible = busy
	if valid:
		var seconds: int = int(state.get("remaining", "0"))
		var countdown := "%02d:%02d:%02d" % [int(seconds / 3600), int(seconds / 60) % 60, seconds % 60]
		var deadline := Time.get_datetime_string_from_unix_time(int(state.get("expires_at", "0"))).replace("T", " ")
		# Update the visible label while keeping the underlying model unchanged.
		auth_label.text = ("离线剩余 " if language == "zh" else "Offline time ") + countdown + " · " + deadline + " UTC"
		auth_label.tooltip_text = "本地开发链 · License " + str(state.get("token_id", "")) + " · " + str(state.get("owner", ""))
	else:
		# Update the visible label while keeping the underlying model unchanged.
		auth_label.text = str(state.get("reason", "请连接钱包完成验证"))
		held_keys.clear()
		# Show or hide this presentation element for the current screen state.
		overlay.visible = true
		# Update the visible label while keeping the underlying model unchanged.
		overlay_title.text = "正在验证" if busy else "需要验证许可"
		# Update the visible label while keeping the underlying model unchanged.
		overlay_description.text = auth_label.text
		# Update the visible label while keeping the underlying model unchanged.
		overlay_hint.text = "完成验证后方可游玩；重启不会重置原有效期。"
		# Reflect availability in the UI; the native gate still checks the real action.
		start_button.disabled = true
		# Reflect availability in the UI; the native gate still checks the real action.
		pause_button.disabled = true
		# Reflect availability in the UI; the native gate still checks the real action.
		restart_button.disabled = true
	if valid:
		# Reflect availability in the UI; the native gate still checks the real action.
		start_button.disabled = false


# Expose the existing display snapshot for callers of the scene.
func get_snapshot() -> Dictionary:
	return model.snapshot()


# Persist the personal best in this local profile's score file.
func _store_best() -> void:
	# Update the score-related value for the current round or display.
	best = maxi(best, model.score)
	if not save_high_score:
		return
	# Read or write the local personal-best settings, separately from license storage.
	var config := ConfigFile.new()
	# Update the score-related value for the current round or display.
	if config.load(score_file) == OK:
		# Update the score-related value for the current round or display.
		var stored = config.get_value("score", "best", 0)
		if stored is int:
			best = maxi(best, stored)
	config.set_value("score", "best", best)
	# A read-only profile must not prevent playing.
	# Read or write the local personal-best settings, separately from license storage.
	config.save(score_file)


# Handle the engine notification, including orderly shutdown where requested.
func _notification(what: int) -> void:
	# Respond to this engine lifecycle event, such as focus loss or a close request.
	if what == NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready():
		pause_game(true)
	# Respond to this engine lifecycle event, such as focus loss or a close request.
	elif what == NOTIFICATION_WM_CLOSE_REQUEST:
		_store_best()
