// SPDX-License-Identifier: Apache-2.0
// The native game checks the purchased license itself; this page handles the local storefront.
import {translate, messages} from './shop-i18n.mjs';
const $ = id => document.getElementById(id);
// Section links also use fragments. Only a 32-byte launch secret may replace the saved session.
const fragment = location.hash.slice(1);
const memory = new Map();
function remember(key, value) {
    memory.set(key, value);
    try {
        if (value === null) sessionStorage.removeItem(key);
        else sessionStorage.setItem(key, value);
        return true;
    } catch { return false; }
}
function recall(key) {
    if (memory.has(key)) return memory.get(key);
    try { return sessionStorage.getItem(key); } catch { return null; }
}
const session = /^[a-f0-9]{64}$/i.test(fragment) ? fragment : recall('ogop.shop.session') || '';
if (session) remember('ogop.shop.session', session);
if (!['overview', 'library', 'checkout', 'how-to-play'].includes(fragment)) history.replaceState(null, '', location.pathname); // Keep the session token out of the visible address.
const providers = new Map();
let provider, account, deployment, catalog, busy = false, connecting = false, generation = 0;
let pending = null, walletRpc, lastAction, purchase;
let manageFunds = false, libraryIntent = false;
$('library-login').addEventListener('click', () => { libraryIntent = true; render(); });
window.addEventListener('hashchange', () => {
    if (location.hash !== '#checkout' && libraryIntent) { libraryIntent = false; render(); }
});
$('switch-wallet').addEventListener('click', () => {
    if (!busy) invalidate();
});
$('manage-funds').addEventListener('click', () => {
    $('order-funds').open = false;
    manageFunds = true;
    render();
});
$('resume').addEventListener('click', () => {
    manageFunds = false;
    render();
});
const localPairing = location.hostname === '127.0.0.1';
$('pair-link').hidden = $('pair-label').hidden = !localPairing;
if (localPairing && session) $('pair-link').value = location.origin + '/shop#' + session;

