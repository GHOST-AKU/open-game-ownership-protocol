// SPDX-License-Identifier: Apache-2.0
// Exercise the real page's buttons with a small wallet and shop, without rendering a browser.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {translate, messages} from '../public/shop-i18n.mjs';

const source = await readFile(new URL('../public/shop-page.mjs', import.meta.url), 'utf8');
const html = await readFile(new URL('../public/shop.html', import.meta.url), 'utf8');
const owner = '0x1111111111111111111111111111111111111111';
const registry = '0x2222222222222222222222222222222222222222';
const asset = '0x3333333333333333333333333333333333333333';
const deployment = {registry, asset, genesis_hash: '0xgenesis', rights_hash: 'rights', profile_hash: 'profile'};

function element() {
    return {handlers: {}, children: [], options: [{}], textContent: '',
        addEventListener(name, handler) { this.handlers[name] = handler; },
        append(...items) { this.children.push(...items); },
        prepend(item) { this.children.unshift(item); },
        replaceChildren(...items) { this.children = items; }};
}

async function page({balance = 900, pending = false, mintingOpen = true, locale, blockedStorage = false, blockedSession = false,
    fresh = false, hasWallet = true, requestError, hash = '#' + 'f'.repeat(64), savedSession} = {}) {
    const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(match => [match[1], element()]));
    const localized = [...html.matchAll(/<[^>]+\bdata-i18n(?:-aria|-alt)?="[^"]+"[^>]*>/g)].map(([tag]) => {
        const id = tag.match(/\bid="([^"]+)"/)?.[1];
        const node = elements.get(id) ?? element();
        node.dataset = {};
        for (const [, suffix, key] of tag.matchAll(/data-i18n(-aria|-alt)?="([^"]+)"/g))
            node.dataset[suffix === '-aria' ? 'i18nAria' : suffix === '-alt' ? 'i18nAlt' : 'i18n'] = key;
        node.setAttribute = (name, value) => { node[name] = value; };
        return node;
    });
    const preferences = new Map(locale ? [['ogop.shop.language', locale]] : []);
    const storage = new Map();
    if (savedSession) storage.set('ogop.shop.session', savedSession);
    const receipts = new Map();
    const requests = [];
    const walletRequests = [];
    const discoveryTimers = [];
    const state = {balance: fresh ? 0 : balance, claimed: !fresh, allowance: 0,
        licenses: fresh ? [] : [{token_id: '3', fixture: false}], next: fresh ? 3 : 4};
    const key = `ogop.shop.purchase:${deployment.genesis_hash}:${registry}:${owner}`;
    if (pending) storage.set(key, JSON.stringify({owner, hash: '0xpending', token_id: '4'}));
    const catalog = () => ({asset, registry, minting_open: mintingOpen, product: {price: '100'},
        wallet: {address: owner, balance: String(state.balance), allowance: String(state.allowance),
            gas_balance: state.claimed ? '10000000000000000' : '0', faucet_complete: state.claimed, licenses: state.licenses}});
    let quote, sequence = 0;
    const provider = {on() {}, removeListener() {}, async request(request) {
        walletRequests.push(request);
        if (request.method === 'eth_requestAccounts' || request.method === 'eth_accounts') return [owner];
        if (request.method === 'eth_chainId') return '0x7a69';
        if (request.method === 'eth_getBlockByNumber') return {hash: deployment.genesis_hash};
        if (request.method === 'eth_getTransactionReceipt') return receipts.get(request.params[0]) ?? null;
        assert.equal(request.method, 'eth_sendTransaction');
        const transaction = request.params[0];
        const hash = '0x' + String(++sequence).padStart(64, '0');
        if (transaction.to === asset) state.allowance = 100;
        else {
            assert.equal(transaction.to, registry);
            assert.equal(state.allowance, 100);
            state.balance -= 100; state.allowance = 0;
            state.licenses.push({token_id: quote.tokenId, fixture: false});
        }
        receipts.set(hash, {status: '0x1'});
        return hash;
    }};
    const events = new Map();
    const document = {getElementById: id => elements.get(id), createElement: element, documentElement: {},
        querySelectorAll: selector => localized.filter(node => Object.hasOwn(node.dataset,
            selector === '[data-i18n]' ? 'i18n' : selector === '[data-i18n-aria]' ? 'i18nAria' : 'i18nAlt'))};
    const sandbox = {document, translate, messages, Blob, URL,
        localStorage: {getItem(key) { if (blockedStorage) throw new Error('Storage denied'); return preferences.get(key); },
            setItem(key, value) { if (blockedStorage) throw new Error('Storage denied'); preferences.set(key, value); }},
        sessionStorage: {getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value),
            removeItem: key => storage.delete(key)},
        location: {hash, pathname: '/shop'}, history: {replaceState() {}},
        Event: class {constructor(type) { this.type = type; }},
        setTimeout(callback, delay) { if (delay === 600) discoveryTimers.push(callback); else queueMicrotask(callback); },
        window: {addEventListener: (type, handler) => events.set(type, handler),
            dispatchEvent(event) {
                if (hasWallet && event.type === 'eip6963:requestProvider') events.get('eip6963:announceProvider')({
                    detail: {info: {uuid: 'test-wallet', name: 'Test wallet'}, provider}});
            }},
        async fetch(route, options) {
            const url = new URL(route, 'http://shop.local');
            const body = options.body ? JSON.parse(options.body) : undefined;
            requests.push({route: url.pathname, body, session: options.headers['x-ogop-session']});
            if (requestError) return {ok: false, json: async () => ({error: requestError})};
            let result;
            if (url.pathname === '/v1/request') result = {deployment};
            else if (url.pathname === '/v1/shop') result = catalog();
            else if (url.pathname === '/v1/shop/faucet') {
                assert.equal(body.owner, owner);
                assert.equal(state.claimed, false);
                state.claimed = true;
                state.balance = 1000;
                result = {...catalog(), gas_tx: '0xgas', token_tx: '0xtoken'};
            } else if (url.pathname === '/v1/shop/launch') result = {};
            else if (url.pathname === '/v1/shop/quote') {
                quote = {payer: owner, recipient: owner, tokenId: String(state.next++), price: '100', deadline:'1900000000',
                    rightsHash: '0xrights', profileHash: '0xprofile'};
                result = {quote, signature: '0xsignature'};
            } else if (url.pathname === '/v1/transaction') {
                result = {from: owner, to: body.action === 'approve' ? asset : registry, data: '0x00'};
            } else throw new Error('Unexpected route: ' + route);
            return {ok: true, json: async () => structuredClone(result)};
        }};
    if (blockedSession) Object.defineProperty(sandbox, 'sessionStorage', {
        get() { throw new Error('Storage denied'); }
    });
    vm.createContext(sandbox);
    const importLine = "import {translate, messages} from './shop-i18n.mjs';";
    assert.ok(source.includes(importLine), 'use the real translator in the page and test');
    await vm.runInContext(`(async () => { ${source.replace(importLine, '')}\n })()`, sandbox);
    elements.get('wallet').value = 'test-wallet';
    const click = id => elements.get(id).handlers.click();
    if (hasWallet && !requestError) await click('connect');
    return {location: sandbox.location, elements, state, storage, key, receipts, requests, walletRequests, click, document, preferences, localized,
        finishDiscovery: () => discoveryTimers.forEach(callback => callback())};
}

