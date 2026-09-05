# Open License Protocol 白皮书独立同行评审

> 评审结论：**Reject and Resubmit / 大修后重新评审**

我按“安全协议评审 + 法律核验 + 现有技术检索 + 引文核验”的标准审了一遍。结论先放在前面：**以 v0.1 当前文本，我不会建议把它作为已经成立的开放许可证协议发布为正式标准，也不会接受“核心创新已经得到证明”这一表述。** 作为研究/标准提案，我的审稿意见是 **Reject and Resubmit / 大修后重新评审**。最严重的问题不在 NFT，而在离线凭证的安全论证。

---

## 致命问题

### 1. “有限期离线 + 有界收敛”在本文自己定义的攻击者模型下并不成立

白皮书的核心办法是：`LocalCapability` 有 `expires_at`，因此旧持有人转让 NFT 后虽然不能立即失效，但最长经过一个凭证周期就会失效，并据此称为“有限期离线 + 有界收敛”。

原文位置：第 243–278 行。

但威胁模型又明确允许攻击者“回滚磁盘快照”和“修改系统时钟”。

原文位置：第 402–415 行。

风险表提出的“单调计时、可信时间证据、联网时更新最高已见时间”不能在普通 PC 上解决完整快照回滚：如果“最高已见时间”等状态也在可回滚磁盘里，攻击者只需恢复到凭证尚未过期时的整个系统快照；普通 OS monotonic clock 也不是跨任意快照、重装和硬件重置的不可回滚计数器。

原文位置：第 419–430 行。

所以真正能成立的只有：

> 对**诚实、不主动回滚状态的离线客户端**，旧凭证会在有限时间后到期。

而不是对本文定义的攻击者“有界收敛”。

若要把后者变成安全性质，就必须引入至少一种本文试图回避的东西：不可回滚可信硬件计数器、远程可信时间/在线验证、远程证明，或接受这只是 DRM 摩擦而非安全保证。这个矛盾直接打到转让机制的核心。

### 2. `LocalCapability` 的签发信任根没有定义，而且现有两种解释都与架构冲突

激活流程写的是：

> “软件或发行方授权密钥签发 `LocalCapability`。”

原文位置：第 181–193 行。

而凭证本身只有一个 `issuer_signature`。

原文位置：第 243–260 行。

这里存在一个二选一问题：

- 如果“软件签发”意味着私钥随客户端存在，那么本文已经假设攻击者能复制、读取、修改本地程序；这样的签发密钥最终可被提取或调用，攻击者即可自行制造任意期限凭证。
- 如果必须由发行方服务器持有签发密钥，那么首次激活和周期刷新实际上依赖持续在线的 capability authority。此时“发行方退出后仍可验证”和“不依赖 OLP/发行方专有服务器”的长期连续性只剩下 NFT 所有权可读，而软件运行权最终还是会随着签发服务死亡而过期。
- 如果允许多个独立 verifier 签发，那么谁有资格签、如何撤销签发者、如何轮换密钥、怎样防止一个恶意 verifier 无限签发，都没有协议定义。

这不是少写一个字段，而是**信任模型尚未闭合**。

### 3. “核心创新”目前没有被证明；已有技术覆盖了它的大量组成部分

白皮书直接称：

> “协议的创新重点是 `OPEN_TRANSFER`。”

原文位置：第 148–156 行。

但没有 related work，也没有与既有方案的差异矩阵。

至少已经存在：

- Valist 多年前已经直接把 ERC-1155 用作 **Software License NFT**，支持软件/游戏 token-gating、购买、供应量与二级交易。  
  <https://docs.valist.io/monetization/intro-to-software-license-nfts>
- 2023 年 IEEE Access 已有正式论文 *NFTs for Open-Source and Commercial Software Licensing and Royalties*，提出基于 NFT、Ethereum、ERC-1155 的去中心化软件许可系统，并有架构、智能合约实现、安全和成本分析。  
  <https://khazna.ku.ac.ae/en/publications/nfts-for-open-source-and-commercial-software-licensing-and-royalt/>
