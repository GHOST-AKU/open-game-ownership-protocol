# OGOP Blocks v0.2.0-alpha.2 发行记录 / Release Record

[中文](#中文) | [English](#english)

## 中文

状态：已发布的 Windows x86_64 预发布，不是正式版或完整验收声明。[GitHub Release](https://github.com/GHOST-AKU/open-game-ownership-protocol/releases/tag/ogop-blocks-v0.2.0-alpha.2) 于 2026-10-21 23:23（Asia/Shanghai）发布；2026-10-29 核对元数据时 draft=false、prerelease=true。以下校验值来自 GitHub Release 资产元数据，本轮没有重新下载并验算 ZIP 内容。

| 附件 | 字节 | SHA-256 |
|---|---:|---|
| [ogop-blocks-v0.2.0-alpha.2-windows-x86_64.zip](https://github.com/GHOST-AKU/open-game-ownership-protocol/releases/download/ogop-blocks-v0.2.0-alpha.2/ogop-blocks-v0.2.0-alpha.2-windows-x86_64.zip) | 131003300 | `80577cec76695edcbf3a5786230e97b334611d6cc192b9b1e8162f17d97b0f58` |
| [ogop-storefront-windows-update-2026-10-20.zip](https://github.com/GHOST-AKU/open-game-ownership-protocol/releases/download/ogop-blocks-v0.2.0-alpha.2/ogop-storefront-windows-update-2026-10-20.zip) | 41236 | `50b0edc3cf7f42a4460042a44b0017d5e512b02e4691b994d14e746fbcb98e42` |
| [SHA256SUMS.txt](https://github.com/GHOST-AKU/open-game-ownership-protocol/releases/download/ogop-blocks-v0.2.0-alpha.2/SHA256SUMS.txt) | 285 | `033c70293134758406f2857cbcebeadd66ff136a28fc0767a43589321ecab598` |

首次体验下载完整包 `ogop-blocks-v0.2.0-alpha.2-windows-x86_64.zip`，完整解压后运行 `start.cmd`。累计更新包仅用于已有的 2026-10-19 完整包：先关闭游戏、商店和本地链，覆盖到含 `start.cmd` 的原目录，保留链快照及领取记录。可用 PowerShell 7 的 `Get-FileHash -Algorithm SHA256 <文件路径>` 与校验清单对照。

要求 Windows 10/11 x64、浏览器钱包和支持 OpenGL 3.3 的显卡驱动。连接测试钱包后可领取 1,000 DEV 和 0.01 本地测试 ETH，每份 License 为 100 DEV；均为无现实价值的演示资产。NFT 购买与游戏设备授权是两个步骤，须使用同一钱包。

### 来源与证据

- 店面源码：PR #9 合并提交 [`d8d1847`](https://github.com/GHOST-AKU/open-game-ownership-protocol/commit/d8d1847a8eb8328e38653ef11f3cf483159413c1)，树 `ffed8c41afb4bb0b314787136678192710150480`。源码标识 0.2.0-dev 与包标识 alpha.2 分别维护。
- 原生 EXE/DLL：沿用 2026-10-19 完整包的配对构建，本次店面更新未重编译原生二进制、未重新部署合约。[阶段记录](../mvp-development-status.md)记载 DLL 曾按当时 NFT 部署重建并重新导出 EXE；不能将最新店面提交当作这些二进制的重建来源。
- 初始状态：沿用原包的本地开发部署；更新保留既有链快照与领取记录。现有 Release 元数据未单独列出配对原生构建的精确来源提交、各二进制哈希及初始链快照哈希，标为追溯缺口，不推测补齐。完整 ZIP 哈希仅标识包的字节，不证明各部件的构建来源。
- 已有证据：Release 记录 9 项页面检查通过，并在 Linux Chromium + 真实 Anvil 完成连续两份购买及中英文切换。本轮只核对发布元数据和已有记录，没有重跑这些检查。
- 尚未验收：Windows 实机、真实浏览器钱包扩展全流程、完整游戏授权／离线／转售与资金闭环。旧 Core 模型或独立游戏检查不覆盖这些范围。未将本次文档修订视为视觉验收。

### 后续运行包发布要求

每次发行独立记录标签、包哈希、店面源提交、原生 EXE/DLL 的配对来源与哈希、部署及初始状态来源、复用／重建情况、实际证据和待验收项，再从[当前实施状态](../current-status.md)链接。若无法还原旧部件出处，明确缺失并在下一次受控构建补齐；不得以新提交替代未知来源。文书构建另见 [RELEASING](../../RELEASING.md)。

## English

Status: published Windows x86_64 prerelease, not a stable release or full acceptance claim. The [GitHub Release](https://github.com/GHOST-AKU/open-game-ownership-protocol/releases/tag/ogop-blocks-v0.2.0-alpha.2) was published on 2026-10-21 at 23:23 Asia/Shanghai. Metadata checked on 2026-10-29 reports draft=false and prerelease=true. Asset names, byte counts, and SHA-256 values are listed above; they come from GitHub asset metadata, not a fresh download and hash of the ZIP contents.

For a first installation, download and fully extract the full package, then run `start.cmd`. The cumulative update is for the existing 2026-10-19 full package: stop the game, storefront, and local chain; overlay the original root containing `start.cmd`; preserve chain snapshots and claim records. Compare `Get-FileHash -Algorithm SHA256 <file-path>` in PowerShell 7 with the checksum file.

Requirements: Windows 10/11 x64, a browser wallet, and an OpenGL 3.3-capable graphics driver. A test wallet can claim 1,000 DEV and 0.01 local test ETH; each License costs 100 DEV. These demonstration assets have no real-world value. NFT purchase and in-game device authorization are separate steps using the same wallet.

### Provenance and evidence

- Storefront source: PR #9 merge `d8d1847a8eb8328e38653ef11f3cf483159413c1`, tree `ffed8c41afb4bb0b314787136678192710150480`. Source identifier 0.2.0-dev and package identifier alpha.2 are maintained separately.
- Native EXE/DLL: reused from the paired 2026-10-19 full package. This storefront update did not recompile native binaries or redeploy contracts. The [stage record](../mvp-development-status.md) reports rebuilding the DLL for the then-current NFT deployment and re-exporting the EXE. The latest storefront commit is not proof of their build source.
- Initial state: inherited local development deployment; updates preserve existing chain snapshots and claim records. Release metadata does not separately identify the exact native-build source commit, individual binary hashes, or initial chain snapshot hash. These remain explicit provenance gaps. The full ZIP hash identifies package bytes, not the build origin of every component.
- Existing evidence: the Release records nine passing page checks plus two consecutive purchases and language switching in Linux Chromium with real Anvil. This documentation update checked metadata and existing records only; it did not rerun those checks.
- Pending: Windows hardware, full real browser-wallet-extension workflow, complete game activation/offline/resale and funds workflow. Historical Core models and standalone-game checks do not cover them. This documentation revision is not visual acceptance.

### Future runtime releases

Record each tag, package hash, storefront source commit, paired native EXE/DLL source and hashes, deployment and initial-state provenance, reused/rebuilt components, actual evidence, and pending acceptance; link the record from [current status](../current-status.md#english). Identify unrecoverable historical provenance as missing and complete it in a subsequent controlled build. Document publication is handled separately in [RELEASING](../../RELEASING.md#english).
