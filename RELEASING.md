# 文档构建与发布

状态：Operational，2026-09-19。事实来源规则见[文档地图](DOCUMENTATION_MAP.md)。本流程准备公开分发材料，不改变仓库可见性、不宣布技术草案冻结，也不创建实现发行版。

## 发布什么

- 白皮书 v0.3 审阅稿：从 Markdown 生成 PDF、DOCX 和中间 TeX，保留相同版本、编辑日期和引用来源。
- Core、Commerce、Marketplace：当前仍为草案；对应版本冻结并有适当评审记录之后，再决定是否发布规范 PDF。
- README、DECISIONS、MVP、验收计划、研究和编辑记录：默认只维护 Markdown。历史图与旧评审不进入当前白皮书构建。
- NAMING 1.0 的生效范围独立于其是否生成 PDF。没有“一文件一 PDF”的要求。

## 构建输入与工具

编辑源为 [Markdown](whitepaper/open-game-ownership-protocol-whitepaper.md)，引用数据为 [references.bib](whitepaper/references.bib)，编号样式为 [CSL](whitepaper/ogop-numeric.csl)。PDF 使用 [LaTeX 模板](whitepaper/pandoc-latex-template.tex)和表格过滤器；DOCX 使用 [Word 样式脚本](tools/style_docx.py)。[发布链接过滤器](tools/publication-links.lua)把 Markdown 相对文档链接转换成来源提交的 GitHub 链接，使单独下载的文件可导航。

本轮可复现环境是 Windows + PowerShell 7，Pandoc、Tectonic、Python（带 python-docx）与 Node.js（模型检查）。PDF 字体为 Times New Roman、Arial、Consolas、SimSun 和 Microsoft YaHei；字体必须已安装。完整工具版本记录在[发布清单](whitepaper/release-manifest.json)。其他系统须自行提供等效字体环境，不声称跨系统排版逐字节相同。

命令默认从 PATH 查找工具，也可以通过参数传入完整路径；不依赖特定用户名或 Codex 插件位置。Tectonic 首次使用可能下载 TeX 支持文件，离线重建需要已有缓存。

## 重建步骤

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

`build_release.ps1` 依次检查来源提交、生成 TeX／PDF、生成并整理 DOCX、写入 `whitepaper/release-manifest.json`。清单记录全部直接构建输入和产物 SHA-256、工具／字体环境、来源文件和提交。任一阶段失败即停止；旧产物不能通过来源／哈希检查冒充本次结果。单独调用 `build_pdf.ps1` 或 `build_docx.ps1` 可做草稿预览，但只有完整构建和验证后才更新发布清单。

发布产物和本轮检查报告另作提交。来源提交在前，产物提交在后，避免把尚不存在的产物提交写回 PDF 自身。重建后文件元数据、压缩库或字体版本可能改变输出字节；内容重现与字节哈希一致是两项检查，清单哈希标识当前分发的具体文件。

## 分开验收

1. **Markdown／链接**：`check_docs.py` 用 Pandoc 解析，核对本地文件、标题锚点、引用键、围栏、完整章节矩阵、压缩比例，并核验 Commerce 最小单位算例与 CF-01／CF-03 一致。规范与模型的历史差异另由 Git 评审；外部 URL 只统计，不以本地检查冒充网络可达性或来源内容核验。
2. **协议回归**：运行现有 112 个向量与两个模型，不在运行过程中生成或修改预期。报告中 Core 源码哈希会因编辑注变化而更新；原 107 个案例保持不变，新增 5 个边界案例另有明确预期。
3. **构建／结构**：核验清单；检查 PDF 页数、文本、引用和链接，DOCX 的包结构与超链接；无未解析引用或缺失字形。
4. **视觉 QA**：将 PDF 渲染为页面，记录实际查看的页范围及排版问题。DOCX 的结构检查不代表在 Word 中逐页验收。未看的部分必须明确注明。
5. **状态／发布**：按相应工作项记录证据和未完成范围，再同步线上清单；#3／#4 的实施任务保持独立。不得将本轮内部编辑复核称为外部同行评审或生产认证。

正文压缩以 `c5327ab07b969f57ca8661cd7830d1644396cd84` 为基线：去除 YAML 元数据和附录，将 Markdown 链接化为标签、去除引用键和空白后计字符。该口径适合中英混排；公开算法在检查脚本中，PDF 页数不作为硬指标。
