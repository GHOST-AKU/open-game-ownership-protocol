# 规范元数据与文档生命周期

日期：2026-09-16。分类：编辑维护规则（informative／operational）。本文件约束仓库维护流程，不新增 License 权限或与[文档地图](../DOCUMENTATION_MAP.md)竞争的权威层级。

## 组件元数据

每份发布组件以 YAML front matter 中的 `ogop` 对象保存以下字段。值使用 JSON 语法（YAML 的子集）；正文标识与之相符。出版工具将同一数据打印到组件首页并写入快照，避免仅机器能看见成熟度。

| 字段 | 约定 |
|---|---|
| document_id / component / version | 唯一稳定 ID、组件名及独立版本；不能用出版快照号代替 |
| status / date / maintainer | Draft、Review、Last Call 或 Final；本次文档日期；负责维护主体 |
| role / classification | normative、candidate-normative 或 proposed-informative；供读者辨别规范、未来要求及参考内容 |
| supersedes | 被替代的同组件版本列表；没有则为空。元数据澄清不使 Core 0.2 或 Naming 1.0 的语义升级 |
| dependencies | 文档 ID、准确版本及使用范围的列表；依赖是阅读／语义依赖，不表示采纳全部可选能力 |
| conformance_target | 可作符合性要求的精确对象／范围；纯 proposed-informative 材料为 null |

目录和计划不必伪造组件版本；其身份由入口分类。快照列出这些辅助材料的路径、分类及哈希。组件正文包含的参考／未决小节仍遵守局部标记，不能因文件整体为候选规范就把未决选项转为强制要求。

## 轻量生命周期

Draft → Review → Last Call → Final 表示从起草、可评阅、明确范围的最后征询到正式采用。当前技术草案统一标为 Draft；旧标题里的“审阅稿”不自动构成 Review 状态。Naming 1.0 的 Final 来自其已生效决定，其他组件不因此晋级。

晋级须记录维护决定、适用范围、未决事项及证据；Last Call 另记录征询期限和意见处理；Final 记录明确生效日期和批准依据。阶段不是安全认证，也不保证实现存在。允许退回前一阶段，但须更新元数据和理由，不能悄然把草案当成正式规范。

草案若改变判定语义、条款结构或成熟度边界，递增 draft 修订号并说明。仅头部归属／元数据补充且技术正文不变，可保留组件版本，由来源提交区分。Final/stable 的权限、费用、行为、适用范围变化需要新的组件版本及独立决定；纠错或编辑澄清应留下可定位 errata 记录，若影响符合性判断则属于实质修订，不能以 errata 偷改已有权利。Naming 的修订仍须遵守其自身 §6。

## 规范性用语

使用 BCP 14（[RFC 2119](https://www.rfc-editor.org/rfc/rfc2119)、[RFC 8174](https://www.rfc-editor.org/rfc/rfc8174)）的 MUST、MUST NOT、SHOULD、SHOULD NOT、MAY。仅全大写英文和明确规范性上下文中的中文映射有此含义：

| 关键字 | 中文映射 |
|---|---|
| MUST / MUST NOT | 必须、须 / 不得、禁止 |
| SHOULD / SHOULD NOT | 应当、建议 / 不建议；有合理理由时可偏离并记录影响 |
| MAY | 可以、可选；不是必须实现 |

历史、研究、参考方案中的日常“需要”“应当”不自动产生符合性义务。Core-next 的“未来版本须保证”约束将来的采纳设计，不是今天 Core v0.2 的要求。不要机械地把普通说明改成 MUST，也不能用全大写消除草案或未决状态。

## 快照与发行记录

`specification-set.json` 是机器可读的出版快照：标识来源提交、组件版本／状态／依赖、源文件哈希和已执行／计划证据。快照 ID 是分发标签，**不是协议版本**。`working-draft-manifest.json` 保存工具链、所有直接输入及 PDF／TeX 哈希。两者由同一次构建生成；verify 从 Markdown 重算元数据及输入，并对照提交和产物检查漂移。

历史出版物可以继续保留其固定来源提交和哈希；其验证应比较对应历史输入，而非强迫旧 PDF 跟随今天正文更新。当前入口必须明确区分历史和当前工作稿。Markdown 及组件自身的版本始终决定判定范围。
