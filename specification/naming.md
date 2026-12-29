<a id="ogop-命名版本与兼容性声明规范"></a>

# OGOP 命名、版本与兼容性声明规范 / OGOP Naming, Version, and Compatibility Declaration Specification

[中文](#中文) | [English](#english)

## 中文

本节中文文本是本规范的维护基准。后附英文为忠实翻译；翻译不改变本规范的版本、状态或政策，若两种语言存在差异，以中文为准。

版本：1.0。状态：正式生效。生效日期：2026-09-14。

本规范是 OGOP 的规范性组成部分，适用于协议名称、实现与发行版名称、版本标识、兼容性声明及独立链身份。本文中的“必须”“不得”为强制要求，“可以”为允许行为。本文版本仅标识本规范，不代表 OGOP 协议、Core 或实现升级。

文档 ID：`OGOP-SPEC-NAMING-0001`。维护者：Open Gaming Oasis（OGO）。与其他文书的关系见[文档地图](../DOCUMENTATION_MAP.md)。

### 1. 协议与实现身份

**OGOP（Open Game Ownership Protocol）**是协议与规范的名称。**OGO（Open Gaming Oasis）**是参与协议维护并提供实现的组织。**OGOP by OGO**是 OGO 提供的实现与发行版，不是所有 OGOP 实现的统称。

`OGOP by XXX` 表示由 XXX 提供或维护，并声称符合明确 OGOP 规范版本的实现或发行版。XXX 必须明确标识实际提供者或维护者，不得冒用其他主体身份。任何使用该名称的实现均须遵守本规范的声明要求，OGO 的实现同样适用。

实现者可以使用独立产品名称，并另行声明 OGOP 兼容性。采用不同语言、界面、部署方式或商业模式，本身不构成协议分叉；参考实现中的内部选择只有被适用规范明确要求时，才成为兼容义务。

### 2. 版本标识

`OGOP by XXX` 后直接附加的版本号必须解释为该提供者的实现或发行版版本。不同提供者独立维护版本序列，相同版本号不表示相同功能或兼容程度。

实现版本与所遵循的协议规范版本必须分别声明。不得以白皮书版本代替技术规范版本，也不得因实现版本提高而暗示其所遵循的协议已经升级。声明多个规范组件时，必须分别标识其版本；如所依据的是草案，必须保留草案标识。

本规范不新增独立的 Core 版本序列，不重新解释已有 Core、白皮书或实现的历史编号。下例仅展示标识结构，不表示实际发布：

```text
OGOP by ExampleCorp <实现版本>
实现范围：<组件及用途>
依据规范：<规范名称、准确版本及公开定位>
部署范围：<适用网络或部署；不适用时说明>
```

### 3. 兼容性声明

`OGOP by XXX` 和 `OGOP Compatible` 均属于提供者自行承担责任的符合性声明，不自动表示 OGO 测试、认证、赞助或背书，不要求 OGO 逐项上线审批。自行声明不得代替技术符合性，也不得免除公开复核所需的信息。

声明必须以可访问的说明标识以下内容；产品名称可以简写，但须能定位该说明：

1. 声明主体、产品或组件，以及适用的实现版本；
2. 所依据的准确规范版本及公开定位；
3. 覆盖的功能、网络或部署，以及不支持的可选能力；
4. 支撑声明的可复核证据及其覆盖范围，例如可重现的测试结果、实现代码或逐项符合性说明；
5. 已知限制、尚未实现的能力及会影响声明的偏差。

声明范围内适用的强制要求必须全部满足。仅实现部分能力时，必须明确表述为部分实现或指明符合的具体组件，不得把局部支持宣传为整个协议符合。披露偏差本身不能使违反强制要求的实现获得该范围的兼容资格。

不得以设计文档证明功能已经实现，以单一模型测试证明跨团队互操作，或以某一网络、市场、支付渠道的结果证明其他部署也已通过验证。可选扩展不得改变所声明版本的强制语义；不兼容修改必须缩小或撤回相关声明。

实现变更或发现不符合项后，提供者必须更新声明，使其继续对应实际发行版与能力。仍保留不符合强制要求的行为时，不得继续以无相应范围限定的 `OGOP by XXX` 或 `OGOP Compatible` 展示该发行版。

### 4. 独立链与分叉

协议身份、软件实现身份和链的身份必须分别表达。协议兼容不证明属于同一条链，也不证明不同链上的 License、状态历史或授权能够互认；迁移及跨链识别必须依据适用技术规范和实际验证结果另行声明。

商业公司选择单干并另开独立链时，必须为该链使用独立名称，不得以 `OGOP by XXX` 直接作为该链的名称。即使该链采用未修改的 OGOP 实现，或仍符合 OGOP 规范，该命名要求仍然适用。该链可以分别披露所使用的实现、源自 OGOP 的关系和具体兼容范围。

本条所指独立链，是作为独立网络提供，并自行确立被接受的状态历史及网络治理或共识安排的链；新建独立账本，以及从已有状态分叉后独立维持历史的网络，均属于此范围。在同一网络运行节点、更换服务提供者或部署不同客户端，本身不构成另开独立链。

对协议作出不兼容修改的衍生协议必须使用独立协议名称，可以如实说明源自 OGOP。理念或商业模式不同不单独决定技术兼容性；独立名称也不排除对仍符合的具体 OGOP 组件作出限定声明。不得将衍生关系、代码复用或协议兼容表述为 OGO 官方身份或同一链的连续性。

### 5. 名称使用与技术要求的边界

代码和文档的使用许可，与名称、Logo、认证标识的使用规则分别适用，具体见 [仓库许可](../README.md#仓库许可)与[品牌使用说明](../TRADEMARKS.md)。本规范不授予认证标识或 OGO Logo 使用许可。

本规范确立身份与声明义务，不通过名称隐含新增迁移、导入导出、序列化或 Core 状态转换要求。这些能力按声明所依据的技术规范判定；已生效的兼容要求不因本文未重复列出而失效。

OIP 与 ORC 的分类、编号、批准及修订机制不在本规范中设立。在相关流程正式采用前，不得仅凭 OIP/ORC 编号或名称声称内容已经成为 OGOP 强制标准。提案、规范的采用状态与实现符合性必须分别表达。

### 6. 生效与修订

本规范自所载生效日期起作为 OGOP 名称及兼容性声明的现行依据。既有发行版的技术判定仍依据其明确声明的规范版本，不能借本规范改写既有 License 权利或历史测试结论。后续修改须更新本规范版本并记录变更；白皮书对上述规则作解释性陈述，精确判定以本规范为准。

## English

The Chinese section is the maintained source of this specification. This English section is a faithful translation; the translation does not change the version, status, or policy of this specification, and the Chinese text controls in case of any discrepancy.

Version: 1.0. Status: In force. Effective date: 2026-09-14.

This specification is a normative part of OGOP and applies to the protocol name, implementation and distribution names, version identifiers, compatibility declarations, and independent-chain identity. In this document, “MUST” and “MUST NOT” denote mandatory requirements, and “MAY” denotes permitted behavior. The version of this document identifies this specification only; it does not represent an upgrade of the OGOP protocol, Core, or any implementation.

Document ID: `OGOP-SPEC-NAMING-0001`. Maintainer: Open Gaming Oasis (OGO). See the [Documentation Map](../DOCUMENTATION_MAP.md#english) for the relationship to other documents.

### 1. Protocol and Implementation Identity

**OGOP (Open Game Ownership Protocol)** is the name of the protocol and specification. **OGO (Open Gaming Oasis)** is an organization that participates in maintaining the protocol and provides an implementation. **OGOP by OGO** is the implementation and distribution provided by OGO; it is not a collective name for all OGOP implementations.

`OGOP by XXX` denotes an implementation or distribution provided or maintained by XXX that claims conformance with an explicitly identified OGOP specification version. XXX MUST clearly identify the actual provider or maintainer and MUST NOT misappropriate another entity's identity. Any implementation using this name MUST comply with the declaration requirements of this specification; OGO's implementation is subject to the same requirements.

Implementers MAY use an independent product name and separately declare OGOP compatibility. The use of a different language, interface, deployment method, or business model does not by itself constitute a protocol fork. Internal choices in a reference implementation become compatibility obligations only when the applicable specification explicitly requires them.

### 2. Version Identification

A version number appended directly to `OGOP by XXX` MUST be interpreted as the implementation or distribution version of that provider. Different providers maintain their version sequences independently; an identical version number does not indicate identical functionality or degree of compatibility.

The implementation version and the protocol specification version followed MUST be declared separately. A whitepaper version MUST NOT substitute for a technical specification version, nor may an increased implementation version imply that the protocol it follows has been upgraded. When multiple specification components are declared, the version of each MUST be identified separately. If the basis is a draft, the draft designation MUST be retained.

This specification does not create an independent Core version sequence and does not reinterpret historical numbering of Core, the whitepaper, or implementations. The following example shows identification structure only and does not represent an actual release:

```text
OGOP by ExampleCorp <implementation version>
Implementation scope: <components and purpose>
Specifications followed: <specification name, exact version, and public location>
Deployment scope: <applicable network or deployment; state if not applicable>
```

### 3. Compatibility Declarations

Both `OGOP by XXX` and `OGOP Compatible` are conformance declarations for which the provider assumes responsibility. They do not automatically indicate OGO testing, certification, sponsorship, or endorsement, and they do not require case-by-case pre-approval for launch by OGO. A self-declaration does not substitute for technical conformance and does not remove the information needed for public review.

A declaration MUST identify the following in an accessible statement; the product name MAY be abbreviated, but the statement MUST remain locatable:

1. the declarant, the product or component, and the applicable implementation version;
2. the exact specification version relied upon and its public location;
3. the covered functionality, network, or deployment, and any unsupported optional capabilities;
4. reviewable evidence supporting the declaration and the scope covered by that evidence, such as reproducible test results, implementation code, or an itemized conformance statement;
5. known limitations, capabilities not yet implemented, and deviations that affect the declaration.

All applicable mandatory requirements within the declared scope MUST be satisfied. When only some capabilities are implemented, the declaration MUST explicitly characterize the work as a partial implementation or identify the specific conforming components; partial support MUST NOT be promoted as conformance with the entire protocol. Disclosure of a deviation does not by itself qualify an implementation that violates a mandatory requirement as compatible within that scope.

A design document MUST NOT be used as proof that functionality has been implemented, a single-model test MUST NOT be used as proof of cross-team interoperability, and results from one network, marketplace, or payment channel MUST NOT be used as proof that other deployments have also been validated. Optional extensions MUST NOT alter the mandatory semantics of the declared version. Incompatible modifications MUST result in narrowing or withdrawal of the relevant declaration.

After an implementation changes or a nonconformance is discovered, the provider MUST update the declaration so that it continues to correspond to the actual distribution and capabilities. While behavior that fails a mandatory requirement remains, that distribution MUST NOT continue to be presented as `OGOP by XXX` or `OGOP Compatible` without an appropriate limitation of scope.

### 4. Independent Chains and Forks

Protocol identity, software implementation identity, and chain identity MUST be expressed separately. Protocol compatibility does not prove membership in the same chain, nor does it prove that Licenses, state histories, or authorizations on different chains can be mutually recognized. Migration and cross-chain recognition MUST be declared separately on the basis of applicable technical specifications and actual validation results.

When a commercial company chooses to operate independently and launches a separate independent chain, it MUST use an independent name for that chain and MUST NOT use `OGOP by XXX` directly as the chain's name. This naming requirement still applies even if the chain uses an unmodified OGOP implementation or remains conformant with the OGOP specifications. The chain MAY separately disclose the implementation it uses, its derivation from OGOP, and its specific compatibility scope.

For purposes of this section, an independent chain is a chain offered as an independent network that establishes its own accepted state history and network-governance or consensus arrangement. Both a newly created independent ledger and a network that forks from existing state and thereafter maintains its history independently fall within this scope. Running a node on the same network, changing service providers, or deploying a different client does not by itself constitute launching a separate independent chain.

A derivative protocol that makes incompatible changes to the protocol MUST use an independent protocol name and MAY truthfully describe its derivation from OGOP. Differences in philosophy or business model do not by themselves determine technical compatibility; an independent name also does not preclude a scoped declaration for specific OGOP components that remain conformant. A derivative relationship, code reuse, or protocol compatibility MUST NOT be represented as official OGO identity or continuity of the same chain.

### 5. Boundary Between Name Use and Technical Requirements

Licenses for use of code and documentation apply separately from rules for use of names, Logos, and certification marks. See the [Repository License](../README.en.md#repository-licensing) and [Brand Usage Guidelines](../TRADEMARKS.md#english). This specification does not grant permission to use certification marks or the OGO Logo.

This specification establishes identity and declaration obligations. It does not implicitly add migration, import/export, serialization, or Core state-conversion requirements through a name. Those capabilities are evaluated under the technical specifications on which the declaration relies; compatibility requirements already in force do not cease to apply merely because they are not repeated here.

This specification does not establish classification, numbering, approval, or revision mechanisms for OIPs and ORCs. Until the relevant processes are formally adopted, content MUST NOT be claimed as a mandatory OGOP standard solely by virtue of an OIP/ORC number or name. Proposal status, specification-adoption status, and implementation conformance MUST be expressed separately.

### 6. Effect and Revision

From its stated effective date, this specification is the current authority for OGOP naming and compatibility declarations. Technical determinations for existing distributions remain governed by the specification versions they explicitly declare; this specification cannot be used to rewrite existing License rights or historical test conclusions. Subsequent amendments MUST update this specification's version and record the changes. The whitepaper provides explanatory statements about the rules above; precise determinations are governed by this specification.
