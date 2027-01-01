# 既有机制与贡献边界

状态：research，非规范。迁移日期：2026-09-15。

更详细的源码比较见 [P1 prior art](p1-2026-09-06/prior-art.md)；不是穷尽的新颖性判断。

引用键对应[统一文献库](comprehensive-report/references.bib)，来源用途见[来源记录](comprehensive-report/sources.md)。返回[研究入口](README.md)或[文档地图](../DOCUMENTATION_MAP.md)。

## Related Work 与贡献边界

### 已有机制

Valist 已使用 ERC-1155 软件许可证和钱包门控。Madine 等的 2023 年论文及原型研究了软件许可 NFT、市场与依赖软件的版税分配；这些工作构成 OGOP 所组合机制的已有基础 [@valistlicenses; @valistunity; @valistcode; @madine2023; @madinecode]。

ERC-4907 分离 Owner 与有到期时间的 user；ERC-5643 提出订阅续期、取消和到期接口。前者在核对时为 Final，后者为 Stagnant。FlexNet Publisher 的 BORROW 文档描述了联网借出、占用许可池席位并在借用期内离线使用的机制 [@erc4907; @erc5643; @flexnetborrow]。

| 先例 | 明确覆盖的机制 | 所审材料未规定的 OGOP 语义 |
|---|---|---|
| Valist | 许可 token、钱包门控、购买及版税信息 | 设备 slot、双 epoch、证据锚定本地期限 |
| Madine 等 | 软件许可、市场、依赖收入分配 | 游戏设备授权及离线收敛模型 |
| ERC-4907 | Owner／限时 user | 本地缓存、设备密钥与强制离线到期 |
| ERC-5643 | 订阅生命周期接口 | 买断游戏的设备授权与运行验证 |
| FlexNet BORROW | 浮动席位借用、离线使用 | Owner 链上登记与无发行方运行 signer 的组合 |

表中比较范围限于列出的文档与代码。Valist 采用开放基础设施和分布式交付；其长期保存及退出后的新设备流程仍需按具体实现评估 [@valistarchitecture]。

软件 token 的可转移性不证明底层许可法律上可转售。ERC-2981 版税信息也不证明所有二级市场强制支付版税。比较的 Valist 源码锁定提交 `610178a9`，Madine 原型锁定 `008f6d24`；完整提交号见参考文献。本文没有复现其部署、性能或安全实验 [@valistcode; @madinecode]。

### 本文的贡献与代价

本文提出面向电子游戏的一套明确组合：发行时锁定的权利承诺、Owner 登记的设备授权、双 epoch、证据时间锚定的本地派生、发行方退出后的授权路径，以及支付争议与许可证处分权限隔离。贡献定位是组合规则及其可重复的语义案例，基础机制的新颖性另行评价。

该组合带来设备登记交易成本、公开状态关联风险和链／资料可用性依赖。它不限制密钥克隆、全球离线并发或连续转让后的旧副本总量。具体性能、易用性和商业优势尚需通过实际部署与独立实验检验。
