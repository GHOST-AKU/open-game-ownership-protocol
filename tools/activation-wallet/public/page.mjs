// SPDX-License-Identifier: Apache-2.0
// THE WALLET CONTROL PANEL: ask the selected extension to sign or send a transaction.
// This page never runs Tetris and never issues a game capability.
// Account or chain changes invalidate pending work; stale signatures do not get a second life.

// Keep DOM lookups short without inventing a UI framework for this small helper.
const $ = id => document.getElementById(id);
// Read the temporary URL-fragment token; it is not a license or a secret signing key.
// Read the temporary helper-session token from the URL fragment.
let token = location.hash.slice(1);
try {
    if (/^[a-f0-9]{64}$/.test(token)) sessionStorage.setItem('ogop.activation.session', token);
    else token = sessionStorage.getItem('ogop.activation.session') ?? '';
} catch { /* A fresh link also works when wallet storage is unavailable. */ }
// Remove that token from the visible address once this page has read it.
if (!['#tools','#records','#activation'].includes(location.hash)) history.replaceState(null, '', location.pathname);
// Track whether the wallet context changed while an asynchronous prompt was open.
// Keep the current native request, selected wallet, account, prepared trade, and busy state.
let current, provider, account, prepared, busy = false, requestGeneration = 0;
// Distinguish normal first-connection events from later account or network changes.
// Distinguish first-connection wallet events from later context changes.
let connecting = false, boundRequest = false;
// Keep discovered wallet extensions so the player can choose one.
const providers = new Map();
// These controls describe a native request. Only the game can confirm completion.
let registered = false, discoveryDone = false, activeAction = '', revision = 0;
const tradeIds = ['primary', 'approve', 'buy', 'order', 'load', 'revoke', 'cancelOrders', 'claim', 'stop'];
const log = [];
function note(message) {
    const text = String(message);
    $('status').textContent = text;
    log.unshift(text);
    $('history').textContent = log.join('\n\n');
    $('sign-notice').hidden = activeAction !== 'authorize';
    $('sign-notice').textContent = activeAction === 'authorize' ? text : '';
    if (tradeIds.includes(activeAction)) {
        $('trade-notice').hidden = false;
        $('trade-notice').textContent = text;
    }
}

function render() {
    const type = current?.type;
    const finished = ['complete', 'cancelled', 'offline'].includes(type);
    const signing = type === 'sign';
    const choosing = type === 'connect' && !boundRequest;
    const ready = Boolean(account) && !connecting;
    const hasLicense = $('licenses').options.length > 0;
    const step = type === 'complete' ? 4 : finished ? -1 : !ready ? 0 :
        type === 'commerce' ? -1 : choosing ? 1 : registered ? 3 : 2;
    const labels = ['连接钱包', '选择游戏许可', '确认设备授权', '等待游戏核验', '游戏核验完成'];
    $('phase').textContent = ({
        offline: '会话不可用', cancelled: '激活已取消',
        commerce: ready ? '本地交易工具' : '连接钱包',
        waiting: registered ? '等待游戏核验' : '等待游戏响应'
    })[type] ?? labels[step];
    ['wallet', 'license', 'sign', 'game'].forEach((name, index) => {
        const item = $('step-' + name);
        item.className = index < step ? 'done' : '';
        if (index === step) item.setAttribute('aria-current', 'step');
        else item.removeAttribute('aria-current');
        if (name !== 'game') $(name + '-stage').className = index === step ? 'stage active' : 'stage';
    });
    const wrongOwner = signing && ready && current.grant.owner !== account;
    const waiting = type === 'waiting';
    $('wallet-stage').hidden = finished || waiting || (ready && !wrongOwner);
    $('identity').hidden = !ready || finished || waiting;
    $('active-owner').textContent = account ?? '';
    $('change-account').hidden = boundRequest || signing;
    $('change-account').disabled = busy;
    $('trade-connect').hidden = ready || finished;
    $('outcome').hidden = !finished && !waiting;
    $('outcome-title').textContent = type === 'complete' ? '✓' : waiting ? '…' : '—';
    $('outcome-text').textContent = type === 'complete' ? 'OGOP Blocks / Windows' :
        waiting ? (registered ? '04 / 04' : '03 / 04') : '';
    $('wizard-progress').hidden = type === 'commerce';
    $('connect').disabled = busy || finished || !providers.size || (boundRequest && ready);
    $('wallet').disabled = $('connect').disabled;
    $('connect').textContent = connecting ? '连接中…' : ready ? (boundRequest ? '已连接' : '重新连接') : '连接钱包';
    $('license-stage').hidden = !ready || !choosing;
    $('licenses').disabled = busy || !choosing || !hasLicense;
    $('refresh').disabled = busy || !ready || finished;
    $('choose').hidden = !choosing;
    $('choose').disabled = busy || !choosing || !hasLicense || !ready;
    $('no-licenses').hidden = hasLicense;
    $('sign-stage').hidden = !signing || !ready || wrongOwner;
    $('authorize').disabled = busy || !signing || !ready || current.grant.owner !== account;
    $('cancel').hidden = !['connect', 'sign', 'waiting'].includes(type);
    const offer = prepared?.quote ?? prepared?.order;
    $('offer').textContent = offer ? '许可 #' + offer.tokenId + ' · 支付 ' + offer.price + ' DEV' : '载入后核对许可编号和支付金额。';
    for (const id of tradeIds)
        $(id).disabled = busy || !ready || finished || (['approve', 'buy'].includes(id) && !offer);
    $('bundle').readOnly = busy;
}

