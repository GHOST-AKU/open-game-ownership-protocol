# OGOP 规范入口

日期：2026-09-15。本文负责导航、版本和审阅安排；协议判据仍在对应规范。全仓库的事实来源和冲突规则见[文档地图](../DOCUMENTATION_MAP.md)。

## 当前组件

| 组件／文档 ID | 当前版本与用途 | 成熟度 |
|---|---|---|
| [Core](core-v0.2.md) · OGOP-SPEC-CORE-0001 | 0.2-draft.1；权利对象、授权、状态转换、证据及运行判定 | 信任／状态模型草案；107 个显式预期案例通过双模型，不代表密码学或生产实现验证 |
| [Core-next](core-next-requirements.md) · OGOP-SPEC-CORE-NEXT-0001 | 0.1-draft.3；产品交付、三类转移、赠与权限及运行参考方案 | 已接受方向与参考工程方案分开；不是可部署的新 Core |
| [Commerce](commerce-adapter-v0.1.md) · OGOP-SPEC-COMMERCE-0001 | 0.1-draft.4；首购退款、价款、基数、分成、额度与首购赠礼 | 设计草案；已定规则、未定参数和待实现映射分开 |
| [Marketplace](marketplace-profile-v0.1.md) · OGOP-PROFILE-MARKETPLACE-0001 | 0.1-draft.4；交易状态、交割保护与可选退货 | 设计草案；没有真实合约／支付集成证据 |
| [Naming](../NAMING.md) · 独立命名规范 | 1.0；名称、实现与协议版本、兼容声明及独立链身份 | 已正式生效；其生效不使技术草案自动冻结 |

这些版本不能拼成一个未经定义的“OGOP v1.0”。文件名中的 `v0.1` 是组件系列，正文的 `draft.N` 标识具体草案；无版本后缀的 Core-next 也有独立文档 ID 和版本。引用评审对象时记录组件、正文版本和 Git 提交，避免链接到持续变化的分支后误读历史结论。

## 按问题阅读

1. **理解许可与运行**：Core §2–9，再看 §10–11 的退出／迁移。先理解保证依赖和离线边界，再看模型结果。
2. **理解后续权利与产品承诺**：Core-next §2–4。§4.1 是参考工程方案，§5 集中列出未决内容；不要向旧 RightsManifest 添加未定义字段。
3. **核对首购与价款**：Commerce §2、§5、§6。普通退款、销售、首购赠礼各有不同的授权和完成事实；§8 提供核验索引。
4. **核对交易能否结束**：Marketplace §2–3，再按支付模式读 §4 或 §5；成交后的自愿退货读 §6。市场状态与资金渠道同名状态分别判断。
5. **核对证据与缺口**：[条款—验收索引](conformance/requirements-traceability.md)、[商业验收计划](conformance/commerce-marketplace-plan.md)、[模型说明](conformance/README.md)与[报告](conformance/REPORT.md)。

## 目录里的其他材料

| 文件 | 维护用途 |
|---|---|
| [mvp-scope.md](mvp-scope.md) | DEC-0029 的实施子集与演示要求；不以缩小演示范围删除规范义务 |
| [p0-review.md](p0-review.md) | Core v0.2 的历史设计和内部核验记录 |
| conformance 下的模型、vectors.json 和运行器 | 固定预期的模型验证材料；不是现实签名、链或资金系统 |
| [review-edition.md](review-edition.md) | 本轮编辑范围、原文保留策略与实际验收结果 |
| publication 下的审阅合集及清单 | 可离线连续阅读的派生产物；不单独定义协议版本 |

## 版本维护与后续完成条件

本轮将 Core-next 升为 draft.3、Commerce／Marketplace 升为 draft.4，标识结构和解释性内容变化；Core v0.2、NAMING 1.0、MVP 与模型基线保持原文。各组件末尾记录本版差异，历史版本继续由 Git 获取。

后续工作按文档成熟度推进：先解决责任源中的未决设计，再固定适用范围、编码和错误处理，随后补齐相应可执行验收与评审记录。只有完成了什么才声明什么；这是一条文档交付路径，不是本轮新增的协议兼容规则。真正改变权限、计价、期限或适用范围的选择仍需要新的协议决定。

## PDF 的用途

提供一份[规范审阅合集 PDF](publication/ogop-specification-review.pdf)，按导读、Core、Core-next、Commerce、Marketplace、验收索引排列。封面和页眉标明审阅稿，各组件保留自己的版本和状态；目录支持连续审读，引用链接固定到构建来源提交。

Markdown 继续作为编辑源；不维护另一份手写 PDF 正文。暂不生成各组件的“正式冻结版 PDF”，也不把 MVP／研究／历史报告全部印入合集。未来冻结版本可以独立出版，当前合集只方便评审和离线阅读。[构建方法](../RELEASING.md#规范审阅合集)与[来源清单](publication/review-manifest.json)记录可复现输入和产物哈希。