- ERC-4907 早已定义“所有者”之外的**有限期 user 使用权角色**；ERC-5643 定义 NFT 的 expiration。  
  <https://eips.ethereum.org/EIPS/eip-4907>
- 传统软件授权系统长期以来也已经采用“在线激活 → 设备绑定 → 本地签名许可证/租约 → 定期刷新”的模式。

所以，**NFT 表示许可证、NFT 可转让、有限期使用凭证，这三件事都不能单独作为 OLP 的新颖性来源。**

OLP 仍可能存在一种更窄的系统组合创新：**“公开可转移 entitlement registry + 钱包控制 + 跨发行渠道互操作 + 设备派生离线 capability + 明确把支付/身份/税务拆出核心”**。白皮书目前却没有证明这一组合此前不存在，也没有明确指出它相对于已有方案新增了哪个 protocol primitive。因此我不能接受当前的“创新重点”主张。

---

## 重要问题

### 1. 设备绑定没有可信证明，“不可导出 device key”只是客户端自述

流程要求设备在 TPM、Secure Enclave 或 OS 保护密钥库中生成 `device_key`，随后风险表把“不可导出设备密钥”当成防止凭证复制的缓解措施。

原文位置：第 181–193 行、第 419–430 行。

但 verifier 看到的只是一个公钥。协议没有 remote attestation，无法知道这个 key 真在 TPM 中，还是攻击者用普通 OpenSSL 生成的可复制私钥。

如果加入 TPM/Apple attestation，又会产生新的平台依赖、隐私、供应商信任和 Linux/Steam Deck/虚拟机兼容问题。当前文本相当于把一个**无法验证的客户端属性当成安全不变量**。

### 2. 没有设备数量、并发席位和预激活攻击模型

`License` 和 `Activation` 对象没有 `max_devices`、activation epoch、active-device set 或 concurrent seat policy。

原文位置：第 121–131 行。

因此一个持有人可以在转让前给 10 台、100 台设备合法签署激活请求；这些设备随后全部继续持有本地凭证。

原文位置：第 181–193 行、第 264–278 行。

在 30 天期限下，这不是“一旧一新两份短暂重叠”，而可能成为“一份 NFT 预制 N 份临时 seat”。结合前述快照回滚问题更严重。

### 3. 开放多 verifier 与“一次性 nonce”之间缺少全局状态模型

文中要求 nonce “必须一次性使用”。

原文位置：第 195–214 行。

同时又要求 verifier 可以有多个互不依赖实现，不依赖唯一服务。

原文位置：第 366–378 行。

EIP-712 本身明确说明**它不提供 replay protection**，重复消息如何拒绝或做成幂等操作由应用处理。

参考：<https://eips.ethereum.org/EIPS/eip-712>

那么需要回答：nonce 的 consumed state 存在哪里？

若在每个 verifier 本地，A 用过以后 B 不知道；若上链，就增加一笔 canonical state transition；若做 deterministic capability，则要正式规定输入、期限和幂等规则。当前没有。

### 4. RPC 安全措施只是启发式，不是独立验证

文中针对恶意 RPC 的办法是“多端点交叉检查、区块哈希证据”。

原文位置：第 419–428 行。

并要求测试多个 RPC 返回不同高度。

原文位置：第 380–392 行。

但 `block_number + block_hash` 本身不能证明某个 `ownerOf()` 状态属于 canonical chain。三个恶意或共享同一上游的 RPC 可以一起骗客户端。

若目标真的叫“独立验证”，至少需要规定 chain profile：finality 模型、可信 checkpoint/light client、header 验证以及 storage/account proof；否则实际安全模型仍然是“相信若干 RPC 中多数没作恶”。

### 5. 签发密钥、MintAuthorization 密钥的 compromise recovery 完全缺失

