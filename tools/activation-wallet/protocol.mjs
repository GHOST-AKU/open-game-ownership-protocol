// SPDX-License-Identifier: Apache-2.0
// THE SHARED DICTIONARY: canonical bytes and signed-message shapes.
// The game, wallet bridge, and contracts must agree on these exact spellings.
// Readable comments can change; signed strings and field names cannot.

// Bring in hashing or signature helpers; gameplay randomness is not used for keys.
import {createHash} from 'node:crypto';
// Use viem to read the local EVM chain or encode wallet requests.
import {getAddress} from 'viem';

// Produce the stable JSON spelling used by object hashes and signatures.
export function canonical(value)
{
    // Keep JSON null and booleans in their ordinary stable spelling.
    if (value === null || typeof value === 'boolean')
        // Serialize the structured data for display, export, or the agreed local wire format.
        return JSON.stringify(value);
    // Strings must preserve valid Unicode; no quiet character repair before signing.
    if (typeof value === 'string')
    {
        // Reject lone UTF-16 surrogates; never silently change signed bytes.
        if (!value.isWellFormed())
            throw new Error('MALFORMED_UNICODE');
        // Serialize the structured data for display, export, or the agreed local wire format.
        return JSON.stringify(value);
    }
    // Preserve array order while canonicalizing each child.
    if (Array.isArray(value))
        return '[' + value.map(canonical).join(',') + ']';
    if (typeof value === 'object')
    {
        // Sort object field names so insertion order does not change a signature.
        const keys = Object.keys(value).sort();
        if (keys.some(k => !/^[\x20-\x7e]+$/.test(k)))
            // Protocol field names use the restricted ASCII spelling.
            throw new Error('NON_ASCII_KEY');
        // Serialize the structured data for display, export, or the agreed local wire format.
        return '{' + keys.map(k => JSON.stringify(k) + ':' + canonical(value[k])).join(',') + '}';
    }
    // Reject numbers and undefined; protocol integers use exact decimal strings.
    throw new Error('JSON_NUMBERS_AND_UNDEFINED_FORBIDDEN');
}
// Hash a protocol kind and canonical body together, so different object types have different domains.
export const objectHash = (kind, object) =>
    // Hash the exact bytes to bind their identity, without rewriting their contents.
    createHash('sha256').update('OGOP/0.2/' + kind + '\n' + canonical(object)).digest('hex');
// Normalize a checked Ethereum address to the lowercase wire spelling.
export const address = value => getAddress(value).toLowerCase();
// Convert BigInt values to decimal strings when writing ordinary JSON messages.
export const jsonWire = value =>
    // Serialize the structured data for display, export, or the agreed local wire format.
    JSON.stringify(value, (_, v) => typeof v === 'bigint' ? v.toString() : v);
// Describe the exact EIP-712 domain expected by the local contract.
export function domain(deployment)
{
    return {
        name : 'OGOP Local MVP',
        version : '0.1',
        chainId : 31337,
        verifyingContract : deployment.registry
    };
}
// EIP-712 signs the full grant's hash plus its chain-profile hash.
export const grantTypes = {
    DeviceGrant :
        [ {name : 'grantHash', type : 'bytes32'}, {name : 'profileHash', type : 'bytes32'} ]
};
// Define the exact issuer quote field order expected by buyPrimary().
export const primaryTypes = {
    PrimaryQuote : [
        // Bind primary payment to this wallet.
        [ 'payer', 'address' ],
        // Choose the address that will receive the license NFT.
        [ 'recipient', 'address' ],
        // Name the exact license token being sold or issued.
        [ 'tokenId', 'uint256' ],
        // Use integer smallest test-asset units, not a decimal display amount.
        [ 'price', 'uint256' ],
        [ 'rightsHash', 'bytes32' ],
        [ 'profileHash', 'bytes32' ],
        // Bind the signature to its one-use quote or current license action nonce.
        [ 'nonce', 'uint256' ],
        // Stop accepting this quote or order after its signed absolute deadline.
        [ 'deadline', 'uint64' ],
    ].map(([ name, type ]) => ({name, type}))
};
// Define the exact seller order field order expected by buyResale().
export const saleTypes = {
    SaleOrder : [
        // Name the exact license token being sold or issued.
        [ 'tokenId', 'uint256' ],
        [ 'seller', 'address' ],
        [ 'buyer', 'address' ],
        // Choose the address that will receive the license NFT.
        [ 'recipient', 'address' ],
        // Bind payment to this exact ERC20 test asset.
        [ 'asset', 'address' ],
        // Use integer smallest test-asset units, not a decimal display amount.
        [ 'price', 'uint256' ],
        // Protect the seller's minimum proceeds after the developer share.
        [ 'minSellerNet', 'uint256' ],
        // Cap the buyer's permitted payment in the signed order.
        [ 'maxBuyerPayment', 'uint256' ],
        // Make signatures from an earlier owner version unusable.
        [ 'ownershipEpoch', 'uint64' ],
        // Bind the order to the license's current device-authorization version.
        [ 'authorizationEpoch', 'uint64' ],
        // Bind the signature to its one-use quote or current license action nonce.
        [ 'nonce', 'uint64' ],
        [ 'rightsHash', 'bytes32' ],
        [ 'profileHash', 'bytes32' ],
        // Bind the order to the share-policy version checked by the contract.
        [ 'feeVersion', 'uint32' ],
        // Stop accepting this quote or order after its signed absolute deadline.
        [ 'deadline', 'uint64' ],
    ].map(([ name, type ]) => ({name, type}))
};
// Convert the supported grant object into the Solidity tuple and exact integer types.
export function grantTuple(g)
{
    if (g.version !== '0.2' || canonical(g.scope) !== '["run"]' || g.subject.role !== 'OWNER' ||
        g.subject.player_key_or_null !== null || g.device_key.scheme !== 'secp256k1')
        throw new Error('UNSUPPORTED_GRANT');
    return {
        // Convert string integers explicitly before ABI encoding; avoid floating-point conversion.
        tokenId : BigInt(g.license_ref.token_id),
        owner : g.owner,
        ownershipEpoch : BigInt(g.ownership_epoch),
        authorizationEpoch : BigInt(g.authorization_epoch),
        // The already bounded 0..4 slot is small enough for an exact JavaScript number.
        slot : Number(g.slot),
        generation : BigInt(g.generation),
        // Add the ABI hex prefix to the device public key; the secret never crosses this boundary.
        publicKey : '0x' + g.device_key.public_key,
        notBefore : BigInt(g.not_before),
        expiresAt : BigInt(g.expires_at)
    };
}
