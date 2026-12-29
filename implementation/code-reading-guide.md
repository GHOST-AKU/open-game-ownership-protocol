# OGOP Blocks: a friendly source tour

This guide explains the current local MVP implementation. It adds no protocol rules
or conformance claim. The source comments are in English; player-facing Chinese
text and signed protocol strings retain their original spelling.

## Start with these five stops

| Stop | Read | What to look for |
|---|---|---|
| 1. The front desk | [game.gd](../games/tetris/game.gd) and [board_view.gd](../games/tetris/board_view.gd) | Window controls, input, drawing, and the displayed license status. |
| 2. The adapter | [rules_view.gd](../games/tetris/rules_view.gd) | Actions go to C++; returned snapshots are display copies. |
| 3. The game session | [authorized_game_session.cpp](../games/tetris/native/authorized_game_session.cpp) | `gate()` connects real Tetris progression to current native permission. |
| 4. The license desk | [activation.cpp](../native/activation-core/src/activation.cpp) | Restore a cache, verify a grant, derive permission, and enforce its absolute deadline. |
| 5. The chain record | [ActivationRegistry.sol](../prototype/activation/contracts/ActivationRegistry.sol) | NFT ownership, metadata, device registrations, epochs, and purchases. |

Read the file introduction, then the named functions. Comments explain meaningful
statements and related data together; braces and repeated table entries do not
need their own tiny speeches.

## Follow one player action

```text
Keyboard or button
  -> game.gd
  -> rules_view.gd: _action() / tick()
  -> AuthorizedGameSession: start() / move() / advance() / ...
  -> gate()
  -> Activation::allowed()
  -> mutate the native board only if the checks pass
  -> snapshot() -> drawing
```

`pause()` can stop a round without a valid license. Starting, resuming, moving,
rotating, dropping, holding, and advancing time use the native gate. Reading a
snapshot does not grant permission or mutate the live board. A modified native
program can still be patched; placing rules and verification in one module does
not make the host computer unmodifiable.

## The key, the lock, and the clock

| Name | Plain-English job | Main location |
|---|---|---|
| License NFT | The transferable ownership record and its collectible presentation. | `ActivationRegistry.sol` |
| Owner signature | The license owner authorizes a particular device grant. | `registerGrant()` and `validate_snapshot()` |
| Device key | A locally created signing key; its public key is in the grant. It is separate from the wallet key. | `crypto.cpp`, `Activation` constructor |
| DeviceGrant | The exact license, owner/authorization versions, slot generation, device key, scope, and grant window. | `prepare_grant()`, `validate_grant()` |
| Evidence bundle | Header, snapshots, account proof, and storage proofs that connect the facts to a state root. | `evidence.cpp` |
| Local capability | Permission derived inside the game from checked evidence. | `derive()` |
| RunProof | A fresh challenge checks possession of this capability's device key in this process. | `prove_run()` |
| Saved cache | A device-signed record of evidence, capability, known invalidation, and time high-water marks. | `save()`, `load_cached()` |

The countdown displays an absolute deadline. In this development profile:

```text
capability expiry = min(grant expiry, evidence block time + 24 hours)
```

`load_cached()` rebuilds the expected capability from the original evidence.
Restarting therefore keeps the same expiry. `now()` combines wall time, monotonic
elapsed time, and saved high-water marks. `allowed()` checks that time window
locally; it does not request an RPC call for every falling block.

Fresh derivation needs evidence less than five minutes old. An owner-signed device
grant lasts at most thirty days. These numbers belong to this local development
profile. Offline use learns of chain changes when fresh evidence is accepted;
simultaneous offline use and full machine-snapshot rollback are not solved here.

## Follow a wallet activation

1. [activation_controller.gd](../games/tetris/activation_controller.gd) starts the
   local helper and opens its confirmation URL.
2. [bridge.mjs](../tools/activation-wallet/bridge.mjs) carries request messages
   between the native parent and the local page.
3. [page.mjs](../tools/activation-wallet/public/page.mjs) discovers wallet extensions
   and asks the selected wallet for explicit signatures and transactions.
4. Native `prepare_grant()` constructs the grant and device proof. The owner signs
   the typed grant identity; the wallet submits `registerGrant()`.
5. The helper returns the receipt hash. Native `finish_activation()` checks the
   transaction and registered facts before deriving the local capability.

The temporary HTTP session token, native request ID, device key, and wallet key
have different jobs. The helper does not receive the device secret or issue a
trusted `authorized = true` result. Cancelling pending acceptance does not undo a
transaction already sent to the chain.

[protocol.mjs](../tools/activation-wallet/protocol.mjs) shows canonical JSON,
object-hash domains, EIP-712 schemas, and ABI conversion. Field order, domain
strings, integer spelling, and literal bytes matter here. Comments may be playful;
signed bytes get no creative rewriting.

## Follow the NFT and its artwork

