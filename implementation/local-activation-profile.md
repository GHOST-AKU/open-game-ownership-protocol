# OGOP by OGO 本地 MVP 映射 0.1

日期：2026-10-18；NFT 补充更新于 2026-10-19。状态：开发实现契约；不是正式协议组件、生产 ChainProfile 或兼容性认证。用户已授权开发与编译，生产选链延后；没有新增或运行测试套件。

## 固定范围

单游戏 `ogo.blocks`、edition `native-mvp`、本地 EVM chain ID 31337、Anvil Cancun、EOA Owner、OWNER 角色、5 个 slot。W=86400、F=300、max_grant_seconds=2592000，均为本地开发配置。scope 仅 `["run"]`。不实现委托、智能账户、burn、迁移、退款或赠与；这些不能计入通过结果。

采用 Core v0.2 的 JSON 字段、SHA-256/JCS 对象标识、双 epoch、Grant 登记与运行期限。签名采用 secp256k1；公钥为带 `04` 前缀的 65 字节小写十六进制，不带 `0x`。Owner 地址和 registry_id 为带 `0x` 的 20 字节小写十六进制。token ID 为 uint256 十进制字符串，其他整数为 u64 十进制字符串。

## 域与消息

EIP-712 domain 为 `{name:"OGOP Local MVP",version:"0.1",chainId:31337,verifyingContract:registry}`。设备授权封套为 `DeviceGrant(bytes32 grantHash,bytes32 profileHash)`，grantHash 为完整 Core DeviceGrant 的 H，profileHash 为部署固定配置的 H。不把 EIP-712 摘要当作 grant_id。

设备登记持有证明为对 `H("RegisterProof",{audience:"ogo.blocks",grant_id,version:"0.2"})` 的原始摘要签名。运行证明为 Core 的 `H("RunProof",{audience:"ogo.blocks",capability_id,challenge,kind:"RunProof",version:"0.2"})`；challenge 为 32 字节随机数的小写 hex。签名是 65 字节 `r || s || recovery_id`，recovery_id 为 0/1，链提交时允许 27/28；拒绝 high-s。设备密钥由游戏原生模块保管。

## 状态与证据

合约首个存储槽是 `mapping(bytes32 => bytes32) facts`。License key 为 `keccak256(abi.encode(keccak256("OGOP_LICENSE"), token_id))`，Grant key 为 `keccak256(abi.encode(keccak256("OGOP_GRANT"), grant_id))`。映射 storage key 是 `keccak256(abi.encode(fact_key,uint256(0)))`。fact value 为对应规范 JSON snapshot 原始字节的 keccak256。snapshot 包括实际登记和当前 slot，不从事件推测状态。

原生模块向明确配置的本机节点获取区块、snapshot、eth_getProof 和代码。核对 chain ID、genesis、部署字节码哈希，重建 Cancun header 并检查 block hash；对账户 proof 与所有读取的 facts storage proof 在该 header 的 stateRoot 下做 MPT 验证。所有读取固定同一 block number，并在完成后重查 block hash。

本地节点负责所选开发历史的重执行；游戏信任该本机节点提供规范链头。保存已接受 header 和祖先关系，拒绝矛盾分支；离线重启重验缓存及设备签名。这里没有生产共识最终性验证，因此不输出或宣称 Core 的 INDEPENDENT 验收；界面标记“本地开发链”。普通 RPC 也不得直接提供 verified 布尔值。生产网络另需最终性适配。

## 销售子集映射

License 有唯一编号、ERC-165／ERC-721／Metadata 接口及 name/symbol/tokenURI；所有权变化仅由本地原子销售函数执行，普通 transfer/safeTransferFrom 入口拒绝。approve/setApprovalForAll 维护标准审批记录，但不绕过销售限制、支付或 Owner 设备授权；转售清除 Token 单独审批。本映射与 Core v0.2 OPEN_TRANSFER 不同，不宣称完整 Core v0.2 兼容或任意市场可交易性；不改写旧规范。销售版本、部署、权利和费用参数固定在报价／订单域中。发布任何兼容性声明前仍需独立版本与规范决策。

NFT 展示 JSON 使用 name/description/image/attributes，properties.ogop 保存本地扩展版本、游戏／版本标识、完整 license_ref、rights_hash 与 artwork_sha256。内容由合约生成，以 data URI 返回；图片为无 Token 编号的共用封面，通过发行时固定的本地 URI 和 SHA-256 绑定。展示资料不替代任何授权证据。使用与范围见[测试 NFT 入口](../prototype/activation/NFT-MVP.md)。

首购为有发行权限的 issuer EIP-712 报价，加付款人的链交易确认。报价包含 payer=recipient、token ID、实际价款、rights_hash、profile_hash、nonce、deadline；支付、发行、订单消费与 B 同事务提交。开发资产为零小数位标准 TestAsset，B=100。预置给 A 的测试 License 单独标记 fixture，不计作首购。

二级订单绑定 License、双 epoch、action nonce、指定买方=接收方、资产、S、minSellerNet、maxBuyerPayment、rights_hash、profile_hash、feeVersion=1、deadline。买方签名交易执行，卖方 EIP-712 授权；P2P 零市场费，D=min(S/2,max(S/10,B*2/100))。测试最小单位整数向下取整，不接受 S=0。买方付款、卖方收款、足额分成入库、Owner／epoch／nonce 更新同事务完成，失败回滚。受益人独立领取，不能撤销或挪用待领取资金。

本地配置无退款窗口，发行即开放转售；开发条款明确披露。禁止赠与和其他原生转移旁路，issuer 仅可停止新销售，不能冻结旧授权。没有全功能商业兼容性声明。

## 当前边界

源码交付与可运行验收分开。尚未编译的原生模块缺失时，授权版禁止开始游戏，不回落到独立脚本版；此前独立游戏运行证据不覆盖授权版。完整 MVP 的外部测试网、体验反馈与生产安全均仍需后续证据。
