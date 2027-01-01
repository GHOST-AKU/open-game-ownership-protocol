<a id="decisions"></a>

# 决策记录 / Decisions

[中文](#中文) | [English](#english)

## 中文

决定的适用范围见[文档地图](DOCUMENTATION_MAP.md)。DEC-0027 已由 [Naming v0.1](specification/naming.md)承接，DEC-0028 由 [Commerce §5](specification/commerce.md#53-首购基数计算与分配)承接，DEC-0029 由 [MVP 范围](implementation/mvp.md)承接。

### OGOP-DEC-0001：正式命名

- 状态：Accepted
- 决定：使用 **OGOP — Open Game Ownership Protocol, by OGO — Open Gaming Oasis**。
- 结果：OGO 是组织/社区/治理主体；OGOP 是标准。
- 旧工作名只保留在历史记录和原始外部评审中。

### OGOP-DEC-0002：Protocol 而非 Profile

- 状态：Accepted
- 决定：OGOP 是完整的游戏协议，不是通用数字许可协议的 Game Profile。
- 原因：当前核心语义直接来自游戏安装、离线执行、存档、DLC、家庭共享、多人服务、转售和发行方退出；现在抽象全数字资产 Core 会造成范围爆炸。

### OGOP-DEC-0003：Ownership 的边界

- 状态：Accepted
- 决定：Ownership 指对唯一标识、可转让游戏许可证的协议承认最终权限，包括转让、授权用户或设备、取得新凭证。
- 排除：不代表游戏著作权，不承诺旧文件被删除，不承诺旧离线凭证瞬间失效。

### OGOP-DEC-0004：协议分层

- 状态：Accepted with revision required
- 决定：保留所有权内核、玩家权益、商业适配、开放生态的概念分离。
- 待修：规范层面应把开放生态更准确地表达为治理/实现平面，并明确 transfer 在内核与商业流程中的职责边界。

### OGOP-DEC-0005：本地派生与发行方退出

- 状态：Accepted
- 决定：Owner 签署绑定 license、ownership epoch、device key、scope 和期限的 DeviceGrant；设备据此和链状态派生本地 capability。发行方在线服务只能增强，不能成为唯一签发根。
- 退出：停止销售和增发；现有许可证继续激活、刷新、转让和继承。

### OGOP-DEC-0006：离线策略

- 状态：Accepted
- 决定：周期可由产品配置；活跃设备静默滚动刷新；不活跃设备的授权可以过期，但 License NFT 不撤销。
- 限制：恶意本地主机可修改程序、时钟和快照，强制过期不是无条件密码学保证。

### OGOP-DEC-0007：设备、家庭与转让

- 状态：Accepted
- 决定：允许多台设备；未来支持家庭共享；转让默认开放。
- 待设计：设备数量、并发、批量预激活、家庭角色和 ownership epoch 的正式状态机。
- 后续细化：2026-09-10 的五份运行许可与非原生家庭范围见 0019；三类普通转移及附条件赠与见 0020／0021，后者替代对新版本“无条件直接转让”的理解，旧版 Core 不追溯改变。

### OGOP-DEC-0008：链中立

- 状态：Accepted
- 决定：Ethereum/EVM 是参考配置而非品牌或永久依赖；Solana、其他 L2/L3 或未来系统可以提供 profile。

### OGOP-DEC-0009：生物识别与恢复

- 状态：Accepted
- 决定：生物识别只在本地解锁随机密码学密钥，不直接成为私钥；不得上传或上链生物模板。用户可在不可恢复自托管与 guardian/passkey/多签恢复之间选择。

### OGOP-DEC-0010：DRM 与存档

- 状态：Accepted
- 决定：安全目标是延迟低成本破解并增加持续维护成本；Verified Save 和服务端权益可以提高正版价值，但不得宣称本地存档或程序不可破解。

### OGOP-DEC-0011：支付、税务与采用

- 状态：Accepted
- 决定：支付、税务、退款、MoR、CDN 和市场是适配器；先与独立开发者和小型商店试点，不先建设 Steam 替代品。

### OGOP-DEC-0012：品牌视觉

- 状态：Accepted direction, not a complete brand system
- 决定：OGO 保留黑底 RGB 像素字标的鲜明社区视觉；OGOP 规范采用同家族的克制单色视觉。
- 原始附件：`brand/OGO1.0.png`；原始可编辑母版不随仓库分发。
- 补充：OGOP 正式采用 [Key Exchange、Hard Drop 和 Particle Orbit](brand/README.md) 三套动态标志。三者沿用彩色 OGOP 字形，供数字展示使用。规范正文沿用单色视觉，白皮书沿用静态彩色封面。

### OGOP-DEC-0013：开源与商标

- 状态：Accepted (lightweight policy, 2026-09-06)
- 决定：代码和可复用实现材料采用 Apache-2.0；原创规范、白皮书和研究文本采用 CC BY 4.0；名称与 Logo 由 `TRADEMARKS.md` 单独说明。[仓库许可](README.md#仓库许可)、两个根目录许可证原文与 `CONTRIBUTING.md` 为现行仓库说明。
- 边界：CC BY 不覆盖规范实现专利；当前不采用 CLA、DCO 服务或 Community Specification 流程。正式标准采用／外部核心规范贡献节点再明确实际权利人的专利承诺。第三方评审、品牌图像、依赖和引用材料不因该决定被重新许可。

### OGOP-DEC-0014：外部评审状态

- 状态：Accepted as unresolved evidence
- 决定：白皮书 v0.1 的外部评审结论为 Reject and Resubmit。下一版本必须先修 capability authority、恶意主机边界、设备模型和 prior art，不得把 v0.1 称为成熟标准。

### OGOP-DEC-0015：GitHub Issue 输入边界

- 状态：Recorded, unresolved（2026-09-07）
- 决定：记录 GitHub Issue #1（初始转让锁）和 #2（社区优先采用）作为下一阶段候选输入；两者不是已批准的 Core、白皮书或品牌改动。

### OGOP-DEC-0016：首购退款与转售资格

- 状态：Accepted direction（2026-09-09）；具体接口与测试待实现。
- 决定：保留游戏／版本预先披露的正式发售时间基准和独立订单普通首购退款生命周期。普通转让同时要求产品开放、该订单普通路径退出和不存在有效 Owner 退款处理中限制。
- 权限：退款处理限制来自当前 Owner 明确授权，有预先承诺的上限，不由商店内部状态任意延长；等待期间保留正常使用。转售后原订单普通路径保持关闭，其他合同、法定救济与拒付独立处理，后续争议不自动冻结或销毁下游 License。
- 版本：Core v0.2 保留原有转移规则。#1 提出的 mint 后最短持有期方案未获采用。

### OGOP-DEC-0017：首购、二级结算与可选退货分离

- 状态：Accepted principle（2026-09-09）；市场 profile 和兼容要求为待验证工程草案。
- 决定：一级市场处理普通首购退款资格；二级市场优先保障成交与结算正确性；成交后退货是可选市场服务，不是所有 License 的 Core 权利。尽量通过正确结算减少事后退款。
- 边界：该设计不增加支付运行信任根、发行方回收权或管理员冻结权限；新反向转让不恢复历史授权或原始首购退款权。
- 落地：白皮书解释设计，Commerce Adapter 承接详细资金与首购规则，Marketplace Profile 承接二级流程。原子参考、法币保障安排、状态名及兼容最低要求属于工程建议。

### OGOP-DEC-0018：持续拥有、内容与退出交付

- 状态：Accepted direction（2026-09-10）；具体产品映射待实现。
- 决定：拥有游戏包括持续游玩和再次转售；非服务器依赖游戏脱离发行方独立安装和激活为兼容硬性要求，换电脑与原商店退出不消灭许可。
- 分发：支持任何人保存、下载和转发游戏本体的方向；完整安装包再分发授权按具体产品确定，有偿分发交由市场。发行终结前须提供稳定完整版本，不宣称永久存储已经获得保证。
- 内容：基础 License 包含游戏未来更新；另付费 DLC、重制版等独立 License，不可独立交易的皮肤等附着于原 License。附着内容随转售的去向尚未决定。
- 服务器：停服后的自建服务器／离线版先做倡议，不设当前兼容硬门槛；缺少退出方案的产品须购前声明服务损失。

### OGOP-DEC-0019：运行、身份与恢复边界

- 状态：Accepted direction（2026-09-10）。
- 决定：每份 License 同时最多五份完成签名认证的运行许可，普通离线期限由开发者设定；不推定五台物理设备唯一或全球离线并发唯一。
- 生态：家庭使用开放，初期不原生支持家庭管理；作弊限制跟随玩家身份，初期不原生提供反作弊身份系统。防盗版由技术、产品、社区及相应制度共同承担。
- 账户：玩家账户以钱包为基础，后续可有中心化托管钱包；公开玩家身份仍须用户选择关联。协议不承诺密钥完全丢失后的找回。
- 处分：协议不建立盗窃、欺诈或司法争议的统一裁决系统，不因开放生态而新增管理员冻结／回收入口。

### OGOP-DEC-0020：三类转移与收费承诺

- 状态：Accepted direction（2026-09-10）；销售计费基数、门槛及上限关系由 0028 取代，需新版本实现，不改写 v0.2 的 OPEN_TRANSFER。
- 决定：普通钱包间转移只有销售、赠与、豁免赠与；不提供绕过规则的普通直接转移。正常恢复／迁移另作保留约束的映射，不视为销售。
- 销售：开发者可设零分成；比例按扣除市场费用后的买家实付计算，不超过 50%。销售费用与 License 转移共同执行，覆盖市场及链上 P2P；非原子支付通过资金保障与适配器履行，不宣称链与银行原子。
- 门槛：开发者确定最低收费，其上限为 330ml 听装可口可乐官方零售价的两倍；取付款货币或稳定币锚定货币所在地区，尽可能自动呈现，在首购时折算并固定。5%／1 元只是讨论例子，不是统一数值。
- 调整：允许通过合约降费或放弃收费；不扩张为给既有 License 加价或更改其他权利的权限。开发者收款地址不可用时，转让仍可继续。
- 历史未决项：本项最初未固定精确公式；2026-09-14 由 0028 确认销售公式及整数规则，赠与费独立上限和跨币种映射仍待定。上列旧销售基数及商品价格门槛仅保留作为决策历史。

### OGOP-DEC-0021：附条件二级赠与

- 状态：Accepted direction（2026-09-10）；明确新增的有限处分例外，非现有 Core 功能。
- 决定：受赠人接受时开始赠与期，由开发者上市前确定，最低三天、最高十四天。期间赠与人可以收回，受赠人可以游玩但不能转给第三钱包；赠与人不能提前放弃回收权。到期自动结束回收权并解除该项转移限制。
- 运行：赠与期不采用普通有效期倒计时，每次重新启动需要签名；期满恢复普通倒计时。签名主体、消息及持续会话尚待规范，不新增发行方运行签发根。
- 成本：已付赠与费及已消耗豁免在撤回后不返还。恢复、迁移等不得绕过赠与限制。
- 激励：正式销售提供结算保护，赠与不承诺对应链外买卖的付款保护；伪装赠与的买卖承担赠与期信任风险。该限时回收权不适用于已结算销售。

### OGOP-DEC-0022：首购赠礼与钱包豁免

- 状态：Accepted direction（2026-09-10）；首购拒收／退回细节仍待澄清。
- 首购赠礼：赠礼人与付款人相同，购买时指定受赠地址；三十天未接受，自动退款并注销，钱退付款账户。资金与 token 处置应由事先约定条件驱动的合约／适配器执行，不等于商家任意 Burn 权。主动退回赠礼人后等待自动退款的 token 路径与期限尚未确定。
- 二级待接受：未接受而取消的赠与留在原地址，不能擅自套用首购三十天期限。
- 豁免：以钱包为基础，周期性获取，可用于 P2P 赠与及恢复、迁移，销售不能豁免；Gas 另算，豁免归属需要支付 Gas 的一方。周期、数量、累计、过期、范围及新钱包领取条件保留配置空间。
- 托管：允许托管方为内部用户记账；账本与链上额度的对应、代付归属由配套 profile 定义，不能把内部记账描述成 Core 已逐笔验证。

### OGOP-DEC-0023：披露、自行声明与首个闭环

- 状态：Accepted direction（2026-09-10）。
- 披露：购前至少包括服务器依赖、首购退款条件、转售开放时间、分成与最低费用、赠与期限、离线验证限制及可选市场退货政策。
- 兼容：OGOP Compatible 可自行声明，须接受市场监督；公开要求与可复核证据支撑具体声明，不设 OGO 逐项上线审批。
- 早期范围：稳定币及 PayPal、Stripe 等第三方支付渠道，按实际支持分别验证；最低交易保护是付款与 License 正确交付，支付不成为长期运行信任根。
- 首个目标：完成第一款游戏的销售、转移、结算；测试币演练与实际销售分别报告。钱包、市场、支付适配、托管、分发和家庭／玩家服务交第三方及开源开发者实现。

### OGOP-DEC-0024：v0.2 独立评审的采纳范围

- 状态：Accepted editorial scope（2026-09-11）；运行细化仍为工程草案。
- 身份与权利：保留 OGOP by OGO 名称，加强发行方事先授权、不可变许可承诺与玩家持续使用／处分权限的衔接，不将 Ownership 改称版权所有权。
- 采纳：补充签名数据库、联盟登记与公共链的选择依据，以及转售对首购贡献、二级分成、后续消费和新增成本的净影响；情景和演算不冒充实证。
- 赠与：拒绝加入无条件赠与通道。反套利是动机，限期回收和转出限制是手段；豁免费用不豁免条件，也不声称隐藏买卖已被消除。
- 分层：沿用现有白皮书、Core 扩展、Commerce 与 Marketplace 结构。白皮书说明动机和边界，运行参考方案写入 Core 扩展；第三方实现、部署、安全审计和市场验证属于后续实施，不作为本轮白皮书任务。
- 赠与运行草案：Owner 授权设备，设备签署启动证明，客户端检查公开状态。消息编码、检查参数和兼容规则待定。

### OGOP-DEC-0025：白皮书 v0.3 与中性文档样式

- 状态：Accepted（2026-09-11）。
- 版本：白皮书 v0.3 记录三类转移、赠与、商业模型和独立评审修订。
- 显示：PDF 与 Word 的标题、目录和引用统一为黑色，保留链接功能；Word 清除会覆盖显式颜色的主题色，表头改为中性灰。原始品牌图像不改。
- 引用：使用同一编号引用样式；有实际发布日期的来源保留其日期，无发布日期的网页显示已有访问日期，不用“不详”占位，也不将访问日期冒充发表日期。

### OGOP-DEC-0026：命名、实现版本与独立链身份

- 状态：Accepted naming rules（2026-09-13）；交接定位及独立链判据由 0027 更新，OIP/ORC 流程仍待定。
- 身份：OGOP 是协议，OGO 是组织，OGOP by OGO 是 OGO 的实现与发行版；当前工作包含协议设计和验证型小型实现，不表示实现已经交付。
- 声明：OGOP by XXX 表示维护者声称符合某个明确 OGOP 版本，不自动代表 OGO 官方背书、测试或认证。
- 版本：OGOP by OGO 后面的版本号属于实现与发行版，协议版本另行声明；暂不因命名新增 Core 版本线，不修改现有编号或白皮书版本含义。
- 独立链：商业公司单干另开独立链必须为链使用独立名称，不能直接以 OGOP by XXX 作为链名；可另行声明所用实现与兼容版本。独立开链的精确判据待定义。
- 边界：迁移、导入导出、格式和一致性测试仅增列备忘，不新增 Core 要求、不撤销既有兼容要求。OIP/ORC 分类、编号、晋升和治理未定。正式规则见 [Naming](specification/naming.md)。

### OGOP-DEC-0027：命名规则作为正式协议规范生效

- 状态：Effective（2026-09-14）；取代 0026 的交接文档定位及独立链判据待定表述。
- 规范：[Naming](specification/naming.md) 1.0 是协议规范性组成部分，规定协议／实现身份、分别声明版本、兼容声明的范围与证据、偏差处置、独立链及不兼容协议分叉的命名义务。
- 独立链：作为独立网络提供，自行确立被接受的状态历史及网络治理或共识安排，包括新账本或独立维持历史的分叉；同一网络的节点或客户端部署本身不属于独立开链。
- 生效边界：规则正式生效与生产验证分别表述；不修改既有 Core 状态语义、License 权利或 107 个案例。OIP/ORC 的编号、分类和批准流程未由本规范设立。
- 同步：白皮书正文、README、贡献说明与品牌规则按本规范统一，白皮书仍为 v0.3，命名规范 1.0 不冒充协议或实现版本升级。

### OGOP-DEC-0028：成交价内分成与首购基数

- 状态：Accepted design（2026-09-14）；取代 0020 的市场费净基数及商品价格门槛，落地规则见 Commerce 0.1-draft.3 第 5 节。
- 价款：S 包含开发者分成；市场费、Gas 和税分别列示，不改变 S。直接 P2P 没有必收市场费。开发者从 S 内取得 D，卖方取得扣除 D 及自己确认的服务费后的余款。
- 基数：B 为该 License 首次购买的实际许可价款；折扣、付费赠礼、免费发行及捆绑按 Commerce 定义记录。转售、赠与、恢复和迁移继承 B；缺失不等于零，不向旧许可追溯追加费用。
- 公式：D=min(c×S,max(r×S,f×B))，0≤r≤c≤50%，f 非负并需 profile 上限。金额用最小单位整数、比例用基点，各乘除向下取整；S=0 不进入销售入口。
- 范围：MVP 仅同一结算资产，f=2% 为实验配置，通用 f 上限、跨币种及复杂捆绑实现另议；50% 不是默认费率。删除可口可乐价格的规范作用，赠与费独立上限仍待定。
- 证据：公式约束申报价款，不能消除低报和隐藏对价。此次批准的是设计及文书，未实现合约或新增可执行测试。

### OGOP-DEC-0029：以原子交易 MVP 验证下一阶段

- 状态：Accepted scope（2026-09-14；演示时长条件于 2026-09-27 修订）；收束 0023 的首个实施目标，详细范围见 [MVP 说明](implementation/mvp.md)。
- 闭环：单链、单一测试资产、两个钱包与可操作游戏；真实签名、License 状态、游戏验证及原子首购／二级交割。付款、卖方收款、开发者分成与 License 转移同事务完成或回滚。
- 运行：展示新 Owner 验证及旧离线凭证到期／更新状态失效；重启不重置期限，转移不等于瞬间终止全部旧副本。
- 验收：实际展示成功成交、失败回滚和旧凭证边界；停商店服务后保留链访问并验证独立激活。演示视频可剪辑，时长不作为功能验收条件，完整执行与失败证据须可复核。外部体验至少收集一轮结构化批评，作为继续扩展的依据。
- 顺序：先本地开发链，再公开测试网及外部体验；真实支付渠道后续分别验证。MVP 未支持的赠与、退款、迁移等功能须明确列出且无旁路，不借省略实现声称完整兼容。
- 声明：遵守 Naming 1.0，实现、协议和白皮书版本分别声明。测试币结果、生产交易、跨实现互操作与市场验证分别报告。

## English

See the [documentation map](DOCUMENTATION_MAP.md#english) for scope. DEC-0027 has been carried into [Naming v0.1](specification/naming.md#english), DEC-0028 into [Commerce §5](specification/commerce.md#53-primary-purchase-basis-calculation-and-allocation), and DEC-0029 into the [MVP scope](implementation/mvp.md).

### OGOP-DEC-0001: Formal name

- Status: Accepted
- Decision: use **OGOP — Open Game Ownership Protocol, by OGO — Open Gaming Oasis**.
- Result: OGO is the organization/community/governance body; OGOP is the standard.
- Old working names are retained only in historical records and the original external review.

### OGOP-DEC-0002: Protocol, not Profile

- Status: Accepted
- Decision: OGOP is a complete game protocol, not the Game Profile of a general digital-license protocol.
- Rationale: the current core semantics arise directly from game installation, offline execution, saves, DLC, family sharing, multiplayer services, resale, and issuer exit. Abstracting a Core for all digital assets now would cause a scope explosion.

### OGOP-DEC-0003: Boundaries of Ownership

- Status: Accepted
- Decision: Ownership means protocol-recognized final authority over a uniquely identified, transferable game License, including authority to transfer, authorize users or devices, and obtain new credentials.
- Exclusions: it does not mean copyright in the game, does not promise that old files are deleted, and does not promise that old offline credentials become invalid instantly.

### OGOP-DEC-0004: Protocol layering

- Status: Accepted with revision required
- Decision: preserve the conceptual separation among the ownership core, player rights, commerce adaptation, and the open ecosystem.
- Revision required: at the specification level, express the open ecosystem more accurately as a governance/implementation plane and clarify the responsibility boundary for transfer between the core and commerce flows.

### OGOP-DEC-0005: Local derivation and issuer exit

- Status: Accepted
- Decision: the Owner signs a DeviceGrant binding the License, ownership epoch, device key, scope, and term; the device derives a local capability from that grant and chain state. Issuer online services may enhance the system but cannot be the sole issuance root.
- Exit: stop sales and new issuance; existing Licenses continue to support activation, refresh, transfer, and inheritance.

### OGOP-DEC-0006: Offline policy

- Status: Accepted
- Decision: the period may be configured by the product; active devices refresh silently on a rolling basis; authorization for inactive devices may expire, but the License NFT is not revoked.
- Limitation: a malicious local host can modify the program, clock, and snapshots, so forced expiry is not an unconditional cryptographic guarantee.

### OGOP-DEC-0007: Devices, family, and transfer

- Status: Accepted
- Decision: allow multiple devices; support family sharing in the future; transfers are open by default.
- To be designed: the formal state machine for device count, concurrency, batch pre-activation, family roles, and ownership epoch.
- Subsequent refinement: see 0019 for the five runtime authorizations and non-native family scope of 2026-09-10; see 0020/0021 for the three ordinary transfer types and conditional gifts. The latter supersedes the understanding of “unconditional direct transfer” for new versions; legacy Core is not changed retroactively.

### OGOP-DEC-0008: Chain neutrality

- Status: Accepted
- Decision: Ethereum/EVM is a reference configuration, not a brand or permanent dependency; Solana, other L2/L3 systems, or future systems may provide profiles.

### OGOP-DEC-0009: Biometrics and recovery

- Status: Accepted
- Decision: biometrics only unlock random cryptographic keys locally and do not directly become private keys; biometric templates MUST NOT be uploaded or put on-chain. Users may choose between unrecoverable self-custody and guardian/passkey/multisignature recovery.

### OGOP-DEC-0010: DRM and saves

- Status: Accepted
- Decision: the security objective is to delay low-cost cracking and increase continuing maintenance cost. Verified Save and server-side entitlements may increase the value of legitimate copies, but the project MUST NOT claim that local saves or programs are uncrackable.

### OGOP-DEC-0011: Payments, tax, and adoption

- Status: Accepted
- Decision: payments, tax, refunds, Merchant of Record (MoR), CDN, and marketplaces are adapters; pilot first with independent developers and small stores instead of first building a Steam replacement.

### OGOP-DEC-0012: Brand visuals

- Status: Accepted direction, not a complete brand system
- Decision: OGO retains the vivid community visual of an RGB pixel wordmark on black; the OGOP specification uses a restrained monochrome visual from the same family.
- Original attachment: `brand/OGO1.0.png`; the original editable master is not distributed with the repository.
- Addendum: OGOP adopts [Key Exchange, Hard Drop, and Particle Orbit](brand/README.md#english) as its three motion identities. All three use the color OGOP lettering for digital presentation. Specifications retain their monochrome treatment and the whitepaper keeps its static color cover.

### OGOP-DEC-0013: Open source and trademarks

- Status: Accepted (lightweight policy, 2026-09-06)
- Decision: code and reusable implementation materials use Apache-2.0; original specification, whitepaper, and research text use CC BY 4.0; names and logos are addressed separately by `TRADEMARKS.md`. [Repository licensing](README.en.md#repository-licensing), the two root license texts and `CONTRIBUTING.md` are the current repository notices.
- Boundary: CC BY does not cover patents needed to implement the specification; the project currently does not adopt a CLA, DCO service, or Community Specification process. At the point of formal-standard adoption or external core-specification contributions, the patent commitments of the actual rights holders will be specified. Third-party reviews, brand images, dependencies, and cited material are not relicensed by this decision.

### OGOP-DEC-0014: External-review status

- Status: Accepted as unresolved evidence
- Decision: the external-review conclusion for whitepaper v0.1 is Reject and Resubmit. The next version MUST first address capability authority, malicious-host boundaries, the device model, and prior art; v0.1 MUST NOT be described as a mature standard.

### OGOP-DEC-0015: Boundaries of GitHub Issue input

- Status: Recorded, unresolved (2026-09-07)
- Decision: record GitHub Issue #1 (initial transfer lock) and #2 (community-first adoption) as candidate inputs for the next phase; neither is an approved change to Core, the whitepaper, or the brand.

### OGOP-DEC-0016: Original-purchase refunds and resale eligibility

- Status: Accepted direction (2026-09-09); concrete interfaces and tests remain to be implemented.
- Decision: retain a formally disclosed release-time baseline for the game/version and an independent ordinary original-purchase-refund lifecycle for each order. An ordinary transfer requires at the same time that the product be open, that the ordinary path for that order has exited, and that no valid Owner refund-processing restriction exists.
- Authority: a refund-processing restriction comes from explicit authorization by the current Owner and has a cap committed in advance; it is not extended at will by internal store state. Normal use remains available during the wait. After resale, the ordinary path for the original order remains closed; other contractual remedies, statutory remedies, and chargebacks are handled independently, and a subsequent dispute does not automatically freeze or destroy a downstream License.
- Version: Core v0.2 retains its transfer rules. The minimum holding period after mint proposed in #1 was not adopted.

### OGOP-DEC-0017: Separation of original purchase, secondary settlement, and optional returns

- Status: Accepted principle (2026-09-09); the marketplace profile and compatibility requirements are engineering drafts awaiting validation.
- Decision: the primary market handles ordinary original-purchase refund eligibility; the secondary market gives priority to correctness of transaction fulfillment and settlement; a return after completion is an optional marketplace service, not a Core right of every License. Reduce the need for after-the-fact refunds through correct settlement where possible.
- Boundary: the design adds no runtime payment trust root, issuer recall right, or administrator freeze authority; a new reverse transfer does not restore historical authorizations or the original transaction's original-purchase refund right.
- Placement: the whitepaper explains the design; the Commerce Adapter carries detailed funds and original-purchase rules; the Marketplace Profile carries the secondary flow. The atomic reference, fiat-protection arrangement, state names, and compatibility minimums are engineering recommendations.

### OGOP-DEC-0018: Continuing ownership, content, and exit delivery

- Status: Accepted direction (2026-09-10); concrete product mappings remain to be implemented.
- Decision: owning a game includes continuing play and subsequent resale. For games that do not depend on servers, installation and activation independent of the issuer is a hard compatibility requirement; changing computers and exit of the original store do not extinguish the License.
- Distribution: support the direction that anyone may preserve, download, and forward the game itself; authorization to redistribute complete installation packages is determined per product, and paid distribution is handled by the marketplace. Before distribution ends, a stable, complete version MUST be provided; the project does not claim that permanent storage has already been guaranteed.
- Content: the base License includes future updates to the game; separately paid DLC, remasters, and similar items are independent Licenses, while skins and similar items that cannot be traded independently are attached to the original License. The destination of attached content on resale is not yet decided.
- Servers: self-hosted servers/offline editions after shutdown are initially an advocacy position, not a current hard compatibility gate; products lacking an exit plan MUST disclose the loss of service before purchase.

### OGOP-DEC-0019: Runtime, identity, and recovery boundaries

- Status: Accepted direction (2026-09-10).
- Decision: each License may have at most five runtime authorizations that have completed signature authentication at the same time; the developer sets the ordinary offline term. This does not presume exactly five unique physical devices or globally unique offline concurrency.
- Ecosystem: family use is open, while native family management is not supported initially; cheating restrictions follow player identity, while a native anti-cheat identity system is not provided initially. Anti-piracy is borne jointly by technology, product, community, and corresponding institutions.
- Accounts: player accounts are wallet-based and may later include centralized custodial wallets; association with a public player identity still requires user choice. The protocol does not promise recovery after complete loss of keys.
- Disposition: the protocol does not establish a unified adjudication system for theft, fraud, or judicial disputes, and an open ecosystem does not add an administrator freeze/recall entry point.

### OGOP-DEC-0020: Three transfer types and fee commitments

- Status: Accepted direction (2026-09-10); the sales fee base, threshold, and cap relationship were superseded by 0028. A new version is required for implementation, and v0.2 `OPEN_TRANSFER` is not rewritten.
- Decision: ordinary wallet-to-wallet transfers consist only of sales, gifts, and exempt gifts; there is no ordinary direct transfer that bypasses the rules. Normal recovery/migration is a separate mapping that preserves constraints and is not treated as a sale.
- Sales: developers may set a zero share; the percentage is calculated on the buyer's payment after marketplace fees and does not exceed 50%. Sales fees and License transfer execute together and apply to marketplaces and on-chain P2P; non-atomic payment performs through funding protection and adapters and does not claim atomicity between chain and bank.
- Threshold: the developer determines a minimum fee, capped at twice the official retail price of a 330 ml can of Coca-Cola; use the region of the payment currency or the stablecoin's pegged currency, present it automatically where possible, and convert and fix it at the original purchase. 5%/one yuan were only discussion examples, not uniform values.
- Adjustment: contracts may reduce or waive the fee; this does not expand into authority to increase the price of an existing License or alter other rights. Transfer may continue when the developer payment address is unavailable.
- Historical unresolved item: this decision initially did not fix a precise formula. On 2026-09-14, 0028 confirmed the sales formula and integer rules; an independent cap on gift fees and cross-currency mapping remain undecided. The old sales base and commodity-price threshold above are retained only as decision history.

### OGOP-DEC-0021: Conditional secondary gifts

- Status: Accepted direction (2026-09-10); this is an explicitly new, limited disposition exception, not an existing Core function.
- Decision: a gift period begins when the recipient accepts; the developer sets it before release, with a minimum of three days and a maximum of fourteen days. During the period, the donor may recall the License, and the recipient may play but cannot transfer it to a third wallet; the donor cannot waive recall authority early. On expiry, recall authority ends automatically and this transfer restriction is removed.
- Runtime: the gift period does not use the ordinary validity countdown; each restart requires a signature, and the ordinary countdown resumes after expiry. The signer, message, and continuing-session behavior remain to be specified, and no issuer runtime issuance root is added.
- Cost: a paid gift fee and a consumed exemption are not returned after recall. Recovery, migration, and similar operations MUST NOT bypass the gift restrictions.
- Incentive: a formal sale provides settlement protection; a gift does not promise payment protection for a corresponding off-chain sale. A sale disguised as a gift bears the trust risk of the gift period. This time-limited recall authority does not apply to settled sales.

### OGOP-DEC-0022: Original-purchase gifts and wallet exemptions

- Status: Accepted direction (2026-09-10); details of rejection/return of an original-purchase gift still need clarification.
- Original-purchase gift: the donor and payer are the same, and the recipient address is designated at purchase. If not accepted within thirty days, the transaction is automatically refunded and cancelled, with the funds returned to the payer's account. Disposition of funds and tokens SHOULD be executed by a contract/adapter driven by conditions agreed in advance; it is not an arbitrary merchant Burn right. The token path and deadline for actively returning a gift to the donor and then waiting for an automatic refund are not yet determined.
- Pending secondary gift: a gift cancelled before acceptance remains at the original address; the thirty-day original-purchase period cannot be applied to it without authorization.
- Exemption: wallet-based, obtained periodically, and usable for P2P gifts and recovery/migration; sales cannot be exempted. Gas is separate, and the exemption belongs to the party required to pay Gas. The period, quantity, accumulation, expiry, scope, and eligibility conditions for a new wallet remain configurable.
- Custody: a custodian may maintain internal accounts for users; the relationship between that ledger and on-chain allowances, and attribution of sponsored payments, are defined by a supporting profile. Internal accounting cannot be described as if Core had verified every transaction.

### OGOP-DEC-0023: Disclosure, self-declaration, and the first closed loop

- Status: Accepted direction (2026-09-10).
- Disclosure: before purchase, disclose at minimum server dependency, original-purchase refund conditions, resale opening time, share and minimum fees, gift period, offline-verification limitations, and any optional marketplace return policy.
- Compatibility: `OGOP Compatible` may be self-declared subject to market oversight; public requirements and reviewable evidence support the specific claim, with no item-by-item OGO approval before launch.
- Early scope: stablecoins and third-party payment channels such as PayPal and Stripe are verified separately according to actual support; the minimum transaction protection is correct delivery of payment and License, and payment does not become a long-term runtime trust root.
- First objective: complete sale, transfer, and settlement for the first game; test-token exercises and actual sales are reported separately. Wallets, marketplaces, payment adapters, custody, distribution, and family/player services are implemented by third parties and open-source developers.

### OGOP-DEC-0024: Scope adopted from the independent v0.2 review

- Status: Accepted editorial scope (2026-09-11); runtime refinements remain engineering drafts.
- Identity and rights: retain the OGOP by OGO name; strengthen the connection among advance issuer authorization, immutable License commitments, and the player's continuing rights to use/dispose, without renaming Ownership as copyright ownership.
- Adopted: add the rationale for choosing among a signed database, consortium registry, and public chain, as well as the net effect of resale on original-purchase contribution, secondary share, follow-on consumption, and incremental cost; scenarios and calculations are not presented as empirical evidence.
- Gifts: reject adding an unconditional gift channel. Anti-arbitrage is the motivation, while time-limited recall and transfer-out restrictions are the means; fee exemptions do not exempt the conditions, and the text does not claim that hidden sales have been eliminated.
- Layering: retain the existing whitepaper, Core extension, Commerce, and Marketplace structure. The whitepaper explains motivations and boundaries; the runtime reference design goes into the Core extension. Third-party implementation, deployment, security audit, and market validation belong to subsequent implementation and are not part of this whitepaper task.
- Gift runtime draft: the Owner authorizes a device, the device signs a launch proof, and the client checks public state. Message encoding, check parameters and compatibility rules remain open.

### OGOP-DEC-0025: Whitepaper v0.3 and neutral document styling

- Status: Accepted (2026-09-11).
- Version: Whitepaper v0.3 documented the three transfer types, gifts, the commercial model and revisions following independent review.
- Display: PDF and Word titles, tables of contents, and citations are uniformly black while retaining link function; Word theme colors that would override explicit colors are cleared, and table headers use neutral gray. The original brand images are unchanged.
- Citations: use one numbered citation style; sources with an actual publication date retain that date, web pages without one display the existing access date, no “unknown” placeholder is used, and access dates are not presented as publication dates.

### OGOP-DEC-0026: Naming, implementation versions, and independent-chain identity

- Status: Accepted naming rules (2026-09-13); 0027 updates the handoff positioning and the criterion for an independent chain, while the OIP/ORC process remains undecided.
- Identity: OGOP is the protocol, OGO is the organization, and OGOP by OGO is OGO's implementation and distribution; current work includes protocol design and a small validation implementation and does not mean the implementation has been delivered.
- Claim: OGOP by XXX means that a maintainer claims conformance to an explicit OGOP version; it does not automatically mean official OGO endorsement, testing, or certification.
- Version: a version number following OGOP by OGO belongs to the implementation and distribution, while the protocol version is declared separately; this naming decision does not currently add a Core version line and does not change existing numbering or the meaning of whitepaper versions.
- Independent chain: a commercial company operating its own separate independent chain MUST give the chain an independent name and cannot use OGOP by XXX directly as the chain name; it may separately declare the implementation and compatibility version it uses. The precise criterion for an independent chain remained to be defined at this point.
- Boundary: migration, import/export, formats, and consistency testing are added only as memorandum items; no new Core requirements are added and existing compatibility requirements are not revoked. OIP/ORC classification, numbering, advancement, and governance remain undecided. See [Naming](specification/naming.md#english) for the formal rules.

### OGOP-DEC-0027: Naming rules take effect as a formal protocol specification

- Status: Effective (2026-09-14); supersedes 0026's characterization as a handoff document and its statement that the independent-chain criterion was undecided.
- Specification: [Naming](specification/naming.md#english) 1.0 is a normative component of the protocol. It governs protocol/implementation identity, separate version declarations, scope and evidence for compatibility claims, handling of deviations, and the naming obligations for independent chains and incompatible protocol forks.
- Independent chain: offered as an independent network and establishing its own accepted state history and network governance or consensus arrangement, including a new ledger or a fork with independently maintained history; deployment of nodes or clients on the same network is not in itself an independent chain.
- Effective boundary: the formal effect of the rules and production validation are stated separately; existing Core state semantics, License rights, and the 107 cases are not changed. This specification does not establish OIP/ORC numbering, classification, or approval processes.
- Synchronization: the whitepaper body, README, contribution guidance, and brand rules are aligned with this specification. The whitepaper remains v0.3; Naming Specification 1.0 does not masquerade as a protocol or implementation version increase.

### OGOP-DEC-0028: Developer share within the transaction price and original-purchase basis

- Status: Accepted design (2026-09-14); supersedes 0020's marketplace-fee-net base and commodity-price threshold. See Commerce 0.1-draft.3 §5 for the implemented-in-text rules.
- Price: S includes the developer share; marketplace fees, Gas, and taxes are itemized separately and do not change S. Direct P2P has no mandatory marketplace fee. The developer receives D from within S, and the seller receives the remainder after D and the service fee the seller confirmed.
- Basis: B is the actual License price in the first purchase of that License; discounts, paid gifts, free distributions, and bundles are recorded as Commerce defines. Resale, gift, recovery, and migration inherit B; missing does not equal zero, and no additional fee is imposed retroactively on legacy Licenses.
- Formula: D=min(c×S,max(r×S,f×B)), 0≤r≤c≤50%, while f is nonnegative and requires a profile cap. Amounts use integers in the smallest unit and rates use basis points, with every multiplication/division rounded down; S=0 does not enter the sale path.
- Scope: the MVP uses only one settlement asset. f=2% is an experimental configuration; a general f cap, cross-currency handling, and complex-bundle implementation remain for later discussion. 50% is not a default rate. The normative role of the Coca-Cola price is removed, while a separate cap for gift fees remains undecided.
- Evidence: the formula constrains the declared price; it cannot eliminate underreporting or hidden consideration. What was approved here is the design and documentation; no contract was implemented and no executable test was added.

### OGOP-DEC-0029: Validate the next phase with an atomic-transaction MVP

- Status: Accepted scope (2026-09-14; demonstration-duration condition amended 2026-09-27); narrows the first implementation objective in 0023. See the [MVP description](implementation/mvp.md) for detailed scope.
- Closed loop: one chain, one test asset, two wallets, and a playable game; real signatures, License state, game verification, and atomic original-purchase/secondary delivery. Buyer payment, seller receipt, developer share, and License transfer complete or roll back in the same transaction.
- Runtime: demonstrate new-Owner verification and expiry/invalidation-on-update of old offline credentials; restarting does not reset the deadline, and transfer does not mean every old copy stops instantly.
- Acceptance: demonstrate an actual successful transaction, failed rollback, and the old-credential boundary; after stopping the store service, retain chain access and verify independent activation. A demonstration video may be edited; its length is not a functional acceptance condition, and the complete execution and failure evidence must remain reviewable. Collect at least one round of structured criticism from an external experience as the basis for further expansion.
- Sequence: first a local development chain, then a public testnet and external experience; real payment channels are verified separately afterward. Gift, refund, migration, and other features not supported by the MVP MUST be listed clearly and have no bypass; omitted implementation is not used to claim full compatibility.
- Claim: comply with Naming 1.0 and declare implementation, protocol, and whitepaper versions separately. Report test-token results, production transactions, cross-implementation interoperability, and market validation separately.
