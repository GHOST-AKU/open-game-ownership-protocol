# OGOP — Open Game Ownership Protocol

**by OGO — Open Gaming Oasis**

Open Game Ownership Protocol（OGOP）是面向买断制电子游戏的开放数字使用权协议提案。

它不试图建立新的游戏商店，也不规定游戏必须如何支付或纳税。它定义的是：购买完成后，如何以钱包和 License NFT 表达数字使用权；游戏如何验证并派生限时本地凭证；玩家身份、存档、成就、销售和开放生态如何在这一内核之上组合。

## 文档入口

2026-09-14 批准下一阶段以单链、单一测试资产 MVP 验证原子购买／转售及旧离线凭证边界。成交价内分成和首购实际基数已写入 Commerce 0.1-draft.3；f=2% 是实验配置。当前交付为文书及验收计划，合约、公开体验与真实交易尚待实施。命名与兼容声明继续遵守 NAMING.md 1.0。

- [已确认决策](DECISIONS.md)
- [命名、版本与兼容性声明规范 1.0（正式生效）](NAMING.md)
- [Core v0.2 信任与状态模型草案](specification/core-v0.2.md)
- [后续 Core 与产品规则扩展要求](specification/core-next-requirements.md)
- [Commerce Adapter v0.1 首购、赠礼、费用与资金规则草案](specification/commerce-adapter-v0.1.md)
- [Marketplace Profile v0.1 二级结算、赠与及可选退货草案](specification/marketplace-profile-v0.1.md)
- [商业与市场实施及验收计划](specification/conformance/commerce-marketplace-plan.md)
- [验证型 MVP 范围：原子交割、游戏验证与外部反馈](specification/mvp-scope.md)
- [P0 完成范围与自审](specification/p0-review.md)
- [双模型一致性报告](specification/conformance/REPORT.md)
- [P1 现有技术、法律与退款研究交付](research/p1-2026-09-06/README.md)
- [白皮书 v0.3 修订与验证记录](whitepaper/v0.3-review.md)
- [白皮书 v0.2 历史整合记录](whitepaper/v0.2-review.md)
- [04／05 名称初筛与轻量许可建议](research/p1-0405-2026-09-06/recommendation.md)
- [仓库许可说明](LICENSE.md)
- [贡献说明](CONTRIBUTING.md)
- [名称与品牌使用说明](TRADEMARKS.md)
- [OGOP 品牌资产](brand/README.md)
- [黑色 Logo SVG](brand/ogop-black-logo.svg)
- [彩色 Logo SVG](brand/ogop-cover-logo.svg)
- [白皮书 PDF](whitepaper/open-game-ownership-protocol-whitepaper.pdf)
- [白皮书 Word 文档](whitepaper/open-game-ownership-protocol-whitepaper.docx)
- [白皮书 Markdown 源稿](whitepaper/open-game-ownership-protocol-whitepaper.md)
- [白皮书 LaTeX 源稿](whitepaper/open-game-ownership-protocol-whitepaper.tex)
- [参考文献数据库](whitepaper/references.bib)
- [资料来源与证据用途](whitepaper/sources.md)
- [外部同行评审原文（历史旧名）](research/peer-reviews/2026-09-04-external-peer-review-original.md)

PDF、LaTeX 与 DOCX 均由同一 Markdown 源稿、BibTeX 文献库和 `whitepaper/ogop-numeric.csl` 编号引用样式生成，以减少格式之间的内容漂移。`tools/build_pdf.ps1` 与 `tools/build_docx.ps1` 可以重建正式版本。标题、目录和引用采用黑色；无发布日期的来源保留访问日期，不补造年份。

## 状态

命名、版本与兼容性声明规范 1.0 自 2026-09-14 起生效：OGOP 是协议，OGOP by OGO 是 OGO 的实现与发行版；实现版本与协议版本分别声明，商业公司另开独立链必须使用独立链名。规范生效不表示协议实现或跨链互操作已经完成。

当前版本是协议研究与设计白皮书，不是已部署网络、已审计合约、法律意见或投资产品。Ethereum/EVM 仅作为参考配置方向。

Core v0.2 的 P0 信任/状态模型已完成，含 107 个语义案例和 Python/JavaScript 双模型验证。白皮书 Markdown/PDF/DOCX/TeX 已同步整合为 v0.3 审阅稿；完整技术判定仍以 Core v0.2-draft.1 为准。白皮书版本记录设计与论述的扩展，不表示 Core 实现或验证等级同步升级。PDF／Word 构建与结构检查通过；模型通过不表示生产协议已完成互操作或安全审计。

“Ownership”仅指协议承认的游戏许可证最终处分权，不代表游戏著作权或其他底层知识产权，也不承诺转让发生时已签发的离线凭证或旧文件会被瞬间删除。

2026-09-09 的商业文本修订区分 Primary Refund、Secondary Settlement Protection 与可选 Secondary Return Policy。二级结算放在 Marketplace Profile，支付与对账放在 Commerce Adapter；Core v0.2 没有新增支付权限。首购转让资格及新市场流程仍待版本化实现和测试，不计入现有 107 个案例。2026-09-11 核对 GitHub issue #1／#2 后仍保留打开状态：#1 要求的新增 conformance 向量尚未交付；#2 的社区采用战略已进入正文，但公开、版本化的兼容最低要求仍待完整落地，详见 v0.3 修订记录。

2026-09-10 的设计对齐进一步明确持续游玩与转售、独立安装激活、退出交付、五份运行许可、三类普通转移、开发者分成、限时可撤回赠与及钱包豁免。新权限不适用于旧版 License，具体边界见后续 Core 扩展要求，资金与费用见商业草案。2026-09-11 补充赠与启动与回收参考方案，消息和检查参数、首购礼物主动退回和附着内容去向等仍待固定。兼容可自行声明并接受市场监督；早期支持稳定币及第三方支付的目标，尚不等于渠道接入已完成。首个实施里程碑为一款游戏的销售、转移和结算闭环。

P1 任务 0002／0003 已完成指定研究和退款状态模型，含先例比较、法律辖区边界与 18 条人工场景，并已整合到白皮书 v0.2；不是生产法律批准。0004 已完成约定范围的名称初筛，0005 已落地轻量许可治理；正式地区性 trademark clearance 仍需在实际公开／注册前完成。下一步建议开展新一轮外部审阅。
