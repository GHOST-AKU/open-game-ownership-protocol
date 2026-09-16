# OGOP Technical Specification Set — Working Draft

日期：2026-09-16。协议名称为 OGOP；Maintained by Open Gaming Oasis (OGO)。这是技术规范的规范入口，负责分类与导航；全仓库权威性与冲突处理仍由[文档地图](../DOCUMENTATION_MAP.md)定义。

## 当前规范组件

“规范性”只在该组件声明范围内形成判据；candidate normative 仍是草案，不意味着完整实现或正式冻结。文档 ID、版本、成熟度、维护者、依赖和符合性对象同时保存在各源文件的 `ogop` 元数据中。

| 组件／文档 ID | 独立版本 | 分类／成熟度与要求范围 |
|---|---|---|
| [Core](core-v0.2.md) · OGOP-SPEC-CORE-0001 | 0.2-draft.1 | candidate normative／Draft；信任、状态与运行模型。OPEN_TRANSFER 保持原义 |
| [MVP Transfer](mvp-transfer-profile-v0.1.md) · OGOP-PROFILE-MVP-TRANSFER-0001 | 0.1-draft.1 | candidate normative／Draft；新发行、单链同资产销售子集，独立身份，无原生转移旁路；不等于 Core v0.2 完整符合性 |
| [Commerce](commerce-adapter-v0.1.md) · OGOP-SPEC-COMMERCE-0001 | 0.1-draft.5 | candidate normative／Draft；首购、基数、整数费用、退款及分配。未决参数不产生默认要求 |
| [Marketplace](marketplace-profile-v0.1.md) · OGOP-PROFILE-MARKETPLACE-0001 | 0.1-draft.4 | candidate normative／Draft；结算保护与市场流程；真实实现待验收 |
| [Naming](../NAMING.md) · OGOP-SPEC-NAMING-0001 | 1.0 | normative／Final；2026-09-14 生效，仅名称、版本和兼容披露 |
| [Core-next](core-next-requirements.md) · OGOP-SPEC-CORE-NEXT-0001 | 0.1-draft.4 | proposed-informative／Draft；A 区为已接受未来要求，B 区为参考方案，C 区为未决问题；不产生当前 Core 符合性义务 |

组件版本独立维护。出版快照 ID **不是协议版本**；没有由这些文件拼出的“OGOP v1.0”。[元数据与生命周期](document-lifecycle.md)是 informative／operational 维护规则，定义 Draft → Review → Last Call → Final、规范用语及修订记录。

## 按目标阅读

1. 实现 #3：先读 [MVP 批准范围](mvp-scope.md)（implementation），再读 MVP Transfer §1–6、Commerce §5 和 Core §5–8。精确部署编码及真实交易仍需 #3 交付。
2. 理解当前运行保证：Core §2–11；对照语义模型的输入契约和恶意主机反例。
3. 理解未来产品／赠与：Core-next A 区先读保证，B 区只作方案参考，C 区列未决；不能用参考方案填补已有 wire 格式。
4. 评审商业与市场：Commerce 和 Marketplace 的候选条款分别负责资金、资格、市场状态；礼物、税务、法币和跨链的未决工作不因本次出版完成。

## 实施、验证与历史材料

以下材料**都不能自行新增协议符合性要求**，须回到所引用的版本化组件。分类适用于所列目录下的对应文件，避免孤立复制文件名造成误读。

| 入口／文件 | 分类与证据状态 |
|---|---|
| [MVP scope](mvp-scope.md) | implementation／批准范围；没有运行 demo，不是协议组件 |
| [Core semantic model validation](conformance/README.md)、[REPORT](conformance/REPORT.md) | validation／已执行的 107 个显式预期、Python／JavaScript 双模型；不是密码学、合约或跨团队验证 |
| conformance/model_python.py、model_javascript.mjs、build_vectors.py、vectors.json、run_conformance.py | validation／模型、预期和运行器；历史路径名不代表完整 Protocol Conformance Suite |
| [商业计划](conformance/commerce-marketplace-plan.md)、[验收索引](conformance/requirements-traceability.md) | validation／43 个计划场景；不是执行结果 |
| [整数回归](validation/commerce-arithmetic.json)、[检查工具](../tools/check_commerce_arithmetic.py) | validation／仅整数公式和文档算例，不完成 #4 合约覆盖 |
| [P0 自审](p0-review.md)、[旧编辑记录](review-edition.md) | historical／原日期记录；保留证据与路径 |
| [旧导读](publication/review-introduction.md)、[旧 PDF](publication/ogop-specification-review.pdf)、[旧清单](publication/review-manifest.json)、publication/ogop-specification-review.tex | historical／2026-09-15 审阅快照，固定其原来源提交，非当前规范集合 |
| [DECISIONS](../DECISIONS.md) | historical／批准及取代关系；规范正文仍是实施判据 |
| [逐文件计划](../docs/superpowers/plans/2026-09-16-issue-6-specification-set.md) | implementation／Issue #6 执行记录，不是协议组件 |
| issue-6-review.md | historical／本次验收证据，不创建协议规则 |

## 当前工作稿出版物

[Working Draft PDF](publication/ogop-technical-specification-set-working-draft-2026-09-16.pdf) · [生成的 TeX](publication/ogop-technical-specification-set-working-draft-2026-09-16.tex) · [规范集合快照](specification-set.json) · [构建清单](publication/working-draft-manifest.json) · [工作稿导读](publication/working-draft-introduction.md)。以上均为 informative／generated publication（阅读分发视图），不是新的规范源。

正文和快照列出六个组件的准确版本；每个组件首页有身份与状态栏。Core-next 以“拟议／参考”版面单独标识。历史报告、MVP 实施计划不作为规范章节。Markdown 保持权威；[构建说明](../RELEASING.md)负责复现和逐页视觉检查。#3 的实现及外部批评、#4 的完整商业验证分别验收。
