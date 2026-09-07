# DECISIONS

本文件记录已经确认、后续线程不得擅自推翻的决定。候选想法和未解决问题不放入“已决定”。

## OGOP-DEC-0001：正式命名

- 状态：Accepted
- 决定：使用 **OGOP — Open Game Ownership Protocol, by OGO — Open Gaming Oasis**。
- 结果：OGO 是组织/社区/治理主体；OGOP 是标准。
- 旧工作名只保留在历史记录和原始外部评审中。

## OGOP-DEC-0002：Protocol 而非 Profile

- 状态：Accepted
- 决定：OGOP 是完整的游戏协议，不是通用数字许可协议的 Game Profile。
- 原因：当前核心语义直接来自游戏安装、离线执行、存档、DLC、家庭共享、多人服务、转售和发行方退出；现在抽象全数字资产 Core 会造成范围爆炸。

## OGOP-DEC-0003：Ownership 的边界

- 状态：Accepted
- 决定：Ownership 指对唯一标识、可转让游戏许可证的协议承认最终权限，包括转让、授权用户或设备、取得新凭证。
- 排除：不代表游戏著作权，不承诺旧文件被删除，不承诺旧离线凭证瞬间失效。

## OGOP-DEC-0004：协议分层

- 状态：Accepted with revision required
- 决定：保留所有权内核、玩家权益、商业适配、开放生态的概念分离。
- 待修：规范层面应把开放生态更准确地表达为治理/实现平面，并明确 transfer 在内核与商业流程中的职责边界。

## OGOP-DEC-0005：本地派生与发行方退出

- 状态：Accepted
- 决定：Owner 签署绑定 license、ownership epoch、device key、scope 和期限的 DeviceGrant；设备据此和链状态派生本地 capability。发行方在线服务只能增强，不能成为唯一签发根。
- 退出：停止销售和增发；现有许可证继续激活、刷新、转让和继承。

## OGOP-DEC-0006：离线策略

- 状态：Accepted
- 决定：周期可由产品配置；活跃设备静默滚动刷新；不活跃设备的授权可以过期，但 License NFT 不撤销。
- 限制：恶意本地主机可修改程序、时钟和快照，强制过期不是无条件密码学保证。

## OGOP-DEC-0007：设备、家庭与转让

- 状态：Accepted
- 决定：允许多台设备；未来支持家庭共享；转让默认开放。
- 待设计：设备数量、并发、批量预激活、家庭角色和 ownership epoch 的正式状态机。

## OGOP-DEC-0008：链中立

- 状态：Accepted
- 决定：Ethereum/EVM 是参考配置而非品牌或永久依赖；Solana、其他 L2/L3 或未来系统可以提供 profile。

## OGOP-DEC-0009：生物识别与恢复

- 状态：Accepted
- 决定：生物识别只在本地解锁随机密码学密钥，不直接成为私钥；不得上传或上链生物模板。用户可在不可恢复自托管与 guardian/passkey/多签恢复之间选择。

## OGOP-DEC-0010：DRM 与存档

- 状态：Accepted
- 决定：安全目标是延迟低成本破解并增加持续维护成本；Verified Save 和服务端权益可以提高正版价值，但不得宣称本地存档或程序不可破解。

## OGOP-DEC-0011：支付、税务与采用

- 状态：Accepted
- 决定：支付、税务、退款、MoR、CDN 和市场是适配器；先与独立开发者和小型商店试点，不先建设 Steam 替代品。

## OGOP-DEC-0012：品牌视觉

- 状态：Accepted direction, not a complete brand system
- 决定：OGO 保留黑底 RGB 像素字标的鲜明社区视觉；OGOP 规范采用同家族的克制单色视觉。
- 原始附件：`brand/OGO1.0.png`；权威母版目录：`E:\一些知识产权\OGO`。

## OGOP-DEC-0013：开源与商标

- 状态：Accepted (lightweight policy, 2026-09-06)
- 决定：代码和可复用实现材料采用 Apache-2.0；原创规范、白皮书和研究文本采用 CC BY 4.0；名称与 Logo 由 `TRADEMARKS.md` 单独说明。`LICENSE.md`、`LICENSES/` 与 `CONTRIBUTING.md` 为现行仓库说明。
- 边界：CC BY 不覆盖规范实现专利；当前不采用 CLA、DCO 服务或 Community Specification 流程。正式标准采用／外部核心规范贡献节点再明确实际权利人的专利承诺。第三方评审、品牌图像、依赖和引用材料不因该决定被重新许可。

