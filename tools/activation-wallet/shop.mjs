// SPDX-License-Identifier: Apache-2.0
// THE LITTLE LICENSE COUNTER: practice money, one game, and real local-chain receipts.
// Only --shop enables the issuer. The normal game courier never signs issuer transactions.
import {mkdir, open, readFile, rename, unlink, writeFile} from 'node:fs/promises';
import {randomBytes, createHash} from 'node:crypto';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {createWalletClient, encodeFunctionData, http, keccak256, zeroAddress} from 'viem';
import {privateKeyToAccount} from 'viem/accounts';
import {foundry} from 'viem/chains';
import {address, canonical, domain, jsonWire, primaryTypes} from './protocol.mjs';
import {loadArtwork} from '../../prototype/activation/scripts/nft.mjs';
import {checkTime} from '../../prototype/activation/scripts/chain-state.mjs';

// Anvil publishes this throwaway key. Never put real assets in this account.
const issuer = privateKeyToAccount(
    '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80');
const price = 100n;
const faucetUnits = 1000n;
const faucetGas = 10n ** 16n; // 0.01 local ETH pays gas; DEV pays for the license.

async function lockShop(filename) {
    // One writer per deployment also protects outstanding quotes from a second shop process.
    try {
        const previous = JSON.parse(await readFile(filename, 'utf8'));
        let alive = true;
        try { process.kill(previous.pid, 0); }
        catch (error) { if (error.code === 'ESRCH') alive = false; else throw error; }
        if (alive) throw new Error('SHOP_ALREADY_RUNNING');
        await unlink(filename); // A crashed process may leave a stale lock behind.
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
    }
    const file = await open(filename, 'wx', 0o600);
    try { await file.writeFile(JSON.stringify({pid: process.pid})); }
    finally { await file.close(); }
    return async () => { await unlink(filename).catch(error => {
        if (error.code !== 'ENOENT') process.stderr.write(`Shop lock: ${error.message}\n`);
    }); };
}

function fingerprint(deployment) {
    const {registry_abi, asset_abi, ...pinned} = deployment;
    return createHash('sha256').update(canonical(pinned)).digest('hex');
}

// A wallet may load an existing shop offer, never create or modify one.
export async function savedQuote(deployment, deploymentPath, owner) {
    const hash = fingerprint(deployment);
    const file = path.join(path.dirname(deploymentPath), `shop-${hash}.json`);
    const ledger = await readFile(file, 'utf8').then(JSON.parse).catch(error => {
        if (error.code !== 'ENOENT') throw error;
    });
    const entry = ledger?.quotes?.[address(owner)];
    if (ledger?.deployment_hash !== hash || !entry)
        throw new Error('请先在配套商店连接同一钱包，点击“准备首购报价”。');
    return {quote: entry.quote, signature: entry.signature};
}

