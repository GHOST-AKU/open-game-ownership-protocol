# 当前实施状态 / Current Implementation Status

[中文](#中文) | [English](#english)

## 中文

更新于 2026-12-29。主线基线为 `573f98132a6731bc3f9a3faf9a9ac08ad4800dce`（[PR #11](https://github.com/GHOST-AKU/open-game-ownership-protocol/pull/11) 合并提交）。以下区分主线、后续工作树与已发运行包。规范仍按[文档地图](../DOCUMENTATION_MAP.md)判定。

| 项目 | 当前事实与边界 |
|---|---|
| 源码身份 | 0.2.0-dev；与运行包的 alpha.2 发行标识分别维护 |
| 本地合约 | Solidity 已编译并部署到本地 Anvil；不是生产部署 |
| Linux 游戏 | 原生库与游戏已构建、导出并完成无界面启动检查 |
| Windows 游戏 | DLL 已交叉编译，EXE 已导出；二进制不随源码提交 |
| 运行包 | [OGOP Blocks v0.2.0-alpha.2](releases/ogop-blocks-v0.2.0-alpha.2.md) 已作为预发布提供完整包、累计更新包和校验文件 |
| 商店 | 双语界面、多份许可购买、本地链重启保护；Release 记录了 9 项页面检查和 Linux Chromium + 真实 Anvil 连续两份购买及语言切换 |
| 手机钱包（源码） | [手机指引](../tools/activation-wallet/SHOP.md#手机钱包购买与游戏激活)使用局域网 HTTPS 或 Android USB 转发商店与游戏的独立会话。alpha.2 未包含此入口。WalletConnect 见[原设计备选](game-activation-design.md) |
| 开发中 | 后续源码增加恢复链头校时、按需首购报价、购前条款和实际交易方对账。仅用于本地演示，未更新 alpha.2 包 |
| 本地交易检查（2026-12-29） | Windows 隔离快照，Anvil 1.7.1，使用本地开发账户和商店／钱包接口。Token 4 首购 100 DEV。转售前额度不足时整笔回滚，足额后买方支出 80、卖方收到 72、开发者分配 8。领取成功，重复领取回滚。重启后核对了新持有人、待领取余额和 Token 3 原登记回执 |
| 尚未验收 | MetaMask Mobile、Rabby Mobile 真机、Windows 原生游戏、真实浏览器钱包扩展完整流程，以及完整游戏授权、离线、重启、到期、转售和资金闭环；局部检查不代替这些验收 |

下载、安装、附件 SHA-256、店面源码与复用原生构建的区别见[alpha.2 发行记录](releases/ogop-blocks-v0.2.0-alpha.2.md)。已有包更新时保留链快照与领取记录；购买 NFT 后仍须使用同一钱包在游戏中完成设备授权。DEV 和本地测试 ETH 无现实价值。

当前工程入口：[本地 MVP](../prototype/activation/README.md)、[游戏工程](../games/tetris/README.md)、[原生内核](../native/activation-core/README.md)、[源码导读](code-reading-guide.md)。[MVP 范围](mvp.md)与[商业验收计划](commerce-marketplace-plan.md)继续约束完整验收。本地 sale-only 映射见[本地契约](local-activation-profile.md)，不等同于完整 Core 兼容声明。

[运行库参考设计](game-runtime-reference-design.md)是待审阅、尚未实施的接口重构方案；当前接口以现有内核源码与[激活设计](game-activation-design.md)为入口。

历史证据：[2026-10-18 构建记录](build-report-2026-10-18.md)、[2026-10-18/19 阶段记录](mvp-development-status.md)、[2026-10-19 复盘](development-retrospective-2026-10-19.md)。历史记录中的“未提交”“未发布”只描述其当时状态。[路线图](development-release-roadmap.md)是计划，不是当前进度证明。

## English

Updated 2026-12-29. Mainline baseline `573f98132a6731bc3f9a3faf9a9ac08ad4800dce` merged [PR #11](https://github.com/GHOST-AKU/open-game-ownership-protocol/pull/11). Mainline, subsequent working-tree changes and published bundles are tracked separately. The [documentation map](../DOCUMENTATION_MAP.md#english) governs specification authority.

| Item | Current fact and boundary |
|---|---|
| Source identity | 0.2.0-dev, maintained separately from the alpha.2 package identifier |
| Local contracts | Solidity compiled and deployed to local Anvil; not a production deployment |
| Linux game | Native module and game built/exported, with headless startup checks |
| Windows game | DLL cross-compiled and EXE exported; binaries are not committed with source |
| Runtime package | [OGOP Blocks v0.2.0-alpha.2](releases/ogop-blocks-v0.2.0-alpha.2.md#english) provides a full package, cumulative update, and checksum file as a prerelease |
| Storefront | Bilingual UI, multiple License purchases, and local-chain restart protection; the Release records nine page checks and two consecutive purchases plus language switching on Linux Chromium with real Anvil |
| Mobile wallets (source) | The [mobile guide](../tools/activation-wallet/SHOP.md#手机钱包购买与游戏激活) pairs separate shop and game sessions over LAN HTTPS or Android USB. Alpha.2 predates this feature. WalletConnect remains an alternative in the [design](game-activation-design.md). |
| In development | Subsequent source adds clock synchronization on chain recovery, on-demand purchase quotes, pre-purchase terms and reconciliation for actual participants. These changes apply to the local demo. The alpha.2 bundle remains unchanged. |
| Local transaction check (2026-12-29) | Isolated Windows snapshot with Anvil 1.7.1, local development accounts and shop/wallet APIs. Token 4 sold initially for 100 DEV. Insufficient allowance reverted the resale. With full allowance the buyer paid 80, the seller received 72 and the developer was allocated 8. Claim succeeded and a duplicate reverted. Restart checks confirmed the new holder, remaining claimable balance and original Token 3 registration receipt. |
| Pending acceptance | MetaMask Mobile and Rabby Mobile on real devices, the native Windows game, the complete real browser-wallet-extension workflow, and the complete game activation, offline, restart, expiry, resale, and funds workflow; partial checks do not establish these |

See the [alpha.2 record](releases/ogop-blocks-v0.2.0-alpha.2.md#english) for downloads, installation, asset SHA-256 values, and the distinction between storefront source and reused native builds. Preserve chain snapshots and claim records when updating an existing package. NFT purchase must be followed by device authorization in the game using the same wallet. DEV and local test ETH have no real-world value.

Engineering entries: [local MVP](../prototype/activation/README.md), [game](../games/tetris/README.md), [native core](../native/activation-core/README.md), and [source tour](code-reading-guide.md). The [MVP scope](mvp.md) and [commerce acceptance plan](commerce-marketplace-plan.md) still govern full acceptance. The [local sale-only mapping](local-activation-profile.md) is not a full Core compatibility claim.

The [runtime reference design](game-runtime-reference-design.md) proposes a future API refactor and is awaiting review, not implemented. Use the existing core source and [activation design](game-activation-design.md) for the current interface.

Historical evidence: [2026-10-18 build record](build-report-2026-10-18.md), [2026-10-18/19 stage record](mvp-development-status.md), and [2026-10-19 retrospective](development-retrospective-2026-10-19.md). Statements about uncommitted or unpublished work describe those dates only. The [roadmap](development-release-roadmap.md) is a plan, not proof of current progress.
