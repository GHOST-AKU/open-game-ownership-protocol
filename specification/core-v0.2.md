---
{
  "ogop": {
    "document_id": "OGOP-SPEC-CORE-0001",
    "component": "Core",
    "version": "0.2-draft.1",
    "status": "Draft",
    "date": "2026-09-16",
    "maintainer": "Open Gaming Oasis (OGO)",
    "supersedes": [],
    "dependencies": [],
    "role": "candidate-normative",
    "classification": "normative/candidate specification",
    "conformance_target": "Core trust/state model"
  }
}
---

# OGOP Core Specification v0.2

**OGOP — Open Game Ownership Protocol**

Maintained by Open Gaming Oasis (OGO)。日期：2026-09-16。技术正文及组件版本不变；元数据与归属补充见[生命周期](document-lifecycle.md)。

文档 ID：`OGOP-SPEC-CORE-0001`

版本：`0.2-draft.1`

状态：P0 信任与状态模型规范草案；不是已审计或可部署标准。

## 1. 地位、范围和规范用语

编辑注（2026-09-15）：仅同步导航及历史产物定位，以下技术判据和版本不变。[文档地图](../DOCUMENTATION_MAP.md)说明权威性；名称与声明另以 [NAMING 1.0](../NAMING.md)为准。

本文件落实 `OGOP-TASK-0001`。命名、电子游戏范围和 Ownership 语义继承 `DECISIONS.md`，不重新裁决。本文定义的设备登记机制、期限公式和迁移流程是本次工程草案，不应被误记为用户此前已冻结的细节。

本文在信任/状态模型范围内取代白皮书 v0.1 的 Activation、LocalCapability 和无条件“有界收敛”描述。v0.1 白皮书可从版本库历史查阅；当前[白皮书](../whitepaper/open-game-ownership-protocol-whitepaper.md)为 v0.3 解释性审阅稿，不替代本文。法律补证、prior art、许可裁决、品牌和生产合约不在 P0 内。

MUST / MUST NOT 表示模型一致性要求，SHOULD 表示有理由时可偏离的建议。时间区间均为左闭右开 `[start,end)`；恰好到期即无效。以下“有效”均指遵守此规范的验证器接受，不意味着无法修改本地游戏绕过验证。

验收分两级：

- **模型层**：两个不共享判定代码的实现，对已验证事实、状态和消息得到相同结果；本次交付检查这一层。
- **部署层**：具体链的最终性、存储证明、合约、签名字节编码及硬件/客户端实现通过互操作与独立审查；模型测试不能替代这一层。

## 2. 权利语义和依赖

Ownership 是唯一标识许可证的当前最终处分权；Delegation 是 Owner 授予的有限权限；Capability 是某设备基于特定证据取得的运行资格；Executability 是本地程序实际能否运行；Copyright/IP 不由协议转移。

```text
商业适配器 ──提交授权状态转换──> 所有权与设备授权内核
                                         │
                           已验证状态 + Owner 的 DeviceGrant
                                         │
                                  本地派生 Capability
                                         │
                            游戏运行 / 可选玩家权益服务

公开规范、实现、治理与一致性测试横跨上述模块。
```

内核不调用支付、税务、商店、玩家身份或 OGO 服务。`OPEN_TRANSFER` 允许直接转让；商业适配器只能约束经过自身的交易，不能保证拦截所有转让。具体商业义务留给 P1，不能通过隐含管理员权限补入内核。

## 3. 信任根与保证条件

### 3.1 必须显式提供的信任根

1. 固定版本的规范、ChainProfile 和发行时锁定的 RightsManifest。
2. ChainProfile 选择的唯一链历史及其最终性规则、启动 checkpoint 和更新/过期规则。
3. 该历史中已验证的许可证及授权登记状态，包括合约代码身份。
4. 登记时当前 Owner 的签名授权，或账户本身经链执行认证的操作。
5. 本次运行的设备私钥持有证明。

