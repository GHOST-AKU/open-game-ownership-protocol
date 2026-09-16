# 文档构建与发布

状态：Operational，2026-09-15。事实来源规则见[文档地图](DOCUMENTATION_MAP.md)。本流程准备公开分发材料，不改变仓库可见性、不宣布技术草案冻结，也不创建实现发行版。

## 发布什么

- 白皮书 v0.3 审阅稿：从 Markdown 生成 PDF、DOCX 和中间 TeX，保留相同版本、编辑日期和引用来源。
- Core、Core-next、Commerce、Marketplace：当前以一份标明状态的规范审阅合集支持评审和离线阅读。各组件的正式冻结版 PDF 仍待对应版本冻结及适当评审后决定。
- README、DECISIONS、MVP、验收计划、研究和编辑记录：默认只维护 Markdown。历史图与旧评审不进入当前白皮书构建。
- NAMING 1.0 的生效范围独立于其是否生成 PDF。没有“一文件一 PDF”的要求。

## 构建输入与工具

编辑源为 [Markdown](whitepaper/open-game-ownership-protocol-whitepaper.md)，引用数据为 [references.bib](whitepaper/references.bib)，编号样式为 [CSL](whitepaper/ogop-numeric.csl)。PDF 使用 [LaTeX 模板](whitepaper/pandoc-latex-template.tex)和表格过滤器；DOCX 使用 [Word 样式脚本](tools/style_docx.py)。[发布链接过滤器](tools/publication-links.lua)把 Markdown 相对文档链接转换成来源提交的 GitHub 链接，使单独下载的文件可导航。

本轮可复现环境是 Windows + PowerShell 7，Pandoc、Tectonic、Python（带 python-docx）与 Node.js（模型检查）。PDF 字体为 Times New Roman、Arial、Consolas、SimSun 和 Microsoft YaHei；字体必须已安装。完整工具版本记录在[发布清单](whitepaper/release-manifest.json)。其他系统须自行提供等效字体环境，不声称跨系统排版逐字节相同。

命令默认从 PATH 查找工具，也可以通过参数传入完整路径；不依赖特定用户名或 Codex 插件位置。Tectonic 首次使用可能下载 TeX 支持文件，离线重建需要已有缓存。

## 重建步骤

在仓库根目录执行；下面的 `python` 须指向真实 Python，而非 Windows 应用商店占位程序。

```powershell
python tools/check_docs.py --allow-pending-artifacts
python specification/conformance/run_conformance.py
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

1. **Markdown／链接**：`check_docs.py` 用 Pandoc 解析，核对本地文件、标题锚点、引用键、围栏、完整章节矩阵、压缩比例和受保护规范／模型差异。外部 URL 只统计，不以本地检查冒充网络可达性或来源内容核验。
2. **协议回归**：运行现有 107 个向量与两个模型，不生成或修改预期。报告中 Core 源码哈希会因编辑注变化而更新，测试语义和预期仍不变。
3. **构建／结构**：核验清单；检查 PDF 页数、文本、引用和链接，DOCX 的包结构与超链接；无未解析引用或缺失字形。
4. **视觉 QA**：将 PDF 渲染为页面，记录实际查看的页范围及排版问题。DOCX 的结构检查不代表在 Word 中逐页验收。未看的部分必须明确注明。
5. **状态／发布**：按 [Issue #5](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/5)逐项记录证据和未完成范围，再同步线上清单；#3／#4 的实施任务保持独立。不得将本轮内部编辑复核称为外部同行评审或生产认证。

正文压缩以 `c5327ab07b969f57ca8661cd7830d1644396cd84` 为基线：去除 YAML 元数据和附录，将 Markdown 链接化为标签、去除引用键和空白后计字符。该口径适合中英混排；公开算法在检查脚本中，PDF 页数不作为硬指标。

## 规范审阅合集

历史说明（2026-09-16）：本节是旧审阅快照的构建记录，现存 PDF／TeX／清单保持原来源提交。`build_specification_review.py verify` 校验该提交的历史输入和产物，不将当前源文件当作旧版输入。当前工作稿使用下一节的独立入口。

[规范入口](specification/README.md)和[编辑记录](specification/review-edition.md)说明组件版本与范围。合集包含导读、四份规范／要求和条款—验收索引，不包含完整 MVP、研究或历史报告。封面、页眉及各组件状态区分草案与生效规则；生成 PDF 不改变规范效力。

本构建独立于白皮书，使用 Pandoc、Tectonic、Python 及 pypdf。字体为 Times New Roman、Arial、Consolas、SimSun、Microsoft YaHei。脚本不改写 Markdown，不运行协议实现；从 Pandoc AST 合并正文、为书签加组件前缀，并把仓库引用固定到完整来源提交。正文已有章节号保留，不另加一套自动章节号。

```powershell
# 编辑中预览：只写入忽略的 tmp/specification-review，封面标工作区预览。
python tools/build_specification_review.py build --preview --pandoc pandoc --tectonic tectonic

