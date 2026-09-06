# 来源与核验记录

核对日期：2026-09-06。用途限于本包列出的研究问题。链接指向正式规范、官方文档、原始判决／法令、作者稿或源码；搜索摘要仅用于定位，没有作为独立论据。

## 技术先例

| ID | 来源与版本 | 核对位置／用途 | 限制 |
|---|---|---|---|
| T01 | [Valist Software License NFTs](https://docs.valist.io/monetization/intro-to-software-license-nfts)；[实际读取的 Markdown](https://docs.valist.io/monetization/intro-to-software-license-nfts.md) | ERC-1155、软件访问、许可购买与版税说明 | 部分旧链地址／网络信息不是当前部署核实，未用于结论 |
| T02 | [Valist Unity token gating](https://docs.valist.io/monetization/token-gating-unity-projects) | 钱包连接、签名恢复、余额检查流程 | 页面标有重建提示；没有把缺少设备机制解释成整个生态绝不支持 |
| T03 | [Valist 官方入口](https://docs.valist.io/) | 开放基础设施、IPFS／Filecoin 与注册架构 | 分布式存储不证明永久保存 |
| T04 | [Valist License.sol](https://github.com/valist-io/valist-contracts/blob/610178a9e03c980d89dd755d89a779fd588be4ce/contracts/token/License.sol) | SHA `610178a9e03c980d89dd755d89a779fd588be4ce`；全文读取购买、ERC-1155、royaltyInfo、URI 逻辑 | 未部署、未审计其依赖、未比对链上字节码 |
| T05 | [Madine 等机构书目](https://khazna.ku.ac.ae/en/publications/nfts-for-open-source-and-commercial-software-licensing-and-royalt/) | Mohammad Madine, Khaled Salah, Raja Jayaraman, Jamal Zemerly；“NFTs for Open-Source and Commercial Software Licensing and Royalties”；IEEE Access 11:8734–8746，2023；DOI 10.1109/ACCESS.2023.3239403 | 正式元数据优先于作者稿模板页眉 |
| T06 | [论文作者稿](https://www.researchgate.net/publication/367368544_NFTs_for_Open-Source_and_Commercial_Software_Licensing_and_Royalties) | 原论文架构、许可／市场／依赖收入分配、测试与后续工作段落 | 托管在第三方平台；页面附带推荐论文不作为本论文内容 |
| T07 | [论文原型快照](https://github.com/AnonGitter20221117/nft-for-software-licensing/tree/008f6d24dc14eb220a78638946c08ab9d5788daf) | SHA `008f6d24dc14eb220a78638946c08ab9d5788daf`；README、contracts/Software.sol、contracts/Marketplace.sol | 未完整审计 Aggregator、未运行 Hardhat／Slither；论文自己的测试不计作本项目复现 |
| T08 | [ERC-4907](https://eips.ethereum.org/EIPS/eip-4907) | Final；创建于 2022-03-11；规范与参考实现 userOf、setUser、transfer hook | 接口／示例不构成离线强制到期保证 |
| T09 | [ERC-5643](https://eips.ethereum.org/EIPS/eip-5643) | Stagnant；创建于 2022-09-10；订阅接口及动机 | 不描述为 Final 或成熟部署标准 |
| T10 | [FlexNet Publisher 2025 R1 BORROW](https://docs.revenera.com/fnp/2025r1/LicAdmin_Guide/Content/helplibrary/License_Borrowing_with_BORROW.htm) | 借出、借用池占位、离线使用、到期／提前归还 | 版本化产品机制；没有测试抗篡改或推论所有传统系统 |
| T11 | [FlexNet Publisher 2025 R2 Mobile Licensing](https://docs.revenera.com/fnp/2025r2/LicAdmin_Guide/Content/helplibrary/Mobile_Licensing.htm) | 移动授权选项与 rehosting 文件依赖 | 不是当前报价／性能推荐 |

## 法律与支付

| ID | 原始法源／裁判 | 精确定位与用途 | 边界 |
|---|---|---|---|
| L01 | [17 U.S.C. 第 1 章，版权局文本](https://www.copyright.gov/title17/92chap1.html) | §§106、109；复制与特定副本处分 | 不等于具体交易的法院认定 |
| L02 | [Vernor v. Autodesk，法院 PDF](https://cdn.ca9.uscourts.gov/datastore/opinions/2010/09/10/09-35969.pdf) | 9th Cir., 2010-09-10，621 F.3d 1102；印刷页 13877–13878 的三因素分析 | 第九巡回；不是美国全国统一交易分类 |
| L03 | [Capitol Records v. ReDigi，判决转载](https://law.justia.com/cases/federal/appellate-courts/ca2/16-2321/16-2321-2018-12-12.html) | 2d Cir., 2018-12-12，910 F.3d 649，No.16-2321；读取判决正文的复制与首次销售分析 | Justia 为法院文本镜像，并非法院官方网站；分析限所涉 ReDigi 1.0 |
| L04 | [UsedSoft v. Oracle](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62011CJ0128) | CJEU，C-128/11，2012-07-03；第 44–49、69–70、78 段 | 特定软件许可条件，不概括所有游戏 |
| L05 | [Nintendo v. PC Box](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62012CJ0355) | CJEU，C-355/12，2014-01-23；第 23 段 | 复杂作品、技术措施背景，不是一般转售判决 |
| L06 | [Tom Kabinet](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:62018CJ0263) | CJEU，C-263/18，2019-12-19；第 72 段与主文 | 电子书，不直接等于电子游戏 |
| L07 | [Valve / UFC-Que Choisir](https://www.legifrance.gouv.fr/juri/id/JURITEXT000050443215) | Cour de cassation, 1re civ., 2024-10-23，23-13.738，ECLI:FR:CCASS:2024:C100555；第 7–15 段及驳回结论 | 法国国家法院、所涉下载游戏；非 CJEU 裁判，非禁止主动授权转售 |
| L08 | [Directive 2011/83/EU，2022-05-28 合并文本](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02011L0083-20220528) | 第 6a、9、16(m) 条及相关确认要求 | 历史合并文本；须结合修正及当地转置 |
| L09 | [Directive (EU) 2023/2673](https://eur-lex.europa.eu/eli/dir/2023/2673/oj) | 第 1 条插入 11a 在线撤回功能；第 2 条规定 2026-06-19 适用时间 | 尽管标题涉及金融服务，此次相关插入条款需按自身范围判断；未检查各国转置 |
| L10 | [Directive (EU) 2019/770](https://eur-lex.europa.eu/eli/dir/2019/770/oj) | 第 13–18、22 条；供给／符合性救济、终止后义务、退款与强制性 | 经营者—消费者框架，具体实施与事实依赖；不自动延伸所有 C2C |
| L11 | [CFPB：How do I dispute a charge on my credit card bill?](https://www.consumerfinance.gov/ask-cfpb/how-do-i-dispute-a-charge-on-my-credit-card-bill-en-61/) | 美国信用卡账单争议通知程序 | 不将其时间要求泛化为全球支付拒付规则 |

## 检索与复核限制

- Valist 页面在浏览工具中返回不支持的 Markdown 类型，改读其公开 `.md` 正文；源码通过 GitHub API 读取并锁定提交。
- 未获得可靠可读的 2026-06-19 版 2011/83 合并页面；采用已核对的 2022 合并文本及 2023/2673 修正原文，并明确保留当地实施核验。
- 没有购买论文或法律数据库访问、没有穷尽判例后续处理、专利或全部竞品。因而“未见规定”不是不存在证明，“指定裁判研究完成”不是全球法律清算。
- 本包自己的状态机、贡献定位及风险分配要求均标为 OGOP 设计／分析，不归因于法院或被比较项目。
