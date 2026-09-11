# OGOP 商业适配器退款与争议状态模型

文档 ID：`OGOP-MODEL-COMMERCE-0001`。版本：`0.1-draft.1`。日期：2026-09-06。

状态：`OGOP-TASK-0003` 的设计交付。以下为工程与运营模型，不是已冻结合同条款、生产 API 或自动法律裁判器。[法律事实及适用边界](legal-scope.md) 与 [Core v0.2](../../specification/core-v0.2.md) 是输入约束。

后续版本说明（2026-09-09）：本文保留原始研究状态及 18 条人工场景。新的普通首购窗口与 Owner 有限限制见 [Commerce Adapter 草案](../../specification/commerce-adapter-v0.1.md)，二级成交及可选退货见 [Marketplace Profile](../../specification/marketplace-profile-v0.1.md)。下文 ClaimReceived 的“不冻结”指仅收到请求本身；后续扩展的普通首购限制另外需要 Owner 明确授权。Alice→Bob→Carol 等历史案例在后续设计下须先满足转让资格；转售后的请求属于独立合同／法律／支付救济，不重开普通首购通道。

2026-09-10 版本补充：[后续 Core 扩展要求](../../specification/core-next-requirements.md)另列三类普通转移与附条件赠与。下文 R7 的直接转让能力描述 v0.2，不是新版本的绕过入口；R2／R3 不应被用来声称首购待领取礼物的自动退出已实现，后者的事先授权与发行时点待 Commerce 第 6 节明确。历史研究与 RF 案例保持原义，不计入新赠与或收费验证结果。

## 1. 不变量

| ID | 必须保持的性质 |
|---|---|
| R1 | 付款、争议、退款债务、许可证和回收状态分别记录；不得用一个 `refunded` 布尔值代替 |
| R2 | 最终 mint 后，支付服务商、商店或 OGO 均不因订单退款取得单方 Burn／回滚权限 |
| R3 | Burn/Redeem 只能按 Core 由当前 Owner 明确授权；绑定 action、license_ref、两个 epoch、next_action_nonce、deadline 和全部参数 |
| R4 | 退款请求人的合同资格不等于当前 Owner；既不因“已不是 Owner”一律拒绝法定请求，也不因“当前 Owner”自动承认其可取走原订单退款 |
| R5 | 若适用法要求退款且条件已成立，不得一律以先完成链上回收作为付款前置条件；记入独立追偿／未回收风险 |
| R6 | 转让／Burn 后旧本地 capability 的收敛与恶意主机限制沿用 Core；不能承诺退款成功即所有副本停止运行 |
| R7 | `OPEN_TRANSFER` 可绕过商业适配器；适配器不能暗中增加全局冻结或强制经过官方市场 |
| R8 | 金额、币种、支付渠道与已执行资金移动逐笔对账；请求重试和重复 webhook 不得被当成新款项 |
| R9 | 负面或未知事件不能伪装为成功；法律申诉、支付争议重开及链未最终确认均保留状态历史 |

R2／R3／R6／R7 来自现有 Core；其余是本次提出的商业流程约束。法律判断以适用法与证据为准，不由这些编号生成结论。

## 2. 最小记录与状态轴

