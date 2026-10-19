# SPDX-License-Identifier: Apache-2.0
# THE WALLET COORDINATOR: connect UI, local wallet messages, and native verification.
# A browser response is a parcel to inspect, not a golden ticket into the game.
# Reading route: begin_activation() -> _open_bridge() -> _message() -> _poll_operation().

extends Node
## Wallet transport and progress only. No script-supplied boolean unlocks the game.

# Let the UI subscribe to changed without polling every tiny detail.
signal changed
# Let the UI subscribe to activated without polling every tiny detail.
signal activated

# Keep the shared rules adapter used by drawing, input, and activation UI.
var model: RefCounted
# Keep the authorization display state reported by native code or the coordinator.
var auth: Dictionary = {"state":"verifying", "reason":"正在读取本地验证资料"}
# Remember the native job currently awaited by the coordinator.
var _operation := "startup"
# Hold the child process and its standard-stream pipes for local wallet messages.
var _pipe: Dictionary = {}
# Collect partial incoming bytes until a complete newline-delimited message arrives.
var _buffer := PackedByteArray()
# Match replies to this activation request rather than an older conversation.
var _request_id := ""
# Match messages to the helper process that owns this temporary session.
var _bridge_session := ""
# Remember whether this helper is serving activation or the commerce demo.
var _bridge_mode := ""
# Ignore pending UI results after the player cancels this activation.
var _cancelled := false
# Accumulate a small polling interval without blocking a frame.
var _elapsed := 0.0
# Avoid emitting the same display update over and over when nothing changed.
var _last_auth_text := ""


# Attach the activation coordinator to the shared native game session.
func setup(rules: RefCounted) -> void:
	# Use the same native rules session as the game, rather than creating a second verifier.
	model = rules
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if model.native_session == null:
		auth = {"state":"error", "reason":model.initial_error if not model.initial_error.is_empty() else "原生验证模块尚未构建。当前为源码交付，游戏保持锁定。"}
		_operation = ""


# Try a native refresh first, or open the wallet when a new grant is needed.
func begin_activation(force_wallet: bool = false) -> void:
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if model.native_session == null:
		changed.emit()
		return
	# Keep one native activation job in flight at a time.
	if not _operation.is_empty():
		return
	# Allow replies for this newly started activation request.
	_cancelled = false
	# Ask the shared native session to do this work, then use its checked result.
	var current: Dictionary = model.native_session.call("auth_status")
	if force_wallet and current.get("state") != "error":
		_open_bridge("activation")
		return
	# Ask the shared native session to do this work, then use its checked result.
	var started: bool = model.native_session.call("request_refresh")
	if started:
		# Wait for the native refresh result before asking the wallet for another signature.
		_operation = "refresh"
	else:
		# Ask the shared native session to do this work, then use its checked result.
		var retry: bool = model.native_session.call("initialize", model.user_directory)
		if retry:
			# Wait for initialization to retry after an earlier backend failure.
			_operation = "retry"
		else:
			# Ask the shared native session to do this work, then use its checked result.
			var status: Dictionary = model.native_session.call("auth_status")
			_fail(str(status.get("reason", "原生验证模块尚未就绪。")))


# Open the transaction helper while resolving conflicting activation work.
func open_commerce() -> void:
	if _bridge_mode == "activation" or _operation in ["refresh", "retry", "prepare", "finish"]:
		cancel()
	_open_bridge("commerce")


# Invalidate pending acceptance and close the local wallet connection.
func cancel() -> void:
	# Ignore unfinished UI acceptance from the request being cancelled.
	_cancelled = true
	# Retire the old request ID so late replies cannot match a fresh request.
	_request_id = ""
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if model.native_session != null:
		# Ask the shared native session to do this work, then use its checked result.
		model.native_session.call("cancel_pending")
	_close_bridge()
	auth = {"state":"needs_wallet", "reason":"本次激活已取消；已提交的链上交易不会因此撤回。"}
	changed.emit()


