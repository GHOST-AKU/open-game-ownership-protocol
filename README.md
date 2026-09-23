# OGOP — Open Game Ownership Protocol

[中文](#中文) | [English](#english)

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

当前优先事项是 [Issue #3](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/3) 的 demo-first MVP：在本地开发链上，用两个真实密钥钱包、一个测试资产和一款可操作的小游戏，跑通首购、License 发行、游戏验证、原子二级销售、开发者分配、失败回滚和新旧持有者状态变化。测试资产不代表真实销售或生产安全。

在这个闭环完成并获得外部反馈之前，项目不以继续扩展协议表面为默认目标。

### 从哪里开始

- 想先理解项目：阅读[白皮书](whitepaper/open-game-ownership-protocol-whitepaper.md)。
- 想核对协议规则：阅读 [Core](specification/core.md)、[Commerce](specification/commerce.md)、[Marketplace](specification/marketplace.md) 和 [Naming](specification/naming.md)。
- 想了解当前实施目标：阅读 [MVP 范围](implementation/mvp.md)和[实施验收计划](implementation/commerce-marketplace-plan.md)。
- 想查看验证证据：阅读 [Core v0.2 验证范围](validation/core-v0.2/scope.md)与[运行报告](validation/core-v0.2/report.md)。
- 想追踪未来设计和研究依据：阅读 [Core-next 提案](proposals/core-next.md)与[研究入口](research/README.md)。
- 遇到文件冲突或版本疑问：以[文档地图](DOCUMENTATION_MAP.md)规定的职责和判定顺序为准；已批准决定及取代关系保存在 [DECISIONS](DECISIONS.md)。

### 仓库结构

| 路径 | 内容 |
|---|---|
| `specification/` | 当前正式规范正文 |
| `whitepaper/` | 解释性白皮书及发布产物 |
| `implementation/` | MVP 范围和待执行验收计划 |
| `validation/` | 语义模型、向量、运行方法和报告 |
| `proposals/` | 尚未进入当前规范的设计 |
| `research/` | 法律、经济、先例和来源研究 |
| `brand/` | OGO／OGOP 品牌资产及使用说明 |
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

The current priority is the demo-first MVP tracked in [Issue #3](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/3): on a local development chain, use two real-key wallets, one test asset, and one playable mini-game to complete primary purchase, License issuance, game verification, atomic secondary sale, developer allocation, failure rollback, and the state changes of the old and new holders. The test asset does not represent a real sale or production security.

Until that closed loop is complete and has received external feedback, the project does not treat further expansion of the protocol surface as its default objective.

### Where to Start

- To understand the project first, read the [whitepaper](whitepaper/open-game-ownership-protocol-whitepaper.md).
- To check protocol rules, read [Core](specification/core.md#english), [Commerce](specification/commerce.md#english), [Marketplace](specification/marketplace.md#english), and [Naming](specification/naming.md#english).
- To understand the current implementation objective, read the [MVP scope](implementation/mvp.md) and [implementation acceptance plan](implementation/commerce-marketplace-plan.md).
- To inspect validation evidence, read the [Core v0.2 validation scope](validation/core-v0.2/scope.md) and [run report](validation/core-v0.2/report.md) (currently maintained in Chinese).
- To track future designs and the research basis, read the [Core-next proposal](proposals/core-next.md) and [research entry point](research/README.md) (currently maintained in Chinese).
- For file conflicts or version questions, follow the responsibilities and adjudication order in the [Documentation Map](DOCUMENTATION_MAP.md#english); approved decisions and supersession relationships are preserved in [DECISIONS](DECISIONS.md#english).

### Repository Structure

| Path | Contents |
|---|---|
| `specification/` | Current formal specification text |
| `whitepaper/` | Explanatory whitepaper and publication artifacts |
| `implementation/` | MVP scope and pending execution acceptance plan |
| `validation/` | Semantic models, vectors, execution method, and reports |
| `proposals/` | Designs not yet incorporated into the current specification |
| `research/` | Research on law, economics, precedents, and sources |
| `brand/` | OGO/OGOP brand assets and usage guidance |
| `tools/` | Document-build and repository-checking tools |

### Validation Boundaries

Core v0.2 currently has 112 explicit expected cases maintained by the same author and run separately by Python and JavaScript models. They check whether specification semantics are consistent. They are not external certification and do not validate real signatures, chain finality, production contracts, hardware, payment, refunds, secondary transactions, or cross-team interoperability.

Likewise, successfully generating the whitepaper as PDF, DOCX, or TeX proves only that the document can be built. It does not prove that the protocol has been implemented, passed a security audit, or received market validation. Rebuild instructions and publication evidence are in the [Release Guide](RELEASING.md#english).

### Participation and Licensing

Code and reusable implementation material are licensed under the Apache License 2.0; original specification, whitepaper, and research text are licensed under CC BY 4.0. Third-party material remains subject to its original terms. See the [License Guide](LICENSE.md#english) for path-specific boundaries, and read the [Contribution Guide](CONTRIBUTING.md#english) before submitting material.

The licenses for protocol text and code do not automatically grant rights to use the OGOP or OGO names or Logo. See [Naming 1.0](specification/naming.md#english) and the [Trademark Guide](TRADEMARKS.md#english) for compatibility claims, `OGOP by XXX` naming, and brand-usage boundaries.