发行方只控制产品登记和新许可证铸造权限，不能签出超越 Owner 授权的运行凭证。Verifier 没有签发权；任何主体都可提供相同证明材料。设备私钥只证明对该密钥的控制，不证明密钥不可导出、物理设备唯一或客户端未修改。

### 3.2 两类主机

| 性质 | 诚实客户端 | 可修改程序、回拨时钟、恢复快照的恶意主机 |
|---|---|---|
| 链历史中的当前 Owner 唯一 | 在选定最终链历史及正确合约假设下成立 | 同样不能靠本地改程序改写该历史 |
| 未获授权者伪造可被诚实验证器接受的授权链 | 依赖签名、哈希和链安全性防止 | 密钥泄露或共识破坏除外；修改自己的客户端不构成伪造证明 |
| 凭证离线到期 | 在时间误差有界、状态不回滚条件下成立 | 无强制到期保证 |
| 转让后旧凭证收敛 | 在第 8 节假设下有上界 | 没有有限时间上界 |
| 密钥只在一台物理设备使用 | 不保证 | 不保证 |
| 限制全球离线并发 | 不保证 | 不保证 |
| 删除旧游戏文件、阻止普通本地存档 | 不保证 | 不保证 |

操作系统单调时钟、缓存最高区块和最高时间只是诚实客户端措施，不是不可回滚硬件证明。`client_build_hash` 不进入安全判据；未来 attestation 扩展必须另列信任、隐私和供应商退出要求。

## 4. 编码、对象标识和权利清单

### 4.1 基础编码

可交换的规范对象使用 UTF-8 JSON；禁止 BOM、重复键、孤立 surrogate、未知字段、浮点数和隐式默认值。所有整数使用十进制字符串，语法 `0|[1-9][0-9]*`，取值 `0..2^64-1`，运算溢出拒绝。链原生 token ID 可为独立的 uint256 十进制字符串，不作为时间或计数器使用。

字段名仅用 ASCII。序列化采用 RFC 8785 JCS，但本规范对象禁止 JSON number，因此不依赖浮点重编码。字符串不做 Unicode 归一化；文本换行、空格等均属于被承诺的内容。数组顺序保留；集合字段（如 scope）必须按 ASCII 升序排列且无重复。

定义 `H(kind,object) = lowercase_hex(SHA-256(UTF8("OGOP/0.2/" + kind + "\n") || JCS(object)))`。哈希为 64 位小写十六进制字符串；换行是单字节 `0x0a`。kind 由下面对象名精确指定；签名 envelope 不参与对象哈希。

核心标识：

- `profile_hash = H("ChainProfile", profile)`；不能只用链名称或 chain ID。
- `license_ref = {profile_hash, registry_id, token_id}`；registry_id 由 profile 固定字节编码。
- `rights_hash = H("RightsManifest", manifest)`。
- `grant_id = H("DeviceGrant", grant)`。
- `capability_id = H("LocalCapability", capability_body)`；证据 envelope 和运行挑战签名在 body 外。

### 4.2 RightsManifest

所有字段必填：

```text
RightsManifest {
  version: "0.2", product_id, edition_id, issuer_id,
  terms: [{language, media_type, byte_length, sha256, locations}],
  policy: {
    transfer: "OPEN_TRANSFER",
    max_devices, max_delegated_devices,
    max_grant_seconds, max_offline_seconds, refresh_age_seconds,
    allowed_scope: ["run", "verified_save"],
    concurrency: "NOT_ENFORCED_OFFLINE"
  },
  preservation: {package_format: "OGOP-PRESERVATION-0.2", locations}
}
```

`product_id` 和 `edition_id` 是发行方命名空间内稳定的非空字符串；issuer_id 按 profile 识别。terms 按 language、sha256 排序，不允许同 language 重复。`sha256` 是**原始文件字节**的 SHA-256，不是 H；byte_length 必须匹配。locations 是非空 URI 字符串数组，顺序锁定。镜像可以另行发布，不得为了换 URL 更改现有 rights_hash。

