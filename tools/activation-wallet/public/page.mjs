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
history.replaceState(null, '', location.pathname);
// Track whether the wallet context changed while an asynchronous prompt was open.
// Keep the current native request, selected wallet, account, prepared trade, and busy state.
let current, provider, account, prepared, busy = false, lastRequest = '', requestGeneration = 0;
// Distinguish normal first-connection events from later account or network changes.
// Distinguish first-connection wallet events from later context changes.
let connecting = false, boundRequest = false;
// Keep discovered wallet extensions so the player can choose one.
const providers = new Map();
// Prepend plain-text progress messages; wallet text is never inserted as HTML.
const note =
    // Display plain text rather than interpreting wallet or chain data as HTML.
    message => { $('status').textContent = String(message) + '\n' + $('status').textContent; };
// Fetch the initial request and public deployment through the session-protected API.
const parse =
    // Require the temporary session token before handling this private local API call.
    await fetch('/v1/request', {headers : {'x-ogop-session' : token}}).then(r => r.json());
// Stop setup on a rejected or expired helper session.
if (parse.error) {
    note(parse.error === 'SESSION_EXPIRED' || parse.error === 'SESSION_TOKEN_REQUIRED'
        ? '请在电脑游戏中重新发起钱包连接，打开此次配对的新链接。' : parse.error);
    throw new Error(parse.error);
}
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
    if (!response.ok)
        throw new Error(result.error ?? 'Request failed');
    return result;
}
// Use the browser-wallet discovery event so multiple extensions can coexist.
window.addEventListener('eip6963:announceProvider', event => {
    const {info, provider : walletProvider} = event.detail ?? {};
    // Ignore duplicate wallet announcements instead of listing the same extension twice.
    if (!info?.uuid || typeof walletProvider?.request !== 'function' || providers.has(info.uuid) || [...providers.values()].includes(walletProvider))
        return;
    // Store the announced provider separately from its display label.
    providers.set(info.uuid, walletProvider);
    const option = document.createElement('option');
    option.value = info.uuid;
    // Display plain text rather than interpreting wallet or chain data as HTML.
    option.textContent = info.name;
    $('wallet').append(option);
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
        $('wallet').append(option);
    }
}
window.addEventListener('ethereum#initialized', discoverMobileWallet);
window.addEventListener('pageshow', discoverMobileWallet);
setTimeout(discoverMobileWallet, 500);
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
    const data = await api('state?owner=' + encodeURIComponent(account));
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
    return data;
}
// Retire requests tied to an account or chain that has changed.
function invalidate()
{
    // Track whether the wallet context changed while an asynchronous prompt was open.
    requestGeneration++;
    // Account permission and the initial switch to the local chain normally emit these events.
    // Distinguish normal first-connection events from later account or network changes.
    if (connecting)
        return;
    prepared = null;
    // Reflect availability in the UI; the native gate still checks the real action.
    $('authorize').disabled = true;
    account = null;
    // Display plain text rather than interpreting wallet or chain data as HTML.
    $('account').textContent = '钱包账户或网络已改变，请重新连接';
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
        if (busy)
            return;
        // Hold the UI action guard until the operation finishes, including error cleanup.
        busy = true;
        const button = $(id);
        // Reflect availability in the UI; the native gate still checks the real action.
        button.disabled = true;
        try
        {
            await fn();
        }
        catch (e)
        {
            note(e.message ?? String(e));
        }
        // Always release UI busy state after a success or a rejected wallet prompt.
        finally
        {
            busy = false;
            // Show or accept only the action that belongs to the current native request phase.
            button.disabled = id === 'authorize' && current?.type !== 'sign';
        }
    });
}
// Connect the selected extension, then confirm its account and local network.
on('connect', async () => {
    // Distinguish normal first-connection events from later account or network changes.
    connecting = true;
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
        $('buyer').value = deployment.player_b;
        await state();
    }
    // Always release UI busy state after a success or a rejected wallet prompt.
    finally
    {
        // Distinguish normal first-connection events from later account or network changes.
        connecting = false;
    }
});
on('refresh', state);
// Return the selected license to the native game; this click itself does not unlock anything.
on('choose', async () => {
    await context();
    // Show or accept only the action that belongs to the current native request phase.
    if (current?.type !== 'connect')
        throw new Error('请从原生游戏点击“连接钱包并验证”');
    const tokenId = $('licenses').value;
    if (!tokenId)
        throw new Error('当前钱包没有本游戏许可');
    // Remember whether the selected wallet is already tied to the native game's request.
    // Bind this browser context to the native activation conversation.
    boundRequest = true;
    // Reflect availability in the UI; the native gate still checks the real action.
    $('connect').disabled = true;
    await api('result', {type : 'connected', id : current.id, owner : account, token_id : tokenId});
    note('已将选择交给游戏内核，等待设备授权');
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
    const signature = await sign(req.typed);
    // Match this response to the current request ID so old replies cannot cross sessions.
    // Ask the bridge to ABI-encode the native grant and the owner signature.
    const tx = await api('register', {id : req.id, signature});
    // Track whether the wallet context changed while an asynchronous prompt was open.
    // Discard the result if the account/network context changed while we awaited the wallet.
    if (generation !== requestGeneration)
        throw new Error('请求已取消');
    // Wait for successful registration before reporting its hash to the game.
    const txHash = await send(tx);
    // Match this response to the current request ID so old replies cannot cross sessions.
    await api('result', {type : 'registered', id : req.id, tx_hash : txHash});
    note('登记结果已交给原生游戏重新核验。请返回游戏窗口。');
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
    try
    {
        await api('result', {type : 'cancel', id : current.id});
        note('激活已取消；已提交的链上交易不会撤回');
    }
    catch (e)
    {
        note(e.message);
    }
});
// Load the issuer-signed demo quote; the token is minted only when the purchase executes.
on('primary', async () => {
    prepared = {kind : 'primary', ...await api('primary', {})};
    // Serialize the structured data for display, export, or the agreed local wire format.
    $('bundle').value = JSON.stringify(prepared, null, 2);
    note('已载入首购报价：100 测试单位，仅供指定买方');
});
// Approve only this prepared quote/order's exact ERC20 price.
on('approve', async () => {
    if (!prepared)
        throw new Error('先载入报价或订单');
    const amount = prepared.kind === 'primary' ? prepared.quote.price : prepared.order.price;
    await send(await api('transaction', {action : 'approve', owner : account, amount}));
    await state();
});
// Submit the prepared primary or resale purchase as a separate wallet transaction.
on('buy', async () => {
    if (!prepared)
        throw new Error('先载入报价或订单');
    await send(await api('transaction', {...prepared, action : prepared.kind, owner : account}));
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
    const input = JSON.parse($('bundle').value);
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
// Poll the local bridge for the native game's next request.
async function poll()
{
    try
    {
        const result = await api('request');
        current = result.request;
        // Show or accept only the action that belongs to the current native request phase.
        // Show each new native-prepared grant once, without reopening wallet prompts automatically.
        if (current.type === 'sign' && lastRequest !== current.id + current.grant_id)
        {
            lastRequest = current.id + current.grant_id;
            // Display plain text rather than interpreting wallet or chain data as HTML.
            $('grant').textContent = JSON.stringify(current.grant, null, 2);
            // Reflect availability in the UI; the native gate still checks the real action.
            $('authorize').disabled = false;
        }
        // Show or accept only the action that belongs to the current native request phase.
        // The native parent has accepted the result; this page can now be closed.
        if (current.type === 'complete')
        {
            // Display plain text rather than interpreting wallet or chain data as HTML.
            $('grant').textContent = '游戏已完成本地核验。可以关闭本页。';
            // Reflect availability in the UI; the native gate still checks the real action.
            $('authorize').disabled = true;
        }
        // Show or accept only the action that belongs to the current native request phase.
        // Keep a cancelled native request visibly retired.
        if (current.type === 'cancelled')
        {
            // Display plain text rather than interpreting wallet or chain data as HTML.
            $('grant').textContent = '本次激活已取消，请返回游戏重新发起。';
            // Reflect availability in the UI; the native gate still checks the real action.
            $('authorize').disabled = true;
        }
    }
    catch (e)
    {
        note(e.message);
        return;
    }
    // Schedule a later check or cleanup without blocking this event loop.
    setTimeout(poll, 750);
}
// Start the request-display loop; wallet signing still requires an explicit button click.
poll();