test('one wallet can buy two more licenses after its first purchase', async () => {
    const p = await page();
    assert.equal(p.elements.get('buy').disabled, false, 'prior ownership must not disable checkout');
    await p.click('buy');
    assert.deepEqual(p.state.licenses.map(item => item.token_id), ['3', '4']);
    assert.equal(p.state.balance, 800);
    const [approval, purchase] = p.requests.filter(r => r.route === '/v1/transaction').map(r => r.body);
    assert.equal(approval.action, 'approve');
    assert.equal(approval.quote.tokenId, '4');
    assert.deepEqual(approval.quote, purchase.quote);
    assert.equal(approval.signature, purchase.signature);
    assert.equal(p.elements.get('buy').disabled, false);
    await p.click('buy');
    assert.deepEqual(p.state.licenses.map(item => item.token_id), ['3', '4', '5']);
    assert.equal(p.state.balance, 700);
    assert.equal(p.elements.get('licenses').children.length, 3);
    assert.match(p.elements.get('collection-heading').textContent, /3 份/);
    assert.equal(p.storage.has(p.key), false, 'confirmed purchases leave no pending-payment marker');
    assert.equal(p.requests.filter(item => item.route === '/v1/shop/quote').length, 2);
    assert.equal(p.walletRequests.filter(item => item.method === 'eth_sendTransaction').length, 4);
});

