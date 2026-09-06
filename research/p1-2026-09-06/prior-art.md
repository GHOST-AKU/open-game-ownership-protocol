# OGOP 现有技术比较与贡献边界

文档 ID：`OGOP-RES-0002`。日期：2026-09-06。状态：研究交付完成。

基线：[Core v0.2-draft.1](../../specification/core-v0.2.md)。本比较回答“哪些机制已有先例、OGOP 还需证明什么”，不宣称专利新颖性、全球首创或生产优势已经成立。

## 1. 比较方法

材料优先级：正式规范／论文 → 官方产品说明 → 锁定提交的公开源码。论文结论不等于实测产品能力，接口存在不等于游戏许可法律可转让，缺少描述也不等于产品绝无此能力。

表中“未规定”仅指所审材料没有定义该项行为。“模型”指 OGOP 的文档与事实输入模型，未实现真实链证明和部署协议。比较对象刻意包含较窄的 token 接口与较宽的产品系统，不将窄接口缺项描述为其设计失败。

## 2. 机制矩阵

| 对象与材料边界 | 权利／转让表示 | 有期限的使用资格 | 设备与离线运行 |
|---|---|---|---|
| Valist 官方文档、License.sol 指定快照 | ERC-1155 软件许可证；支持购买、token gating 与版税信息；token 转让本身不证明法律权利完整转让 | 所审 License 合约未定义 OGOP 式运行期限 | Unity 示例为钱包签名恢复地址后查余额；未规定设备登记与证据锚定离线 capability |
| Madine 等（2023）论文及原型 | 软件许可证 NFT、市场、依赖软件收入分配；原型 Software 合约继承 ERC-1155 | 论文关注许可管理和费用分配；未规定 OGOP 式本地派生期限 | 所审材料未定义设备 slot、epoch 与离线运行收敛模型 |
| ERC-4907（Final） | ERC-721 Owner 与限时 user 分离；可授权临时用户 | 链上 `expires` 与 `userOf`；参考实现转让时清除旧 user | 不定义设备密钥、离线缓存或本地防回滚 |
| ERC-5643（Stagnant） | ERC-721 订阅；保留 token 转让兼容性 | `renewSubscription`、`cancelSubscription`、`expiresAt` 等订阅接口 | 不定义本地 capability 或买断许可证的设备授权 |
| FlexNet Publisher BORROW（2025 R1 文档） | 由发行方启用的浮动许可证借用；占用池中席位 | 借用期到期或提前归还后席位可再用 | 联网借出、本地保存借用信息、脱网使用至到期；不是无服务端借用 |
| OGOP Core v0.2（模型） | License 当前 Owner；转让更新两个 epoch；默认开放转让 | Owner DeviceGrant 登记；本地 capability 到期受 grant 与链证据时间双重限制 | 有限登记 slot、释放冷却、设备密钥持有证明；不能限制密钥克隆与全球离线并发 |