参数必须满足 `1 <= max_devices <= 1024`、`0 <= max_delegated_devices <= max_devices`、`1 <= refresh_age_seconds < max_offline_seconds <= max_grant_seconds`。有限数字是参考草案的资源边界，不是物理设备安全保证；30 天不具有协议特殊地位。allowed_scope 必须含 run，可选 verified_save；不能包含 transfer、mint 或 redelegate。

许可证锁定 rights_hash 及上述 policy 的完整哈希承诺；验证器必须验证其一致。产品介绍、可更新下载索引、截图等另置 ProductManifest，其哈希不替代 rights_hash。既有许可证的权利清单和策略不得被发行方静默更新。

### 4.3 保存义务

发行包 MUST 含清单规范字节、每份条款原始字节、许可引用、profile、验证规则版本、合约代码/布局说明以及获取链证明的开放格式。安装器 MUST 在本地保存并允许导出。发行时 SHOULD 至少有两个不同运营者的镜像；持有人可自行镜像。

内容寻址验证完整性，不保证可获得性。缺清单或条款时返回 `MISSING_MANIFEST`，不得把许可证判为不存在，也不得自行猜测条款或签发新能力。已完整缓存的资料继续使用。发行方退出前必须提供导出包；突然退出且所有副本丢失时，协议不能从 hash 恢复原文，也不能保证新设备可激活。

## 5. 规范状态和授权登记

### 5.1 LicenseState

```text
LicenseState {
  license_ref, product_id, edition_id, rights_hash,
  owner, ownership_epoch, authorization_epoch,
  status: "ACTIVE" | "BURNED" | "MIGRATED",
  slots: [{slot, generation, grant_id_or_null, reusable_after}],
  next_action_nonce,
  migration_target_or_null
}
```

初次 mint：owner 非零且可识别，ownership_epoch = 1，authorization_epoch = 1，next_action_nonce = 0；slots 为 `0..max_devices-1`，generation = 0，grant_id = null，reusable_after = 0。token_id 不得 burn 后复用。

grant 记录与登记时间、状态 `ACTIVE|RELEASED` 必须可以从规范状态读取并验证。Profile 必须给出其存储证明或完整状态重执行路径。不能只从可篡改索引器的“登记成功”回复推断授权。

### 5.2 DeviceGrant

```text
DeviceGrant {
  version: "0.2", license_ref, rights_hash,
  owner, ownership_epoch, authorization_epoch,
  slot, generation,
  device_key: {scheme, public_key},
  subject: {role: "OWNER" | "DELEGATE", player_key_or_null},
  scope, not_before, expires_at
}
```

Owner 签署完整 DeviceGrant 哈希及 ChainProfile 规定的签名域。device_key 必须为 profile 支持的方案和合法公钥字节；设备必须证明持有对应私钥。subject 为 OWNER 时 player_key 可为 null；DELEGATE 必须有独立玩家公钥标识。player_key 是委托的标签/服务绑定，不能因此转让许可证；它不是现实家庭关系证明。

同一 grant 可被任何 relayer 提交。链执行在登记点验证当前 Owner 的签名，**ERC-721 approved/operator 不等于 Owner，不可据此登记设备**。现有相同 grant 重提是幂等操作，不增加设备、不改变任何时间，也不重新启用已撤销 grant。

新登记必须同时满足：

1. License ACTIVE；引用、rights_hash、owner 及两个 epoch 与当前状态完全相同。
2. slot 在范围内，generation 等于该 slot 当前 generation + 1；slot 已空或旧 grant 已到期，且当前链时间 >= reusable_after。
3. `not_before <= registration_time < expires_at`，`expires_at - not_before <= max_grant_seconds`。禁止提前登记将来生效的 grant。
4. scope 是 manifest allowed_scope 的非空子集；DELEGATE 的未到期 ACTIVE 登记数量不能超过 max_delegated_devices。
5. 签名域和设备持有证明正确；失败不消耗 generation 或其他状态。