export async function createShop({deployment, client, directory, deploymentPath}) {
    // Refuse any profile other than the explicit local node and its public development issuer.
    if (deployment.rpc_url !== 'http://127.0.0.1:8545' ||
        deployment.profile.chain_id !== '31337' ||
        address(deployment.issuer) !== issuer.address.toLowerCase())
        throw new Error('SHOP_REQUIRES_DEFAULT_LOCAL_ANVIL_ISSUER');
    const artwork = await loadArtwork();
    if (artwork.uri !== deployment.nft.artwork_uri ||
        artwork.manifest.sha256 !== deployment.nft.artwork_sha256)
        throw new Error('SHOP_ARTWORK_DEPLOYMENT_MISMATCH');

    // Hash the exact deployment body embedded by the game; ABIs only help encode transport calls.
    const {registry_abi, asset_abi} = deployment;
    const deploymentHash = fingerprint(deployment);
    const runtime = path.dirname(deploymentPath);
    await mkdir(runtime, {recursive: true});
    const filename = path.join(runtime, `shop-${deploymentHash}.json`);
    const release = await lockShop(filename + '.lock');
    let ledger;
    try {
        ledger = JSON.parse(await readFile(filename, 'utf8'));
        if (ledger.format !== 'ogop-local-shop-0.1' || ledger.deployment_hash !== deploymentHash)
            throw new Error('SHOP_LEDGER_DEPLOYMENT_MISMATCH');
    } catch (error) {
        if (error.code !== 'ENOENT') { await release(); throw error; }
        // Keep fixture Token 1 and the original player-A Token 2 demo separate from new buyers.
        ledger = {format: 'ogop-local-shop-0.1', deployment_hash: deploymentHash,
            next_token_id: '3', quotes: {}, faucets: {}};
    }
    const wallet = createWalletClient({account: issuer, chain: foundry,
        transport: http(deployment.rpc_url, {timeout: 10000, retryCount: 0})});
    const read = (functionName, args = []) => client.readContract({address: deployment.registry,
        abi: registry_abi, functionName, args});
    const assetRead = (functionName, args = []) => client.readContract({address: deployment.asset,
        abi: asset_abi, functionName, args});

    // Queue mutations so two customers cannot consume the same ID or issuer nonce together.
    let tail = Promise.resolve();
    let storageFailed = false;
    const serial = action => {
        const result = tail.then(action);
        tail = result.catch(() => {}); // A failed request must not poison the next turn.
        return result;
    };
    async function save() {
        const temporary = `${filename}.${randomBytes(8).toString('hex')}.tmp`;
        try {
            await writeFile(temporary, jsonWire(ledger) + '\n', {flag: 'wx', mode: 0o600});
            await rename(temporary, filename); // Publish a complete ledger, never half a JSON document.
        } catch (error) {
            storageFailed = true; // Stop accepting new writes until a restart reads the durable ledger again.
            throw error;
        }
    }
    async function ensureDeployment() {
        if (storageFailed) throw new Error('SHOP_STORAGE_FAILED_RESTART');
        checkTime(await client.getBlock());
        // Chain ID alone is insufficient: pin genesis, deployed code, contract fields, and current config.
        if (await client.getChainId() !== 31337 ||
            (await client.getBlock({blockNumber: 0n})).hash !== deployment.genesis_hash ||
            keccak256(await client.getCode({address: deployment.registry}) ?? '0x') !== deployment.code_hash)
            throw new Error('CHAIN_OR_DEPLOYMENT_CHANGED');
        const current = JSON.parse(await readFile(deploymentPath, 'utf8'));
        if (current.registry !== deployment.registry || current.profile_hash !== deployment.profile_hash ||
            current.code_hash !== deployment.code_hash || current.asset !== deployment.asset)
            throw new Error('DEPLOYMENT_CHANGED_RESTART_SHOP');
        if ((await read('issuer')).toLowerCase() !== address(deployment.issuer) ||
            (await read('asset')).toLowerCase() !== address(deployment.asset) ||
            (await read('profileHash')).toLowerCase() !== '0x' + deployment.profile_hash ||
            (await read('rightsHash')).toLowerCase() !== '0x' + deployment.rights_hash ||
            await assetRead('decimals') !== 0)
            throw new Error('SHOP_CONTRACT_IDENTITY_MISMATCH');
    }
    function customer(value) {
        const owner = address(value);
        if (owner === zeroAddress || owner === address(deployment.issuer))
            throw new Error('USE_A_PLAYER_WALLET');
        return owner;
    }
    async function catalog(ownerValue) {
        await ensureDeployment();
        const result = {product: {name: 'OGOP Blocks', edition: 'Block Garden', price: String(price),
                symbol: 'DEV', artwork: '/shop-cover.png'}, registry: deployment.registry,
            asset: deployment.asset, chain_id: '31337', genesis_hash: deployment.genesis_hash,
            deployment_hash: deploymentHash, minting_open: await read('mintingOpen'),
            faucet_units: String(faucetUnits), faucet_eth: '0.01', wallet: null};
        if (ownerValue) {
            const owner = address(ownerValue);
            if (owner === zeroAddress) throw new Error('USE_A_PLAYER_WALLET');
            const ids = await read('licensesOf', [owner]);
            // Read actual on-chain records; receiving DEV or signing a quote is not a purchase.
            const licenses = await Promise.all(ids.map(id => read('licenseSnapshot', [id]).then(JSON.parse)));
            result.wallet = {address: owner, balance: String(await assetRead('balanceOf', [owner])),
                gas_balance: String(await client.getBalance({address: owner})),
                allowance: String(await assetRead('allowance', [owner, deployment.registry])), licenses,
                faucet_complete: Boolean(ledger.faucets[owner]?.complete)};
        }
        return result;
    }
    async function maybeReceipt(hash) {
        try { return await client.getTransactionReceipt({hash}); }
        catch (error) {
            if (error.name === 'TransactionReceiptNotFoundError') return null;
            throw error; // A dead node does not mean a transfer never happened.
        }
    }
    async function fundOnce(owner, kind, transaction) {
        const record = ledger.faucets[owner];
        if (!record[kind]) {
            // Save a signed transaction BEFORE broadcast; retries reuse these exact bytes and nonce.
            const request = await wallet.prepareTransactionRequest(transaction);
            const raw = await wallet.signTransaction(request);
            record[kind] = {hash: keccak256(raw), raw};
            await save();
        }
        const entry = record[kind];
        let receipt = await maybeReceipt(entry.hash);
        if (!receipt) {
            try { await client.sendRawTransaction({serializedTransaction: entry.raw}); }
            catch (error) {
                // An identical retry may already be pending; only that known transaction is acceptable.
                try { await client.getTransaction({hash: entry.hash}); }
                catch { throw error; }
            }
            receipt = await client.waitForTransactionReceipt({hash: entry.hash, timeout: 45000});
        }
        if (receipt.status !== 'success') throw new Error(`FAUCET_TRANSFER_REVERTED: ${entry.hash}`);
        entry.confirmed = true;
        await save();
        return entry.hash;
    }
    const faucet = value => serial(async () => {
        const owner = customer(value);
        await ensureDeployment();
        if (ledger.faucets[owner]?.complete)
            return {already_claimed: true, ...await catalog(owner)};
        const code = await client.getCode({address: owner});
        if (code && code !== '0x') throw new Error('LOCAL_MVP_REQUIRES_EOA_WALLET');
        ledger.faucets[owner] ??= {};
        await save();
        const gasHash = await fundOnce(owner, 'gas', {to: owner, value: faucetGas});
        const tokenHash = await fundOnce(owner, 'tokens', {to: deployment.asset,
            data: encodeFunctionData({abi: asset_abi, functionName: 'transfer', args: [owner, faucetUnits]})});
        ledger.faucets[owner].complete = true;
        await save();
        return {gas_tx: gasHash, token_tx: tokenHash, ...await catalog(owner)};
    });
    async function unissued(tokenId) {
        // Catch only the explicit absent-token revert. Infrastructure failures remain visible errors.
        try { await read('ownerOf', [tokenId]); return false; }
        catch (error) {
            const reason = error.walk?.(item => item.name === 'ContractFunctionRevertedError');
            if (reason?.reason === 'NO_LICENSE') return true;
            throw error;
        }
    }
    const quote = value => serial(async () => {
        const owner = customer(value);
        await ensureDeployment();
        if (!await read('mintingOpen')) throw new Error('SALES_CLOSED');
        const code = await client.getCode({address: owner});
        if (code && code !== '0x') throw new Error('LOCAL_MVP_REQUIRES_EOA_WALLET');
        const now = (await client.getBlock()).timestamp;
        const existing = ledger.quotes[owner];
        if (existing && BigInt(existing.quote.deadline) > now + 60n &&
            !await read('consumedPrimaryNonce', [BigInt(existing.quote.nonce)]) &&
            await unissued(BigInt(existing.quote.tokenId))) return existing;
        // Allocate small sequential IDs: the registry intentionally caps this demo at Token 1000.
        let tokenId;
        if (existing && await unissued(BigInt(existing.quote.tokenId)))
            tokenId = BigInt(existing.quote.tokenId);
        else if (owner === deployment.player_a && await unissued(2n)) tokenId = 2n;
        else {
            const highest = await read('highestTokenId');
            tokenId = BigInt(ledger.next_token_id);
            if (tokenId <= highest) tokenId = highest + 1n;
            if (tokenId > 1000n) throw new Error('LOCAL_DEMO_LICENSE_LIMIT_REACHED');
            ledger.next_token_id = String(tokenId + 1n);
        }
        const body = {payer: owner, recipient: owner, tokenId, price,
            rightsHash: '0x' + deployment.rights_hash, profileHash: '0x' + deployment.profile_hash,
            nonce: BigInt('0x' + randomBytes(32).toString('hex')), deadline: now + 3600n};
        const signature = await issuer.signTypedData({domain: domain(deployment),
            primaryType: 'PrimaryQuote', types: primaryTypes, message: body});
        const result = JSON.parse(jsonWire({quote: body, signature}));
        ledger.quotes[owner] = result;
        await save(); // Preserve reservations across a shop restart.
        return result;
    });
    async function launch() {
        // Never accept a browser-supplied command. Only our fixed bundled game may be launched.
        const name = process.platform === 'win32' ? 'ogop-blocks.exe' : 'ogop-blocks';
        const executable = path.resolve(directory, '../../games/tetris', name);
        const child = spawn(executable, [], {cwd: path.resolve(directory, '../..'), detached: true,
            stdio: 'ignore', env: {...process.env, OGOP_NODE: process.execPath}});
        await new Promise((resolve, reject) => {
            child.once('spawn', resolve);
            child.once('error', error => reject(error.code === 'ENOENT' ? new Error('GAME_NOT_BUNDLED') : error));
        });
        child.unref();
        return {launched: true}; // Opening the window does not bypass native activation.
    }
    async function openBrowser(url) {
        // A fixed executable plus an argument array avoids shell interpretation of the local URL.
        const binary = process.platform === 'win32' ? 'explorer.exe' :
            process.platform === 'darwin' ? 'open' : 'xdg-open';
        const child = spawn(binary, [url], {stdio: 'ignore', detached: true});
        await new Promise((resolve, reject) => { child.once('spawn', resolve); child.once('error', reject); });
        child.unref();
    }
    return {catalog, faucet, quote, launch, artwork, release, open: openBrowser, idle: () => tail};
}