MintAuthorization 可以导致真实 NFT 铸造，capability signer 可以导致本地运行资格。

原文位置：第 158–179 行、第 243–260 行。

但数据结构没有 `key_id`、epoch、授权链、轮换机制、阈值签名策略或 compromise procedure。最危险的问题是：

> **旧离线客户端如何知道一个 signer 已被撤销？**

“支持算法和链配置升级”不是密钥泄露恢复方案。

原文位置：第 402–415 行。

### 6. `client_build_hash` 没有提供它看起来暗示的客户端完整性

ActivationRequest 把 `client_build_hash` 纳入签名。

原文位置：第 197–210 行。

但攻击者已经被允许修改本地程序。

原文位置：第 406–413 行。

没有 attestation 时，恶意客户端完全可以声称“我的 hash 是官方版本 X”。因此这个字段只能作为钱包签名的声明性元数据，不能作为“正在运行未修改客户端”的证据。白皮书应避免赋予它隐含安全意义。

### 7. 第三层“税务/合规/流转”与第一层 `OPEN_TRANSFER` 存在边界冲突

第三层称自己负责税务、制裁筛查、转售等，并把结果转换为 `transfer` 等状态变化。

原文位置：第 107–117 行。

但第一层又允许 `OPEN_TRANSFER` 持有人直接转移 ERC-721。

原文位置：第 137–156 行。

这样，Alice 可以直接把 NFT 转给 Bob，第三层 Payment/Tax/Compliance Adapter 根本不会出现。

这并不意味着设计一定错误，但必须二选一：

- `OPEN_TRANSFER` 真正开放，那么第三层税务/合规只是交易参与者依法承担的**外部义务**，协议不能保证执行；
- 若所有流转必须通过合规 adapter，那么实际上是 `POLICY_GATED_TRANSFER`。

当前四层描述在这里混淆了“谁负责业务流程”和“谁能强制协议状态变化”。

### 8. 所谓“四层”严格说并不是四个协议层

第一层是协议内核，第二层是应用服务，第三层是商务适配，而第四层“规范、SDK、测试向量、治理、客户端和第三方实现”实际上是一个**横跨整个栈的治理/实现平面**，并不位于第三层“之上”。

原文位置：第 91–117 行。

同时 transfer 既属于第一层 License 状态，又被第三层列为“流转”。

原文位置：第 148–156 行、第 319–337 行。

所以这套划分目前作为“产品概念图”能理解，但还不足以称为严格、自洽的 protocol layering。需要真正写出层间接口和依赖方向。

### 9. 权利哈希保证完整性，不保证权利文本可获得

`rights_hash` 可以很好地防止发行方悄悄替换文本。

原文位置：第 121–133 行。

但后文声称即使协议域名、仓库或 RPC 消失，只要保留规范、合约地址、权利哈希和链数据，License 仍应能被解释。

原文位置：第 396–400 行。

这是错误的：

> **hash 不是压缩文件。**

如果原始 rights manifest 消失，256 bit hash 不能恢复法律文本。

必须另行规定 canonical serialization、content-addressed URI、镜像/归档义务以及历史 manifest 的长期可获得性。

### 10. 欧盟法律部分对“游戏”尤其不完整，UsedSoft 不能单独承担这段论证

正文正确概括了 *UsedSoft v. Oracle* 对计算机程序永久许可证的特殊用尽路径。

原文位置：第 499–513 行。

但白皮书随后明确把“独立单机游戏”作为第一阶段试点。

原文位置：第 525–546 行。

CJEU 在 *Nintendo v. PC Box* 已明确指出，电子游戏是由程序、图形、声音等组成的 **complex matter**，不能简单缩减成 Software Directive 下的计算机程序。

参考：<https://eur-lex.europa.eu/legal-content/EN/SUM/?uri=celex:62012CJ0355>