成功后保存完整 grant 承诺、registration_time 和 ACTIVE 状态；generation 增一。若替换的是已到期 grant，必须同时将旧记录标为 RELEASED，避免旧设备的 release 清除新一代 slot。同一个公钥登记到多个 slot 仍消耗多个 slot；无需暴露跨游戏设备全局标识。

### 5.3 为什么登记上链

纯离线 Owner 签名可以无限复制，多个无共享状态 verifier 不能凭本地 nonce 表执行全局设备配额。本草案因此选择**授权变更登记到公开链状态，日常 capability 在本地派生**。登记可代付、批量提交，但费用和链可用性必须披露；这是草案明确增加的工程成本。

不使用服务器维护隐藏的 consumed-nonce 数据库。DeviceGrant 重复提交由 grant_id 和 slot generation 处理；其他管理操作使用每 License 的 next_action_nonce；MintAuthorization 使用发行方独立的 nonce 空间。各 verifier 只读相同规范状态，不“消费”运行凭证。

## 6. 状态转换

所有操作按选定链的确定交易次序原子执行。无效操作不改变状态，不消耗 nonce。RevokeAll、Burn/Redeem、MigrateOut 的 Owner 管理签名必须绑定 action、完整参数、license_ref、两个 epoch、当前 next_action_nonce、deadline；成功 nonce + 1，`time < deadline`。Transfer 的原生账户/operator 授权可由链交易认证，仍必须更新 nonce 和 epoch；用 OGOP 转让意图签名时使用同样的管理域。直接账户调用可由链交易认证，但执行前置条件相同。RegisterGrant 使用 grant_id/generation 幂等规则；ReleaseGrant 是绑定 action、license_ref、两个 epoch、grant_id 的幂等撤销，不使用管理 nonce，也不允许扩大为释放其他 grant。

| 操作 | 授权/前置条件 | 结果 |
|---|---|---|
| Mint | 第 10 节有效铸造权限及未消费 nonce | 创建新 ACTIVE License；不可复用 ID |
| RegisterGrant | 第 5.2 节 | 占用 slot；记录 grant；不消耗管理 action nonce |
| ReleaseGrant | 当前 Owner 或 grant 对应设备签名；grant 属于当前 epoch | 标记 RELEASED；清空 slot grant；保留 generation；reusable_after = max(旧值, min(grant.expires_at, time + W)) |
| RevokeAll | 当前 Owner 管理操作 | authorization_epoch + 1；所有活动 slot 按 ReleaseGrant 处理；旧 grant 不能重登记 |
| Transfer | 当前 Owner 或显式的链原生转让授权 | owner 改变；ownership_epoch 和 authorization_epoch 各 + 1；清空 slots（generation 重置 0），清空旧转让授权；nonce + 1 |
| Burn/Redeem | 当前 Owner 的显式管理操作 | status = BURNED；两个 epoch + 1；终态，不能通过退款适配器单方触发 |
| ExitIssuer | 发行方的产品级操作 | 产品停止 mint；不改变既有 License、grant、epoch 或刷新规则 |
| MigrateOut | 第 11 节 | 源 status = MIGRATED；两个 epoch + 1；锁定唯一目标 |

W = manifest.max_offline_seconds。ReleaseGrant 冷却防止在同一 ownership epoch 内连续更换 slot 制造任意多份仍未到期的诚实客户端凭证。已到期 grant 可直接替换，不需要额外等待 W。重复 release 是无副作用操作；被转让淘汰的设备不能撤销新 Owner 的 slot。

**任何合法转让路径**（包括原生 transfer、safe transfer、operator、批量调用）必须执行 epoch 更新；同地址 self-transfer 也更新。A → B → A 不恢复原 epoch 的设备授权。mint/burn 不能冒充普通转让。只有 ERC-721 ownerOf 而无 epoch/登记扩展的合约不足以实现此模型。

