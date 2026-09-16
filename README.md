# OGOP — Open Game Ownership Protocol

**Maintained by Open Gaming Oasis (OGO)**

OGOP 面向买断制电子游戏，让使用许可证可以由兼容软件共同识别，并支持持续游玩、授权和转让。Ownership 指协议承认的许可证最终处分权，不代表游戏著作权。OGOP 是协议；OGOP by OGO 是 OGO 的实现与发行版。

## 从这里开始

1. [白皮书 v0.3 审阅稿](whitepaper/open-game-ownership-protocol-whitepaper.md)：问题、承诺、架构、生命周期、边界及社区采用路径。
2. [文档地图](DOCUMENTATION_MAP.md)：每类文件负责什么、哪个版本具有判定权、如何处理冲突。
3. [规范入口与版本清单](specification/README.md)：[Core 0.2-draft.1](specification/core-v0.2.md)、[Core-next 要求](specification/core-next-requirements.md)、[Commerce 0.1-draft.5](specification/commerce-adapter-v0.1.md)、[Marketplace 0.1-draft.4](specification/marketplace-profile-v0.1.md)：当前模型、后续权限和交易规则分别阅读。
4. [MVP 范围](specification/mvp-scope.md)、[模型与重现](specification/conformance/README.md)、[模型报告](specification/conformance/REPORT.md)、[商业验收计划](specification/conformance/commerce-marketplace-plan.md)：实施范围、实际结果与待实现场景。
5. [NAMING 1.0](NAMING.md)：名称、版本、兼容声明和独立链身份；[DECISIONS](DECISIONS.md)保存批准与取代历史。
6. [研究与来源](research/README.md)：完整法律、经济和既有机制分析，包含证据与不确定性。

## 当前状态

状态更新：2026-09-16。规范集合工作稿提供独立组件元数据、精确快照及最小 MVP 转移语义；技术组件版本分别维护。

- Core 0.2-draft.1 是信任／状态模型草案，配套 107 个显式预期案例和 Python／JavaScript 双模型；不等于真实签名、合约、跨团队互操作或安全审计。
- Core-next 0.1-draft.4 区分已接受产品方向、参考运行方案及待定编码。新退款、三类转移、赠与与商业能力未纳入旧 Core 向量。
- Commerce 0.1-draft.5／Marketplace 0.1-draft.4 保留已接受规则：License 成交价包含开发者分成，首购实际基数继承，整数计算及费用分类以 Commerce §5 为准。
- NAMING 1.0 自 2026-09-14 起正式生效；维护者自行声明需有准确版本、范围与证据，不代表 OGO 认证。命名生效不使其余技术草案自动冻结。
- [MVP Transfer 0.1-draft.1](specification/mvp-transfer-profile-v0.1.md) 已定义销售子集的无旁路交割与首购记录位置；新 profile 不改旧 OPEN_TRANSFER，不表示实现已通过。
- MVP 仍待实现：单链、单一测试资产、两个真实密钥钱包及可操作游戏。原子交割限于定义的同链事务；外部支付另行验证。所有权换手不等于所有旧离线副本即时停止运行。

| 后续工作 | 责任入口 |
|---|---|
| 实现、运行证据及至少一轮外部批评 | [Issue #3](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/3) |
| 通用 f 上限、跨资产 B、复杂捆绑、赠与收费上限及可执行验证 | [Issue #4](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/4) |
| 文档架构、正文压缩和发布构建 | [Issue #5](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/5)及[验收记录](whitepaper/issue-5-review.md) |

## 发布与维护

[白皮书 PDF](whitepaper/open-game-ownership-protocol-whitepaper.pdf) · [Word](whitepaper/open-game-ownership-protocol-whitepaper.docx) · [生成的 TeX](whitepaper/open-game-ownership-protocol-whitepaper.tex) · [来源／构建清单](whitepaper/release-manifest.json)

Markdown 是编辑源，PDF／DOCX／TeX 是生成产物。重建命令、依赖、版本追溯与选择性发布规则见 [RELEASING](RELEASING.md)。链接、构建、模型及视觉检查分别报告，不把生成成功当作视觉验收。当前提供 [OGOP Technical Specification Set — Working Draft PDF](specification/publication/ogop-technical-specification-set-working-draft-2026-09-16.pdf)、[组件快照](specification/specification-set.json)及[构建清单](specification/publication/working-draft-manifest.json)。旧审阅合集与旧编辑记录是历史快照；本次结果见 specification/issue-6-review.md。白皮书正文未改，发布产物按现有管线重建。

[章节盘点](whitepaper/documentation-inventory.md) · [v0.3 历史记录](whitepaper/v0.3-review.md) · [v0.2 历史记录](whitepaper/v0.2-review.md) · [P0 自审](specification/p0-review.md)

## 许可与品牌

原创规范、白皮书和研究文本使用 CC BY 4.0；代码和可复用实现材料使用 Apache-2.0，第三方材料按自身条件处理。详见[许可](LICENSE.md)、[贡献说明](CONTRIBUTING.md)、[商标与品牌规则](TRADEMARKS.md)及[品牌资产](brand/README.md)。这些许可不代表游戏底层内容权利或规范实现的全面专利授权。