| 记录 | 必要字段／状态 | 权威来源 |
|---|---|---|
| Order | order_id、卖方／MoR、付款人、合同版本、产品、金额（最小货币单位整数）、币种、交付项、适用法配置 | 合同与商业账本 |
| Payment | payment_id；PENDING / AUTHORIZED / CAPTURED / SETTLED / FAILED；单独的退款及争议分录 | PSP／银行确认及对账；SETTLED 不表示永不拒付 |
| Fulfillment | NOT_SUPPLIED / TEMPORARY / MINT_PENDING / FINAL_LICENSE / DELIVERY_FAILED；订单与 license_ref 绑定 | 交付记录和最终链事实；不把 mint 自动视为游戏内容全部供给 |
| Claim | claim_id、关联订单、请求人、类型、事实／证据、审查者、适用规则版本、due_at（含时区）、通知与申诉记录 | 法律／合同审查；请求类型见下文 |
| Claim decision | RECEIVED / REVIEWING / ENTITLED / DENIED / WITHDRAWN；重新审查保留旧决定 | 有权限的处理者；不是钱包余额检查 |
| Remedy | NONE / SUPPLY / REPAIR / PRICE_REDUCTION / TERMINATION_REFUND / GOODWILL；金额及履行状态 | 已确认的救济决定；同订单可有多个救济阶段 |
| Card dispute | NONE / OPEN / WON / LOST / REOPENED；WON／LOST 以被争议商户的应诉结果为视角；临时扣款与最终分录分别记录 | 实际 PSP／银行事件；不是法院对 token 权属的判定 |
| Refund execution | NOT_DUE / DUE / SUBMITTED / UNKNOWN / CONFIRMED / FAILED；reference、idempotency_key、资金分录 | PSP／银行结果；SUBMITTED 不等于到账确认 |
| License view | license_ref、owner、ownership_epoch、authorization_epoch、next_action_nonce、ACTIVE / BURNED / MIGRATED、最终证据 | Core 的选定链历史 |
| Recovery | NOT_REQUESTED / CONSENT_REQUESTED / AUTHORIZED / TX_PENDING / RECOVERED / REFUSED / STALE / UNAVAILABLE | 当前 Owner 授权与最终链结果；拒绝不自动关闭退款债务 |

Claim 类型至少区分 WITHDRAWAL、NON_DELIVERY、NONCONFORMITY、CHARGEBACK、GOODWILL。前四类不共享一个“购买后 N 天”判断。消费者撤回告知、明确同意、确认凭据和交付事实在商业系统保存，敏感个人材料不上链。

所有对外支付指令带稳定幂等键；不同 claim_id 仍须按同一 payment_id 对账，不能靠每案唯一键防止跨案双退。超出剩余可退价款的赔偿等必须作为有独立依据的分录，不得误标成重复货款退款。

## 3. 事件与转换

| 事件 | 前提与处理 | 资金结果 | License 结果 |
|---|---|---|---|
| PaymentCaptured | 记录支付结果；按已披露交付策略供给，不把支付最终性等同链最终性 | 收款分录 | 尚未 mint 则无 License；可进入临时 entitlement |
| FinalMintRequested / Confirmed | 防止重复订单铸造；等待链最终证据 | 不清除将来的退款／拒付风险 | 确认后 FINAL_LICENSE；此后无商店反悔开关 |
| ClaimReceived | 识别合同、请求人、类型、时效和证据；保存通知时间 | 暂不推定应退或已退 | 不冻结、不撤销 |
| RemedyDetermined | 人工或受审规则判断救济；记录理由、金额、期限及复核路径 | 成立则 DUE；不成立须可通知与复核 | 不自动变化 |
| Repair / PriceReduction | 按适用救济执行；减价不等同整个合同终止 | 修复记录或部分退款 | 原则上保留许可；若需不同商品处置则独立明确授权 |
| CurrentOwnerReturnConsent | 取得 R3 完整授权；执行时重新核对当前链状态 | 退款是否已到期单独判断 | 仅记录 AUTHORIZED，不提前显示 RECOVERED |
| BurnConfirmed | Owner 授权操作被最终确认；陈旧 epoch／nonce 拒绝 | 不证明资金已退 | BURNED；不得复用 token_id；旧离线能力仍受 Core 限制 |
| TransferToReturnAddressConfirmed | 当前 Owner 明确选择转回并完成 Transfer | 资金单独处理 | Owner 改为收回地址、epoch 更新；仍为 ACTIVE，不能显示为销毁 |
| RefundSubmitted / Confirmed | 校验应付额、既有贷记、渠道及幂等键；按真实结果更新 | SUBMITTED / UNKNOWN / CONFIRMED | 无自动变化 |
| DisputeOpened / Lost / Won | 更新争议及实际扣款／返还分录，重新对账 | 损失或恢复由实际结果决定 | 不赋予对任何持有人的自动撤销权 |
| ChainUnavailable / StaleConsent | 不伪造回收成功；需要新 Owner 授权时重新获取 | 已到期债务按适用规则履行，不默认暂停 | 保持链上的真实状态 |

