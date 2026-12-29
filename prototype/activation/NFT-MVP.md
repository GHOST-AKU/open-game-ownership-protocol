# OGOP Blocks 测试 NFT

日期：2026-10-19。范围：本地开发链上的游戏许可 NFT、Block Garden 静态收藏封面、链上 metadata 与本地资源服务。未发布到主网或公共市场，钱包实际展示与完整游戏激活仍待体验验收。

## 已交付的对象

- 系列：`OGOP Blocks License`，符号 `OGOP-BLOCKS`。
- 游戏／版本：`ogo.blocks`／`native-mvp`。
- 作品：[Block Garden 封面与来源](assets/nft/README.md)，1024 × 1536 PNG，约 2.23 MiB。
- 全新部署预置 Token `1`，发到公开测试钱包 A。
- Token `2` 从首购流程发行，部署时不预铸。

`runtime/nft/collection.json` 记录导出时的部署和持有人。转售后应查询对应合约的当前持有人，或重新导出核对。不同部署可能使用相同的 Token ID。

## 合约与展示格式

`ActivationRegistry.sol` 提供 ERC-165、ERC-721 和 ERC-721 Metadata 接口声明，以及 `name`、`symbol`、`tokenURI`、持有人、余额与审批读取／操作。

**转让仍受本地 MVP 的 sale-only 规则限制。** 普通 `transferFrom`、两个 `safeTransferFrom` 入口明确拒绝；买卖通过既有首购和签名转售流程执行。审批不会赋予设备登记资格，也不会绕过付款。转售清除该 Token 的单独审批，并更新 Owner、双 epoch 和设备槽。接口呈现不代表可在任意 NFT 市场直接交易，也不构成完整 Core OPEN_TRANSFER 或生产兼容声明。

`tokenURI(tokenId)` 对已经铸造的许可返回 `data:application/json;base64,...`，JSON 由合约生成。没有提供已发行 NFT 的 metadata／图片替换接口。

常见展示字段为：`name`、`description`、`image`、`attributes`。OGOP 扩展位于 `properties.ogop`，含：

```text
metadata_version
product_id
edition_id
license_ref { profile_hash, registry_id, token_id }
rights_hash
artwork_sha256
```

这些是本地展示扩展，不是对 Core 规范对象新增字段。设备授权、签名和实际资格仍由原生验证器核验。metadata 不写可变的 Owner、离线截止时间或剩余秒数；导出的持有人只表示导出区块时的公开链状态。

封面共用，实际编号写入各自 metadata。Token 1 明确标注 `Development fixture`，正常首购发行的许可标注 `Primary purchase`；这是首次发行来源，不是当前持有人如何取得它的交易结论。

## 本地使用

需要 Node 24+、已安装的仓库依赖和 Anvil。初次准备在仓库根目录执行：

```bash
npm ci --ignore-scripts
npm run mvp:compile
```

终端一启动开发链：

```bash
npm run mvp:node
```

终端二生成新部署、铸造 Token 1 并导出实际链上 metadata：

```bash
npm run mvp:deploy
```

终端三启动只读图片／metadata 服务：

```bash
npm run mvp:nft
```

服务只监听 `127.0.0.1:8787`；启动日志给出图片地址，`http://127.0.0.1:8787/metadata/1.json` 提供已导出的 Token 1 metadata。该进程没有签名密钥，不参与授权判定，不启动或替换链。

`OGOP_NFT_PORT` 可以调整端口，但部署和服务必须使用相同值；图片 URI 在发行时绑定，改变端口后需要明确生成新的测试部署。

在支持本地 EVM 网络与自定义 NFT 的钱包中，配置 chain ID `31337`、RPC `http://127.0.0.1:8545`，使用公开开发钱包 A，再按 collection 文件中的合约地址和 Token ID `1` 导入。钱包对 data URI、loopback 图片和本地网络的展示支持各异；本轮没有实际钱包展示记录，不保证某个钱包自动识别或加载图片。公开市场无法直接访问开发者的 loopback 资源。

## 导出与保存

```bash
npm run mvp:nft:export
```

读取匹配的链、部署代码与实际 `tokenURI`，生成：

```text
runtime/nft/
├── collection.json
└── metadata/
    ├── 1.json
    └── 1.uri.txt
```

Token 2 真正完成购买后，可以执行 `npm run mvp:nft:export -- 2`，导出器仍保留 Token 1。未铸造编号会被合约拒绝，不生成假 NFT。

资源服务按请求时的当前部署校验 collection，只提供其中列出的编号，并核对 metadata 内容哈希；旧部署遗留文件不会通过猜测编号被展示。图片按其内容哈希寻址。

开发链状态仍保存在 `runtime/anvil-state.json`，无需把整套开发链快照作为 NFT 美术下载。生成的 collection 和 metadata 属于特定部署的公开记录，复现时以本机重新部署输出的地址为准。

## 与现有游戏的关系

每次部署都会生成 `embedded_deployment.h`，用于把合约地址、代码哈希和部署身份编入原生模块。为旧部署编译的游戏不会自动信任新部署。自行重新部署后，请按[开发入口](README.md)重建配套模块。

Windows 预发布包的配套构建见[发行记录](../../implementation/releases/ogop-blocks-v0.2.0-alpha.2.md)。钱包激活、离线重启、到期和转售的验收进展见[当前实施状态](../../implementation/current-status.md)。