原生 operator 授权可以导致资产被转走，钱包必须展示该风险。接收方接受能力应在钱包/市场转让前检查：支持签署 DeviceGrant 或具备可用恢复路径。ERC-721 receiver 回调不是这项证明。OPEN_TRANSFER 不强制接收方握手；绕过预检向不能激活的账户转让仍可能造成许可证困住，协议不能擅自夺回。

### 6.1 多设备、预激活和家庭委托

- max_devices 约束当前 ownership epoch 的**登记 slot**，不约束可复制私钥对应的物理设备数量。
- 同一 Owner 可分别为多个设备签 grant；DELEGATE 与 OWNER 共用配额。Owner 直接给家庭成员设备授权即可表达第一版家庭委托；家庭成员无转让、再委托或新增设备权。
- 当授权 expires_at 到期，必须重新获得 Owner 签名并登记；期间设备可静默刷新 capability，Owner 无需参与日常启动。长期不活跃只影响 grant/capability，绝不 burn License。
- 产品可在未来定义在线席位服务，但本内核不声称执行全球并发限制，该服务停运不能抹除许可证。
- 转让后新 Owner 立即获得新 epoch 的配额，不等旧凭证到期。多个连续转让或 self-transfer 可叠加多个 epoch 的旧凭证，因此**跨 epoch 的总旧副本数没有 max_devices 上界**。这是明确接受的转让与离线重叠边界，不能包装为防批量盗版机制。
- 转让前预签但未登记的 grant，转让后因 epoch 不符被拒绝；旧快照中的登记证明仍只能派生原有到期上界。

## 7. ChainEvidence、本地派生与运行验证

### 7.1 证据适配器边界

ChainProfile 必须输出 `VerifyEvidence(package, trust_context)`：

```text
VerifiedSnapshot {
  profile_hash, registry_id, block_id, height, block_time,
  license_state, grant_record, rights_hash,
  assurance: "INDEPENDENT" | "TRUSTED_RPC"
}
```

INDEPENDENT 必须验证最终性/规范 header、状态根、合约代码身份、所有被读取的 slot/记录及与该状态根的关系，或用独立节点完整重执行达到相同结果。多个 RPC 同意同一结果不升级 assurance；单独 block hash、ownerOf 返回值或 `eth_getProof` 包也不证明链最终性。

模型支持明确标记的 TRUSTED_RPC 诊断输入，但它不能通过本规范的 INDEPENDENT 验收，也不能被客户端静默降级接受。证据包可由任意 RPC、镜像或用户文件提供，提供者没有签发权。

Profile 必须固定：链 genesis/fork 域、最终性算法版本、checkpoint 启动与过期政策、registry/code/layout 身份、原生账户签名规则、时间偏差上界、proof 格式及资源上限。EVM 仅为映射方向；不存在本次已经完成的 Ethereum/Solana/L2 生产 profile。

ERC-1271 签名在**登记交易的执行状态**判定；后续刷新验证链上登记，不要求未来重新执行历史 Owner 的 isValidSignature。恢复/轮换钱包签名密钥不会自动撤销已登记的设备；账户恢复 UX 必须显式执行 RevokeAll 或 ReleaseGrant。这样不会用不可信 RPC 的 eth_call 结果充当历史签名证明。

### 7.2 Freshness 与缓存

客户端保存 profile 下最高已接受最终 header 及祖先关系、各 License 的 epoch/撤销信息和最高已使用时间。仅有高度更大不能证明同一条历史；不兼容的“最终”分支返回 `CHAIN_CONFLICT`，不能按 RPC 多数票自动选边。

每次派生使用 evidence 时间 tE；本地判定时间 now 是显式输入，SHOULD 为系统时间与已保存最高时间/链时间的最大值。要求 `tE <= now < tE + F`，F = refresh_age_seconds。不能用 now 替换 tE 作为离线租约起点。比缓存更新的有效最终状态必须先应用；不能在已知转让/撤销后主动选用旧证据。

断网不要求每次启动重新获取证据；已缓存的证据可验证已有 capability 直到自身到期。但发现更新状态中的转让、撤销、burn、migration 后立即停止接受不匹配能力。网络故障本身不删除缓存、不撤销 License，也不自动延长期限。

