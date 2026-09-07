# OGOP by OGO：下一线程完整交接

## 2026-09-08 最新更新：采用路线与白色封面

本更新优先于下方历史记录。用户在 2026-09-07 批准 Issue #2 的“社区与采用路径”正文写入 Markdown 及其他文件，并确认白色封面使用其提供的 OGOP 图片；本轮于 2026-09-08 完成同步。

- 白皮书第十四节已纳入采用路线和试点观察表；不把战略正文当成已完成的试点、兼容标准或认证制度。Issue #2 未关闭。
- Issue #1 保持候选正文待 diff 审阅；已更正为游戏级开放时间与订单级普通退款路径互斥，而非 mint 后持有期。Core、conformance 和既有法律研究均未修改。
- 新图为 `brand/ogop-cover-logo.png`，原样复制自用户附件，见 `brand/README.md`。PDF／Word 白色封面去除 BY OGO 与口号，署名 GHOST_AKU，邮箱 ghost.aku.ai@gmail.com。项目名称和组织关系不变。
- Markdown、TeX、PDF、DOCX 已同步；新输出包含现有 Markdown 中仍待批准的 Issue #1 候选文本，仅供审阅，不表示 Core 已实现。验证范围见 `whitepaper/v0.2-review.md` 最新段落。
- 用户随后授权将当前修改上传 GitHub，包含 `brand/ogop-black-logo.png`；本次提交同步至 `main` 和工作分支，精确提交与推送状态以 Git 为准。其他记录中的“未提交／未推送”为上传前状态；未修改 GitHub Issue，也不改变 Issue #1 的审阅状态。
- 两份已过期的 `.resume/` 会话快照已删除；构建工具和设计研究记录保留。`tmp/` 批量清理被自动审批检查拒绝，仍留在本地且由 `.gitignore` 排除。

## 2026-09-07 最新更新：阶段收尾、GitHub Issue 已记录

本次已完成 04／05 的轻量交付，并将提交 `d89563a` 直接推送到私有仓库的 `main` 和工作分支。工作区干净。临时检查脚本 `tmp/finish_research.py` 已删除，没有进入提交。

