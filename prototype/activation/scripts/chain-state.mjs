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
    const bytes = await readFile(filename, 'utf8');
    let state;
    try { state = JSON.parse(bytes); }
    catch {
        throw new Error('链快照不完整，已停止启动。请保留原文件，核对 .last-good.json 与交易记录后再恢复，切勿重新部署。');
    }
    if (!Array.isArray(state.blocks) || !state.accounts)
        throw new Error('不支持的链快照格式，已保留原文件。');
    const code = state.accounts[deployment.registry.toLowerCase()]?.code;
    if (!code || keccak256(code) !== deployment.code_hash)
        throw new Error('快照中的许可合约与游戏不匹配，已保留原文件。请使用配套运行包。');
    const zeros = state.blocks.filter(block => BigInt(block.header.number) === 0n);
    const original = zeros.find(block => headerHash(block.header) === deployment.genesis_hash);
    if (!original) throw new Error('快照中找不到游戏绑定的原始创世块，已保留原文件。');
    const timestamp = BigInt(original.header.timestamp).toString();
    const height = BigInt(state.best_block_number ?? state.block?.number);
    const head = height === 0n ? original : state.blocks.find(b => BigInt(b.header.number) === height);
    if (!head || BigInt(state.block.number) !== height)
        throw new Error('快照链头不完整，已保留原文件。');
    const pinned = {timestamp, height, hash: headerHash(head.header)};
    if (BigInt(head.header.timestamp) > wallSeconds())
        throw new Error('快照时间超前，请检查电脑时间。');
    if (zeros.length === 1) return {...pinned, removed: 0, backup: null};
    // Accounts, contract storage, receipts, block head, and every nonzero block stay exactly as read.
    state.blocks = state.blocks.filter(block => BigInt(block.header.number) !== 0n || block === original);
    const backup = `${filename}.before-genesis-repair-${randomUUID()}.json`;
    const temporary = `${filename}.${randomUUID()}.tmp`;
    await copyFile(filename, backup, constants.COPYFILE_EXCL); // Never overwrite an earlier backup.
    try {
        await writeFile(temporary, JSON.stringify(state) + '\n', {flag: 'wx'});
        await rename(temporary, filename); // Publish the complete repair in one filesystem operation.
    } finally { await rm(temporary, {force: true}); }
    return {...pinned, removed: zeros.length - 1, backup};
}

// Anvil can truncate its dump target on interruption. Keep a separate, complete startup copy.
export async function preserveSnapshot(filename) {
    const backup = filename + '.last-good.json';
    const temporary = backup + '.' + randomUUID() + '.tmp';
    try {
        await copyFile(filename, temporary, constants.COPYFILE_EXCL);
        await rename(temporary, backup);
    } finally { await rm(temporary, {force: true}); }
    return backup;
}

export async function checkIdentity(client, deployment) {
    const [id, genesis, code] = await Promise.all([client.getChainId(),
        client.getBlock({blockNumber: 0n}), client.getCode({address: deployment.registry})]);
    const hash = keccak256(code ?? '0x');
    if (id !== 31337 || genesis.hash !== deployment.genesis_hash || hash !== deployment.code_hash)
        throw new Error(`本地链与游戏不匹配。chain ID=${id} genesis=${genesis.hash} code=${hash}`);
}

export const wallSeconds = () => BigInt(Math.floor(Date.now() / 1000));

export function checkTime(block, now = wallSeconds()) {
    const age = now - block.timestamp;
    if (age < 0n || age >= 300n) throw new Error('CHAIN_TIME_OUT_OF_RANGE');
}

// Only the launcher's private IPC connection to the newly spawned Anvil may call this.
export async function resumeMining(client, deployment, pinned) {
    await checkIdentity(client, deployment);
    const head = await client.getBlock();
    if (head.number !== pinned.height || head.hash !== pinned.hash)
        throw new Error('节点未恢复到原快照链头，停止校时。');
    if (head.timestamp > wallSeconds()) throw new Error('快照时间超前，请检查电脑时间。');
    while (head.timestamp === wallSeconds()) await new Promise(resolve => setTimeout(resolve, 100));
    const next = wallSeconds();
    if (next <= head.timestamp) throw new Error('本机时间回退，停止校时。');
    await client.request({method: 'evm_setNextBlockTimestamp', params: [Number(next)]});
    await client.request({method: 'evm_mine', params: []});
    const updated = await client.getBlock();
    if (updated.parentHash !== head.hash || updated.timestamp !== next || updated.stateRoot !== head.stateRoot)
        throw new Error('校时后链头或状态异常，停止出块。');
    await client.request({method: 'evm_setIntervalMining', params: [1]});
}