test('an unresolved purchase blocks another payment until refresh confirms ownership', async () => {
    const p = await page({pending: true});
    assert.equal(p.elements.get('buy').disabled, true);
    await p.click('buy');
    assert.equal(p.requests.filter(item => item.route === '/v1/shop/quote').length, 0);
    assert.equal(p.walletRequests.filter(item => item.method === 'eth_sendTransaction').length, 0);
    p.state.licenses.push({token_id: '4', fixture: false}); p.state.balance = 800; p.state.next = 5;
    p.receipts.set('0xpending', {status: '0x1'});
    await p.click('refresh');
    assert.equal(p.elements.get('buy').disabled, false);
    assert.equal(p.storage.has(p.key), false);
    await p.click('buy');
    assert.deepEqual(p.state.licenses.map(item => item.token_id), ['3', '4', '5']);
    assert.equal(p.state.balance, 700);
});

test('owning a license does not bypass the balance check or allow duplicate clicks', async () => {
    const poor = await page({balance: 99});
    await poor.click('buy');
    assert.match(poor.elements.get('status').textContent, /DEV 不足/);
    assert.equal(poor.requests.filter(item => item.route === '/v1/shop/quote').length, 0);
    const funded = await page();
    await Promise.all([funded.click('buy'), funded.click('buy')]);
    assert.equal(funded.state.balance, 800);
    assert.deepEqual(funded.state.licenses.map(item => item.token_id), ['3', '4']);
    assert.equal(funded.requests.filter(item => item.route === '/v1/shop/quote').length, 1);
});

test('language switching translates checkout without changing the wallet or sending a payment', async () => {
    const p = await page();
    const language = p.elements.get('language');
    assert.ok(language, 'the storefront needs a language selector');
    const before = p.walletRequests.length;
    language.value = 'en';
    await language.handlers.change();
    assert.match(p.elements.get('buy').textContent, /Approve.*buy again/);
    assert.match(p.elements.get('status').textContent, /Wallet connected/);
    assert.equal(p.elements.get('account').textContent, owner);
    assert.equal(p.walletRequests.length, before);
    await p.click('buy');
    assert.match(p.elements.get('status').textContent, /Purchase confirmed/);
    assert.match(p.elements.get('collection-heading').textContent, /2 licenses/);
    language.value = 'zh'; await language.handlers.change();
    assert.match(p.elements.get('status').textContent, /购买已确认/);
    assert.match(p.elements.get('activity').children[0].textContent, /购买已确认/);
    assert.equal(p.state.balance, 800);
});

test('switching language keeps unresolved payments blocked and translates errors', async () => {
    const p = await page({pending: true});
    assert.ok(p.elements.get('language'), 'the storefront needs a language selector');
    p.elements.get('language').value = 'en'; await p.elements.get('language').handlers.change();
    assert.equal(p.elements.get('buy').disabled, true);
    assert.match(p.elements.get('buy').textContent, /pending/);
    assert.equal(p.storage.has(p.key), true);
    const poor = await page({balance: 99});
    await poor.click('buy');
    poor.elements.get('language').value = 'en'; await poor.elements.get('language').handlers.change();
    assert.match(poor.elements.get('status').textContent, /Not enough DEV/);
});

