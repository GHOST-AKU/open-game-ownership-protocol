# 工作稿导读

日期：2026-09-16。分类：informative／publication introduction。本文解释本册组成，不新增协议要求。

本册为 **OGOP Technical Specification Set — Working Draft**。它依次刊载 Core、MVP Transfer、Commerce、Marketplace、Naming 和 Core-next；每份文档首页列出独立 ID、版本、成熟度、角色及符合性范围。前四份为 candidate normative 草案，Naming 1.0 为已生效规范，Core-next 为拟议未来要求／非规范参考材料。

候选规范可以定义其声明范围内的要求，但不是生产就绪或正式冻结的承诺。Core-next 的 A 区记录已接受未来保证，B 区只是条件化工程参考，C 区保持未决。不要将 B 区方案当成已经采纳的运行接口。

MVP Transfer 只解决 #3 的销售入口与基数绑定阻塞，不修改 Core v0.2 的 OPEN_TRANSFER，也不声称完整实现未来 Core。它的独立 profile 身份、原子交割、首购记录及 epoch 关系见组件正文；精确部署编码和真实执行仍需 #3 完成。

## 事实来源与证据

各 Markdown 源文件在自己的组件／版本范围内具有判定权；本册是派生阅读视图。权威性、冲突处理与文档职责以[文档地图](../../DOCUMENTATION_MAP.md)为准。文中章节号属于该组件，跨组件引用均写出名称。封面版本清单与组件状态来自机器可读元数据，不手工维护另一份正文。

现有证据为 **Core semantic model validation：107 个显式预期 × 2 个模型**，以及独立的整数算例回归。没有真实签名、证明、合约、部署或跨团队互操作认证。Commerce／Marketplace 的 43 个计划场景仍未执行，算术回归不等于资金结算验证。MVP 实施范围和历史评审未作为规范章节印入。

[规范集合快照](../specification-set.json)记录组件、状态、依赖及验证材料；[构建清单](working-draft-manifest.json)记录来源提交、输入和产物哈希。快照标识不是 OGOP 协议版本，不替代组件版本。源码中的快照／产物链接指向同次构建的附件；所有其他仓库引用固定到来源提交。

## 阅读与复现

[规范入口](../README.md)提供所有材料的分类；[生命周期](../document-lifecycle.md)定义元数据及规范用语；[发布说明](../../RELEASING.md)给出构建和验证命令。来源提交与产物提交分开，快照及产物不写回自己所引用的来源提交。PDF／DOCX 在不同字体或运行时下可能有不同字节；哈希标识本次具体产物，复现另核对内容和结构。