# Find the local Node helper, open pipes, and prepare a fresh wallet request ID.
func _open_bridge(mode: String) -> void:
	_close_bridge()
	# Resolve Godot's virtual path to a real local filesystem path.
	var script := ProjectSettings.globalize_path("res://../../tools/activation-wallet/bridge.mjs")
	# An exported game locates helper files relative to its executable, not the editor project.
	if not OS.has_feature("editor"):
		script = OS.get_executable_path().get_base_dir().path_join("../../tools/activation-wallet/bridge.mjs").simplify_path()
	if not FileAccess.file_exists(script):
		_fail("未找到本机钱包工具，请保留完整运行包的目录结构。")
		return
	var binary := OS.get_environment("OGOP_NODE")
	# Prefer the bundled Node runtime; fall back to node on PATH for source development.
	if binary.is_empty():
		var bundled_node := OS.get_executable_path().get_base_dir().path_join("../../runtime/node.exe" if OS.get_name() == "Windows" else "../../runtime/node").simplify_path()
		binary = bundled_node if FileAccess.file_exists(bundled_node) else "node"
	# Start the owned Node helper and keep pipes for its request/reply conversation.
	_pipe = OS.execute_with_pipe(binary, PackedStringArray([script]), false)
	if _pipe.is_empty():
		_fail("无法启动 Node 钱包工具。需要 Node 24 及已安装的本地依赖。")
		return
	# Discard partial input from the previous helper conversation.
	_buffer = PackedByteArray()
	# Wait for the new helper's ready message before accepting its session ID.
	_bridge_session = ""
	# Remember whether this browser visit serves activation or the commerce demo.
	_bridge_mode = mode
	# Generate a fresh unpredictable ID for this request conversation.
	_request_id = Crypto.new().generate_random_bytes(16).hex_encode()
	if mode == "activation":
		# Distinguish normal first-connection events from later account or network changes.
		auth = {"state":"connecting", "reason":"请在打开的钱包确认页连接钱包，选择本游戏许可。"}
	changed.emit()


# Write one newline-delimited message to the local helper.
func _send(message: Dictionary) -> bool:
	if _pipe.is_empty():
		return false
	# Serialize the structured data for display, export, or the agreed local wire format.
	var data := (JSON.stringify(message) + "\n").to_utf8_buffer()
	if not _pipe.stdio.store_buffer(data):
		_fail("钱包通信写入失败；请重新发起验证。")
		_close_bridge()
		return false
	return true


# Close pipes and stop the helper process owned by this coordinator.
func _close_bridge() -> void:
	if not _pipe.is_empty():
		var pid: int = _pipe.pid
		# Close our end of the command/reply pipe.
		_pipe.stdio.close()
		# Release the separate helper error stream too.
		_pipe.stderr.close()
		# Check whether our helper is still alive before reading or stopping it.
		if OS.is_process_running(pid):
			# Stop only the helper process this coordinator owns.
			OS.kill(pid)
	_pipe = {}
	# Discard partial input from the previous helper conversation.
	_buffer = PackedByteArray()
	# Wait for the new helper's ready message before accepting its session ID.
	_bridge_session = ""


# Expose a readable failure state to the UI without granting permission.
func _fail(message: String) -> void:
	auth = {"state":"error", "reason":message}
	changed.emit()


# Accept only messages from the current session and request, then ask native code to verify.
func _message(message: Dictionary) -> void:
	if message.get("type") == "ready":
		_bridge_session = message.get("session", "")
		var url: String = message.get("url", "")
		# Accept only the helper's local loopback URL before opening a browser.
		if not url.begins_with("http://127.0.0.1:"):
			_fail("钱包工具返回了错误的本机地址。")
			_close_bridge()
			return
		if _bridge_mode == "activation":
			_send({"type":"begin", "id":_request_id})
		# Open the local confirmation URL in the player's browser.
		OS.shell_open(url)
		return
	# Drop messages that do not belong to the currently connected helper.
	if _bridge_session.is_empty() or message.get("session") != _bridge_session:
		return
	if message.get("type") == "error":
		_fail(str(message.get("message", "钱包工具发生错误")))
		return
	if message.get("id") != _request_id or _cancelled:
		return
	match message.get("type"):
		"connected":
			# Keep one native activation job in flight at a time.
			if not _operation.is_empty():
				return
			# Ask the shared native session to do this work, then use its checked result.
			if model.native_session.call("prepare_grant", str(message.owner), str(message.token_id)):
				_operation = "prepare"
			else:
				_fail("原生模块未接受本次授权请求，请重新发起。")
		"registered":
			# Keep one native activation job in flight at a time.
			if not _operation.is_empty():
				return
			# Ask the shared native session to do this work, then use its checked result.
			if model.native_session.call("finish_activation", str(message.tx_hash)):
				_operation = "finish"
			else:
				_fail("原生模块未接受登记核验请求，请重新发起。")
		"cancelled":
			cancel()