# 提交全部输入后，生成可追溯分发版。
python tools/build_specification_review.py build --pandoc pandoc --tectonic tectonic
python tools/build_specification_review.py verify
python tools/check_docs.py
```

工具参数可以是完整路径。脚本拒绝未提交或与来源提交不符的正式构建输入，输入在构建结束时再次核对；失败不会写入新的分发清单。输出为 `specification/publication/ogop-specification-review.pdf`、中间 TeX 和 `review-manifest.json`。清单记录全部九个直接输入、产物 SHA-256、来源提交、工具与字体、页数及链接结构检查。预览的链接指向其基线提交，尚未提交的新增目标可能不存在，因此预览不能当作可追溯分发版。

先提交源，后提交产物和实际检查结果。重建不保证跨环境逐字节相同；清单标识当前具体产物。完整验收仍包括 PDF 渲染、逐页排版检查和来源／链接核对，不能只依赖文本提取或书签存在。

`check_docs.py` 对未改组件保留原精确保护，对本轮三份编辑组件核对基线条款逐块保留且顺序不变；同时核对 43 个计划场景的索引。原文保留检查不证明新增解释无误，新增内容需对照责任条款审阅。本轮白皮书及其清单保持原发布快照；其中引用的旧草案版本不因规范编辑而伪称重新审阅。

## 技术规范集合工作稿

当前入口为 `tools/build_specification_set.py`，不替换白皮书管线。需要 Python 3.10+（本轮使用随 Codex 安装的 Python）、pypdf、Pandoc、Tectonic、Node.js 及上列字体。Windows 使用 PowerShell 7；可通过参数提供可执行文件绝对路径。

```powershell
python tools/check_commerce_arithmetic.py
python -m unittest discover -s tools -p 'test_specification_tools.py'
python specification/conformance/build_vectors.py
python specification/conformance/run_conformance.py
python tools/check_docs.py --allow-pending-artifacts
# 编辑预览，仅写 tmp/specification-set，不写正式快照。
python tools/build_specification_set.py build --preview --tectonic tectonic
# 提交全部输入后正式构建。
python tools/build_specification_set.py build --tectonic tectonic
python tools/build_specification_set.py verify
python tools/check_docs.py
python tools/build_specification_review.py verify
pwsh -File tools/build_release.ps1 -Python python -Tectonic tectonic
python tools/release_manifest.py verify
```

组件从源文档 ogop front matter 读取；准确依赖版本、角色、成熟度及正文 ID 自动核对。快照输出为 `specification/specification-set.json`，出版清单为 `specification/publication/working-draft-manifest.json`，PDF／TeX 文件名为 `ogop-technical-specification-set-working-draft-2026-09-16`。构建检查 Core 报告的实际输入哈希和 107 个案例、43 个计划 ID、14 个算术案例及 9 行源算例。证据的不同范围独立标识。

正式构建拒绝未提交输入，记录所有直接输入（包括被导入的工具和证据文件）及输出哈希。verify 重算源元数据、快照、依赖、输入和产物；旧报告不能为新输入背书。PDF 内正文引用固定来源提交；同次生成的快照／清单为相对附件链接，不能伪造其存在于更早来源提交。单独分发 PDF 时同时提供快照和构建清单；建议保留目录结构，PDF 与构建清单同目录，规范快照位于其父目录。

全文视觉验收：使用 `pdftoppm -r 110 -png <pdf> <tmp前缀>` 渲染每页，查看所有页面，检查完整正文、表格、代码块、组件边界、目录、页眉页码和链接。记录 PDF SHA-256、页数、实际查看范围和发现／修复问题。结构检查不代替目视验收；最终重建改变版面时重查最终页面。白皮书继续通过原 build_release.ps1 生成 PDF／DOCX／TeX，DOCX 包检查与 PDF 视觉检查分别报告。

Issue #6 的检查不再要求错误算例原样保留：精确保护 Core、Naming、MVP 技术正文及两模型／向量；Commerce 仅开放 §5.3.4 算例和版本记录，Core-next 仅允许列明的成熟度及参考语气修订，Marketplace 技术正文完全保护。整数表和 CF-01/03 另由算术检查核对，不能靠删除检查通过。