The [small local shop](../tools/activation-wallet/SHOP.md) adds a one-product
checkout to the existing wallet helper. Read
[`shop.mjs`](../tools/activation-wallet/shop.mjs) for the practice faucet and
buyer-specific quotes, and
[`shop-page.mjs`](../tools/activation-wallet/public/shop-page.mjs) for wallet
confirmations and purchase receipts. It buys the same License NFT that native
activation verifies; buying does not skip device authorization.

| File | Job |
|---|---|
| [`ActivationRegistry.sol`](../prototype/activation/contracts/ActivationRegistry.sol) | Implements the NFT interfaces and produces inline Base64 JSON in `tokenURI()`. |
| [`nft.mjs`](../prototype/activation/scripts/nft.mjs) | Checks the original PNG bytes, reads actual minted-token metadata, and exports its exact bytes. |
| [`export-nft.mjs`](../prototype/activation/scripts/export-nft.mjs) | Explicit entry point for exporting existing minted licenses. |
| [`serve-nft.mjs`](../prototype/activation/scripts/serve-nft.mjs) | Serves the fixed artwork and current export allowlist on loopback. |
| [`artwork.json`](../prototype/activation/assets/nft/artwork.json) | Names the shared cover, PNG dimensions, and expected SHA-256. |

The ordinary NFT fields make the license viewable in wallets. `properties.ogop`
connects that presentation to the profile, registry, token, rights, and artwork
hash. The picture is shared by the test licenses; it does not embed a wallet
address or a running countdown. A pretty metadata response alone cannot unlock
the game: the native verifier checks ownership and grant evidence separately.

## The local development toolbox

| File | Job |
|---|---|
| [`node.mjs`](../prototype/activation/scripts/node.mjs) | Starts Anvil at the local endpoint and preserves its development state. |
| [`compile.mjs`](../prototype/activation/scripts/compile.mjs) | Compiles the two contracts with the existing settings and emits artifacts. |
| [`deploy.mjs`](../prototype/activation/scripts/deploy.mjs) | Deploys locally, issues fixture Token 1 and writes deployment identity. |
| [`TestAsset.sol`](../prototype/activation/contracts/TestAsset.sol) | Supplies zero-decimal practice payment tokens with no real-world value. |
| [`export-evidence.mjs`](../prototype/activation/scripts/export-evidence.mjs) | Exports observable local state; an export is not an end-to-end acceptance result. |
| [`CMakeLists.txt`](../native/activation-core/CMakeLists.txt) | Links game rules, verifier, dependencies, and Godot bindings into the native module. |

The MVP trusts its explicitly operated local node to select the chain head.
Merkle proofs check facts against that head; they do not establish production
consensus or finality. Ordinary players are not being asked to mine blocks.

Fixture Token 1 is issued for development without a purchase. The shop prepares a buyer-specific quote on demand. A successful primary purchase mints the quoted token. Use the actual Token ID from the receipt. ERC20 payment allowance,
NFT approval, and a DeviceGrant are separate permissions. The seller receives net proceeds directly in the sale transaction. The developer
share is fully funded in the contract and credited as a protected claimable
balance in that same transaction; the developer later withdraws it with `claim()`.
Developer allocation and later withdrawal are distinct from the seller payout.

## Why some files have no inline comments

JSON has no comment syntax. Keep these files valid and use this table as their
margin notes:

| File | Fields to recognize |
|---|---|
| [`package.json`](../package.json) | `workspaces` selects the chain and wallet packages; `scripts` exposes explicit development commands; `engines` requires Node 24 or later. |
| [`godot-build-profile.json`](../native/activation-core/godot-build-profile.json) | `enabled_classes` restricts generated Godot bindings to the engine types this extension needs. |
| [`vcpkg.json`](../native/activation-core/vcpkg.json) | `dependencies` requests OpenSSL and curl for the native backend. |
| [`artwork.json`](../prototype/activation/assets/nft/artwork.json) | `file` selects the bundled PNG, `width`/`height` record its dimensions, and `sha256` commits to its bytes. |

Generated `embedded_deployment.h`, runtime records, compiled artifacts, images,
dependency sources, lockfiles, and existing release archives are not annotation
targets. In particular, editing Solidity comments changes source metadata hashes
on a later compilation even when executable tokens are identical. The existing
artifacts were not rebuilt or redeployed during this comment pass.

## Historical examples

[`core.gd`](../games/tetris/core.gd) and the existing
[`tests/`](../games/tetris/tests/) describe the older standalone script game.
They are annotated for reading, but the authorized game does not load those rules
as a fallback. Their historical results do not validate the current native rules,
wallet integration, or verifier. This annotation pass adds and runs no tests.

## Comment-pass evidence

The comparison baseline was captured before annotation on branch `work`, with
HEAD `e4748e2d8a3ae9e31cc92daaa129c7cc4b2803d2`. The working tree already contained
tracked documentation edits and untracked MVP source; this was not a clean-HEAD
comparison.

Static checks compare all 35 original source/configuration files with their
SHA-256-checked snapshots: ordered non-comment tokens and literals are preserved;
GDScript executable lines and indentation, and configuration values, are
unchanged. JavaScript files receive `node --check` syntax checks only. This is
evidence about the annotation change, not a new claim about runtime correctness.
