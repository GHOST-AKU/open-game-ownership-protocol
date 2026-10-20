// SPDX-License-Identifier: Apache-2.0
// A tiny checkout, not a game runtime. The native game still checks the purchased license itself.
const $ = id => document.getElementById(id);
const session = location.hash.slice(1) || sessionStorage.getItem('ogop.shop.session') || '';
sessionStorage.setItem('ogop.shop.session', session); // Let a reload keep this temporary local session.
history.replaceState(null, '', location.pathname); // Keep the session token out of the visible address.
const providers = new Map();
let provider, account, deployment, catalog, busy = false, connecting = false, generation = 0;
let pending = null;

const messages = {
    SESSION_EXPIRED: '商店会话已结束，请在终端重新启动 npm run mvp:shop，并打开新的地址。',
    SESSION_TOKEN_REQUIRED: '商店地址已失效，请使用终端打印的完整新地址。',
    CHAIN_OR_DEPLOYMENT_CHANGED: '本地链与这份游戏配置不一致，请启动运行包配套的开发链。',
    DEPLOYMENT_CHANGED_RESTART_SHOP: '合约部署已改变，请使用与游戏配套的部署并重新启动商店。',
    SHOP_CONTRACT_IDENTITY_MISMATCH: '许可、代币或权利配置不匹配，商店已停止本次操作。',
    USE_A_PLAYER_WALLET: '请连接玩家测试钱包，不能使用零地址或发行方钱包购买。',
    LOCAL_MVP_REQUIRES_EOA_WALLET: '本地 MVP 暂时只支持普通钱包账户，请勿使用合约钱包。',
    SALES_CLOSED: '发行方已停止新销售；已有许可仍可在游戏中验证。',
    LOCAL_DEMO_LICENSE_LIMIT_REACHED: '本次本地部署的演示许可已用完。',
    GAME_NOT_BUNDLED: '未找到配套游戏。请在完整运行包中打开商店，也可手动运行 start-game.cmd。',
    SHOP_STORAGE_FAILED_RESTART: '本地记录保存失败。请确认目录可写，重新启动商店后再继续。',
    CONTEXT_CHANGED: '钱包账户或网络已改变，请重新连接；已提交交易不会因此撤回。',
};

