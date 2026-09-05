# TASK_QUEUE

## P0 — 下一线程唯一主线

### OGOP-TASK-0001：修订 OGOP Core Specification v0.2 的信任与状态模型

- 状态：READY
- 输出：独立规范草案或白皮书 v0.2 的核心技术章节。
- 必须覆盖：
  - `DeviceGrant + ownership_epoch + local derivation`；
  - 诚实客户端与恶意本地主机的不同安全性质；
  - 多设备、并发、预激活和家庭委托；
  - 转让后的新旧 Owner/Capability 收敛；
  - 发行方退出、signer 生命周期和 chain migration；
  - rights manifest 的规范序列化与长期可获得性。
- 完成标准：两套独立实现可以仅凭规范对同一状态和消息得到一致判断；安全声明不依赖隐含服务器或不可验证的设备属性。

## P1 — P0 完成后

### OGOP-TASK-0002：建立 prior-art comparison matrix

- 状态：BLOCKED_BY_OGOP-TASK-0001
- 比较：Valist、Madine et al. 2023、ERC-4907、ERC-5643、传统授权系统，以及 OGOP 的组合差异。

### OGOP-TASK-0003：补全电子游戏法律和退款状态机

- 状态：BLOCKED_BY_OGOP-TASK-0001
- 范围：美国判例辖区限制、Nintendo、Tom Kabinet、2024 Valve/UFC、发行方主动授权转售、撤回权与后续救济、拒付和下游买家。

### OGOP-TASK-0004：完成 naming clearance

- 状态：READY_BUT_NOT_PRIMARY
- 范围：商标、域名、GitHub、npm、PyPI、crates、Steam/App Store 和与 OGP 的混淆。
- 限制：OGOP by OGO 已正式裁决；发现实质法律风险时报告，不能自动改名。

### OGOP-TASK-0005：裁决开源规范与商标治理栈

- 状态：READY_BUT_NOT_PRIMARY
- 比较：OWFa/OWF CLA、Community Specification 1.0、CC0、Apache-2.0、CC BY 4.0 和品牌商标政策。

## P2 — 概念储备，不进入当前实施

### OGOP-TASK-0006：OGO/OGOP 品牌系统

- 状态：BACKLOG
- 输入：`brand/OGO1.0.png` 与 `brand/README.md`。
- 输出候选：OGOP 单色子标、品牌层级、字体/颜色/留白规范、商标使用规则。

### OGOP-TASK-0007：OGO Key / OGO Cartridge 概念验证

- 状态：BACKLOG
- 先以现有硬件钱包、安全密钥和手机安全区实现 `OwnerSigner`，协议证明成立后再考虑自研硬件。

## 已完成

- 独立 Git 项目迁移；
- 私有 GitHub 仓库建立与改名；
- 白皮书 v0.1 Markdown/PDF/DOCX/TeX 和参考文献包；
- 外部同行评审研究；
- `OGOP by OGO` 命名正式裁决并写入项目；
- 品牌原始附件、评审原文和下一线程交接固化。