## OGOP-DEC-0014：外部评审状态

- 状态：Accepted as unresolved evidence
- 决定：白皮书 v0.1 的外部评审结论为 Reject and Resubmit。下一版本必须先修 capability authority、恶意主机边界、设备模型和 prior art，不得把 v0.1 称为成熟标准。

## OGOP-DEC-0015：GitHub Issue 输入边界

- 状态：Recorded, unresolved（2026-09-07）
- 决定：记录 GitHub Issue #1（初始转让锁）和 #2（社区优先采用）作为下一阶段候选输入；两者不是已批准的 Core、白皮书或品牌改动。
- 证据：GitHub API 当前对两者都显示作者 `GHOST-AKU`；仓库元数据不区分用户直接创建和通过 ChatGPT 创建。Issue 原文保留在 GitHub，交接文档只记录其范围与边界。
- 顺序：下一线程先由用户选择优先 Issue；在选择前不实现、不回写、不创建额外治理服务。

## Evidence log

- 2026-09-07：用户批准 Issue #2 的“社区与采用路径”正文写入 Markdown 及其他输出。采用路线为玩家需求与独立开发者试点并行，参考生态形成后再推进大型平台采用；`OGOP Compatible` 的具体最低要求和测试仍待单独定义，不构成认证制度或已运行试点。
- 2026-09-07：用户提供 OGOP PNG 并批准白色封面、去除封面 BY OGO 与口号；作者署名 GHOST_AKU，邮箱 ghost.aku.ai@gmail.com。图像原样保存为 `brand/ogop-cover-logo.png`。这不是项目或组织改名。
- 2026-09-07：Issue #1 已形成游戏级开放时间与订单级普通退款路径互斥的候选正文。用户只批准先写入 Markdown 查看差异，再决定是否正式纳入；不得据此修改 Core 或把候选规则计入 107 个已验证案例。
- 2026-09-06：用户要求轻量研究 0004／0005，控制时间和计算资源；完成约定范围的名称／平台／包名／RDAP 域名初筛，并采用轻量许可政策。封面方向用户回复“待会说”，本次暂停封面修改。
- 2026-09-06：用户批准将 Core v0.2 与 P1 0002／0003 整合为白皮书 v0.2 审阅稿。四种格式和参考文献同步完成，构建与结构检查通过；沿用停止逐页视觉检查的要求。详见 `whitepaper/v0.2-review.md`。Core 与 P0 模型未变；未新增正式法律政策、许可裁决或生产就绪声明。
- 2026-09-06：用户授权“批准完成02、03”。`research/p1-2026-09-06/` 已交付先例比较、指定法律补证和退款模型（18 条人工场景）。现有技术不支持把 NFT 许可／离线借用单独称为原创；退款债务与 Core 处分权限分离。主动授权条款和商业流程是本次提案，不追溯标为 Accepted 合同政策，不代表法律上线批准；命名与范围未变。
- 2026-09-06：用户授权“我们先完成 P0 吧”。`specification/core-v0.2.md` 已交付信任/状态模型草案；107 个语义案例在两个不共享判定代码的模型中通过。新增设备登记、冷却和迁移细节是本次工程草案，不追溯标为此前 Accepted 决策；具体选择与限制见 `specification/p0-review.md`。
- 2026-09-07：GitHub 记录两个 OPEN Issue：#1 初始转让锁、#2 社区优先采用路径。两者已写入 `TASK_QUEUE.md`、`STATE_SNAPSHOT.md` 和 `HANDOFF_NEXT_THREAD.md`，仍待用户选择与后续批准；本次没有实现任何 Issue 内容。
- ChatGPT 对话《制作买断制游戏》：原始愿景、DRM、NFT、设备、本地凭证、存档、品牌、OGO Key、命名和许可讨论。
- ChatGPT 对话《比较分发成本》：自营与平台成本、社交媒体获客、税务、MoR、开放生态和适配器边界。
- `research/peer-reviews/2026-09-04-external-peer-review-original.md`：独立同行评审原文。
- `whitepaper/references.bib` 与 `whitepaper/sources.md`：已有外部证据库。
- Git commits `d77ca95`、`4af3e4a`：OGOP by OGO 命名迁移和旧内部标识清理。