一个支付平台无法与链实现原子交易。自愿商业回收可约定托管、报价期限和失败补救，但必须披露先付后收或先收后付的风险；本模型没有声称跨系统原子退款已经实现。

## 4. 两条主要流程

```text
请求 → 确认合同与适用规则 → 判定救济
                              ├─ 供给／修复 → 记录结果 → 必要时再判定
                              ├─ 不成立 → 告知理由／复核
                              └─ 应退 → 资金对账 → 发起 → 确认／失败／未知

独立回收轨道：当前 Owner 同意 → 域／epoch／nonce 检查 → 交易 → 最终确认
                         └─ 拒绝／转走／链停摆 → 未回收与责任处理
```

**法定或已成立合同退款**：先确定请求资格和救济，而不是用持有 token 代替。应退金额、期限与方式来自具体适用规则。回收无法完成时，保留对义务人的停止使用要求、争议与追偿记录；不能据此静默烧毁下游 License。

**纯自愿回购／善意商业退款**：在没有被排除的强制权利前提下，可以把当前 Owner 的自愿转回／销毁作为明确条件。该回购是独立协议，不应冒充对所有消费者法定退款的统一流程。

## 5. Alice → Bob → Carol 的上游争议

假设商店 S 向 Alice 销售并最终 mint；Alice 转给 Bob，Bob 再转给 Carol。各次交易可能有不同合同与付款渠道。

1. Alice 对 S 的原订单发起拒付：S 的支付系统处理该订单的证据、扣款与申诉；Carol 仍是 Core 当前 Owner。银行结果不构成 Carol 的 Burn 签名。
2. Alice 的法定退款请求是否成立，取决于其合同、事实与适用法；已转售的事实必须纳入审查，不能预设必然获退或必然丧失全部请求。
3. 若请求成立且退款到期，S／MoR 按实际责任关系退款。是否能向 Alice 追偿、要求停止使用或安排多方回收另行处理。
4. 若 Carol 自愿参加回收，需新的明确协议：谁向谁付款、Bob 与 Alice 是否各自解约、Carol 授权转回还是销毁。不能用 Alice 的旧签名处分 Carol 的资产。
5. 若 Carol 拒绝，记录未回收风险。拟议的发行方直接继受授权应避免普通上游付款争议使下游许可自动终止；其法律效力及例外须经审查。

这会留下真实商业损失。`OPEN_TRANSFER`、不可单方回收和可逆支付组合在一起，本就无法保证每笔交易无损。应由已签约的卖方、MoR、市场和支付服务商分配风险，而不是默认由 OGO、发行方或 Carol 承担。

## 6. 18 条人工模型案例

以下是条件化预期，用于审阅状态分离；不是对虚构事实作法律裁判，也未实现为可执行测试。

