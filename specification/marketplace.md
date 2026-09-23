# OGOP Marketplace Profile v0.1

[中文](#中文) | [English](#english)

## 中文

中文部分是当前维护基准；后附英文翻译。翻译不改变本文版本、状态或协议决定。

文档 ID：`OGOP-PROFILE-MARKETPLACE-0001`。版本：`0.1-draft.4`。日期：2026-09-15。

状态：二级市场设计草案；结算最低保护、三类转移和赠与方向已确认，精确接口仍待实现，尚无生产合约或支付集成结果。本文件复用 [Commerce Adapter Specification](commerce.md) 的订单、对账、收费与首购历史规则。

本版为编辑修订：保留前版条款，增加分节、解释性核验表和未决索引。未增加字段、权限、收费参数或兼容等级。[文档地图](../DOCUMENTATION_MAP.md)说明文书关系；名称与兼容性声明见 [Naming 1.0](naming.md)。

### 1. 目标与兼容范围

Secondary Settlement Protection 保障约定资金与 License 交付正确对应。Secondary Return Policy 处理完成交易以后的自愿退货。Core 继续定义处分权限与 Transfer；市场以交易服务承担结算责任，支付服务在最终交付后退出许可运行的依赖路径。

经营二级交易并声明 `OGOP Compatible` 的市场须至少满足结算保护，公开所用 Core、ChainProfile、Marketplace Profile 版本、支持的支付资产／渠道及可复核证据。允许自行声明并接受市场监督，不以 OGO 上线审批为前提；声明限于实际验证的部署和流程，单一已支持渠道也可作限定声明。游戏和钱包按自己的角色声明兼容，无需成为支付处理商。声明格式、公开测试和不符合项复核工具由规范及开源实现逐步完善。

Core 不接入支付处理服务或一般售后冻结接口。参考部署需要可组合执行、结果可验证的转移路径；收费组合在外层执行，有限赠与回收的权限和运行关系仍在[后续 Core 提案](../proposals/core-next.md)中讨论。仅支持 Core v0.2 的实现不能据此声称已执行首购条件、强制分成或赠与期限制。

### 2. 最低结算保证

1. 成交前，双方确认同一条款版本、License、目标地址、价款、支付资产、费用和期限。预检接收地址的接收能力及 DeviceGrant 授权／恢复能力；执行时重新核验当前 Owner、转让资格和实际接收结果。
2. 卖方授权限定于本次交易、目标、条款和执行期限，买方支付授权限定于约定资产与金额。可撤销或到期的订单与授权不被旧请求重新启用。预检不代替执行时的竞态检查。
3. 原子模式整体交割或整体回滚。非原子模式在放行最终转移前确认资金并落实卖方收款保障，在未交付时提供买方资金返回及有限处理期限。
4. 每一笔资金移动和最终转移有可复核依据。未知结果保持可见，市场标签不能替代实际事实。后台重试、故障和停止服务后的退出／补偿路径须可测试。
5. 最终结算后，原卖家没有该笔交易的普通退款、撤销或回收权。支付争议按资金与合同轨道处理；市场和发行方没有据此冻结、销毁或强制追回买家及下游 License 的权限。

保证是基于明确假设的交割安全与失败处理责任。非原子模式还依赖资金保障方履约和系统可用性，须披露信用、托管、停机和破产风险；单纯承诺“客服会处理”不满足本草案。无保护的“先向陌生卖家付款，再等其手动转 NFT”可以是私人安排，但不属于兼容市场结算流程。

### 3. 最小状态模型

#### 3.1 挂牌与交易记录

挂牌只表示要约可被匹配，可取消、过期或随 Owner 变化失效；不占用 License，也不赋予买方交付完成地位。为避免把挂牌状态加入许可内核，`LISTED` 留在市场订单簿。匹配生成唯一交易记录：

```text
MATCHED → SETTLING → SETTLED
    └───────┴────→ FAILED
```

| 交易状态 | 判定与退出条件 |
|---|---|
| MATCHED | 双方条款已确定，尚未执行资金或许可交割；无已履行腿时取消／过期可直接 FAILED |
| SETTLING | 有效授权下执行两腿，或核对不确定结果、处理失败补偿；明确显示等待原因、退款进度和截止时间 |
| SETTLED | 已有指向约定买家的最终交付证据，约定卖方价款及费用已按披露路径完成交割；无普通结算缺口 |
| FAILED | 本次交易未完成交付，已确认无法再迟到执行；资金未最终扣取或已完成约定返回，临时授权／占用已释放 |

`SETTLED` 是整笔交易的状态，与 PSP 的付款状态同名但不同义。订单必须在执行时绑定唯一成交，避免重复消费。市场可以有内部子状态，但对外应能映射到上述条件。

#### 3.2 未决、超期与补偿

转移失败但退款尚在处理时仍为 SETTLING，显示“交付失败，退款处理中”。超过期限显示违约／超期和补偿责任，不通过设置 FAILED 掩盖未返款。支付 UNKNOWN 或未最终确认的链交易同样留在 SETTLING，复用原支付指令查询和对账。

执行期限届满只阻止未来合法执行，不能证明此前没有交易被链执行。关闭失败交易前须核验最终历史及授权失效。链不可用导致无法排除迟到转移时，保留未决记录；若买家退款期限先到，由预先承诺的保障资金履行，潜在重复履行风险归保障方，后续对账不自动夺回 License。

若 License 已最终交付而卖方收款失败，市场继续 SETTLING 并由保障方补足约定价款；不按“未交付”给买家普通失败退款，也不擅自撤回 License。法币卖方仅看到“待放款”或可被市场任意取消的账面余额时，不能视为已完成交割。

#### 3.3 完成历史与后续请求

SETTLED 关闭本次 ordinary secondary settlement refund（普通结算失败退款）通道。后续自愿退货创建新交易；拒付及其他依法成立的请求另记争议，不重写已完成历史。即使后来发现错误成功标签，也须保留证据、更正记录并补足缺口；虚假标签不消灭原履行义务。

#### 3.4 结果核对表（解释性）

本表按 §3.1–3.3 的原条件阅读，不新增状态，也不以市场标签替代最终证据。

| 已观察事实 | 对应记录 | 继续处理的责任 |
|---|---|---|
| 任一腿结果未知或链交易未最终确认 | SETTLING | 核验原指令／历史，展示未决原因及承诺期限 |
| 未交付，仍可能迟到执行 | SETTLING | 排除迟到执行；退款期限先到时由已承诺保障履行，保留重复履行风险 |
| 已排除交付，买家资金尚未返回 | SETTLING | 完成约定返款；超期不能直接写成 FAILED |
| 未交付且不可能迟到执行，资金未扣或已返回，临时授权／占用释放 | FAILED | 保存失败与资金依据，不冒充成功成交 |
| 已交付，卖方约定款项未交割 | SETTLING | 保障方补足卖方款项，不撤回买家许可或误走未交付退款 |
| 已最终交付、卖方价款及费用均按约交割 | SETTLED | 开发者足额受保护待领取可计分配完成；外部提现另记（§4.2） |

挂牌与匹配的取消条件仍按 §3.1；表中的“未交付”不能从单次查询无记录推定。

### 4. 同链原子结算参考流程

#### 4.1 范围与交割步骤

参考范围限定一条链、明确的 License 合约映射、支持的支付 token 和结算合约代码版本。稳定币可以作为支付资产；具体资产的可用性、暂停／冻结和兑换风险仍需披露。

1. 卖方签署限目标、价格、条款及期限的交易授权；买方确认接收地址和支付。撮合可以在链外完成。
2. 同一链事务中检查卖方当前控制和转让资格，消费唯一订单，按 Commerce 第 5 节完成买方付款、卖方收款、市场费及开发者分成，并调用对应版本的销售转移；验证成交后的目标 Owner 及资金结果。S 已含开发者分成，服务费、Gas 和税不改变 S；市场和链上 P2P 使用相同的产品收费承诺，直接 P2P 无必收市场费。订单固定资产、费用版本和双方支付／净收入边界，不能成交后换算或扣减分成基数。
3. 任一腿失败，顶层结算整体回滚，资金本金和 License 留在交易前状态。事务前另作的授权、保证金或托管余额有独立撤回路径；链执行费可能仍发生，按预先披露规则承担。
4. 达到所选 ChainProfile 的最终性条件后显示 SETTLED；提交和被打包阶段显示 SETTLING。

#### 4.2 分成完成与开发者提现

开发者分成采用待领取模式时，按 Commerce 第 5.1 节核验同事务足额入库及确定受益权，满足后计为分配完成，不要求开发者在线提取。SETTLED 可以同时显示“开发者分成已分配／待领取”，但不能显示尚未发生的外部到账；只有欠款或可被市场撤销的余额不能使交易结算。卖方实际净额仍须交付，开发者领取失败不撤销已成交 License。MVP 明确包含此模式及领取失败演练。

#### 4.3 原子性判据与边界

在受支持资产与合约假设下，目标关系为：

```text
本笔价款最终交割成功 ⇔ 本笔 License 最终转移成功
```

这要求合约主动检查结果。Solidity 的低层调用和捕获异常可能把失败留在子调用中；ERC-20 也允许返回 false。结算入口须验证返回值及实际金额，将支付失败、接收失败和重入导致的状态不一致传播为整笔失败。参考实现先限定可验证的标准支付资产，收费转账、变基等语义另行支持和测试。[Solidity 异常规则](https://docs.soliditylang.org/en/latest/control-structures.html#error-handling-assert-require-revert-and-exceptions)，[ERC-20](https://eips.ethereum.org/EIPS/eip-20)。

原子性覆盖该链事务内的交割，不覆盖银行兑付、游戏内容供给、法律争议或恶意本地旧副本。实际资产暂停或合约故障可令交易失败，但不赋予支付资产发行人 OGOP License 的管理权。

### 5. 法币与非原子结算的最低条件

#### 5.1 资金侧保障与执行顺序

此模式以有期限的执行与具名资金保障代替跨系统原子性。仅有 capture 或等待一个固定天数不足以消除拒付；Stripe 的支付生命周期区分处理中与成功，其分离收款／转账文档也要求分别处理退款和转账回退。[支付生命周期](https://docs.stripe.com/payments/paymentintents/lifecycle)，[分离收款与转账](https://docs.stripe.com/connect/separate-charges-and-transfers)。这些是渠道行为例证，不是对某服务可用于游戏转售或法律 escrow 的批准。

本草案优先采用资金侧托管／保障、延迟最终 License 转移的流程：

1. MATCHED 固定双方、规则、收款及接收地址。卖方提交有限执行授权，License 暂留卖方。资金进入已披露的支付／托管路径，明确谁保管、谁承担失败、谁有权返还。
2. SETTLING 中，适配器取得经验证的资金确认。PSP 状态不确定时继续核验，不放行最终 License 转移。已知付款仍可能日后拒付的风险，由预先签约且有资金支持的市场／PSP／保障方承担并披露。
3. 确认资金可用于履行且保障足以覆盖转移后卖方收款失败，再在授权有效期内执行到约定买方的 Transfer；若卖方已转走、取消授权、期限已过或接收失败，转入买方返款。
4. 确认最终交付后完成约定卖方款项交割，双方取得回执，进入 SETTLED。支付确认不直接触发 License 运行权限；此后市场退出仍可沿 Core 激活和转让。

#### 5.2 保障证据与退出

兼容声明须提供实际安排和测试证据：

| 条件 | 最低证据 |
|---|---|
| 资金保障 | 保管／保障主体、可动用储备或受约束资金、每笔及总敞口限制、偿付与退出路径；额度不足停止接新单 |
| 有限等待 | 执行截止、退款与卖方放款期限、超期补偿责任、买卖双方可查询进度 |
| 授权范围 | 只可按本单目标和条件执行的合约权限；不是市场 EOA 可任意转走资产的无限 operator 授权 |
| 真实确认 | 验证支付事件、主动查询、去重、对账；最终链交付证据和接收能力预检 |
| 故障补偿 | 已收钱未交付返款、已交付未付卖家补足、停机退出、迟到和重复结果的实际演练 |
| 成交后责任 | 拒付／逆转风险承担方和损失处理规则，保持下游 License 权限与激活独立 |

上述选择允许卖方在执行前转走 License；市场接受由此产生的成交失败并保障买家返款，不靠新增全局冻结来保证库存。如果另选 License 托管，托管合约会暂时成为 Core Owner，这是真实的控制转移，需单独披露并验证限目标执行、超时退还、升级权限及设备授权边界。本版不把资产托管作为必需，也不把未经验证的托管实现称为兼容。

### 6. Secondary Return Policy

#### 6.1 自愿政策与购前承诺

默认没有成交后因后悔或使用时长产生的普遍退货权。市场可自愿提供 `secondary_return_policy`，但它是交易条款，不是发行方可修改的 License 管理状态。没有自愿退货不排除独立法律救济。

提供方在成交前向双方提供可保存的相同规则版本及承诺引用，至少包括：适用交易、退货期限与起算点、资格条件及证据、回收方、退款金额与费用分担、执行期限、失败资金保障、争议处理和隐私要求。订单保存双方确认与版本；后续政策修改仅适用于新交易，除非双方另行同意。

“未激活可退”需定义为可核验事件，例如没有该持有阶段的 DeviceGrant 登记；这不等于证明从未运行游戏。“使用一小时”如依赖可信遥测，是市场可选服务的证据与隐私安排，不能扩展为 Core 对全部玩家的运行依赖。

#### 6.2 新授权、反向交割与历史

当前 Owner 提出退货后，按本次条件签署新的有限授权；承诺收回的一方履约或市场自付资金买回。若原卖家承担退货义务，须在原交易前明确接受并落实款项保障，不能只让买家事后等卖家批准。没有此承诺时，市场自行提供回购或双方另订协议。

反向 Transfer 和资金返还复用本 profile 的结算保护。请求退货本身不冻结买家 License；买家已转走、授权失效或不再符合条件时，市场依据政策处理该申请。当前 Owner 不愿授权时，任何另行成立的资金债务沿合同／法律处理，不产生强制转走许可的管理员权限。

退货产生新的交易记录并引用原交易，Core 正常更新 epoch；原交易保留 SETTLED 历史，旧设备授权不恢复。退回曾经的首购买家也不重新开启 Primary Refund。通常退货使用 Transfer，不使用 Burn 或重新 mint 来复原旧状态。

### 7. 销售、赠与与豁免赠与

#### 7.1 共用资格与销售

后续版本的普通钱包间转移仅有销售、赠与和豁免赠与，均沿用公共转让资格；不提供绕过费用或赠与期的普通直接转移。该要求需要新版本的底层执行，单一市场界面无法约束旧版 `OPEN_TRANSFER`。迁移与正常恢复使用保留权利关系的映射、消耗豁免额度，不作为新首购或伪报销售。

销售通过本 profile 的结算流程，开发者分成按 Commerce 的首购承诺执行。组合销售、附着内容和退货交易的具体费用映射仍须明确；可选退货仍是当前 Owner 新授权的反向交易，不能伪报赠与来绕开其实际对价。

#### 7.2 赠与条件与运行

二级赠与无需买卖价款，但有预先披露的赠与费用或有效豁免。未接受时 License 留在原地址；取消未接受赠与不发生转移。接受时开始开发者上市前确定的三至十四天赠与期，赠与人保留收回权，受赠人可以按赠与运行规则游玩，但不得转给第三钱包。双方不能通过提前放弃回收权缩短期限。期满按公开时间自动解除这项限制，普通运行恢复开发者设定的离线有效期；其他独立条件照常核验。

赠与人收回时不返还已付赠与费或已用豁免，恢复与迁移不能清除这段关系。窗口内回收限于事先接受的赠与，不是已结算销售、支付争议或市场售后的回收接口。Core 扩展第 4.1 节提出了设备逐次启动签名、回收与期满判定及会话处理的参考方案；消息、新鲜度与运行中检查参数仍须固定和测试。豁免赠与遵守相同运行与回收条件。

赠与／豁免赠与不提供链外买卖付款的结算保护。参与者如在链外付款后选择赠与，仍面对赠与人的限时回收权；正式销售提供的交付与资金保障构成选择销售路径的服务价值。合约不识别未披露的链外对价，也不因此把真实朋友的礼物宣传成不可撤回的完全赠与。钱包须在接受前显著说明期限和权利条件。

#### 7.3 尚未固定的流程

待接受赠与的期限、受赠者主动退回的路径及其计费尚待明确；首购赠礼独立适用 Commerce 第 6 节，不继承二级规则。Owner 变化仍不等于买卖，账本按实际流程保存销售、赠与、恢复、迁移和托管记录。

### 8. 实施范围

下一阶段先完成 [验证型 MVP](../implementation/mvp.md)：单链、单一测试资产的真实签名与原子交割，包含可核验资金、许可结果、旧离线凭证边界和商店退出后独立验证。随后进入公开测试网及外部体验。第一款游戏的真实销售、转移和结算仍为后续目标，测试币演示不计作真实销售闭环。稳定币和 PayPal、Stripe 等第三方渠道可以分批实现；每个渠道均须落实本 profile 的实际支付保障和失败演练，列入范围不等于已接入或获支付商批准。外部法币渠道不纳入首个原子 MVP。

钱包与市场界面、支付适配器、执行服务和托管账本由第三方及开源开发者完成。家庭管理、完整玩家身份或全支付渠道覆盖不作为首个闭环的前置条件；凡是对外宣称支持的赠与与豁免能力，仍须完成相应权限验证。

完整试点路线、指标、Core 缺口及测试列表见[实施与验收计划](../implementation/commerce-marketplace-plan.md)。

### 9. 接口审阅边界与版本记录

#### 9.1 本文仍未交付的工程内容

本 profile 已给出最低保护和终态含义，但不是完整 API。订单／签名编码、链最终性映射、资产支持、资金保障部署和错误处理需要对应实现及证据；§7.3 的赠与路径与 §7.1 的组合销售、附着内容及退货费用映射也仍待明确。这里不以新增伪代码或占位字段代替这些决定。

审阅时按三个入口核对：许可权限进入 [Core-next 提案](../proposals/core-next.md)，金额和首购历史进入 [Commerce](commerce.md)，交易状态与交割责任回到本文 §2–6。支持范围由实现公开声明，具体名称与证据要求使用 [Naming](naming.md)。计划中的 MP／CF 场景见[实施与验收计划](../implementation/commerce-marketplace-plan.md)；计划不表示执行通过。

#### 9.2 修订记录

| 版本 | 日期 | 修订性质 |
|---|---|---|
| 0.1-draft.4 | 2026-09-15 | 编辑修订；保留 draft.3 条款，细分状态、原子／非原子、退货及赠与章节，增加结果核对表和接口缺口说明 |
| 0.1-draft.3 | 2026-09-14 | 同步 DEC-0028 的 S 内分成、实际首购基数及足额待领取；首版实施范围遵循 DEC-0029 |

没有新增冻结、支付接入或生产兼容结论。早期版本变化保留于 Git 历史。

## English

The Chinese section is the current maintained baseline; this English section is its translation. The translation does not change this document's version, status, or protocol decisions.

Document ID: `OGOP-PROFILE-MARKETPLACE-0001`. Version: `0.1-draft.4`. Date: 2026-09-15.

Status: secondary-market design draft; minimum settlement protection and the direction for the three transfer types and gifts have been confirmed, while precise interfaces remain to be implemented and there are not yet any results from production contracts or payment integrations. This document reuses the order, reconciliation, fee, and original-purchase-history rules in the [Commerce Adapter Specification](commerce.md#english).

This edition is an editorial revision: it preserves the provisions of the preceding edition while adding sections, an explanatory verification table, and an index of unresolved items. It adds no fields, permissions, fee parameters, or compatibility levels. The [documentation map](../DOCUMENTATION_MAP.md#english) explains the relationships among documents; see [Naming 1.0](naming.md#english) for naming and compatibility claims.

### 1. Purpose and compatibility scope

Secondary Settlement Protection ensures that the agreed funds and License delivery correctly correspond. Secondary Return Policy addresses voluntary returns after a completed transaction. Core continues to define disposition authority and Transfer; the marketplace assumes settlement responsibility as a transaction service, and the payment service exits the License runtime dependency path after final delivery.

A marketplace that operates secondary transactions and claims `OGOP Compatible` MUST at minimum satisfy settlement protection and publicly disclose the Core, ChainProfile, and Marketplace Profile versions it uses, the supported payment assets/channels, and reviewable evidence. Self-declaration subject to market oversight is allowed and does not require OGO approval before launch; the claim is limited to deployments and processes actually verified, and a scoped claim may be made for a single supported channel. Games and wallets claim compatibility according to their own roles and need not become payment processors. Claim formats, public tests, and tools for reviewing nonconformities will be improved progressively through the specifications and open-source implementations.

Core does not integrate payment-processing services or a general after-sales freeze interface. A reference deployment needs a composable execution path with verifiable results; fee composition is executed in an outer layer, while the authority and runtime relationships for limited gift recall remain under discussion in the [subsequent Core proposal](../proposals/core-next.md). An implementation that supports only Core v0.2 cannot claim on that basis to have enforced original-purchase conditions, mandatory revenue share, or gift-period restrictions.

### 2. Minimum settlement guarantees

1. Before execution, both parties confirm the same terms version, License, destination address, price, payment asset, fees, and deadline. The recipient address is preflighted for its ability to receive and its DeviceGrant authorization/recovery capability; at execution time, the current Owner, transfer eligibility, and actual receipt result are verified again.
2. The seller's authorization is limited to this transaction, destination, terms, and execution deadline, while the buyer's payment authorization is limited to the agreed asset and amount. Cancelled or expired orders and authorizations are not re-enabled by old requests. Preflight checks do not replace race-condition checks at execution time.
3. In atomic mode, the entire delivery settles or the entire operation rolls back. In non-atomic mode, funds are confirmed and seller-payment protection is in place before the final transfer is released; when delivery does not occur, the mode provides return of the buyer's funds and a bounded processing deadline.
4. Every movement of funds and every final transfer has reviewable support. Unknown results remain visible, and marketplace labels cannot replace actual facts. Retry, failure, and exit/compensation paths after service shutdown MUST be testable.
5. After final settlement, the former seller has no ordinary refund, cancellation, or recall right for that transaction. Payment disputes are handled through the funds and contract tracks; neither the marketplace nor the issuer thereby gains authority to freeze, destroy, or forcibly recover the buyer's or downstream License.

The guarantee is responsibility for delivery safety and failure handling under explicit assumptions. Non-atomic mode also depends on performance by the funding-protection party and on system availability, and MUST disclose credit, custody, outage, and insolvency risks; a bare promise that “customer support will handle it” does not satisfy this draft. An unprotected arrangement in which a buyer first pays an unknown seller and then waits for that seller to transfer an NFT manually may be a private arrangement, but it is not a compatible marketplace settlement flow.

### 3. Minimal state model

#### 3.1 Listing and transaction record

A listing indicates only that an offer can be matched; it may be cancelled, expire, or become invalid when the Owner changes. It neither locks the License nor gives the buyer completed-delivery status. To avoid adding listing state to the License core, `LISTED` remains in the marketplace order book. A match creates a unique transaction record:

```text
MATCHED → SETTLING → SETTLED
    └───────┴────→ FAILED
```

| Transaction state | Determination and exit conditions |
|---|---|
| MATCHED | The parties' terms are fixed, but no funds or License leg has executed; where no leg has been performed, cancellation/expiry may transition directly to FAILED |
| SETTLING | The two legs are being executed under valid authorizations, or uncertain results are being reconciled and failure compensation is being handled; the reason for waiting, refund progress, and deadline are shown clearly |
| SETTLED | There is final evidence of delivery to the agreed buyer, and the agreed seller proceeds and fees have completed delivery through the disclosed path; no ordinary settlement shortfall remains |
| FAILED | This transaction did not complete delivery and is confirmed incapable of late execution; funds were not finally debited or the agreed return has completed, and temporary authorizations/locks have been released |

`SETTLED` is the state of the transaction as a whole and is not the same concept as a PSP payment status with the same name. At execution, the order MUST bind to one unique match to prevent duplicate consumption. A marketplace may have internal substates, but externally it SHOULD be able to map them to the conditions above.

#### 3.2 Pending, overdue, and compensation

If a transfer has failed but a refund is still being processed, the state remains SETTLING and displays “delivery failed; refund processing.” After the deadline, breach/overdue status and compensation responsibility are shown; the marketplace does not conceal an outstanding return by setting the state to FAILED. A payment in UNKNOWN state or a chain transaction that has not reached finality likewise remains SETTLING, with the original payment instruction reused for lookup and reconciliation.

Expiration of the execution deadline only prevents future lawful execution; it does not prove that the transaction was not already executed on-chain. Before closing a failed transaction, final history and authorization invalidation MUST be verified. When chain unavailability makes it impossible to rule out a late transfer, the pending record is retained; if the buyer's refund deadline arrives first, the precommitted protection funds perform the obligation, the protection party bears the risk of potential duplicate performance, and later reconciliation does not automatically seize the License.

If the License has been finally delivered but payment to the seller fails, the marketplace remains in SETTLING and the protection party makes up the agreed proceeds; the buyer is not given an ordinary non-delivery refund, and the License is not unilaterally withdrawn. If a fiat seller sees only a “pending payout” balance or an accounting balance the marketplace may cancel at will, delivery of the proceeds cannot be treated as complete.

#### 3.3 Completed history and subsequent requests

SETTLED closes the ordinary secondary settlement refund path for this transaction. A subsequent voluntary return creates a new transaction; a chargeback or another legally valid request is recorded separately as a dispute and does not rewrite completed history. Even if an incorrect success label is later discovered, the evidence and correction record MUST be retained and the shortfall made good; a false label does not extinguish the original performance obligation.

#### 3.4 Result reconciliation table (informative)

This table is read under the original conditions in §§3.1–3.3. It adds no state and does not substitute marketplace labels for final evidence.

| Observed fact | Corresponding record | Continuing responsibility |
|---|---|---|
| Either leg has an unknown result, or a chain transaction has not reached finality | SETTLING | Verify the original instruction/history and show the pending reason and committed deadline |
| Not delivered, with late execution still possible | SETTLING | Rule out late execution; if the refund deadline arrives first, perform the committed protection while retaining the risk of duplicate performance |
| Delivery has been ruled out, but the buyer's funds have not yet been returned | SETTLING | Complete the agreed return; overdue status cannot be written directly as FAILED |
| Not delivered and late execution is impossible; funds were not debited or have been returned; temporary authorizations/locks released | FAILED | Preserve failure and funds evidence and do not present it as a successful transaction |
| Delivered, but the seller's agreed proceeds have not been delivered | SETTLING | The protection party makes up the seller's proceeds; do not withdraw the buyer's License or incorrectly use a non-delivery refund |
| Final delivery completed, with seller proceeds and fees delivered as agreed | SETTLED | A developer share fully deposited into a protected claim may count as distribution complete; external withdrawal is recorded separately (§4.2) |

The cancellation conditions for listings and matches remain governed by §3.1; “not delivered” in the table cannot be inferred from a single query returning no record.

### 4. Reference flow for same-chain atomic settlement

#### 4.1 Scope and delivery steps

The reference scope is limited to one chain, an explicit License contract mapping, supported payment tokens, and a settlement-contract code version. Stablecoins may be payment assets; availability, pause/freeze, and redemption risks for the particular asset still need to be disclosed.

1. The seller signs a transaction authorization limited to the destination, price, terms, and deadline; the buyer confirms the recipient address and payment. Matching may occur off-chain.
2. Within the same chain transaction, check the seller's current control and transfer eligibility, consume the unique order, complete buyer payment, seller receipt, marketplace fee, and developer share according to Commerce §5, and invoke the sales transfer for the corresponding version; verify the post-transaction target Owner and the funds results. S includes the developer share; service fees, Gas, and taxes do not change S. Marketplaces and on-chain P2P use the same product fee commitment, while direct P2P has no mandatory marketplace fee. The order fixes the asset, fee version, and the parties' payment/net-receipt boundaries; the royalty base cannot be converted or reduced after the transaction.
3. If either leg fails, the top-level settlement rolls back as a whole, leaving principal funds and the License in their pre-transaction states. Authorizations, bonds, or escrow balances created before the transaction have independent withdrawal paths; chain execution fees may still be incurred and are borne under rules disclosed in advance.
4. Display SETTLED after the finality condition of the selected ChainProfile has been reached; display SETTLING during submission and block-inclusion stages.

#### 4.2 Distribution completion and developer withdrawal

When the developer share uses a claimable-balance model, verify under Commerce §5.1 that the full amount is deposited and a determinate beneficial entitlement is established in the same transaction. Once satisfied, it counts as distribution complete and does not require the developer to withdraw online. SETTLED may simultaneously display “developer share allocated/pending claim,” but MUST NOT display an external receipt that has not occurred; an unsecured debt or balance that the marketplace can revoke cannot settle the transaction. The seller's actual net amount still MUST be delivered, and a failed developer withdrawal does not reverse the transacted License. The MVP explicitly includes this model and exercises withdrawal failure.

#### 4.3 Atomicity criterion and boundaries

Under the assumptions for the supported asset and contracts, the target relationship is:

```text
final delivery of the price for this transaction succeeds ⇔ final transfer of the License for this transaction succeeds
```

This requires the contracts to check results actively. Solidity low-level calls and caught exceptions may leave a failure inside a subcall; ERC-20 also permits a `false` return. The settlement entry point MUST verify return values and actual amounts, propagating payment failure, receipt failure, and state inconsistency caused by reentrancy as failure of the entire transaction. The reference implementation initially limits itself to verifiable standard payment assets; fee-on-transfer, rebasing, and other semantics require separate support and tests. [Solidity exception rules](https://docs.soliditylang.org/en/latest/control-structures.html#error-handling-assert-require-revert-and-exceptions), [ERC-20](https://eips.ethereum.org/EIPS/eip-20).

Atomicity covers delivery within that chain transaction. It does not cover bank redemption, provision of game content, legal disputes, or malicious old local copies. An actual asset pause or contract failure may cause a transaction to fail, but does not grant the payment-asset issuer authority to manage the OGOP License.

### 5. Minimum conditions for fiat and non-atomic settlement

#### 5.1 Funds-side protection and execution order

This mode substitutes time-bounded execution and a named funding guarantor for cross-system atomicity. Capture alone, or waiting a fixed number of days, is not enough to eliminate chargebacks; Stripe's payment lifecycle distinguishes processing from success, and its separate-charges-and-transfers documentation likewise requires refunds and transfer reversals to be handled separately. [Payment lifecycle](https://docs.stripe.com/payments/paymentintents/lifecycle), [Separate charges and transfers](https://docs.stripe.com/connect/separate-charges-and-transfers). These are examples of channel behavior, not approval that a particular service may be used for game resale or legal escrow.

This draft gives priority to a funds-side custody/protection flow that delays final License transfer:

1. MATCHED fixes the parties, rules, payment address, and recipient address. The seller supplies a limited execution authorization, while the License temporarily remains with the seller. Funds enter the disclosed payment/custody path, which identifies who holds them, who bears failure, and who is authorized to return them.
2. In SETTLING, the adapter obtains verified confirmation of funds. While PSP status is uncertain, it continues verification and does not release the final License transfer. The risk that a known payment may later be charged back is borne and disclosed by a marketplace/PSP/protection party that is contracted and funded in advance.
3. After confirming that the funds can satisfy performance and the protection is sufficient to cover a seller-payment failure after transfer, execute the Transfer to the agreed buyer within the authorization period. If the seller has transferred the License away, cancelled authorization, the deadline has passed, or receipt fails, transition to returning the buyer's funds.
4. After confirming final delivery, complete delivery of the agreed seller proceeds, provide receipts to both parties, and enter SETTLED. Payment confirmation does not directly trigger License runtime authority; after this point the marketplace may exit while activation and transfer continue through Core.

#### 5.2 Protection evidence and exit

A compatibility claim MUST provide evidence of real arrangements and testing:

| Condition | Minimum evidence |
|---|---|
| Funding protection | Custodian/guarantor, available reserves or constrained funds, per-transaction and aggregate exposure limits, payout and exit paths; stop accepting new orders when capacity is insufficient |
| Bounded wait | Execution deadline, refund and seller-payout deadlines, responsibility for overdue compensation, and progress queryable by buyer and seller |
| Authorization scope | Contract authority executable only for the destination and conditions of this order; not an unlimited operator authorization allowing a marketplace EOA to transfer assets arbitrarily |
| Authentic confirmation | Payment-event verification, active querying, deduplication, and reconciliation; final chain-delivery evidence and recipient-capability preflight |
| Failure compensation | Actual exercises of refund after funds received without delivery, seller make-whole after delivery without payment, outage exit, and late/duplicate results |
| Post-transaction responsibility | Party bearing chargeback/reversal risk and loss-handling rules, while keeping downstream License rights and activation independent |

This choice allows the seller to transfer the License away before execution; the marketplace accepts the resulting failed transaction and protects the buyer's refund rather than relying on a new global freeze to guarantee inventory. If License custody is chosen instead, the custody contract temporarily becomes the Core Owner. That is a real transfer of control and needs separate disclosure and verification of destination-limited execution, timeout return, upgrade authority, and device-authorization boundaries. This edition neither requires asset custody nor calls an unverified custody implementation compatible.

### 6. Secondary Return Policy

#### 6.1 Voluntary policy and pre-purchase commitment

By default, there is no universal post-transaction return right based on regret or play time. A marketplace may voluntarily offer a `secondary_return_policy`, but it is a transaction term, not License management state that an issuer may change. The absence of a voluntary return does not exclude independent legal remedies.

Before the transaction, the provider supplies both parties with the same retainable rule version and a commitment reference, including at minimum: applicable transactions, return period and its start point, eligibility conditions and evidence, the accepting party, refund amount and allocation of fees, execution deadline, funding protection on failure, dispute handling, and privacy requirements. The order retains both parties' confirmations and the version. Later policy changes apply only to new transactions unless the parties separately agree.

“Returnable if not activated” needs to be defined as a verifiable event, such as no DeviceGrant registration for that holding period; it is not proof that the game was never run. If “one hour of use” depends on trusted telemetry, it is an evidence and privacy arrangement for an optional marketplace service and cannot be expanded into a Core runtime dependency for every player.

#### 6.2 New authorization, reverse delivery, and history

After the current Owner requests a return, that Owner signs a new limited authorization under the conditions of this transaction; the party that committed to accept the return performs, or the marketplace uses its own funds to buy back the License. If the original seller bears a return obligation, the seller MUST accept it explicitly before the original transaction and funding protection MUST be in place; the buyer cannot simply be left to wait for the seller's approval afterward. Without such a commitment, the marketplace itself offers a buyback or the parties make a separate agreement.

The reverse Transfer and return of funds reuse the settlement protection in this profile. A return request does not itself freeze the buyer's License; if the buyer has transferred it away, the authorization has expired, or eligibility no longer holds, the marketplace handles the request under the policy. If the current Owner is unwilling to authorize, any separately valid monetary debt proceeds under contract/law and does not create administrator authority to transfer the License forcibly.

A return creates a new transaction record referencing the original transaction, and Core updates the epoch normally; the original transaction retains its SETTLED history and old device authorizations are not restored. Returning a License to its original first purchaser does not reopen Primary Refund. A return normally uses Transfer, not Burn or reminting to restore an old state.

### 7. Sales, gifts, and exempt gifts

#### 7.1 Common eligibility and sales

In subsequent versions, ordinary wallet-to-wallet transfers consist only of sales, gifts, and exempt gifts, all using common transfer eligibility; no ordinary direct transfer is provided to bypass fees or the gift period. This requirement needs a new version of the underlying execution; one marketplace interface cannot constrain legacy `OPEN_TRANSFER`. Migration and normal recovery use mappings that preserve rights relationships and consume exempt allowances; they are not treated as new original purchases or falsely reported as sales.

Sales use this profile's settlement flow, with the developer share enforced according to the original-purchase commitment in Commerce. The specific fee mapping for combined sales, attached content, and return transactions still needs to be specified. An optional return remains a reverse transaction newly authorized by the current Owner and cannot be falsely reported as a gift to evade its actual consideration.

#### 7.2 Gift conditions and runtime

A secondary gift does not require a sale price, but it has a gift fee disclosed in advance or a valid exemption. Until acceptance, the License remains at the original address; cancelling an unaccepted gift does not transfer it. On acceptance, a three-to-fourteen-day gift period selected by the developer before release begins. The donor retains recall authority, and the recipient may play under the gift runtime rules but cannot transfer the License to a third wallet. The parties cannot shorten the period by waiving recall authority early. At expiry, this restriction is automatically removed according to public time, ordinary runtime resumes the developer-configured offline validity period, and other independent conditions are verified as usual.

When the donor recalls the gift, a paid gift fee or consumed exemption is not returned. Recovery and migration cannot erase this relationship. Recall within the window is limited to a previously accepted gift; it is not a recall interface for a settled sale, payment dispute, or marketplace after-sales service. Core Extension §4.1 proposes a reference design for per-start device signatures, recall and expiry determinations, and session handling; message, freshness, and in-session check parameters still need to be fixed and tested. Exempt gifts follow the same runtime and recall conditions.

Gift/exempt-gift flows do not provide settlement protection for off-chain purchase payments. Participants who choose a gift after an off-chain payment still face the donor's time-limited recall authority; the delivery and funding protection of a formal sale constitutes the service value of choosing the sales path. The contract does not identify undisclosed off-chain consideration, nor does it advertise a genuine gift between friends as a fully irrevocable gift. Before acceptance, a wallet MUST prominently explain the period and rights conditions.

#### 7.3 Flows not yet fixed

The expiry period for pending gifts, the recipient-initiated return path, and its fees remain to be specified. Original-purchase gifts are separately governed by Commerce §6 and do not inherit secondary rules. A change of Owner still does not equal a sale; the ledger preserves sale, gift, recovery, migration, and custody records according to the actual flow.

### 8. Implementation scope

The next stage first completes the [validation MVP](../implementation/mvp.md): real signatures and atomic delivery on one chain using a single test asset, including verifiable funds and License results, boundaries for old offline credentials, and independent verification after the store exits. A public testnet and external experience follow. Real sale, transfer, and settlement for the first game remain later goals; a test-token demonstration does not count as a real-sales closed loop. Stablecoins and third-party channels such as PayPal and Stripe may be implemented in phases; every channel MUST implement the actual payment protection and failure exercises of this profile, and inclusion in scope does not mean it has been integrated or approved by a payment provider. External fiat channels are outside the first atomic MVP.

Wallet and marketplace interfaces, payment adapters, execution services, and custody ledgers are implemented by third parties and open-source developers. Family management, complete player identity, and coverage of every payment channel are not prerequisites for the first closed loop; any publicly claimed gift and exemption capability still MUST complete the corresponding authority verification.

See the [implementation and acceptance plan](../implementation/commerce-marketplace-plan.md) for the complete pilot route, metrics, Core gaps, and test list.

### 9. Interface-review boundaries and version history

#### 9.1 Engineering content not yet delivered by this document

This profile provides minimum protection and the meaning of terminal states, but it is not a complete API. Order/signature encoding, chain-finality mapping, asset support, deployment of funding protection, and error handling require corresponding implementations and evidence. The gift flows in §7.3 and the fee mappings for combined sales, attached content, and return transactions in §7.1 also remain to be specified. This document does not substitute new pseudocode or placeholder fields for those decisions.

Review through three entry points: License authority enters the [Core-next proposal](../proposals/core-next.md), amounts and original-purchase history enter [Commerce](commerce.md#english), and transaction state and delivery responsibility return to §§2–6 of this document. Implementations publicly declare their supported scope, and concrete naming and evidence requirements use [Naming](naming.md#english). Planned MP/CF scenarios appear in the [implementation and acceptance plan](../implementation/commerce-marketplace-plan.md); being planned does not mean they have passed execution.

#### 9.2 Revision history

| Version | Date | Nature of revision |
|---|---|---|
| 0.1-draft.4 | 2026-09-15 | Editorial revision; preserves draft.3 provisions, subdivides the state, atomic/non-atomic, return, and gift sections, and adds the result-reconciliation table and interface-gap explanation |
| 0.1-draft.3 | 2026-09-14 | Aligns the developer share within S, actual original-purchase basis, and fully funded claimable balances with DEC-0028; the initial implementation scope follows DEC-0029 |

No new freeze, payment integration, or production-compatibility conclusion is added. Changes in earlier versions remain in Git history.
