// SPDX-License-Identifier: Apache-2.0
// Anvil snapshots may contain several block-zero headers. Keep the one pinned by the game.
import {constants} from 'node:fs';
import {copyFile, readFile, rename, rm, writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {keccak256, toHex, toRlp} from 'viem';

// Ethereum hashes the ordered RLP header, not its JSON spelling or its position in a snapshot.
const fields = ['parentHash', 'sha3Uncles', 'miner', 'stateRoot', 'transactionsRoot',
    'receiptsRoot', 'logsBloom', 'difficulty', 'number', 'gasLimit', 'gasUsed', 'timestamp',
    'extraData', 'mixHash', 'nonce', 'baseFeePerGas', 'withdrawalsRoot', 'blobGasUsed',
    'excessBlobGas', 'parentBeaconBlockRoot', 'requestsHash'];
const quantities = new Set(['difficulty', 'number', 'gasLimit', 'gasUsed', 'timestamp',
    'baseFeePerGas', 'blobGasUsed', 'excessBlobGas']);
function headerHash(header) {
    const values = fields.filter(key => header[key] != null).map(key => {
        if (!quantities.has(key)) return header[key];
        const number = BigInt(header[key]);
        return number === 0n ? '0x' : toHex(number); // RLP integers encode zero as empty bytes.
    });
    return keccak256(toRlp(values));
}

// Call only while the node is stopped. Repair a copy and keep the exact original as a backup.
export async function prepareChainState(filename, deployment) {
    const state = JSON.parse(await readFile(filename, 'utf8'));
    if (!Array.isArray(state.blocks) || !state.accounts)
        throw new Error('不支持的链快照格式，已保留原文件。');
    const code = state.accounts[deployment.registry.toLowerCase()]?.code;
    if (!code || keccak256(code) !== deployment.code_hash)
        throw new Error('快照中的许可合约与游戏不匹配，已保留原文件。请使用配套运行包。');
    const zeros = state.blocks.filter(block => BigInt(block.header.number) === 0n);
    const original = zeros.find(block => headerHash(block.header) === deployment.genesis_hash);
    if (!original) throw new Error('快照中找不到游戏绑定的原始创世块，已保留原文件。');
    const timestamp = BigInt(original.header.timestamp).toString();
    if (zeros.length === 1) return {timestamp, removed: 0, backup: null};
    // Accounts, contract storage, receipts, block head, and every nonzero block stay exactly as read.
    state.blocks = state.blocks.filter(block => BigInt(block.header.number) !== 0n || block === original);
    const backup = `${filename}.before-genesis-repair-${randomUUID()}.json`;
    const temporary = `${filename}.${randomUUID()}.tmp`;
    await copyFile(filename, backup, constants.COPYFILE_EXCL); // Never overwrite an earlier backup.
    try {
        await writeFile(temporary, JSON.stringify(state) + '\n', {flag: 'wx'});
        await rename(temporary, filename); // Publish the complete repair in one filesystem operation.
    } finally { await rm(temporary, {force: true}); }
    return {timestamp, removed: zeros.length - 1, backup};
}
