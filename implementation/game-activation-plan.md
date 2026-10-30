# OGOP Blocks 激活实施计划

> 文档角色：有日期的计划／设计记录。下文旧阶段的“尚未构建”“先不编译”等描述仅保留当时语境，不是当前约束或当前完成度。实现及发行进度统一见[当前实施状态](current-status.md)；未完成的验收要求继续有效。

> 2026-10-18 构建更新：用户已授权编译，并要求 Windows EXE。文中“先不编译”属于此前阶段约束，已被此次要求取代；构建与实际业务验收分别记录，见[构建记录](build-report-2026-10-18.md)。

日期：2026-10-18。状态：实施中。下列模块、合约与钱包桥源码已写入，尚未构建或运行验收；实际进度见[开发状态](mvp-development-status.md)。未勾选的任务仍包含待完成的运行验收。

**Goal：** 用已持有的本游戏 License 完成真实钱包授权，在原生游戏内验证，按固定截止时间离线运行，到期重新验证。

**Architecture：** C++ 验证内核与受约束的游戏规则同处 Godot 进程；Node 钱包桥只传递签名、交易与证据；最终发行考虑静态模块。详见[设计](game-activation-design.md)。

**Tech Stack：** Godot 4.6.x、C++／godot-cpp（开发接入）、Windows 用户范围 DPAPI、Node 24 ESM／viem、Anvil／Solidity。本地实现版本见锁文件与原生构建说明；生产平台仍未选择。

**Spec：** [Core v0.2](../specification/core.md)、[白皮书 v0.3](../whitepaper/open-game-ownership-protocol-whitepaper.md)、[批准的完整 MVP 范围](mvp.md)。本计划不修改规范与权利。

**Global Constraints：** 当前不编译或导出 EXE；不制作网页游戏；最初激活段先不做交易，用户后续已授权完整 MVP 源码开发，现包含本地付款与销售；不导出设备或钱包私钥；不接受桥传入的通过标志；不把本地链诊断冒充生产最终性。不把历史语义模型当作真实链验收证据。

**Review Focus：** 原生内核是否真正控制规则推进、精确编码与证据是否可信、重启是否沿用原期限、新状态是否优先、故障是否被正确区分、是否扩大了协议兼容性声明。

**成本与速度补充：** 用户要求开发尽可能零支出、正式版极低成本且快速。先使用本地免费环境，不采购主网资产或强制付费服务；日常启动与有效 Grant 内刷新不上链。生产链优先比较 Polygon PoS 和 Base，同时评估证据与最终性适配成本，仍待选。不得把预确认冒充独立验证完成，也不得将普通转账费当作实际 OGOP 登记费。

后续步骤含构建与验收工作的安排；执行时仍须遵守当时的用户授权。当前“先不编译”约束下，可整理源码及接口，构建与运行 C++ 集成版属于明确的后续工作。

## 任务 1：固定激活契约并完成技术探针设计

拟新增：`implementation/local-activation-profile.md`、`native/activation-core/include/ogop/activation.h`、`native/activation-core/README.md`。实现前列出依赖版本、许可证与平台支持，不复制整份 Godot 引擎进入游戏目录。

- [ ] 明确部署身份、genesis／fork、registry code／layout、EOA Owner、设备签名、证据资源上限及错误映射。标明开发信任假设和未覆盖的生产最终性。
- [ ] 固定 Grant 全字段、Core JCS 哈希、EIP-712 封套、注册设备证明与 RunProof 的准确字节和域；整理独立计算的显式预期向量，覆盖跨链／部署／产品重放。
- [ ] 确定 W／F／Grant／slot 配置并写入权利承诺；设计稿数值只是建议，不在代码里当作默认获批规则。
- [ ] 列明原生证据验证需要的全部 header／账户／storage／代码身份；画清开发信任锚的来源、保存与冲突策略。先暴露缺口，不能后续用一个 RPC 布尔值填补。
- [ ] 设计 Godot 4.6 C++ 绑定与 Windows 密钥库的最小探针；标明何时需要编译，当前仅保留源码与命令说明。
- [ ] 列出正式网候选的设备登记／撤销／交易费用测量方法、达到所声明最终性的等待与验证开销，以及 RPC／证据获取费用；明确哪些动作不上链，形成低费用与速度验收预算。

退出条件：合约、C++ 和桥可依据同一契约编码；证据方案可解释且可复核，构建约束与剩余风险清楚。若证据路线尚不可行，先解决它，再扩展界面。