矩阵依据：[Valist 许可证文档](https://docs.valist.io/monetization/intro-to-software-license-nfts)、[Unity 示例](https://docs.valist.io/monetization/token-gating-unity-projects)、[Valist 源码快照](https://github.com/valist-io/valist-contracts/blob/610178a9e03c980d89dd755d89a779fd588be4ce/contracts/token/License.sol)、[论文机构记录](https://khazna.ku.ac.ae/en/publications/nfts-for-open-source-and-commercial-software-licensing-and-royalt/)、[论文原型](https://github.com/AnonGitter20221117/nft-for-software-licensing/tree/008f6d24dc14eb220a78638946c08ab9d5788daf)、[ERC-4907](https://eips.ethereum.org/EIPS/eip-4907)、[ERC-5643](https://eips.ethereum.org/EIPS/eip-5643)、[BORROW 文档](https://docs.revenera.com/fnp/2025r1/LicAdmin_Guide/Content/helplibrary/License_Borrowing_with_BORROW.htm)。

## 3. 信任、退出与数据比较

| 对象 | 发行方退出后新设备取得资格 | 权利文本与交付可获得性 | 商业权限与验证阶段 |
|---|---|---|---|
| Valist | 官方架构允许自行运行基础设施；所审材料未给出与 OGOP 等价的退出后新设备协议 | IPFS／Filecoin 分发；源码 URI 来自 registry，不能据此推出锁定的 rights_hash 或永久保存保证 | 合约含购买与 ERC-2981 版税信息；未验证部署代码或端到端运行 |
| Madine 等 | 去中心化许可／市场原型；未见完整退出及新设备运行流程 | 论文讨论分布式资料与代码位置；不是游戏二进制长期存续证明 | 支付和依赖收入分配是重点；论文报告测试，本文未复现实验 |
| ERC-4907 / ERC-5643 | 角色／订阅接口本身不规定软件签发、分发和退出行为 | 不在这两个接口的保证范围内 | 不能据接口推导商店退款权限、许可法律效力或游戏可执行性 |
| FlexNet 文档 | BORROW 起点依赖许可服务；另一官方移动许可文档讨论需要发行方重发文件的 rehost 场景 | 并非权利文本持久化规范 | 文档所述借用机制；不代表所有传统授权部署，也未复测抗篡改能力 |
| OGOP Core v0.2 | Owner 登记新 grant 并由设备派生；无需发行方运行签名；仍依赖链、密钥、profile、manifest 与游戏文件可用 | 不可变 rights_hash、规范字节和保存要求；哈希不提供数据本身 | 支付适配器无单方 Burn 权；107 个事实输入语义案例通过，生产证明／合约未实现 |

依据：[Valist 官方架构](https://docs.valist.io/)、[Valist 指定合约](https://github.com/valist-io/valist-contracts/blob/610178a9e03c980d89dd755d89a779fd588be4ce/contracts/token/License.sol)、[Madine 作者稿](https://www.researchgate.net/publication/367368544_NFTs_for_Open-Source_and_Commercial_Software_Licensing_and_Royalties)、[FlexNet 移动许可文档 2025 R2](https://docs.revenera.com/fnp/2025r2/LicAdmin_Guide/Content/helplibrary/Mobile_Licensing.htm)。

## 4. 各先例对 OGOP 的约束

### 4.1 Valist：不能把 NFT 软件许可本身作为贡献

Valist 已给出 ERC-1155 软件许可证和钱包门控路径。指定 `License.sol` 快照包含购买铸造与 `royaltyInfo`；它证明机制已存在，不证明版税在所有二级市场强制执行。OGOP 的评审应比较授权与运行语义，不能简单以“传统平台中心化、OGOP 用 NFT”代替相关工作。[官方说明](https://docs.valist.io/monetization/intro-to-software-license-nfts)、[源码](https://github.com/valist-io/valist-contracts/blob/610178a9e03c980d89dd755d89a779fd588be4ce/contracts/token/License.sol)

### 4.2 Madine 等：区分许可经济管理与运行验证

Madine、Salah、Jayaraman、Zemerly 的论文发表于 *IEEE Access* 11，8734–8746（2023），DOI `10.1109/ACCESS.2023.3239403`，讨论开源／商业软件许可与版税。本文核对作者稿、机构元数据及 Software／Marketplace 源码，但没有完整审计 Aggregator 或运行实验。其研究原型可作为许可 NFT 与收入分配先例；不能据本文的有限审阅宣称其绝不支持其他扩展。[机构记录](https://khazna.ku.ac.ae/en/publications/nfts-for-open-source-and-commercial-software-licensing-and-royalt/)、[作者稿](https://www.researchgate.net/publication/367368544_NFTs_for_Open-Source_and_Commercial_Software_Licensing_and_Royalties)、[锁定原型](https://github.com/AnonGitter20221117/nft-for-software-licensing/tree/008f6d24dc14eb220a78638946c08ab9d5788daf)

### 4.3 ERC-4907 / ERC-5643：角色期限不等于离线收敛

限时 user 和订阅到期已有明确接口。OGOP 的家庭授权需要额外规定登记 slot、Owner 变化、设备权限和缓存时间；不能只增加一个 `expires` 字段就宣称解决离线撤销。适配时还要显式映射时间边界：4907 参考 `userOf` 在到期时刻使用包含端点的比较，OGOP 的 `[start,end)` 则在端点拒绝。5643 的 Stagnant 状态也不能写成已完成的正式通用部署标准。[4907](https://eips.ethereum.org/EIPS/eip-4907)、[5643](https://eips.ethereum.org/EIPS/eip-5643)

### 4.4 传统授权：离线借用与席位占用并非新机制

FlexNet 的 BORROW 已说明先从许可服务借出、占用席位、再离线运行的模式。OGOP 的比较点应是由谁登记授权、独立验证需要什么以及发行方退出后的依赖变化。本文没有证据证明 OGOP 比该产品更抗破解、更低成本或更易用。[版本化官方文档](https://docs.revenera.com/fnp/2025r1/LicAdmin_Guide/Content/helplibrary/License_Borrowing_with_BORROW.htm)

## 5. 可防守的贡献及代价

以下为作者对当前规范的定位，不是外部来源作出的背书：

| 拟主张 | 当前证据 | 不应扩大为 |
|---|---|---|
| 面向买断游戏的一套明确组合 | 唯一 License、Owner、登记 DeviceGrant、双 epoch、本地派生、商业隔离在同一模型中有规则 | NFT、离线许可或限时授权的首创 |
| 可检查的授权与时间语义 | `exp = min(grant.expires_at, evidence.block_time + W)`；重复旧证据不延寿；转让／冷却有案例 | 恶意主机不可回滚、瞬时撤销、无限离线可用 |
| 消除永久发行方 capability signer | 运行授权来自 Owner 与链状态；明确保存和链依赖 | 消除全部信任或保证文件、共识永久存在 |
| 区分退款债务与许可证处分权 | Core 无商店单方 Burn；本包给出下游争议路径 | 支付已最终不可逆、所有司法辖区承认转售 |
| 可复现的模型一致性 | 107 案例、两种语言不同判定代码 | 独立团队互操作、完整密码学安全证明 |

成本同样属于方案的一部分：登记设备需要链交易；公开授权状态可能关联钱包行为；物理设备和密钥克隆无法可靠区分；转让后的旧离线副本有条件收敛；源链永久停摆时不能凭空完成无信任迁移。比较材料不足以给出性能排名，后续必须用具体部署、失败恢复与用户操作实验检验。

## 6. 可回写的 Related Work 段落

NFT 软件许可已有直接先例。Valist 以 ERC-1155 表达软件访问资格，并提供钱包门控示例；Madine 等研究了软件许可证 NFT、市场及依赖收入分配。ERC-4907 把 NFT 所有者与限时用户分离，ERC-5643 提出订阅到期接口。传统许可系统也已有先联网借用、再离线使用的机制。因此，OGOP 不把 token 化、临时授权或离线使用分别作为原创贡献。其研究问题是如何为可转让的买断游戏许可证组合 Owner 授权、设备登记、证据锚定本地凭证、退出后继续授权及商业争议隔离，并将保证条件和失败状态写成可检查规则。上述比较只覆盖已列材料，尚不能支持全球新颖性结论。[Valist](https://docs.valist.io/monetization/intro-to-software-license-nfts)、[Madine 等](https://khazna.ku.ac.ae/en/publications/nfts-for-open-source-and-commercial-software-licensing-and-royalt/)、[4907](https://eips.ethereum.org/EIPS/eip-4907)、[5643](https://eips.ethereum.org/EIPS/eip-5643)、[BORROW](https://docs.revenera.com/fnp/2025r1/LicAdmin_Guide/Content/helplibrary/License_Borrowing_with_BORROW.htm)

## 7. 可回写的贡献段落

OGOP 提供的是面向电子游戏的协议组合与状态语义草案：当前 Owner 登记设备授权，设备使用已验证链状态在本地派生有限期限凭证，转让与恢复通过 epoch 隔离旧授权，商业退款不直接改变内核所有者。当前成果包括规范和 107 个双模型语义案例。它不承诺恶意主机的强制过期、物理副本唯一性或永久服务可用性；真实链证明、合约互操作与独立审查仍是后续验证内容。