| ID | 输入／事件 | 预期资金与案件状态 | 预期许可证／回收状态 |
|---|---|---|---|
| RF-01 | 已付款但游戏未供给；经适用规则确认终止退款成立；未 mint | DUE → 实际退款确认 | 无 License；取消尚未执行的发行流程 |
| RF-02 | Alice 持有最终 License；有效撤回成立 | 按适用期限退款；独立请求回收 | Alice 明确同意并最终执行才 BURNED／转回；不因退款单方撤销 |
| RF-03 | 付费数字内容撤回例外全部要件有证据，适用法确认该撤回请求不成立 | 对该类型 DENIED 并说明理由；保留其他救济入口 | ACTIVE；不推导永久不可退款 |
| RF-04 | 超过普通撤回期但有重大不符合约定；确认终止成立 | TERMINATION_REFUND / DUE | 回收独立；不能按“过期”直接拒案 |
| RF-05 | 确认仅需减价，继续履行 | 部分退款确认 | ACTIVE，保留使用与转让 |
| RF-06 | Alice 发起拒付，商户应诉败诉且款项被扣回；Alice 仍持有 | LOST 与实际扣款分录；追偿另行判断 | ACTIVE；商店无自动 Burn 权 |
| RF-07 | Alice→Bob→Carol 后 Alice 拒付成功 | 原订单记损失、核对合同风险分担 | Carol ACTIVE；不级联撤销 |
| RF-08 | RF-07 后争议翻转，款项实际返还商户 | 保存旧分录和新返还分录；重新对账 | 无 License 变更；不得重复 mint |
| RF-09 | Alice 已转售；原订单退款请求是否成立尚不清楚 | REVIEWING，核对资格与转售事实；不预设结论 | 当前 Owner 不变 |
| RF-10 | 三方自愿解除各自交易，Carol 同意销毁 | 每个合同独立金额／付款人／收款人／确认；不能一次全标退款 | Carol 完整授权并最终确认后 BURNED |
| RF-11 | Carol 拒绝交回，但已确认 S 对 Alice 有到期退款义务 | DUE 不被 REFUSED 自动取消；退款、追偿分离 | ACTIVE，Recovery=REFUSED |
| RF-12 | Alice 签回收后先转给 Bob，旧回收请求到链上 | 不能称已回收；是否付款由独立债务决定 | epoch／Owner／nonce 不匹配，拒绝旧签名；Recovery=STALE |
| RF-13 | 退款请求超时结果未知，且消费者同时开卡争议 | UNKNOWN；查 PSP 稳定键与两条资金轨道，按期限处理并避免重复支付 | 无自动变更 |
| RF-14 | 相同退款确认 webhook 重复发送；随后收到争议扣款 | 第一确认只记一次；另记真实扣款，提交退款证据处理重复损失 | 无新 mint 或额外 Burn |
| RF-15 | 法定退款到期，链停止最终确认 | 按适用法完成退款或记真实失败及补救；不得伪造支付成功 | UNAVAILABLE／TX_PENDING；不标 RECOVERED |
| RF-16 | C2C 二手交易，Carol 要求从 S 获原订单退款 | 核对各方身份、合同及请求权；不自动继承 Alice 的全部请求 | 仅持币不自动取得原订单退款资格 |
| RF-17 | 钱包被盗或涉嫌错误／越权铸造 | 建立独立权利争议与责任审查，不把链记录当善意法律结论 | 不增加商店隐藏没收权限；依法处理的可行性与冲突另报 |
| RF-18 | 发行方停服或 DLC 不符合约定，基础游戏 License 仍在 | 按受影响交付项审查供给／救济，不能自动“一律无退款” | 不自动烧毁基础游戏；基础使用仍受真实文件／链／服务依赖限制 |

RF-13／14 不保证 PSP 绝不会重复扣款；它们要求准确记录、避免适配器重复发指令，并处理跨渠道争议。RF-10 即使各方同意也不是链与银行原子结算证明。

## 7. 实施前必须配置的内容

- 每个销售地、交易类别和责任主体对应的法律规则版本、证据要求、期限计算与复核人；
- PSP 签名验证、事件去重、幂等指令、账本对账和未知结果处理；具体接口另行设计；
- 临时 entitlement 到最终 mint 的披露、交付保障与未执行 mint 的竞态处理；
- 法定退款先到期而无法回收时的储备金、损失分摊和追偿能力；
- 接收／销毁授权的实际 wire profile、钱包展示、链最终性与真实合约验证；
- 对外明确：等待一个固定窗口不会消灭后续救济；商店不能保证收回所有已转售 License。

本次只完成研究和模型，不声称上述支付配置、资金保障或法律审核已经存在。