test('translations cover static markup and matching parameters in both languages', () => {
    for (const [key, pair] of Object.entries(messages)) {
        assert.equal(pair.length, 2, key);
        assert.ok(pair.every(text => typeof text === 'string' && text.length > 0), key);
        const parameters = text => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
        assert.deepEqual(parameters(pair[0]), parameters(pair[1]), key);
    }
    for (const [, key] of html.matchAll(/data-i18n(?:-aria|-alt)?="([^"]+)"/g)) {
        assert.ok(messages[key], key);
        assert.equal(translate('en', key), messages[key][1]);
    }
    assert.equal(translate('en', 'copyFallback', {registry: '<wallet>', tokenId: 7}),
        'License contract: <wallet>, Token ID: 7');
});

test('saved language is restored and denied preference storage still allows switching', async () => {
    const p = await page({locale: 'en'});
    assert.equal(p.document.documentElement.lang, 'en');
    assert.equal(p.document.title, 'OGOP Blocks · OGOP Store');
    assert.ok(p.localized.every(node => !node.dataset.i18n || node.textContent === translate('en', node.dataset.i18n)));
    const denied = await page({blockedStorage: true});
    denied.elements.get('language').value = 'en'; await denied.elements.get('language').handlers.change();
    assert.equal(denied.document.documentElement.lang, 'en');
    assert.match(denied.elements.get('buy').textContent, /Approve/);
});

test('wallet discovery does not overwrite a deployment mismatch error', async () => {
    const p = await page({hasWallet: false, requestError: 'CHAIN_OR_DEPLOYMENT_CHANGED', locale: 'en'});
    assert.match(p.elements.get('status').textContent, /does not match this game/);
    p.finishDiscovery();
    assert.match(p.elements.get('status').textContent, /does not match this game/);
    p.elements.get('language').value = 'zh'; await p.elements.get('language').handlers.change();
    assert.match(p.elements.get('status').textContent, /本地链与这份游戏配置不一致/);
    assert.equal(p.elements.get('connect').disabled, true);
    assert.match(p.elements.get('wallet').options[0].textContent, /未发现/);
});

test('reloading a navigation anchor keeps the saved shop session and pending recovery', async () => {
    for (const hash of ['#overview', '#library', '#how-to-play', '']) {
        const p = await page({hash, savedSession: 'original-secret', pending: true});
        assert.ok(p.requests.every(request => request.session === 'original-secret'), hash);
        assert.equal(p.storage.get('ogop.shop.session'), 'original-secret');
        assert.equal(p.storage.has(p.key), true);
        assert.equal(p.elements.get('buy').disabled, true);
    }
});

test('a fresh shop URL and purchase still work with session storage blocked', async () => {
    const p = await page({blockedSession:true});
    assert.ok(p.requests.every(r => r.session === 'f'.repeat(64)));
    await p.click('buy');
    assert.equal(p.state.balance, 800);
    assert.match(p.elements.get('status').textContent, /购买已确认/);
    assert.ok(p.elements.get('activity').children.some(row => /无法保存付款状态/.test(row.textContent)));
});

test('preparing an offer for the wallet tool does not send a transaction', async () => {
    const p = await page();
    await p.click('quote');
    assert.equal(p.requests.find(r => r.route === '/v1/shop/quote').body.owner, owner);
    assert.equal(p.walletRequests.filter(r => r.method === 'eth_sendTransaction').length, 0);
    assert.match(p.elements.get('status').textContent, /许可 4/);
    assert.equal(p.state.balance, 900);
});

test('saving bilingual terms includes the deployment rights and does not call the wallet', async () => {
    const p = await page();
    const calls = p.walletRequests.length;
    let download;
    p.document.createElement = tag => {
        assert.equal(tag, 'a');
        return {click() { download = fetch(this.href).then(response => response.json()); }};
    };
    await p.click('save-terms');
    const terms = await download;
    assert.equal(terms.rights_hash, deployment.rights_hash);
    assert.equal(terms.price_dev, '100');
    assert.match(terms.summary[0][0], /24 小时/);
    assert.match(terms.summary[1][1], /72/);
    assert.equal(p.walletRequests.length, calls);
});