### 7.3 确定性派生

验证完整 manifest、证据、ACTIVE License、匹配的 owner/两个 epoch、ACTIVE grant、slot generation 和 grant_id、正确登记时间及 scope 后，计算：

```text
not_before = max(grant.not_before, registration_time, evidence.block_time)
expires_at = min(grant.expires_at, evidence.block_time + W)
refresh_after = min(expires_at, evidence.block_time + F)
LocalCapability body = {
  version: "0.2", license_ref, rights_hash, grant_id,
  ownership_epoch, authorization_epoch,
  device_key, scope: grant.scope,
  evidence_block_id,
  not_before, expires_at, refresh_after
}
```

派生必须满足 not_before <= now < expires_at。scope 不由设备扩大，所有字段均重算；不接受任意“由设备签发”的期限。相同 grant 和 evidence 永远得到相同 body/capability_id；重放、重装、换 verifier 不延长期限。新 evidence 可以生成新的 body，但必须再次通过完整资格和 freshness 检查。

**不存在 `issuer_signature` 或共享客户端签发私钥。** LocalCapability 是证据绑定的确定性描述，不是独立信任根。可选设备签名只能证明持有设备私钥，不能替代 Owner 登记和链状态证明。

### 7.4 每次运行

1. 验证保存的 manifest、grant、ChainEvidence 和 body 的确定性一致性。历史证据不应用 F 限制（F 仅用于新派生），但自身证据和 grant 的真实性仍必须验证。
2. 检查 `not_before <= now < expires_at`；未知时间可信度时不能宣称有界真实时间到期。
3. 如有同历史的更新缓存状态，必须确认 License ACTIVE、owner/epoch 相同且 grant 仍 ACTIVE、slot 一致；证据冲突需明确报错，不能回退到已知被淘汰状态。
4. 游戏/验证器创建 32 字节随机、单次内存挑战，设备签署 `{kind:"RunProof",version:"0.2",capability_id,audience,challenge}` 的 H 域摘要；验证后消费本次会话挑战。audience 为 profile 定义的本游戏标识，不能复用于别的产品。该 nonce 只防本会话重放，不是全球席位计数器。

设备密钥复制后，克隆设备可签新挑战；此流程不声称检测克隆。Verified Save 同样不自动证明存档内容诚实或消除作弊。

## 8. 转让与撤销的精确边界

设旧 grant 的最后有效证据在选定链中的时间为 tE，转让状态的时间为 tT，W 为离线期限。链 profile 必须规定时间单调性；则 tE <= tT，旧 capability 的到期时间不超过 min(grant.expires_at, tT + W)。重复提交旧 evidence 不能改变该值。

这个上界是**证据/协议时间**上的上界。若 chain timestamp 与真实时间误差 <= δ，诚实本地时钟误差 <= ε，则在持续遵守规则和不回滚状态条件下，旧凭证真实运行时间不超过 tT 对应真实时间 + W + δ + ε；若以转让交易提交时刻计量，还必须加 profile 的最终性等待，不能声称提交即完成。

新 Owner 在转让进入 profile 接受的最终状态后可以登记和派生。旧 Owner 不能凭新状态再授权；旧离线凭证直到到期或发现新状态才被诚实客户端拒绝。多次转让只改变合法 Owner 和新凭证资格，不能清理所有离线机器。

ReleaseGrant/RevokeAll、设备泄露、钱包恢复、burn 和 migration 同样没有“隔空撤销”。对恶意回滚主机，这里没有任何有限真实时间保证；该反例必须作为通过的**边界展示**保留，而不是测试失败后隐藏。

## 9. 核心判定结果与优先级

外部输入先经过严格解析、签名和证据验证；拒绝无效格式为 `MALFORMED`。证据不足与链冲突不能伪装为“玩家不拥有许可证”。模型的规范错误优先级为：

