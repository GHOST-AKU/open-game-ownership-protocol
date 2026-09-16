---
{
  "ogop": {
    "document_id": "OGOP-PROFILE-MVP-TRANSFER-0001",
    "component": "MVP Transfer",
    "version": "0.1-draft.1",
    "status": "Draft",
    "date": "2026-09-16",
    "maintainer": "Open Gaming Oasis (OGO)",
    "supersedes": [],
    "dependencies": [
      {
        "document_id": "OGOP-SPEC-CORE-0001",
        "version": "0.2-draft.1",
        "scope": "Runtime/state semantic reuse with explicit transfer replacement"
      },
      {
        "document_id": "OGOP-SPEC-COMMERCE-0001",
        "version": "0.1-draft.5",
        "scope": "Purchase basis and funded allocation"
      },
      {
        "document_id": "OGOP-PROFILE-MARKETPLACE-0001",
        "version": "0.1-draft.4",
        "scope": "Atomic settlement protection"
      }
    ],
    "role": "candidate-normative",
    "classification": "normative/candidate specification",
    "conformance_target": "New issuance; single-chain same-asset sales subset"
  }
}
---

# OGOP MVP Transfer Profile v0.1

文档 ID：`OGOP-PROFILE-MVP-TRANSFER-0001`。版本：`0.1-draft.1`。日期：2026-09-16。

状态：Draft／candidate normative，限单链、同一测试资产的销售子集。Maintained by Open Gaming Oasis (OGO)。依据 [DEC-0028／0029／0030](../DECISIONS.md)；术语及生命周期见[维护规则](document-lifecycle.md)。本文是可实施的语义映射，不是已冻结的签名字节规范、生产合约或已执行验证结果。

## 1. 适用范围与旧 Core 的边界

本 profile 仅适用于发行时明确选择本文准确版本及部署的**新 License**。它采用 [Core 0.2-draft.1](core-v0.2.md) 的所有权、设备授权、双 epoch、证据、派生和诚实客户端边界；仅将其通用 `OPEN_TRANSFER` 入口替换为本文件的销售交割入口，并增加首购承诺的可验证存储映射。这里的采用是逐项复用语义，**不是 Core v0.2 的完整符合性声明**。既有 v0.2 License、RightsManifest、域和 107 个案例不被重新解释。

部署 MUST 使用可区分的新 ChainProfile 身份并承诺本 profile ID／版本、链、注册表和结算代码身份。权利对象的扩展编码必须在该部署中独立标识；MUST NOT 向 v0.2 RightsManifest 偷加未知字段、把 `OPEN_TRANSFER` 写成销售专用策略，或让旧验证器将新对象误认成 v0.2。实现声明列出复用的 Core 章节和本 profile 的偏离范围。

首版只支持正常首购及二级销售。礼物、豁免、退款处置、恢复、迁移、继承、捆绑和跨资产路径不在本文定义；未支持入口 MUST 拒绝，不能退化成无条件转移。日常运行不读取订单、价格、资金余额或 PSP 状态。销售资格限制不冻结 Owner 的正常设备授权和运行权，也不产生管理员 Burn、回收或事后撤销成交的权限。

## 2. 发行时的首购记录

注册表 MUST 按完整 License 引用保存唯一 `PurchaseRecord`，或保存不可改写的记录承诺并提供可验证、可归档的完整记录。采用承诺时，结算必须核验记录内容与承诺，不能信任可变商店接口。下表是逻辑数据要求，不规定 ABI、JSON 字段拼写或签名序列化。