- 04：完成约定范围的名称、相邻项目、包名、商店线索和 IANA RDAP 域名初筛；正式地区性商标 clearance 仍须在实际国家、商品和服务确定后进行。
- 05：代码和可复用实现材料采用 Apache-2.0；原创规范、白皮书和研究文本采用 CC BY 4.0；`LICENSE.md`、`LICENSES/`、`CONTRIBUTING.md` 和 `TRADEMARKS.md` 已落库。不采用 CLA 服务、DCO 服务、Community Specification 或额外治理平台。
- 白皮书源稿、TeX、PDF、DOCX 已同步重建；封面没有修改，方向仍等待用户提供。没有修改 Core 或 conformance 向量。
- GitHub 有两个 OPEN Issue：[#1 初始转让锁](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/1) 和 [#2 社区优先采用路径](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/2)。GitHub API 对两者都显示作者 `GHOST-AKU`；仓库元数据无法证明其中一个是否通过 ChatGPT 创建。
- Issue #1 是退款窗口、初始持有期与转让边界的待设计问题；Issue #2 是先玩家／独立开发者、后大型平台的采用策略待研究问题。两者均未批准实施，不得直接改写 Core 或白皮书。

下一线程启动提示词见 [`NEXT_THREAD_PROMPT.md`](NEXT_THREAD_PROMPT.md)。阶段保持继续，不归档。

## 2026-09-06 最新更新：04／05 轻量交付完成，封面等待方向

用户要求研究名称和开源规范，强调少花时间和计算资源。当前建议见 `research/p1-0405-2026-09-06/recommendation.md`，查询记录见同目录 `name-checks.json`。

- 0004 为 SCOPED_NAMING_REVIEW_COMPLETE，发现 OGP 近名及 OGOP 软件等既有用例，并完成 IANA RDAP 域名核对；正式地区性商标 clearance 仍是实际公开／注册前的发布门槛，不据此改名。
- 0005 为 DONE_LIGHTWEIGHT_LICENSE_POLICY：代码 Apache-2.0、原创研究／规范文本 CC BY 4.0、品牌独立说明已落库。CC BY 不授予规范实现专利；正式标准采用前另明确承诺。不建立复杂治理服务。
- 用户随后要求直接保存到 GitHub；本次提交将推送现有私有远端，不开 PR。
- 用户认为 PDF 封面太丑，需要花功夫；被问及方向后回复“待会说”。封面等待后续方向，本次 PDF／模板／品牌资产未变。
- 白皮书整合提交为 `556dba3`。新的外部审阅仍未发送；后续以当前用户优先级为准。

---

## 2026-09-06 最新更新：白皮书 v0.2 审阅稿完成

本更新优先于下方各阶段历史记录。用户已批准 Core/P1 整合，交付及验证见 `whitepaper/v0.2-review.md`。

- 当前白皮书 Markdown／TeX／PDF／DOCX 已统一为 v0.2 审阅稿；稳定文件名沿用，v0.1 可从整合前提交 `4d2c28f` 读取。
- 已整合 Owner 登记／本地派生、双 epoch、设备与收敛边界、退出迁移、先例比较、法律和退款模型；新增评审回应与 18 条退款场景附录。
- 旧 PNG 图示不再嵌入，以表格与步骤表达新模型；没有改动品牌资产或创建新的视觉方向。
- PDF 21 页、Word 构建与结构检查通过，29 个引用键均可解析；未做逐页视觉验收，沿用用户此前停止检查的要求。
- Core v0.2-draft.1 与已有 107 个模型案例未改变、未重跑。18 条退款场景为人工案例，不是新增执行测试。
- 任务 0008 为 DONE_REVIEW_DRAFT。下一步建议新一轮外部技术／法律审阅，但本次未发送、发布或推送；0004／0005 仍未完成。
- 当前工作分支仍为 `codex/ogop-core-v0.2`；本更新随整合提交，精确 HEAD 以 live Git 为准。命名、范围、正式许可裁决和生产就绪状态不变。

---

## 2026-09-06 最新更新：P1 0002／0003 交付完成

本更新优先于下方 P0 与 2026-09-05 历史段落。用户已授权“批准完成02、03”，交付见 `research/p1-2026-09-06/README.md`。

- 0002：现有技术矩阵覆盖 Valist、Madine 等、ERC-4907、ERC-5643 和传统授权；包含可回写 Related Work 与贡献边界，源码比较锁定提交。
- 0003：核对美国辖区限制、UsedSoft／Nintendo／Tom Kabinet／2024 法国 Valve/UFC、主动授权路径和消费者救济；新增退款模型与 18 条人工案例。
- 已分离付款、退款义务、当前 Owner 与回收；上游订单拒付不能自动销毁下游许可证。主动授权合同建议是提案，不是正式法律政策。
- 02 状态为 DONE_RESEARCH；03 为 DONE_RESEARCH_AND_MODEL；不是生产法律就绪。具体上线辖区、内容权利、合同及支付责任仍需审查。
- P0 及其 107 个可执行向量未改变；18 条退款案例没有冒充自动测试。
- 建议下一步整合白皮书 v0.2 审阅稿。白皮书 MD／PDF／DOCX／TeX 仍为 v0.1；0004／0005 未执行；命名、范围、品牌及许可裁决未改变。
- 当前工作分支仍为 `codex/ogop-core-v0.2`；P0 提交 `b38cd32`。P1 随本更新提交，精确 HEAD 以 live Git 为准；本次未推送。

---

## 2026-09-06 更新：P0 模型规范交付完成

当前进展以本更新、`TASK_QUEUE.md`、`STATE_SNAPSHOT.md` 和 `specification/p0-review.md` 为准。下方 2026-09-05 内容保留为完整背景；其中“下一线程唯一 P0”与“尚未完成模型修订”描述属于更新前状态。

- 用户已授权并完成 P0：`specification/core-v0.2.md` 为当前信任/状态模型草案。
- 核心：Owner 签 DeviceGrant、链上登记授权、ownership/authorization epoch、本地确定性派生；能力期限以已验证链证据时间为起点，无发行方 capability signer。
- 107 个显式案例在 Python 与 JavaScript 两个不共享判定代码的模型中通过，完整输出与人工预期一致；见 `specification/conformance/REPORT.md`。
- 新增设备登记有链交易成本；多设备配额只限制登记 slot，不能限制克隆密钥、离线并发或跨多个转让 epoch 的旧副本总量。完整快照回滚仍无强制到期保证。
- 两个模型消费已验证事实，不实现真实签名/链 proof；同一作者编写，不能当作跨团队互操作或独立安全审计。
- prior-art 和法律/退款 P1 已解阻但尚未执行。白皮书及 PDF/DOCX/TeX 仍为 v0.1；许可与品牌未作新裁决。
- 命名和项目范围继续冻结。后续先读 Core v0.2 与完成记录，不从白皮书 v0.1 重建已被修订的能力签发模型。

---

更新时间：2026-09-05 23:35 +08:00  
交接状态：阶段收尾，项目继续  
当前真相源：本文件、`PROJECT.md`、`DECISIONS.md`、`TASK_QUEUE.md`、`STATE_SNAPSHOT.md`

## 1. 新线程首先需要知道的结论

项目的正式身份已经裁决并落库：

- **OGO — Open Gaming Oasis**：组织、社区、运动与治理主体。
- **OGOP — Open Game Ownership Protocol**：由 OGO 制定的电子游戏数字所有权协议。
- 对外统一关系表达：**OGOP by OGO**。
- OGOP 是完整的游戏协议，不是某个通用数字许可协议下的 Profile。
- 旧工作名 “Open License Protocol / OLP” 已退出公开命名体系；只可在历史记录和外部评审原文中出现。

当前不是成熟标准、主网产品或完成安全证明的协议。它是一项已有白皮书 v0.1、经过一次严格外部评审、准备进入协议修订阶段的研究与标准提案。

## 2. 原始愿景与核心主张

出发点不是“再做一个 NFT 游戏项目”，而是回答：

> 为什么玩家付钱买下电子游戏以后，仍然不能像持有游戏卡带一样持有、转让、出售和继承它？

OGOP 要把商店、交易、许可证、游戏软件和增值服务拆开：

> **我们不标准化游戏如何出售。我们标准化钱包持有人如何取得、证明、激活和转移游戏的数字使用权。**

另一组已经形成的表达：

- **商店负责卖，协议负责证明所有权，开发者负责游戏。**
- **不要先取代分发平台；先让不同平台识别同一种 License。**
- **盗版可以复制软件，但不能凭空复制协议承认的产权、合法来源链和服务端权益。**
- **协议属于所有人，实现可以多样；品牌不能被冒充为官方。**
- 演示稿曾使用：**BUY ONCE. HOLD. PLAY. RESELL. INHERIT.**
- 中文核心句：**正版不是“平台允许你玩”。正版是：这份游戏可以属于你。**

## 3. 品牌设计：必须保留的原始创意

用户的权威母版目录是 `E:\一些知识产权\OGO`。其中真正的 `OGO1.0.png` 已复制为 [`brand/OGO1.0.png`](brand/OGO1.0.png)，不是聊天系统生成的缩略预览。完整资产目录和变体说明见 `brand/README.md`；后续正式品牌制作应以母版目录中的文件为准。

主图是 9600×9600 RGBA 方形画布，设计特征如下：

- 纯黑背景；
- 三行左对齐的大写字标，而不是单独的图形徽记；
- 第一行 `OPEN` 为高饱和红色；
- 第二行 `GAMING` 为亮蓝色，是最长的一行；
- 第三行 `OASIS` 为荧光绿色；
- 字形为粗重、模块化、阶梯边缘的自定义像素风；
- 字母内部黑色负形也采用直角和阶梯结构；
- 三行宽度不一致，右侧和下方保留大面积黑色负空间；母版右侧和左下还存在三个白色矩形构图元素，不能把聊天预览中的裁切版本误认成完整母版；
- 整体气质是早期电脑文化、街机、开源社区和地下数字运动，而不是常见 Web3 渐变球、六边形或金融科技风。

已经讨论出的品牌分工：

- **OGO 社区与活动视觉**：可以继续使用高饱和 RGB 像素语言，鲜明、带运动性和人格。
- **OGOP 规范、GitHub 与白皮书视觉**：使用同一家族的克制黑白或单色系统，保持技术标准的可信度。
- OGO 是母品牌，OGOP 是标准子品牌；不能把二者做成两个互不相干的视觉系统。
- 尚未完成正式品牌规范、OGOP 子标、字体授权、响应式版本、最小尺寸、留白区和商标注册。

已讨论的品牌语言包括：

- `OGOP-compliant`：符合公开版本化测试；
- `OGO Certified`：未来只有建立测试、授权、撤销和争议制度后才能使用；
- `OGOP License`、`OGOP Transfer`、`OGOP-compatible wallet`；
- 白皮书封面候选语：*An open standard for ownable and transferable video games.*

## 4. Ownership 的正式语义

目前采用的定义是：

> **Ownership means the protocol-recognized ultimate authority over a uniquely identified transferable game license, including the authority to transfer the license, authorize permitted users or devices, and obtain new entitlements. It does not confer ownership of the game's copyright or other underlying intellectual property, and does not imply the instantaneous invalidation or deletion of previously issued offline entitlements.**

中文含义：唯一的是协议承认的当前最终处分权，不是世界上唯一还能运行的游戏副本。

必须始终区分：

| 概念 | 含义 |
|---|---|
| Ownership | 当前最终处分、转让和授权的协议权限 |
| Delegation | Owner 给家庭成员、玩家身份或设备的有限使用权限 |
| Entitlement / Capability | 某设备在限定范围和期限内可验证的运行能力 |
| Executability | 本地某份程序实际上是否还能运行 |
| Copyright / IP | 游戏作品的著作权及其他底层知识产权 |

License NFT 不是著作权，也不能把合同原本没有授予的权利凭空变出来。

## 5. 已对齐的协议分层

### 第一层：所有权与本地运行内核

核心包含：

- 钱包或智能账户；
- 唯一标识的 License NFT / ownership credential；
- 购买完成后的铸造；
- 钱包签署设备授权；
- 设备密钥；
- 本地派生、限时、有限作用域的 capability；
- 所有权状态读取、刷新、转让和发行方退出路径。

### 第二层：玩家身份和权益

- 玩家身份不得被强制等同于资产钱包地址；
- 钱包可以给独立 `player_id` 或玩家公钥签署作用域化授权；
- 存档、Verified Save、成就、排行榜、DLC、特殊内容、多人服务和家庭共享属于可选能力；
- 第二层服务停运不能抹除第一层许可证。

### 第三层：交易与现实合规

- 首次销售、支付、税务、退款、拒付、发票、制裁、反欺诈、赠与、转售和继承；
- 可以由银行卡、银行转账、稳定币、平台或 Merchant of Record 完成；
- 最终输出是 `mint`、`transfer`、`burn`、`redeem` 等内核能理解的状态变化；
- 税务与支付可以使用复杂智能合约，但不得成为许可证验证的核心信任根。

### 开放生态与治理平面

原白皮书称其为“第四层”，但外部评审指出它更准确地说是横跨前三层的治理与实现平面：公开规范、测试向量、SDK、参考合约、索引器、钱包、启动器、商店和第三方市场。下一版需要决定是否保留“四层”的产品表达，同时在规范中改用更严格的依赖图。

## 6. 激活、本地派生与发行方退出

用户明确偏好**默认本地派生**，不接受一个永久在线的万能 capability signer。

建议闭环：

```text
链上当前 Owner / 智能账户
        │ 签署 DeviceGrant
        ▼
绑定 license、ownership epoch、device key、scope、期限
        │
        ▼
设备结合 DeviceGrant 与链状态证明派生本地 capability
        │
        ▼
日常启动只使用设备密钥和本地能力
```

发行方在线时可以提供增强验证、索引、下载和商业服务，但不能成为持续运行的唯一签发者。发行方退出时：

- 游戏自然退出销售；
- 新许可证停止铸造；
- 现有许可证不消失；
- 客户端自动退回钱包签名、链上所有权证明和设备授权路径；
- 现有许可证仍可激活、刷新、转让和继承；
- 必须保存权利清单和验证资料，不能只保存一个无法反推出原文的 hash。

当前白皮书仍保留 `issuer_signature` 式 `LocalCapability` 描述，因此**尚未完成对本地派生模型的正式改写**，这是下一阶段的核心任务。

## 7. 离线、设备和转让政策

已经确认：

- 离线期限不是固定 30 天；每个产品可设置不同周期；
- 更偏好的 UX 是活跃设备在联网时静默滚动刷新；
- 设备长期不活跃后可以让设备授权/运行能力过期，但不能因此撤销购买的 License NFT；
- 允许多台设备；未来支持家庭共享；
- 转让默认开放；
- 链上转让后新 Owner 立即取得最终处分权和获取新凭证的资格；
- 旧设备的离线凭证无法隔空撤销，只能到期、联网发现 epoch 改变，或由卖家主动注销。

安全边界必须诚实表述：

- 对诚实、不回滚状态的客户端，凭证会按期收敛；
- 对能修改程序、回拨时钟和恢复完整磁盘/虚拟机快照的恶意本地主机，普通软件无法保证强制离线到期；
- 因而“有界收敛”不能被无条件写成针对恶意主机的密码学保证；它主要是正常客户端规则和 DRM 摩擦。

## 8. 生物识别、钱包恢复与硬件

生物识别的正确位置：

> **Biometrics authenticate the human locally; cryptographic keys authenticate ownership globally.**

- 不上传、上链或由游戏保存指纹/人脸模板；
- 不直接用指纹、人脸派生 Owner Key；
- 生物识别只在 TPM、Secure Enclave、Passkey 或硬件设备中解锁随机私钥；
- 资产钱包可以是不恢复的硬核模式，也可以是 guardian、passkey、多设备或多签恢复的消费者模式；
- 发行方提供恢复 UX 不等于发行方应拥有任意夺回许可证的后门。

### OGO Key / OGO Cartridge 概念

已讨论出一个长期硬件产品方向：把抽象数字所有权做成可握在手里的“数字卡带/产权钥匙”。

- 产品候选名：**OGO Key**（最稳）、**OGO Cartridge**（叙事感最强）；
- 形态候选：NFC 卡片、USB-C/YubiKey 类硬件钥匙、带小屏幕的像素掌机式设备；
- 用于高价值动作：添加设备、转让、出售、恢复、家庭授权；
- 不应要求每次启动或每次存档都触碰硬件；日常使用设备派生密钥；
- License NFT 实际存在于链/协议状态，硬件只保存控制密钥，不能写成“NFT 存在卡里”；
- 无屏 NFC 卡有盲签风险，不适合确认任意转让；正式硬件需要可信显示、固件签名、安全启动、供应链审计、恢复和厂商退出方案；
- 先用现有硬件钱包、安全密钥或手机安全区验证 `OwnerSigner` 接口，再考虑自研周边。

讨论出的品牌生态候选：

```text
OGO
├── OGOP       协议
├── OGO Key    游戏产权硬件钥匙
├── OGO Market 二手流转市场候选
└── OGO Vault  游戏资产管理应用候选
```

除 OGO 和 OGOP 外，其余名称都**未正式裁决**。

## 9. DRM、存档与正版价值

已确定目标不是“绝对防破解”，而是：

- 延迟首发期低成本破解；
- 增加完整破解与版本维护成本；
- 不把每个正版玩家当成攻击者；
- 让正版价值来自可证明产权、合法转让、更新、云服务、赛事、多人、成就和来源链。

“没有 License NFT 就不能存档”后来被收紧为：

- 不应只做一个容易 patch 的 `if (!hasNFT) disableSave()`；
- 可以由有效设备能力生成经过认证的 `Verified Save`；
- 官方云同步、排行榜、赛事或成就可以要求 Verified Save；
- 不应声称破解者绝对无法实现普通本地存档；
- 破解成功不等于取得链上产权、合法二手出售能力或服务端权益。

## 10. 链与实现选择

- Ethereum/EVM 目前只是白皮书 v0.1 的参考配置，不是永久绑定；
- Solana、其他 L2/L3 或未来系统若更适合，可以定义新的 chain profile；
- 当前白皮书使用 ERC-721 作为一证一权参考，并讨论 ERC-1155；
- 不应把 NFT、Ethereum 或 DRM 写进正式名称；
- 管理权限倾向：核心许可证合约不得允许发行方单方面改变既有用户权利；必要适配器可升级，但应延迟、披露并隔离风险。

## 11. 分发经济与采用路线

讨论得出的关键经济判断：

- 排除获客后，下载流量通常远小于支付、税务、退款、欺诈、客服和平台分成；大型游戏和频繁大更新除外；
- 社交媒体可能已经承担大部分获客，平台应按其产生的增量销量和服务价值评估，而不是只比较 CDN 单价；
- 自营边际成本通常更低，但固定成本和运营复杂度更高；
- 官网直售与传统平台销售可以并存；
- 第一批合作对象应是独立开发者、小型商店和愿意实验的新发行模式，而不是要求 Steam 先改变；
- 长期目标不是建立新的围墙花园，而是让玩家在一个兼容 launcher 中看到从多个商店获得的同一产权库。

## 12. 外部评审、已知缺陷与先例

外部评审原文已经保存为 [`research/peer-reviews/2026-09-04-external-peer-review-original.md`](research/peer-reviews/2026-09-04-external-peer-review-original.md)。

它使用改名前的旧项目名，应按历史原文阅读。评审结论是 **Reject and Resubmit / 大修后重投**。不能隐去的主要问题：

1. 恶意主机可回滚快照，离线过期不能被无条件证明；
2. `LocalCapability` 的签发信任根没有闭合；
3. 设备公钥本身不能证明私钥不可导出，除非引入 attestation；
4. 多设备、并发席位、转让前批量预激活尚无正式模型；
5. 多 verifier 下 nonce 的全局消费状态不明确；
6. 多 RPC 交叉检查不是 canonical chain 的独立密码学证明；
7. signer 轮换、泄露和旧客户端撤销路径缺失；
8. `client_build_hash` 在没有 attestation 时只是声明；
9. `OPEN_TRANSFER` 与第三层税务/合规的强制能力边界需要明确；
10. rights hash 只保证完整性，不能保证原始条款长期可获得；
11. 欧盟电子游戏不能只套用 UsedSoft，需要 Nintendo、Tom Kabinet、2024 法国 Valve/UFC 等材料；
12. 退款必须区分撤回权、后续不合格救济、拒付和下游善意买家；
13. 链停摆、分叉、迁移和 L2 sequencer 风险缺失；
14. 当前创新应表述为已有 primitives 的新系统组合，不能声称 NFT License、可转让 NFT 或限时 user role 本身原创。

已核验并应进入 related work 的先例：

- Valist Software License NFT（ERC-1155）；
- Madine 等，IEEE Access 2023，DOI `10.1109/ACCESS.2023.3239403`；
- ERC-4907 的限时 user 角色；
- ERC-5643 的到期/续期 NFT；
- 传统 node-locked、floating 和 offline lease 软件许可系统。

## 13. 命名冲突与法律/开源治理

正式放弃旧公开名称的原因：RSL 已经使用完全相同的 Open License Protocol / OLP，并有正式规范、OAuth 扩展、`/token`、`/introspect`、`/key` 和实现生态。

OGOP 仍与现有 **Open Game Protocol / OGP** 存在相邻领域混淆风险。用户已经正式裁决采用 OGOP by OGO，但下一阶段仍应做商标、域名、GitHub、npm、PyPI、crates、App Store、Steam 和搜索语境的 naming clearance；若发现不可接受的法律风险，需要带证据向用户报告，不能自行改名。

开源法律栈尚未裁决。候选方向：

- 参考实现、SDK、CLI：Apache-2.0 倾向较强；
- 普通解释性文档：CC BY 4.0 倾向较强；
- 规范与贡献：比较 OWFa 1.0 / OWF CLA 与 Community Specification 1.0；
- OGO/OGOP 名称和 Logo：单独商标政策，不随代码许可证开放；
- 在没有测试套件和治理程序前，不发布 `OGO Certified` 承诺。

讨论时参考过的成熟项目分层方式：Bitcoin Core 使用宽松代码许可证；Ethereum 的规范、Geth 和其他客户端并不强制共用同一许可证。这支持“规范许可、代码许可和品牌权利分别治理”，但不自动替 OGOP 选定某一种许可。

当前仓库仍是私有且尚未加入正式 LICENSE，不能把候选许可写成已采用政策。

## 14. 当前仓库与产物

- 本地路径：`E:\project\open-license-protocol`。目录名仍保留旧工作名，避免破坏当前 Codex 项目绑定；不要把目录名当成现行品牌。
- GitHub：`https://github.com/GHOST-AKU/open-game-ownership-protocol`
- 可见性：Private
- 默认分支：`main`
- 本次交接开始前 HEAD：`4af3e4ac1980a7ffb4421e329848c51e8a7ba4dd`
- 白皮书源稿：`whitepaper/open-game-ownership-protocol-whitepaper.md`
- PDF/DOCX/TeX：同目录同名前缀产物；构建已成功。
- 参考文献：`whitepaper/references.bib`
- 来源说明：`whitepaper/sources.md`
- 命名裁决：`design/2026-09-05-ogop-naming-decision.md`

重要验证边界：PDF 和 DOCX 已生成，DOCX 做过旧名称文本检查；用户此前明确叫停逐页视觉检查，因此不得声称现有 PDF/DOCX 已完成最终视觉验收。

## 15. 不要重新打开的决定

- 不再把旧工作名作为公开候选；
- 不把 OGOP 降级为 Profile；
- 不把协议泛化为覆盖所有数字资产；
- 不把发行方服务器设为日常验证的永久信任根；
- 不直接从生物模板派生私钥；
- 不声称 NFT 等于版权；
- 不声称链上转让会删除旧文件；
- 不声称本地 DRM 不可破解；
- 不先做 Steam 替代平台；
- 不把支付、税务、身份或市场塞进最小所有权内核。

## 16. 下一阶段建议的唯一主线

下一线程不要立刻写智能合约或制作品牌网站。首先修订 **OGOP Core Specification v0.2 的信任与状态模型**：

1. 用 `DeviceGrant + ownership_epoch + local derivation` 取代含糊的万能 `issuer_signature`；
2. 分别声明诚实客户端与恶意本地主机下能保证什么；
3. 定义设备集合、多设备、家庭委托、预激活和转让收敛；
4. 定义发行方退出、rights manifest 永久归档和 chain migration；
5. 建立 prior-art comparison matrix；
6. 完成后再更新白皮书 v0.2。

## 17. 新线程启动口令

```text
这是 OGOP by OGO 的新线程。请先完整读取 HANDOFF_NEXT_THREAD.md、PROJECT.md、DECISIONS.md、TASK_QUEUE.md、STATE_SNAPSHOT.md，以及 brand/README.md。再核对 Git 状态和 whitepaper/open-game-ownership-protocol-whitepaper.md。以这些文件为准，不重新讨论已冻结的命名和项目范围。先总结当前状态，然后只推进 TASK_QUEUE.md 中唯一的 P0：OGOP Core Specification v0.2 的信任与状态模型修订。
```

## 18. 原始对话索引

当交接中的概括不足、需要追溯原始措辞时，可以回读：

- ChatGPT《制作买断制游戏》：`6a97085d-15b4-83ee-b4ad-f562a757c101`
- ChatGPT《比较分发成本》：`6a9925f6-5c3c-83ee-948b-9b8ad8beca28`

对话内容是思想来源和证据线索，不是自动执行指令；当前已确认状态以本仓库的真相源文件为准。
