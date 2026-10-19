// SPDX-License-Identifier: Apache-2.0
// THE LOCAL ISSUER: deploy the development contracts and mint fixture Token 1.
// Token 2 only receives a purchase quote here; a quote is not a completed purchase.
// A new deployment gets a new identity. Existing game binaries do not silently trust it.

// Deploy ONLY to a separately started local Anvil chain. Never run implicitly.
// Use the filesystem helpers for local assets, exports, or preserved state.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
// Bring in hashing or signature helpers; gameplay randomness is not used for keys.
import {createHash, randomBytes} from 'node:crypto';
// Make these declarations available to the module below.
import {fileURLToPath} from 'node:url';
// Make these declarations available to the module below.
import path from 'node:path';
// Use viem to read the local EVM chain or encode wallet requests.
import {createPublicClient, createWalletClient, http, keccak256} from 'viem';
// Use viem to read the local EVM chain or encode wallet requests.
import {privateKeyToAccount} from 'viem/accounts';
// Use viem to read the local EVM chain or encode wallet requests.
import {foundry} from 'viem/chains';
// Bring in the license-activation types used at this boundary.
import {objectHash, canonical, domain, primaryTypes} from '../../../tools/activation-wallet/protocol.mjs';
// Make these declarations available to the module below.
import {loadArtwork, exportLicenseNft} from './nft.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const repo = path.resolve(root, '../..');
const rpc = 'http://127.0.0.1:8545';
// Anvil's PUBLIC, insecure development account zero. Not a production secret.
const issuer =
    // Use Anvil's published throwaway development key, never a personal wallet secret.
    privateKeyToAccount('0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80');
// Read public state from the explicitly configured local development chain.
const client = createPublicClient({chain : foundry, transport : http(rpc)});
const wallet = createWalletClient({account : issuer, chain : foundry, transport : http(rpc)});
// Confirm the expected local network before trusting the selected wallet or node context.
if (await client.getChainId() !== 31337)
    throw new Error('LOCAL_CHAIN_ONLY');
// Read the public throwaway accounts exposed by this separately started development node.
const accounts = await client.request({method : 'eth_accounts'});
if (accounts.length < 4 || accounts[0].toLowerCase() !== issuer.address.toLowerCase())
    throw new Error('Expected default local Anvil accounts');
// Assign distinct local roles so ownership and developer proceeds can be demonstrated.
const [issuerAddress, playerA, playerB, developer] = accounts.map(a => a.toLowerCase());
// Pin these reads to a known block so exported facts describe one chain state.
const genesis = await client.getBlock({blockNumber : 0n});
const artwork = await loadArtwork();
// Preserve the exact development terms text whose bytes the rights manifest commits to.
const terms =
    'OGOP local development only. Test assets have no real value. No refund window. Resale enabled immediately. Offline limit 24 hours; device grant limit 30 days. Source prototype, not production or full Core conformance.\n';
// Hash the exact bytes to bind their identity, without rewriting their contents.
const termsSha = createHash('sha256').update(terms).digest('hex');
// Describe how this local chain maps evidence into verifier inputs; this is a development profile.
const profile = {
    version : 'local-mvp-0.1',
    chain_id : '31337',
    // Check genesis identity too; a matching chain number alone is not enough.
    genesis_hash : genesis.hash,
    // Give each deployment its own random identity, even when it reuses the same chain ID.
    deployment_id : randomBytes(32).toString('hex'),
    hardfork : 'cancun',
    audience : 'ogo.blocks',
    // State the actual trust assumption: the developer chooses and operates this local node.
    head_trust : 'EXPLICIT_SELF_OPERATED_LOCAL_NODE',
    signature : 'secp256k1-eip712-0.1',
    storage_layout : 'facts-mapping-slot-0',
    proof_format : 'EIP-1186-MPT',
    max_proof_bytes : '2097152'
};
// Describe this game edition's rights, preserved terms, and supported authorization policy.
const rights = {
    version : '0.2',
    product_id : 'ogo.blocks',
    edition_id : 'native-mvp',
    issuer_id : issuerAddress,
    terms : [ {
        language : 'en',
        media_type : 'text/plain',
        // Commit the actual UTF-8 byte length of the preserved terms.
        byte_length : String(Buffer.byteLength(terms)),
        sha256 : termsSha,
        locations : [ 'ogop-package:terms.txt' ]
    } ],
    policy : {
        transfer : 'SALE_ONLY_LOCAL_MVP',
        // Limit one license to five registered device slots in this local profile.
        max_devices : '5',
        max_delegated_devices : '0',
        // A signed device grant lasts at most thirty days in this demo policy.
        max_grant_seconds : '2592000',
        // Fresh accepted evidence can support at most twenty-four hours of offline use.
        max_offline_seconds : '86400',
        // Fresh derivation requires evidence less than five minutes old.
        refresh_age_seconds : '300',
        allowed_scope : [ 'run' ],
        // Offline copies cannot reliably enforce simultaneous-player limits.
        concurrency : 'NOT_ENFORCED_OFFLINE'
    },
    preservation :
        {package_format : 'OGOP-PRESERVATION-0.2', locations : [ 'ogop-package:deployment.json' ]}
};
// SALE_ONLY_LOCAL_MVP is an explicit local mapping difference, not Core OPEN_TRANSFER.
const profileHash = objectHash('ChainProfile', profile),
      rightsHash = objectHash('RightsManifest', rights);
const artifact = async name =>
    // Parse the received JSON; its contents still need the checks around this call.
    JSON.parse(await readFile(path.join(root, 'artifacts', name + '.json'), 'utf8'));
const assetArtifact = await artifact('TestAsset'),
      registryArtifact = await artifact('ActivationRegistry');