## 任务 2：准备已有 NFT 的真实激活环境

拟新增：`prototype/activation/contracts/ActivationRegistry.sol`、`prototype/activation/deploy/`、`prototype/activation/deployment.json`、`prototype/activation/README.md`。

- [ ] 建立单游戏开发部署，初始化测试 Owner 的 License、manifest／rights／profile 承诺和两个独立玩家地址。测试发行不得伪装为真实首购。
- [ ] 实现 Owner 授权登记、设备持有证明、双 epoch、slot／generation、到期及撤销；准确核对待签 Grant 和链上登记记录。
- [ ] 存档 genesis、部署版本、代码身份、测试账户角色与节点持久化方式；节点重置须更换明确部署身份，旧缓存不能被误用。
- [ ] 明确不提供的销售／转移入口与本阶段兼容性边界；交易阶段另做批准映射，不让开发设施泄漏为生产旁路。

退出条件：本游戏 NFT 持有人可登记自己的设备；其他钱包、其他游戏 NFT、错误 epoch／slot 或已到期授权不能登记。此环境没有购买与分成能力。

## 任务 3：实现进程内验证、设备密钥和缓存

拟新增于 `native/activation-core/`：`src/strict_json.cpp`、`src/verify_evidence.cpp`、`src/derive_capability.cpp`、`src/run_proof.cpp`、`src/clock_guard.cpp`、`src/cache_store.cpp`、`src/key_store_windows.cpp`。文件为职责建议，可合并，避免为目录而拆库。

内核接口建议：

```text
load_cached_run(product_context) -> VerifiedRun | ActivationError
prepare_device_grant(owner, verified_snapshot) -> PendingGrant
accept_activation(pending_id, signed_grant, evidence_bytes) -> VerifiedRun | ActivationError
remaining_seconds(VerifiedRun) -> uint64
```

`VerifiedRun` 为内核内部不可由脚本构造的状态；所有时间由内核读取，客户端传入的身份、签名与证据始终待核验。

- [ ] 实现严格格式、全部哈希／签名／域、Grant 登记、链证据和确定性派生；分清 `UNVERIFIED_EVIDENCE`、冲突、无权、到期与基础设施故障。
- [ ] 生成设备密钥、执行单次 RunProof 并消费挑战；Windows 使用当前用户 DPAPI，不使用机器范围保护作为用户隔离。
- [ ] 保存完整证据与可重算能力、最高已接受链历史／epoch／时间；原子替换缓存，不保存可编辑的放行标记。
- [ ] 正常重启不刷新；主动重新验证接受新鲜证据；新有效撤销状态优先于旧缓存。网络断开不清除有效凭证。
- [ ] 实现内核 UTC／单调时钟与持久最高时间，处理睡眠、回拨、异常未来时间、损坏及写入失败；记录无法抵抗整机快照的限制。

退出条件：离线缓存可完全在游戏进程内验证，桥停止后无需本地服务器提供放行结果；篡改能力字段、换部署或缺失设备密钥不能运行。

## 任务 4：实现真实钱包通信桥

实际源码：`tools/activation-wallet/package.json`、根目录锁文件、`bridge.mjs`、`protocol.mjs`、`public/page.mjs` 与[开发入口](../prototype/activation/README.md)。这是钱包确认工具，不含游戏或授权内核。

- [ ] 用管道实现 `begin_activation / wallet_request / wallet_result / cancel`，所有消息绑定随机会话与请求 ID；只传递内核准备的准确消息，错误和超时可取消。
- [ ] 本机确认页使用 EIP-6963／1193，用户点击连接并选择 MetaMask 或 Rabby；请求账户、签署 Grant 和提交登记交易。
- [ ] 只允许本机 HTTP、限定 Origin／Host 和一次性令牌；防陈旧响应、跨会话混用及换链／换账户的在途签名。
- [ ] 回传原始签名、交易标识和证据；原生内核重新校验。禁止 `verified: true`、授权截止时间覆盖和任何私钥字段。
- [ ] 取消后关闭监听；完成激活后可退出桥。另留 WalletConnect 适配接口，不把手机 relay 和可达 RPC 作为首轮前置。

退出条件：完成一次真实钱包授权／登记回路；拒签、断网、错误链、回执未知、换账户及伪造桥返回均有明确结果。

## 任务 5：将游戏规则与授权内核耦合