1. `UNVERIFIED_EVIDENCE`：未通过 INDEPENDENT 证据适配器。
2. `CHAIN_CONFLICT`：上下文发现不兼容的最终链。
3. `MISSING_MANIFEST`：清单/条款不可得或完整性验证失败。
4. `DOMAIN_MISMATCH`：profile、registry、license、product 或 rights 承诺不同。
5. `LICENSE_INACTIVE`：BURNED/MIGRATED。
6. `OWNER_OR_EPOCH_MISMATCH`：Owner、ownership_epoch 或 authorization_epoch 不同。
7. `GRANT_INACTIVE`：未登记、已释放、slot/generation/grant_id 不一致。
8. `INVALID_GRANT`：作用域、委托、时间结构或登记条件不满足。
9. `STALE_EVIDENCE`：新派生时 evidence 不满足 freshness。
10. `NOT_YET_VALID` / `EXPIRED`：运行/派生时间不在有效区间。
11. `CAPABILITY_MISMATCH`：提供的 body 与重算结果不同。
12. `DEVICE_PROOF_INVALID`：会话持有证明不正确。

成功为 `ACCEPT`。操作转换另有 `UNAUTHORIZED`、`NONCE_MISMATCH`、`SLOT_UNAVAILABLE`、`DELEGATE_LIMIT`、`GENERATION_MISMATCH` 和 `TERMINAL_STATE`；精确的模型输入/输出见 `conformance/README.md`。模型中的 proof 布尔值是已验证事实注入接口，**绝不能在网络 API 中让调用者自报 true**。

## 10. Signer 生命周期与发行方退出

| 密钥/角色 | 授权范围 | 轮换、泄露和退出处理 |
|---|---|---|
| Owner / 智能账户 | 转让、设备登记、撤销、burn、迁移 | 钱包恢复或转到新账户；同地址恢复应显式 RevokeAll；旧离线能力受第 8 节限制 |
| Device key | 当前 grant 范围的运行证明、释放自己的 grant | 新密钥需新登记；旧 grant release；不能用设备密钥新增授权 |
| Mint signer | 某产品范围内新 mint | 链上 key_id/key_epoch 与有效区间；轮换只影响未执行 mint，不改既有 License |
| 发行方管理身份 | 产品登记、mint signer 管理、停止销售 | 不能转走、冻结或降低现有 License 权利；发行方退出不进入运行验证链 |
| Verifier / RPC | 传送或验证证据 | 没有 capability 签发密钥，也没有密钥撤销列表需求；更换数据源不改授权语义 |

MintAuthorization 必须绑定 version、profile_hash、registry_id、product_id、edition_id、rights_hash、recipient、唯一 license_id、key_id、key_epoch、nonce、deadline。执行时根据当时规范状态检查 signer 当前有效、时间未到 deadline，nonce 未消费，license_id 未存在，再原子消费 `(issuer_id,key_id,key_epoch,nonce)`。重复提交不可铸造第二份。撤销 signer 后尚未执行的签名拒绝；已经最终确认的许可证不因轮换自动撤销。

signer 泄露可能在撤销前造成恶意 mint；不能承诺追溯无害化。Profile 必须锁定可审计的发行上限和权限边界；损失处理属于商业/治理，禁止默加 confiscation 后门。正式 MintAuthorization wire profile 与生产合约审查属于部署层。

退出时关闭销售和增发是产品状态，不影响 ownerOf、设备登记、release、refresh、transfer、burn 或已承诺迁移。退出后**新设备**激活仍需要可用链、Owner 密钥、保存的 manifest/profile 和开放 proof 获取路径；现有已安装游戏所需文件必须可获得。协议不能让已消失的多人服务器重新运行，不能承诺游戏二进制或链永久在线。

## 11. 链停摆、分叉和迁移

### 11.1 失败模式

