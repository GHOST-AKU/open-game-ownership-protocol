# OGOP — Open Game Ownership Protocol

[中文](#中文) | [English](#english)

<p align="center">
  <a href="brand/README.md"><img src="brand/motion/SVG/01-Key-Exchange.svg" width="360" alt="OGOP — Open Game Ownership Protocol · Key Exchange"></a>
</p>

## 中文

> 中文部分是本文件的现有维护基准；英文部分是对应译文。本次双语化仅增加翻译，不改变项目版本或状态。

**由 Open Gaming Oasis（OGO）维护。**

OGOP 是面向买断制电子游戏的开放协议，使游戏许可证能够由兼容的软件共同识别，并支持持续游玩、设备授权和转让。它试图把玩家对许可证的处分能力，从单一商店或发行方的长期在线服务中分离出来。

这里的 **Ownership** 指协议承认的游戏许可证最终处分权，不代表游戏著作权、商标权或其他知识产权，也不保证转让后所有旧程序副本会立即停止运行。

**OGOP** 是协议；**OGOP by OGO** 是 OGO 维护的实现与发行身份。第三方实现可以声明兼容具体版本，但这种声明不等于 OGO 的认证或背书。

### 当前状态

OGOP 仍处于规范与验证阶段，不是生产就绪的游戏平台。

| 部分 | 状态 |
|---|---|
| Naming 1.0 | 已正式生效 |
| Core 0.2 | 草案；已有内部语义模型验证 |
| Commerce 0.1 | 草案 |
| Marketplace 0.1 | 草案 |
| 白皮书 v0.3 | 审阅稿 |
| 验证型 MVP | 尚未完成 |

Windows 下载：[OGOP Blocks v0.2.0-alpha.2 预发布](https://github.com/GHOST-AKU/open-game-ownership-protocol/releases/tag/ogop-blocks-v0.2.0-alpha.2)；附件、校验值和来源见[发行记录](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md)。

本地 MVP 已开始实现，0.2.0-dev 源码包含设备授权、原生游戏验权及首购／转售结算；已完成本地合约编译部署与 Linux 构建启动，Windows 已交叉编译并导出 EXE；完整业务运行尚未验收。入口见[本地 MVP](prototype/activation/README.md)与[开发状态](implementation/current-status.md)。

2026-10-19 已补充 [Block Garden 测试 NFT](prototype/activation/NFT-MVP.md)：静态收藏封面、链上 metadata 与本地展示服务。新 NFT 对应新部署，旧游戏包需要重编译后才能识别；仍采用已披露的 sale-only 开发规则。

当前优先事项是 [Issue #3](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/3) 的 demo-first MVP：在本地开发链上，用两个真实密钥钱包、一个测试资产和一款可操作的小游戏，跑通首购、License 发行、游戏验证、原子二级销售、开发者分配、失败回滚和新旧持有者状态变化。测试资产不代表真实销售或生产安全。

在这个闭环完成并获得外部反馈之前，项目不以继续扩展协议表面为默认目标。

### 从哪里开始

在电脑上运行演示、用手机 MetaMask 或 Rabby 购买并激活游戏许可，请参阅[手机钱包使用指引](tools/activation-wallet/SHOP.md#手机钱包购买与游戏激活)。

- 想先理解项目：阅读[白皮书编辑稿](whitepaper/open-game-ownership-protocol-whitepaper.md)；下载文件属于[冻结发布快照](whitepaper/README.md)。
- 想核对协议规则：阅读 [Core](specification/core.md)、[Commerce](specification/commerce.md)、[Marketplace](specification/marketplace.md) 和 [Naming](specification/naming.md)。
- 想了解当前实施目标：阅读 [MVP 范围](implementation/mvp.md)和[实施验收计划](implementation/commerce-marketplace-plan.md)。
- 想安排开发、对外发布与早期采用：阅读[双路线图建议稿](implementation/development-release-roadmap.md)。
- 想推进当前游戏验权：阅读[原生激活设计](implementation/game-activation-design.md)与[实施任务](implementation/game-activation-plan.md)；先完成已有 NFT 激活、离线重启和到期，再接交易。
- 想推进本地原型：查看 [MVP 开发入口](prototype/activation/README.md)与 [OGOP Blocks 工程](games/tetris/README.md)；原生授权源码已接入，Linux 已构建并启动，Windows 已导出 EXE，完整流程仍待验收。
- 想查看验证证据：阅读 [Core v0.2 验证范围](validation/core-v0.2/scope.md)与[运行报告](validation/core-v0.2/report.md)。
- 想追踪未来设计和研究依据：阅读 [Core-next 提案](proposals/core-next.md)与[研究入口](research/README.md)。
- 遇到文件冲突或版本疑问：以[文档地图](DOCUMENTATION_MAP.md)规定的职责和判定顺序为准；已批准决定及取代关系保存在 [DECISIONS](DECISIONS.md)。

### 仓库结构

| 路径 | 内容 |
|---|---|
| `specification/` | 当前正式规范正文 |
| `whitepaper/` | 解释性白皮书及发布产物 |
| `implementation/` | MVP 范围和待执行验收计划 |
| `prototype/`、`native/`、`games/` | 本地 MVP 合约与工具、原生验证库、Godot 游戏源码 |
| `validation/` | 语义模型、向量、运行方法和报告 |
| `proposals/` | 尚未进入当前规范的设计 |
| `research/` | 法律、经济、先例和来源研究 |
| [brand/](brand/README.md) | 静态标志与三套动态标志（Key Exchange、Hard Drop、Particle Orbit）· [15 秒合辑](brand/motion/OGOP-Motion-Reel.mp4) |
| `tools/` | 文档构建与仓库检查工具 |

### 验证边界

Core v0.2 当前有 112 个由同一作者维护的显式预期案例，并由 Python 与 JavaScript 模型分别运行。它们用于检查规范语义是否一致，不构成外部认证，也不验证真实签名、链最终性、生产合约、硬件、支付、退款、二级交易或跨团队互操作。

同样，白皮书成功生成 PDF、DOCX 或 TeX，只能证明文档可以构建。它不能证明协议已经实现、通过安全审计或获得市场验证。重建方式和发布证据见[发布说明](RELEASING.md)。

### 参与和许可

代码与可复用实现材料采用 Apache License 2.0；原创规范、白皮书和研究文本采用 CC BY 4.0。第三方材料继续适用其原有条件。具体路径边界见[许可说明](LICENSE.md)，提交材料前请阅读[贡献说明](CONTRIBUTING.md)。

协议文本和代码许可不自动授予 OGOP、OGO 名称或 Logo 的使用权。兼容性声明、`OGOP by XXX` 命名及品牌使用边界见 [Naming 1.0](specification/naming.md)与[商标说明](TRADEMARKS.md)。

## English

> The Chinese section is the existing maintenance source for this document; the English section is its corresponding translation. This bilingualization only adds a translation and does not change the project version or status.

**Maintained by Open Gaming Oasis (OGO).**

OGOP is an open protocol for buy-to-own videogames. It enables compatible software to recognize game Licenses in common and supports continued play, device authorization, and transfer. It seeks to separate the player's power to dispose of a License from the long-term online service of any single store or issuer.

Here, **Ownership** means the protocol-recognized final power of disposition over a game License. It does not mean copyright, trademark, or other intellectual-property ownership, nor does it guarantee that every old program copy immediately stops running after a transfer.

**OGOP** is the protocol; **OGOP by OGO** is the implementation and distribution identity maintained by OGO. Third-party implementations may claim compatibility with a specific version, but such a claim is not OGO certification or endorsement.

### Current Status

OGOP remains in the specification and validation stage. It is not a production-ready game platform.

| Component | Status |
|---|---|
| Naming 1.0 | Formally effective |
| Core 0.2 | Draft; internally validated with semantic models |
| Commerce 0.1 | Draft |
| Marketplace 0.1 | Draft |
| Whitepaper v0.3 | Review draft |
| Validation MVP | Not yet complete |

Windows download: [OGOP Blocks v0.2.0-alpha.2 prerelease](https://github.com/GHOST-AKU/open-game-ownership-protocol/releases/tag/ogop-blocks-v0.2.0-alpha.2). See the [release record](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md#english) for assets, checksums, and provenance.

Local MVP implementation has started. The 0.2.0-dev source covers device authorization, native game verification, and primary/secondary settlement. Contracts have been built and deployed locally, and the Linux game has been built and started. Windows EXE has been cross-compiled and exported; full workflow acceptance is pending. See the [local MVP entry](prototype/activation/README.md) and [development status](implementation/current-status.md#english).

2026-10-19: the [Block Garden test NFT](prototype/activation/NFT-MVP.md) adds collectible artwork, on-chain metadata, and a local display-resource service. It uses a new deployment, so previous game binaries need rebuilding to recognize it. The disclosed sale-only development restriction remains.

The current priority is the demo-first MVP tracked in [Issue #3](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/3): on a local development chain, use two real-key wallets, one test asset, and one playable mini-game to complete primary purchase, License issuance, game verification, atomic secondary sale, developer allocation, failure rollback, and the state changes of the old and new holders. The test asset does not represent a real sale or production security.

Until that closed loop is complete and has received external feedback, the project does not treat further expansion of the protocol surface as its default objective.

### Where to Start

For desktop play with MetaMask Mobile or Rabby Mobile, see the [mobile wallet setup and pairing guide (Chinese)](tools/activation-wallet/SHOP.md#手机钱包购买与游戏激活).

- To understand the project first, read the [whitepaper editorial draft](whitepaper/open-game-ownership-protocol-whitepaper.md); downloadable artifacts are a [frozen publication snapshot](whitepaper/README.md#english).
- To check protocol rules, read [Core](specification/core.md#english), [Commerce](specification/commerce.md#english), [Marketplace](specification/marketplace.md#english), and [Naming](specification/naming.md#english).
- To understand the current implementation objective, read the [MVP scope](implementation/mvp.md) and [implementation acceptance plan](implementation/commerce-marketplace-plan.md).
- To plan development, public releases, and early adoption, read the [proposed two-track roadmap](implementation/development-release-roadmap.md) (currently maintained in Chinese).
- To advance the current game authorization work, read the [native activation design](implementation/game-activation-design.md) and [implementation tasks](implementation/game-activation-plan.md) (currently maintained in Chinese); existing-NFT activation, offline restart, and expiry come before commerce integration.
- To work on the local prototype, see the [MVP development entry](prototype/activation/README.md) and [OGOP Blocks project](games/tetris/README.md); native authorization is integrated, the Linux game has been built and started, and Windows EXE has been exported. Full workflow acceptance is pending.
- To inspect validation evidence, read the [Core v0.2 validation scope](validation/core-v0.2/scope.md) and [run report](validation/core-v0.2/report.md) (currently maintained in Chinese).
- To track future designs and the research basis, read the [Core-next proposal](proposals/core-next.md) and [research entry point](research/README.md) (currently maintained in Chinese).
- For file conflicts or version questions, follow the responsibilities and adjudication order in the [Documentation Map](DOCUMENTATION_MAP.md#english); approved decisions and supersession relationships are preserved in [DECISIONS](DECISIONS.md#english).

### Repository Structure

| Path | Contents |
|---|---|
| `specification/` | Current formal specification text |
| `whitepaper/` | Explanatory whitepaper and publication artifacts |
| `implementation/` | MVP scope and pending execution acceptance plan |
| `prototype/`, `native/`, `games/` | Local MVP contracts and tools, native verification library, and Godot game source |
| `validation/` | Semantic models, vectors, execution method, and reports |
| `proposals/` | Designs not yet incorporated into the current specification |
| `research/` | Research on law, economics, precedents, and sources |
| [brand/](brand/README.md#english) | Static logos and three motion identities (Key Exchange, Hard Drop, Particle Orbit) · [15-second reel](brand/motion/OGOP-Motion-Reel.mp4) |
| `tools/` | Document-build and repository-checking tools |

### Validation Boundaries

Core v0.2 currently has 112 explicit expected cases maintained by the same author and run separately by Python and JavaScript models. They check whether specification semantics are consistent. They are not external certification and do not validate real signatures, chain finality, production contracts, hardware, payment, refunds, secondary transactions, or cross-team interoperability.

Likewise, successfully generating the whitepaper as PDF, DOCX, or TeX proves only that the document can be built. It does not prove that the protocol has been implemented, passed a security audit, or received market validation. Rebuild instructions and publication evidence are in the [Release Guide](RELEASING.md#english).

### Participation and Licensing

Code and reusable implementation material are licensed under the Apache License 2.0; original specification, whitepaper, and research text are licensed under CC BY 4.0. Third-party material remains subject to its original terms. See the [License Guide](LICENSE.md#english) for path-specific boundaries, and read the [Contribution Guide](CONTRIBUTING.md#english) before submitting material.

The licenses for protocol text and code do not automatically grant rights to use the OGOP or OGO names or Logo. See [Naming 1.0](specification/naming.md#english) and the [Trademark Guide](TRADEMARKS.md#english) for compatibility claims, `OGOP by XXX` naming, and brand-usage boundaries.
