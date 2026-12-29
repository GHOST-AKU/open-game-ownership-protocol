<a id="文档构建与发布"></a>

# 文档构建与发布 / Document Build and Release

[中文](#中文) | [English](#english)

## 中文

中文部分是本文件的维护基准；英文部分是对应译文。两部分必须同步更新，翻译不改变发布状态或验收范围。

状态：Operational，2026-12-29。事实来源规则见[文档地图](DOCUMENTATION_MAP.md)。本流程准备公开分发材料，不改变仓库可见性、不宣布技术草案冻结，也不创建实现发行版。

### 当前分发状态

[白皮书 v0.3](whitepaper/README.md) 已从 2026-12-29 的同一份源稿重新生成 PDF、DOCX 和 TeX。来源提交为 `6c09aef2aca74d83f44c5a668090b606d5931a71`。[清单](whitepaper/release-manifest.json)采用 `current-inputs`，严格核对提交、工作树中的直接输入和三份产物。

Windows 运行包另见 [alpha.2 发行记录](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md)，当前进度见[实施状态](implementation/current-status.md)。本文件仅负责文书构建。

### 发布什么

- 白皮书 v0.3 审阅稿：从 Markdown 生成 PDF、DOCX 和可编译 TeX，保留相同版本、编辑日期和引用来源。
- Core、Commerce、Marketplace：当前仍为草案；对应版本冻结并有适当评审记录之后，再决定是否发布规范 PDF。
- README、DECISIONS、MVP、验收计划和研究：默认只维护 Markdown。历史图不进入当前白皮书构建。
- NAMING 1.0 的生效范围独立于其是否生成 PDF。没有“一文件一 PDF”的要求。

### 构建输入与工具

[Markdown](whitepaper/open-game-ownership-protocol-whitepaper.md)、[文献库](whitepaper/references.bib)和[编号样式](whitepaper/ogop-numeric.csl)供三个导出器共用。[链接过滤器](tools/publication-links.lua)把相对路径改写为指向来源提交的 GitHub 链接。

- **PDF** 使用 [HTML 打印模板](whitepaper/pandoc-print.html)和[带标签的打印脚本](tools/print_whitepaper.py)。Chrome 先确定章节页码，再生成含页码的目录并复核分页与语义标签。
- **TeX** 使用 [LaTeX 模板](whitepaper/pandoc-latex-template.tex)和[表格过滤器](tools/whitepaper-tables.lua)。Tectonic 的编译检查产物留在 `tmp/publication/`，与带标签的发行 PDF 分开。
- **Word** 使用[样式脚本](tools/style_docx.py)写入字体、段落、可更新目录和标题。PDF 和 Word 都嵌入思源黑体的常规和粗体子集。

本次环境为 Windows、PowerShell 7、Pandoc 3.9、Tectonic、Python 3.12 和 Chrome 稳定版。Python 依赖为 `python-docx`、`lxml`、`fonttools`、`playwright` 和 `pypdf`，版本见[清单](whitepaper/release-manifest.json)。脚本使用本机 Chrome。Tectonic 首次使用需要下载支持文件。

[字体脚本](tools/publication_fonts.py)从 Adobe 的固定提交获取 Source Han Sans CN VF 2.005，校验 SHA-256 后按本稿字符生成 400 和 700 两个字重。离线构建可按清单预置 `tmp/publication/fonts/SourceHanSansCN-VF.ttf` 和 Tectonic 缓存，无需全局安装字体。运行完整流程会先准备字库，再编译 TeX 和生成 Word 文件。

### 重建步骤

在仓库根目录执行；下面的 `python` 须指向真实 Python，而非 Windows 应用商店占位程序。

```powershell
python -m unittest discover -s tools -p 'test_repository_checks.py'
python tools/check_docs.py --allow-pending-artifacts
python validation/core-v0.2/run_validation.py
git diff --check
```

源码评阅完成后先提交 Markdown、模板、脚本和输入资产。发布构建要求所有构建输入与来源提交的字节完全一致；这样清单中的提交可以直接取回源文件。

```powershell
pwsh -File tools/build_release.ps1 -Pandoc pandoc -Python python -Tectonic tectonic
python tools/check_docs.py
python tools/release_manifest.py verify --current-inputs
git diff --check
```

`build_release.ps1` 依次检查来源提交、生成 TeX／PDF、生成并整理 DOCX、写入 `whitepaper/release-manifest.json`，将新清单的校验范围设为 `current-inputs`。清单记录全部直接构建输入和产物 SHA-256、工具／字体环境、来源文件和提交。任一阶段失败即停止；旧产物不能通过来源／哈希检查冒充本次结果。单独运行 Word 脚本前须先用 `build_pdf.ps1` 生成本稿字库，但只有完整构建和验证后才更新发布清单。

发布产物和本轮检查报告另作提交。来源提交在前，产物提交在后，避免把尚不存在的产物提交写回 PDF 自身。重建后文件元数据、压缩库或字体版本可能改变输出字节；内容重现与字节哈希一致是两项检查，清单哈希标识当前分发的具体文件。

### 分开验收

1. **Markdown／链接**：`check_docs.py` 用 Pandoc 解析，核对本地文件、标题锚点、引用键和围栏，并核验 Commerce 最小单位算例与 CF-01／CF-03 一致。规范与模型的历史差异另由 Git 评审；外部 URL 只统计，不以本地检查冒充网络可达性或来源内容核验。
2. **协议回归**：运行现有 112 个向量与两个模型，不在运行过程中生成或修改预期。报告中 Core 源码哈希会因编辑注变化而更新；原 107 个案例保持不变，新增 5 个边界案例另有明确预期。
3. **构建／结构**：核验清单；检查 PDF 页数、文本、引用和链接，DOCX 的包结构与超链接；无未解析引用或缺失字形。
4. **本次检查范围**　19 页 PDF 中有 18 个一级标题、32 个二级标题和 4 张表。目录第 2 页，所有章节书签目标都含有对应标题。Word 标题顺序与 PDF 一致，TeX 完成编译。没有进行视觉检查或 PDF/UA 认证。
5. **状态／发布**：按相应工作项记录证据和未完成范围，再同步线上清单；#3／#4 的实施任务保持独立。不得将本轮内部编辑复核称为外部同行评审或生产认证。

## English

The Chinese section is the maintenance source for this file; the English section is its corresponding translation. Both sections must be updated together, and translation does not change release status or acceptance scope.

Status: Operational, 2026-12-29. See the [documentation map](DOCUMENTATION_MAP.md#english) for rules governing sources of truth. This process prepares materials for public distribution. It does not change repository visibility, declare a technical draft frozen, or create an implementation release.

### Current distribution status

[Whitepaper v0.3](whitepaper/README.md#english) was rebuilt from the same 2026-12-29 source for PDF, DOCX and TeX. The [manifest](whitepaper/release-manifest.json) uses `current-inputs` to check source commit `6c09aef2aca74d83f44c5a668090b606d5931a71`, all direct working-tree inputs and the three exports.

Windows runtime packages are documented separately in the [alpha.2 release record](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md#english); see [implementation status](implementation/current-status.md#english) for progress. This file covers document publication only.

### What is released

- Whitepaper v0.3 review draft: generate PDF, DOCX, and compilable TeX from Markdown while preserving the same version, editorial date, and cited sources.
- Core, Commerce, and Marketplace: these remain drafts. Decide whether to publish specification PDFs only after the corresponding versions are frozen and have appropriate review records.
- README, DECISIONS, MVP, acceptance plans, and research: maintain as Markdown by default. Historical figures are not included in the current whitepaper build.
- The effective scope of NAMING 1.0 does not depend on whether a PDF is generated. There is no requirement to produce one PDF per file.

### Build inputs and tools

The three exports share [Markdown](whitepaper/open-game-ownership-protocol-whitepaper.md), [references](whitepaper/references.bib) and [CSL](whitepaper/ogop-numeric.csl). The [link filter](tools/publication-links.lua) targets the source commit on GitHub.

- **PDF** uses the [print template](whitepaper/pandoc-print.html) and [tagged PDF script](tools/print_whitepaper.py). Chrome determines chapter pages, fills the contents page, then checks pagination and semantic tags.
- **TeX** uses the [LaTeX template](whitepaper/pandoc-latex-template.tex) and [table filter](tools/whitepaper-tables.lua). Tectonic’s compile-check PDF stays in `tmp/publication/`, separate from the tagged distribution PDF.
- **Word** uses the [styling script](tools/style_docx.py) for fonts, paragraphs, an updatable contents field and headings. PDF and Word embed regular and bold Source Han Sans subsets.

This build used Windows, PowerShell 7, Pandoc 3.9, Tectonic, Python 3.12 and local stable Chrome. Install `python-docx`, `lxml`, `fonttools`, `playwright` and `pypdf` at the versions in the [manifest](whitepaper/release-manifest.json). Tectonic may download support files on first use.

The [font script](tools/publication_fonts.py) retrieves Source Han Sans CN VF 2.005 from a pinned Adobe commit, checks SHA-256 and produces 400 and 700 weight subsets. For an offline build, prepopulate `tmp/publication/fonts/SourceHanSansCN-VF.ttf` using the manifest and cache Tectonic’s resources. The full build prepares the fonts before compiling TeX and creating Word output. No system font installation is required.

### Rebuild procedure

Run these commands from the repository root. The `python` below must refer to an actual Python interpreter, not the Windows Store placeholder.

```powershell
python -m unittest discover -s tools -p 'test_repository_checks.py'
python tools/check_docs.py --allow-pending-artifacts
python validation/core-v0.2/run_validation.py
git diff --check
```

After source review, first commit the Markdown, templates, scripts, and input assets. A release build requires every build input to be byte-identical to the source commit, allowing the files recorded in the manifest to be retrieved directly from that commit.

```powershell
pwsh -File tools/build_release.ps1 -Pandoc pandoc -Python python -Tectonic tectonic
python tools/check_docs.py
python tools/release_manifest.py verify --current-inputs
git diff --check
```

`build_release.ps1` checks the source commit, generates TeX and PDF, generates and styles the DOCX, and writes `whitepaper/release-manifest.json` with verification scope `current-inputs`, in that order. The manifest records SHA-256 values for all direct build inputs and artifacts, the tool and font environment, source files, and commit. Any failed stage stops the process; old artifacts cannot pass source or hash checks and masquerade as current output. Run `build_pdf.ps1` before a standalone Word build to prepare current fonts. The manifest is updated only by the complete release workflow.

Release artifacts and the checks for that release are committed separately. The source commit comes first and the artifact commit second, avoiding a reference to an artifact commit that does not yet exist being written back into the PDF itself. After rebuilding, file metadata, compression libraries, or font versions may change output bytes. Content reproducibility and byte-hash equality are separate checks; manifest hashes identify the exact files in the current distribution.

### Separate acceptance checks

1. **Markdown and links**: `check_docs.py` parses with Pandoc, checks local files, heading anchors, citation keys, and fenced blocks, and verifies that the Commerce minimum-unit example is consistent with CF-01 and CF-03. Historical differences between specifications and models are reviewed separately through Git. External URLs are counted only; a local check must not be presented as proof of network availability or source-content verification.
2. **Protocol regression**: run the existing 112 vectors against both models without generating or modifying expected results during execution. The Core source hash in the report changes when editorial notes change. The original 107 cases remain unchanged, and the five added boundary cases have separate explicit expectations.
3. **Build and structure**: verify the manifest; inspect PDF page count, text, citations, and links, along with DOCX package structure and hyperlinks; confirm that no references remain unresolved and no glyphs are missing.
4. **Scope of this check** — The 19-page PDF has 18 top-level headings, 32 second-level headings and four tables. Page 2 contains the contents. Each bookmark’s destination includes its heading. Heading order matches Word. TeX compiled. No visual review or PDF/UA certification was performed.
5. **Status and release**: record evidence and incomplete scope against the applicable work item before synchronizing the online manifest. The implementation tasks in #3 and #4 remain separate. Do not describe this internal editorial review as external peer review or production certification.
