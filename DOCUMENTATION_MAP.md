# OGOP 文书职责

本文件只说明文书之间的关系，不新增协议规则。

## 判定顺序

1. 协议语义以适用版本的正式规范正文为准。
2. [DECISIONS](DECISIONS.md)保存决定的理由和历史，但不替代已经写入规范的条款。
3. 提案、实施计划和验证材料不能自行升级为协议要求。
4. 白皮书负责解释；研究材料负责证据与不确定性；二者都不能覆盖规范正文。
5. 真正改变权限、公式或行为的内容必须形成明确决定，不能借整理、排版或测试静默加入。

## 正式规范

| 文书 | 版本与状态 | 负责内容 |
|---|---|---|
| [Core](specification/core.md) | 0.2-draft.1，草案 | License、Owner、DeviceGrant、epoch、本地派生、运行、转移、撤销、退出和迁移 |
| [Commerce](specification/commerce.md) | 0.1-draft.5，草案 | 首购退款、资金对账、成交价与首购基数、分成、豁免和首购赠礼 |
| [Marketplace](specification/marketplace.md) | 0.1-draft.4，草案 | 二级交易状态、原子／非原子结算保护和可选退货 |
| [Naming](specification/naming.md) | 1.0，正式生效 | 协议与实现身份、版本声明、兼容性声明和独立链命名 |

`specification/` 不保存 README、评审记录、测试代码、生成文件、清单或内部计划。

## 支持材料

| 位置 | 性质 | 用途 |
|---|---|---|
| [whitepaper/](whitepaper/open-game-ownership-protocol-whitepaper.md) | 解释性 | 面向读者说明目标、理由和边界 |
| [proposals/](proposals/core-next.md) | 提案 | 保存尚未进入正式规范的设计 |
| [implementation/](implementation/mvp.md) | 实施 | 保存 MVP 范围和待执行验收计划 |
| [validation/](validation/core-v0.2/scope.md) | 验证证据 | 保存模型、向量、运行方法和实际报告 |
| [research/](research/README.md) | 研究 | 保存法源、经济分析、先例与不确定性 |

Core v0.2 的 112 个案例是同一作者维护的内部语义模型验证：35 个接受、77 个拒绝。原 107 个保持不变，新增 5 个管理操作与迁移目标边界案例。它们不验证真实签名、Merkle proof、链最终性、生产合约、硬件、部署、退款、二级交易或跨团队互操作。
