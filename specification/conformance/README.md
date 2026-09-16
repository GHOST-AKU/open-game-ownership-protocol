# OGOP Core semantic model validation

Core v0.2 语义模型验证。目录名 `conformance` 和运行器 `run_conformance.py` 为保留的历史路径，不表示完整 Protocol Conformance Suite。

此目录验证 [Core v0.2](../core-v0.2.md) 的 P0 信任/状态模型；文件职责与状态见[文档地图](../../DOCUMENTATION_MAP.md)。它不是 SDK、合约、启动器或网络服务。

[商业与市场实施及验收计划](commerce-marketplace-plan.md)列出后续首购资格、二级结算、收费、赠与、豁免及产品规则的待实现任务；[Core 扩展要求](../core-next-requirements.md)说明权限差异。它们不属于当前向量，也不构成新增通过结果。

## 文件

- `model_python.py`：按顺序检查前置条件的 Python 模型。
- `model_javascript.mjs`：使用判定表和状态 reducer 的 JavaScript 模型。
- `build_vectors.py`：用人工指定的状态及预期展开测试输入，不调用上述模型。
- `vectors.json`：完整输入与预期，供其他实现直接使用。
- `run_conformance.py`：比对两个模型的完整输出与预期，生成 `REPORT.md`。
- `REPORT.md`：实际运行结果、文件摘要和验证范围。

两个模型没有共享判定代码；它们由同一作者起草，不能称为两个独立团队的实现或安全评审。所有输入都是固定事实，不连接真实网络、不操作用户资产。

## 模型输入契约

模型位于真实解析/签名/链证明适配器之后。调用者必须在该边界之前完成规范格式、整数范围、policy 完整性、签名域、密钥方案、合约身份、最终性、证明与状态的一致性检查。案例用小整数和符号字符串表示已解码的时间、账户、哈希、公钥与域；不是第 4 节的 wire JSON。JavaScript 模型仅检查安全整数范围内的案例，不代表 uint64 wire 实现。

| 模型字段 | 规范含义 |
|---|---|
| ref | 完整 license_ref（包含 profile、registry、token ID）的符号代号 |
| rights | 已验证的 rights_hash；产品/版本与策略一致性由 manifest 适配器验证 |
| oe / ae | ownership_epoch / authorization_epoch |
| M / D | max_devices / max_delegated_devices |
| G / W / F | max_grant_seconds / max_offline_seconds / refresh_age_seconds |
| gen / reuse | slot generation / reusable_after |
| nb / exp | not_before / expires_at |
| authorized | 适配器已按本操作要求验证 Owner、设备或合法原生 transfer operator 权限 |
| device_ok | 设备持有证明已在正确域/挑战下验证，不意味着物理设备不可克隆 |
| evidence.verified | 证据与 state、grant、登记时间、链时间/历史之间的证明已验证 |
| latest | 可选的、同许可且同历史、比 evidence 新的已验证缓存状态；失败 proof 不能注入状态 |
| conflict | 适配器已经发现冲突的最终链历史 |
| manifest | 清单与条款字节均可获得且完整性和 policy 已验证 |

这些事实不能来自不可信调用者的自报布尔值。模型不为伪造的 `authorized:true` 提供防护；生产实现若直接暴露这个接口就违反规范。

### 派生和运行

`derive` 与 `run` 接收 state、grant、evidence、now、manifest、conflict、device_ok，可选 body、latest。ACCEPT 返回完整重算 body；拒绝只返回 result。证据 freshness 只应用于 derive；run 仍检查原证据有效性和租约到期。

当前模型将设备私钥可用性作为 derive 的共同前置事实；运行时完整挑战协议由适配器负责。未来 wire 实现不能把 `device_ok` 布尔量写入 capability 当作证明。

### 状态转换

`register`、`release`、`revoke`、`transfer`、`burn`、`exit`、`migrate` 返回完整新状态；输入不被就地修改。管理操作的 nonce/deadline 已完成签名绑定。原生 transfer 案例用等价的通过认证的管理事实表示，不模拟 ERC-721 交易执行。

所有拒绝不产生新状态，调用者保留旧状态；相同登记或已撤销记录重提返回相同状态。slot 替换会停用旧记录；epoch 更新后旧 grant 即使保留在历史字典中也不能授权。

`mint` 与 `import` 检查铸造/跨链消费的关键前置事实，返回 consumed=true；它们**不实现完整发行注册表、跨链 proof 或原子提交机制**。生产合约必须实际原子持久化 nonce/nullifier，模型中的布尔测试不能证明这一点。

## 重现

在仓库根目录使用 PowerShell 7：

```powershell
& 'C:/ProgramData/Anaconda3/python.exe' specification/conformance/build_vectors.py
& 'C:/ProgramData/Anaconda3/python.exe' specification/conformance/run_conformance.py
```

需要 Python 3.9+ 和支持 structuredClone 的 Node.js。运行只读模型/向量并写报告；不安装依赖、不发网络请求。

## 反例的意义

`snapshot-after-rollback-accepted-counterexample` 刻意恢复旧的 now 和旧的记忆状态，所以结果是 ACCEPT。这是普通可回滚主机无法保证强制过期的反例；不能把它改成 EXPIRED 来美化报告。

`cloned-device-key-counterexample` 的克隆持有同一设备密钥，因此也接受。`self-transfer-epoch` 说明跨 epoch 的旧凭证总量没有设备配额上界。这些是规范显式承认的边界。

模型 PASS 不证明真实 VM 回滚防护、硬件密钥保护、RPC 抗欺骗、签名安全或生产互操作。部署层仍需真实数据和独立实现验收。
