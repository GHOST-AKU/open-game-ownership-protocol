// SPDX-License-Identifier: Apache-2.0
// Exercise the real page's buttons with a small wallet and shop, without rendering a browser.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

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

async function page({balance = 900, pending = false, mintingOpen = true} = {}) {
    const elements = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(match => [match[1], element()]));
    const storage = new Map();
    const receipts = new Map();
    const requests = [];
    const walletRequests = [];
    const state = {balance, allowance: 0, licenses: [{token_id: '3', fixture: false}], next: 4};
    const key = `ogop.shop.purchase:${deployment.genesis_hash}:${registry}:${owner}`;
    if (pending) storage.set(key, JSON.stringify({owner, hash: '0xpending', token_id: '4'}));
    const catalog = () => ({asset, registry, minting_open: mintingOpen, product: {price: '100'},
        wallet: {address: owner, balance: String(state.balance), allowance: String(state.allowance),
            gas_balance: '10000000000000000', faucet_complete: true, licenses: state.licenses}});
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
    const sandbox = {document: {getElementById: id => elements.get(id), createElement: element},
        sessionStorage: {getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value),
            removeItem: key => storage.delete(key)},
        location: {hash: '#test-session', pathname: '/shop'}, history: {replaceState() {}},
        Event: class {constructor(type) { this.type = type; }},
        setTimeout(callback, delay) { if (delay !== 600) queueMicrotask(callback); },
        window: {addEventListener: (type, handler) => events.set(type, handler),
            dispatchEvent(event) {
                if (event.type === 'eip6963:requestProvider') events.get('eip6963:announceProvider')({
                    detail: {info: {uuid: 'test-wallet', name: 'Test wallet'}, provider}});
            }},
        async fetch(route, options) {
            const url = new URL(route, 'http://shop.local');
            const body = options.body ? JSON.parse(options.body) : undefined;
            requests.push({route: url.pathname, body});
            let result;
            if (url.pathname === '/v1/request') result = {deployment};
            else if (url.pathname === '/v1/shop') result = catalog();
            else if (url.pathname === '/v1/shop/quote') {
                quote = {payer: owner, recipient: owner, tokenId: String(state.next++), price: '100',
                    rightsHash: '0xrights', profileHash: '0xprofile'};
                result = {quote, signature: '0xsignature'};
            } else if (url.pathname === '/v1/transaction') {
                result = {from: owner, to: body.action === 'approve' ? asset : registry, data: '0x00'};
            } else throw new Error('Unexpected route: ' + route);
            return {ok: true, json: async () => structuredClone(result)};
        }};
    vm.createContext(sandbox);
    await vm.runInContext(`(async () => { ${source}\n })()`, sandbox);
    elements.get('wallet').value = 'test-wallet';
    const click = id => elements.get(id).handlers.click();
    await click('connect');
    return {elements, state, storage, key, receipts, requests, walletRequests, click};
}

test('one wallet can buy two more licenses after its first purchase', async () => {
    const p = await page();
    assert.equal(p.elements.get('buy').disabled, false, 'prior ownership must not disable checkout');
    await p.click('buy');
    assert.deepEqual(p.state.licenses.map(item => item.token_id), ['3', '4']);
    assert.equal(p.state.balance, 800);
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
