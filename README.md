# OGOP — Open Game Ownership Protocol

**简体中文** · [English](README.en.md)

<p align="center">
  <a href="brand/README.md"><img src="brand/motion/OGOP-Cycle.svg" width="360" height="270" alt="OGOP 动态标志 · 钥匙归位、方块落位与粒子环绕，24 秒连续循环"></a>
</p>

[![Core 0.2 draft](https://img.shields.io/badge/Core-0.2%20draft-31579A?style=flat-square)](specification/core.md)
[![Naming 1.0](https://img.shields.io/badge/Naming-1.0-007963?style=flat-square)](specification/naming.md)
[![Whitepaper · ZH / EN](https://img.shields.io/badge/Whitepaper-ZH%20%2F%20EN-6855A6?style=flat-square)](whitepaper/README.md)
[![112 model cases](https://img.shields.io/badge/Core%20cases-112-17676B?style=flat-square)](validation/core-v0.2/report.md)
[![Windows alpha.2](https://img.shields.io/badge/Windows-alpha.2-8A4C16?style=flat-square)](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md)
[![Code · Apache-2.0](https://img.shields.io/badge/Code-Apache--2.0-286891?style=flat-square)](LICENSE)
[![Docs · CC BY 4.0](https://img.shields.io/badge/Docs-CC%20BY%204.0-545C68?style=flat-square)](LICENSE-CC-BY-4.0)

**如果商店关了，换一台电脑还能玩买过的游戏吗？**

OGOP 是面向买断制电子游戏的开放协议，由 Open Gaming Oasis（OGO）维护。它让兼容的商店、钱包和游戏识别同一份许可证（License）。只要游戏文件、验证资料和所需链状态仍可取得，持有人就能用钱包授权新设备，无需原商店再次批准。依赖服务器的玩法仍取决于服务能否延续。

这里的 **Ownership** 指持有人按许可条款授权设备、转让许可证的最终处分权。游戏著作权、商标权等知识产权仍归各自权利人。转售后，旧设备可能在已有离线凭证到期前继续运行。

## 当前状态

[Naming 1.0](specification/naming.md) 已生效。[Core 0.2](specification/core.md)、[Commerce 0.1](specification/commerce.md) 和 [Marketplace 0.1](specification/marketplace.md) 仍是草案。当前重点是 [Issue #3](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/3) 的本地演示和外部体验，完整游戏与钱包流程尚待验收。

## 从哪里开始

| 目的 | 入口 |
|---|---|
| 了解 OGOP | [官方网站](https://ghost-aku.github.io/ogop-site/) · [网站源码](https://github.com/GHOST-AKU/ogop-site) |
| 理解玩家购买了什么 | [中文白皮书](whitepaper/ogop-independent-game-ownership.pdf) · [English PDF](whitepaper/ogop-independent-game-ownership.en.pdf) · [综合研究报告](research/comprehensive-report/README.md) |
| 试用 Windows 预发布版 | [下载 OGOP Blocks alpha.2](https://github.com/GHOST-AKU/open-game-ownership-protocol/releases/tag/ogop-blocks-v0.2.0-alpha.2) · [安装与校验](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md) |
| 运行 0.2.0-dev 源码 | [本地 MVP](prototype/activation/README.md) · [手机钱包配对](tools/activation-wallet/SHOP.md#手机钱包购买与游戏激活)仅在源码中提供，alpha.2 未包含 |
| 查看已验证的功能和待办 | [当前实施状态](implementation/current-status.md) · [MVP 范围](implementation/mvp.md) · [商业验收计划](implementation/commerce-marketplace-plan.md) |
| 查明哪份文档为准 | [文档地图](DOCUMENTATION_MAP.md) · [决定与取代记录](DECISIONS.md) |

演示使用本地测试资产。购买后，**用持有许可证的钱包在游戏里授权设备**。转售时要分别检查资金交割、新持有人能否激活，以及旧凭证何时失效。

## 仓库结构

- **协议与依据**　`specification/` 保存规范正文。[提案](proposals/core-next.md)、[研究](research/README.md)、[白皮书](whitepaper/README.md)和[模型验证](validation/core-v0.2/scope.md)分别记录候选规则、依据、解释和证据。
- **参考实现**　从 [implementation/ 源码导读](implementation/code-reading-guide.md)进入 [prototype/ 合约](prototype/activation/README.md)、[native/ 授权内核](native/activation-core/README.md)和 [games/ 示例游戏](games/tetris/README.md)。
- **工具与资产**　`tools/` 包含[商店与钱包桥](tools/activation-wallet/SHOP.md)、[出版和检查工具](RELEASING.md)。[品牌资产](brand/README.md)包括[首页透明循环 SVG（24 秒）](brand/motion/OGOP-Cycle.svg)和[原版 MP4 合辑（15 秒）](brand/motion/OGOP-Motion-Reel.mp4)。

## 验证边界

[Core 的 112 个案例](validation/core-v0.2/report.md)由同一作者维护的 Python 与 JavaScript 模型运行，检查授权语义。真实签名、链最终性、支付、硬件和跨团队互操作均在该模型范围之外。本地演示也未经过生产安全认证。

## 参与和许可

请先阅读[贡献说明](CONTRIBUTING.md)和[按路径划分的许可说明](#仓库许可)。原创代码及可复用实现材料采用 Apache-2.0，原创规范、白皮书和研究文本采用 CC BY 4.0。第三方材料沿用原有条件。

**OGOP** 是协议，**OGOP by OGO** 是 OGO 的实现与发行身份。第三方可声明兼容具体版本，这项声明不含 OGO 认证或背书。名称与标志另受 [Naming](specification/naming.md) 和[商标说明](TRADEMARKS.md)约束。

## 仓库许可

本节译自[英文许可说明](README.en.md#repository-licensing)。如有歧义，以英文说明和下列适用的许可证原文为准。

自 2026-09-06 起，本仓库采用一套简明的、按路径划分的许可方案。

### 代码与可复用实现材料

以下原创材料采用 Apache License, Version 2.0 许可：

- `validation/` 中的模型实现和机器可读向量；
- `tools/` 中的构建与渲染工具；
- 在本仓库中新增的原创 SDK、合约或实现代码；
- 明确标注为 Apache-2.0 的代码示例。

完整许可证文本见 [`LICENSE`](LICENSE)。

Apache-2.0 按其条款提供著作权许可和贡献相关的专利许可。它并不授予实现所需的所有第三方专利、商标、游戏或其他资产的许可。

### 原创规范与研究材料

以下原创材料采用 Creative Commons Attribution 4.0 International license（CC BY 4.0）许可：

- Core 规范和评审文档；
- 原创研究、设计、决策和项目文档；
- 白皮书源文件及其生成的出版格式；
- 本仓库中的原创解释性文本，除非文件另有说明。

完整许可证文本见 [`LICENSE-CC-BY-4.0`](LICENSE-CC-BY-4.0)。

CC BY 4.0 要求在适用时提供署名、许可证链接并说明修改。它不授予专利权或商标权，也不会开放游戏内容、第三方材料或下游游戏的源代码。

### 排除的材料

本声明不对以下材料重新许可：

- [`brand/`](brand/README.md) 中的美术资产、名称、静态与动态 Logo 和其他品牌资产，具体见 [`TRADEMARKS.md`](TRADEMARKS.md)；
- 第三方原创同行评审，以及任何引用或链接的第三方材料；
- 在相关文件或上游来源中另行标明自身许可的字体、依赖、图像、数据集和其他材料；
- 任何实现 OGOP 的游戏、游戏资产、服务或内容中的权利。

如果一个文件包含来自多个来源的材料，该文件中的声明以及相应来源的许可证支配各自材料。本仓库层级的路径映射不取代文件专属声明。

### 贡献

贡献条款见 [`CONTRIBUTING.md`](CONTRIBUTING.md)。本声明不采纳 Community Specification 流程、CLA 服务或单独的专利承诺。未来的正式标准可能要求相关权利人提供明确且版本化的专利政策。
