// SPDX-License-Identifier: Apache-2.0
// Pin the compiler version to match the license registry's Solidity rules.
pragma solidity 0.8.28;

// Reuse OpenZeppelin's ERC20 implementation for balances, transfers, allowances, and the usual token bookkeeping.
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

/// Local practice money gives purchase, resale, and share flows numbers to work with; it has no real-world value.
/// The ERC20 tracks payments, while ActivationRegistry's NFT identifies a license. They are separate ledgers.
/// Mint only during deployment; there is no later admin mint entry. Holders still control their own transfers and spending approvals.
contract TestAsset is ERC20 {
    // Accept a list of recipients at deployment and give the token its name and DEV symbol.
    constructor(address[] memory recipients) ERC20("OGOP development units", "DEV") {
        // Mint 1,000,000 units for each list entry. Repeating an address gives it another allocation each time.
        // ERC20's _mint increases the recipient's balance and total supply, then emits a transfer from the zero address.
        // This loop collects no payment. Receiving practice tokens does not mean the recipient has bought a license NFT.
        for (uint256 i; i < recipients.length; ++i) _mint(recipients[i], 1000000);
    }

    // Use zero decimal places: 100 DEV in the interface is the integer 100 on-chain, with no decimal scaling needed.
    // Before buying a license, the buyer approves enough ERC20 allowance for the registry to collect payment.
    // This spending approval is separate from NFT approve; approving payment does not itself authorize a device to run the game.
    function decimals() public pure override returns (uint8) {
        return 0;
    }
}