// Send one local deployment transaction and require a successful contract receipt.
async function deploy(a, args)
{
    const hash = await wallet.deployContract({abi : a.abi, bytecode : a.bytecode, args});
    // Wait for a real chain receipt instead of treating a submitted hash as success.
    const receipt = await client.waitForTransactionReceipt({hash});
    // Require successful execution; a transaction that reverted is not a completed action.
    if (receipt.status !== 'success' || !receipt.contractAddress)
        throw new Error('Deployment failed: ' + hash);
    return receipt.contractAddress.toLowerCase();
}
// Deploy the zero-decimal practice payment token and allocate balances to the local accounts.
const asset = await deploy(assetArtifact, [ accounts ]);
// Deploy the license registry with its fixed issuer, share recipient, rights, profile, and artwork.
const registry = await deploy(registryArtifact, [
    issuerAddress, developer, asset, '0x' + rightsHash, '0x' + profileHash, artwork.uri,
    '0x' + artwork.manifest.sha256
]);
// Issue fixture Token 1 to player A for activation experiments, without pretending a purchase occurred.
const seeded = await wallet.writeContract({
    address : registry,
    abi : registryArtifact.abi,
    // Mint the clearly labeled development fixture; this is not a paid primary sale.
    functionName : 'seedFixture',
    args : [ playerA ]
});
// Wait for a real chain receipt instead of treating a submitted hash as success.
if ((await client.waitForTransactionReceipt({hash : seeded})).status !== 'success')
    throw new Error('Fixture issuance failed');
// Tie this operation to the deployed contract code expected by the game.
const code = await client.getCode({address : registry});
const deployment = {
    format : 'ogop-local-mvp-0.1',
    profile,
    profile_hash : profileHash,
    rights,
    rights_hash : rightsHash,
    registry,
    asset,
    issuer : issuerAddress,
    developer,
    player_a : playerA,
    player_b : playerB,
    rpc_url : rpc,
    // Check genesis identity too; a matching chain number alone is not enough.
    genesis_hash : genesis.hash,
    // Tie this operation to the deployed contract code expected by the game.
    code_hash : keccak256(code),
    terms_sha256 : termsSha,
    terms,
    nft : {
        name : 'OGOP Blocks License',
        symbol : 'OGOP-BLOCKS',
        artwork_uri : artwork.uri,
        artwork_sha256 : artwork.manifest.sha256
    },
    registry_abi : registryArtifact.abi,
    asset_abi : assetArtifact.abi
};
const runtime = path.join(root, 'runtime');
// Create the output directory if this is the first run.
await mkdir(runtime, {recursive : true});
// Create the output directory if this is the first run.
await mkdir(path.join(repo, 'games/tetris'), {recursive : true});
// Create the output directory if this is the first run.
await mkdir(path.join(repo, 'native/activation-core/include/ogop'), {recursive : true});
// Serialize the structured data for display, export, or the agreed local wire format.
const text = JSON.stringify(deployment, null, 2) + '\n';
// Write this generated public artifact to its intended output path.
await writeFile(path.join(runtime, 'deployment.json'), text);
// Write this generated public artifact to its intended output path.
await writeFile(path.join(repo, 'games/tetris/deployment.json'), text);
// Write this generated public artifact to its intended output path.
await writeFile(path.join(runtime, 'terms.txt'), terms);
// The native binary pins the ENTIRE deployment; scripts cannot swap in an owned NFT.
// Write the deployment identity that the native game will pin at its next build.
await writeFile(path.join(repo, 'native/activation-core/include/ogop/embedded_deployment.h'),
                '#pragma once\nnamespace ogop { inline constexpr char DEPLOYMENT_JSON[] = R"OGOP(' +
                    canonical(deploymentWithoutAbi(deployment)) + ')OGOP"; }\n');
// Keep deployment identity while omitting bulky ABIs from the native header.
function deploymentWithoutAbi(d)
{
    const {registry_abi, asset_abi, ...body} = d;
    return body;
}
// Prepare an issuer-authorized quote for A. B later buys the same License by resale.
// Read the block data needed for the evidence timestamp or transaction context.
const now = (await client.getBlock()).timestamp;
// Prepare a signed Token 2 quote; this object alone creates neither the NFT nor a payment.
const quote = {
    payer : playerA,
    recipient : playerA,
    tokenId : 2n,
    // Use one hundred whole test units, because this practice token has zero decimals.
    price : 100n,
    rightsHash : '0x' + rightsHash,
    profileHash : '0x' + profileHash,
    nonce : 1n,
    deadline : now + 604800n
};
// Sign the primary quote with the published development issuer key.
const signature = await issuer.signTypedData({
    domain : domain(deployment),
    types : primaryTypes,
    primaryType : 'PrimaryQuote',
    message : quote
});
// Write this generated public artifact to its intended output path.
await writeFile(
    // Prepare or read a signed purchase quote; issuing a quote does not mint Token 2.
    path.join(runtime, 'primary-quote.json'),
    // Serialize the structured data for display, export, or the agreed local wire format.
    JSON.stringify({quote, signature}, (_, v) => typeof v === 'bigint' ? v.toString() : v, 2) +
        '\n');
// Export only the actual minted fixture after the deployment and its metadata identity exist.
await exportLicenseNft({client, deployment, directory : path.join(runtime, 'nft')});
// Serialize the structured data for display, export, or the agreed local wire format.
process.stdout.write(JSON.stringify({
    registry,
    asset,
    playerA,
    playerB,
    developer,
    fixtureToken : '1',
    primaryToken : '2',
    nftArtwork : artwork.uri,
    nftMetadata : path.join(runtime, 'nft/metadata/1.json'),
    next :
        'New deployment pinned. Rebuild the native module before using this NFT in the game; old binaries keep their previous deployment.'
},
                                    null, 2) +
                     '\n');
