# OGOP — Open Game Ownership Protocol

**by OGO — Open Gaming Oasis**

Open Game Ownership Protocol（OGOP）是面向买断制电子游戏的开放数字使用权协议提案。

它不试图建立新的游戏商店，也不规定游戏必须如何支付或纳税。它定义的是：购买完成后，如何以钱包和 License NFT 表达数字使用权；游戏如何验证并派生限时本地凭证；玩家身份、存档、成就、销售和开放生态如何在这一内核之上组合。

## 文档入口

- [下一线程完整交接](HANDOFF_NEXT_THREAD.md)
- [下一线程启动提示词](NEXT_THREAD_PROMPT.md)
- [项目总览](PROJECT.md)
- [已确认决策](DECISIONS.md)
- [任务队列](TASK_QUEUE.md)
- [当前状态快照](STATE_SNAPSHOT.md)
- [Core v0.2 信任与状态模型草案](specification/core-v0.2.md)
- [P0 完成范围与自审](specification/p0-review.md)
- [双模型一致性报告](specification/conformance/REPORT.md)
- [P1 现有技术、法律与退款研究交付](research/p1-2026-09-06/README.md)
- [白皮书 v0.2 整合与验证记录](whitepaper/v0.2-review.md)
- [04／05 名称初筛与轻量许可建议](research/p1-0405-2026-09-06/recommendation.md)
- [仓库许可说明](LICENSE.md)
- [贡献说明](CONTRIBUTING.md)
- [名称与品牌使用说明](TRADEMARKS.md)
- [OGO 品牌资产交接](brand/README.md)
- [白皮书 PDF](whitepaper/open-game-ownership-protocol-whitepaper.pdf)
- [白皮书 Word 文档](whitepaper/open-game-ownership-protocol-whitepaper.docx)
- [白皮书 Markdown 源稿](whitepaper/open-game-ownership-protocol-whitepaper.md)
- [白皮书 LaTeX 源稿](whitepaper/open-game-ownership-protocol-whitepaper.tex)
- [参考文献数据库](whitepaper/references.bib)
- [资料来源与证据用途](whitepaper/sources.md)
- [白皮书设计规格](design/2026-09-03-whitepaper-design.md)
- [制作与验证计划](design/2026-09-03-whitepaper-implementation-plan.md)
- [外部同行评审原文（历史旧名）](research/peer-reviews/2026-09-04-external-peer-review-original.md)

PDF、LaTeX 与 DOCX 均由同一 Markdown 源稿和 BibTeX 文献库生成，以减少格式之间的内容漂移。`tools/build_pdf.ps1` 与 `tools/build_docx.ps1` 可以重建正式版本。

## 状态

当前版本是协议研究与设计白皮书，不是已部署网络、已审计合约、法律意见或投资产品。Ethereum/EVM 仅作为参考配置方向。

Core v0.2 的 P0 信任/状态模型已完成，含 107 个语义案例和 Python/JavaScript 双模型验证。白皮书 Markdown/PDF/DOCX/TeX 已同步整合为 v0.2 审阅稿；完整技术判定仍以 Core v0.2-draft.1 为准。PDF／Word 构建与结构检查通过，按此前用户要求未做逐页视觉验收。模型通过不表示生产协议已完成互操作或安全审计。

“Ownership”仅指协议承认的游戏许可证最终处分权，不代表游戏著作权或其他底层知识产权，也不承诺转让发生时已签发的离线凭证或旧文件会被瞬间删除。

P1 任务 0002／0003 已完成指定研究和退款状态模型，含先例比较、法律辖区边界与 18 条人工场景，并已整合到白皮书 v0.2；不是生产法律批准。0004 已完成约定范围的名称初筛，0005 已落地轻量许可治理；正式地区性 trademark clearance 仍需在实际公开／注册前完成。下一步建议开展新一轮外部审阅。