test('checkout highlights the next step and links held licenses without paying again', async () => {
    const funded = await page();
    assert.equal(funded.elements.get('payment').className, 'stage active');
    assert.equal(funded.elements.get('next-link').hidden, false);
    assert.equal(funded.walletRequests.some(r => r.method === 'eth_sendTransaction'), false);
    const poor = await page({balance: 99});
    assert.equal(poor.elements.get('funding').className, 'stage active');
    assert.equal(poor.elements.get('buy').disabled, true);
    assert.match(poor.elements.get('purchase-hint').textContent, /已领取/);
    assert.equal(poor.elements.get('play').disabled, false);
    const held = await page({pending:true});
    assert.match(held.elements.get('status').textContent, /尚未确认/);
    assert.match(held.elements.get('next-link').textContent, /刷新/);
    await held.click('refresh');
    assert.equal(held.elements.get('library-notice').hidden, false);
    assert.match(held.elements.get('library-notice').textContent, /尚未确认/);
});

test('selecting another provider clears the old account and disables checkout', async () => {
    const p = await page();
    const wallet = p.elements.get('wallet');
    wallet.value = 'another-provider';
    wallet.handlers.change();
    assert.equal(p.elements.get('funds').hidden, true);
    assert.equal(p.elements.get('buy').disabled, true);
    assert.equal(p.elements.get('play').disabled, true);
    assert.equal(p.elements.get('next-link').hidden, true);
    assert.equal(p.elements.get('wallet-section').className, 'stage active');
});

test('a new account can fund, buy and launch without skipping desktop verification', async () => {
    const p = await page({fresh:true});
    const el = id => p.elements.get(id);
    assert.equal(el('buy').disabled, true);
    assert.equal(el('faucet').disabled, false);
    assert.equal(el('wallet-section').hidden, true);
    assert.equal(el('funding').hidden, false);
    assert.equal(el('payment').hidden, true);
    assert.equal(el('play').disabled, true);
    await p.click('faucet');
    assert.equal(el('funding').hidden, true);
    assert.equal(el('payment').hidden, false);
    assert.equal(el('balance').textContent, '1000 DEV');
    assert.equal(el('faucet').disabled, true);
    assert.equal(el('buy').disabled, false);
    assert.equal(el('payment').className, 'stage active');
    await p.click('buy');
    assert.equal(el('balance').textContent, '900 DEV');
    assert.equal(p.location.hash, '#library');
    assert.equal(el('receipt').hidden, false);
    assert.match(el('receipt-token').textContent, /#3/);
    assert.match(el('receipt-hash').textContent, /^0x/);
    assert.match(el('library-notice').textContent, /购买已确认/);
    assert.equal(el('play').disabled, false);
    await p.click('play');
    assert.equal(p.requests.filter(r => r.route === '/v1/shop/launch').length, 1);
    assert.match(el('library-notice').textContent, /同一钱包/);
    assert.ok(!p.walletRequests.some(r => r.method === 'eth_signTypedData_v4'));
});

test('library access never asks for an order and returns to the library after connection', async () => {
    const p = await page();
    await p.click('switch-wallet');
    assert.equal(p.elements.get('library-login').hidden, false);
    await p.click('library-login');
    assert.equal(p.elements.get('summary').hidden, true);
    assert.equal(p.elements.get('checkout-rail').hidden, true);
    await p.click('connect');
    assert.equal(p.location.hash, '#library');
    assert.equal(p.elements.get('launch').hidden, false);
    assert.equal(p.requests.filter(r => r.route.endsWith('/quote')).length, 0);
    assert.equal(p.walletRequests.filter(r => r.method === 'eth_sendTransaction').length, 0);
});

test('funded wallets can inspect funding without signing or starting an order', async () => {
    const p = await page();
    const calls = p.walletRequests.length;
    await p.click('manage-funds');
    assert.equal(p.elements.get('funding').hidden, false);
    assert.equal(p.elements.get('payment').hidden, true);
    await p.click('resume');
    assert.equal(p.elements.get('payment').hidden, false);
    assert.equal(p.walletRequests.length, calls);
});