function guide() {
    if (current.type === 'offline') return $('status').textContent;
    if (current.type === 'complete') return '游戏已完成本地核验。请返回游戏窗口，可以关闭本页。';
    if (current.type === 'cancelled') return '如需重试，请返回游戏重新发起。已提交的链上交易不会撤回。';
    if (current.type === 'waiting') return registered ? '登记已提交给游戏，请返回游戏窗口等待核验。' : '已选择许可，正在等待桌面游戏准备授权。';
    if (!providers.size && discoveryDone) return '未发现钱包。请启用钱包扩展并刷新，或用手机钱包内置浏览器打开配对链接。';
    if (!account) return '请选择购买许可时使用的钱包，并在钱包中确认本地网络。';
    if (current.type === 'commerce') return '已连接。可在下方进行交易。验证设备请从桌面游戏发起。';
    if (current.type === 'sign') return account === current.grant.owner ?
        '请核对授权详情，再签名并确认登记交易。' : '当前账户与许可持有人不符，请使用持有人钱包。';
    return $('licenses').options.length ? '钱包已连接。选择本次要激活的许可。' : '当前账户没有 OGOP Blocks 许可。';
}

function showRequest(next) {
    if (current && current.type === next.type && current.id === next.id && current.grant_id === next.grant_id) return;
    if (next.id !== current?.id || next.type === 'connect') {
        boundRequest = false;
        registered = false;
    }
    if (current?.type === 'sign') requestGeneration++;
    if (['complete', 'cancelled'].includes(next.type)) boundRequest = false;
    current = next;
    revision++;
    if (next.type === 'sign') {
        const g = next.grant;
        $('grant-license').textContent = 'OGOP Blocks #' + g.license_ref.token_id;
        $('grant-owner').textContent = g.owner;
        $('grant-expiry').textContent = new Date(Number(g.expires_at) * 1000).toLocaleString();
        $('grant-device').textContent = g.device_key.public_key;
        $('grant').textContent = JSON.stringify(g, null, 2);
    }
    if (next.type === 'sign' || next.type === 'complete') location.hash = '#activation';
    render();
    note(guide());
}

function clearAccount() {
    account = null;
    prepared = null;
    $('licenses').replaceChildren();
    $('account').textContent = '尚未连接';
    $('recipient').value = '';
    $('funds').textContent = '连接钱包后查看余额和待领取分成。';
    $('trade-notice').hidden = true;
    $('state').textContent = '连接钱包后读取';
}

