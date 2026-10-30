# 本地 MVP 开发状态

> 历史记录：以下基线、工作树状态与检查结论只对应文中日期，不代表当前发布状态。最新实现、发行与待验收项见[当前实施状态](current-status.md)。

日期：2026-10-18。版本：0.2.0-dev 源码。基线 HEAD：`f1a924078d988309f4f74734bf5868e7fd4b7b6c`，分支 `work`，所有实现仍在未提交工作树。没有发布、推送或关闭 issue。

## 构建进度（2026-10-18 更新）

用户已追加“编译给我看看”，并明确要求 Windows。此前“先不编译”的约束已被取代。Solidity 已编译并在本地 Anvil 部署；Linux 原生库和游戏已导出并通过无界面启动检查。Windows 已交叉编译并导出 EXE。真实钱包、游玩、离线到期、转售等完整流程仍未验收。构建细节见[构建记录](build-report-2026-10-18.md)。以下源码阶段记录保留历史语境。

2026-10-19：优先完成[测试 NFT](../prototype/activation/NFT-MVP.md)。已补充 Block Garden 封面、合约生成的 metadata、NFT 展示／审批接口及只读本地资源服务；转让仍为 sale-only。NFT 更新产生新部署，旧 Windows 包不能直接识别；具体构建与部署记录另存。运行库参考设计仍待实施，完整钱包展示和游戏闭环尚未验收。

2026-10-19 后续：新增[小商店与测试币领取](../tools/activation-wallet/SHOP.md)，支持普通本地钱包的专属首购报价；复用现有 DEV／License 合约，无需再次部署。Windows DLL 已按当前 NFT 部署重新构建，完整部署字节匹配通过，并重新导出 EXE。未进行真实钱包、Windows 实机、购买／激活闭环或视觉验收。

## 源码已写入，完整运行尚未验收

| 部分 | 源码位置 | 当前边界 |
|---|---|---|
| 本地链／签名／销售映射 | [本地契约](local-activation-profile.md) | 开发映射，不是新增正式规范或兼容性认证 |
| License、Grant、首购、原子转售、分成与领取 | [合约](../prototype/activation/contracts/ActivationRegistry.sol) | 已编译并部署到本地 Anvil；未做业务验收 |
| 部署、测试资产、初始钱包与首购报价 | [部署脚本](../prototype/activation/scripts/deploy.mjs) | 本地专用，已生成部署与初始报价 |
| 本机钱包确认与商业操作 | [通信桥](../tools/activation-wallet/bridge.mjs) | 已做 JS 语法检查，没有真实钱包运行记录 |
| 原生证据、缓存、设备密钥、期限 | [授权内核](../native/activation-core/README.md) | Linux 已编译并启动；信任自运行节点链头，未实现生产最终性 |
| 原生规则与生命周期门槛 | [游戏工程](../games/tetris/README.md) | 缺库时锁定；C++ 玩法迁移尚未验收 |
| A/B 缓存隔离 | `--ogop-profile=a`／`b` | 分开设备密钥与资料，不宣称物理设备唯一 |
| 公共状态与回执导出 | [导出工具](../prototype/activation/scripts/export-evidence.mjs) | 源码提供，不是已生成的验收证据 |

## 本轮实现裁定

- 当前用户要求开始 MVP 开发，生产网络以后再选；因此只实现免费本地 EVM 环境，未采购主网资产或付费服务。
- 源码阶段曾保留“先不编译、不导出 EXE”；用户后续已授权编译。依更高优先级指令，没有新增或运行测试。不能将源码完成说成完整 MVP 已完成。
- 使用现有 `work` 分支，保留此前游戏与文档改动，没有为未跟踪源码另建空白工作树，也未更改另一项目。
- 钱包工具采用 Node 24 ESM，减少 TypeScript 构建步骤；锁定 viem／solc／OpenZeppelin 版本，安装脚本不自动编译或部署。
- godot-cpp 固定为实际可获取的 4.5 stable 提交，使用其基础 API 接入 4.6 运行时；兼容性仍需构建验证。
- 原生模块自己访问本机节点、验证存储证明并绑定编入的部署；这不升级为生产 INDEPENDENT 最终性。生产 profile 和链适配仍需后续工程。
- 本地 sale-only 映射明确区别于 Core OPEN_TRANSFER，使用固定开发条款；未静默修改 Core、Commerce、Marketplace 或 DECISIONS。

## 源码审阅处理

另一次只读源码审阅提出三项重要问题，已按源码修正：首次连接事件不再误取消会话；原生请求代数与最终接纳锁阻止已取消任务续期；初始化失败明确返回拒绝，并允许修复环境后重试，不永久等待。

另外补充每秒本地出块以避免空闲证据过期，以及正常退出时保存最高已用时间并报告失败。以上是源码修正，没有运行证据支撑“已修复并通过”的结论。

## 后续闭环

按[本地 MVP 入口](../prototype/activation/README.md)准备工具 → 后续编译／部署 → 构建原生库 → A/B 真实钱包与游戏联调 → 保存正常、失败、离线、重启、到期、撤销和商店退出记录。Windows EXE 已导出，但实机验收待完成；正式网、测试网和外部体验另行推进。

原来的独立小游戏记录不覆盖当前版本；Core 112 个模型案例也不计为真实签名、状态证明或资金验收。Issue #3／#4 保持未完成。

## 本轮源码检查记录

基线 HEAD 如上，工作树包含本轮未提交源码与此前计划／独立游戏材料。新增 npm 锁文件通过 `npm install --package-lock-only --ignore-scripts --no-audit --no-fund` 生成，没有运行安装脚本。

- `node --check` 已检查 7 份 `.mjs`；其中变更后的 bridge、page、deploy 与新增 node、export 工具做了新的语法检查，未变的 protocol／compile 复用本轮较早结果。没有执行这些应用脚本。
- `python tools/check_docs.py`：42 份 Markdown、385 个本地链接与图片引用、错误 0；不检查外部 URL。新增本记录没有改变链接集合。
- `git diff --check` 和对未跟踪文件的 `git diff --no-index --check /dev/null <文件>` 均未报告格式错误。
- 一次独立只读源码审阅，随后由作者修正意见；未声称具有运行或测试证据。未编译、部署、运行 Godot、生成 EXE 或做视觉验收。
