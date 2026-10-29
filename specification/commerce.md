# OGOP Commerce Adapter Specification v0.1

[中文](#中文) | [English](#english)

## 中文

本节中文文本是本规范的维护基准。后附英文为忠实翻译；翻译不改变本草案的版本、状态或政策，若两种语言存在差异，以中文为准。

文档 ID：`OGOP-SPEC-COMMERCE-0001`。版本：`0.1-draft.5`。日期：2026-09-16。

状态：商业规则的版本化设计草案。已接受的首购、收费和分成原则在本文承接；工程映射仍待编码和验证。“须”表示本草案范围内的要求，不表示每项工程选择均已作为协议决策批准，也不表示生产 API、合同或 Core v0.2 扩展已经交付。

本版纠正 §5.3.4 的最小单位算例歧义（Issue #6），不改变 DEC-0028 的公式、费率或政策。[文档地图](../DOCUMENTATION_MAP.md)说明文书关系；名称与兼容性声明见 [Naming 1.0](naming.md)。

**阅读方法。** §2 定义普通首购退款及转让资格；§3–4 说明资金事实与许可权限的分离；§5 是费用与首购基数的判定入口；§6 独立处理首购赠礼。§8 汇总尚未固定的参数和映射。解释表用于核对正文，不是新状态、字段或错误码。

### 1. 分层与术语

| 层次 | 本次职责 | 版本边界 |
|---|---|---|
| Whitepaper | 说明首购、结算、可选售后的关系及参与方价值 | 解释性文本 |
| Core Specification | Owner 权限、Transfer、Burn/Redeem、设备授权、迁移 | v0.2 保持原义；尚未进入当前 Core 的扩展见[后续提案](../proposals/core-next.md) |
| Commerce Adapter Specification | 原订单、普通首购退款、首购赠礼、收费与额度、资金履行和对账 | 本草案 |
| Marketplace Profile | 二级交易结算最低保证、支付参考流程、可选退货 | [市场草案](marketplace.md)复用本文件的资金规则 |
| 实施计划 | 接口缺口、试点顺序、待实现的验收条件 | [实施与验收计划](../implementation/commerce-marketplace-plan.md) |

**Primary Refund** 是原始玩家与发行商／首购商店之间的普通首购退款流程。**Secondary Settlement Protection** 是买家与当前 License Owner／市场之间的交易履行保护。**Secondary Return Policy** 是成交完成后的可选退货安排。后两者均不继承原订单的普通首购退款资格。

`REFUND_PENDING` 仅表示当前 Owner 授权、尚有效的普通首购退款处理限制；它不替代 Core 的 `ACTIVE / BURNED / MIGRATED`。后续版本的普通转移采用销售、赠与或豁免赠与；既有 `OPEN_TRANSFER` 不被追溯改义。支付记录中的 `SETTLED` 与市场交易的 `SETTLED` 属于不同记录，分别核验。首购礼物的待接受订单也不等于普通 Owner 退款处理中状态。

### 2. 首购退款与转让资格

#### 2.1 购买前承诺

产品／版本承诺正式发售时间和二级转售开放时间，后者可以从前者加固定等待期得到。基准不是 License 的 mint 时间，售出后不由发行方单方面推迟。版本使用稳定身份，重命名或重新发放记录不重设同一许可的期限。

原订单另行承诺普通首购退款申请窗口及有限处理规则。处理截止可由每次有效申请确定，但须受原订单预先固定的最晚处理上限约束；重复申请、重试或商店迟到处理均不延长该上限。普通窗口届满后，无有效申请时路径自然退出；已授权申请可延续至自己的截止时间。发行方或商店退出不改变这些时间。

普通玩家间 Transfer 的解释性判定为：

```text
Core 的有效性与处分授权成立
AND 产品已到转售开放时间
AND 原订单普通首购退款路径已退出
AND 不存在有效的 Owner 退款处理中限制
```

这不是一个新 wire 字段或把银行状态写入 Core 的接口。时间区间沿用 Core 的左闭右开规则；窗口结束时不再接受新普通申请，处理期限结束时限制失效。自然退出无需商店签名。限制期间保留 Owner 身份、设备授权和正常使用。

#### 2.2 Owner 意图及有限限制

当前 Owner 在申请窗口内明确授权退款意图，适配器可代交。支持该扩展的链执行须验证 license_ref、当前两个 epoch、管理 nonce、所引用退款承诺、操作和期限；签名与消费机制沿用相应 Core 版本的管理操作规则。钱包分别说明“申请并暂限转让”和“授权最终 Burn/Redeem”，不把前者解释为无限处分许可。

退款意图登记和主动终结本身不改变 Owner 或两个 epoch；实际 Transfer、Burn/Redeem 仍执行 Core 的完整状态更新。Owner 主动终结按管理授权消费 nonce；期限自然失效由公开状态与时间导出，无需商店解冻交易。

本次退款申请取消、被拒绝或确定失败后，当前 Owner 可签署终结本次限制。取消由 Owner 明确撤回该次协议退款意图，无需商店批准；单独终结申请限制不表示原订单退款窗口提前结束。终结后重新检查产品开放时间和原订单窗口。在仍开放的窗口内重新申请，也沿用原订单处理上限；已终结申请、过期授权及迟到消息保持失效。客服 `OPEN/PENDING`、支付争议或发行方通知不构成 Owner 授权。

#### 2.3 完成与竞态

普通首购退款的完整完成结果须同时具有实际资金返还确认和当前 Owner 授权的 Burn/Redeem 最终确认。后者使 License 进入 `BURNED`，token_id 保持不可复用。向商店地址转回仍是 Transfer，与销毁不同。

授权只在其期限和对应退款申请仍有效时执行。主动终结限制须使该申请尚未执行的处置授权一并失效；迟到授权不能在限制退出后销毁 License。转让、意图登记、终结及 Burn 按选定链的确定顺序检查，失败不消费有效状态。精确字段、重放处理与错误优先级在后续 Core 扩展定义。

非原子退款中，Owner 撤回协议申请或限制到期，不证明在途付款已经取消，也不消灭另有依据的资金履行义务。支付已提交或结果未知时，适配器继续查询和对账；UNKNOWN 本身不等于确定失败，也不自动终结申请。Owner 选择撤回时，仍按第 2.2 节终结协议限制，不以支付服务商确认撤款作为商店继续冻结的条件。适配器独立记录资金已退而 Burn 未完成、结果未知、迟到付款和未回收损失；这些事实不恢复限制，也不产生对下游 Owner 的处分权限。

#### 2.4 转售、赠与、恢复与迁移

所有普通转让入口使用同一资格判定，并按销售、赠与或豁免赠与完成。原生转让、operator、批量调用和 self-transfer 不成为绕过入口；恢复与迁移采用明确定义的例外映射。适配器的可变订单回复不足以实现全局约束，因此这些资格事实须纳入后续版本可验证状态。现有 v0.2 的固定字段和 [112 个模型案例](../validation/core-v0.2/scope.md)均未覆盖它们，不向已发行许可追加强制新政策。

普通转让以后，原订单路径保持关闭；A→B→A、二级退货、重新上架均不恢复。礼物可以没有二级销售订单，但不是绕过转让资格的入口。免费发行且没有普通首购退款承诺的 License 须在发行记录中明确该事实，仍遵守已承诺的产品转售时间。

同地址账户恢复按账户安全模型处理，需要时显式 RevokeAll；换地址的恢复须采用保留约束的映射。恢复与迁移均消耗第 5 节的豁免额度，不因此成为销售。迁移保存产品政策、原始销售来源、赠与关系、剩余约束及关闭记录，不重算起点。无法携带这些事实的迁移路径不支持该扩展。协议不承诺密钥完全丢失后的找回，继承的现实资格另由适用法判定。

### 3. 资金记录与其他救济

原有[退款与争议研究模型](../research/p1-2026-09-06/refund-state-machine.md)第 2–4 节保留详细状态轴：订单、付款、请求及救济、卡争议、退款执行、License 和回收。该模型的 RF-01 至 RF-18 是人工案例；本文件补充后来的普通首购窗口规则，不把历史案例改称新规则的执行结果。

| 核验对象 | 候选要求 |
|---|---|
| 付款与退款 | 以实际渠道确认及资金分录为依据；提交请求与实际成功分别记录 |
| 幂等与重复 | 支付指令使用稳定键；重试查询原指令；重复通知去重 |
| 跨案对账 | 不同 claim_id 仍按原 payment_id 核对已退款与争议扣款；独立赔偿另记依据 |
| 未知结果 | 保留原指令和查询记录，在查明前不另发同额指令或显示成功 |
| 迟到或重复资金移动 | 如实入账并启动补偿／申诉，保持 License 权限独立 |
| 有限期限 | 对外展示处理上限、资金返回期限、超期责任及联系／复核路径 |

普通首购退款之外的合同、撤回、未供给、不符合约定、拒付及其他救济，按请求人的合同资格、事实和适用法判断。Owner 身份和付款人身份分别核验。关闭 OGOP 普通通道不缩短法定期限，不预判其他请求是否成立，也不把链上回收一律作为依法到期退款的前置条件。指定法源和审查限制见[法律研究](../research/p1-2026-09-06/legal-scope.md)。

原付款人的争议不会自动冻结、Burn 或回滚下游许可。自愿多方回收须逐笔明确合同、付款人与收款人、金额及当前 Owner 的处置授权；下游拒绝时保留未回收风险。商业损失由实际签约参与方分担，不能默认转嫁给 OGO 或下游持有人。

### 4. 与二级市场的共同接口边界

市场在自己的交易记录中引用支付证据、License 转移证据、双方条款版本和结算责任。Core 不接收 PSP webhook、银行卡争议状态、商店内部审核结果或支付“最终性”证明来决定运行资格。

本草案不新增 Core 原子支付接口。部署型 ChainProfile 须提供可组合、失败可判定的 Transfer 映射，具体市场合约在外层组合资金与许可操作。若某个部署无法将两腿置于同一事务，就只能声明经验证的非原子模式，不能冒充原子参考流程。

次级交易的状态闭合、资金保障、可选退货和披露要求以 [Marketplace Profile](marketplace.md) 为准。完整字段编码、支付渠道映射、真实托管安排及兼容性测试的发布是后续实施工作。

### 5. 分成、赠与费与钱包豁免

#### 5.1 已确认的收费约束

##### 5.1.1 成交价、费用类别与承诺

开发者决定是否收费，可以设为零。二级销售的 License 成交价 S 已包含开发者分成 D，分成从 S 内分配，不另加到买方的 License 价款上。买卖双方的市场服务费、Gas／网络执行费和代收税款分别列示，均不增加或缩减 S。直接 P2P 没有必收市场费；DEX、CEX、商店或经纪服务只有在实际使用时按已披露条款收费，其佣金、LP／接口费、relayer 服务费与实际网络执行费分别记账。

最低费采用每份 License 的首购基数，并受当前成交价比例上限约束。取消以 330ml 可口可乐零售价作为规范性门槛；日常小额消费只能用于解释政策意图，不参与费用有效性判定。比例、基数规则、最低费系数、上限及适用资产在首购前披露并承诺。精确计算见第 5.3 节。

开发者分成上限作用于 D 本身，不是所有费用合计上限。赠与没有销售价款 S，不适用本节销售公式；赠与费的独立上限仍待定义，不沿用已撤销的商品价格参照，也不自行授权无限收费。

##### 5.1.2 降费与收款可用性

允许开发者通过合约调整降低或放弃收费。候选实现应验证降费方向并保留版本记录；这不是授权对既有 License 加价、扩充回收权或更改赠与期限。收款地址不可用时转让仍须可继续，分成可采用待领取记账等经验证实现；具体资金保障及收款恢复交 profile 定义，不以收款人在线签名作为转让条件。

##### 5.1.3 足额分配与受益权保护

**待领取分成的交割判据。** 首个 MVP 纳入开发者分成的足额待领取模式：同一销售事务将 D 对应的支付资产实际转入领取合约，并将确定的受益权绑定到首购承诺的开发者受益主体及本笔订单。只有入账资产足额、可用余额覆盖全部未领取负债、受益权记录成功，才算该笔开发者分成已完成分配；任一条件不成立，付款、卖方收款、License 转移及分成记录整体回滚。只有数据库余额、事件或无资金支持的欠款不满足交割条件。D=0 时不创建虚假的应付款。

领取资产须与市场运营资金隔离，不得重复担保、挪用或由市场、卖方、管理员任意撤销、改写受益人或提走；合约升级也不得绕过这些约束。领取失败保留原余额和受益权，不回滚已结算的 License，也不阻断其他满足条件的交易。开发者无须在线参与销售；其后可依预先承诺的受益主体授权向指定地址领取，已使用的领取授权不得重放，成功领取只能减少对应余额一次。受益主体失去全部有效授权能力时，不保证恢复或即时提现，不据此赋予市场重新分配资金的权力。

##### 5.1.4 分配、提现与销售完成

界面和对账区分“分成已分配／待领取”与“已提取／到账”。前者满足上述判据时可与整笔销售一起结算，但不显示成外部钱包已经到账。首版卖方仍须在交割事务实际取得约定净额，不能未经明确规则和卖方确认用待领取余额替代卖方收款。受支持资产本身暂停、冻结或无法向领取合约交付时，整笔交易仍可失败；收款地址故障容错不等于资产或网络无条件可用。

同链销售中，价款分配、开发者分成与 License 转移整体执行或回滚。法币等非原子渠道须将相应分成纳入保障和对账，并在已披露的资金条件成立后执行转移；不把 PSP 回调接入日常运行判定。

#### 5.2 豁免额度

额度以玩家钱包为基础，周期性取得，可用于 P2P 赠与及正常恢复、迁移，销售不能消耗额度来免除分成。Gas 另行支付，赠与回收也不返还已付赠与费或已消耗额度。按“需要支付 Gas 的一方”归属额度与豁免权益，普通自付交易据此记账；代付、relayer 和多步交易须明确识别真正归属方，不能默认免费 Gas 或自动扣用 relayer 的额度。

发放周期、数量、是否累计、过期、跨游戏范围及新钱包领取条件保留可配置空间。具体 profile 在使用前公布参数、规则版本及生效范围；多钱包领取的处理与限制也需披露，不声称钱包等于唯一自然人。额度不足时恢复／迁移的收费或执行方式尚待定义，本草案不自行承诺无限免费恢复。

托管钱包允许托管方为内部用户记账，须说明账本、Gas 归属及使用记录的责任主体。内部账户额度不是 Core 已直接验证的事实；托管额度如何与链上执行对应、如何退出托管，属于托管 profile 和实现工作。

#### 5.3 首购基数、计算与分配

##### 5.3.1 变量与费用函数

以下为已批准的设计规则，字段编码与合约实现尚待交付。

| 符号 | 定义 |
|---|---|
| S | 本笔二级销售的 License 成交价，含开发者分成 |
| B | 该 License 首次购买时分配给许可本身的实际成交金额，排除另列税款、Gas 和服务费 |
| r | 首购承诺的销售分成比例 |
| f | 首购承诺的最低费系数，相对于 B |
| c | 开发者分成占本笔 S 的上限，满足 0 ≤ r ≤ c ≤ 0.50 |

```text
D = min(c × S, max(r × S, f × B))
```

f 须为非负数，并受适用兼容 profile 公布的上限约束。首个 MVP 的收费演示固定使用 f=2% 的实验配置，另覆盖零费及降费场景，不发布通用 f 上限；2% 不是默认收费或经市场验证的协议标准。开发者完全免分成时 r=f=0。c=50% 是最大允许值而非默认费率，具体配置可更低。

##### 5.3.2 首购基数的来源与绑定

B 保存金额与资产标识；链上资产至少标识链、合约地址及精度，不能只用名称或稳定币锚定币种。折扣购买采用折后实付；付费首购赠礼采用赠礼人支付的许可价款；免费发行明确记录 B=0，后续仍可依 r 计费。捆绑首购须在付款前披露每份 License 的分配额，并使总和等于整包许可价款；最小单位余数的分配顺序也须预先披露并保存。MVP 暂不支持捆绑。

**同链首购的提交、确认与核验。** 发行方或其获授权的首购销售方提交有发行授权的报价，载明唯一订单、产品、接收方、支付资产及精度、许可价款、另列费用、收费条款版本和期限。付款人须在付款前确认同一报价及其 B；代提交交易不代替报价授权或付款人的确认。报价与确认均绑定具体链和结算部署，不能跨部署重放。

首购结算合约负责从已确认报价取得许可价款，核验实际支付资产移动及各项分配相符，并以该许可价款确定 B，不接受调用者另传一个未经确认的 B。首版同资产、无捆绑的 P2P 首购中，B 等于本笔实际交付的许可价款；零金额只能通过明确的免费发行记录产生，不能把支付失败记为 B=0。

同一首购事务须完成资金交付、License 发行、唯一订单消费，以及订单、License、付款人／接收方、资产、B 和收费条款的不可任意改写绑定。任一步失败全部回滚；重复订单不得再发行或写入另一基数。后续销售从该已承诺记录读取 B，不由商店的可变接口或二级卖方覆盖。记录编码、签名格式及存储映射在实现前固定并测试；其他支付渠道的凭证和对账责任由后续 profile 单独定义。此核验保证协议内报价与支付一致，不证明不存在链外返款、补款或关联方安排。

##### 5.3.3 基数继承与资产适用范围

二级销售、赠与、正常恢复和迁移继承原 B，不以本次售价重置。基数缺失与 B=0 是不同事实；缺失时不得补成建议零售价，也不得冒充免费发行，当前基数 profile 不支持此类历史 License。后续补证或兼容路径须另定，不能追溯向既有持有人加价。后续退款或折让的款项另记，不自动重写已承诺的 B。

S 与 B 必须采用同一计价资产和最小单位。首个 MVP 只支持首购、转售使用同一测试资产。首购时固定一种币值并不能消除未来换币结算的换算需求；跨币种、跨资产和多资产基数表留待后续 profile，不能按名称、面值或当前市场价隐式换算。

##### 5.3.4 整数计算与舍入

金额采用最小单位整数，比例采用分母 Q=10000 的整数基点表示。令 R、F、C 分别为 r、f、c 的基点值，则 0 ≤ R ≤ C ≤ 5000，F ≥ 0；实验 F=200。计算为：

```text
P = floor(S × R / Q)
L = floor(B × F / Q)
K = floor(S × C / Q)
D = min(K, max(P, L))
```

实现须使用无溢出的整数乘除。各项向下取整，余量留在卖方价款中，不能浮点计算或为凑足最小单位突破 K。销售入口要求 S>0；S=0 应按相应赠与路径处理，不凭零售价获得无条件转移。极小正售价可产生 D=0，这是离散金额与比例上限的结果。B=100 个最小单位、R=1000、F=200、C=5000 时，L=2，S 为 80、20、5、1 个最小单位，对应 D 为 8、2、2、0 个最小单位。S=1 时 K=floor(0.5)=0，不能支付半个最小单位。

<!-- arithmetic:smallest-unit -->
| 最小单位 S | 最小单位 B | R | F | C | P | L | K | 最小单位 D |
|---|---|---|---|---|---|---|---|---|
| 80 | 100 | 1000 | 200 | 5000 | 8 | 2 | 40 | 8 |
| 20 | 100 | 1000 | 200 | 5000 | 2 | 2 | 10 | 2 |
| 5 | 100 | 1000 | 200 | 5000 | 0 | 2 | 2 | 2 |
| 1 | 100 | 1000 | 200 | 5000 | 0 | 2 | 0 | 0 |
<!-- /arithmetic:smallest-unit -->

**演算单位说明（解释性）。** 以下另列展示金额，不能与上段最小单位整数混用。以精度为两位小数的同一资产说明，B=100.00 对应 10000 个最小单位，R=1000、F=200、C=5000，L=200。逐项计算如下；这没有规定协议资产必须采用两位小数。

<!-- arithmetic:display -->
| 展示售价 S | 最小单位 S | P | K | 最小单位 D | 展示分成 D |
|---|---|---|---|---|---|
| 80.00 | 8000 | 800 | 4000 | 800 | 8.00 |
| 20.00 | 2000 | 200 | 1000 | 200 | 2.00 |
| 5.00 | 500 | 50 | 250 | 200 | 2.00 |
| 1.00 | 100 | 10 | 50 | 50 | 0.50 |
| 0.01 | 1 | 0 | 0 | 0 | 0.00 |

<!-- /arithmetic:display -->

最后一行与 CF-03 同为 S=1 个最小单位；CF-01 使用上面的 B=100 最小单位整数表。展示表另以 B=10000 计算，不能把展示分成 0.50 写成最小单位分成 0.5。这些表是公式演算，不是 Commerce 合约验证。

##### 5.3.5 买卖双方收支与服务费

设 Mb、Ms 分别为买方和卖方服务费，均须非负且经对应一方确认：

```text
买家支付 = S + Mb + 另列税款及 Gas
卖家所得（另列税款及 Gas 前） = S − D − Ms
开发者所得 = D
市场所得 = Mb + Ms
```

须满足 D+Ms≤S，并校验卖方签署的最低净收入及买方最高支付额；税款和网络费用按实际承担方另行对账。P2P 中 Mb=Ms=0。例如 S=100、D=10 时，许可价款中卖方取得 90、开发者取得 10。把市场费从 S 扣除后再计算 D 不符合本规则。

##### 5.3.6 公式能说明的范围

该公式的最低费受 K 截断；随着 S 趋近零，D 也趋近零。它规范已申报交易的分配，不证明没有低报价格、链外补款或伪装赠与。ERC-2981 的版税查询不强制支付，且要求比例不依赖售价、接口不识别结算资产；本基数公式须使用明确资产单位的 Commerce 接口，不能直接宣称由 ERC-2981 完整表达。[ERC-2981](https://eips.ethereum.org/EIPS/eip-2981)。

### 6. 首购赠礼

#### 6.1 购买与未接受退出

赠礼人必须与付款人相同，购买时指定受赠地址，交付面向受赠人，不先发给赠礼人再伪装成二级赠与。受赠人明确接受前，系统区分待接受礼物与已取得普通处分权的 License。三十天未接受时，按事先约定自动退款并注销对应许可，款项退回付款账户。三十天的精确起算事件须在最终订单规则中明确；当前不擅自选择付款、发行或通知时刻。

付款时须承诺自动退出条件、资金返回路径和许可处置依据。候选实现可以采用受限的待领取发行或其他事先授权安排，但尚未选定 token 保管／铸造时点。未 mint 时取消发行；已产生 token 时须有购买时限定的注销依据，不能把超时理解为商店获得任意 Burn 权。最终方案须防止接受与超时注销同时成功，并阻止已注销订单迟到发行。

链上资产可由合约执行自动流程；PayPal、Stripe 等渠道的资金移动由适配器提交并核验。链上与资金终态分别确认，未知、超时和重复通知沿第 3 节对账。自动是条件确定后的执行安排，不等于智能合约自行唤醒或能直接操纵银行账户；执行服务可以由第三方运行，权限仍限定于公开条件。

#### 6.2 主动退回与普通退款的边界

已确认受赠者可以主动退回赠礼人、等待自动退款；但“退回”是拒收请求还是 token 转回、是否适用于已接受礼物、等待期限及与普通首购窗口的关系尚未明确。这部分列为设计待决，不能据此赋予赠礼人对已接受礼物的单方回收权，亦不直接套用二级赠与的三至十四天规则。

已接受后的普通首购退款继续遵守当前 Owner 明确授权和有限期限的原则。任何后续设计都须说明赠礼人的付款身份与受赠人的许可控制如何共同参与；资金退付款账户不代表付款人自动取得销毁当前 Owner 许可的权限。下游转售不重开原订单普通退款。

### 7. 购买前披露与实现责任

产品与市场须在购买前提供可保存的规则版本，至少包括服务器依赖、首购退款条件、转售开放时间、分成与最低费用、赠与撤回期限、离线验证限制和可选市场退货政策。首购礼物另列接受与自动退出条件。共同要求由规范定义，界面组织和语言呈现由商店／钱包实现。

支付接入、税务处理、存储和下载服务、托管钱包及执行服务由生态提供。开放实现不授予更改产品已承诺条件或新增管理员冻结权的自由；未确定的互操作事项在相应 profile 落定并验证之前，须如实标注未支持。

### 8. 核验顺序与未决范围

#### 8.1 授权、资金与许可分别核对

下表是 §2、§5、§6 的阅读摘要。一次查询成功、数据库状态或单个事件不能替代正文中组合条件的核验。

| 流程 | 授权与依据 | 完成事实与边界 |
|---|---|---|
| 普通首购退款 | 当前 Owner 的有限意图；最终处置另有 Owner 授权 | 资金返还和 Burn/Redeem 最终确认齐备；撤回限制与取消在途付款分别处理（§2.2–2.3） |
| 同链首购基数 | 发行方／授权销售方报价、付款人确认、实际资产核验 | 资金、发行、订单消费及 B 绑定同事务完成；支付失败不是免费发行（§5.3.2） |
| 二级销售分成 | 原收费承诺、继承的 B、本笔 S 及双方收支限制 | 同链交割整体完成或回滚；待领取按足额资产和受益权认定分配，卖方仍实际收款（§5.1、§5.3） |
| 开发者领取 | 预先承诺的受益主体授权 | 成功领取仅减少对应余额一次；失败保留权利，不能撤销已经结算的销售（§5.1.3–5.1.4） |
| 首购赠礼退出 | 购买前承诺的有限自动退出安排 | 未接受三十天退款注销方向已定；起算事件、保管／发行及主动退回路径仍待确定（§6） |

#### 8.2 尚未固定的内容

| 责任章节 | 已有边界 | 仍需完成 |
|---|---|---|
| §2、§4 | Owner 意图、有限限制、退款闭环及非追溯原则 | 新 Core 字段、编码、错误优先级、链上映射及真实竞态验证 |
| §3 | 资金轨道独立于许可处分 | 各渠道的字段、凭证、对账和实际责任安排；研究模型不替代这些交付 |
| §5.1、§5.3 | DEC-0028 的 S／B、整数公式、报价核验、足额分配与受益权保护 | 具体合约、资产支持及可执行 CF 场景；通用 f 上限、跨资产 B、复杂捆绑与赠与费上限 |
| §5.2 | 钱包额度、销售不得豁免、恢复／迁移消耗与 Gas 归属 | 发放参数、代付／多步归属、托管映射及额度不足时恢复／迁移路径 |
| §6 | 同一付款／赠礼人、指定受赠人及未接受自动退出 | 三十天起算、接受与注销竞态、主动退回含义、保管／铸造时点 |

本表列出缺口，不替代其责任章节，也不把尚未选择的参数填成默认值。计划中的验收场景另见[实施与验收计划](../implementation/commerce-marketplace-plan.md)；计划不表示已经执行通过。

### 9. 版本记录

| 版本 | 日期 | 修订性质 |
|---|---|---|
| 0.1-draft.5 | 2026-09-16 | 最小单位算例纠错；CF-01 与 CF-03 统一；公式及经济政策不变 |
| 0.1-draft.4 | 2026-09-15 | 编辑修订；保留 draft.3 正文条款，拆分费用章节，补充单位演算、授权／结果核验及未决索引；没有新增协议决策 |
| 0.1-draft.3 | 2026-09-14 | 纳入 DEC-0028 的实际首购报价／B 核验及足额待领取判据；相关实施范围由 DEC-0029 和 MVP 文档管理 |

更早版本及逐行变化由 Git 历史保存；本表不追溯为早期工程选择补记批准。文档版本递增不代表编码冻结或实现已通过验收。

## English

The Chinese section is the maintained source of this specification. This English section is a faithful translation; the translation does not change the version, status, or policy of this draft, and the Chinese text controls in case of any discrepancy.

Document ID: `OGOP-SPEC-COMMERCE-0001`. Version: `0.1-draft.5`. Date: 2026-09-16.

Status: versioned design draft for commerce rules. The accepted principles for primary purchases, fees, and revenue shares are carried forward here; engineering mappings remain to be encoded and validated. “MUST” denotes a requirement within the scope of this draft; it does not mean that every engineering choice has been approved as a protocol decision, nor does it mean that a production API, contract, or Core v0.2 extension has been delivered.

This version corrects ambiguity in the smallest-unit example in §5.3.4 (Issue #6) without changing the formula, rates, or policy in DEC-0028. The [Documentation Map](../DOCUMENTATION_MAP.md#english) explains the relationships among documents; see [Naming 1.0](naming.md#english) for naming and compatibility declarations.

**How to read this document.** §2 defines ordinary primary-purchase refunds and transfer eligibility; §§3–4 explain the separation between funding facts and License authority; §5 is the decision point for fees and the primary-purchase basis; §6 handles primary-purchase gifts separately. §8 summarizes parameters and mappings that have not yet been fixed. Explanatory tables are provided to check the body text; they do not create new states, fields, or error codes.

### 1. Layers and Terminology

| Layer | Responsibility here | Version boundary |
|---|---|---|
| Whitepaper | Explain the relationship among primary purchase, settlement, optional after-sale arrangements, and participant value | Explanatory text |
| Core Specification | Owner authority, Transfer, Burn/Redeem, device authorization, and migration | v0.2 retains its original meaning; extensions not yet in the current Core appear in the [follow-up proposal](../proposals/core-next.md) |
| Commerce Adapter Specification | Original orders, ordinary primary-purchase refunds, primary-purchase gifts, fees and allowances, funding performance, and reconciliation | This draft |
| Marketplace Profile | Minimum guarantees for secondary-transaction settlement, payment reference flows, and optional returns | The [marketplace draft](marketplace.md#english) reuses the funding rules in this document |
| Implementation plan | Interface gaps, pilot sequence, and acceptance conditions still to be implemented | [Implementation and Acceptance Plan](../implementation/commerce-marketplace-plan.md) |

**Primary Refund** is the ordinary primary-purchase refund flow between the original player and the issuer or primary store. **Secondary Settlement Protection** is performance protection for a transaction between a buyer and the current License Owner or marketplace. **Secondary Return Policy** is an optional return arrangement after a trade has completed. Neither of the latter two inherits eligibility for the ordinary primary-purchase refund on the original order.

`REFUND_PENDING` indicates only a currently valid processing restriction for an ordinary primary-purchase refund authorized by the current Owner; it does not replace Core's `ACTIVE / BURNED / MIGRATED`. A later version's ordinary transfers use sale, gift, or allowance-exempt gift; existing `OPEN_TRANSFER` is not reinterpreted retroactively. `SETTLED` in a payment record and `SETTLED` in a marketplace transaction are separate records and are validated separately. A pending-acceptance order for a primary-purchase gift is also not the same as the processing state for an ordinary Owner refund.

### 2. Primary-Purchase Refunds and Transfer Eligibility

#### 2.1 Pre-Purchase Commitments

A product/version commits to an official release time and a secondary-resale opening time; the latter MAY be derived by adding a fixed waiting period to the former. The baseline is not the License mint time and MUST NOT be postponed unilaterally by the issuer after sale. The version uses a stable identity; renaming or reissuing records does not reset the period for the same License.

The original order separately commits to an application window for ordinary primary-purchase refunds and to limited processing rules. A processing deadline MAY be determined for each valid application, but it MUST be bounded by the latest processing limit fixed in advance by the original order. Repeated applications, retries, or delayed handling by the store do not extend that limit. After the ordinary window expires, the path exits naturally when no valid application exists; an authorized application MAY continue until its own deadline. Exit of the issuer or store does not change these times.

The explanatory eligibility test for an ordinary player-to-player Transfer is:

```text
Core validity and disposition authority are satisfied
AND the product has reached the resale opening time
AND the original order's ordinary primary-purchase refund path has exited
AND no valid Owner refund-processing restriction exists
```

This is not a new wire field or an interface that writes banking state into Core. Time intervals follow Core's left-closed, right-open rule: no new ordinary application is accepted when the window ends, and the restriction expires when the processing period ends. Natural exit requires no store signature. During the restriction, Owner identity, device authorization, and normal use are retained.

#### 2.2 Owner Intent and Limited Restrictions

The current Owner explicitly authorizes refund intent within the application window; an adapter MAY submit it on the Owner's behalf. Chain execution that supports this extension MUST validate `license_ref`, both current epochs, the management nonce, the referenced refund commitment, the operation, and the deadline. Signature and consumption mechanisms follow the management-operation rules of the corresponding Core version. Wallets separately explain “apply and temporarily restrict transfer” and “authorize final Burn/Redeem”; the former MUST NOT be interpreted as unlimited disposition authority.

Registering refund intent or actively terminating it does not by itself change the Owner or either epoch. An actual Transfer or Burn/Redeem still performs Core's complete state update. Active termination by the Owner consumes a nonce under management authorization; natural expiration is derived from public state and time and requires no store unfreeze transaction.

After the current refund application is canceled, rejected, or definitively failed, the current Owner MAY sign a termination of this restriction. Cancellation is the Owner's explicit withdrawal of that protocol refund intent and requires no store approval. Terminating an individual application restriction does not mean that the original order's refund window ends early. After termination, the product opening time and original-order window are checked again. A new application while the window remains open is still subject to the original order's processing limit; terminated applications, expired authorizations, and late messages remain invalid. Customer-service `OPEN/PENDING`, a payment dispute, or an issuer notice does not constitute Owner authorization.

#### 2.3 Completion and Races

Complete performance of an ordinary primary-purchase refund MUST include both confirmation that funds were actually returned and final confirmation of Burn/Redeem authorized by the current Owner. The latter places the License in `BURNED`; the `token_id` remains non-reusable. Transferring back to a store address is still a Transfer and differs from destruction.

Authorization executes only while its deadline and corresponding refund application remain valid. Active termination of the restriction MUST also invalidate any unexecuted disposition authorization for that application; late authorization cannot destroy a License after the restriction has exited. Transfer, intent registration, termination, and Burn are checked in the deterministic order of the selected chain, and failure does not consume valid state. Exact fields, replay handling, and error priority are defined in a later Core extension.

In a non-atomic refund, withdrawal of the protocol application by the Owner or expiration of the restriction does not prove that an in-flight payment has been canceled and does not extinguish any funding-performance obligation that has another basis. When payment has been submitted or its result is unknown, the adapter continues querying and reconciling. `UNKNOWN` is not by itself definitive failure and does not automatically terminate the application. When the Owner chooses to withdraw, the protocol restriction is still terminated under §2.2; confirmation by the payment service provider that the payment was withdrawn is not a condition for the store to continue freezing the License. The adapter separately records funds returned while Burn is incomplete, unknown results, late payments, and unrecovered losses. Those facts do not restore the restriction and do not create disposition authority over a downstream Owner.

#### 2.4 Resale, Gifts, Recovery, and Migration

All ordinary transfer entry points use the same eligibility test and complete as a sale, gift, or allowance-exempt gift. Native transfer, operator, batched calls, and self-transfer do not become bypasses; recovery and migration use explicitly defined exception mappings. A mutable order response from an adapter is insufficient to enforce a global constraint, so these eligibility facts MUST be incorporated into verifiable state in a later version. The fixed fields and [112 model cases](../validation/core-v0.2/scope.md) of existing v0.2 do not cover them, and mandatory new policy is not imposed retroactively on issued Licenses.

After an ordinary transfer, the original-order path remains closed; A→B→A, a secondary return, or relisting does not restore it. A gift MAY have no secondary-sale order, but it is not an entry point for bypassing transfer eligibility. A License issued for free with no ordinary primary-purchase refund commitment MUST explicitly record that fact in its issuance record and still comply with the committed product resale time.

Same-address account recovery is handled under the account-security model and uses explicit `RevokeAll` when necessary; recovery to a different address MUST use a mapping that preserves the constraints. Recovery and migration both consume the allowance in §5 and do not thereby become sales. Migration preserves product policy, original-sale provenance, gift relationships, remaining constraints, and closure records; it does not recompute the starting point. A migration path that cannot carry these facts does not support this extension. The protocol does not promise recovery after complete key loss; real-world eligibility to inherit is determined separately by applicable law.

### 3. Funding Records and Other Remedies

Sections 2–4 of the existing [refund and dispute research model](../research/p1-2026-09-06/refund-state-machine.md) retain detailed state axes for orders, payments, requests and remedies, card disputes, refund execution, Licenses, and recovery. RF-01 through RF-18 in that model are manually reviewed cases. This document supplements them with the later ordinary primary-purchase window rules; it does not relabel historical cases as execution results under the new rules.

| Validation target | Candidate requirement |
|---|---|
| Payments and refunds | Use actual channel confirmation and funding entries as evidence; record submission of a request separately from actual success |
| Idempotency and duplication | Use a stable key for payment instructions; retries query the original instruction; duplicate notifications are deduplicated |
| Cross-case reconciliation | Even across different `claim_id` values, reconcile refunded amounts and dispute debits against the original `payment_id`; record the basis for independent compensation separately |
| Unknown results | Retain the original instruction and query records; before the result is established, do not issue another instruction for the same amount or display success |
| Late or duplicate movement of funds | Account for it truthfully and initiate compensation or an appeal while keeping License authority independent |
| Limited time periods | Display the processing limit, funds-return period, responsibility for delay, and contact/review path externally |

Contractual remedies, revocation, nondelivery, nonconformity, chargebacks, and other remedies outside ordinary primary-purchase refunds are evaluated according to the claimant's contractual standing, the facts, and applicable law. Owner identity and payer identity are validated separately. Closing the ordinary OGOP path does not shorten a statutory period, prejudge whether another claim is valid, or universally make on-chain recovery a precondition for a refund due under law. Designated legal sources and review limitations appear in the [legal research](../research/p1-2026-09-06/legal-scope.md).

A dispute by the original payer does not automatically freeze, Burn, or roll back a downstream License. Voluntary multiparty recovery MUST identify, transaction by transaction, the contract, payer and payee, amount, and current Owner's disposition authorization. If a downstream party refuses, the unrecovered risk remains. Commercial losses are allocated among the actual contracting parties and cannot be shifted by default to OGO or downstream holders.

### 4. Shared Interface Boundary with the Secondary Marketplace

In its own transaction record, the marketplace references payment evidence, License-transfer evidence, the terms version accepted by both parties, and settlement responsibility. Core does not accept PSP webhooks, card-dispute status, internal store-review results, or payment “finality” proofs to determine runtime eligibility.

This draft does not add an atomic Core payment interface. A deployment-specific `ChainProfile` MUST provide a composable Transfer mapping with determinable failure, and a concrete marketplace contract composes the funding and License operations in an outer layer. If a deployment cannot place both legs in the same transaction, it can declare only a validated non-atomic mode and MUST NOT present it as the atomic reference flow.

Closure of secondary-transaction states, funding safeguards, optional returns, and disclosure requirements are governed by the [Marketplace Profile](marketplace.md#english). Publication of complete field encodings, payment-channel mappings, real custody arrangements, and compatibility tests is follow-up implementation work.

### 5. Revenue Shares, Gift Fees, and Wallet Allowances

#### 5.1 Confirmed Fee Constraints

##### 5.1.1 Transaction Price, Fee Categories, and Commitments

The developer decides whether to charge and MAY set the charge to zero. The License transaction price `S` for a secondary sale already includes the developer share `D`. The share is allocated from within `S` and is not added to the buyer-facing License price. Marketplace service fees for the buyer and seller, Gas/network execution fees, and collected taxes are itemized separately; none increases or decreases `S`. Direct P2P has no mandatory marketplace fee. A DEX, CEX, store, or brokerage service charges under disclosed terms only when it is actually used; its commission, LP/interface fee, relayer service fee, and actual network execution fee are accounted for separately.

The minimum fee uses a per-License primary-purchase basis and is subject to a proportional cap based on the current transaction price. The retail price of 330 ml Coca-Cola is withdrawn as a normative threshold. Everyday low-value purchases MAY be used only to explain policy intent and do not participate in fee-validity determinations. The percentage, basis rules, minimum-fee factor, cap, and applicable asset are disclosed and committed before the primary purchase. See §5.3 for the exact calculation.

The developer-share cap applies to `D` itself, not to the aggregate of all fees. A gift has no sale price `S`, so the sale formula in this section does not apply. A separate cap for gift fees remains to be defined; it does not reuse the withdrawn goods-price reference and does not independently authorize unlimited fees.

##### 5.1.2 Fee Reduction and Payment Availability

Developers are permitted to reduce or waive fees through a contract adjustment. A candidate implementation SHOULD validate that the adjustment reduces fees and retain a version record. This does not authorize a price increase for an existing License, expansion of recovery rights, or a change to the gift period. A transfer MUST remain able to proceed when the payment address is unavailable; a validated implementation such as claimable-share accounting MAY be used. The profile defines specific funding safeguards and payment recovery; online signature by the payee is not a condition of transfer.

##### 5.1.3 Fully Funded Allocation and Protection of Beneficial Rights

**Delivery criterion for a claimable share.** The first MVP includes a fully funded, claimable mode for developer shares: the same sale transaction actually transfers the payment asset corresponding to `D` into a claim contract and binds a determinate beneficial right to the developer beneficiary committed at the primary purchase and to this order. The developer share is considered allocated only if the full amount of assets has been deposited, available balance covers all outstanding unclaimed liabilities, and the beneficial-right record succeeds. If any condition is not satisfied, payment, seller receipt, License transfer, and the share record all roll back together. A database balance, event, or unfunded receivable alone does not satisfy the delivery criterion. When `D=0`, no fictitious payable is created.

Claim assets MUST be segregated from marketplace operating funds and MUST NOT be pledged twice, misappropriated, or subject to arbitrary cancellation, beneficiary rewriting, or withdrawal by the marketplace, seller, or administrator. Contract upgrades MUST NOT bypass these constraints. A failed claim preserves the original balance and beneficial right; it does not roll back an already settled License or block other transactions that satisfy the conditions. The developer need not participate online in a sale. It MAY later claim to a designated address under authorization from the beneficiary committed in advance. A used claim authorization MUST NOT be replayed, and a successful claim can reduce the corresponding balance only once. If the beneficiary loses all effective means of authorization, recovery or immediate withdrawal is not guaranteed; this does not grant the marketplace authority to reallocate the funds.

##### 5.1.4 Allocation, Withdrawal, and Sale Completion

Interfaces and reconciliation distinguish “share allocated/claimable” from “withdrawn/received.” Once the criterion above is satisfied, the former MAY settle with the overall sale, but MUST NOT be displayed as if an external wallet had already received the funds. In the first version, the seller MUST still actually receive the agreed net amount in the delivery transaction; a claimable balance cannot replace seller payment without an explicit rule and seller confirmation. If the supported asset itself is paused, frozen, or cannot be delivered to the claim contract, the whole transaction MAY still fail. Fault tolerance for a payment address does not mean unconditional availability of the asset or network.

In a same-chain sale, price allocation, the developer share, and License transfer execute or roll back as a whole. Non-atomic channels such as fiat MUST include the corresponding share in safeguards and reconciliation and execute transfer after the disclosed funding conditions are satisfied; PSP callbacks are not incorporated into ordinary runtime eligibility decisions.

#### 5.2 Allowances

Allowances are wallet-based and granted periodically. They MAY be used for P2P gifts and ordinary recovery or migration; a sale cannot consume an allowance to exempt the developer share. Gas is paid separately. Recovery of a gift does not refund a paid gift fee or a consumed allowance. The allowance and exemption belong to the “party required to pay Gas,” and ordinary self-funded transactions are accounted for on that basis. Sponsored, relayed, and multistep transactions MUST explicitly identify the true entitled party; they cannot assume free Gas or automatically consume the relayer's allowance.

The grant period, quantity, accumulation, expiration, cross-game scope, and eligibility conditions for new wallets remain configurable. Before use, a concrete profile publishes the parameters, rules version, and effective scope. Handling and limits for multi-wallet claims must also be disclosed without claiming that a wallet is equivalent to a unique natural person. Charging or execution when allowances are insufficient for recovery/migration remains to be defined; this draft does not independently promise unlimited free recovery.

A custodial wallet MAY allow the custodian to account internally for its users and MUST identify the party responsible for the ledger, Gas attribution, and usage records. An internal-account allowance is not a fact directly validated by Core. How a custodial allowance corresponds to on-chain execution and how users exit custody are matters for a custody profile and implementation work.

#### 5.3 Primary-Purchase Basis, Calculation, and Allocation

##### 5.3.1 Variables and Fee Function

The following are approved design rules; field encoding and contract implementation remain to be delivered.

| Symbol | Definition |
|---|---|
| S | License transaction price for this secondary sale, including the developer share |
| B | Actual transaction amount allocated to the License itself when that License was first purchased, excluding separately stated taxes, Gas, and service fees |
| r | Sale-share rate committed at the primary purchase |
| f | Minimum-fee factor committed at the primary purchase, relative to B |
| c | Cap on the developer share as a portion of this transaction's S, satisfying 0 ≤ r ≤ c ≤ 0.50 |

```text
D = min(c × S, max(r × S, f × B))
```

`f` MUST be nonnegative and is subject to the cap published by the applicable compatible profile. The first MVP's fee demonstration uses an experimental `f=2%` configuration and also covers zero-fee and fee-reduction scenarios; it does not publish a general cap on `f`. The 2% value is not a default charge or a market-validated protocol standard. When the developer waives the share completely, `r=f=0`. `c=50%` is the maximum permitted value, not a default rate; a concrete configuration MAY be lower.

##### 5.3.2 Origin and Binding of the Primary-Purchase Basis

`B` stores an amount and an asset identifier. An on-chain asset is identified by at least its chain, contract address, and precision; a name or stablecoin peg alone is insufficient. A discounted purchase uses the discounted amount actually paid. A paid primary-purchase gift uses the License price paid by the giver. A free issuance explicitly records `B=0`; a later transaction MAY still charge according to `r`. A bundled primary purchase MUST disclose the allocation to each License before payment and make the sum equal the total package License price. The allocation order for a smallest-unit remainder MUST also be disclosed in advance and retained. The MVP does not support bundles for now.

**Submission, confirmation, and validation of a same-chain primary purchase.** The issuer or its authorized primary seller submits an issuance-authorized quote that states a unique order, product, recipient, payment asset and precision, License price, separately stated fees, fee-terms version, and deadline. Before payment, the payer MUST confirm the same quote and its `B`; submission of the transaction by an agent does not replace quote authorization or the payer's confirmation. Both quote and confirmation bind to a specific chain and settlement deployment and cannot be replayed across deployments.

The primary-purchase settlement contract obtains the License price from the confirmed quote, validates that actual movement and allocation of the payment asset match, and establishes `B` from that License price. It does not accept a separate, unconfirmed `B` supplied by the caller. In the first version's same-asset, unbundled P2P primary purchase, `B` equals the License price actually delivered in the transaction. A zero amount can be produced only by an explicit free-issuance record; payment failure cannot be recorded as `B=0`.

The same primary-purchase transaction MUST complete delivery of funds, License issuance, consumption of the unique order, and binding of the order, License, payer/recipient, asset, `B`, and fee terms in a manner that cannot be arbitrarily rewritten. Any failure rolls back all steps. A duplicate order MUST NOT issue another License or write another basis. A later sale reads `B` from this committed record; a mutable store interface or secondary seller cannot override it. Record encoding, signature format, and storage mapping are fixed and tested before implementation; credentials and reconciliation responsibilities for other payment channels are defined separately in later profiles. This validation ensures consistency between a quote and payment within the protocol; it does not prove the absence of off-chain rebates, supplemental payments, or related-party arrangements.

##### 5.3.3 Basis Inheritance and Applicable Assets

A secondary sale, gift, ordinary recovery, or migration inherits the original `B` and does not reset it to the current transaction price. A missing basis and `B=0` are different facts. When the basis is missing, it MUST NOT be replaced with a suggested retail price or presented as a free issuance; the current basis profile does not support such historical Licenses. A later evidentiary supplement or compatibility path MUST be specified separately and cannot retroactively increase the price for existing holders. A later refund or rebate is recorded separately and does not automatically rewrite committed `B`.

`S` and `B` MUST use the same pricing asset and smallest unit. The first MVP supports only use of the same test asset for primary purchase and resale. Fixing a unit of value at primary purchase does not eliminate the need for conversion in a later exchange settlement. Cross-currency, cross-asset, and multi-asset basis tables are reserved for later profiles and cannot perform implicit conversion by name, face value, or current market price.

##### 5.3.4 Integer Calculation and Rounding

Amounts use smallest-unit integers, and rates use integer basis points with denominator `Q=10000`. Let `R`, `F`, and `C` be the basis-point values for `r`, `f`, and `c`, respectively. Then `0 ≤ R ≤ C ≤ 5000`, `F ≥ 0`; the experimental value is `F=200`. The calculation is:

```text
P = floor(S × R / Q)
L = floor(B × F / Q)
K = floor(S × C / Q)
D = min(K, max(P, L))
```

The implementation MUST use overflow-free integer multiplication and division. Each term is rounded down. The remainder stays in the seller's proceeds; floating-point calculation MUST NOT be used, and `K` MUST NOT be exceeded to make up a smallest unit. The sale entry point requires `S>0`; `S=0` SHOULD use the corresponding gift path and does not gain unconditional transfer based on a zero price. A very small positive price MAY produce `D=0`; this results from discrete amounts and the proportional cap. When `B=100` smallest units, `R=1000`, `F=200`, and `C=5000`, `L=2`; `S` values of 80, 20, 5, and 1 smallest units produce `D` values of 8, 2, 2, and 0 smallest units. When `S=1`, `K=floor(0.5)=0`; half of a smallest unit cannot be paid.

<!-- arithmetic:smallest-unit -->
| Smallest-unit S | Smallest-unit B | R | F | C | P | L | K | Smallest-unit D |
|---|---|---|---|---|---|---|---|---|
| 80 | 100 | 1000 | 200 | 5000 | 8 | 2 | 40 | 8 |
| 20 | 100 | 1000 | 200 | 5000 | 2 | 2 | 10 | 2 |
| 5 | 100 | 1000 | 200 | 5000 | 0 | 2 | 2 | 2 |
| 1 | 100 | 1000 | 200 | 5000 | 0 | 2 | 0 | 0 |
<!-- /arithmetic:smallest-unit -->

**Display-unit explanation (informative).** The amounts displayed below are presented separately and MUST NOT be mixed with the smallest-unit integers above. For illustration with the same asset at two decimal places, `B=100.00` corresponds to 10000 smallest units; `R=1000`, `F=200`, `C=5000`, and `L=200`. The term-by-term calculation follows. This does not require protocol assets to use two decimal places.

<!-- arithmetic:display -->
| Display price S | Smallest-unit S | P | K | Smallest-unit D | Display share D |
|---|---|---|---|---|---|
| 80.00 | 8000 | 800 | 4000 | 800 | 8.00 |
| 20.00 | 2000 | 200 | 1000 | 200 | 2.00 |
| 5.00 | 500 | 50 | 250 | 200 | 2.00 |
| 1.00 | 100 | 10 | 50 | 50 | 0.50 |
| 0.01 | 1 | 0 | 0 | 0 | 0.00 |

<!-- /arithmetic:display -->

The last row and CF-03 both use `S=1` smallest unit; CF-01 uses the `B=100` smallest-unit integer table above. The display table instead calculates with `B=10000`; display share `0.50` MUST NOT be written as smallest-unit share `0.5`. These tables work through the formula; they are not Commerce contract validation.

##### 5.3.5 Buyer and Seller Cash Flows and Service Fees

Let `Mb` and `Ms` be the buyer and seller service fees, respectively. Both MUST be nonnegative and confirmed by the corresponding party:

```text
Buyer pays = S + Mb + separately stated taxes and Gas
Seller receives (before separately stated taxes and Gas) = S − D − Ms
Developer receives = D
Marketplace receives = Mb + Ms
```

`D+Ms≤S` MUST hold, and the minimum net proceeds signed by the seller and maximum payment authorized by the buyer MUST be validated. Taxes and network fees are reconciled separately according to the party that actually bears them. In P2P, `Mb=Ms=0`. For example, when `S=100` and `D=10`, the seller receives 90 and the developer receives 10 from the License price. Deducting a marketplace fee from `S` before calculating `D` does not conform to this rule.

##### 5.3.6 Scope of What the Formula Establishes

The formula's minimum fee is truncated by `K`; as `S` approaches zero, `D` also approaches zero. It governs allocation of a declared transaction and does not prove the absence of underreported prices, off-chain supplemental payments, or disguised gifts. An ERC-2981 royalty query does not enforce payment and requires a rate independent of sale price, while the interface does not identify the settlement asset. This basis formula MUST use a Commerce interface with explicit asset units and cannot be claimed to be fully expressed directly by ERC-2981. [ERC-2981](https://eips.ethereum.org/EIPS/eip-2981).

### 6. Primary-Purchase Gifts

#### 6.1 Purchase and Exit Before Acceptance

The giver MUST be the payer. The recipient address is designated at purchase, and delivery is directed to the recipient rather than first issuing to the giver and disguising the transaction as a secondary gift. Before the recipient explicitly accepts, the system distinguishes a pending-acceptance gift from a License for which ordinary disposition authority has been acquired. If the gift remains unaccepted for thirty days, it is automatically refunded and the corresponding License is canceled under the terms committed in advance, with funds returned to the payer account. The exact event from which the thirty days begins MUST be specified in the final order rules; the current draft does not choose among payment, issuance, or notification time.

At payment, the automatic-exit conditions, funds-return path, and basis for License disposition MUST be committed. A candidate implementation MAY use restricted claimable issuance or another arrangement authorized in advance, but the token-custody/minting point has not yet been selected. If no token has been minted, issuance is canceled. If a token has been created, there MUST be a cancellation basis limited at purchase; timeout cannot be interpreted as granting the store arbitrary Burn authority. The final design MUST prevent acceptance and timeout cancellation from both succeeding and MUST block late issuance for a canceled order.

An on-chain asset MAY use a contract to execute the automatic flow. Movement of funds through channels such as PayPal or Stripe is submitted and validated by the adapter. On-chain and funding terminal states are confirmed separately; unknown results, timeouts, and duplicate notifications are reconciled under §3. “Automatic” means an execution arrangement after conditions are determined; it does not mean that a smart contract wakes itself or can directly control a bank account. An execution service MAY be run by a third party, but its authority remains limited to public conditions.

#### 6.2 Boundary Between Active Return and Ordinary Refund

A confirmed recipient MAY actively return the gift to the giver or wait for the automatic refund. It remains unresolved, however, whether “return” means a rejection request or transfer of the token back, whether it applies to an accepted gift, what waiting period applies, and how it relates to the ordinary primary-purchase window. These matters are design decisions still pending. They do not grant the giver a unilateral recovery right over an accepted gift and do not directly apply the three-to-fourteen-day rule for secondary gifts.

After acceptance, an ordinary primary-purchase refund continues to follow the principles of explicit authorization by the current Owner and a limited period. Any later design MUST explain how the giver's payer identity and the recipient's License control participate together. Returning funds to the payer account does not mean that the payer automatically acquires authority to destroy the current Owner's License. A downstream resale does not reopen the ordinary refund for the original order.

### 7. Pre-Purchase Disclosure and Implementation Responsibility

A product and marketplace MUST provide a storable rules version before purchase that includes at least server dependencies, primary-purchase refund conditions, resale opening time, revenue shares and minimum fees, the gift-revocation period, offline-validation limitations, and any optional marketplace return policy. A primary-purchase gift separately states its acceptance and automatic-exit conditions. Common requirements are defined by the specification; interface organization and language presentation are implemented by the store/wallet.

Payment integration, tax handling, storage and download services, custodial wallets, and execution services are provided by the ecosystem. An open implementation does not grant freedom to change a product's committed conditions or add an administrator freeze right. Interoperability matters not yet determined MUST be truthfully marked unsupported until they are fixed and validated in the corresponding profile.

### 8. Validation Order and Open Scope

#### 8.1 Validate Authorization, Funds, and License Separately

The following table is a reading summary of §§2, 5, and 6. A successful query, database state, or single event cannot replace validation of the combined conditions in the body text.

| Flow | Authorization and basis | Completion facts and boundary |
|---|---|---|
| Ordinary primary-purchase refund | Limited intent of the current Owner; final disposition has separate Owner authorization | Both funds return and final Burn/Redeem confirmation are present; withdrawal of the restriction and cancellation of an in-flight payment are handled separately (§§2.2–2.3) |
| Same-chain primary-purchase basis | Quote from issuer/authorized seller, payer confirmation, and actual asset validation | Funds, issuance, order consumption, and `B` binding complete in the same transaction; payment failure is not free issuance (§5.3.2) |
| Secondary-sale developer share | Original fee commitment, inherited `B`, current `S`, and both parties' cash-flow limits | Same-chain delivery completes or rolls back as a whole; claimable allocation is recognized from fully funded assets and beneficial rights, while the seller still actually receives payment (§5.1, §5.3) |
| Developer claim | Authorization from the beneficiary committed in advance | A successful claim reduces the corresponding balance only once; failure preserves the right and cannot cancel an already settled sale (§§5.1.3–5.1.4) |
| Primary-purchase gift exit | Limited automatic-exit arrangement committed before purchase | The direction of refund and cancellation after thirty days without acceptance is fixed; the starting event, custody/issuance, and active-return path remain unresolved (§6) |

#### 8.2 Matters Not Yet Fixed

| Responsible section | Existing boundary | Work remaining |
|---|---|---|
| §§2, 4 | Owner intent, limited restrictions, refund closure, and non-retroactivity | New Core fields, encoding, error priority, on-chain mapping, and validation of real races |
| §3 | The funding rail is independent from License disposition | Fields, evidence, reconciliation, and actual responsibility arrangements for each channel; the research model does not replace these deliverables |
| §§5.1, 5.3 | DEC-0028's `S`/`B`, integer formula, quote validation, fully funded allocation, and protection of beneficial rights | Concrete contracts, supported assets, and executable CF scenarios; general cap on `f`, cross-asset `B`, complex bundles, and the gift-fee cap |
| §5.2 | Wallet allowances, no sale exemption, allowance consumption for recovery/migration, and Gas attribution | Grant parameters, attribution for sponsored/multistep flows, custody mapping, and the recovery/migration path when allowances are insufficient |
| §6 | Same payer/giver, designated recipient, and automatic exit before acceptance | Thirty-day starting event, acceptance/cancellation race, meaning of active return, and custody/minting point |

This table lists gaps. It does not replace the sections that own them and does not fill an unselected parameter with a default value. Planned acceptance scenarios appear separately in the [Implementation and Acceptance Plan](../implementation/commerce-marketplace-plan.md); the plan does not mean that they have been executed successfully.

### 9. Version History

| Version | Date | Nature of revision |
|---|---|---|
| 0.1-draft.5 | 2026-09-16 | Correction of the smallest-unit example; alignment of CF-01 and CF-03; formula and economic policy unchanged |
| 0.1-draft.4 | 2026-09-15 | Editorial revision; retained the body provisions of draft.3, split the fee sections, and added unit calculations, authorization/result validation, and an open-items index; no new protocol decision |
| 0.1-draft.3 | 2026-09-14 | Incorporated DEC-0028's validation of the actual primary-purchase quote/`B` and the fully funded claimable criterion; related implementation scope is managed by DEC-0029 and the MVP document |

Earlier versions and line-by-line changes are preserved in Git history. This table does not retroactively record approval for earlier engineering choices. An increase in document version does not mean that encoding is frozen or that an implementation has passed acceptance.
