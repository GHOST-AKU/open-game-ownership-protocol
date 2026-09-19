# OGOP — Open Game Ownership Protocol

**Maintained by Open Gaming Oasis（OGO）**

OGOP 面向买断制电子游戏，让使用许可证可以由兼容软件共同识别，并支持持续游玩、授权和转让。Ownership 指协议承认的许可证最终处分权，不代表游戏著作权。OGOP 是协议；OGOP by OGO 是 OGO 的实现与发行版。

## 正式规范

`specification/` 只保存四份协议文书：

| 文书 | 当前版本 | 状态 |
|---|---|---|
| [Core](specification/core.md) | 0.2-draft.1 | 信任与状态模型草案 |
| [Commerce](specification/commerce.md) | 0.1-draft.5 | 商业规则草案 |
| [Marketplace](specification/marketplace.md) | 0.1-draft.4 | 二级市场规则草案 |
| [Naming](specification/naming.md) | 1.0 | 正式生效 |

文件名保持稳定，版本号写在文书正文中。四份文书分别维护版本；目前没有一个用来替代全部组件版本的“整套协议版本号”。

## 其他材料

- [白皮书 v0.3 审阅稿](whitepaper/open-game-ownership-protocol-whitepaper.md)：解释目标、架构、边界和采用路径，不替代规范正文。
- [后续 Core 提案](proposals/core-next.md)：尚未进入当前 Core 的要求、参考方案和未决事项。
- [验证型 MVP 范围](implementation/mvp.md)与[实施验收计划](implementation/commerce-marketplace-plan.md)：说明准备实现什么，不表示已经实现。
- [Core v0.2 语义模型验证](validation/core-v0.2/scope.md)与[运行报告](validation/core-v0.2/report.md)：112 个内部编写的显式预期案例（原 107 个加 5 个边界案例），不是外部认证或真实部署测试。
- [DECISIONS](DECISIONS.md)：保存已经确认的决定及其历史；[文档地图](DOCUMENTATION_MAP.md)说明各类材料的职责。
- [研究与来源](research/README.md)：法律、经济和既有机制分析。

## 当前边界

Core、Commerce 和 Marketplace 仍是草案；Naming 1.0 自 2026-09-14 起生效。验证型 MVP 尚未完成。测试币演示、生产安全、真实支付、跨团队互操作和市场验证必须分别报告，不能由文书或 112 个模型案例代替。

白皮书的 PDF／DOCX／TeX 是 Markdown 的派生产物。当前发布包于 2026-09-19 从来源提交 `70fc7a6` 重建，清单与产物哈希核验通过；PDF 共 19 页，已渲染并检查全部页面，未见裁切、重叠或缺字。DOCX 已做包结构、文本和超链接检查，但未在 Word 中逐页视觉验收。重建方式见 [RELEASING](RELEASING.md)。生成成功也不等于协议实现完成。

## 许可与品牌

原创规范、白皮书和研究文本使用 CC BY 4.0；代码和可复用实现材料使用 Apache-2.0，第三方材料按自身条件处理。详见[许可](LICENSE.md)、[贡献说明](CONTRIBUTING.md)、[商标与品牌规则](TRADEMARKS.md)及[品牌资产](brand/README.md)。
