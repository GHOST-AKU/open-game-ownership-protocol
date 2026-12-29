<a id="ogop-文书职责"></a>

# OGOP 文书职责 / OGOP Document Responsibilities

[中文](#中文) | [English](#english)

## 中文

中文部分是本文件的维护基准；英文部分是对应译文。两部分必须同步更新。中文在前、英文在后的展示顺序适用于下列双语文件，但不改变各文件标明的原始维护基准。

本文件只说明文书之间的关系，不新增协议规则。

### 双语维护

项目首页分为[中文](README.md)和[英文](README.en.md)两份文件，正文以中文为准，仓库许可说明以英文为准。其余双语文件在同一份 Markdown 中先中文后英文。译文必须保持文档 ID、版本、状态、规范力度、公式、边界和链接语义一致，不能独立新增规则。若两种语言暂时出现实质差异，以该文件注明的维护基准为准，并应尽快修正另一语言。

以下文件以中文为维护基准：`DECISIONS.md`、`DOCUMENTATION_MAP.md`、`RELEASING.md`、`specification/core.md`、`specification/commerce.md`、`specification/marketplace.md`、`specification/naming.md`。

[贡献说明](CONTRIBUTING.md)、[商标说明](TRADEMARKS.md)和[仓库许可](README.en.md#repository-licensing)以英文为维护基准。完整许可证原文位于根目录的 [LICENSE](LICENSE) 和 [LICENSE-CC-BY-4.0.txt](LICENSE-CC-BY-4.0.txt)。

### 判定顺序

1. 协议语义以适用版本的正式规范正文为准。
2. [DECISIONS](DECISIONS.md)保存决定的理由和历史，但不替代已经写入规范的条款。
3. 提案、实施计划和验证材料不能自行升级为协议要求。
4. 白皮书负责解释；研究材料负责证据与不确定性；二者都不能覆盖规范正文。
5. 真正改变权限、公式或行为的内容必须形成明确决定，不能借整理、排版、翻译或测试静默加入。

### 正式规范

| 文书 | 版本与状态 | 负责内容 |
|---|---|---|
| [Core](specification/core.md) | 0.2-draft.1，草案 | License、Owner、DeviceGrant、epoch、本地派生、运行、转移、撤销、退出和迁移 |
| [Commerce](specification/commerce.md) | 0.1-draft.5，草案 | 首购退款、资金对账、成交价与首购基数、分成、豁免和首购赠礼 |
| [Marketplace](specification/marketplace.md) | 0.1-draft.4，草案 | 二级交易状态、原子／非原子结算保护和可选退货 |
| [Naming](specification/naming.md) | 1.0，正式生效 | 协议与实现身份、版本声明、兼容性声明和独立链命名 |

`specification/` 不保存 README、评审记录、测试代码、生成文件、清单或内部计划。

当前实施事实统一见[当前实施状态](implementation/current-status.md)，Windows 下载与出处见 [alpha.2 发行记录](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md)。历史构建／阶段记录保留原日期与基线，不充当当前状态。白皮书源稿、导出物和校验清单见[出版记录](whitepaper/README.md)。

### 支持材料

| 位置 | 性质 | 用途 |
|---|---|---|
| [whitepaper/](whitepaper/open-game-ownership-protocol-whitepaper.md) | 解释性 | 面向读者说明目标、理由和边界 |
| [brand/](brand/README.md) | 品牌资产 | OGOP 静态、动态标志及使用场景，使用权限见[商标说明](TRADEMARKS.md) |
| [proposals/](proposals/core-next.md) | 提案 | 保存尚未进入正式规范的设计 |
| [implementation/](implementation/current-status.md) | 实施与验收 | [MVP 范围](implementation/mvp.md)、[商业验收计划](implementation/commerce-marketplace-plan.md)、[激活设计](implementation/game-activation-design.md)、[任务](implementation/game-activation-plan.md)与[路线建议](implementation/development-release-roadmap.md)。历史记录和发行包由状态页索引 |
| [运行库参考设计](implementation/game-runtime-reference-design.md) | 待审阅 | 未来的接口重构方案。当前接口见[原生内核](native/activation-core/README.md) |
| [prototype/](prototype/activation/README.md)、[native/](native/activation-core/README.md)、[games/](games/tetris/README.md) | 参考实现 | 本地合约与[测试 NFT](prototype/activation/NFT-MVP.md)、进程内验证库和 Godot 游戏。按[源码导读](implementation/code-reading-guide.md)追踪调用关系 |
| [tools/activation-wallet/](tools/activation-wallet/SHOP.md) | 演示工具 | 商店、钱包桥与手机配对。其余 [tools/ 脚本](RELEASING.md)负责文档检查与出版 |
| [validation/](validation/core-v0.2/scope.md) | 验证证据 | 保存模型、向量、运行方法和实际报告 |
| [research/](research/README.md) | 研究 | 保存法源、经济分析、先例与不确定性 |

Core v0.2 的 112 个案例是同一作者维护的内部语义模型验证：35 个接受、77 个拒绝。原 107 个保持不变，新增 5 个管理操作与迁移目标边界案例。它们不验证真实签名、Merkle proof、链最终性、生产合约、硬件、部署、退款、二级交易或跨团队互操作。

## English

The Chinese section is the maintenance source for this file; the English section is its corresponding translation. Both sections must be updated together. The Chinese-first, English-second display order applies to the bilingual files listed below, but it does not change the maintenance source identified for each file.

This file only explains the relationships among documents. It does not add protocol rules.

### Bilingual maintenance

The [Chinese](README.md) and [English](README.en.md) home pages are separate files. Chinese governs the overview and English governs repository licensing. Each other bilingual file listed below contains the complete Chinese text first and the complete English text second in the same Markdown file. A translation must preserve document IDs, versions, statuses, normative force, formulas, boundaries, and link semantics, and cannot independently add rules. If a material discrepancy temporarily exists between the two languages, the maintenance source identified for that file controls until the other language is corrected.

The following files use Chinese as their maintenance source: `DECISIONS.md`, `DOCUMENTATION_MAP.md`, `RELEASING.md`, `specification/core.md`, `specification/commerce.md`, `specification/marketplace.md`, and `specification/naming.md`.

The [contribution guide](CONTRIBUTING.md#english), [trademark guide](TRADEMARKS.md#english) and [repository licensing](README.en.md#repository-licensing) are maintained in English. Full texts are in [LICENSE](LICENSE) and [LICENSE-CC-BY-4.0.txt](LICENSE-CC-BY-4.0.txt) at the root.

### Order of authority

1. Protocol semantics are governed by the formal specification text of the applicable version.
2. [DECISIONS](DECISIONS.md#english) preserves the reasons for decisions and their history, but does not replace provisions already incorporated into a specification.
3. Proposals, implementation plans, and validation materials cannot promote themselves into protocol requirements.
4. The whitepaper explains; research materials preserve evidence and uncertainty. Neither can override a specification.
5. Any real change to permissions, formulas, or behavior must be made through an explicit decision and cannot be introduced silently through cleanup, formatting, translation, or testing.

### Formal specifications

| Document | Version and status | Responsibility |
|---|---|---|
| [Core](specification/core.md#english) | 0.2-draft.1, draft | License, Owner, DeviceGrant, epoch, local derivation, execution, transfer, revocation, publisher exit, and migration |
| [Commerce](specification/commerce.md#english) | 0.1-draft.5, draft | Primary-purchase refunds, funds reconciliation, transaction price and initial-purchase basis, developer share, exemptions, and primary-purchase gifts |
| [Marketplace](specification/marketplace.md#english) | 0.1-draft.4, draft | Secondary-transaction states, atomic and non-atomic settlement protection, and optional returns |
| [Naming](specification/naming.md#english) | 1.0, effective | Protocol and implementation identities, version declarations, compatibility claims, and independent-chain naming |

`specification/` does not contain a README, review records, test code, generated files, manifests, or internal plans.

Current implementation facts are maintained in [current status](implementation/current-status.md#english); Windows downloads and provenance are in the [alpha.2 release record](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md#english). Historical build and stage records retain their dates and baselines. See the [publication record](whitepaper/README.md#english) for the source, exports and manifest.

### Supporting material

| Location | Nature | Purpose |
|---|---|---|
| [whitepaper/](whitepaper/open-game-ownership-protocol-whitepaper.md) | Explanatory | Explains goals, rationale, and boundaries for readers |
| [brand/](brand/README.md#english) | Brand assets | Static and animated OGOP logos and their uses. See the [Trademark Guide](TRADEMARKS.md#english) for permissions. |
| [proposals/](proposals/core-next.md) | Proposal | Preserves designs that have not entered a formal specification |
| [implementation/](implementation/current-status.md#english) | Implementation and acceptance | [MVP scope](implementation/mvp.md), [commerce acceptance plan](implementation/commerce-marketplace-plan.md), [activation design](implementation/game-activation-design.md), [tasks](implementation/game-activation-plan.md) and [proposed roadmap](implementation/development-release-roadmap.md). The status page indexes historical records and releases |
| [Runtime reference design](implementation/game-runtime-reference-design.md) | Awaiting review | Proposed API refactor. See the [native core](native/activation-core/README.md) for the current API |
| [prototype/](prototype/activation/README.md), [native/](native/activation-core/README.md), [games/](games/tetris/README.md) | Reference implementation | Local contracts and [test NFT](prototype/activation/NFT-MVP.md), in-process verifier and Godot game. Follow the [code guide](implementation/code-reading-guide.md) to trace calls |
| [tools/activation-wallet/](tools/activation-wallet/SHOP.md) | Demo tools | Shop, wallet bridge and mobile pairing. The remaining [tools/ scripts](RELEASING.md#english) check and publish documents |
| [validation/](validation/core-v0.2/scope.md) | Validation evidence | Preserves models, vectors, execution methods, and actual reports |
| [research/](research/README.md) | Research | Preserves legal sources, economic analysis, precedent, and uncertainty |

The 112 Core v0.2 cases are internal semantic-model validation maintained by the same author: 35 accepted and 77 rejected. The original 107 cases remain unchanged, and five boundary cases for administrative operations and migration targets were added. They do not validate real signatures, Merkle proofs, chain finality, production contracts, hardware, deployment, refunds, secondary transactions, or cross-team interoperability.
