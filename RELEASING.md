<a id="文档构建与发布"></a>

# 文档构建与发布 / Document Build and Release

[中文](#中文) | [English](#english)

## 中文

中文部分是本文件的维护基准；英文部分是对应译文。两部分必须同步更新，翻译不改变发布状态或验收范围。

状态：Operational，2026-09-19。事实来源规则见[文档地图](DOCUMENTATION_MAP.md)。本流程准备公开分发材料，不改变仓库可见性、不宣布技术草案冻结，也不创建实现发行版。

### 当前分发状态

白皮书 PDF／DOCX／TeX 保留为 2026-09-19 的[冻结发布快照](whitepaper/README.md)，来源提交及原始输入／产物哈希保持不变。`python tools/release_manifest.py verify` 按清单声明的 `frozen-snapshot` 校验该提交的输入与现存产物，并明确报告当前输入差异；它不声称产物对应当前编辑稿。要要求当前输入完全一致，运行 `python tools/release_manifest.py verify --current-inputs`；在重建之前，当前编辑稿和构建脚本的差异会使此严格检查失败。

Windows 运行包另见 [alpha.2 发行记录](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md)，当前进度见[实施状态](implementation/current-status.md)。本文件仅负责文书构建。

### 发布什么

- 白皮书 v0.3 审阅稿：从 Markdown 生成 PDF、DOCX 和中间 TeX，保留相同版本、编辑日期和引用来源。
- Core、Commerce、Marketplace：当前仍为草案；对应版本冻结并有适当评审记录之后，再决定是否发布规范 PDF。
- README、DECISIONS、MVP、验收计划和研究：默认只维护 Markdown。历史图不进入当前白皮书构建。
- NAMING 1.0 的生效范围独立于其是否生成 PDF。没有“一文件一 PDF”的要求。

### 构建输入与工具

编辑源为 [Markdown](whitepaper/open-game-ownership-protocol-whitepaper.md)，引用数据为 [references.bib](whitepaper/references.bib)，编号样式为 [CSL](whitepaper/ogop-numeric.csl)。PDF 使用 [LaTeX 模板](whitepaper/pandoc-latex-template.tex)和表格过滤器；DOCX 使用 [Word 样式脚本](tools/style_docx.py)。[发布链接过滤器](tools/publication-links.lua)把 Markdown 相对文档链接转换成来源提交的 GitHub 链接，使单独下载的文件可导航。

本轮可复现环境是 Windows + PowerShell 7，Pandoc、Tectonic、Python（带 python-docx）与 Node.js（模型检查）。PDF 字体为 Times New Roman、Arial、Consolas、SimSun 和 Microsoft YaHei；字体必须已安装。完整工具版本记录在[发布清单](whitepaper/release-manifest.json)。其他系统须自行提供等效字体环境，不声称跨系统排版逐字节相同。

命令默认从 PATH 查找工具，也可以通过参数传入完整路径；不依赖特定用户名或 Codex 插件位置。Tectonic 首次使用可能下载 TeX 支持文件，离线重建需要已有缓存。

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
python tools/release_manifest.py verify
git diff --check
```

`build_release.ps1` 依次检查来源提交、生成 TeX／PDF、生成并整理 DOCX、写入 `whitepaper/release-manifest.json`，将新清单的校验范围设为 `current-inputs`。清单记录全部直接构建输入和产物 SHA-256、工具／字体环境、来源文件和提交。任一阶段失败即停止；旧产物不能通过来源／哈希检查冒充本次结果。单独调用 `build_pdf.ps1` 或 `build_docx.ps1` 可做草稿预览，但只有完整构建和验证后才更新发布清单。

发布产物和本轮检查报告另作提交。来源提交在前，产物提交在后，避免把尚不存在的产物提交写回 PDF 自身。重建后文件元数据、压缩库或字体版本可能改变输出字节；内容重现与字节哈希一致是两项检查，清单哈希标识当前分发的具体文件。

### 分开验收

1. **Markdown／链接**：`check_docs.py` 用 Pandoc 解析，核对本地文件、标题锚点、引用键和围栏，并核验 Commerce 最小单位算例与 CF-01／CF-03 一致。规范与模型的历史差异另由 Git 评审；外部 URL 只统计，不以本地检查冒充网络可达性或来源内容核验。
2. **协议回归**：运行现有 112 个向量与两个模型，不在运行过程中生成或修改预期。报告中 Core 源码哈希会因编辑注变化而更新；原 107 个案例保持不变，新增 5 个边界案例另有明确预期。
3. **构建／结构**：核验清单；检查 PDF 页数、文本、引用和链接，DOCX 的包结构与超链接；无未解析引用或缺失字形。
4. **视觉 QA**：将 PDF 渲染为页面，记录实际查看的页范围及排版问题。DOCX 的结构检查不代表在 Word 中逐页验收。未看的部分必须明确注明。
5. **状态／发布**：按相应工作项记录证据和未完成范围，再同步线上清单；#3／#4 的实施任务保持独立。不得将本轮内部编辑复核称为外部同行评审或生产认证。

## English

The Chinese section is the maintenance source for this file; the English section is its corresponding translation. Both sections must be updated together, and translation does not change release status or acceptance scope.

Status: Operational, 2026-09-19. See the [documentation map](DOCUMENTATION_MAP.md#english) for rules governing sources of truth. This process prepares materials for public distribution. It does not change repository visibility, declare a technical draft frozen, or create an implementation release.

### Current distribution status

Whitepaper PDF/DOCX/TeX artifacts remain a [frozen publication snapshot](whitepaper/README.md#english) of 2026-09-19, with the original source commit and input/output hashes preserved. `python tools/release_manifest.py verify` follows the manifest’s `frozen-snapshot` scope, checking committed inputs and existing artifacts and explicitly reporting current input differences. It does not claim that artifacts match the current editorial draft. Use `python tools/release_manifest.py verify --current-inputs` to require current input equality; changes to the editorial draft and build script make that strict check fail until rebuilding.

Windows runtime packages are documented separately in the [alpha.2 release record](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md#english); see [implementation status](implementation/current-status.md#english) for progress. This file covers document publication only.

### What is released

- Whitepaper v0.3 review draft: generate PDF, DOCX, and intermediate TeX from Markdown while preserving the same version, editorial date, and cited sources.
- Core, Commerce, and Marketplace: these remain drafts. Decide whether to publish specification PDFs only after the corresponding versions are frozen and have appropriate review records.
- README, DECISIONS, MVP, acceptance plans, and research: maintain as Markdown by default. Historical figures are not included in the current whitepaper build.
- The effective scope of NAMING 1.0 does not depend on whether a PDF is generated. There is no requirement to produce one PDF per file.

### Build inputs and tools

The editorial source is [Markdown](whitepaper/open-game-ownership-protocol-whitepaper.md), citation data is in [references.bib](whitepaper/references.bib), and numbering style is defined by the [CSL](whitepaper/ogop-numeric.csl). The PDF uses the [LaTeX template](whitepaper/pandoc-latex-template.tex) and a table filter; the DOCX uses the [Word styling script](tools/style_docx.py). The [publication link filter](tools/publication-links.lua) converts relative Markdown document links into GitHub links for the source commit so separately downloaded files remain navigable.

The reproducible environment for this release is Windows with PowerShell 7, Pandoc, Tectonic, Python with python-docx, and Node.js for model checks. PDF fonts are Times New Roman, Arial, Consolas, SimSun, and Microsoft YaHei; these fonts must be installed. Complete tool versions are recorded in the [release manifest](whitepaper/release-manifest.json). Other systems must provide an equivalent font environment and are not claimed to produce byte-identical layout across operating systems.

Commands locate tools on `PATH` by default and may also receive full paths through parameters; they do not depend on a particular user name or Codex plugin location. Tectonic may download TeX support files on first use. Offline rebuilding requires an existing cache.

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
python tools/release_manifest.py verify
git diff --check
```

`build_release.ps1` checks the source commit, generates TeX and PDF, generates and styles the DOCX, and writes `whitepaper/release-manifest.json` with verification scope `current-inputs`, in that order. The manifest records SHA-256 values for all direct build inputs and artifacts, the tool and font environment, source files, and commit. Any failed stage stops the process; old artifacts cannot pass source or hash checks and masquerade as current output. Calling `build_pdf.ps1` or `build_docx.ps1` separately may provide a draft preview, but the release manifest is updated only after the complete build and verification.

Release artifacts and the checks for that release are committed separately. The source commit comes first and the artifact commit second, avoiding a reference to an artifact commit that does not yet exist being written back into the PDF itself. After rebuilding, file metadata, compression libraries, or font versions may change output bytes. Content reproducibility and byte-hash equality are separate checks; manifest hashes identify the exact files in the current distribution.

### Separate acceptance checks

1. **Markdown and links**: `check_docs.py` parses with Pandoc, checks local files, heading anchors, citation keys, and fenced blocks, and verifies that the Commerce minimum-unit example is consistent with CF-01 and CF-03. Historical differences between specifications and models are reviewed separately through Git. External URLs are counted only; a local check must not be presented as proof of network availability or source-content verification.
2. **Protocol regression**: run the existing 112 vectors against both models without generating or modifying expected results during execution. The Core source hash in the report changes when editorial notes change. The original 107 cases remain unchanged, and the five added boundary cases have separate explicit expectations.
3. **Build and structure**: verify the manifest; inspect PDF page count, text, citations, and links, along with DOCX package structure and hyperlinks; confirm that no references remain unresolved and no glyphs are missing.
4. **Visual QA**: render the PDF into pages and record the page range actually reviewed and any layout defects. DOCX structural checks do not constitute page-by-page acceptance in Word. Any portion not reviewed must be identified explicitly.
5. **Status and release**: record evidence and incomplete scope against the applicable work item before synchronizing the online manifest. The implementation tasks in #3 and #4 remain separate. Do not describe this internal editorial review as external peer review or production certification.
