# OGOP 白皮书与综合研究报告 / Whitepaper and Research Report

[中文](#中文) | [English](#english)

## 中文

### OGOP：独立于销售平台的游戏所有权协议

[阅读 12 页中文白皮书](ogop-independent-game-ownership.pdf) · [Markdown 源稿](ogop-independent-game-ownership.md) · [English PDF](ogop-independent-game-ownership.en.pdf)

本文从三份游戏停服公告出发，比较公共登记机制，讨论许可转让的法律依据，推导旧设备的离线期限。第 6.5 节报告[凭证判定一致性检验与离线期起算方式对照](../validation/core-v0.2/offline/README.md)的结果。文末列出对应的规范条款和参考文献。

### 综合研究报告 · 原白皮书 v0.3

**2026-12-29 审阅稿**　[PDF](open-game-ownership-protocol-whitepaper.pdf) · [Word](open-game-ownership-protocol-whitepaper.docx) · [TeX](open-game-ownership-protocol-whitepaper.tex) · [Markdown 源稿](open-game-ownership-protocol-whitepaper.md)

三种文件来自提交 `6c09aef2aca74d83f44c5a668090b606d5931a71`。[发布清单](release-manifest.json)采用 `current-inputs`，记录源稿、构建脚本、字体和导出文件的 SHA-256。重建步骤见[发布说明](../RELEASING.md)。

- **PDF** 共 19 页。封面导读说明阅读范围，第 2 页是单页目录，第 3 页开始中英文摘要。正文使用 11 pt 思源黑体，行距 17.5 pt。文件含中文语言标记、结构标签和 50 个分层书签。
- **Word** 嵌入思源黑体常规与粗体子集，保留可更新的一级目录和章节链接。编辑时如需添加新字形，请安装完整版 Source Han Sans CN VF，并在 Word 中更新目录页码。
- **TeX** 使用相同的源稿、文献和标题层级，已用 Tectonic 编译。重新编译需要仓库中的[封面标志](../brand/ogop-cover-logo.png)和配套字体。发行 PDF 另由带语义标签的排版流程生成，两者的分页可能不同。

本次只检查了文本、文档结构、链接、字体、编译和哈希。没有检查页面外观，也没有进行 PDF/UA 合规认证。下载文件中的仓库链接指向来源提交，该提交推送后才能通过 GitHub 打开。

## English

### OGOP: A Protocol for Independent Game Ownership

[Read the 12-page English whitepaper](ogop-independent-game-ownership.en.pdf) · [Markdown source](ogop-independent-game-ownership.en.md) · [中文 PDF](ogop-independent-game-ownership.pdf)

The paper compares public registries, examines the legal basis for license transfers, and derives a bound on offline use after transfer. Section 6.5 reports [conformance tests and a comparison of two starting points for offline validity](../validation/core-v0.2/offline/README.md). A cross-reference maps the argument to the OGOP specifications.

### Comprehensive research report · Original v0.3 whitepaper

**2026-12-29 review draft**　[PDF](open-game-ownership-protocol-whitepaper.pdf) · [Word](open-game-ownership-protocol-whitepaper.docx) · [TeX](open-game-ownership-protocol-whitepaper.tex) · [Markdown source](open-game-ownership-protocol-whitepaper.md)

All three exports use commit `6c09aef2aca74d83f44c5a668090b606d5931a71`. The [manifest](release-manifest.json) uses `current-inputs` and records SHA-256 hashes for the source, build scripts, fonts and outputs. See the [release guide](../RELEASING.md#english) for rebuild instructions.

- **PDF** has 19 pages. A cover introduction precedes the single contents page on page 2. The Chinese and English abstracts start on page 3. Body text uses 11 pt Source Han Sans with 17.5 pt leading. The PDF includes language metadata, structure tags and 50 hierarchical bookmarks.
- **Word** embeds regular and bold subsets of Source Han Sans and includes an updatable chapter-level contents field with links. Install the full Source Han Sans CN VF family for additional characters and refresh page numbers in Word after editing.
- **TeX** uses the same manuscript, references and heading hierarchy and has been compiled with Tectonic. Recompilation needs the repository’s [cover logo](../brand/ogop-cover-logo.png) and fonts. The tagged distribution PDF uses a separate typesetting path, so pagination can differ.

Checks covered text, structure, links, fonts, compilation and hashes. No visual review or PDF/UA certification was performed. Repository links in the downloads resolve on GitHub once the source commit is pushed.
