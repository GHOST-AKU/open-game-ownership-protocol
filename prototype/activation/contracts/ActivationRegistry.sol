// SPDX-License-Identifier: Apache-2.0
// Pin the compiler version so everyone reads this contract with the same Solidity rules.
pragma solidity 0.8.28;

// Handy text tools for turning numbers and addresses into JSON-friendly strings.
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";
// Our signature ticket checker: recover the signing address from a digest and signature.
import {ECDSA} from "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";
// The payment-token interface. The payment balance and the NFT identity have separate jobs.
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
// Wrap ERC20 transfers with common checks, including support for tokens that return no boolean.
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
// Pack the JSON into Base64 so wallets can read inline metadata from the chain.
import {Base64} from "@openzeppelin/contracts/utils/Base64.sol";
// The interface-discovery convention: other programs can ask which interfaces we expose.
import {IERC165} from "@openzeppelin/contracts/utils/introspection/IERC165.sol";
// NFT ownership, approval, and event interfaces; actual transfers have local restrictions below.
import {IERC721} from "@openzeppelin/contracts/token/ERC721/IERC721.sol";
// Add the NFT name, symbol, and tokenURI display methods.
import {IERC721Metadata} from "@openzeppelin/contracts/token/ERC721/extensions/IERC721Metadata.sol";

