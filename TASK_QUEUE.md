# TASK_QUEUE

## P0 — 已完成的模型规范交付

### OGOP-TASK-0001：修订 OGOP Core Specification v0.2 的信任与状态模型

- 状态：DONE_MODEL_SPEC（2026-09-06；非生产部署验收）
- 输出：独立规范草案或白皮书 v0.2 的核心技术章节。
- 已交付：`specification/core-v0.2.md`、`specification/p0-review.md`、`specification/conformance/`。
- 验证：107 个显式语义案例，Python / JavaScript 两个不共享判定代码的模型，完整输出与人工预期一致；见 `specification/conformance/REPORT.md`。
- 必须覆盖：
  - `DeviceGrant + ownership_epoch + local derivation`；
  - 诚实客户端与恶意本地主机的不同安全性质；
  - 多设备、并发、预激活和家庭委托；
  - 转让后的新旧 Owner/Capability 收敛；
  - 发行方退出、signer 生命周期和 chain migration；
  - rights manifest 的规范序列化与长期可获得性。
- 完成标准：两套独立实现可以仅凭规范对同一状态和消息得到一致判断；安全声明不依赖隐含服务器或不可验证的设备属性。
- 验收解释：本次完成的是已验证事实输入后的信任/状态模型；两个模型由同一作者编写，不是独立团队的生产互操作。真实链 proof、签名字节格式、合约和独立安全审查仍为部署门槛。

## P1 — P0 完成后

### OGOP-TASK-0002：建立 prior-art comparison matrix

- 状态：DONE_RESEARCH（2026-09-06）
- 比较：Valist、Madine et al. 2023、ERC-4907、ERC-5643、传统授权系统，以及 OGOP 的组合差异。
- 交付：`research/p1-2026-09-06/prior-art.md` 与 `sources.md`；含两组比较矩阵、贡献边界及可回写 Related Work。
- 验收边界：一手材料与锁定源码快照比较完成；不是穷尽新颖性检索、产品实测或专利结论。

### OGOP-TASK-0003：补全电子游戏法律和退款状态机

- 状态：DONE_RESEARCH_AND_MODEL（2026-09-06；非生产法律批准）
- 范围：美国判例辖区限制、Nintendo、Tom Kabinet、2024 Valve/UFC、发行方主动授权转售、撤回权与后续救济、拒付和下游买家。
- 交付：`research/p1-2026-09-06/legal-scope.md`、`refund-state-machine.md` 与 `sources.md`；含 18 条人工模型案例。
- 验收边界：指定法源研究及商业状态模型完成；上线国家、合同、内容授权链、PSP/MoR 配置与律师审核尚缺。
- 后续整合：已随 OGOP-TASK-0008 回写白皮书 v0.2；P1 原研究交付当时未修改白皮书产物。

### OGOP-TASK-0008：整合白皮书 v0.2 审阅稿

- 状态：DONE_REVIEW_DRAFT（2026-09-06；未做逐页视觉验收或新一轮外部评审）
- 授权：用户批准将 Core v0.2 和 P1 0002／0003 整合为白皮书 v0.2。
- 交付：白皮书 Markdown／TeX／PDF／DOCX、参考文献和 `whitepaper/v0.2-review.md`。
- 验证：PDF 21 页，Word 结构可读；29 个引用键可解析、18 条人工场景完整；Core 与 P0 报告保持不变。
- 下一步建议：外部技术／法律审阅；本次未对外发送或发布。

### OGOP-TASK-0004：完成 naming clearance（约定范围）

- 状态：SCOPED_NAMING_REVIEW_COMPLETE（2026-09-06；正式地区性商标 clearance 仍是发布门槛）
- 范围：商标、域名、GitHub、npm、PyPI、crates、Steam/App Store 和与 OGP 的混淆。
- 限制：OGOP by OGO 已正式裁决；发现实质法律风险时报告，不能自动改名。
- 交付：`research/p1-0405-2026-09-06/recommendation.md`、`name-checks.json` 与 `name-checks-followup.json`；完成相邻名称、精确包名、商店线索和 IANA RDAP 域名初筛。正式商标注册库排查留到实际国家、商品和服务明确后，不将本次初筛写成 clearance。