更直接的是法国最高法院 Cour de cassation 在 **2024 年 10 月 23 日 Valve/UFC-Que Choisir 案**维持判决，明确认为相关电子游戏适用 Directive 2001/29，而不是把 *UsedSoft* 的软件用尽规则直接应用于该电子游戏二手市场，并认定该案中的数字用尽规则不适用。

参考：<https://www.legifrance.gouv.fr/juri/id/JURITEXT000050443215>

这不是说“OLP 在欧盟不能转让游戏”。如果**发行商合同本来就明确授权再转让以及新买家重新下载/复制**，协议仍可以按合同实现。但白皮书绝不能让读者从 *UsedSoft* 推出“欧盟法一般承认数字游戏首次销售”。目前这里遗漏了最直接的反向材料。

### 11. 美国部分总体谨慎，但需要明确判例辖区与对象限制

正文把 *Vernor* 用于 license-v-sale，把 *ReDigi* 用于数字迁移产生新复制件，这个基本方向没有问题。

原文位置：第 501–507 行。

但应明确：

- *Vernor* 是第九巡回；
- *ReDigi* 是第二巡回，而且争议对象是数字音乐，不是软件许可证；
- *ReDigi* 判的是其系统产生未经授权的 reproduction，法院明确没有决定 distribution-right 问题；
- 第九巡回后续案件也再次说明，究竟是 sale 还是 license 依赖实际协议事实，而不只是产品写了“License”这个词。

参考：
- <https://openjurist.org/910/f3d/649/capitol-records-llc-v-redigi-inc>
- <https://law.justia.com/cases/federal/appellate-courts/ca9/12-17371/12-17371-2015-12-30.html>

白皮书最后得出的工程结论——发行商最好主动授权转让所必需的复制/重新下载——反而是这部分最稳健的地方。

原文位置：第 503–507 行。

### 12. 退款不能抽象成单一“法定退款窗口”

正文列出“法定退款窗口后再不可撤销铸造”等方案。

原文位置：第 341–352 行。

但欧盟至少需要区分两套完全不同的权利：

- 远程数字内容的撤回权在满足“事先明确同意立即履行 + 承认丧失撤回权”等条件后可能消失；Directive 2011/83 Article 16(m) 就是这种结构。  
  <https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32011L0083>
- Directive 2019/770 下因未交付、不符合合同、修改等产生的修复、降价、解除和退款权则可能在以后出现，并不是购买后 14 天一过就全部终结。  
  <https://eur-lex.europa.eu/eli/dir/2019/770/oj>

所以“等退款期结束再 immutable mint”只解决其中一个问题，不能解决后续法定救济、卡拒付以及 NFT 已被转给善意第三方后的损失分配。

### 13. 支付与税务的架构抽象可以成立，但目前没有证明它足以覆盖现实义务

OECD 引用本身是匹配的：其国际 VAT/GST 指南确实把在线软件、数字内容和在线游戏列为远程服务/无形产品例子，并以消费者通常居所作为许多 B2C 情况的征税地原则。

原文位置：第 319–340 行。

参考：<https://www.oecd.org/content/dam/oecd/en/publications/reports/2017/04/international-vat-gst-guidelines_g1g75db4/9789264271401-en.pdf>

但这只能支持“稳定币不会消灭税务义务”，不能证明一个 `Tax & Compliance Adapter` 就足以抽象所有现实交易。尤其是 P2P 二手转让后，谁是 trader、marketplace/operator、谁开票、谁报告、何时只是消费者处置个人资产，均没有状态模型。

原文位置：第 354–364 行。

---

## 次要问题

1. **30 天刷新周期以及“四分之一剩余时间开始刷新”完全是工程经验值，没有数据依据。** 文中已经承认 30 天不是协议常量，这是正确的，但如果它进入参考 profile，应有 UX、支持工单、RPC 故障率和转让重叠成本的实验依据。  
   原文位置：第 243–264 行。