| 记录内容 | 绑定和验证要求 |
|---|---|
| profile 与部署 | 本 profile ID／版本、链、注册表、结算代码身份；与 License 引用及新 ChainProfile 一致 |
| 发行与订单 | 唯一首购订单标识、产品／版本、发行授权主体、付款人、接收方及 License；该订单只消费一次 |
| 实际基数 | 非负整数 B；资产的链、合约身份及精度；缺失记录不能视为 B=0 |
| 收费承诺 | 购前确认的费用条款版本／哈希、R／F／C 及开发者受益主体；承诺内容可取回并验证 |
| 转售资格 | 购前锁定的产品转售开放时间、该原订单普通退款窗口结束及最晚处理边界；不由 mint 时间重设 |
| 权利与运行 | 对应权利清单承诺；与 Owner 设备授权、离线政策所引用的对象保持一致 |

发行方或已获授权销售方提交有期限的报价；付款人确认**同一**部署、订单、产品、接收方、资产、许可价款、另列费用、B 和费用条款。授权过期、域不符、金额／条款被替换、订单已消费、发行授权无效时 MUST 拒绝。结算从已确认报价的实际许可价款取得 B，MUST NOT 接受独立覆盖 B 的参数。

首购在一个链事务内完成实际资金交付、发行、订单消费及上述记录绑定；任一步失败整体回滚。初始 Owner 为报价接收方，双 epoch 均为 1、管理 nonce 为 0，slots 初始化采用 Core §5.1。明确免费发行才能记录 B=0，支付失败不是免费发行。首版资产和另列费用按 [MVP 范围](mvp-scope.md) 披露，费用和运行政策在购前固定。

二级销售保留同一个首购记录及 B。开发者降费／免分成沿 Commerce §5.1.2，须核验购前条款指定的开发者降费授权、可验证版本历史及相对原承诺不加价的检查；销售订单绑定本次有效版本。降费不改写 B、原承诺或受益主体，不新增对既有 License 加价的权限。具体降费记录编码由 #3 固定并验证；不实现该入口的部署只能使用固定原承诺，不能声称覆盖 MVP 的降费演示。

## 3. 本笔销售的授权与执行资格

销售意图及买方确认 MUST 绑定同一组完整条款：操作为本 profile 的销售、部署／链／注册表／结算身份、License 引用及权利承诺、当前卖方 Owner、目标买方和最终接收地址、两个当前 epoch、当前管理 nonce、唯一订单标识、结算资产及精度、S、收费条款版本、最低卖方净额、最高买方支付及执行截止时间。目标买方与接收方不同也须双方明确确认；不可由 relayer 替换。

卖方须以当前 Owner 权限授权该具体交易，买方须以付款权限确认并授权对应资产和金额。可采用实际签名，或由链执行认证的直接账户调用；都必须绑定上述条款。通用 token allowance、原生 approved/operator 或单独的收款授权不能代替卖方销售意图或买方条款确认。Relayer 可以提交完整授权，不能获得自由处分权。

执行时 MUST 重新检查：License ACTIVE；引用、Owner、权利承诺、双 epoch 及 nonce 与当前状态一致；订单未消费；授权未撤销且链执行时间严格小于截止时间；S 为正整数；资产与首购记录相同；产品转售开放；原订单普通退款路径退出；不存在有效 Owner 退款限制。预检、签署时刻和广播时刻不代替执行时判断。

MVP 可以使用已过普通窗口和最晚处理边界、没有退款申请入口的明确实验配置；不得用调用者自报的 `eligible=true` 代替可验证原始承诺和执行时间，也不得在商店退出后要求其重新签名解锁。若部署实际允许退款申请，就必须先实现并验证 Commerce §2 的完整有限限制；本文没有替它选择新的退款状态机。重复成交、Owner 改变又回到旧地址、RevokeAll 导致授权 epoch 改变或 nonce 变化，均不能恢复旧订单的有效性。

## 4. 唯一销售交割边界

本 profile 定义逻辑操作 `SettleSale`；具体方法名可以不同。MUST 将验证授权、消费订单、买方付款、卖方净额实际到账、开发者分成足额分配及 License 状态转换组合成一个可回滚的链事务。

