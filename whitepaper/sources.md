# OGOP by OGO：资料来源与证据用途

v0.1 来源访问日期为 2026-09-03；v0.2 增补材料核对日期为 2026-09-06。各条访问日期以 references.bib 为准。下方历史来源保留便于追溯，不表示它们全部仍被当前白皮书正文引用。2026-09-15 的编辑将部分分析和引用移至[研究层](../research/README.md)，不改变已有访问日期或声称重新核验来源。协议结构、状态机和分层方式属于本文提案，不应被误写成来源已经证明的事实。

## v0.2 增补与核验范围

- 当前技术基线为 [Core v0.2](../specification/core-v0.2.md)，验证边界见 [双模型报告](../specification/conformance/REPORT.md)。本次是文稿整合，未新增生产协议验证。
- Valist、Madine 等、ERC-4907／5643 与 FlexNet BORROW 的精确源码版本和材料范围见 [P1 来源记录 T01–T11](../research/p1-2026-09-06/sources.md)。未运行这些项目的实验或进行穷尽新颖性检索。
- 美国法典、Nintendo、Tom Kabinet、法国 Valve/UFC、2011/83 与 2023/2673 修正、CFPB 的定位见同一记录 L01–L11；2019/770、UsedSoft、Vernor 和 ReDigi 也在该研究中重新核对。
- 法律分析采用已读的 2022 合并文本及 2023/2673 修正原文，未声称核验完整的 2026 各国实施法。
- RFC 8785 与 EIP-1186 沿用 Core 的已核对依据；JCS 的进一步整数／字段限制属于 OGOP 草案，EIP-1186 证明包本身不证明最终性。
- v0.2 删除旧图中与新模型不一致的激活／收敛表达，使用正文步骤和对照表；旧 PNG 仍作为历史资产保存，但不再嵌入当前白皮书。
- v0.2 的经济示例是明确假设，没有把供应商实时费率、政策回应或单篇 DRM 研究写成协议安全／收益证据。

新增 BibTeX 键：valistlicenses、valistunity、valistarchitecture、valistcode、madine2023、madinecode、erc4907、erc5643、flexnetborrow、rfc8785、eip1186、usc17chapter1、nintendo2014、tomkabinet2019、valveufc2024、eu2011consumer、eu2023withdrawal、cfpbdispute。

## 技术标准

### ERC-721: Non-Fungible Token Standard

- 发布方：Ethereum Improvement Proposals
- 年份：2018
- URL：https://eips.ethereum.org/EIPS/eip-721
- 支持：`ownerOf`、转移、授权和元数据接口可作为一证一权的 EVM 参考底座。
- 限制：ERC-721 只表达 token 控制关系，不自动规定软件许可证的法律内容、设备激活或退款规则。

### ERC-1155: Multi Token Standard

- 发布方：Ethereum Improvement Proposals
- 年份：2018
- URL：https://eips.ethereum.org/EIPS/eip-1155
- 支持：同一合约容纳多种 token 类型、批量余额查询和批量转移，可作为规模化发行的替代参考。
- 限制：同一 token 类型的份额通常彼此可替代，不天然提供每一份许可证的独立来源链。

### EIP-712: Typed Structured Data Hashing and Signing

- 发布方：Ethereum Improvement Proposals
- 年份：2017
- URL：https://eips.ethereum.org/EIPS/eip-712
- 支持：为钱包挑战、设备授权和域分隔提供可读的结构化签名格式；规范同时提醒实现者处理重放和抢跑风险。

### ERC-1271: Standard Signature Validation Method for Contracts

- 发布方：Ethereum Improvement Proposals
- 年份：2018
- URL：https://eips.ethereum.org/EIPS/eip-1271
- 支持：软件验证器不能只支持普通外部账户签名，还应允许智能合约钱包用 `isValidSignature` 表达有效授权。

### ERC-4337: Account Abstraction Using Alt Mempool

- 发布方：Ethereum Improvement Proposals
- 年份：2021，持续演进
- URL：https://eips.ethereum.org/EIPS/eip-4337
- 支持：智能账户可以采用自定义签名、多签、恢复和代付费逻辑，说明“自托管必然只有一把不可恢复私钥”并非唯一 UX。
- 限制：具体钱包实现、升级和恢复政策仍会引入各自的信任与安全边界。