# Collect bounded pipe chunks and split complete JSON messages at newline boundaries.
func _read_pipe() -> void:
	if _pipe.is_empty():
		return
	var available: int = _pipe.stdio.get_length()
	if available > 0:
		_buffer.append_array(_pipe.stdio.get_buffer(mini(available, 65536)))
	if _buffer.size() > 131072:
		_fail("钱包消息超过资源上限。")
		_close_bridge()
		return
	var newline := _buffer.find(10)
	while newline >= 0:
		var line := _buffer.slice(0, newline).get_string_from_utf8()
		_buffer = _buffer.slice(newline + 1)
		# Parse the received JSON; its contents still need the checks around this call.
		var value = JSON.parse_string(line)
		if value is Dictionary:
			_message(value)
		newline = _buffer.find(10)
	if _pipe.is_empty():
		return
	var errors: int = _pipe.stderr.get_length()
	if errors > 0:
		var detail: String = _pipe.stderr.get_buffer(mini(errors, 2048)).get_string_from_utf8()
		_fail("钱包辅助程序：" + detail.left(1000))
	# Check whether our helper is still alive before reading or stopping it.
	if not OS.is_process_running(_pipe.pid):
		_close_bridge()
		if _bridge_mode == "activation":
			_fail("钱包辅助程序已退出；已保存的有效离线凭证不因此撤销。")


# Collect the native task result and move the wallet conversation to its next step.
func _poll_operation() -> void:
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if model.native_session == null or _operation.is_empty():
		return
	# Ask the shared native session to do this work, then use its checked result.
	var result: Dictionary = model.native_session.call("poll_operation")
	if result.is_empty() or result.get("state") == "verifying":
		return
	var previous := _operation
	_operation = ""
	model._sync()
	# Keep cancelled requests from restarting activation through a late response.
	if _cancelled:
		# Ask the shared native session to do this work, then use its checked result.
		model.native_session.call("cancel_pending")
		return
	auth = result
	if result.get("state") == "sign":
		auth["reason"] = "请在钱包确认页核对设备授权并签名，然后提交登记交易。"
		_send({"type":"wallet_request", "id":_request_id, "grant":result.grant,
			"grant_id":result.grant_id, "device_proof":result.device_proof})
	elif result.get("state") == "valid":
		if previous != "startup":
			_send({"type":"complete"})
			_bridge_mode = "complete"
			# Retire the old request ID so late replies cannot match a fresh request.
			_request_id = ""
			activated.emit()
	elif previous in ["refresh", "retry"]:
		# New ownership or authorization versions retire old grants.
		if result.get("state") in ["needs_wallet", "expired"] or result.get("reason", "") in ["OWNER_OR_EPOCH_MISMATCH", "GRANT_INACTIVE", "INVALID_GRANT"]:
			_open_bridge("activation")
	changed.emit()


# Poll helper messages and native work at short intervals, leaving the frame loop responsive.
func _process(delta: float) -> void:
	if model == null:
		return
	_read_pipe()
	_poll_operation()
	_elapsed += delta
	if _elapsed < 0.2:
		return
	_elapsed = 0.0
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if model.native_session != null:
		# Ask the shared native session to do this work, then use its checked result.
		var current: Dictionary = model.native_session.call("auth_status")
		if current.get("state") in ["valid", "verifying"]:
			auth = current
		# Distinguish normal first-connection events from later account or network changes.
		elif current.get("state") == "expired" and auth.get("state") not in ["connecting", "sign"]:
			auth = current
		elif auth.get("state") == "valid":
			auth = current
	# Serialize the structured data for display, export, or the agreed local wire format.
	var text := JSON.stringify(auth)
	if text != _last_auth_text:
		_last_auth_text = text
		changed.emit()


func _exit_tree() -> void:
	_close_bridge()
	# Handle a missing native session explicitly instead of pretending the game is authorized.
	if model != null and model.native_session != null:
		# Ask the shared native session to do this work, then use its checked result.
		var result: Dictionary = model.native_session.call("shutdown")
		if result.get("state") == "error":
			push_error("保存授权时间失败：" + str(result.get("reason", "未知错误")))
