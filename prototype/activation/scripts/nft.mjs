// SPDX-License-Identifier: Apache-2.0
// THE NFT PACKING DESK: bind exact artwork bytes to real minted-license metadata.
// Reading route: loadArtwork() -> exportLicenseNft().
// Old files may remain on disk, but only the current published manifest is served.

// Bring in hashing or signature helpers; gameplay randomness is not used for keys.
import {createHash} from 'node:crypto';
// Use the filesystem helpers for local assets, exports, or preserved state.
import {mkdir, readFile, rename, writeFile} from 'node:fs/promises';
// Make these declarations available to the module below.
import {fileURLToPath} from 'node:url';
// Make these declarations available to the module below.
import path from 'node:path';
// Use viem to read the local EVM chain or encode wallet requests.
import {keccak256} from 'viem';

// Resolve bundled artwork relative to this module, regardless of the shell's current folder.
const artworkDirectory = fileURLToPath(new URL('../assets/nft/', import.meta.url));
// The contract returns inline Base64 JSON metadata; the picture itself uses a local URL.
const dataUriPrefix = 'data:application/json;base64,';

// Read a bounded local resource port; a typo should not become a surprise endpoint.
export function nftPort()
{
    // Use port 8787 unless the developer explicitly selects another permitted local port.
    const value = process.env.OGOP_NFT_PORT ?? '8787';
    if (!/^[1-9][0-9]{3,4}$/.test(value) || Number(value) > 65535)
    {
        throw new Error('OGOP_NFT_PORT must be a local port from 1024 to 65535.');
    }
    const port = Number(value);
    if (port < 1024)
        throw new Error('OGOP_NFT_PORT must be at least 1024.');
    return port;
}

/** Load the exact cover bytes; its content hash also names the HTTP resource. */
// Load the exact cover bytes and check their promised hash and dimensions.
export async function loadArtwork(port = nftPort())
{
    const manifest =
        // Parse the received JSON; its contents still need the checks around this call.
        JSON.parse(await readFile(path.join(artworkDirectory, 'artwork.json'), 'utf8'));
    // Accept only the known artwork format, filename, and media type.
    if (manifest.format !== 'ogop-local-artwork-0.1' || manifest.file !== 'block-garden.png' ||
        manifest.media_type !== 'image/png')
    {
        throw new Error('Unsupported artwork manifest.');
    }

    // Read the requested local source or preserved deployment bytes.
    const bytes = await readFile(path.join(artworkDirectory, manifest.file));
    // Hash the exact bytes to bind their identity, without rewriting their contents.
    const hash = createHash('sha256').update(bytes).digest('hex');
    // Reject replaced artwork even if its filename stayed the same.
    if (hash !== manifest.sha256)
        throw new Error('Artwork hash does not match its manifest.');
    // Read the PNG signature and IHDR dimensions directly; this is a byte check, not a rendered inspection.
    if (!bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) ||
        bytes.readUInt32BE(16) !== manifest.width || bytes.readUInt32BE(20) !== manifest.height)
    {
        throw new Error('Artwork PNG dimensions do not match its manifest.');
    }

    return {
        manifest,
        bytes,
        // Put the artwork hash in its resource name so changing the bytes changes its identity.
        pathname : `/artwork/${hash}.png`,
        uri : `http://127.0.0.1:${port}/artwork/${hash}.png`,
    };
}

