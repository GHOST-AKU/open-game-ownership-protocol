// SPDX-License-Identifier: Apache-2.0
// THE PUBLIC RECEIPT FOLDER: export observable state for this local deployment.
// An exported record is evidence to inspect, not a claim that the whole MVP passed.

// Read-only public-state export utility, not a test or acceptance report.
// Use the filesystem helpers for local assets, exports, or preserved state.
import {readFile, writeFile} from 'node:fs/promises';
// Make these declarations available to the module below.
import {fileURLToPath} from 'node:url';
// Make these declarations available to the module below.
import {spawnSync} from 'node:child_process';
import {existsSync} from 'node:fs';
import {checkIdentity} from './chain-state.mjs';
// Use viem to read the local EVM chain or encode wallet requests.
import {createPublicClient, http, parseEventLogs, zeroAddress} from 'viem';
// Use viem to read the local EVM chain or encode wallet requests.
import {foundry} from 'viem/chains';
// Bring in the license-activation types used at this boundary.
import {address, jsonWire} from '../../../tools/activation-wallet/protocol.mjs';
const runtime = fileURLToPath(new URL('../runtime/', import.meta.url));
// Parse the received JSON; its contents still need the checks around this call.
const d = JSON.parse(await readFile(runtime + 'deployment.json', 'utf8'));
// Read public state from the explicitly configured local development chain.
const client = createPublicClient({chain : foundry, transport : http('http://127.0.0.1:8545')});
await checkIdentity(client, d);
const [token = '1', ...args] = process.argv.slice(2);
const hashes = args.filter(arg => !arg.startsWith('--account='));
const participants = args.filter(arg => arg.startsWith('--account=')).map(arg => address(arg.slice(10)));
const repo = fileURLToPath(new URL('../../../', import.meta.url));
function git(...argv) {
    if (!existsSync(repo + '.git')) return null;
    const result = spawnSync('git', argv, {cwd: repo, encoding: 'utf8', windowsHide: true});
    return result.status === 0 ? result.stdout.trimEnd() : null;
}
// Read the block data needed for the evidence timestamp or transaction context.
const block = await client.getBlock();
// Read the named contract function through the recorded ABI and chain context.
const read = (functionName, args) => client.readContract(
    // Pin these reads to a known block so exported facts describe one chain state.
    {address : d.registry, abi : d.registry_abi, functionName, args, blockNumber : block.number});
// Read the named contract function through the recorded ABI and chain context.
const balance = owner => client.readContract({
    address : d.asset,
    abi : d.asset_abi,
    functionName : 'balanceOf',
    args : [ owner ],
    // Pin these reads to a known block so exported facts describe one chain state.
    blockNumber : block.number
});
// Parse the received JSON; its contents still need the checks around this call.
const license = JSON.parse(await read('licenseSnapshot', [ BigInt(token) ]));
const accounts = new Set([d.issuer, d.player_a, d.player_b, d.developer, d.registry, license.owner,
    ...participants].map(address));
const receipts = await Promise.all(hashes.map(hash => client.getTransactionReceipt({hash})));
for (const receipt of receipts) {
    if (receipt.blockNumber > block.number ||
        (await client.getBlock({blockNumber: receipt.blockNumber})).hash !== receipt.blockHash)
        throw new Error('RECEIPT_OUTSIDE_EXPORTED_HISTORY');
    accounts.add(address(receipt.from));
    for (const [contract, abi] of [[d.registry, d.registry_abi], [d.asset, d.asset_abi]]) {
        const logs = receipt.logs.filter(log => address(log.address) === address(contract));
        for (const event of parseEventLogs({abi, logs})) {
            for (const key of ['seller', 'buyer', 'from', 'to', 'recipient', 'beneficiary']) {
                const participant = event.args[key];
                if (participant && participant !== zeroAddress) accounts.add(address(participant));
            }
        }
    }
}
const balances = Object.fromEntries(await Promise.all([...accounts].map(async a => [a, await balance(a)])));
const record = {
    kind : 'public-state-export-not-acceptance',
    created_at : new Date().toISOString(),
    head : git('rev-parse', 'HEAD'),
    working_tree : git('status', '--short'),
    deployment : {
        registry : d.registry,
        asset : d.asset,
        code_hash : d.code_hash,
        profile_hash : d.profile_hash,
        rights_hash : d.rights_hash,
        // Check genesis identity too; a matching chain number alone is not enough.
        genesis_hash : d.genesis_hash
    },
    block : {hash : block.hash, number : block.number, timestamp : block.timestamp},
    license,
    balances,
    claimable : await read('claimable', [ d.developer ]),
    totalAllocated : await read('totalAllocated', []),
    totalClaimed : await read('totalClaimed', []),
    receipts
};
if ((await client.getBlock({blockNumber: block.number})).hash !== block.hash)
    throw new Error('CHAIN_CHANGED_DURING_EXPORT');
const destination = runtime + 'evidence-' + Date.now() + '.json';
// Write this generated public artifact to its intended output path.
await writeFile(destination, jsonWire(record) + '\n');
process.stdout.write(destination + '\n');
