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
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as sleep} from 'node:timers/promises';
import {createPublicClient, http} from 'viem';
import {ipc} from 'viem/node';
import {prepareChainState, preserveSnapshot, checkIdentity, checkTime, resumeMining, wallSeconds} from './chain-state.mjs';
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

// Diagnostics never change chain state. Require advancing blocks even when the saved head is recent.
if (has('--verify')) {
    if (!deployment) throw new Error('缺少配套 deployment.json。');
    const client = createPublicClient({cacheTime: 0,
        transport: http('http://127.0.0.1:8545', {timeout: 1500, retryCount: 0})});
    const deadline = Date.now() + (has('--wait') ? 60000 : 5000);
    let previous, failure;
    do {
        try {
            await checkIdentity(client, deployment);
            const head = await client.getBlock();
            const now = wallSeconds();
            if (previous?.hash !== head.hash)
                console.log(`链头 #${head.number} 区块时间 ${head.timestamp} 本机时间 ${now} 偏差 ${now - head.timestamp} 秒`);
            checkTime(head, now);
            if (previous && head.number > previous.number && head.timestamp > previous.timestamp &&
                (await client.getBlock({blockNumber: previous.number})).hash === previous.hash) {
                console.log('本地链身份匹配，正在连续出块，商店可以启动。');
                process.exit(0);
            }
            previous = head;
            failure = new Error('未观察到连续出块。');
        } catch (err) {
            previous = null;
            failure = err;
            if (!has('--wait')) break;
        }
        await sleep(400);
    } while (Date.now() < deadline);
    throw new Error('本地链尚未就绪，请检查链启动窗口与系统时间。', {cause: failure});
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
const args = ['--host', '127.0.0.1', '--port', '8545', '--chain-id', '31337',
    '--hardfork', 'cancun', '--state-interval', '10', '--preserve-historical-states'];
const pipeName = 'ogop-' + randomUUID() + '.ipc';
const pipe = process.platform === 'win32' ? '\\\\.\\pipe\\' + pipeName : join(tmpdir(), pipeName);
let pinned;
if (deployment) {
    if (!await exists(snapshot)) throw new Error('已有部署缺少链快照，已停止以避免创建空链。');
    pinned = await prepareChainState(snapshot, deployment);
    if (pinned.backup) console.log(`已修复重复创世块。原始快照备份：${pinned.backup}`);
    const startupCopy = await preserveSnapshot(snapshot);
    args.push('--load-state', startupCopy, '--dump-state', snapshot,
        '--timestamp', pinned.timestamp, '--no-mining', '--ipc', pipe);
} else {
    args.push('--state', snapshot, '--block-time', '1');
}
const child = spawn(process.env.OGOP_ANVIL ?? 'anvil', args, {stdio: 'inherit', windowsHide: true});
child.on('error', e => {
    process.stderr.write('Install the free Anvil executable or set OGOP_ANVIL. ' + e.message +
                         '\n');
    process.exitCode = 1;
});
child.on('exit', code => { process.exitCode ||= code ?? 1; });
// Close owned resources when the process receives this shutdown signal.
process.on('SIGINT', () => {
    // On Windows both console processes receive Ctrl+C; let Anvil finish its own state dump.
    if (process.platform !== 'win32') child.kill('SIGINT');
});
// Close owned resources when the process receives this shutdown signal.
process.on('SIGTERM', () => child.kill('SIGTERM'));

if (pinned) {
    const client = createPublicClient({cacheTime: 0, transport: ipc(pipe, {timeout: 5000, retryCount: 0})});
    let connection;
    try {
        const deadline = Date.now() + 45000;
        // Probe before opening viem's persistent socket to avoid background reconnects.
        while (true) {
            if (!child.pid || child.exitCode !== null || child.signalCode || Date.now() >= deadline)
                throw new Error('无法连接本次启动的 Anvil 本地管道。');
            const ready = await new Promise(resolve => {
                const socket = net.connect(pipe);
                socket.once('connect', () => { socket.destroy(); resolve(true); });
                socket.once('error', () => resolve(false));
            });
            if (ready) break;
            await sleep(250);
        }
        connection = await client.transport.getRpcClient();
        await resumeMining(client, deployment, pinned);
        console.log('已核对快照并恢复每秒出块。');
    } catch (error) {
        process.exitCode = 1;
        console.error('恢复开发链失败，已停止本次节点。', error);
        child.kill();
    } finally {
        connection?.close();
    }
}
