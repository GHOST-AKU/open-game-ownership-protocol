// SPDX-License-Identifier: Apache-2.0
// THE PRACTICE CHAIN: start Anvil on this machine and preserve its state.
// This is developer equipment, not a mining requirement for ordinary players.

// Future explicit development command. No mainnet connection or asset purchase.
// Use the filesystem helpers for local assets, exports, or preserved state.
import {access, mkdir, readFile} from 'node:fs/promises';
// Make these declarations available to the module below.
import {fileURLToPath} from 'node:url';
// Make these declarations available to the module below.
import {spawn} from 'node:child_process';
// Make these declarations available to the module below.
import net from 'node:net';
import {createPublicClient, http, keccak256} from 'viem';
import {prepareChainState} from './chain-state.mjs';
const directory = fileURLToPath(new URL('../runtime/', import.meta.url));
const has = name => process.argv.includes(name);
const exists = async filename => {
    try { await access(filename); return true; }
    catch (error) { if (error.code === 'ENOENT') return false; throw error; }
};
const deploymentPath = directory + 'deployment.json';
const deployment = await exists(deploymentPath) ? JSON.parse(await readFile(deploymentPath, 'utf8')) : null;
// A shop bundle must never start a writable node without the game's pinned identity.
if (has('--shop') && !deployment) throw new Error('缺少配套 deployment.json，已停止启动以保留现有链状态。');

// The Windows launcher waits for identity, rather than guessing that three seconds is enough.
if (has('--verify')) {
    if (!deployment) throw new Error('缺少配套 deployment.json。');
    const client = createPublicClient({transport: http('http://127.0.0.1:8545', {timeout: 1000, retryCount: 0})});
    let observed;
    for (let attempt = 0; attempt < (has('--wait') ? 30 : 1); attempt++) {
        try {
            const [id, block, code] = await Promise.all([client.getChainId(),
                client.getBlock({blockNumber: 0n}), client.getCode({address: deployment.registry})]);
            observed = {chain_id: id, genesis_hash: block.hash, code_hash: keccak256(code ?? '0x')};
            break;
        } catch (error) {
            if (attempt + 1 === (has('--wait') ? 30 : 1)) throw new Error('本地链尚未就绪，请查看链启动窗口。', {cause: error});
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }
    if (observed.chain_id !== 31337 || observed.genesis_hash !== deployment.genesis_hash ||
        observed.code_hash !== deployment.code_hash) {
        console.error('本地链与游戏不匹配。请关闭之前启动的开发链窗口，再使用此运行包的 start-chain.cmd。');
        console.error(JSON.stringify({expected: {chain_id: 31337, genesis_hash: deployment.genesis_hash,
            code_hash: deployment.code_hash}, observed}, null, 2));
        process.exit(1);
    }
    console.log('本地链身份匹配，商店可以启动。');
    process.exit(0);
}
// Check required shop inputs before looking for or starting any local node.
const shopState = directory + 'shop-chain-state.json';
const snapshot = has('--shop') || await exists(shopState) ? shopState : directory + 'anvil-state.json';
if (has('--shop') && !await exists(snapshot)) throw new Error('缺少配套 shop-chain-state.json，已停止启动以避免创建空链。');
// Create the output directory if this is the first run.
await mkdir(directory, {recursive : true});
const occupied = await new Promise(resolve => {
    // Probe the loopback port before starting a node; leave an existing listener alone.
    const socket = net.connect({host : '127.0.0.1', port : 8545});
    socket.once('connect', () => {
        socket.destroy();
        resolve(true);
    });
    socket.once('error', () => resolve(false));
});
if (occupied)
    throw new Error('8545 端口已有程序运行。请关闭之前启动的开发链窗口，再重试；现有程序和链状态均已保留。');
// Prefer the shop snapshot when it exists; it contains the licenses purchased in the Windows demo.
let timestamp = [];
if (deployment && await exists(snapshot)) {
    const prepared = await prepareChainState(snapshot, deployment);
    timestamp = ['--timestamp', prepared.timestamp]; // Each restart creates the same block zero.
    if (prepared.backup) console.log(`已修复重复创世块。原始快照备份：${prepared.backup}`);
}
// Start the configured Anvil executable with this development profile's fixed options.
const child =
    spawn(process.env.OGOP_ANVIL ?? 'anvil',
          [
              '--host', '127.0.0.1', '--port', '8545', '--chain-id', '31337', '--hardfork',
              'cancun', '--block-time', '1', '--state', snapshot,
              '--state-interval', '10', '--preserve-historical-states', ...timestamp
          ],
          {stdio : 'inherit'});
child.on('error', e => {
    process.stderr.write('Install the free Anvil executable or set OGOP_ANVIL. ' + e.message +
                         '\n');
    process.exitCode = 1;
});
child.on('exit', code => { process.exitCode = code ?? 1; });
// Close owned resources when the process receives this shutdown signal.
process.on('SIGINT', () => {
    // On Windows both console processes receive Ctrl+C; let Anvil finish its own state dump.
    if (process.platform !== 'win32') child.kill('SIGINT');
});
// Close owned resources when the process receives this shutdown signal.
process.on('SIGTERM', () => child.kill('SIGTERM'));