### OGOP-TASK-0005：裁决开源规范与商标治理栈

- 状态：DONE_LIGHTWEIGHT_LICENSE_POLICY（2026-09-06）
- 比较：OWFa/OWF CLA、Community Specification 1.0、CC0、Apache-2.0、CC BY 4.0 和品牌商标政策。
- 决定：当前开放研究稿采用代码 Apache-2.0、原创文档 CC BY 4.0、品牌独立说明；正式标准采用前明确专利承诺。已落库 `LICENSE.md`、`LICENSES/`、`CONTRIBUTING.md` 与 `TRADEMARKS.md`。
- 用户约束：轻量研究、控制时间与计算资源；不建立新的治理服务。详见上述研究建议。

### OGOP-TASK-0009：设计初始转让锁（GitHub Issue #1）

- 状态：DRAFT_IN_WHITEPAPER_PENDING_REVIEW（2026-09-07；已授权写入候选正文供 diff 审阅，未批准 Core 实施）
- Issue：[Define an initial transfer lock for refund windows and minimum holding periods](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/1)
- 范围：游戏／版本级二级转售开放时间与订单级普通首购退款路径互斥；不是 mint 后最短持有期。包括 Owner 授权的有限退款限制、超时终结与其他法定救济边界。
- 约束：不得恢复发行方单方面烧毁或冻结下游 Owner 的权力；不得把 Issue 文本直接当成 Core v0.3 决策。
- 入口验收：先形成确定性状态／谓词和必要字段方案，再由用户批准是否回写 Core、向量和白皮书。

### OGOP-TASK-0010：研究社区优先采用路径（GitHub Issue #2）

- 状态：ADOPTION_TEXT_APPROVED（2026-09-07；已批准并写入白皮书，Issue 整体未关闭）
- Issue：[Define a community-first adoption strategy before vendor outreach](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/2)
- 范围：玩家共识、独立开发者公开试点、兼容性标识、参考生态与大型平台接触顺序。
- 约束：不把 OGOP 写成反平台项目，不在没有用户／工作软件／试点证据前启动大型平台采用方案。
- 已交付：白皮书第十四节“社区与采用路径”，包括玩家需求、独立开发者试点、观察维度、参考生态及行业采用顺序。
- 后续：单独定义 `OGOP Compatible` 的最低保证、测试与具体试点方案；当前不创建治理服务、不开展平台外联。

## P2 — 概念储备，不进入当前实施

### OGOP-TASK-0006：OGO/OGOP 品牌系统

- 状态：BACKLOG
- 输入：`brand/OGO1.0.png` 与 `brand/README.md`。
- 封面专项：2026-09-07 已批准白底、用户提供的 `brand/ogop-cover-logo.png`、去除 BY OGO 与口号；署名 GHOST_AKU，邮箱 ghost.aku.ai@gmail.com。已同步 PDF／Word；完整品牌规范仍在 backlog。
- 输出候选：OGOP 单色子标、品牌层级、字体/颜色/留白规范、商标使用规则。

### OGOP-TASK-0007：OGO Key / OGO Cartridge 概念验证

- 状态：BACKLOG
- 先以现有硬件钱包、安全密钥和手机安全区实现 `OwnerSigner`，协议证明成立后再考虑自研硬件。

## 已完成

- 白皮书 v0.2 审阅稿四格式整合、引用及构建／结构检查（未做逐页视觉验收）；
- prior-art 比较与可防守贡献表述；指定法律补证、退款状态模型及 18 条人工场景（非法律就绪）；
- Core v0.2 信任与状态模型草案、107 个语义案例和双模型一致性验证（非生产认证）；
- 独立 Git 项目迁移；
- 私有 GitHub 仓库建立与改名；
- 白皮书 v0.1 Markdown/PDF/DOCX/TeX 和参考文献包；
- 外部同行评审研究；
- `OGOP by OGO` 命名正式裁决并写入项目；
- 品牌原始附件、评审原文和下一线程交接固化。