$('change-account').addEventListener('click', () => {
    if (busy || boundRequest) return;
    clearAccount();
    render();
    note(guide());
});
$('bundle').addEventListener('input', () => {
    prepared = null;
    render();
});
$('pair-link').addEventListener('click', () => $('pair-link').select());
$('wallet').addEventListener('change', () => {
    if (!account) return;
    clearAccount();
    render();
    note(guide());
});

const parse = await fetch('/v1/request', {headers : {'x-ogop-session' : token}})
    .then(r => r.json()).catch(() => ({error: '请确认桌面游戏和钱包服务仍在运行，再刷新本页。'}));
if (parse.error) {
    current = {type: 'offline'};
    render();
    note(['SESSION_EXPIRED', 'SESSION_TOKEN_REQUIRED'].includes(parse.error)
        ? '请在电脑游戏中重新发起钱包连接，打开此次配对的新链接。' : parse.error);
    throw new Error(parse.error);
}
showRequest(parse.request);
const deployment = parse.deployment;
const walletRpc = parse.wallet_rpc_url ?? deployment.rpc_url;
$('wallet-rpc').textContent = walletRpc;
$('pair-label').hidden = location.hostname !== '127.0.0.1' || Boolean(parse.wallet_rpc_url);
if (!$('pair-label').hidden) $('pair-link').value = location.origin + '/#' + token;
// Call the local bridge with the temporary session token attached.
async function api(route, body)
{
    const response = await fetch('/v1/' + route, {
        method : body === undefined ? 'GET' : 'POST',
        headers : {
            // Require the temporary session token before handling this private local API call.
            'x-ogop-session' : token,
            ...(body === undefined ? {} : {'content-type' : 'application/json'})
        },
        // Serialize the structured data for display, export, or the agreed local wire format.
        body : body === undefined ? undefined : JSON.stringify(body)
    });
    const result = await response.json();
    if (!response.ok) {
        if (result.error === 'QUOTE_UNAVAILABLE') throw new Error('报价过期、已成交或停售，请返回商店核对并重新获取报价。');
        if (result.error === 'CHAIN_TIME_OUT_OF_RANGE') throw new Error('本地链时间异常，请检查电脑时间并重启配套开发链。');
        throw new Error(result.error ?? 'Request failed');
    }
    return result;
}
// Use the browser-wallet discovery event so multiple extensions can coexist.
window.addEventListener('eip6963:announceProvider', event => {
    const {info, provider : walletProvider} = event.detail ?? {};
    // Ignore duplicate wallet announcements instead of listing the same extension twice.
    if (!info?.uuid || typeof walletProvider?.request !== 'function' || providers.has(info.uuid) || [...providers.values()].includes(walletProvider))
        return;
    // Store the announced provider separately from its display label.
    if (!providers.size) $('wallet').replaceChildren();
    providers.set(info.uuid, walletProvider);
    const option = document.createElement('option');
    option.value = info.uuid;
    // Display plain text rather than interpreting wallet or chain data as HTML.
    option.textContent = info.name;
    $('wallet').append(option);
    render();
    if (providers.size === 1 && !account) note(guide());
});
// Use the browser-wallet discovery event so multiple extensions can coexist.
window.dispatchEvent(new Event('eip6963:requestProvider'));
// Schedule a later check or cleanup without blocking this event loop.
function discoverMobileWallet() {
    // Fall back to the legacy injected provider only when no EIP-6963 wallets announced themselves.
    if (providers.size === 0 && window.ethereum)
    {
        providers.set('legacy', window.ethereum);
        const option = document.createElement('option');
        option.value = 'legacy';
        // Display plain text rather than interpreting wallet or chain data as HTML.
        option.textContent = '浏览器钱包';
        $('wallet').replaceChildren(option);
        render();
        if (!account) note(guide());
    }
}
window.addEventListener('ethereum#initialized', discoverMobileWallet);
window.addEventListener('pageshow', discoverMobileWallet);
setTimeout(() => {
    discoveryDone = true;
    discoverMobileWallet();
    if (!providers.size && !['offline', 'complete', 'cancelled'].includes(current.type)) {
        $('wallet').options[0].textContent = '未发现钱包扩展';
        note(guide());
    }
}, 500);
// Check the selected wallet network before preparing any transaction.
async function chain()
{
    // Confirm the expected local network before trusting the selected wallet or node context.
    if (await provider.request({method : 'eth_chainId'}) !== '0x7a69')
        throw new Error('请在钱包切换到本机 Anvil，chain ID 31337');
}
// Recheck the connected account and chain so stale wallet context is not reused.
async function context()
{
    if (!provider || !account)
        throw new Error('请先连接钱包');
    await chain();
    const genesis = await provider.request({method:'eth_getBlockByNumber', params:['0x0',false]});
    if (genesis?.hash?.toLowerCase() !== deployment.genesis_hash)
        throw new Error('钱包连接了不同的开发链，请在网络设置中选择本页的 RPC。');
    // Read the currently exposed account and compare it with this request's context.
    const accounts = await provider.request({method : 'eth_accounts'});
    if (accounts[0]?.toLowerCase() !== account)
        throw new Error('钱包账户已改变，请重新连接');
}
// Read current local license and payment state for display.
async function state()
{
    await context();
    const generation = requestGeneration;
    const data = await api('state?owner=' + encodeURIComponent(account));
    if (generation !== requestGeneration || data.owner !== account) throw new Error('钱包已改变，请重新连接。');
    $('funds').textContent = '余额 ' + data.balance + ' DEV · 待领取 ' + data.claimable + ' DEV';
    const selectedId = $('licenses').value;
    // Display plain text rather than interpreting wallet or chain data as HTML.
    $('state').textContent = JSON.stringify(data, null, 2);
    // Clear the old displayed options before showing the fresh state.
    $('licenses').replaceChildren();
    for (const l of data.licenses)
    {
        const option = document.createElement('option');
        option.value = l.token_id;
        // Display plain text rather than interpreting wallet or chain data as HTML.
        option.textContent = `许可 ${l.token_id}${l.fixture ? '（预置开发许可）' : ''}`;
        $('licenses').append(option);
    }
    if (data.licenses.some(item => item.token_id === selectedId)) $('licenses').value = selectedId;
    return data;
}
// Retire requests tied to an account or chain that has changed.
function invalidate()
{
    // Track whether the wallet context changed while an asynchronous prompt was open.
    requestGeneration++;
    if (['complete', 'cancelled', 'offline'].includes(current.type)) return;
    // Account permission and the initial switch to the local chain normally emit these events.
    // Distinguish normal first-connection events from later account or network changes.
    if (connecting)
        return;
    clearAccount();
    render();
    note('钱包账户或网络已改变，请重新连接');
    // Cancel the pending game request, so signatures from this context cannot cross sessions.
    // Remember whether the selected wallet is already tied to the native game's request.
    if (boundRequest || current?.type === 'sign')
        api('result', {type : 'cancel', id : current.id}).catch(e => note(e.message));
}
// Ask the wallet to sign typed data, checking the account and network before and after the prompt.
async function sign(typed)
{
    await context();
    // Track whether the wallet context changed while an asynchronous prompt was open.
    // Remember the current wallet context before opening an asynchronous prompt.
    const generation = requestGeneration;
    const types = {
        EIP712Domain : [
            {name : 'name', type : 'string'}, {name : 'version', type : 'string'},
            {name : 'chainId', type : 'uint256'}, {name : 'verifyingContract', type : 'address'}
        ],
        ...typed.types
    };
    const signature = await provider.request(
        // Ask the owner wallet to sign the typed message and its domain.
        {method : 'eth_signTypedData_v4', params : [ account, JSON.stringify({...typed, types}) ]});
    await context();
    // Track whether the wallet context changed while an asynchronous prompt was open.
    // Discard the result if the account/network context changed while we awaited the wallet.
    if (generation !== requestGeneration)
        throw new Error('签名请求上下文已失效');
    return signature;
}
// Submit the wallet transaction and wait for its receipt without guessing success.
async function send(tx)
{
    await context();
    if (tx.from.toLowerCase() !== account)
        throw new Error('交易付款钱包不匹配');
    // Track whether the wallet context changed while an asynchronous prompt was open.
    // Remember the current wallet context before opening an asynchronous prompt.
    const generation = requestGeneration;
    // Ask the selected wallet to submit this transaction; the bridge does not sign it.
    const hash = await provider.request({method : 'eth_sendTransaction', params : [ tx ]});
    note('已提交，结果待确认：' + hash);
    // Poll for at most 120 attempts; a submitted transaction is not assumed successful.
    for (let i = 0; i < 120; i++)
    {
        await context();
        // Track whether the wallet context changed while an asynchronous prompt was open.
        // Discard the result if the account/network context changed while we awaited the wallet.
        if (generation !== requestGeneration)
            throw new Error('账户或链已改变，先核对原交易：' + hash);
        const receipt =
            // Ask whether the submitted transaction has a receipt yet.
            await provider.request({method : 'eth_getTransactionReceipt', params : [ hash ]});
        // A real receipt decides whether this submitted transaction executed or reverted.
        if (receipt)
        {
            // Require successful execution; a transaction that reverted is not a completed action.
            if (receipt.status !== '0x1')
                throw new Error('交易已回滚：' + hash);
            note('本地链交易成功：' + hash);
            return hash;
        }
        // Schedule a later check or cleanup without blocking this event loop.
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    throw new Error('回执未知，请先核对原交易，避免重复提交：' + hash);
}
// Wrap a button action with a busy guard and readable error handling.
function on(id, fn)
{
    $(id).addEventListener('click', async () => {
        // Ignore another action while a wallet operation is already awaiting its result.
        if (busy || $(id).disabled) return;
        busy = true;
        activeAction = id;
        render();
        try
        {
            await fn();
        }
        catch (e)
        {
            if (id === 'connect') clearAccount();
            note(e.code === 4001 ? '已取消钱包确认。核对内容后可重试。' : e.message ?? String(e));
        }
        // Always release UI busy state after a success or a rejected wallet prompt.
        finally
        {
            activeAction = '';
            busy = false;
            render();
        }
    });
}
// Connect the selected extension, then confirm its account and local network.
on('connect', async () => {
    // Distinguish normal first-connection events from later account or network changes.
    clearAccount();
    connecting = true;
    render();
    note('请在钱包中确认账户和本地网络。');
    try
    {
        const selected = providers.get($('wallet').value);
        if (!selected)
            throw new Error('未发现钱包扩展');
        // Detach old wallet listeners before attaching the newly selected extension.
        if (provider !== selected)
        {
            // Invalidate old context when the wallet account or selected network changes.
            provider?.removeListener?.('accountsChanged', invalidate);
            // Invalidate old context when the wallet account or selected network changes.
            provider?.removeListener?.('chainChanged', invalidate);
            provider = selected;
            // Invalidate old context when the wallet account or selected network changes.
            provider.on?.('accountsChanged', invalidate);
            // Invalidate old context when the wallet account or selected network changes.
            provider.on?.('chainChanged', invalidate);
        }
        // Ask the wallet for account permission rather than assuming access.
        const accounts = await provider.request({method : 'eth_requestAccounts'});
        account = accounts[0]?.toLowerCase();
        if (!account)
            throw new Error('钱包未授权账户');
        try
        {
            await chain();
        }
        catch
        {
            await provider.request({
                // Offer the explicit local test network to the wallet.
                method : 'wallet_addEthereumChain',
                params : [ {
                    chainId : '0x7a69',
                    chainName : 'OGOP local Anvil',
                    nativeCurrency : {name : 'Development Ether', symbol : 'ETH', decimals : 18},
                    rpcUrls : [ walletRpc ]
                } ]
            });
            await provider.request(
                // Ask the wallet to switch to the configured local development network.
                {method : 'wallet_switchEthereumChain', params : [ {chainId : '0x7a69'} ]});
            // Read the currently exposed account and compare it with this request's context.
            account = (await provider.request({method : 'eth_accounts'}))[0]?.toLowerCase();
        }
        await context();
        // Display plain text rather than interpreting wallet or chain data as HTML.
        $('account').textContent = account;
        $('recipient').value = account;
        $('buyer').value = deployment.player_b ?? '';
        await state();
        if (current.type === 'commerce') location.hash = '#tools';
        note(guide());
    }
    // Always release UI busy state after a success or a rejected wallet prompt.
    finally
    {
        // Distinguish normal first-connection events from later account or network changes.
        connecting = false;
    }
});
on('refresh', async () => {
    await state();
    note(guide());
});
// Return the selected license to the native game; this click itself does not unlock anything.
on('choose', async () => {
    await context();
    // Show or accept only the action that belongs to the current native request phase.
    if (current?.type !== 'connect')
        throw new Error('请从原生游戏点击“连接钱包并验证”');
    const tokenId = $('licenses').value;
    if (!tokenId)
        throw new Error('当前钱包没有本游戏许可');
    const req = current;
    boundRequest = true;
    try {
        await api('result', {type : 'connected', id : req.id, owner : account, token_id : tokenId});
        if (current === req) showRequest({type: 'waiting', id: req.id});
    } catch (error) {
        boundRequest = false;
        throw error;
    }
});
// Ask the license owner to sign, register on chain, then return the receipt hash for native rechecking.
on('authorize', async () => {
    // Capture this specific signing request before an asynchronous wallet prompt can change the page state.
    const req = current;
    if (req?.type !== 'sign')
        throw new Error('没有待签授权');
    await context();
    if (account !== req.grant.owner)
        throw new Error('请使用许可持有人钱包');
    // Track whether the wallet context changed while an asynchronous prompt was open.
    // Remember the current wallet context before opening an asynchronous prompt.
    const generation = requestGeneration;
    note('请在钱包中签署本次设备授权。');
    const signature = await sign(req.typed);
    if (generation !== requestGeneration || req !== current) throw new Error('设备请求已更新，请重新核对。');
    // Match this response to the current request ID so old replies cannot cross sessions.
    // Ask the bridge to ABI-encode the native grant and the owner signature.
    const tx = await api('register', {id : req.id, signature});
    // Track whether the wallet context changed while an asynchronous prompt was open.
    // Discard the result if the account/network context changed while we awaited the wallet.
    if (generation !== requestGeneration)
        throw new Error('请求已取消');
    // Wait for successful registration before reporting its hash to the game.
    note('签名已完成。请在钱包中确认登记交易。');
    const txHash = await send(tx);
    // Match this response to the current request ID so old replies cannot cross sessions.
    await api('result', {type : 'registered', id : req.id, tx_hash : txHash});
    if (current === req || (current.type === 'waiting' && current.id === req.id)) {
        registered = true;
        if (current === req) showRequest({type: 'waiting', id: req.id});
        else note(guide());
    }
});
// Let the player cancel activation without pretending to undo a transaction already submitted.
$('cancel').addEventListener('click', async () => {
    // Show or accept only the action that belongs to the current native request phase.
    if (!current || !['connect', 'sign', 'waiting'].includes(current.type))
    {
        note('没有进行中的原生激活请求');
        return;
    }
    // Track whether the wallet context changed while an asynchronous prompt was open.
    requestGeneration++;
    const req = current;
    try
    {
        await api('result', {type : 'cancel', id : req.id});
        if (current === req) showRequest({type: 'cancelled', id: req.id});
    }
    catch (e)
    {
        note(e.message);
    }
});
// Load the issuer-signed demo quote; the token is minted only when the purchase executes.
on('primary', async () => {
    prepared = null;
    await context();
    const offer = await api('primary', {owner: account});
    await context();
    prepared = {kind: 'primary', ...offer};
    $('token').value = prepared.quote.tokenId;
    // Serialize the structured data for display, export, or the agreed local wire format.
    $('bundle').value = JSON.stringify(prepared, null, 2);
    note('已载入许可 ' + prepared.quote.tokenId + ' 的 100 DEV 报价，有效至 ' +
         new Date(Number(prepared.quote.deadline) * 1000).toLocaleString());
});
// Approve only this prepared quote/order's exact ERC20 price.
on('approve', async () => {
    if (!prepared)
        throw new Error('先载入报价或订单');
    const amount = prepared.kind === 'primary' ? prepared.quote.price : prepared.order.price;
    const offer = prepared.kind === 'primary' ? prepared : {};
    await send(await api('transaction', {...offer, action : 'approve', owner : account, amount}));
    await state();
});
// Submit the prepared primary or resale purchase as a separate wallet transaction.
on('buy', async () => {
    if (!prepared)
        throw new Error('先载入报价或订单');
    await send(await api('transaction', {...prepared, action : prepared.kind, owner : account}));
    prepared = null;
    await state();
});
// Let the current license owner sign the buyer-specific resale order.
on('order', async () => {
    await context();
    const result = await api(
        'order', {token_id : $('token').value, buyer : $('buyer').value, price : $('price').value});
    if (result.order.seller !== account)
        throw new Error('当前钱包不是卖方');
    const signature = await sign(result.typed);
    prepared = {kind : 'resale', order : result.order, signature};
    // Serialize the structured data for display, export, or the agreed local wire format.
    $('bundle').value = JSON.stringify(prepared, null, 2);
    note('卖方已签署。买方支付 ' + result.order.price + '，卖方净额 ' + result.order.minSellerNet +
         '，开发者待领取 ' + result.share + '。请把完整订单交给指定买方。');
});
// Load a copied resale order for the designated buyer to inspect and purchase.
on('load', async () => {
    // Parse the received JSON; its contents still need the checks around this call.
    prepared = null;
    let input;
    try { input = JSON.parse($('bundle').value); }
    catch { throw new Error('无法读取订单。请粘贴完整的转售订单。'); }
    if (input.kind !== 'resale' || !input.order || !input.signature)
        throw new Error('无效转售订单');
    prepared = {kind : 'resale', order : input.order, signature : input.signature};
    note('已载入转售订单，请核对指定买方、价款和钱包交易内容');
});
for (const [id, action] of [[ 'revoke', 'revokeAll' ], [ 'cancelOrders', 'cancelOrders' ]])
    on(id, async () => {
        await send(
            await api('transaction', {action, owner : account, token_id : $('token').value}));
        await state();
    });
// Claim already allocated proceeds; allocating a share was not a wallet transfer yet.
on('claim', async () => {
    await send(await api('transaction',
                         {action : 'claim', owner : account, recipient : $('recipient').value}));
    await state();
});
// Offer the issuer stop-sales action; contract permissions enforce who may use it.
on('stop', async () => {
    await send(await api('transaction', {action : 'stopMinting', owner : account}));
    await state();
});
// Ignore an in-flight poll when a local action has already advanced the request.
async function poll() {
    if (['cancelled', 'complete', 'offline'].includes(current.type)) return;
    const before = revision;
    try {
        const result = await api('request');
        if (before === revision) showRequest(result.request);
    } catch (error) {
        if (before === revision) {
            current = {type: 'offline'};
            requestGeneration++;
            render();
            note('无法继续获取游戏请求。请返回桌面游戏检查状态，必要时重新连接。');
            return;
        }
    }
    setTimeout(poll, 750);
}
poll();