拟新增：`games/tetris/native/authorized_game_session.h`、`.cpp`、Godot 原生绑定及构建描述；修改 `games/tetris/game.gd` 和 `main.tscn`，增加原生授权界面适配脚本。复用 `board_view.gd` 的原生绘制。

- [ ] 把 `core.gd` 的权威规则和棋盘状态移到原生 `AuthorizedGameSession`，保留现有玩法、旋转、hold、计分和暂停行为；现有独立规则留作开发参考，不作为授权版运行后门。
- [ ] 只暴露 `start / resume / apply_input / advance / snapshot / auth_status`；内部持有 `VerifiedRun`，每次改变游戏状态前检查会话和期限。纯绘制快照不提供改写状态入口。
- [ ] 替换 `start_new_game()`、`resume_game()`、`_process()`、`_perform_key()` 和键盘／按钮路径，处理焦点与睡眠恢复，不遗留直接 `model.start/tick/move` 调用。
- [ ] 显示主倒计时与截止时间；到期暂停棋盘、清空连发输入，重新验证成功后才能继续。设备 Grant 期限放详情，避免两种期限混淆。
- [ ] 缺原生模块或初始化失败时明确不可进入授权版游戏；不自动回落到未授权脚本游戏。保留现有独立开发版时，必须采用分开的明确开发配置。
- [ ] 给出 GDExtension 开发构建和未来静态模块的来源、适配版本、导出接口及自定义模板维护说明。当前不实际编译和导出。

退出条件：跳过界面分支或改 UI 倒计时不能推进原生棋盘；改变规则推进的权限在原生模块内部。任何可运行声明须等待后续构建和实际验收。

## 任务 6：形成可复核的激活证据，再接交易

后续证据位置建议 `validation/game-activation/`；这里先规定预期，不新增已通过报告。实施后的运行验证另依用户授权安排。

| 场景 | 必须观察的结果 |
|---|---|
| 首次授权 | 本游戏 NFT、真实 Owner 签名、设备登记与进程内验权后才可玩 |
| 断网重启 | 停链与钱包桥后，在原有效期内可运行，截止时间相同 |
| 精确到期 | `now == expires_at` 拒绝；暂停当局，不能用 R／Enter／继续绕过 |
| 到期重新验证 | Grant 有效时可不重新签名；Grant 到期则要求新的 Owner 授权与登记 |
| 凭证编辑和伪桥 | 改 expiry、替换游戏／部署、伪造桥通过结果均不能获得会话 |
| 设备和缓存异常 | 缺密钥／损坏缓存要求重新验证；删除状态不等于获得新 W |
| 新状态优先 | 获取撤销／新 epoch 后拒绝旧能力，不能选择回用旧证据 |
| 时间异常 | 回拨、睡眠、重启不会增加同一能力期限；完整快照回滚作为已知边界展示 |
| 钱包与基础设施异常 | 拒签、错误链、节点不可用、证据不足不被误报成“无 NFT” |
| 规则迁移 | 原生玩法与现有独立版的已定义规则一致，耦合未改变玩法 |

记录 HEAD、工作树、依赖／平台、节点与部署身份、准确命令、Grant／交易／能力 ID、原截止时间、网络隔离方式及实际结果。不输出私钥。可控时钟与真实时间经过分别标注；不以界面截图代替验证事实。

完成这段后再执行[双路线图](development-release-roadmap.md)的 M2 交易接入：真实首购、B 绑定、原子二级销售、分成与领取、失败回滚、新旧持有人及商店退出；完整验收仍复用[商业与市场计划](commerce-marketplace-plan.md)。

## 本次策划交付记录

- 基线 HEAD：`f1a924078d988309f4f74734bf5868e7fd4b7b6c`；本次新增两份激活文档，更新既有产品计划、路线图、MVP 说明及中英文导航。工作树保留此前未提交的游戏与文档改动；未改游戏源码或既有源码压缩包。
- 文档变化后新运行 `python tools/check_docs.py`：37 份 Markdown、343 个本地链接与图片引用，错误为零。只检查文档结构与本地链接，外部资料通过另行阅读核实；新增本节未改变链接集合。
- 格式检查为 `git diff --check`，另对三份未跟踪的实施文档运行 `git diff --no-index --check /dev/null <文件>`。
- 此次未运行游戏或合约测试、未编译、未导出，也未进行视觉检查。现有独立游戏的历史运行记录不作为尚未实现的授权模块证据。