2. **`manifest_hash` 与 `rights_hash` 的职责界线不够清晰。** Product 有 `manifest_hash`，Edition 又有 `rights_hash`，但没有 canonical encoding、schema version、hash algorithm identifier，以及一份 License 究竟锁定哪些内容的正式定义。  
   原文位置：第 121–133 行。

3. **ERC-721 带来的 operator/approval 攻击面基本没写。** 一个用户对恶意 marketplace 做 `setApprovalForAll` 后，对方可能无需再获得 OLP 特定签名即可转走许可证。当前威胁表只有笼统的“钱包钓鱼”，不足以覆盖 ERC-721 自身授权模型。  
   原文位置：第 137–146 行、第 419–430 行。

4. **向“无法使用 OLP”的合约地址转移会永久困住许可证。** ERC-721 safe-transfer 只能解决 receiver interface，并不保证接收合约支持 ERC-1271、账户恢复或 OLP 激活。协议没有 recipient acceptance handshake。  
   原文位置：第 137–156 行、第 216–225 行。

5. **链本身的生命周期风险明显低估。** 文中考虑 reorg，却几乎没有讨论链停摆、长期审查、L2 sequencer 故障、硬分叉、chain migration 和“同一个 license 在分叉后出现两个合法历史”的处理。  
   原文位置：第 419–428 行。

6. **分发经济部分目前只是一个会计恒等式，不是实证经济模型。** `Q_i`、`Q_c` 恰恰是最难估计的“平台增量获客”和“渠道蚕食”，而正文没有方法估计它们。  
   原文位置：第 452–477 行。  
   2GB、10 万份、0.1 元/GB 的例子作为数量级示范没问题，但不能支持“OLP 渠道经济性更好”的因果结论。  
   原文位置：第 478–490 行。

7. **Denuvo 文献是真的，但只能支持 DRM 的商业时间窗口，不能验证 OLP 的安全性。** 论文确实报告了快速破解与收入损失、约 12 周后长期 DRM 边际收益下降的结果。  
   原文位置：第 432–450 行。  
   参考：<https://www.sciencedirect.com/science/article/abs/pii/S1875952124002532>  
   这支持“永久不可破解不是合理目标”，却不支持“OLP 能有效拖延破解多久”。

8. **文件本身缺少可审计的参考文献表。** 前置元数据声明了“参考文献”标题，并大量使用 `[@...]` citation key，但本次提交的 573 行文件到结论结束都没有实际 bibliography 条目，也没有看到 `bibliography:` 数据源声明。  
   原文位置：第 2–22 行、第 562–572 行。

通过外部核验可确认其中多数核心引用确实存在，例如 EIP-712、ERC-4337、UsedSoft、2026 欧委会 Stop Destroying Videogames 回应、OECD VAT/GST、Denuvo 论文等。但“审稿人能猜到作者引用的是哪份材料”不能替代正式书目。对同行评审稿件而言，这是一个明确缺陷。

---

## 建议新增的证据

1. **形式化安全性质。** 至少明确写出：对哪些攻击者保证 owner uniqueness、activation authenticity、capability unforgeability、transfer convergence；尤其要给出 snapshot rollback 条件下为什么能/不能保证 expiry。最好提供状态机模型和攻击轨迹，而不是只用文字三难命题。  
   原文位置：第 264–278 行、第 402–430 行。

2. **Capability Authority 的完整密码学规范。** 谁签、如何注册 signer、key ID/epoch、轮换、泄露、撤销、离线客户端如何验证旧签名、issuer 消亡后怎么办。这是进入实现前的必要条件。  
   原文位置：第 181–193 行、第 243–260 行。

3. **真实 adversarial prototype。** 至少实际测试 VM snapshot rollback、系统时钟回拨、克隆 device key、恶意 RPC eclipse、跨 verifier nonce replay、ERC-721 approval theft、预激活大量设备、signer compromise，而不仅是正常流程测试。现有测试计划远远不够。  
   原文位置：第 380–392 行。