/// Local demo registry: the NFT tracks who owns a license; device grants track which keys may use it.
/// It also handles purchases, resales, and developer shares in test ERC20 units; this is no full Core conformance claim.
/// Ordinary wallet transfers deliberately revert below. Ownership changes use this MVP's paid resale flow.
/// Suggested reading trail: issue makes a license -> registerGrant adds a key -> buyResale changes owners -> claim pays a share.
/// Tiny glossary: public works inside and outside; external is an outside entry; private is for this contract's internals.
/// view can read state without changing it; pure does neither. immutable values are fixed during deployment.
/// storage points at on-chain records; memory holds call-local data; calldata holds read-only outside arguments.
/// require is a checklist gate: a failed check rolls back the transaction. msg.sender is this call's immediate caller.
contract ActivationRegistry is IERC721Metadata {
    // Give uint256 values little helpers such as tokenId.toString().
    using Strings for uint256;
    // Enable the asset.safeTransfer... helper style for our ERC20 payment asset.
    using SafeERC20 for IERC20;

    // Storage promise: facts must stay first, so this mapping's base storage slot remains zero.
    // The native evidence verifier relies on that base slot. Individual values live at hashed mapping locations, not all in slot zero.
    // facts stores Keccak fingerprints of snapshots, like stamps on the current ledger; helpers below build the full snapshots.
    mapping(bytes32 => bytes32) public facts;

    // One device-grant slot: think of a parking space for a key. Each license has five spaces.
    struct Slot {
        // This slot's generation counter. Reuse advances it by one so successive grants remain distinguishable.
        uint64 generation;
        // The grant currently parked here. Zero means empty; the cooldown may still be running.
        bytes32 grantId;
        // Earliest reuse time as a timestamp in seconds. Releasing a grant can leave a waiting period.
        uint64 reusableAfter;
    }

    // The current ledger for one license. tokenId selects the record; owner identifies its current holder.
    struct License {
        // Current NFT holder. A zero address means this tokenId has never been issued.
        address owner;
        // Ownership round: add one on resale so a previous holder's signatures cannot carry into the new round.
        uint64 ownershipEpoch;
        // Authorization round: bulk revocation and resale advance it, invalidating grants from the old round.
        uint64 authorizationEpoch;
        // Action ticket number. Cancellation, bulk revocation, and resale advance it to invalidate old sale orders.
        uint64 actionNonce;
        // The basis set at issuance, used in the developer-share floor calculation; it does not track market prices.
        uint256 basis;
        // true marks a development fixture. Treat that origin separately from evidence of a paid primary purchase.
        bool fixture;
        // Five grant slots, indexed 0..4. This limits key grants, without proving unique physical devices.
        Slot[5] slots;
    }

    // A device grant to sign: whose license, which slot, which public key, and what time window.
    struct Grant {
        // The license NFT number. A full reference also needs the registry address and profileHash.
        uint256 tokenId;
        // The owner signing this grant; registration checks that this address still owns the license.
        address owner;
        // The ownership round being signed, so an ownership change leaves this old grant behind.
        uint64 ownershipEpoch;
        // The authorization round being signed, so bulk revocation blocks old grants from coming back.
        uint64 authorizationEpoch;
        // Which of the five slots to use: valid indexes are 0..4.
        uint16 slot;
        // The next generation for that slot; registration requires exactly the stored generation plus one.
        uint64 generation;
        // The device's uncompressed secp256k1 public key. No private key is stored, and this is no physical-device identity.
        bytes publicKey;
        // The grant starts at this timestamp, including that second.
        uint64 notBefore;
        // The grant ends at this timestamp, excluding that second; use must stop by this boundary.
        uint64 expiresAt;
    }

    // An on-chain grant record adds its registration time, release flag, and original owner signature.
    struct Record {
        // The original grant fields. An existing grant ID is never registered again with new content.
        Grant grant;
        // Block timestamp at registration. The local flow uses a nonzero timestamp to recognize an existing record.
        uint64 registeredAt;
        // Stored active flag. Current usability also depends on expiry, epochs, and other license checks.
        bool active;
        // Keep the owner's signature for evidence readers. It is public data, separate from the device's private key.
        bytes ownerSignature;
    }

    // Primary-purchase quote: the issuer signs it, and the buyer pays these terms to receive a new NFT.
    struct PrimaryQuote {
        // Who pays. The local purchase entry requires this address to submit the transaction itself.
        address payer;
        // Who receives the NFT. Local rules require the same address as payer.
        address recipient;
        // The NFT number to issue; issuance later checks that it is still unused.
        uint256 tokenId;
        // Primary price in the payment asset's smallest units. The local entry requires exactly 100.
        uint256 price;
        // The quoted rights fingerprint; it must match this registry's agreed terms.
        bytes32 rightsHash;
        // The quoted profile fingerprint; it must match this registry's configuration too.
        bytes32 profileHash;
        // A single-use quote ticket number, preventing the same ticket from buying twice.
        uint256 nonce;
        // Quote cutoff time. At this exact second, the quote is already expired.
        uint64 deadline;
    }

    // Resale order: the seller signs the full deal, and the buyer must settle those same terms.
    struct SaleOrder {
        // The license NFT number being sold.
        uint256 tokenId;
        // The seller, who must still be the current owner when the order settles.
        address seller;
        // The buyer. This local entry only accepts a transaction from the named buyer.
        address buyer;
        // The new holder. Local rules require this address to equal buyer.
        address recipient;
        // The ERC20 used for settlement, so the deal cannot quietly switch payment assets.
        address asset;
        // The buyer's total payment, covering the seller's net proceeds and the developer share.
        uint256 price;
        // The seller's minimum take-home amount after the developer share is deducted.
        uint256 minSellerNet;
        // The buyer's maximum permitted payment; the sale price must stay within this limit.
        uint256 maxBuyerPayment;
        // The ownership round for this order; changing owners makes the old round mismatch.
        uint64 ownershipEpoch;
        // The authorization round for this order; bulk revocation also makes an old order mismatch.
        uint64 authorizationEpoch;
        // Must equal the license's current actionNonce. Cancel orders by advancing that ticket number.
        uint64 nonce;
        // The fingerprint of the rights terms accepted in this order.
        bytes32 rightsHash;
        // The fingerprint of the configuration accepted in this order.
        bytes32 profileHash;
        // Developer-share rule version. The current settlement entry accepts version 1 only.
        uint32 feeVersion;
        // Settlement must happen before this timestamp; reaching it means the order has expired.
        uint64 deadline;
    }

    // Look up a license by NFT number. private removes the automatic getter; on-chain data remains readable.
    mapping(uint256 => License) private licenses;
    // Look up a grant's history by its content hash ID. Released records remain available.
    mapping(bytes32 => Record) private grants;
    // Used primary-quote tickets. These nonce numbers are shared across the whole contract.
    mapping(uint256 => bool) public consumedPrimaryNonce;
    // Pending developer-share balances in payment-token units; beneficiaries withdraw their own balances later.
    mapping(address => uint256) public claimable;
    // Fixed issuer: signs primary quotes, creates the fixture, and can stop minting.
    address public immutable issuer;
    // Fixed beneficiary for developer shares.
    address public immutable developer;
    // The one ERC20 payment asset accepted here; amounts use this token's units rather than native ETH.
    IERC20 public immutable asset;
    // Fingerprint of the rights document. It helps compare content, but cannot reveal the document by itself.
    bytes32 public immutable rightsHash;
    // Fingerprint of the protocol profile. Signatures and license references use it to identify the agreed rules.
    bytes32 public immutable profileHash;
    // EIP-712 signing domain: bind signatures to this chain and this contract to guard against reuse elsewhere.
    bytes32 public immutable domainSeparator;
    // Developer shares allocated over the contract's lifetime. This cumulative counter differs from today's balance.
    uint256 public totalAllocated;
    // Shares already withdrawn. totalAllocated - totalClaimed is the outstanding amount still needing backing.
    uint256 public totalClaimed;
    // Largest issued NFT number, used as the upper limit when scanning a holder's licenses.
    uint256 public highestTokenId;
    // Minting starts open. Closing this gate blocks both primary purchases and fixture issuance.
    bool public mintingOpen = true;
    // Whether the single development fixture has already been used.
    bool private fixtureUsed;
    // A small reentrancy door latch: calls with locked cannot enter again while a protected call is running.
    bool private entered;
    // Append new storage after the existing layout. Moving it ahead of facts would break slot-based evidence lookup.
    // ERC721 approval for one NFT. Recording it does not enable ordinary transfers in this MVP.
    mapping(uint256 => address) private tokenApprovals;
    // A holder's operator approvals. They do not replace device signatures or the sale's payment checks.
    mapping(address => mapping(address => bool)) private operatorApprovals;
    // Shared artwork address for this NFT collection; individual license identity comes from its reference fields.
    string private artworkURI;
    // SHA-256 fingerprint of the image content for outside comparison; this contract does not fetch the image to check it.
    bytes32 public immutable artworkSHA256;
    // Release cooldown window in seconds: 86400 seconds is one day.
    uint64 public constant W = 86400;
    // Longest permitted grant duration: 2592000 seconds is 30 days.
    uint64 public constant MAX_GRANT = 2592000;

    // These three EIP-712 type hashes are like different form headers; field types and order are part of the signed format.
    // The owner signs a grant ID plus profileHash. That grant ID commits to the full grant content.
    bytes32 private constant GRANT_TYPE = keccak256("DeviceGrant(bytes32 grantHash,bytes32 profileHash)");
    // Primary-quote header, keeping this message type distinct from device grants and sale orders.
    bytes32 private constant PRIMARY_TYPE = keccak256("PrimaryQuote(address payer,address recipient,uint256 tokenId,uint256 price,bytes32 rightsHash,bytes32 profileHash,uint256 nonce,uint64 deadline)");
    // Sale-order header. The seller also signs the net/payment limits, rounds, nonce, and remaining deal fields.
    bytes32 private constant SALE_TYPE = keccak256("SaleOrder(uint256 tokenId,address seller,address buyer,address recipient,address asset,uint256 price,uint256 minSellerNet,uint256 maxBuyerPayment,uint64 ownershipEpoch,uint64 authorizationEpoch,uint64 nonce,bytes32 rightsHash,bytes32 profileHash,uint32 feeVersion,uint64 deadline)");

    // Events are logs for indexers and interfaces. indexed fields make NFT or grant ID lookups easier.
    event GrantRegistered(uint256 indexed tokenId, bytes32 indexed grantId);
    // Tell outside readers that a grant record was released.
    event GrantReleased(uint256 indexed tokenId, bytes32 indexed grantId);
    // Log the sale price and developer share, both in the payment asset's smallest units.
    event Sale(uint256 indexed tokenId, address indexed seller, address indexed buyer, uint256 price, uint256 share);
    // Log a credit to the pending-claim ledger; the developer has not withdrawn it yet.
    event Allocated(address indexed beneficiary, uint256 amount);
    // Log a successful withdrawal, including its beneficiary, destination, and amount.
    event Claimed(address indexed beneficiary, address indexed recipient, uint256 amount);

    // Stop an outside token call from jumping back into a protected entry; hang up a little busy sign first.
    modifier locked() {
        // If a protected action is still in progress, reject another entry.
        require(!entered, "REENTRANCY");
        // Close the latch, then run the wrapped function body at the underscore.
        entered = true;
        _;
        // Open the latch on completion. A revert also rolls back the latch changes with the rest of the transaction.
        entered = false;
    }

    // Set up the issuer, beneficiary, payment token, display data, and content fingerprints once at deployment.
    constructor(
        // Issuer: the address allowed to sign primary quotes, create the fixture, and stop minting.
        address issuer_,
        // Developer beneficiary: whose ledger receives the resale share.
        address developer_,
        // ERC20 payment-token contract address; the local flow uses TestAsset.
        address asset_,
        // Fingerprint of the agreed rights document.
        bytes32 rights_,
        // Fingerprint of the agreed protocol profile.
        bytes32 profile_,
        // Artwork address for wallets. memory holds the text during this initialization call.
        string memory artworkURI_,
        // SHA-256 of the actual image content, rather than a hash of the image's address.
        bytes32 artworkSHA256_
    ) {
        // Require chain ID 31337 and nonzero issuer/developer addresses. This is a local-demo constraint.
        require(block.chainid == 31337 && issuer_ != address(0) && developer_ != address(0), "LOCAL_ONLY");
        // The artwork address must be present and reasonably sized: at most 1024 UTF-8 bytes.
        require(bytes(artworkURI_).length > 0 && bytes(artworkURI_).length <= 1024, "ARTWORK_URI");
        // Reject an all-zero artwork fingerprint. This checks that a value was supplied, without fetching and validating the image.
        require(artworkSHA256_ != bytes32(0), "ARTWORK_HASH");
        // Fix these roles and the token address. Casting asset_ to IERC20 does not validate the token's behavior.
        issuer = issuer_;
        developer = developer_;
        asset = IERC20(asset_);
        // Store the two agreed fingerprints for later signatures and snapshots.
        rightsHash = rights_;
        profileHash = profile_;
        // Store the display image address; this contract exposes no update method for it.
        artworkURI = artworkURI_;
        // Store the image fingerprint so tokenURI can include it for outside readers.
        artworkSHA256 = artworkSHA256_;
        // Build the signing-domain fingerprint from its header, application name, version, chain, and contract.
        // Another deployment with the same application name still has a different domain when its contract address differs.
        domainSeparator = keccak256(abi.encode(
            keccak256("EIP712Domain(string name,string version,uint256 chainId,address verifyingContract)"),
            keccak256("OGOP Local MVP"), keccak256("0.1"), block.chainid, address(this)
        ));
    }

    // Print an address as fixed-width 20-byte hexadecimal text with 0x, keeping its representation predictable.
    function addr(address value) private pure returns (string memory) {
        return Strings.toHexString(uint160(value), 20);
    }

    // Print bytes32 as 64 hexadecimal characters without 0x; snapshots and signing formats need the same spelling.
    function hex32(bytes32 value) private pure returns (string memory) {
        // First get the full 32-byte hexadecimal representation, including 0x.
        bytes memory full = bytes(Strings.toHexString(uint256(value), 32));
        // Each byte takes two hex characters, so reserve room for 64 characters.
        bytes memory short_ = new bytes(64);
        // Copy past the first two characters, 0x. Keep the remaining spelling and width unchanged.
        for (uint256 i; i < 64; ++i) short_[i] = full[i + 2];
        // Return the byte buffer as text.
        return string(short_);
    }

    // Print arbitrary bytes as lowercase hex text; device public keys and signatures use this helper.
    function hexBytes(bytes memory value) private pure returns (string memory) {
        // Our tiny lookup alphabet: each 4-bit value selects one hex character.
        bytes16 digits = "0123456789abcdef";
        // Two output characters per input byte, so reserve twice the input length.
        bytes memory out = new bytes(value.length * 2);
        // Walk through the input one byte at a time, preserving its order.
        for (uint256 i; i < value.length; ++i) {
            // Write the high four bits on the left: for 0xab, this gives a.
            out[i * 2] = digits[uint8(value[i]) >> 4];
            // Write the low four bits on the right: for 0xab, this gives b.
            out[i * 2 + 1] = digits[uint8(value[i]) & 15];
        }
        // Return an encoding of the bytes. Encoding keeps them readable; it does not hash or encrypt them.
        return string(out);
    }

    // Handle 65-byte ECDSA signatures consistently; callers later compare the recovered address with the expected signer.
    function recover(bytes32 digest, bytes memory signature) private pure returns (address) {
        // This local implementation accepts only the r(32) + s(32) + v(1) signature format.
        require(signature.length == 65, "BAD_SIGNATURE");
        // The final byte is recovery marker v. Some wallets supply 0/1, while others supply 27/28.
        uint8 v = uint8(signature[64]);
        // Normalize values below 27 first; the ECDSA library still decides whether the result is valid.
        if (v < 27) signature[64] = bytes1(v + 27);
        // Let OpenZeppelin recover the signer and enforce its signature checks; invalid signatures revert.
        return ECDSA.recover(digest, signature);
    }

    // Wrap a structure hash into the final EIP-712 digest for wallet-signature verification.
    function typed(bytes32 hash_) private view returns (bytes32) {
        // 0x1901 is the format's fixed prefix. Hash it together with this domain and this message's structure hash.
        return keccak256(abi.encodePacked(hex"1901", domainSeparator, hash_));
    }

    // Derive an Ethereum address from an uncompressed secp256k1 public key for comparison with the device's signer.
    // A device here means a key. Private keys can be copied; this proves neither unique hardware nor unbreakable DRM.
    function deviceAddress(bytes memory key) private pure returns (address) {
        // Accept 65 bytes starting with 0x04, the uncompressed public-key format used here.
        require(key.length == 65 && key[0] == 0x04, "DEVICE_KEY");
        bytes32 digest;
        // A memory bytes value starts with a 32-byte length; +33 skips that length and the 0x04 prefix.
        // Keccak hashes the remaining 64 public-key coordinate bytes. memory-safe describes this assembly block's memory use.
        assembly ("memory-safe") { digest := keccak256(add(key, 33), 64) }
        // Take the digest's low 20 bytes as the address, following Ethereum's usual public-key address derivation.
        return address(uint160(uint256(digest)));
    }

    // The facts key for a license snapshot gets a type label, keeping license and grant drawers separate.
    function licenseKey(uint256 tokenId) public pure returns (bytes32) {
        // Hash the encoded license-label hash and tokenId; abi.encode fixes how those values are laid out.
        return keccak256(abi.encode(keccak256("OGOP_LICENSE"), tokenId));
    }

    // Grant snapshots use a different facts key. grantId identifies the content, and this key adds a type label.
    function grantKey(bytes32 grantId) public pure returns (bytes32) {
        // Encode, then Keccak-hash, to get the index used in facts.
        return keccak256(abi.encode(keccak256("OGOP_GRANT"), grantId));
    }

    // Report the exposed interfaces. Ordinary ERC721 transfers still revert in this local version.
    // These interface IDs do not establish full ERC721 transfer semantics or Core OPEN_TRANSFER conformance.
    function supportsInterface(bytes4 interfaceId) external pure override returns (bool) {
        // The three IDs cover interface discovery, basic NFT methods, and NFT display metadata.
        return interfaceId == type(IERC165).interfaceId
            || interfaceId == type(IERC721).interfaceId
            || interfaceId == type(IERC721Metadata).interfaceId;
    }

    // The collection name shown by wallets. tokenURI adds each individual NFT's serial number.
    function name() external pure override returns (string memory) {
        // Return the fixed display name; this text is part of the current public naming convention.
        return "OGOP Blocks License";
    }

    // The collection's wallet shorthand, separate from the payment asset's DEV symbol.
    function symbol() external pure override returns (string memory) {
        // Return the NFT collection symbol.
        return "OGOP-BLOCKS";
    }

    /// Licenses can share one image while keeping their own NFT numbers and license_ref identities.
    /// There are no setters for artwork or rights/profile fingerprints; changing owners leaves those display inputs fixed.
    function tokenURI(uint256 tokenId) external view override returns (string memory) {
        // Confirm the NFT exists before generating metadata that could otherwise look valid for an unissued number.
        ownerOf(tokenId);
        // Turn the NFT number into decimal text for its display name and formal license reference.
        string memory serial = tokenId.toString();
        // Assemble the wallet-facing JSON. These literal strings are part of the current metadata format.
        // Display data does not grant device access. An image or a copy of this JSON is no game-access proof.
        string memory metadata = string.concat(
            '{"name":"OGOP Blocks License #', serial,
            '","description":"Block Garden collectible game license. Local MVP only; test assets have no real value. '
            'Transfers use the MVP sale flow; ordinary wallet transfers are restricted. Display data does not grant game access.",',
            // Escape the artwork address for JSON so quotes and similar characters cannot break the document.
            '"image":"', Strings.escapeJSON(artworkURI), '",',
            // These attributes tell wallets the game, edition, artwork, network, and transfer policy.
            '"attributes":[{"trait_type":"Game","value":"OGOP Blocks"},',
            '{"trait_type":"Edition","value":"Native MVP"},',
            '{"trait_type":"Artwork","value":"Block Garden"},',
            '{"trait_type":"Network","value":"Local development"},',
            '{"trait_type":"Transfer policy","value":"Sale only"},',
            // Label the fixture separately from a primary purchase. Having an NFT identity does not make a fixture a payment receipt.
            '{"trait_type":"Issuance","value":"', licenses[tokenId].fixture ? "Development fixture" : "Primary purchase", '"}],',
            '"properties":{"ogop":{"metadata_version":"local-license-nft-0.1",',
            '"product_id":"ogo.blocks","edition_id":"native-mvp",',
            // A license reference combines profile fingerprint, registry address, and tokenId. A shared image does not merge identities.
            '"license_ref":{"profile_hash":"', hex32(profileHash),
            '","registry_id":"', addr(address(this)), '","token_id":"', serial, '"},',
            // Include rights and artwork fingerprints so outside readers can compare the actual files they receive.
            '"rights_hash":"', hex32(rightsHash),
            '","artwork_sha256":"', hex32(artworkSHA256), '"}}}'
        );
        // The JSON is generated on-chain. Base64 only packs it into a data URI; anyone can decode it.
        return string.concat("data:application/json;base64,", Base64.encode(bytes(metadata)));
    }

    // Read the current holder from this registry's ownership ledger.
    function ownerOf(uint256 tokenId) public view override returns (address) {
        // An unissued mapping entry has a zero owner by default.
        address owner = licenses[tokenId].owner;
        // Fail clearly for an unissued NFT so callers do not mistake it for an existing license.
        require(owner != address(0), "NO_LICENSE");
        return owner;
    }

    // Count an address's NFTs by scanning token numbers, a simple approach for this small demo.
    function balanceOf(address owner) external view override returns (uint256 count) {
        // ERC721 balance queries reject the zero address, which would otherwise match unissued entries.
        require(owner != address(0), "ZERO_ADDRESS");
        // Scan from 1 to the highest number and count matching owners. The named return value count starts at zero.
        for (uint256 id = 1; id <= highestTokenId; ++id) if (licenses[id].owner == owner) ++count;
    }

    // List an address's license numbers for the local UI; this is an extra helper beyond standard ERC721 methods.
    function licensesOf(address owner) external view returns (uint256[] memory result) {
        // Prepare a counter. Solidity initializes this local number to zero.
        uint256 count;
        // First count the matches so we can allocate an array of exactly the needed size.
        // This helper has no zero-address guard. Use an actual wallet; zero may match unissued gaps in the numbering.
        for (uint256 id = 1; id <= highestTokenId; ++id) if (licenses[id].owner == owner) ++count;
        // Allocate the memory array, then reset count to use it as our write position.
        result = new uint256[](count);
        count = 0;
        // Scan again to fill the IDs. count++ uses the current position before moving to the next one.
        for (uint256 id = 1; id <= highestTokenId; ++id) if (licenses[id].owner == owner) result[count++] = id;
    }

    // Read an NFT's individual approval. Device-use permission lives in a separate grant ledger.
    function getApproved(uint256 tokenId) external view override returns (address) {
        // Check existence first, keeping an absent NFT distinct from an existing NFT with no approval.
        ownerOf(tokenId);
        // Zero means no individual approval; a stored approval still cannot bypass this contract's sale-only restriction.
        return tokenApprovals[tokenId];
    }

    // Read the owner-to-operator approval switch.
    function isApprovedForAll(address owner, address operator) public view override returns (bool) {
        // An unset mapping entry defaults to false.
        return operatorApprovals[owner][operator];
    }

    // Record an individual NFT approval. This changes the approval ledger without moving the NFT or registering a device.
    function approve(address to, uint256 tokenId) external override {
        // Read the real current owner and check the NFT exists at the same time.
        address owner = ownerOf(tokenId);
        // Reject approving the owner itself. A zero address can clear an existing approval.
        require(to != owner, "APPROVAL_TO_OWNER");
        // Only the owner or an approved operator may edit this entry; a stranger cannot fill in your approval form.
        require(msg.sender == owner || isApprovedForAll(owner, msg.sender), "APPROVAL_AUTH");
        // Store the new individual approval address, replacing the old one.
        tokenApprovals[tokenId] = to;
        // Emit the ERC721 approval event so outside indexers can follow the change.
        emit Approval(owner, to, tokenId);
    }

    // Enable or disable an operator for the caller's NFT holdings.
    function setApprovalForAll(address operator, bool approved) external override {
        // Approving yourself adds no useful delegation, so this interface rejects it.
        require(operator != msg.sender, "APPROVAL_TO_SELF");
        // Only update the caller's own operator table. approved=true/false turns the switch on/off.
        operatorApprovals[msg.sender][operator] = approved;
        // Log the operator-approval change.
        emit ApprovalForAll(msg.sender, operator, approved);
    }

    // All three ordinary ERC721 transfer entries deliberately reject calls. Ownership changes use the sale flow below.
    // A wallet may recognize the ERC721 interface, but gifts and operator transfers still hit this local restriction.
    // NFT approve / setApprovalForAll cannot register devices or skip payment during a sale.
    function transferFrom(address, address, uint256) external pure override {
        revert("SALE_ONLY_MVP");
    }

    // The safe-transfer version has the same gate; safe does not open a free ownership-change path.
    function safeTransferFrom(address, address, uint256) external pure override {
        revert("SALE_ONLY_MVP");
    }

    // The overload with extra data also rejects transfers. Supplying data does not change the policy.
    function safeTransferFrom(address, address, uint256, bytes calldata) external pure override {
        revert("SALE_ONLY_MVP");
    }

    // Write a grant in the agreed JSON format. Stable hashes require the same field order and text representation.
    // This function only serializes its input; it does not perform registerGrant's validity checks.
    function grantJSON(Grant memory g) public view returns (string memory) {
        // Numbers and timestamps use strings in this format. scope is fixed to run, and the subject role is OWNER.
        return string.concat(
            '{"authorization_epoch":"', uint256(g.authorizationEpoch).toString(),
            '","device_key":{"public_key":"', hexBytes(g.publicKey), '","scheme":"secp256k1"},"expires_at":"', uint256(g.expiresAt).toString(),
            // generation identifies this slot's round; license_ref identifies the license to which the grant belongs.
            '","generation":"', uint256(g.generation).toString(), '","license_ref":{"profile_hash":"', hex32(profileHash),
            '","registry_id":"', addr(address(this)), '","token_id":"', g.tokenId.toString(), '"},"not_before":"', uint256(g.notBefore).toString(),
            // Include the owner, ownership round, and rights fingerprint so tokenId is never the whole story.
            '","owner":"', addr(g.owner), '","ownership_epoch":"', uint256(g.ownershipEpoch).toString(), '","rights_hash":"', hex32(rightsHash),
            '","scope":["run"],"slot":"', uint256(g.slot).toString(), '","subject":{"player_key_or_null":null,"role":"OWNER"},"version":"0.2"}'
        );
    }

    // The grant ID is SHA-256 of a fixed prefix plus the full grant JSON; changing content normally changes the ID.
    function grantIdOf(Grant memory g) public view returns (bytes32) {
        // This hash commits to content without encrypting it. The exact prefix and newline are part of the input too.
        return sha256(abi.encodePacked("OGOP/0.2/DeviceGrant\n", grantJSON(g)));
    }

    // Snapshot the current license state so evidence readers can reproduce the same digest from the same format.
    function licenseSnapshot(uint256 tokenId) public view returns (string memory) {
        // Reference the on-chain license and reject an unissued number.
        License storage l = licenses[tokenId];
        require(l.owner != address(0), "NO_LICENSE");
        // Start the JSON array, then append the five slots in the fixed order 0 through 4.
        string memory slots_ = "[";
        // Each license has at most five grant slots. Slot numbers are array positions, not physical-device identities.
        for (uint256 i; i < 5; ++i) {
            // storage points at the actual on-chain slot, rather than making an independent copy.
            Slot storage s = l.slots[i];
            // Put commas before later slots, skipping the first; each entry includes its generation.
            slots_ = string.concat(slots_, i == 0 ? "" : ",", '{"generation":"', uint256(s.generation).toString(),
                // Represent an empty slot with JSON null; otherwise include the grant ID as a hex string.
                '","grant_id_or_null":', s.grantId == bytes32(0) ? "null" : string.concat('"', hex32(s.grantId), '"'),
                // An empty slot may still have a future reusableAfter, so empty does not always mean ready for reuse.
                ',"reusable_after":"', uint256(s.reusableAfter).toString(), '","slot":"', i.toString(), '"}');
        }
        // Include ownership/authorization rounds, the original pricing basis, fixture flag, and order nonce.
        return string.concat('{"authorization_epoch":"', uint256(l.authorizationEpoch).toString(),
            '","basis":"', l.basis.toString(), '","fixture":', l.fixture ? "true" : "false",
            ',"next_action_nonce":"', uint256(l.actionNonce).toString(), '","owner":"', addr(l.owner),
            '","ownership_epoch":"', uint256(l.ownershipEpoch).toString(), '","rights_hash":"', hex32(rightsHash),
            // Close the slot array and add the status. ACTIVE here does not make every historical grant currently usable.
            '","slots":', slots_, '],"status":"ACTIVE","token_id":"', tokenId.toString(), '"}');
    }

    // Read a registered grant snapshot, including its original owner signature and registration time.
    function grantSnapshot(bytes32 id) public view returns (string memory) {
        // Look up the record first. An unregistered ID must not produce an apparently real snapshot.
        Record storage r = grants[id];
        require(r.registeredAt != 0, "NO_GRANT");
        // Keep the signature available for outside verification. Signatures are public data, separate from private keys.
        return string.concat('{"grant":', grantJSON(r.grant), ',"owner_signature":"', hexBytes(r.ownerSignature),
            // ACTIVE/RELEASED reflects the stored flag. Current usability also needs time, epoch, and license checks.
            '","registered_at":"', uint256(r.registeredAt).toString(), '","status":"', r.active ? "ACTIVE" : "RELEASED", '"}');
    }

    // Refresh the license's fingerprint after state changes; evidence readers prove this commitment stored in facts.
    function commitLicense(uint256 id) private {
        // Build the exact snapshot, Keccak-hash its UTF-8 bytes, and store it under the license's dedicated key.
        facts[licenseKey(id)] = keccak256(bytes(licenseSnapshot(id)));
    }

    // Do the same for a grant. Snapshot commitments use Keccak, while grantId uses SHA-256; they serve different purposes.
    function commitGrant(bytes32 id) private {
        facts[grantKey(id)] = keccak256(bytes(grantSnapshot(id)));
    }

    // Register a device grant. Anyone carrying the owner's signature and device proof may submit it; owner need not send the transaction.
    // locked protects this entry. Signatures plus the current license ledger decide whether a new grant is allowed.
    function registerGrant(Grant calldata g, bytes calldata ownerSignature, bytes calldata deviceProof) external locked returns (bytes32 id) {
        // Compute the stable ID from the full grant content for the signatures and mapping lookups below.
        id = grantIdOf(g);
        // If this ID was registered before, return without changing it or reactivating a released record.
        // This shortcut happens before the checks below; receiving an ID back alone does not establish current usability.
        if (grants[id].registeredAt != 0) return id;
        // Read this NFT's current license, so an old owner's address in a grant cannot quietly pass through.
        License storage l = licenses[g.tokenId];
        // The grant owner must be nonzero and exactly match today's recorded owner.
        require(l.owner == g.owner && g.owner != address(0), "OWNER");
        // Both rounds must match. After resale or bulk revocation, old signatures cannot register in the new rounds.
        require(g.ownershipEpoch == l.ownershipEpoch && g.authorizationEpoch == l.authorizationEpoch, "EPOCH");
        // Check the 0..4 bound before referencing the array entry, avoiding an out-of-range access.
        require(g.slot < 5, "SLOT");
        Slot storage s = l.slots[g.slot];
        // Require exactly the next generation and a completed cooldown. Neither skipped generations nor early reuse pass.
        require(g.generation == s.generation + 1 && block.timestamp >= s.reusableAfter, "GENERATION_OR_COOLDOWN");
        // The grant must have started, remain unexpired, and span at most 30 days. Times are chain timestamps in seconds.
        require(g.notBefore <= block.timestamp && block.timestamp < g.expiresAt && g.expiresAt - g.notBefore <= MAX_GRANT, "TIME");
        // If the slot still points at an old grant, that grant must expire before a new grant replaces it.
        if (s.grantId != bytes32(0)) {
            // Check the old grant's expiry even if its active flag has not yet been updated.
            Record storage old = grants[s.grantId];
            require(block.timestamp >= old.grant.expiresAt, "SLOT_BUSY");
            // Mark the old record inactive and refresh its snapshot fingerprint in facts.
            old.active = false;
            commitGrant(s.grantId);
        }
        // Verify the current owner signed this grant ID and profile. NFT operator approval cannot replace that signature.
        require(recover(typed(keccak256(abi.encode(GRANT_TYPE, id, profileHash))), ownerSignature) == g.owner, "OWNER_SIGNATURE");
        // Build the device's separate proof message, scoped to registering this grant ID for ogo.blocks.
        bytes32 proof = sha256(abi.encodePacked('OGOP/0.2/RegisterProof\n{"audience":"ogo.blocks","grant_id":"', hex32(id), '","version":"0.2"}'));
        // The device proof must recover to the supplied public key's address. This proves key control, not unique hardware.
        require(recover(proof, deviceProof) == deviceAddress(g.publicKey), "DEVICE_PROOF");
        // Save the grant, registration time, active flag, and owner signature. This ID's original record will not be recreated.
        grants[id] = Record(g, uint64(block.timestamp), true, ownerSignature);
        // Advance this slot's generation and point it at the new grant.
        s.generation = g.generation;
        s.grantId = id;
        // Refresh both fingerprints, then emit the event. A later failure would roll back these writes too.
        commitGrant(id);
        commitLicense(g.tokenId);
        emit GrantRegistered(g.tokenId, id);
    }

    // Release a grant early. The current owner or this grant's device key can request it.
    function releaseGrant(bytes32 id) external locked {
        // Require an existing registration; there is no record to release otherwise.
        Record storage r = grants[id];
        require(r.registeredAt != 0, "NO_GRANT");
        // Follow the grant back to its license and use the current license state for the checks.
        License storage l = licenses[r.grant.tokenId];
        // The caller must be today's owner or the address derived from this grant's device public key; operator status is insufficient.
        require(msg.sender == l.owner || msg.sender == deviceAddress(r.grant.publicKey), "UNAUTHORIZED");
        // Only grants in both current rounds qualify. Old grants from before resale or bulk revocation fail this gate.
        require(r.grant.ownershipEpoch == l.ownershipEpoch && r.grant.authorizationEpoch == l.authorizationEpoch, "EPOCH");
        // Already inactive? Finish without applying a second cooldown.
        if (!r.active) return;
        // Perform the shared release work and refresh the license fingerprint for its changed slot.
        releaseRecord(l, id);
        commitLicense(r.grant.tokenId);
    }

    // Shared internal release helper. Its callers handle permission and applicability checks first.
    function releaseRecord(License storage l, bytes32 id) private {
        // Reference both the grant record and the slot it originally used.
        Record storage r = grants[id];
        Slot storage s = l.slots[r.grant.slot];
        // Mark the record inactive while keeping its historical fields and signature available for later checks.
        r.active = false;
        // Only clear the slot if it still points at this record, so a later occupant cannot be cleared by mistake.
        if (s.grantId == id) {
            // Start with one day from now, adding a waiting period before released slots can cycle through new keys.
            uint64 bound = uint64(block.timestamp) + W;
            // Limit that wait to the grant's original expiry by choosing the earlier timestamp.
            if (bound > r.grant.expiresAt) bound = r.grant.expiresAt;
            // Keep the later of this bound and the slot's existing cooldown; release cannot shorten an already recorded wait.
            if (bound > s.reusableAfter) s.reusableAfter = bound;
            // Clear the occupant pointer. Keep generation and reusableAfter so the next registration must still respect them.
            s.grantId = bytes32(0);
        }
        // Commit the changed grant fingerprint, then let outside indexers know about the release.
        commitGrant(id);
        emit GrantReleased(r.grant.tokenId, id);
    }

    // Revoke all occupied device slots and invalidate old grant signatures and resale orders in one owner action.
    function revokeAll(uint256 tokenId) external locked {
        License storage l = licenses[tokenId];
        // Only the current owner may do this; an NFT operator cannot revoke the holder's device grants.
        require(msg.sender == ownerOf(tokenId), "OWNER");
        // Walk all five slots and release occupied ones using the same cooldown rules.
        for (uint256 i; i < 5; ++i) if (l.slots[i].grantId != bytes32(0)) releaseRecord(l, l.slots[i].grantId);
        // Start a new authorization round, also blocking old signed grants that were never registered.
        ++l.authorizationEpoch;
        // Advance the action ticket too, invalidating old sale orders along with the registered grant changes.
        ++l.actionNonce;
        commitLicense(tokenId);
    }

    // Cancel sale orders using the old nonce, while leaving ownership and device-grant records as they are.
    function cancelOrders(uint256 tokenId) external {
        // Check the current owner, advance the order ticket, and refresh the snapshot.
        require(msg.sender == ownerOf(tokenId), "OWNER");
        ++licenses[tokenId].actionNonce;
        commitLicense(tokenId);
    }

    // Shared internal issuance path: both a primary purchase and a fixture create NFT identity here.
    function issue(uint256 tokenId, address recipient, uint256 basis, bool fixture) private {
        // Accept only IDs 1 through 1000, each issued once. This path cannot overwrite an existing NFT.
        require(tokenId > 0 && tokenId <= 1000 && licenses[tokenId].owner == address(0), "TOKEN_ID");
        // The recipient must be nonzero and currently have no deployed code, a simplified local restriction.
        // code.length == 0 does not prove a permanently ordinary account; a contract under construction can also satisfy it.
        require(recipient != address(0) && recipient.code.length == 0, "EOA_ONLY");
        // Write through the storage reference. New licenses start at ownership round 1 and authorization round 1.
        License storage l = licenses[tokenId];
        l.owner = recipient;
        l.ownershipEpoch = 1;
        l.authorizationEpoch = 1;
        // Store the issuance basis and origin flag. The action nonce and five slots keep their default zero values.
        l.basis = basis;
        l.fixture = fixture;
        // Move the scan limit upward if needed. Gaps between issued numbers are allowed.
        if (tokenId > highestTokenId) highestTokenId = tokenId;
        // Commit the ledger fingerprint, then signal minting with the usual NFT transfer event from the zero address.
        commitLicense(tokenId);
        emit Transfer(address(0), recipient, tokenId);
    }

    // Create the one development fixture at token 1. No payment happens here, so it supplies no purchase receipt.
    function seedFixture(address recipient) external {
        // Require the issuer, an unused fixture allowance, and an open minting gate.
        require(msg.sender == issuer && !fixtureUsed && mintingOpen, "FIXTURE_ONLY_ONCE");
        // Mark it used first. If issuance fails later, rollback restores this flag, so the fixture opportunity is not lost.
        fixtureUsed = true;
        // 100 is only the fixture's developer-share basis; fixture=true explicitly records its development origin.
        issue(1, recipient, 100, true);
    }

    // Primary purchase: pay an issuer-signed quote at the demo price, then receive a newly issued license NFT.
    function buyPrimary(PrimaryQuote calldata q, bytes calldata issuerSignature) external locked {
        // Minting must be open, and caller, payer, and recipient must all be the same address under this local rule.
        require(mintingOpen && msg.sender == q.payer && q.payer == q.recipient, "PAYER");
        // The quote must be unexpired, cost exactly 100 smallest asset units, and carry an unused nonce ticket.
        require(block.timestamp < q.deadline && q.price == 100 && !consumedPrimaryNonce[q.nonce], "QUOTE");
        // Bind the quote to this registry's rights/profile fingerprints so terms from another configuration cannot be swapped in.
        require(q.rightsHash == rightsHash && q.profileHash == profileHash, "DOMAIN");
        // Encode every quoted field under its type header. Changing recipient, price, ID, or deadline changes the digest.
        bytes32 hash_ = keccak256(abi.encode(PRIMARY_TYPE, q.payer, q.recipient, q.tokenId, q.price, q.rightsHash, q.profileHash, q.nonce, q.deadline));
        // Only the fixed issuer's signature makes an accepted quote; a buyer cannot simply sign their own offer.
        require(recover(typed(hash_), issuerSignature) == issuer, "ISSUER");
        // Consume the nonce before the transfer. Any later failure rolls back the whole transaction, including this flag.
        consumedPrimaryNonce[q.nonce] = true;
        // Remember the issuer's balance so we can check the exact amount actually received.
        uint256 before_ = asset.balanceOf(issuer);
        // Pay directly from buyer to issuer. The buyer must first grant this registry enough ERC20 allowance.
        // That spending allowance is approved on TestAsset; this registry's NFT approve is a separate permission.
        asset.safeTransferFrom(q.payer, issuer, q.price);
        // Require the issuer's balance to increase by exactly q.price. Transfers with deductions that break this equality revert.
        require(asset.balanceOf(issuer) == before_ + q.price, "ASSET_SEMANTICS");
        // After payment checks, issue the NFT with the price as basis and fixture=false for primary-purchase origin.
        // The ID is not hardcoded to 2. The local flow can buy token 2, but the signed quote selects the actual tokenId.
        issue(q.tokenId, q.recipient, q.price, false);
    }

    // Calculate the developer's resale share. basis stays at its issuance value through later resales.
    function developerShare(uint256 tokenId, uint256 price) public view returns (uint256) {
        // Candidate one: 10 percent of this sale price, rounded down by integer division.
        uint256 proportion = price / 10;
        // Candidate two: 2 percent of the issuance basis. This candidate floor still faces the half-price cap below.
        uint256 floor_ = licenses[tokenId].basis * 2 / 100;
        // Choose the larger candidate, then calculate the cap at half of this sale price.
        uint256 d = proportion > floor_ ? proportion : floor_;
        uint256 cap = price / 2;
        // Return the smaller of the candidate and the cap. Every integer division here rounds down.
        return d < cap ? d : cap;
    }

    // The resale settlement entry: buyer pays, seller receives net proceeds, developer gets ledger credit, and ownership changes together.
    function buyResale(SaleOrder calldata o, bytes calldata sellerSignature) external locked {
        // Reference the current license ledger for order checks and the ownership update.
        License storage l = licenses[o.tokenId];
        // The caller must be the buyer and recipient, differ from the seller, and currently have no deployed code.
        require(msg.sender == o.buyer && o.buyer == o.recipient && o.buyer != o.seller && o.buyer.code.length == 0, "BUYER");
        // The seller must still own this NFT, and the order must use this registry's payment asset.
        require(o.seller == ownerOf(o.tokenId) && o.asset == address(asset), "OWNER_OR_ASSET");
        // Ownership round, authorization round, and action ticket must all match; resale, revocation, or cancellation invalidate old orders.
        require(o.ownershipEpoch == l.ownershipEpoch && o.authorizationEpoch == l.authorizationEpoch && o.nonce == l.actionNonce, "EPOCH_OR_NONCE");
        // Require matching rights/profile fingerprints and fee version, keeping settlement tied to the signed rule set.
        require(o.rightsHash == rightsHash && o.profileHash == profileHash && o.feeVersion == 1, "DOMAIN");
        // Require an unexpired order, a positive price, and a price within the signed maximum buyer payment.
        require(block.timestamp < o.deadline && o.price > 0 && o.price <= o.maxBuyerPayment, "ORDER");
        // Encode the full seller-signed order, including payment limits, identities, rounds, and ticket number.
        bytes32 hash_ = keccak256(abi.encode(SALE_TYPE, o.tokenId, o.seller, o.buyer, o.recipient, o.asset,
            o.price, o.minSellerNet, o.maxBuyerPayment, o.ownershipEpoch, o.authorizationEpoch, o.nonce,
            o.rightsHash, o.profileHash, o.feeVersion, o.deadline));
        // Recover the signer and check that the current seller accepted these exact terms.
        require(recover(typed(hash_), sellerSignature) == o.seller, "SELLER_SIGNATURE");
        // Split the price into developer share d and seller net proceeds net. Together they still equal the total price.
        uint256 d = developerShare(o.tokenId, o.price);
        uint256 net = o.price - d;
        // After deducting the developer share, the seller must still receive at least the signed minimum net amount.
        require(net >= o.minSellerNet, "MINIMUM_NET");
        // Take numeric before-balances for both receiving accounts so actual balance changes can be checked afterward.
        uint256 sellerBefore = asset.balanceOf(o.seller);
        uint256 reserveBefore = asset.balanceOf(address(this));
        // Remember the buyer's balance too; the full debit must equal the sale price.
        uint256 buyerBefore = asset.balanceOf(o.buyer);
        // Both payment legs happen in one transaction. Any transfer or later check failure rolls back the whole transaction.
        // Pay the seller's net amount first. The buyer must have approved this contract's ERC20 spending allowance.
        asset.safeTransferFrom(o.buyer, o.seller, net);
        // Hold the developer share in this contract's reserve until the developer calls claim to withdraw it.
        if (d != 0) asset.safeTransferFrom(o.buyer, address(this), d);
        // Require exact balance changes: seller +net, contract +share, buyer -total price.
        // safeTransferFrom checks call success; these equalities also check what actually happened to balances.
        require(asset.balanceOf(o.seller) == sellerBefore + net && asset.balanceOf(address(this)) == reserveBefore + d
            && asset.balanceOf(o.buyer) == buyerBefore - o.price, "ASSET_SEMANTICS");
        // Credit the developer's pending claim and lifetime allocated total; the backing tokens are already in the reserve.
        claimable[developer] += d;
        totalAllocated += d;
        // Clear this NFT's individual approval so the previous holder's entry does not carry into the new ownership.
        delete tokenApprovals[o.tokenId];
        // Record the new holder, then advance all three rounds/tickets so signatures tied to old state stop matching.
        l.owner = o.recipient;
        ++l.ownershipEpoch;
        ++l.authorizationEpoch;
        ++l.actionNonce;
        // Process the five old slots before finishing handover, so the new holder does not inherit the old device grants.
        for (uint256 i; i < 5; ++i) {
            // Save this slot's previous grant ID. An empty slot has a zero ID.
            bytes32 old = l.slots[i].grantId;
            // If a grant was present, mark it inactive and refresh that grant's evidence fingerprint immediately.
            if (old != bytes32(0)) {
                grants[old].active = false;
                commitGrant(old);
            }
            // Reset generation, occupant, and cooldown so the new holder starts with fresh slots.
            // The advanced epochs isolate ownership rounds too; generation alone is insufficient to identify a valid grant.
            delete l.slots[i];
        }
        // Commit the new license fingerprint so subsequent evidence reflects the changed owner and cleared slots.
        commitLicense(o.tokenId);
        // The reserve must cover allocated shares minus withdrawn shares; a ledger credit needs tokens behind it.
        require(asset.balanceOf(address(this)) >= totalAllocated - totalClaimed, "RESERVE");
        // One event records the NFT handover; the other records the sale price and developer share.
        emit Transfer(o.seller, o.recipient, o.tokenId);
        emit Sale(o.tokenId, o.seller, o.buyer, o.price, d);
        // Log the developer's new pending credit. The actual developer withdrawal happens later.
        emit Allocated(developer, d);
    }

    // Withdraw the caller's own pending share to a nonzero destination. The caller cannot spend another beneficiary's ledger balance.
    function claim(address recipient) external locked {
        // Read the caller's claim balance and reject an empty claim or zero recipient.
        uint256 amount = claimable[msg.sender];
        require(amount != 0 && recipient != address(0), "NO_CLAIM");
        // Clear the credit and count it as claimed before the outside transfer, with locked guarding against repeated entry.
        claimable[msg.sender] = 0;
        totalClaimed += amount;
        // Remember the destination's balance, then transfer reserve tokens. A later failed check rolls this transfer back too.
        uint256 before_ = asset.balanceOf(recipient);
        asset.safeTransfer(recipient, amount);
        // The recipient must receive exactly the amount, and the remaining reserve must cover other pending claims; otherwise revert everything.
        require(asset.balanceOf(recipient) == before_ + amount && asset.balanceOf(address(this)) >= totalAllocated - totalClaimed, "RESERVE");
        // Log a successful claim so the interface can update the payment status.
        emit Claimed(msg.sender, recipient, amount);
    }

    // The issuer can close minting permanently for this deployment; the code has no reopening entry.
    function stopMinting() external {
        // Require a transaction from the fixed issuer, keeping strangers from stopping issuance.
        require(msg.sender == issuer, "ISSUER");
        // Close the gate used by both primary-purchase and fixture checks.
        mintingOpen = false;
    }
}