function note(message, receipt) {
    $('status').textContent = message;
    if (receipt) {
        const item = document.createElement('li');
        item.textContent = `${message} ${receipt}`;
        $('activity').prepend(item);
    }
}
function explain(error) {
    if (error.code === 4001) return '已取消钱包确认，没有继续提交后续交易。';
    if (error.code === -32002) return '钱包里已有待处理请求，请先打开钱包完成或取消。';
    const text = error.message ?? String(error);
    if (error.code === 'ENOENT') return '未找到运行包中的游戏，请手动运行 start-game.cmd 或用 Godot 启动源码。';
    if (messages[text]) return messages[text];
    if (/fetch|connect|ECONNREFUSED|HTTP request failed/i.test(text))
        return '暂时无法连接本地链或商店。请确认配套开发链和商店终端仍在运行，再刷新。';
    return text.slice(0, 320);
}
async function api(route, body) {
    const response = await fetch('/v1/' + route, {
        method: body === undefined ? 'GET' : 'POST',
        headers: {'x-ogop-session': session, ...(body === undefined ? {} : {'content-type': 'application/json'})},
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) {
        const error = new Error(result.error ?? '本地商店请求失败');
        throw error;
    }
    return result;
}

// Capture the selected wallet context before opening prompts or waiting on network requests.
const scope = () => ({provider, account, generation});
async function context(expected = scope()) {
    if (!expected.provider || !expected.account) throw new Error('请先连接钱包。');
    const rpc = args => expected.provider.request(args);
    if (await rpc({method: 'eth_chainId'}) !== '0x7a69') throw new Error('请把钱包切换到本地 Anvil，chain ID 31337。');
    const genesis = await rpc({method: 'eth_getBlockByNumber', params: ['0x0', false]});
    if (genesis?.hash?.toLowerCase() !== deployment.genesis_hash)
        throw new Error('钱包连接了不同的本地链，请使用本次运行包的 RPC 网络。');
    const accounts = await rpc({method: 'eth_accounts'});
    if (expected.generation !== generation || expected.provider !== provider ||
        expected.account !== account || accounts[0]?.toLowerCase() !== expected.account)
        throw new Error('CONTEXT_CHANGED');
    return expected;
}
function pendingKey(owner = account) {
    return `ogop.shop.purchase:${deployment.genesis_hash}:${deployment.registry}:${owner}`;
}
function rememberPending(value) {
    pending = value;
    if (value) sessionStorage.setItem(pendingKey(value.owner), JSON.stringify(value));
    else sessionStorage.removeItem(pendingKey());
}
function loadPending() {
    try { pending = JSON.parse(sessionStorage.getItem(pendingKey()) ?? 'null'); }
    catch { pending = null; }
}

function render() {
    const state = catalog?.wallet;
    const licenses = state?.licenses ?? [];
    const ownsPurchase = licenses.some(license => !license.fixture);
    $('connect').disabled = busy || providers.size === 0 || !deployment;
    $('wallet').disabled = busy;
    $('refresh').disabled = busy || !account;
    $('watch-asset').disabled = busy || !account || !catalog?.asset || !deployment;
    $('faucet').disabled = busy || !account || !state || Boolean(state?.faucet_complete);
    $('faucet').textContent = state?.faucet_complete ? '本次测试币已领取' : '领取 1,000 DEV + 0.01 测试 ETH';
    // Each confirmed checkout buys one more license; existing NFTs do not close the counter.
    $('buy').disabled = busy || !account || !state || !catalog?.minting_open || Boolean(pending);
    $('buy').textContent = pending ? '购买结果待确认，请刷新' :
        !catalog ? '连接钱包后购买 · 100 DEV' : !catalog.minting_open ? '新销售已停止' :
        BigInt(state?.allowance ?? '0') >= 100n ?
            (ownsPurchase ? '再购买一份 · 100 DEV' : '购买游戏许可 · 100 DEV') :
            (ownsPurchase ? '授权并再购买 · 100 DEV' : '授权并购买 · 100 DEV');
    $('play').disabled = busy || licenses.length === 0;
    $('account').textContent = account ?? '支持 MetaMask、Rabby 等浏览器钱包的普通账户。';
    $('balance').textContent = state ? `${state.balance} DEV` : '— DEV';
    $('gas').textContent = state ? `${(Number(BigInt(state.gas_balance)) / 1e18).toFixed(6)} ETH` : '— ETH';
    $('collection-heading').textContent = `3. 我的游戏许可 · ${licenses.length} 份`;
    $('empty').hidden = licenses.length > 0;
    $('empty').textContent = account ? '这个钱包还没有游戏许可。领取测试币后即可购买。' : '连接钱包后，在这里查看你的 License NFT。';
    $('licenses').replaceChildren();
    for (const license of licenses) {
        const row = document.createElement('li');
        const label = document.createElement('span');
        label.textContent = `OGOP Blocks · License #${license.token_id}`;
        const origin = document.createElement('small');
        origin.textContent = license.fixture ? '预置测试许可 · 可用于激活，未发生首购' : '付费发行许可 · 可在游戏中验证';
        label.append(origin);
        const copy = document.createElement('button');
        copy.className = 'secondary'; copy.textContent = '复制许可信息'; copy.type = 'button';
        copy.addEventListener('click', async () => {
            const text = JSON.stringify({license_ref: {profile_hash: deployment.profile_hash,
                registry_id: deployment.registry, token_id: license.token_id}, rights_hash: deployment.rights_hash}, null, 2);
            try { await navigator.clipboard.writeText(text); note('许可信息已复制。游戏仍会读取并验证链上记录。'); }
            catch { note(`License 合约：${deployment.registry}，Token ID：${license.token_id}`); }
        });
        row.append(label, copy); $('licenses').append(row);
    }
}
function invalidate() {
    generation++;
    if (connecting) return; // Account permission/network setup normally emits initial events.
    account = null; pending = null;
    if (catalog) catalog.wallet = null;
    render(); note(messages.CONTEXT_CHANGED);
}
function announce(id, name, wallet) {
    if (providers.has(id)) return;
    if (providers.size === 0) $('wallet').replaceChildren();
    providers.set(id, wallet);
    const option = document.createElement('option'); option.value = id; option.textContent = name;
    $('wallet').append(option); render();
}
window.addEventListener('eip6963:announceProvider', event => {
    if (event.detail?.info?.uuid && event.detail.provider)
        announce(event.detail.info.uuid, event.detail.info.name, event.detail.provider);
});
window.dispatchEvent(new Event('eip6963:requestProvider'));
setTimeout(() => {
    if (!providers.size && window.ethereum) announce('legacy', '浏览器钱包', window.ethereum);
    if (!providers.size) { $('wallet').options[0].textContent = '未发现钱包扩展'; note('请安装或启用 MetaMask、Rabby 等钱包，然后刷新本页。'); }
}, 600);

async function sync() {
    const current = await context();
    const next = await api('shop?owner=' + encodeURIComponent(current.account));
    await context(current);
    catalog = next;
    if (pending) {
        const receipt = await current.provider.request({method: 'eth_getTransactionReceipt', params: [pending.hash]});
        await context(current);
        if (receipt?.status === '0x0') { rememberPending(null); note('上一笔购买已回滚，可核对余额后重新购买。'); }
        else if (receipt?.status === '0x1' && next.wallet.licenses.some(item => item.token_id === pending.token_id)) {
            const hash = pending.hash; rememberPending(null);
            note(`购买已确认，当前钱包共持有 ${next.wallet.licenses.length} 份游戏许可。可以继续购买或打开游戏验证。`, hash);
        }
    }
    render();
}

// Every wallet transaction is explicit. A hash means submitted; a successful receipt means executed.
async function send(transaction, submitted) {
    const current = await context();
    if (transaction.from.toLowerCase() !== current.account || transaction.value)
        throw new Error('交易钱包或金额与本次购买不匹配。');
    const hash = await current.provider.request({method: 'eth_sendTransaction', params: [transaction]});
    submitted?.(hash); // Record a purchase hash before any later account/network-change error.
    note('交易已提交，正在等待本地链回执。', hash);
    for (let attempt = 0; attempt < 90; attempt++) {
        await context(current);
        const receipt = await current.provider.request({method: 'eth_getTransactionReceipt', params: [hash]});
        if (receipt) {
            if (receipt.status !== '0x1') throw new Error(`交易已回滚，请核对原交易：${hash}`);
            await context(current);
            return hash;
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    throw new Error(`回执暂未确认，请刷新核对原交易，避免重复付款：${hash}`);
}
function action(id, run) {
    $(id).addEventListener('click', async () => {
        if (busy) return;
        busy = true; render();
        try { await run(); }
        catch (error) { note(explain(error)); }
        finally { busy = false; render(); }
    });
}
action('connect', async () => {
    connecting = true;
    try {
        const selected = providers.get($('wallet').value);
        if (!selected) throw new Error('未发现选中的钱包。');
        provider?.removeListener?.('accountsChanged', invalidate);
        provider?.removeListener?.('chainChanged', invalidate);
        provider = selected;
        provider.on?.('accountsChanged', invalidate); provider.on?.('chainChanged', invalidate);
        await provider.request({method: 'eth_requestAccounts'});
        if (await provider.request({method: 'eth_chainId'}) !== '0x7a69') {
            try { await provider.request({method: 'wallet_switchEthereumChain', params: [{chainId: '0x7a69'}]}); }
            catch (error) {
                if (error.code !== 4902) throw error;
                await provider.request({method: 'wallet_addEthereumChain', params: [{chainId: '0x7a69',
                    chainName: 'OGOP local Anvil', rpcUrls: [deployment.rpc_url],
                    nativeCurrency: {name: 'Development Ether', symbol: 'ETH', decimals: 18}}]});
                await provider.request({method: 'wallet_switchEthereumChain', params: [{chainId: '0x7a69'}]});
            }
        }
        account = (await provider.request({method: 'eth_accounts'}))[0]?.toLowerCase();
        if (!account) throw new Error('钱包尚未授权账户。');
        generation++; await context(); loadPending(); await sync();
        if (!pending) note('钱包已连接。新钱包可以先领取测试币，再购买许可。');
    } catch (error) {
        account = null; pending = null; if (catalog) catalog.wallet = null;
        throw error;
    } finally { connecting = false; }
});
action('refresh', sync);
action('watch-asset', async () => {
    // Borrow the same account, chain, and genesis checks used before checkout.
    const current = await context();
    if (catalog?.asset !== deployment.asset) throw new Error('SHOP_CONTRACT_IDENTITY_MISMATCH');
    // Read the deployed address; a new local deployment must never suggest an old token.
    const manual = `请在本地 Anvil 网络手动导入：合约 ${deployment.asset}，符号 DEV，小数位 0。`;
    let accepted;
    try {
        // This edits the wallet's display list. No transaction or spending approval takes place.
        accepted = await current.provider.request({method: 'wallet_watchAsset', params: {
            type: 'ERC20', options: {address: deployment.asset, symbol: 'DEV', decimals: 0},
        }});
    } catch (error) {
        // A missing wallet feature should leave a friendly route to the very same DEV balance.
        await context(current);
        if (error.code === 4001) { note(`已取消添加 DEV。${manual}`); return; }
        if (error.code === 4200 || error.code === -32601) {
            note(`这个钱包不支持自动添加代币。${manual}`); return;
        }
        note(`钱包未完成添加 DEV：${explain(error)} ${manual}`); return;
    }
    // An account or network switch invalidates the result just like it does during checkout.
    await context(current);
    note(accepted === true ? '钱包已接受添加 DEV 的请求，请打开钱包查看代币列表。' :
        `钱包未确认添加 DEV。${manual}`);
});
action('faucet', async () => {
    const current = await context();
    note('正在发放测试币和本地手续费，请等待回执确认。');
    const result = await api('shop/faucet', {owner: current.account});
    await context(current); catalog = result;
    if (result.gas_tx) note('测试 ETH 已到账。', result.gas_tx);
    note(result.already_claimed ? '这个钱包已经领取过本次测试币。' : '1,000 DEV 已到账，可以购买游戏许可。', result.token_tx);
});
action('buy', async () => {
    const current = await context();
    await sync();
    if (pending) throw new Error('上一笔购买尚待确认，请先刷新核对。');
    if (BigInt(catalog.wallet.balance) < 100n) throw new Error('DEV 不足，请先领取测试币。');
    if (BigInt(catalog.wallet.gas_balance) === 0n) throw new Error('缺少本地手续费，请先领取测试 ETH。');
    const prepared = await api('shop/quote', {owner: current.account});
    await context(current);
    const q = prepared.quote;
    if (q.payer !== current.account || q.recipient !== current.account || q.price !== '100' ||
        q.rightsHash !== '0x' + deployment.rights_hash || q.profileHash !== '0x' + deployment.profile_hash)
        throw new Error('购买报价与当前钱包或游戏不匹配。');
    if (BigInt(catalog.wallet.allowance) < 100n) {
        note('钱包确认 1/2：只授权本次购买需要的 100 DEV。');
        await send(await api('transaction', {action: 'approve', owner: current.account, amount: '100'}));
        await context(current);
    }
    note('请在钱包确认购买：支付 100 DEV，收到游戏 License NFT。');
    const tx = await api('transaction', {...prepared, action: 'primary', owner: current.account});
    await context(current);
    if (tx.to.toLowerCase() !== deployment.registry) throw new Error('许可合约不匹配。');
    await send(tx, hash => rememberPending({owner: current.account, hash, token_id: q.tokenId}));
    await sync(); // Confirm real ownership before showing the successful purchase state.
});
action('play', async () => {
    await context(); await api('shop/launch', {});
    note('已启动游戏进程。请在游戏中连接同一钱包，选择刚购买的许可并验证。');
});

try {
    const initial = await api('request'); deployment = initial.deployment;
    catalog = await api('shop');
    $('price').textContent = catalog.product.price;
    $('registry').textContent = catalog.registry; $('asset').textContent = catalog.asset;
    $('deployment').textContent = catalog.deployment_hash;
    note('商店已就绪。连接任意普通测试钱包，从领取测试币开始。');
} catch (error) { note(explain(error)); }
render();