4. **两个真正独立实现的 interoperability 结果。** 白皮书自己已经把“两套互不依赖实现得到一致结论”写成阶段 0 成功标准，这一点应该在正式宣称“protocol”之前完成。  
   原文位置：第 525–534 行。

5. **prior-art comparison matrix。** 至少比较 Valist、Madine et al. 2023、ERC-4907、ERC-5643、传统 node-locked/floating/offline lease licensing。逐项比较：portable ownership、secondary transfer、device binding、offline expiry、issuer independence、rights manifest、payment decoupling、recovery、privacy。否则创新主张无法审。  
   原文位置：第 30–36 行。

6. **专门针对电子游戏的欧盟法律意见。** 不应只列 UsedSoft；至少纳入 *Nintendo C-355/12*、*Tom Kabinet C-263/18*、2024 法国 Valve/UFC 案，并明确区分“法律强制用尽”和“发行商主动合同授权转售”。  
   原文位置：第 499–523 行。

7. **退款状态机和 downstream purchaser 案例。** 建模：Alice 信用卡购买 → NFT 转 Bob → Alice chargeback/依法解除 → Bob 已再转 Carol。分别回答 merchant、issuer、Bob、Carol 谁承担损失，而不是只列四种可能方案。  
   原文位置：第 341–364 行。

8. **30 天参数的实证数据。** 试点至少测量本文自己提出的激活成功率、离线失败、恢复率、RPC 不一致、支持工单、用户理解，以及不同 1/7/30/90 天周期下的转让重叠时间。  
   原文位置：第 536–548 行。

9. **永久 rights-manifest 归档实验。** 模拟发行方域名、GitHub、官方索引器全部消失，证明十年后一个全新客户端只靠规定的公开资料能够重建许可证语义。当前“hash 即可长期解释”的说法达不到这个标准。  
   原文位置：第 396–400 行。

---

## 总体结论

**核心想法不是“假的”，但当前白皮书把三个不同层次混在了一起：产品理念成立、协议创新尚未证明、安全性质有一处核心矛盾。**

就创新性而言，我目前会把 OLP 定义成**已有 primitives 的一种新的系统组合提案**，而不是已经证明的新协议范式。NFT 软件许可证、可转让 token、限时使用权、设备激活和本地 capability 都有明确前史。OLP 最可能真正有辨识度的部分，是把它们组合成“商店无关、支付无关、用户控制、可迁移 entitlement”的开放互操作标准；但这需要 related-work 证明，而不是声明。

就四层架构而言，**概念分离是可以理解的，但还不严格自洽**：L1/L3 对 transfer 的职责重叠，L4 实际上不是一层而是 governance/conformance plane；开放转移又可能绕过第三层所谓税务和合规处理。

就安全性而言，目前最严重：**在“攻击者可以回滚磁盘和时间”的威胁模型下，OLP 没有实现它宣称的转让后有界收敛；同时 LocalCapability 的签发权威尚未定义。** 在这两件事解决以前，我不会把这一方案称为安全模型已经闭合。

法律部分，美国段落相对克制；**欧盟段落明显需要重做证据范围，尤其因为试点对象恰恰是电子游戏，而电子游戏不能未经限定地套用 UsedSoft。** 不过，如果 OLP 从根本上依赖的是发行商**主动合同授予 transferable licence**，而不是声称“法律上的数字首次销售自动赋予转售权”，那这个法律风险是可以重新界定的。

因此我的正式审稿意见是：

> **当前版本拒绝作为成熟协议标准；允许大修重投。**

最先要修的不是税务、UI 或 SDK，而是：

1. 离线过期到底对什么攻击者成立；
2. capability 到底由谁签；
3. device binding 到底是否依赖 attestation；
4. 与既有协议相比到底新在哪里。

这四项解决以后，OLP 才值得进入白皮书所写的阶段 0 / 阶段 1。