注册表 MUST 只允许经部署承诺的交割逻辑完成该销售转换；该逻辑不能有无资金条件的公开转移分支。可以采用同一合约或固定身份的合约组合，不能把“受信任市场声称已支付”当成资产交付证明。公开入口、原生 transfer/safeTransfer、operator、批量、回调和组合调用都不得绕过此条件。没有指定商店人工审批，任何提交者持有效授权都可请求同一交割；结算逻辑不能添加临时管理员冻结、任意换手或强制收费增加的能力。

执行顺序可由实现选择，但任何回调、重入或第二笔订单都不能观察并利用可提交的半完成交割。执行返回值、资产实际余额变化和接收结果均须验证；忽略 false、低层调用失败或收款失败不构成成功。外层与内层异常必须导致完整事务回滚；包括订单消费、付款、开发者负债、Owner、slots、epoch 和 nonce。预先发生的授权交易和实际 Gas 不是本次回滚的本金。

分成严格按 [Commerce §5.3](commerce-adapter-v0.1.md#53-首购基数计算与分配) 的整数公式从 S 内计算。首版同一测试资产、无市场费；卖方实际收取 S−D。D>0 时同事务足额资产进入独立领取合约、确定绑定原开发者受益主体和本订单的受益权，入库后可用资产覆盖全部未领取负债。D=0 不创建虚假应付款。领取地址失效不能阻断足额分配；入库失败必须回滚。领取失败保留权利，后续领取不改变 License，市场／管理员不能挪用或改写受益人。全部判据仍以 Commerce §5.1 为准。

## 5. 所有权与运行状态的后置条件

成功交割后在同一事务：

1. Owner 更新为授权接收地址，`ownership_epoch` 和 `authorization_epoch` 各增加 1；任何计数溢出拒绝整笔交易。
2. `next_action_nonce` 增加 1；清除旧转让授权。slots 清空，generation 和 reusable_after 重置为 0，沿用 Core Transfer 的新所有权阶段语义。
3. 旧 grant 可保留为历史证据，但不得在新 epoch 重登记或授权；新 Owner 可按被复用的 Core §5–8 规则授权自己的设备。自转若被请求也不免除费用、资格、nonce 或 epoch 变化。
4. 首购记录、B、原订单历史、原权利承诺不被本次成交价覆盖；成功订单不可再次执行。失败保持所有这些状态和资金不变。

Owner 变化阻止旧 Owner 在新状态签出有效设备授权，不证明所有旧副本立即停止。诚实客户端派生的旧能力仍受原截止 `min(grant.expires_at, evidence.block_time + W)` 约束；重启、重放旧证据不能重置 W，已取得更新有效状态须应用并拒绝旧 epoch。恶意主机回滚或修改程序无有限终止保证。运行验证无需开发者领取、商店在线或查询分成账本。

## 6. 实施交付与证据边界

#3 在运行前须公开该部署的 ChainProfile、新对象／签名域与精确编码、代码及存储证明映射、时间与计数类型／溢出检查、账户与设备签名方案、错误优先级和重入处理，并以真实签名和交易测试证明本文件条件。这里不提前选择 EVM ABI、签名算法或网络最终性参数；这些是部署实现的可复核选择，不是新的通用协议政策。

最小执行验收包括：首购报价与 B 原子绑定、正常销售、原生及 operator 旁路拒绝、错误域／目标／epoch／nonce、重复订单、到期边界、余额不足、false 返回、卖方收款和领取资产入库失败、回调重入、受益地址领取失败、旧离线证据不续期、新 Owner 授权和商店退出后运行。记录交易、余额、受益负债、Owner、epoch、slots、nonce 和订单前后状态。本文及整数回归不能代替这些执行证据，原 107 个 Core 案例不覆盖新销售边界。

后续礼物／恢复／迁移等路径只能由另一个明确版本决定；不得凭“尚未支持”保留通用转移后门。本文未实现 #3，也未完成 #4 的 Commerce／Marketplace 合约验证。
