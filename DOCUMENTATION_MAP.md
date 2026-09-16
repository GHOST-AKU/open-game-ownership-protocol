# OGOP 文档地图与事实来源

日期：2026-09-15。状态：文档维护规则；不新增协议要求、不冻结技术草案。工作依据：[Issue #5](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/5)、[已接受决策](DECISIONS.md)。

## 阅读路径

新读者先读[白皮书](whitepaper/open-game-ownership-protocol-whitepaper.md)，再按问题进入下表。实现者从[规范入口与组件版本](specification/README.md)开始，按 [MVP](specification/mvp-scope.md) 与 [Conformance](specification/conformance/README.md) 核对范围和证据；名称与兼容声明另读 [NAMING](NAMING.md)。发布者使用[构建与发布说明](RELEASING.md)。

## 权威性与冲突处理

1. 协议语义由对应版本的规范定义。`normative` 表示该文档范围内的判定依据，不等于已经冻结、部署或验证。Core、Commerce、Marketplace、Naming 的版本分别维护；一个文件的版本不能代替整套协议版本。
2. `DECISIONS.md` 保存批准理由、日期、证据和取代关系，不替代规范正文。已吸收的决定通过链接指向负责的规范；历史措辞不能覆盖后来明确接受的修订。
3. MVP／Conformance 定义实施范围、测试预期和实际证据。预期不是通过结果，范围裁剪不修改对应规范，也不授权完整兼容声明。
4. 白皮书是解释性入口。省略字段、例外或公式不删除其规范效力；摘要和示例不增加新权限。
5. Research／References 保存来源、法律与经济分析、既有机制比较及不确定性。研究假设、外部评审和历史快照不成为强制规则。
6. README、文档地图、发布说明负责导航、版本清单和项目状态，不成为协议语义的唯一来源。GitHub Issues 跟踪工作和验收，原始提案不自动覆盖已接受决策或规范。
7. Markdown 是编辑源。BibTeX、CSL、模板、样式脚本和品牌资产为构建输入；PDF／DOCX／TeX 是派生产物，不能反向修改规范。产物来源与重建命令见发布清单。
8. 发现冲突时，先定位适用组件、版本与决策取代关系。能由已接受决定消解的编辑或状态错误，在责任源中修正并记录，再同步摘要和产物；真正改变权限、公式或行为的冲突须单独提出协议决定，不在排版中静默择一。发现产物与源不同，修正源并重建，不能手改产物掩盖差异。

## 文档清单与唯一职责

状态词：`normative` 为适用版本的规范判据；`proposed` 为待纳入新版本的需求／方案；`research` 为解释和证据分析；`implementation` 为实现范围、计划或模型证据；`historical` 为保留的历史记录。Operational 为维护类文档，不是协议状态。

| 文件／版本 | 职责与事实来源范围 | 状态与证据边界 |
|---|---|---|
| [白皮书](whitepaper/open-game-ownership-protocol-whitepaper.md)，v0.3 审阅稿 | 问题、承诺、理由、信任边界、生命周期和采用路径 | research／解释性；本次只作编辑修订 |
| [Core](specification/core-v0.2.md)，0.2-draft.1 | 对象、字段、双 epoch、授权、派生、运行、转移、撤销、退出、迁移及错误 | normative 草案；107 个模型案例，不是生产实现 |
| [MVP Transfer](specification/mvp-transfer-profile-v0.1.md)，0.1-draft.1 | 新发行销售子集、原子首购记录、无旁路转移及双 epoch 映射 | normative 候选草案；不改旧 Core，不实现 #3 |
| [Core-next](specification/core-next-requirements.md)，0.1-draft.4 | 尚未进入当前 Core 的产品要求、三类路径、赠与权限与运行参考方案 | proposed；区分已接受方向与未冻结编码／参数 |
| [Commerce](specification/commerce-adapter-v0.1.md)，0.1-draft.5 | 首购退款、资金对账、S／B／r／f／c／D、整数计算、分成待领取、豁免及首购赠礼 | normative 设计草案；§5 已接受规则与待定 profile 分开 |
| [Marketplace](specification/marketplace-profile-v0.1.md)，0.1-draft.4 | 挂牌、市场状态、结算保护、外部支付保障及可选退货 | normative 设计草案；未交付真实支付或市场实现 |
| [规范入口](specification/README.md)、[编辑记录](specification/review-edition.md)、[审阅合集导读](specification/publication/review-introduction.md) | 组件版本、阅读路线、编辑证据及 PDF 阅读定位 | Operational；当前入口管理工作稿，旧编辑记录及审阅合集明确为 historical |
| [验收索引](specification/conformance/requirements-traceability.md) | 条款到 43 个既有计划场景及未决任务的对应 | implementation 索引；不是执行结果 |
| [MVP 范围](specification/mvp-scope.md)，2026-09-14 | 首版单链单资产、两个钱包及可操作游戏的实施范围 | implementation 计划；未实现，遵循 DEC-0029 |
| [商业验收计划](specification/conformance/commerce-marketplace-plan.md) | CP／MP／CF 场景、试点指标、证据及扩展门槛 | implementation 计划；不是已执行向量 |
| [模型说明](specification/conformance/README.md)与[报告](specification/conformance/REPORT.md) | 模型输入边界、运行方法、完整输出及摘要 | implementation 证据；107 个同作者双模型案例 |
| [NAMING](NAMING.md)，1.0，2026-09-14 生效 | 名称、实现／协议版本、兼容声明及独立链身份 | normative，正式生效；不设新的 Core 权限 |
| [DECISIONS](DECISIONS.md) | 已接受决定、取代关系和证据历史 | historical；后续规范正文是实施入口 |
| [研究入口](research/README.md)、[P1 研究](research/p1-2026-09-06/README.md) | 法律、现有技术、退款分析及未验证假设 | research；日期与辖区有限，不是上线批准 |
| [文献库](whitepaper/references.bib)、[来源用途](whitepaper/sources.md) | 引用元数据、证据用途及核验限制 | research；不因重建而刷新来源日期 |
| [v0.2 记录](whitepaper/v0.2-review.md)、[v0.3 记录](whitepaper/v0.3-review.md)、[P0 记录](specification/p0-review.md)、[外部评审原文](research/peer-reviews/2026-09-04-external-peer-review-original.md) | 指定时点的修订和验证经过 | historical；旧版本／名称留作证据，不表示当前状态 |
| [许可](LICENSE.md)、[贡献](CONTRIBUTING.md)、[商标](TRADEMARKS.md)、[品牌](brand/README.md) | 仓库材料许可、贡献和品牌使用 | 各自范围的现行规则；不等于游戏许可授权或兼容认证 |
| [README](README.md)、[RELEASING](RELEASING.md)、本文 | 导航、版本状态与发布维护 | Operational；不扩展协议表面 |

### 重复内容的归属

| 规范事实／重复项 | 单一判定入口 | 其他文件的处理 |
|---|---|---|
| License／DeviceGrant 字段、状态表、期限／冷却公式、错误路径 | Core 对应章节 | 白皮书只解释对象与后果；Conformance 引用并验证 |
| 后续五份许可、产品交付、三类路径及赠与回收／运行 | Core-next §2–4 | Marketplace 仅说明市场流程与呈现；白皮书标后续要求 |
| 首购资格、Owner 意图、退款与历史继承 | Commerce §2–3 | Core-next 说明需新内核映射；不修改旧 OPEN_TRANSFER |
| S、B、费率、整数计算、报价与足额待领取 | Commerce §5 | Marketplace 引用结算条件；MVP 只选择已批准实验配置 |
| MATCHED／SETTLING／SETTLED／FAILED、原子／非原子交付、可选退货 | Marketplace §2–6 | Commerce 负责资金；白皮书只保留理由与保障边界 |
| 实现名称、兼容证据、版本分离、独立链命名 | NAMING §1–6 | 白皮书／README 链接摘要；DEC-0026／0027 保留历史 |
| 精确测试步骤、输入、预期和试点指标 | MVP／Conformance | 白皮书只报告证据范围和采用顺序 |
| 法律论证、渠道公式、转售净贡献与数值例子 | research 下的对应分析 | 白皮书保留最低理由；不把研究公式当收费公式 |

补充（Issue #6，2026-09-16）：[元数据与生命周期](specification/document-lifecycle.md)只管理编辑流程；[规范快照](specification/specification-set.json)和[工作稿构建清单](specification/publication/working-draft-manifest.json)为 informative 派生证据，不竞争本文权威层级。完整文件分类见规范入口；最小新决定记录为 DEC-0030。

## 章节级盘点与执行记录

[白皮书章节归属矩阵](whitepaper/documentation-inventory.md)以 `c5327ab07b969f57ca8661cd7830d1644396cd84` 为基线，覆盖每个原章节、处置、目标、理由与状态。迁移保留原有论证及引用；删除只用于被现有来源取代的重复表达，不删除已接受语义。

本轮按 Issue #5 顺序执行：盘点与地图 → 状态纠正 → 白皮书压缩与研究迁移 → 交叉链接 → 发布构建 → 检查与 issue 验收。结果记录在[本轮验收报告](whitepaper/issue-5-review.md)。其后的规范正文深化与审阅合集单独记录在[规范编辑记录](specification/review-edition.md)，不改写白皮书历史产物。

## 工作归属

截至 2026-09-15 的工作划分；线上状态以各 issue 为准。

| Issue | 负责范围 | 不能由文书完成替代的工作 |
|---|---|---|
| [#1](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/1) | 首购资格扩展；原 mint 最短持有期提案已被产品发售基准方向替代 | 新版本编码及资格／退款向量 |
| [#2](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/2) | 社区优先策略与兼容最低要求 | 完整版本化兼容要求；NAMING 的生效不等于技术要求全部交付 |
| [#3](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/3) | DEC-0029 的真实 MVP、运行证据与外部批评 | 原子首购／销售、失败回滚、离线及退出验证、外部体验 |
| [#4](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/4) | 剩余 Commerce profile 与可执行 conformance | 通用 f 上限、跨币种／资产 B、复杂 bundle、赠与费上限、实现与向量 |
| [#5](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/5) | 文档归属、白皮书、状态与发布构建 | 按本轮报告核验后完成；不关闭 #1–#4 |

DEC-0028 的 S 内分成、实际首购 B、公式、整数／舍入及 S=0 已有判定来源，不再列为未决定。DEC-0029 的实验配置和范围已接受，实施与市场验证尚待交付。

Issue [#6](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/6)负责规范集合整理、整数纠错、解锁 #3 的最小销售 profile 及工作稿出版；不把文档和算术验证当成 #3／#4 的实现完成。
