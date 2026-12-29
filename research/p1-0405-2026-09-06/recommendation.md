# 04／05 轻量研究与建议

日期：2026-09-06。用户要求控制研究时间与计算资源；封面方向“待会说”，本次暂停封面工作。

**本次已采用轻量的开放研究稿方案：代码 Apache-2.0，规范／白皮书等原创文档 CC BY 4.0，名称与 Logo 单独说明。** 不成立工作组、不引入 CLA 服务、不创建新的治理平台。生效范围见根目录 [README 许可说明](../../README.md#仓库许可)、`CONTRIBUTING.md` 与 `TRADEMARKS.md`；完整标准原文保存在 根目录的 [LICENSE](../../LICENSE) 和 [LICENSE-CC-BY-4.0.txt](../../LICENSE-CC-BY-4.0.txt)。

必须说清一个边界：**CC BY 4.0 开放规范文本，但不授予实现规范所需的专利权。** 若准备把 OGOP 作为供独立实现者正式采用的标准，或接收外部核心规范贡献，应在该节点明确专利承诺方案；不能把文档开放称为已经完成标准专利政策。[CC BY 4.0 §2(b)(2)](https://creativecommons.org/licenses/by/4.0/legalcode.en)

## 05 许可选择

| 选项 | 适合做什么 | 当前判断 |
|---|---|---|
| Apache-2.0 | 代码、构建工具、模型实现与适合复用的代码示例；允许商业使用，有范围限定的贡献者专利授权 | 推荐用于代码；不是全规范独立实现的万能专利许可 |
| CC BY 4.0 | 原创文档的复制、修改与传播，保留署名、许可及修改说明 | 推荐用于当前研究稿与规范文本；不开放专利、商标 |
| CC0 1.0 | 在允许范围内放弃版权与相关权利，并提供后备许可 | 不作为全仓默认；放弃署名要求也不能解决专利问题 |
| OWF CLA 1.0 ＋ OWFa 1.0 | 开发期贡献与指定版本的规范版权／专利承诺 | 若进入正式标准采用阶段，优先再选这条；需实际授权主体、签署与版本记录 |
| Community Specification 1.0 | 将规范许可、参与、专利排除与共识治理组成一套流程 | 当前不推荐；不能只贴 LICENSE 却不履行其流程 |

依据：[Apache-2.0 §§2–6](https://www.apache.org/licenses/LICENSE-2.0)、[CC BY 法律文本](https://creativecommons.org/licenses/by/4.0/legalcode.en)、[CC0 §4(a)](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en)、[OWF 协议用途](https://www.openwebfoundation.org/the-agreements/the-owf-1-0-agreements-granted-claims)。

Apache 的专利授权限于其条款定义的贡献及相关组合，不表示第三方所有专利已获许可；使用 Apache 代码也不要求游戏整体必须开源。商标授权有明确排除。[Apache-2.0 §§3、4、6](https://www.apache.org/licenses/LICENSE-2.0)

OWF CLA 面向开发中的贡献；OWFa 对指定规范版本提供版权许可、专利不主张及相关承诺，具有规定的实施范围和防御性终止条件。应保留签署主体和版本记录；单纯把协议文本复制进仓库不证明每位权利人已经签署。两者都不能消除不参与第三方的专利风险。[CLA 原文](https://www.openwebfoundation.org/the-agreements/the-owf-1-0-agreements-granted-claims/owf-contributor-license-agreement-1-0-copyright-and-patent)、[OWFa 原文](https://www.openwebfoundation.org/the-agreements/the-owf-1-0-agreements-granted-claims/owfa-1-0)

Community Specification 1.0 实际包含贡献协议、Scope、Notices、许可与治理。许可 §§2–3 有实施者接受方式、专利承诺及排除机制，治理有共识与申诉要求。它不是“CC BY 加一页说明”，也不以强制使用付费服务为前提；对当前小规模研究，其额外成本主要是人的流程维护。[入门流程](https://github.com/CommunitySpecification/Community_Specification/blob/8a05e46d768ac0525af882b619c42f3380a9e869/getting-started.md)、[许可](https://github.com/CommunitySpecification/Community_Specification/blob/8a05e46d768ac0525af882b619c42f3380a9e869/01-community-specification-license-v1.md)、[治理](https://github.com/CommunitySpecification/Community_Specification/blob/8a05e46d768ac0525af882b619c42f3380a9e869/05-governance.md)

## 建议的最小落地范围

| 仓库内容 | 拟定许可或处理 |
|---|---|
| 模型实现、构建工具、未来 SDK／合约与机器可用测试向量 | Apache-2.0；第三方依赖保留各自条款 |
| Core 规范、白皮书、原创研究说明及对应生成文档 | CC BY 4.0；嵌入的可复用代码示例明确另按 Apache-2.0 |
| OGO／OGOP 名称、Logo、品牌图像 | 不随上述版权许可授权作为他人品牌；另列标志使用范围 |
| 外部评审原文、第三方图片／文本、引用材料 | 不擅自重新许可；逐项保持来源及原权利状态 |

落地只需两份许可原文，加三份短说明：[README 许可说明](../../README.md#仓库许可) 解释适用路径，`CONTRIBUTING.md` 解释贡献按相同许可进入，`TRADEMARKS.md` 说明真实描述兼容关系与冒充官方的区别。接受外部代码贡献时可加入 DCO 1.1 原文及 sign-off 规则，不必部署机器人；DCO 证明提交者有权贡献，不是额外的规范专利许可。[Linux Foundation DCO 指引](https://bestpractices.linuxfoundation.org/ip/contribution-mechanisms-dco.html)

说明应保留以下限制：实际授权来自有权的个人或实体，不假定 OGO 品牌已是注册法人；不得标成注册商标或声称所有商标已核准；名称的合理提及与引用不等于获得官方认证。别人按许可使用、修改、商用代码／文档可以，不能因此冒充 OGO。

本项目开放规范不会把采用 OGOP 的游戏代码、素材或著作权一并开放，也不会改变玩家购买的具体游戏许可。今后补充 OWF 专利承诺需要实际权利人明确同意，不能靠修改 README 自动追溯取得既有贡献者的专利授权。

本次不运行合约、不生成 PDF、不引入治理服务。后续成本主要是一轮路径标注与权利来源核对；无需常驻服务或新增计算基础设施。

## 04 名称初筛

**现有证据足以提醒缩写和相邻领域的混淆风险，不足以得出“商标已清除”或“必须改名”。** 正式名称继续冻结。推广时优先完整表达 **Open Game Ownership Protocol — OGOP by OGO**，避免只用裸缩写或被写成 OGP。

| 项目 | 本次结果 | 解释 |
|---|---|---|
| 相邻游戏协议 | Open Game Protocol 官方开发文档使用 OGP，包含游戏注册接口 | 同领域近名，应明确区分；不是侵权结论 |
| OGOP 软件用例 | i-wave 产品页列出用于 OCT 数据的 OGOP 处理库 | 缩写已用于软件，须纳入后续商标核对；并非已核实注册权 |
| 其他 OGOP 使用 | 不丹 One Gewog One Product 官方项目使用 OGOP | 说明缩写不独占；与电子游戏领域距离不同 |
| npm／PyPI／crates | `ogop` 与 `open-game-ownership-protocol` 六个精确查询均返回 404 | 本次端点未找到；不保证可注册、未保留或没有混淆包名 |
| GitHub | `ogop in:name` 返回多个项目，含 `suppero/ogop`、`OliverEvans08/OGOP`；完整项目名查询在当前认证视图返回自有仓库 | 仓库名按账号命名空间管理；不是商标排他性或全站唯一性证明 |
| Steam | 美国区 OGOP 查询返回近似名 Ogopogo，未返回完全同名项目 | 单地区、单次搜索，不是全球商店审核 |
| App Store | 线索 app id 1592554338 在 Apple 美国区 lookup 返回零结果 | 无法验证该地区当前上架，不能证明全球不存在同名 App |
| 域名 | 通过 IANA RDAP bootstrap 直查：`ogop.org` 与 `ogop.com` 有注册记录；`opengameownershipprotocol.org` 与 `opengamingoasis.org` 返回 404 | 404 也不构成注册保证；两个短域名已被占用，未购买或申请任何域名。完整结果见 `name-checks-followup.json` |
| 正式商标 | 查看 WIPO 数据库入口；未完成 WIPO／USPTO／EUIPO／CNIPA 的逐项检索和近似标识审查 | 正式 clearance 留待明确拟使用／注册地区时完成 |

一手来源：[Open Game Protocol 文档](https://docs.opengameprotocol.com/build-on-og/open-game-endpoints/market)、[OGOP 软件产品页](https://i-wave.com/product_item_en/5726-ogop/)、[不丹 OGOP 项目](https://ogop.bt/ogop/)、[WIPO Global Brand Database](https://www.wipo.int/en/web/global-brand-database)。查询端点与 HTTP 结果见 [name-checks.json](name-checks.json)。GitHub 为当前授权视图的只读检索，不将自有私有仓库视为公开收录。

本次未申请商标、未购买域名、未占用包名、未改名。后续只在准备实际公开运营或注册时，按拟使用地区与软件／游戏相关商品服务做针对性排查，不开展无限扩张的全球检索。

## 状态与停止点

- 0004：`SCOPED_NAMING_REVIEW_COMPLETE`；已完成约定平台、相邻名称、精确包名与 RDAP 域名初筛。正式商标 clearance 仍是实际公开／注册地区确定后的发布门槛，不在本次小范围任务中虚报为已清除。
- 0005：`DONE_LIGHTWEIGHT_LICENSE_POLICY`；代码 Apache-2.0、原创规范／研究文本 CC BY 4.0、品牌独立说明已落库。暂不采用 CLA、DCO 服务、Community Specification 或额外治理平台；正式标准阶段再单独裁决专利承诺。
- PDF 封面：`WAITING_USER_DIRECTION`；用户要求稍后讨论，当前 PDF 未改动。
- 白皮书与 Core 继续保持此前状态。本次没有把许可建议写成已经采用的法律政策。
