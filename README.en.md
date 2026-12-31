# OGOP — Open Game Ownership Protocol

[简体中文](README.md) · **English**

<p align="center">
  <a href="brand/README.md#english"><img src="brand/motion/OGOP-Cycle.svg" width="360" height="270" alt="OGOP — Key Exchange, Hard Drop and Particle Orbit in a continuous 24-second loop"></a>
</p>

[![Core 0.2 draft](https://img.shields.io/badge/Core-0.2%20draft-31579A?style=flat-square)](specification/core.md#english)
[![Naming 1.0](https://img.shields.io/badge/Naming-1.0-007963?style=flat-square)](specification/naming.md#english)
[![Whitepaper · ZH / EN](https://img.shields.io/badge/Whitepaper-ZH%20%2F%20EN-6855A6?style=flat-square)](whitepaper/README.md#english)
[![112 model cases](https://img.shields.io/badge/Core%20cases-112-17676B?style=flat-square)](validation/core-v0.2/report.md)
[![Windows alpha.2](https://img.shields.io/badge/Windows-alpha.2-8A4C16?style=flat-square)](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md#english)
[![Code · Apache-2.0](https://img.shields.io/badge/Code-Apache--2.0-286891?style=flat-square)](LICENSE)
[![Docs · CC BY 4.0](https://img.shields.io/badge/Docs-CC%20BY%204.0-545C68?style=flat-square)](LICENSE-CC-BY-4.0)

**If the store closes, can you still play a game you bought on a new computer?**

Open Gaming Oasis (OGO) maintains OGOP, an open protocol for buy-to-own video games. Compatible stores, wallets and games can recognize the same game license. With the game files, verification materials and required chain state available, the holder can authorize a new device from their wallet without going back to the original store. Server-dependent features still need a working service.

**Ownership** means final authority to authorize devices and transfer the license under its terms. Copyright, trademarks and other intellectual property remain with their respective owners. After resale, an old device may keep running until its cached offline credential expires.

## Current Status

[Naming 1.0](specification/naming.md#english) is in effect. [Core 0.2](specification/core.md#english), [Commerce 0.1](specification/commerce.md#english) and [Marketplace 0.1](specification/marketplace.md#english) are drafts. Whitepaper v0.3 is open for review. The priority is a local demo and external feedback under [Issue #3](https://github.com/GHOST-AKU/open-game-ownership-protocol/issues/3). The full game and wallet workflow still awaits acceptance.

## Where to Start

| Goal | Entry point |
|---|---|
| Learn about OGOP | [Official website](https://ghost-aku.github.io/ogop-site/) · [Website source](https://github.com/GHOST-AKU/ogop-site) |
| Understand what a player buys | [English whitepaper](whitepaper/ogop-independent-game-ownership.en.pdf) · [中文 PDF](whitepaper/ogop-independent-game-ownership.pdf) · [Research report](whitepaper/README.md#english) |
| Try the Windows prerelease | [Download OGOP Blocks alpha.2](https://github.com/GHOST-AKU/open-game-ownership-protocol/releases/tag/ogop-blocks-v0.2.0-alpha.2) · [Installation and checksums](implementation/releases/ogop-blocks-v0.2.0-alpha.2.md) |
| Run the 0.2.0-dev source | [Local MVP](prototype/activation/README.md) · [Mobile wallet pairing](tools/activation-wallet/SHOP.md#手机钱包购买与游戏激活) is available in source only and absent from alpha.2 |
| Check progress and remaining work | [Current status](implementation/current-status.md#english) · [MVP scope](implementation/mvp.md) · [Commerce acceptance plan](implementation/commerce-marketplace-plan.md) |
| Resolve conflicting documents | [Document map](DOCUMENTATION_MAP.md#english) · [Decisions and superseded rules](DECISIONS.md#english) |

The demo uses local test assets. After purchase, **use the wallet holding the license to authorize the device in the game**. On resale, check the payment, the new holder’s ability to activate and the expiry of the old credential separately.

## Repository Structure

- **Protocol and evidence** — `specification/` contains the specifications. [Proposals](proposals/core-next.md), [research](research/README.md), the [whitepaper](whitepaper/README.md#english) and [model validation](validation/core-v0.2/scope.md) cover candidate rules, supporting research, explanations and evidence.
- **Reference implementation** — Follow the [implementation/ code guide](implementation/code-reading-guide.md) to [prototype/ contracts](prototype/activation/README.md), the [native/ authorization core](native/activation-core/README.md) and the [games/ example](games/tetris/README.md).
- **Tools and assets** — `tools/` includes the [shop and wallet bridge](tools/activation-wallet/SHOP.md) and [publishing and checking tools](RELEASING.md#english). [Brand assets](brand/README.md#english) include the [transparent 24-second README loop](brand/motion/OGOP-Cycle.svg) and the [original 15-second MP4 reel](brand/motion/OGOP-Motion-Reel.mp4).

## Validation Boundaries

[Core’s 112 cases](validation/core-v0.2/report.md) check authorization semantics in Python and JavaScript models maintained by the same author. Real signatures, chain finality, payments, hardware and cross-team interoperability are outside their scope. The local demo has no production security certification.

## Participation and Licensing

Read the [contribution guide](CONTRIBUTING.md#english) and [path-specific licensing terms](#repository-licensing). Original code and reusable implementation materials use Apache-2.0. Original specifications, whitepaper and research texts use CC BY 4.0. Third-party terms continue to apply.

**OGOP** names the protocol. **OGOP by OGO** identifies OGO’s implementation and distribution. Third parties may claim compatibility with a specific version without implying OGO certification or endorsement. [Naming](specification/naming.md#english) and the [trademark guide](TRADEMARKS.md#english) separately govern names and logos.

## Repository licensing

This section is the maintenance source for the [Chinese licensing explanation](README.md#仓库许可). In case of a discrepancy, the English explanation and the applicable full license texts below control.

Effective 2026-09-06, this repository uses a small, path-based licensing scheme.

### Code and reusable implementation material

The following original material is licensed under the Apache License, Version 2.0:

- `validation/` model implementations and machine-readable vectors;
- `tools/` build and rendering tools;
- original SDK, contract, or implementation code added under this repository;
- code examples that are explicitly marked as Apache-2.0.

The complete license text is in [`LICENSE`](LICENSE).

Apache-2.0 provides the copyright and contribution patent license described by its
terms. It does not grant a license to every third-party patent, trademark, game,
or other asset needed by an implementation.

### Original specification and research material

The following original material is licensed under the Creative Commons
Attribution 4.0 International license (CC BY 4.0):

- the Core specification and review documents;
- original research, design, decision, and project documentation;
- the whitepaper source and its generated publication formats;
- original explanatory text in this repository unless a file says otherwise.

The complete license text is in [`LICENSE-CC-BY-4.0`](LICENSE-CC-BY-4.0).

CC BY 4.0 requires attribution, a link to the license, and an indication of
changes where applicable. It does not grant patent or trademark rights and does
not open the game content, third-party material, or a downstream game's source
code.

### Excluded material

The following are not relicensed by this notice:

- [`brand/`](brand/README.md#english) artwork, names, static and animated logos, and other brand assets, as described in
  [`TRADEMARKS.md`](TRADEMARKS.md#english);
- the original third-party peer review and any quoted or linked third-party
  material;
- fonts, dependencies, images, datasets, and other material whose own license
  is identified in the relevant file or upstream source;
- the rights in any game, game asset, service, or content that implements OGOP.

Where a file contains material from more than one source, the file's notices and
the source's license control that material. This repository-level mapping does
not replace a file-specific notice.

### Contributions

Contribution terms are described in [`CONTRIBUTING.md`](CONTRIBUTING.md#english). No
Community Specification process, CLA service, or separate patent commitment is
adopted by this notice. A future formal standard may require an explicit,
versioned patent policy from the people or entities that hold the relevant
rights.