- 最终性停止、sequencer 故障或证明无法获得：不能伪造新 evidence；已有能力用到原期限，License 不 burn。
- 长期离线或 checkpoint 过期：按 profile 的公开重新引导流程恢复，不能信任随机 RPC 宣称的最新链。
- 冲突的最终链：返回 CHAIN_CONFLICT，并明确已超出 profile 安全假设；不自动选择“OGO 宣布”的分支。
- 源链永远无法执行：无法同时无信任地完成唯一销毁、所有者恢复和新链无双花迁移。本草案不提供管理员强制换链通道。恢复提案必须显式标为新信任/社会治理分叉，不能称为自动延续。

### 11.2 正常迁移的唯一性

发行时锁定的 profile 必须说明允许的 MigrationProfile hash；没有已承诺且经实现验证的路径时返回 `UNSUPPORTED_MIGRATION`，不得自动发放另一份“同一”License。

迁移只接受**源链先终结、目标再领取**：

1. 当前 Owner 显式授权目标 profile/registry、recipient、rights_hash 和 deadline。源链 MigrateOut 原子地把 License 置为 MIGRATED，记录唯一目标和迁移 nullifier，并更新 epoch。
2. nullifier = H("Migration", {source_license_ref,source_ownership_epoch,target_profile_hash,target_registry_id,recipient,rights_hash})，source_ownership_epoch 使用迁移前数值；该唯一目标不可由 relayer 替换。
3. 目标链独立验证源链最终性、终态和承诺，而非信任桥服务器签字；第一次消费 nullifier 后创建目标许可证，保存不可变 source lineage，复制 rights_hash/policy，owner = recipient，epoch 从 1 开始，所有设备需要重新登记。
4. 重复 proof/nullifier 不能再次创建许可证；错误 target 或 recipient 必须拒绝。

源链不自动解锁；目标失败可能导致许可证停留在不可用的迁移终态，UI 必须在签名前提示并预检目标。保证的是选定历史内不会同时有两个可**新授权**的有效记录，不是跨链无等待或旧离线副本即时失效。

不同目标须有各自已实现的证明路径。普通任意跨链桥、同名 chain ID、复制 NFT 图片不构成 OGOP 迁移。

## 12. P0 验证与后续边界

本目录的 `conformance/` 提供状态判定向量、两套不同语言且不共享判定实现的模型，以及可复现运行报告。它们只消费第 7 节适配器输出的已验证事实；不把测试布尔值当真实链证明，不发送交易，不部署合约。

必要轨迹：正常派生/运行、边界到期、滚动刷新、旧证据反复派生、转让后新旧 Owner、A→B→A、相同授权跨 verifier 重放、slot 冷却、家庭委托、RevokeAll、发行方退出、错误域、伪造证据、缺失 manifest、fork 冲突、迁移终态和恶意快照恢复反例。

模型通过只能支持“规则在这些输入上可重复且一致”。它不证明整个协议安全、不证明不存在未覆盖状态，也不是两个独立团队完成的生产互操作。发布标准前仍需链 profile/wire fixtures、密码学实现、真实 adversarial prototype、独立安全评审，以及 P1 法律/prior-art/许可工作。

## 13. 依据与设计选择

以下来源在本次起草中直接核对；工程选择属于 OGOP 草案，不是这些标准替 OGOP 背书。

- [RFC 8785 — JCS](https://www.rfc-editor.org/rfc/rfc8785)：规范序列化；本草案进一步禁用数字类型并使用十进制字符串。
- [EIP-712](https://eips.ethereum.org/EIPS/eip-712)：EVM 结构化签名与域隔离；重放必须由应用的状态或幂等规则解决。
- [ERC-1271](https://eips.ethereum.org/EIPS/eip-1271)：智能账户签名判定可依赖执行时的账户状态；本草案采用登记时验证、后续证明登记状态的办法。
- [EIP-1186](https://eips.ethereum.org/EIPS/eip-1186)：账户/存储证明的数据获取接口；需要另行验证最终 header 和 state root。
- [外部评审原文](../research/peer-reviews/2026-09-04-external-peer-review-original.md)：问题来源，保留原文历史名称。

本规范不作新颖性成立声明；prior-art comparison matrix 仍由 OGOP-TASK-0002 单独完成。