/** Export actual minted-token metadata, never a fabricated purchase or ownership. */
// Export real minted-token metadata from the matching chain and deployed code.
export async function exportLicenseNft({client, deployment, directory, tokenIds = [ 1n ]})
{
    const artwork = await loadArtwork();
    if (deployment.nft?.artwork_uri !== artwork.uri ||
        deployment.nft?.artwork_sha256 !== artwork.manifest.sha256)
    {
        throw new Error('NFT artwork or local port differs from the deployment.');
    }
    // Confirm the expected local network before trusting the selected wallet or node context.
    if (await client.getChainId() !== 31337 ||
        // Check genesis identity too; a matching chain number alone is not enough.
        (await client.getBlock({blockNumber : 0n})).hash !== deployment.genesis_hash)
    {
        throw new Error('NFT export requires the matching local development chain.');
    }

    // Pin these reads to a known block so exported facts describe one chain state.
    const blockNumber = await client.getBlockNumber();
    // Pin these reads to a known block so exported facts describe one chain state.
    const code = await client.getCode({address : deployment.registry, blockNumber});
    // Tie this operation to the deployed contract code expected by the game.
    if (!code || keccak256(code) !== deployment.code_hash)
    {
        throw new Error('NFT export contract code differs from the pinned deployment.');
    }

    // Read the named contract function through the recorded ABI and chain context.
    const read = (functionName, args = []) => client.readContract({
        address : deployment.registry,
        abi : deployment.registry_abi,
        functionName,
        args,
        // Pin these reads to a known block so exported facts describe one chain state.
        blockNumber,
    });
    const collection = {
        format : 'ogop-local-license-nft-export-0.1',
        chain_id : '31337',
        registry : deployment.registry,
        name : await read('name'),
        symbol : await read('symbol'),
        // Pin these reads to a known block so exported facts describe one chain state.
        source_block : blockNumber.toString(),
        transfer_policy : 'SALE_ONLY_LOCAL_MVP',
        assurance : 'SELF_OPERATED_LOCAL_DEVELOPMENT_NODE',
        artwork_uri : artwork.uri,
        artwork_sha256 : artwork.manifest.sha256,
        rights_hash : deployment.rights_hash,
        profile_hash : deployment.profile_hash,
        tokens : [],
    };

    // Validate every requested token before writing a new collection manifest.
    const exports = [];
    // Read each requested minted token from the real registry.
    for (const tokenId of tokenIds)
    {
        // Ask the contract for its own tokenURI instead of inventing matching-looking metadata.
        const uri = await read('tokenURI', [ tokenId ]);
        if (!uri.startsWith(dataUriPrefix))
            throw new Error('Unexpected NFT metadata URI encoding.');
        // Decode the inline metadata while keeping its original UTF-8 bytes for export.
        const bytes = Buffer.from(uri.slice(dataUriPrefix.length), 'base64');
        // Check a size boundary before accepting or allocating more data.
        if (bytes.length > 32768)
            throw new Error('NFT metadata exceeds the local export limit.');
        // Parse the received JSON; its contents still need the checks around this call.
        const metadata = JSON.parse(bytes.toString('utf8'));
        // Find the machine-readable license identity inside the ordinary display metadata.
        const ogop = metadata.properties?.ogop;
        if (metadata.image !== artwork.uri ||
            // Keep this operation bound to the recorded registry rather than another NFT contract.
            ogop?.license_ref?.registry_id !== deployment.registry ||
            // Keep the request inside this deployment's pinned profile and rights domain.
            ogop?.license_ref?.profile_hash !== deployment.profile_hash ||
            ogop?.license_ref?.token_id !== tokenId.toString() ||
            ogop?.rights_hash !== deployment.rights_hash ||
            ogop?.artwork_sha256 !== artwork.manifest.sha256)
        {
            throw new Error('On-chain NFT metadata does not match the deployed game license.');
        }

        // Stage these checked bytes until all requested tokens have passed.
        exports.push({tokenId, bytes, uri});
        // Record public ownership at the export block; this list is not a replacement for chain verification.
        collection.tokens.push({
            token_id : tokenId.toString(),
            owner : (await read('ownerOf', [ tokenId ])).toLowerCase(),
            metadata_file : `metadata/${tokenId}.json`,
            // Match the exported metadata bytes to the current manifest before serving them.
            metadata_sha256 : createHash('sha256').update(bytes).digest('hex'),
            issuance : metadata.attributes.find(item => item.trait_type === 'Issuance')?.value,
        });
    }

    // Create the output directory if this is the first run.
    await mkdir(path.join(directory, 'metadata'), {recursive : true});
    for (const {tokenId, bytes, uri} of exports)
    {
        // Write this generated public artifact to its intended output path.
        await writeFile(path.join(directory, 'metadata', `${tokenId}.json`), bytes);
        // Write this generated public artifact to its intended output path.
        await writeFile(path.join(directory, 'metadata', `${tokenId}.uri.txt`), uri + '\n');
    }
    // Write a new manifest under a temporary name before making it current.
    const pendingManifest = path.join(directory, `.collection-${process.pid}.json`);
    // Serialize the structured data for display, export, or the agreed local wire format.
    await writeFile(pendingManifest, JSON.stringify(collection, null, 2) + '\n');
    // Publish the completed file by replacement so readers do not see a half-written manifest.
    await rename(pendingManifest, path.join(directory, 'collection.json'));
    return collection;
}
