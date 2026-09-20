# OGOP — Open Game Ownership Protocol

**由 Open Gaming Oasis（OGO）维护。**

OGOP 是面向买断制电子游戏的开放协议，使游戏许可证能够由兼容的软件共同识别，并支持持续游玩、设备授权和转让。它试图把玩家对许可证的处分能力，从单一商店或发行方的长期在线服务中分离出来。

这里的 **Ownership** 指协议承认的游戏许可证最终处分权，不代表游戏著作权、商标权或其他知识产权，也不保证转让后所有旧程序副本会立即停止运行。

**OGOP** 是协议；**OGOP by OGO** 是 OGO 维护的实现与发行身份。第三方实现可以声明兼容具体版本，但这种声明不等于 OGO 的认证或背书。

## 当前状态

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

## 从哪里开始

- 想先理解项目：阅读[白皮书](whitepaper/open-game-ownership-protocol-whitepaper.md)。
- 想核对协议规则：阅读 [Core](specification/core.md)、[Commerce](specification/commerce.md)、[Marketplace](specification/marketplace.md) 和 [Naming](specification/naming.md)。
- 想了解当前实施目标：阅读 [MVP 范围](implementation/mvp.md)和[实施验收计划](implementation/commerce-marketplace-plan.md)。
- 想查看验证证据：阅读 [Core v0.2 验证范围](validation/core-v0.2/scope.md)与[运行报告](validation/core-v0.2/report.md)。
- 想追踪未来设计和研究依据：阅读 [Core-next 提案](proposals/core-next.md)与[研究入口](research/README.md)。
- 遇到文件冲突或版本疑问：以[文档地图](DOCUMENTATION_MAP.md)规定的职责和判定顺序为准；已批准决定及取代关系保存在 [DECISIONS](DECISIONS.md)。

## 仓库结构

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

## 验证边界

Core v0.2 当前有 112 个由同一作者维护的显式预期案例，并由 Python 与 JavaScript 模型分别运行。它们用于检查规范语义是否一致，不构成外部认证，也不验证真实签名、链最终性、生产合约、硬件、支付、退款、二级交易或跨团队互操作。

同样，白皮书成功生成 PDF、DOCX 或 TeX，只能证明文档可以构建。它不能证明协议已经实现、通过安全审计或获得市场验证。重建方式和发布证据见[发布说明](RELEASING.md)。

## 参与和许可

代码与可复用实现材料采用 Apache License 2.0；原创规范、白皮书和研究文本采用 CC BY 4.0。第三方材料继续适用其原有条件。具体路径边界见[许可说明](LICENSE.md)，提交材料前请阅读[贡献说明](CONTRIBUTING.md)。

协议文本和代码许可不自动授予 OGOP、OGO 名称或 Logo 的使用权。兼容性声明、`OGOP by XXX` 命名及品牌使用边界见 [Naming 1.0](specification/naming.md)与[商标说明](TRADEMARKS.md)。
