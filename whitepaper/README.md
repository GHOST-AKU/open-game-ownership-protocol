# 白皮书编辑稿与发布快照 / Editorial Draft and Publication Snapshot

[中文](#中文) | [English](#english)

## 中文

白皮书封面使用[静态彩色标志](../brand/ogop-cover-logo.png)。数字展示可选用 [OGOP 三套动态标志](../brand/README.md)，动效文件不参与白皮书构建。

更新：2026-10-29。两类材料均沿用 v0.3 审阅稿版本，但编辑状态不同，不能视为相同文本。

- [当前 Markdown 编辑稿](open-game-ownership-protocol-whitepaper.md)：随仓库维护，MVP 描述已改为“可操作、可复核”。本次未重新生成下载文件。
- 冻结发布快照：[PDF](open-game-ownership-protocol-whitepaper.pdf)、[DOCX](open-game-ownership-protocol-whitepaper.docx)、[TeX](open-game-ownership-protocol-whitepaper.tex)。这些文件对应 2026-09-19 的[来源 Markdown](https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/70fc7a658a00038bea68ac0249a56bef7ea10cb6/whitepaper/open-game-ownership-protocol-whitepaper.md)，其中仍为“约五分钟可理解”。它们不是当前编辑稿的导出件。

[发布清单](release-manifest.json)保留来源提交 `70fc7a658a00038bea68ac0249a56bef7ea10cb6`、全部原始输入及产物哈希、当时工具和字体环境；仅明确标注冻结快照的校验范围。`python tools/release_manifest.py verify` 核验来源提交内的输入和现有产物，并提示当前输入差异。`--current-inputs` 要求当前文件也一致；重建前严格检查会失败，不能通过更新哈希伪装成已经重建。

下一次重建按 [RELEASING](../RELEASING.md)先提交输入，再完整生成三件产物、写入新清单并记录检查边界。成功构建会恢复 `current-inputs` 校验范围，并应同步更新本页的分发状态。当前快照未重新排版，也没有新增视觉验收。

## English

The whitepaper cover uses the [static color logo](../brand/ogop-cover-logo.png). The [three OGOP motion identities](../brand/README.md#english) are available for digital presentations and are not whitepaper build inputs.

Updated: 2026-10-29. Both sets retain the v0.3 review-draft version, but their editorial states differ and they must not be treated as identical text.

- [Current Markdown editorial draft](open-game-ownership-protocol-whitepaper.md): maintained with the repository; the MVP wording now says “runnable, reviewable.” Downloadable artifacts were not rebuilt in this update.
- Frozen publication snapshot: [PDF](open-game-ownership-protocol-whitepaper.pdf), [DOCX](open-game-ownership-protocol-whitepaper.docx), and [TeX](open-game-ownership-protocol-whitepaper.tex). They correspond to the [2026-09-19 source Markdown](https://github.com/GHOST-AKU/open-game-ownership-protocol/blob/70fc7a658a00038bea68ac0249a56bef7ea10cb6/whitepaper/open-game-ownership-protocol-whitepaper.md), whose wording still says “understandable in about five minutes.” They are not exports of the current editorial draft.

The [manifest](release-manifest.json) preserves source commit `70fc7a658a00038bea68ac0249a56bef7ea10cb6`, every original input/output hash, and the recorded tool/font environment. It now explicitly declares frozen-snapshot verification. `python tools/release_manifest.py verify` checks committed source inputs and existing artifacts and reports current input drift. `--current-inputs` additionally requires working-tree equality; it fails until rebuilding. Changing hashes is not a substitute for rebuilding.

For the next rebuild, follow [RELEASING](../RELEASING.md#english): commit inputs, regenerate all three artifacts, write a new manifest, and record verification limits. A successful build restores the `current-inputs` scope; update this page’s distribution status at the same time. The current snapshot has not been reformatted or newly visually reviewed.