### Web Authentication Level 3

- 发布方：W3C
- 状态：2026-05-26 Candidate Recommendation Snapshot
- URL：https://www.w3.org/TR/webauthn-3/
- 支持：认证器生成并保存公私钥，私钥不暴露给依赖方；本地用户验证可以保护密钥操作。
- 限制：WebAuthn 凭证按 relying party 范围隔离，因此本文借用的是“本地认证解锁密钥”的安全模式，而不是声称一个网站凭证天然成为全局链上身份。

## 法律与公共政策

### UsedSoft GmbH v. Oracle International Corp., C-128/11

- 机构：欧盟法院
- 日期：2012-07-03
- URL：https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62011CJ0128
- 支持：在该案所涉永久软件许可与下载安排下，欧盟法院认可特定条件下发行权用尽，并要求原取得者在转让后使自己的副本不可用。
- 限制：判决条件具体，不能推广成“所有数字内容或所有司法辖区都允许自由转售”。

### Vernor v. Autodesk, Inc., 621 F.3d 1102

- 机构：美国第九巡回上诉法院
- 日期：2010-09-10
- URL：https://cdn.ca9.uscourts.gov/datastore/opinions/2010/09/10/09-35969.pdf
- 支持：美国法下“特定副本的所有人”与仅获许可者的区分会影响首次销售原则和软件必要步骤抗辩的适用。
- 限制：这是第九巡回区判例，且法律结论取决于交易与许可条款。

### Capitol Records, LLC v. ReDigi Inc., 910 F.3d 649

- 机构：美国第二巡回上诉法院
- 日期：2018-12-12
- URL：https://law.justia.com/cases/federal/appellate-courts/ca2/16-2321/16-2321-2018-12-12.html
- 支持：数字文件传送即使设计为一进一出，也可能产生新的复制行为；链上转移许可证不能自动解决文件复制的版权问题。
- 限制：案件对象为数字音乐文件，不是本文协议的预先裁定。

### Software-Enabled Consumer Products

- 发布方：美国版权局
- 日期：2016-12-15
- URL：https://www.copyright.gov/policy/software/software-full-report.pdf
- 支持：美国版权局系统梳理了软件“所有”与“许可”、首次销售、维修和互操作问题，并指出第 109 与 117 条中的关键门槛是是否属于特定副本的所有人。

### Directive (EU) 2019/770

- 发布方：欧洲议会与欧盟理事会
- 日期：2019-05-20
- URL：https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32019L0770
- 支持：欧盟数字内容与数字服务合同存在交付、符合性、救济和修改等消费者保护义务，协议不能把退款与持续合规简化为一次链上交易。

### Stop Destroying Videogames - Commission Communication

- 发布方：欧盟委员会
- 日期：2026-07-09
- URL：https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:52026XC03601
- 支持：停止服务器支持导致已售或已许可游戏失去可玩性，已经形成明确的消费者和产业政策问题；欧盟委员会计划在 2026 年底前推动行业与消费者对话。
- 限制：委员会当时没有提出强制保持可玩性的立法义务，因此不能表述为欧盟已经确立永久可玩权。

### 37 C.F.R. Section 201.40

- 发布方：美国版权局
- 当前规则来源：2024 年第九轮 Section 1201 程序
- URL：https://www.copyright.gov/title37/201/37cfr201-40.html
- 支持：现行临时豁免对因外部认证服务器停止而无法游玩的特定游戏提供有限的规避空间，也承认保存机构的特定保存需求。
- 限制：豁免对象、主体、用途和地点受到限制，不等于一般消费者获得无条件破解权。

## 实证研究与经济环境

### Revenue Effects of Denuvo Digital Rights Management on PC Video Games

- 作者：William M. Volckmann II
- 期刊：Entertainment Computing 52 (2025), 100885
- DOI：https://doi.org/10.1016/j.entcom.2024.100885
- 支持：研究利用 Denuvo 被破解时间差异估计收入影响，报告快速破解与较大的收入损失相关，而保护持续约 12 周后长期继续使用 Denuvo 的边际理由减弱。
- 限制：样本、模型设定与未观测混杂决定了估计外推范围；本文仅用其支持“延迟而非永久消灭破解”的目标，不把单一估计当作所有游戏的固定比例。

