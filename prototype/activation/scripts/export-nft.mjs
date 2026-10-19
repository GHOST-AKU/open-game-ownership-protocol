// SPDX-License-Identifier: Apache-2.0
// THE NFT EXPORT BUTTON: read existing tokens from the matching local chain.
// We never invent a token, a purchase, or an owner just to make a pretty JSON file.

// Use the filesystem helpers for local assets, exports, or preserved state.
import {readFile} from 'node:fs/promises';
// Make these declarations available to the module below.
import {fileURLToPath} from 'node:url';
// Use viem to read the local EVM chain or encode wallet requests.
import {createPublicClient, http} from 'viem';
// Use viem to read the local EVM chain or encode wallet requests.
import {foundry} from 'viem/chains';
// Make these declarations available to the module below.
import {exportLicenseNft} from './nft.mjs';

const deployment =
    // Parse the received JSON; its contents still need the checks around this call.
    JSON.parse(await readFile(new URL('../runtime/deployment.json', import.meta.url), 'utf8'));
if (deployment.format !== 'ogop-local-mvp-0.1' || deployment.rpc_url !== 'http://127.0.0.1:8545')
{
    throw new Error('Only the local MVP deployment may be exported.');
}
// Read public state from the explicitly configured local development chain.
const client = createPublicClient({chain : foundry, transport : http(deployment.rpc_url)});
const ids = process.argv.slice(2);
if (ids.some(id => !/^[1-9][0-9]{0,3}$/.test(id) || BigInt(id) > 1000n))
{
    throw new Error('Pass existing local token IDs from 1 to 1000.');
}
const collection = await exportLicenseNft({
    client,
    deployment,
    directory : fileURLToPath(new URL('../runtime/nft/', import.meta.url)),
    tokenIds : [...new Set([ 1n, ...ids.map(BigInt) ]) ],
});
// Serialize the structured data for display, export, or the agreed local wire format.
process.stdout.write(JSON.stringify(collection, null, 2) + '\n');
