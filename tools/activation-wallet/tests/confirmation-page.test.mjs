// SPDX-License-Identifier: Apache-2.0
// Drive the actual controller against wallet/bridge doubles. No signing keys or browser.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const read = name => readFile(new URL('../public/' + name, import.meta.url), 'utf8');
const html = await read('confirmation.html');
const source = await read('page.mjs');
const owner = '0x' + '1'.repeat(40);
const grant = {owner, license_ref: {token_id: '17'}, expires_at: '1900000000',
    device_key: {public_key: '04device'}};

function node() {
    return {handlers: {}, options: [], value: '', textContent: '', attrs: {},
        addEventListener(name, callback) { this.handlers[name] = callback; },
        setAttribute(name, value) { this.attrs[name] = value; },
        removeAttribute(name) { delete this.attrs[name]; },
        append(option) { if (!this.options.length) this.value = option.value; this.options.push(option); },
        replaceChildren(...options) { this.options = []; this.value = ''; options.forEach(o => this.append(o)); }};
}

async function page({licenses = [{token_id: '17'}], wallet = true, type = 'connect'} = {}) {
    const nodes = Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m => [m[1], node()]));
    nodes.wallet.append(node());
    const events = {}, timers = new Map(), requests = [], actions = [];
    const session = {request: {type, id: 'a'}};
    const provider = {
        on(name, fn) { events[name] = fn; },
        async request({method}) {
            actions.push(method);
            switch (method) {
                case 'eth_requestAccounts':
                case 'eth_accounts': return [owner];
                case 'eth_chainId': return '0x7a69';
                case 'eth_getBlockByNumber': return {hash: 'genesis'};
                case 'eth_signTypedData_v4': return 'signature';
                case 'eth_sendTransaction': return 'hash';
                case 'eth_getTransactionReceipt': return {status: '0x1'};
                default: throw Error(method);
            }
        }
    };
    const sandbox = {
        document: {getElementById: id => nodes[id], createElement: node},
        location: {hash: '#' + 'a'.repeat(64), hostname: '127.0.0.1', origin: 'http://127.0.0.1', pathname: '/'},
        sessionStorage: {setItem() {}}, history: {replaceState() {}}, Event,
        window: {addEventListener(name, fn) { events[name] = fn; }, dispatchEvent() {
            if (wallet) events['eip6963:announceProvider']({detail: {info: {uuid: 'wallet', name: 'Local'}, provider}});
        }},
        setTimeout(fn, ms) { timers.set(ms, fn); },
        async fetch(url, options) {
            const command = options.body && JSON.parse(options.body);
            if (command) requests.push(command);
            let value;
            if (url === '/v1/request') value = {request: session.request, deployment: {genesis_hash: 'genesis'}};
            else if (url.startsWith('/v1/state?')) value = {owner, licenses, balance: '100', claimable: '0'};
            else if (url === '/v1/result') {
                session.request = {type: command.type === 'cancel' ? 'cancelled' : 'waiting', id: command.id};
                value = {};
            } else if (url === '/v1/register') value = {from: owner};
            else throw Error(url);
            return {ok: true, json: async () => structuredClone(value)};
        }
    };
    await vm.runInNewContext('(async () => {' + source + '\n})()', sandbox);
    await new Promise(resolve => setImmediate(resolve));
    return {location: sandbox.location, nodes, events, requests, actions, click: id => nodes[id].handlers.click(),
        discover: () => timers.get(500)(),
        update: async request => {session.request = {id: 'a', ...request}; await timers.get(750)();}};
}

test('selecting a license and registering a grant still requires explicit game completion', async () => {
    const p = await page();
    const n = p.nodes;
    assert.equal(n.authorize.disabled, true);
    await p.click('connect');
    assert.equal(n.choose.disabled, false);
    assert.equal(n['wallet-stage'].hidden, true);
    assert.equal(n['license-stage'].hidden, false);
    await p.click('choose');
    assert.equal(p.requests[0].token_id, '17');
    assert.equal(n.choose.disabled, true);
    await p.update({type: 'sign', grant, grant_id: 'g', typed: {types: {}}});
    assert.equal(n['grant-owner'].textContent, owner);
    assert.equal(n['grant-device'].textContent, grant.device_key.public_key);
    assert.match(n['grant-license'].textContent, /#17/);
    assert.equal(n.authorize.disabled, false);
    assert.equal(n['license-stage'].hidden, true);
    assert.equal(n['sign-stage'].hidden, false);
    await Promise.all([p.click('authorize'), p.click('authorize')]);
    assert.equal(p.actions.filter(m => m === 'eth_sendTransaction').length, 1);
    assert.equal(p.requests.at(-1).type, 'registered');
    assert.equal(n.authorize.disabled, true);
    assert.equal(n.phase.textContent, '等待游戏核验');
    await p.update({type: 'complete'});
    assert.equal(n.phase.textContent, '游戏核验完成');
    assert.equal(n.cancel.hidden, true);
});

test('missing wallet, empty portfolio and cancellation provide distinct paths', async () => {
    const absent = await page({wallet: false});
    absent.discover();
    assert.match(absent.nodes.status.textContent, /未发现钱包/);
    assert.equal(absent.nodes.connect.disabled, true);
    const p = await page({licenses: []});
    await p.click('connect');
    assert.equal(p.nodes['no-licenses'].hidden, false);
    assert.equal(p.nodes.choose.disabled, true);
    await p.click('cancel');
    assert.equal(p.nodes.phase.textContent, '激活已取消');
    assert.equal(p.nodes.authorize.disabled, true);
});

test('account changes remove old licenses and stop the previous signing flow', async () => {
    const p = await page();
    await p.click('connect');
    await p.click('choose');
    await p.update({type: 'sign', grant, grant_id: 'g'});
    p.events.accountsChanged();
    assert.equal(p.nodes.authorize.disabled, true);
    assert.equal(p.nodes.licenses.options.length, 0);
    assert.equal(p.requests.at(-1).type, 'cancel');
    await p.click('authorize');
    assert.ok(!p.actions.includes('eth_signTypedData_v4'));
});

test('editing a loaded resale order disables payment until reloaded', async () => {
    const p = await page({type: 'commerce'});
    await p.click('connect');
    assert.equal(p.location.hash, '#tools');
    p.nodes.bundle.value = JSON.stringify({kind:'resale', order:{tokenId:'19', price:'80'}, signature:'s'});
    await p.click('load');
    assert.equal(p.nodes.buy.disabled, false);
    assert.match(p.nodes.offer.textContent, /#19.*80 DEV/);
    p.nodes.bundle.handlers.input();
    assert.equal(p.nodes.buy.disabled, true);
    assert.equal(p.nodes.approve.disabled, true);
});