### International VAT/GST Guidelines

- 发布方：OECD
- 年份：2017
- DOI：https://doi.org/10.1787/9789264271401-en
- 支持：跨境 B2C 服务和无形产品通常围绕消费者通常居所确定征税地；在线软件、数字内容和在线游戏属于指南讨论的远程供应示例。
- 限制：OECD 指南不是每一司法辖区直接适用的税法，实施细节必须按地区验证。

### itch.io - Accepting Payments and Getting Paid

- 发布方：itch.io
- URL：https://itch.io/docs/creators/payments
- 支持：平台费用、支付处理、退款、拒付、VAT 与 Merchant of Record 角色是可分解的成本项；开放分成说明平台模式并非只有统一抽成。
- 限制：条款和费率会变化，正文只作带日期示例。

### Epic Games Store Distribution

- 发布方：Epic Games
- URL：https://store.epicgames.com/distribution
- 支持：截至访问日，Epic 官方页面列出分层后的 88/12 标准收入分成，并同时强调全球支付、愿望单、成就和促销等平台服务。
- 限制：商业条款可能变化，不作为协议成立的前提。

### 二级结算参考来源（2026-09-09 核对）

- [Solidity 控制流与异常](https://docs.soliditylang.org/en/latest/control-structures.html)：异常回滚及低层调用／try-catch 的边界。用于论证原子参考流程须主动传播任一腿失败，不表示已有 OGOP 合约通过审计。
- [ERC-20](https://eips.ethereum.org/EIPS/eip-20)：支付 token 的调用者须处理 false 返回值。用于约束参考结算实现，不推定所有 token 具有相同经济语义。
- [Stripe PaymentIntent 生命周期](https://docs.stripe.com/payments/paymentintents/lifecycle)：区分处理中与成功。用于解释跨系统未决结果，不表示 OGOP 应采用该供应商或具体 API。
- [Stripe 分离收款与转账](https://docs.stripe.com/connect/separate-charges-and-transfers)：异步支付失败不自动回退已发转账，退款和转账回退分别处理。用于说明资金核验与补偿责任；不是支付渠道准入、托管资质或生产就绪背书。
- Marketplace Profile 的有限授权、资金保障、终态规则和可选反向 Transfer 是 OGOP 工程提案，非上述来源规定的 OGOP 标准。

### 状态层选择依据（2026-09-11 核对）

- [RFC 9162](https://www.rfc-editor.org/rfc/rfc9162.html)：第 1 节及第 2.1.4、11.3 节说明可追加日志、一致性证明与不一致视图的边界。仅支持透明日志的审计能力描述，不把证书日志视为许可转让状态机。
- [Hyperledger Fabric MSP](https://hyperledger-fabric.readthedocs.io/en/latest/membership/membership.html)：说明许可网络通过组织信任的证书机构、MSP 与政策识别成员和权限。用于说明联盟治理依赖，不推定所有联盟采用同一实现或具有同样退出风险。
- [Ethereum PoS](https://ethereum.org/en/developers/docs/consensus-mechanisms/pos/)：说明节点重新执行交易验证状态变化及共识最终性。用于状态层选择的参考，不证明 OGOP 已部署，也不提供永久运行、永久保存或无条件中立保证。
- 白皮书对签名数据库、联盟登记和公共链的适用性比较，是基于 OGOP 跨运营者接续目标的架构分析，不是上述来源给出的选型结论。新增转售净收益公式和示例是本文情景模型，不是外部实证结果；负 3 万元与收支相抵所需 9 万元仅用于演算。

### Cloudflare R2 Pricing

- 发布方：Cloudflare
- 更新时间：2026-08-07
- URL：https://developers.cloudflare.com/r2/pricing/
- 支持：截至访问日，R2 对直接出站不收数据传输费，同时对存储、操作和特定检索计费，说明纯下载带宽可以很低但并非全部运营成本。
- 限制：单一供应商价格不能代表所有地区、性能层级和供应商锁定成本。
