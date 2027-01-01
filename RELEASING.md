<a id="文档构建与发布"></a>

# 文档构建与发布 / Document Build and Release

[中文](#中文) | [English](#english)

## 中文

[白皮书](whitepaper/README.md)分别提供中文和英文源稿与 PDF。[综合研究报告](research/comprehensive-report/README.md)使用独立的构建流程，从一份 Markdown 生成带标签的 PDF、Word 和 TeX。游戏发行与下载见[实施状态](implementation/current-status.md)。

### 重建综合研究报告

使用 PowerShell 7、Pandoc 3.9、Tectonic、Chrome 和 Python 3.12。Python 依赖包括 python-docx、lxml、fonttools、playwright 和 pypdf。[字体脚本](tools/publication_fonts.py)校验思源黑体的 SHA-256 并生成字形子集。离线构建请预置 `tmp/publication/fonts/SourceHanSansCN-VF.ttf` 和 Tectonic 缓存。

先提交源稿、模板、脚本和输入资产。在仓库根目录运行下列命令。构建脚本核对输入与 HEAD，将报告中的仓库链接固定到来源提交，并记录产物哈希。

```powershell
pwsh -File tools/build_release.ps1 -Pandoc pandoc -Python python -Tectonic tectonic
python tools/release_manifest.py verify --current-inputs
python tools/check_docs.py
```

[清单](research/comprehensive-report/release-manifest.json)记录来源、依赖版本及输入输出哈希。TeX 编译结果位于 `tmp/publication/`，发行 PDF 由 Chrome 生成。

## English

The [whitepaper](whitepaper/README.md#english) has separate Chinese and English sources and PDFs. The [research report](research/comprehensive-report/README.md#english) uses one Markdown manuscript to generate tagged PDF, Word and TeX exports. See [implementation status](implementation/current-status.md#english) for game downloads.

### Rebuild the research report

Use PowerShell 7, Pandoc 3.9, Tectonic, Chrome and Python 3.12 with python-docx, lxml, fonttools, playwright and pypdf. The [font script](tools/publication_fonts.py) checks the Source Han Sans SHA-256 digest and subsets the fonts. For offline builds, cache Tectonic resources and place the font at `tmp/publication/fonts/SourceHanSansCN-VF.ttf`.

Commit the manuscript, templates, scripts and input assets first. Run the commands above from the repository root. The build compares inputs with HEAD, pins repository links to the source commit and records tool versions and hashes in the [manifest](research/comprehensive-report/release-manifest.json). Tectonic compiles TeX under `tmp/publication/`. Chrome generates the tagged PDF.
