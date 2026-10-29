# OGOP Blocks · 原生桌面俄罗斯方块

版本：0.2.0-dev 源码。运行目标：Godot 4.6.x 标准版与 C++ 原生扩展。**Linux 版本已构建、导出并完成无界面启动检查；Windows 已交叉编译并导出 EXE。完整钱包授权流程未验收。若没有对应平台原生模块，游戏保持锁定。**

完整环境、部署、后续构建及操作说明见[本地 MVP 开发入口](../../prototype/activation/README.md)。原生库构建说明见[授权内核](../../native/activation-core/README.md)。构建与业务验收分别记录，最新发行见[当前实施状态](../../implementation/current-status.md)。

## 玩家流程

1. 启动原生游戏，点击“连接钱包并验证”。
2. 在单独的本机确认页连接 MetaMask／Rabby，选择本游戏 License，签署并提交设备登记。
3. 游戏原生内核核验签名、清单、部署、链证明与授权后允许游玩。
4. 显示固定截止时间；关闭钱包、断网、重启不会重置期限。
5. 到期暂停当前棋盘，重新验证成功后继续。设备授权仍有效时不需要重复链上登记。

棋盘、输入、计时和验证均在原生游戏进程内。浏览器只负责钱包及商业确认，不运行游戏，没有运行凭证签发权。当前链仅为本地开发 Anvil，生产最终性与正式选链另行处理。

## 玩法与操作

10 × 20 棋盘、七种方块、七袋随机、SRS 旋转、三块预览、落点轮廓、hold、软降／直落计分、每十行升级、落地延迟、暂停及本机最高分。权威规则与棋盘已迁入 C++；当前迁移行为尚未运行验收。

| 按键 | 操作 |
|---|---|
| ← / → | 移动，支持长按 |
| ↑ / X、Z | 顺时针、逆时针旋转 |
| ↓、Space | 软降、直落 |
| C / Shift | 暂存／交换 |
| P / Esc | 暂停／继续 |
| R、Enter | 重开、开始；同样受到原生授权约束 |

默认用户资料在 `user://profiles/default/`；双玩家演示分别用 `-- --ogop-profile=a` 与 `-- --ogop-profile=b`，设备密钥、凭证和分数互相分开。profile 名仅为开发隔离，不代表钱包身份。

## 工程结构

英文代码导读见[源码阅读指南](../../implementation/code-reading-guide.md)：从界面、原生游戏规则一路读到设备授权、NFT 与链上证据。

| 位置 | 职责 |
|---|---|
| [project.godot](project.godot)、[main.tscn](main.tscn) | 原生工程与场景入口 |
| [native/authorized_game_session.cpp](native/authorized_game_session.cpp) | 原生权威规则、棋盘与授权门槛 |
| [rules_view.gd](rules_view.gd) | 只读显示快照与原生调用适配，无脚本规则后备 |
| [activation_controller.gd](activation_controller.gd) | 钱包子进程管道、进度、取消和 UI 状态 |
| [game.gd](game.gd)、[board_view.gd](board_view.gd) | 原生界面、键盘与棋盘绘制 |
| [ogop.gdextension](ogop.gdextension) | 动态原生模块入口；没有随仓库提供二进制 |
| [core.gd](core.gd) | 0.1.0 独立版的规则参考，授权入口不加载它 |

## 既有验证记录的边界

[verification.json](verification.json)和 `tests/` 保存 0.1.0 独立游戏的历史材料，不覆盖当前授权版、C++ 规则迁移、链上合约或钱包联调。旧场景检查针对旧的无授权入口，不能直接当作 0.2.0 的通过结果。这些历史材料不能作为当前集成版的测试或视觉验收记录。

当前完成度见[当前实施状态](../../implementation/current-status.md)。原生库和 EXE 不随源码提交；Windows 运行包通过 [alpha.2 预发布](../../implementation/releases/ogop-blocks-v0.2.0-alpha.2.md)提供。Windows 实机和真实钱包完整流程尚未验收。

## 许可

原创实现代码采用 [Apache-2.0](LICENSE.txt)。Godot 和其他依赖继续适用上游许可证；当前源码没有分发引擎二进制。

## English

For the annotated source, start with the [friendly source tour](../../implementation/code-reading-guide.md).

OGOP Blocks 0.2.0-dev is a native Godot 4.6.x source project with an in-process C++ authorization and game-rules module. The source covers wallet activation, device grants, evidence verification, fixed offline expiry, restart, and revalidation. The browser page handles wallet and commerce confirmations only.

The Linux native module and game have been built and exported, with headless startup checks recorded. Windows DLL/EXE have been cross-compiled and exported. These binaries are not committed with the source; a Windows package is available in the [alpha.2 prerelease](../../implementation/releases/ogop-blocks-v0.2.0-alpha.2.md#english). Windows hardware and the full real-wallet workflow have not been accepted. Without the matching native module and embedded local deployment, the game remains locked. See [current implementation status](../../implementation/current-status.md#english) and the [local MVP entry](../../prototype/activation/README.md) for status and build instructions. The 0.1.0 verification files are historical evidence for the standalone version and do not verify this integration.