// Store message keys rather than translated strings, so even an old receipt changes language.
let language = 'zh';
try { if (localStorage.getItem('ogop.shop.language') === 'en') language = 'en'; } catch { /* Storage is optional. */ }
let currentNotice = {key: 'loading'}, discoveryComplete = false;
const activity = [];
const t = (key, parameters) => translate(language, key, parameters);
function messageText(message) {
    const parameters = Object.fromEntries(Object.entries(message.parameters ?? {}).map(([key, value]) =>
        [key, value && typeof value === 'object' && value.key ? messageText(value) : value]));
    return t(message.key, parameters);
}
function renderNotices() {
    const message = messageText(currentNotice);
    $('status').textContent = message;
    const showInLibrary = ['copied', 'copyFallback', 'launched', 'confirmed', 'pendingNotice',
        'refreshing', 'refreshed', 'GAME_NOT_BUNDLED', 'revertedPrevious'].includes(currentNotice.key)
        || lastAction === 'refresh' || lastAction === 'play';
    $('library-notice').hidden = !showInLibrary;
    $('library-notice').textContent = showInLibrary ? message : '';
    $('activity').replaceChildren();
    for (const record of activity) {
        const item = document.createElement('li');
        item.textContent = `${messageText(record)} ${record.receipt}`;
        $('activity').append(item);
    }
}
function note(key, parameters = {}, receipt) {
    currentNotice = typeof key === 'string' ? {key, parameters} : key;
    if (receipt) activity.unshift({...currentNotice, receipt});
    renderNotices();
}
function failure(key, parameters = {}) {
    return Object.assign(new Error(key), {parameters});
}
function explain(error) {
    if (error.code === 4001) return {key: 'cancelled'};
    if (error.code === -32002) return {key: 'walletPending'};
    const text = error.message ?? String(error);
    if (error.code === 'ENOENT') return {key: 'GAME_NOT_BUNDLED'};
    if (Object.hasOwn(messages, text)) return {key: text, parameters: error.parameters};
    if (/fetch|connect|ECONNREFUSED|HTTP request failed/i.test(text)) return {key: 'unavailable'};
    return {key: 'unknownError', parameters: {detail: text.slice(0, 320)}};
}
function localize() {
    document.documentElement.lang = language === 'en' ? 'en' : 'zh-CN';
    document.title = t('title');
    $('language').value = language;
    for (const node of document.querySelectorAll('[data-i18n]')) node.textContent = t(node.dataset.i18n);
    for (const [attribute, property] of [['aria-label', 'i18nAria'], ['alt', 'i18nAlt']]) {
        for (const node of document.querySelectorAll(`[data-${property === 'i18nAria' ? 'i18n-aria' : 'i18n-alt'}]`))
            node.setAttribute(attribute, t(node.dataset[property]));
    }
}
$('pair-link').addEventListener('click', () => $('pair-link').select());
$('language').addEventListener('change', () => {
    language = $('language').value === 'en' ? 'en' : 'zh';
    try { localStorage.setItem('ogop.shop.language', language); } catch { /* Private browsing still gets both languages. */ }
    localize(); render(); // No wallet requests, session reset or payment on language changes.
});
localize();
async function api(route, body) {
    const response = await fetch('/v1/' + route, {
        method: body === undefined ? 'GET' : 'POST',
        headers: {'x-ogop-session': session, ...(body === undefined ? {} : {'content-type': 'application/json'})},
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const result = await response.json();
    if (!response.ok) {
        const error = new Error(result.error ?? 'REQUEST_FAILED');
        throw error;
    }
    return result;
}

// Capture the selected wallet context before opening prompts or waiting on network requests.
const scope = () => ({provider, account, generation});
async function context(expected = scope()) {
    if (!expected.provider || !expected.account) throw failure('CONNECT_FIRST');
    const rpc = args => expected.provider.request(args);
    if (await rpc({method: 'eth_chainId'}) !== '0x7a69') throw failure('WRONG_NETWORK');
    const genesis = await rpc({method: 'eth_getBlockByNumber', params: ['0x0', false]});
    if (genesis?.hash?.toLowerCase() !== deployment.genesis_hash)
        throw failure('WRONG_GENESIS');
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
    if (value) {
        if (!remember(pendingKey(value.owner), JSON.stringify(value)))
            note('volatilePending', {hash: value.hash}, value.hash);
    } else remember(pendingKey(), null);
}
function loadPending() {
    try { pending = JSON.parse(recall(pendingKey()) ?? 'null'); }
    catch { pending = null; }
}

function render() {
    const state = catalog?.wallet;
    const licenses = state?.licenses ?? [];
    const ownsPurchase = licenses.some(license => !license.fixture);
    const needsFunds = !state || BigInt(state.balance) < 100n || BigInt(state.gas_balance) === 0n;
    $('summary').hidden = $('checkout-rail').hidden = libraryIntent;
    $('access-intro').hidden = !libraryIntent;
    const step = !state ? 0 : (needsFunds || manageFunds) && !pending ? 1 : 2;
    ['wallet-section', 'funding', 'payment'].forEach((id, index) => {
        $(id).className = index === step ? 'stage active' : 'stage';
        $(id).hidden = index !== step;
        const label = $(['rail-wallet','rail-funds','rail-pay'][index]);
        label.className = index === step ? 'current' : index < step ? 'done' : '';
        label.ariaCurrent = index === step ? 'step' : 'false';
    });
    $('order-user').hidden = $('order-funds').hidden = !state;
    $('order-address').textContent = account ?? '';
    $('order-balance').textContent = state ? state.balance + ' DEV' : '';
    $('switch-wallet').disabled = $('manage-funds').disabled = $('resume').disabled = busy;
    $('manage-funds').hidden = step !== 2 || Boolean(pending);
    $('resume').hidden = step !== 1 || needsFunds;
    $('library-login').hidden = Boolean(state);
    $('another').hidden = !state || Boolean(pending) || !catalog.minting_open;
    $('receipt').hidden = !purchase || !licenses.some(l => l.token_id === purchase.token_id);
    $('receipt-token').textContent = purchase ? 'OGOP Blocks / #' + purchase.token_id + ' · 100 DEV' : '';
    $('receipt-hash').textContent = purchase?.hash ?? '';
    $('launch').hidden = !licenses.length;
    $('refresh').hidden = !state;
    $('library-owner').textContent = account ?? '';
    $('buy-first').hidden = !state || licenses.length > 0 || Boolean(pending) || !catalog.minting_open;
    $('funds').hidden = $('asset-options').hidden = !state;
    $('next-link').hidden = !pending && !licenses.length;
    $('next-link').textContent = t(pending ? 'checkReceipt' : 'viewLibrary');
    $('connect').disabled = busy || providers.size === 0 || !deployment;
    $('wallet').disabled = busy;
    $('connect').textContent = t(connecting ? 'connecting' : account ? 'reconnect' : 'connect');
    if (!providers.size) $('wallet').options[0].textContent = t(discoveryComplete ? 'noWallet' : 'findingWallet');
    for (const option of $('wallet').options) if (option.value === 'legacy') option.textContent = t('legacyWallet');
    $('refresh').disabled = busy || !account;
    $('watch-asset').disabled = busy || !account || !catalog?.asset || !deployment;
    $('faucet-hint').hidden = Boolean(state?.faucet_complete);
    $('watch-hint').hidden = !['assetUnsupported', 'assetUnconfirmed', 'assetError'].includes(currentNotice.key);
    $('faucet').disabled = busy || !account || !state || Boolean(state?.faucet_complete);
    $('faucet').textContent = t(state?.faucet_complete ? 'faucetDone' : 'faucet');
    // Each confirmed checkout buys one more license; existing NFTs do not close the counter.
    $('buy').disabled = busy || !account || !state || !catalog?.minting_open || Boolean(pending);
    $('quote').disabled = $('buy').disabled;
    $('buy').disabled ||= needsFunds;
    const lowBalance = state && !pending && catalog.minting_open && needsFunds;
    $('purchase-hint').textContent = lowBalance ? t(
        state.faucet_complete ? 'fundsSpent' : BigInt(state.balance) < 100n ? 'INSUFFICIENT_DEV' : 'INSUFFICIENT_GAS'
        ) : '';
    $('save-terms').disabled = !catalog;
    $('buy').textContent = t(pending ? 'buyPending' : lowBalance ? 'fundsNeeded' :
        !account || !catalog ? 'buyDisconnected' : !catalog.minting_open ? 'buyClosed' :
        BigInt(state?.allowance ?? '0') >= 100n ? (ownsPurchase ? 'buyAgain' : 'buy') :
            (ownsPurchase ? 'approveAgain' : 'approveBuy'));
    $('play').disabled = busy || licenses.length === 0;
    $('account').textContent = account ?? t('walletSupport');
    $('balance').textContent = state ? `${state.balance} DEV` : '— DEV';
    $('gas').textContent = state ? `${(Number(BigInt(state.gas_balance)) / 1e18).toFixed(6)} ETH` : '— ETH';
    $('collection-heading').textContent = t('collectionHeading', {count: licenses.length});
    $('empty').hidden = licenses.length > 0;
    $('empty').textContent = t(pending ? 'pendingNotice' : account && !catalog.minting_open ? 'SALES_CLOSED' : account ? 'emptyConnected' : 'emptyDisconnected');
    $('licenses').replaceChildren();
    for (const license of licenses) {
        const row = document.createElement('li');
        const thumbnail = document.createElement('img');
        thumbnail.src = '/shop-cover.png'; thumbnail.alt = ''; thumbnail.className = 'license-thumbnail';
        thumbnail.width = 42; thumbnail.height = 62;
        const label = document.createElement('span'); label.className = 'license-label';
        label.textContent = t('licenseName', {tokenId: license.token_id});
        const origin = document.createElement('small');
        origin.textContent = t(license.fixture ? 'fixture' : 'purchased');
        label.append(origin);
        const copy = document.createElement('button');
        copy.className = 'secondary'; copy.textContent = t('copy'); copy.type = 'button';
        copy.addEventListener('click', async () => {
            const text = JSON.stringify({license_ref: {profile_hash: deployment.profile_hash,
                registry_id: deployment.registry, token_id: license.token_id}, rights_hash: deployment.rights_hash}, null, 2);
            try { await navigator.clipboard.writeText(text); note('copied'); }
            catch { note('copyFallback', {registry: deployment.registry, tokenId: license.token_id}); }
        });
        row.append(thumbnail, label, copy); $('licenses').append(row);
    }
    renderNotices();
}
function invalidate() {
    generation++;
    if (connecting) return; // Account permission/network setup normally emits initial events.
    account = null; pending = null; lastAction = undefined; purchase = null; manageFunds = false;
    if (catalog) catalog.wallet = null;
    render(); note('CONTEXT_CHANGED');
}
$('wallet').addEventListener('change', () => {
    if (account && providers.get($('wallet').value) !== provider) {
        lastAction = undefined;
        invalidate();
    }
});
function announce(id, name, wallet) {
    if (typeof wallet?.request !== 'function' || providers.has(id) || [...providers.values()].includes(wallet)) return;
    if (providers.size === 0) $('wallet').replaceChildren();
    providers.set(id, wallet);
    const option = document.createElement('option'); option.value = id; option.textContent = name;
    $('wallet').append(option);
    if (currentNotice.key === 'installWallet') note('ready');
    render();
}
window.addEventListener('eip6963:announceProvider', event => {
    if (event.detail?.info?.uuid && event.detail.provider)
        announce(event.detail.info.uuid, event.detail.info.name, event.detail.provider);
});
function discoverMobileWallet() {
    if (!providers.size && window.ethereum) announce('legacy', t('legacyWallet'), window.ethereum);
}
window.addEventListener('ethereum#initialized', discoverMobileWallet);
window.addEventListener('pageshow', discoverMobileWallet);
window.dispatchEvent(new Event('eip6963:requestProvider'));
setTimeout(() => {
    discoveryComplete = true;
    discoverMobileWallet();
    if (!providers.size) {
        // Missing extensions must not hide a more useful chain, deployment or session failure.
        if (['loading', 'ready'].includes(currentNotice.key)) note('installWallet');
        render();
    }
}, 600);

async function sync() {
    const current = await context();
    const next = await api('shop?owner=' + encodeURIComponent(current.account));
    await context(current);
    catalog = next;
    if (pending) {
        const receipt = await current.provider.request({method: 'eth_getTransactionReceipt', params: [pending.hash]});
        await context(current);
        if (receipt?.status === '0x0') { rememberPending(null); note('revertedPrevious'); }
        else if (receipt?.status === '0x1' && next.wallet.licenses.some(item => item.token_id === pending.token_id)) {
            purchase = pending;
            const hash = pending.hash; rememberPending(null);
            location.hash = '#library';
            note('confirmed', {count: next.wallet.licenses.length}, hash);
        }
    }
    render();
}

// Every wallet transaction is explicit. A hash means submitted; a successful receipt means executed.
async function send(transaction, submitted) {
    const current = await context();
    if (transaction.from.toLowerCase() !== current.account || transaction.value)
        throw failure('TRANSACTION_MISMATCH');
    const hash = await current.provider.request({method: 'eth_sendTransaction', params: [transaction]});
    note('submitted', {}, hash);
    submitted?.(hash); // Record the hash before any later account/network-change error.
    for (let attempt = 0; attempt < 90; attempt++) {
        await context(current);
        const receipt = await current.provider.request({method: 'eth_getTransactionReceipt', params: [hash]});
        if (receipt) {
            if (receipt.status !== '0x1') throw failure('TRANSACTION_REVERTED', {hash});
            await context(current);
            return hash;
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    throw failure('RECEIPT_PENDING', {hash});
}
function action(id, run) {
    $(id).addEventListener('click', async () => {
        if (busy) return;
        lastAction = id;
        busy = true; render();
        try { await run(); }
        catch (error) { note(explain(error)); }
        finally { busy = false; render(); }
    });
}
action('connect', async () => {
    connecting = true; render(); note('connectPrompt');
    try {
        const selected = providers.get($('wallet').value);
        if (!selected) throw failure('WALLET_NOT_FOUND');
        provider?.removeListener?.('accountsChanged', invalidate);
        provider?.removeListener?.('chainChanged', invalidate);
        provider = selected;
        provider.on?.('accountsChanged', invalidate); provider.on?.('chainChanged', invalidate);
        await provider.request({method: 'eth_requestAccounts'});
        if (await provider.request({method: 'eth_chainId'}) !== '0x7a69') {
            try { await provider.request({method: 'wallet_switchEthereumChain', params: [{chainId: '0x7a69'}]}); }
            catch (error) {
                if (Number(error.code) !== 4902 && Number(error.data?.originalError?.code) !== 4902) throw error;
                await provider.request({method: 'wallet_addEthereumChain', params: [{chainId: '0x7a69',
                    chainName: 'OGOP local Anvil', rpcUrls: [walletRpc],
                    nativeCurrency: {name: 'Development Ether', symbol: 'ETH', decimals: 18}}]});
                await provider.request({method: 'wallet_switchEthereumChain', params: [{chainId: '0x7a69'}]});
            }
        }
        account = (await provider.request({method: 'eth_accounts'}))[0]?.toLowerCase();
        if (!account) throw failure('ACCOUNT_NOT_AUTHORIZED');
        generation++; await context(); loadPending();
        const hadPending = Boolean(pending);
        await sync();
        if (libraryIntent) { location.hash = '#library'; libraryIntent = false; }
        if (pending) note('pendingNotice');
        else if (!hadPending) {
            const {licenses, balance, gas_balance} = catalog.wallet;
            if (licenses.length) note('held', {count: licenses.length});
            else if (!catalog.minting_open) note('SALES_CLOSED');
            else note(BigInt(balance) >= 100n && BigInt(gas_balance) > 0n ? 'funded' : 'connected');
        }
    } catch (error) {
        account = null; pending = null; if (catalog) catalog.wallet = null;
        throw error;
    } finally { connecting = false; }
});
action('refresh', async () => {
    note('refreshing');
    const hadPending = Boolean(pending);
    await sync();
    if (pending) note('pendingNotice');
    else if (!hadPending) note('refreshed', {count: catalog.wallet.licenses.length});
});
action('watch-asset', async () => {
    // Borrow the same account, chain, and genesis checks used before checkout.
    const current = await context();
    if (catalog?.asset !== deployment.asset) throw new Error('SHOP_CONTRACT_IDENTITY_MISMATCH');
    // Read the deployed address; a new local deployment must never suggest an old token.
    const manual = {key: 'assetManual', parameters: {asset: deployment.asset}};
    let accepted;
    try {
        // This edits the wallet's display list. No transaction or spending approval takes place.
        accepted = await current.provider.request({method: 'wallet_watchAsset', params: {
            type: 'ERC20', options: {address: deployment.asset, symbol: 'DEV', decimals: 0},
        }});
    } catch (error) {
        // A missing wallet feature should leave a friendly route to the very same DEV balance.
        await context(current);
        if (error.code === 4001) { note('assetCancelled', {manual}); return; }
        if (error.code === 4200 || error.code === -32601) {
            note('assetUnsupported', {manual}); return;
        }
        note('assetError', {detail: explain(error), manual}); return;
    }
    // An account or network switch invalidates the result just like it does during checkout.
    await context(current);
    note(accepted === true ? 'assetAccepted' : 'assetUnconfirmed', {manual});
});
action('faucet', async () => {
    const current = await context();
    note('faucetSending');
    const result = await api('shop/faucet', {owner: current.account});
    await context(current); catalog = result;
    if (result.gas_tx) note('gasReceived', {}, result.gas_tx);
    note(result.already_claimed ? 'alreadyClaimed' : 'tokensReceived', {}, result.token_tx);
});
$('save-terms').addEventListener('click', () => {
    if (!catalog) return;
    const terms = {deployment_hash: catalog.deployment_hash, registry: deployment.registry,
        rights_hash: deployment.rights_hash, code_hash: deployment.code_hash,
        price_dev: catalog.product.price, original_terms: deployment.terms,
        summary: ['zh', 'en'].map(lang => [translate(lang, 'licenseTerms'), translate(lang, 'saleTerms')])};
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(terms, null, 2)], {type: 'application/json'}));
    a.download = 'ogop-terms-' + catalog.deployment_hash + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
});
action('quote', async () => {
    const current = await context();
    await sync();
    if (pending) throw failure('PURCHASE_PENDING');
    const {quote} = await api('shop/quote', {owner: current.account});
    await context(current);
    note('quoteReady', {id: quote.tokenId, until: new Date(Number(quote.deadline) * 1000).toLocaleString()});
});
action('buy', async () => {
    const current = await context();
    await sync();
    if (pending) throw failure('PURCHASE_PENDING');
    purchase = null;
    if (BigInt(catalog.wallet.balance) < 100n) throw failure('INSUFFICIENT_DEV');
    if (BigInt(catalog.wallet.gas_balance) === 0n) throw failure('INSUFFICIENT_GAS');
    const prepared = await api('shop/quote', {owner: current.account});
    await context(current);
    const q = prepared.quote;
    if (q.payer !== current.account || q.recipient !== current.account || q.price !== '100' ||
        q.rightsHash !== '0x' + deployment.rights_hash || q.profileHash !== '0x' + deployment.profile_hash)
        throw failure('QUOTE_MISMATCH');
    if (BigInt(catalog.wallet.allowance) < 100n) {
        note('approvePrompt');
        await send(await api('transaction', {...prepared, action: 'approve', owner: current.account, amount: '100'}));
        await context(current);
    }
    note('buyPrompt');
    const tx = await api('transaction', {...prepared, action: 'primary', owner: current.account});
    await context(current);
    if (tx.to.toLowerCase() !== deployment.registry) throw failure('REGISTRY_MISMATCH');
    await send(tx, hash => rememberPending({owner: current.account, hash, token_id: q.tokenId}));
    await sync(); // Confirm real ownership before showing the successful purchase state.
    if (pending) note('pendingNotice');
});
action('play', async () => {
    await context(); await api('shop/launch', {});
    note('launched');
});

try {
    const initial = await api('request'); deployment = initial.deployment;
    walletRpc = initial.wallet_rpc_url ?? deployment.rpc_url;
    $('wallet-rpc').textContent = walletRpc;
    if (initial.wallet_rpc_url) $('pair-link').hidden = $('pair-label').hidden = true;
    catalog = await api('shop');
    $('price').textContent = catalog.product.price;
    $('registry').textContent = catalog.registry; $('asset').textContent = catalog.asset;
    $('deployment').textContent = catalog.deployment_hash;
    note(discoveryComplete && !providers.size ? 'installWallet' : 'ready');
} catch (error) { note(explain(error)); }
render();
