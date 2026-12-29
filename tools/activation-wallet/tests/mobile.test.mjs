// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict';
import test from 'node:test';
import http from 'node:http';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {createInterface} from 'node:readline';
import {fileURLToPath} from 'node:url';

test('USB gateway pairs a bridge, keeps the deployment identity, and expires the session', {timeout: 15000}, async t => {
    const token = 'ab'.repeat(32);
    const deployment = {rpc_url:'http://127.0.0.1:8545'};
    let expires;
    const bridge = http.createServer((req,res) => {
        if (['/shop-logo.svg','/shop-logo-static.svg'].includes(req.url)) {
            res.setHeader('content-type','image/svg+xml');
            return res.end('<svg/>');
        }
        assert.equal(req.url,'/v1/request');
        assert.equal(req.headers['x-ogop-session'],token);
        res.end(JSON.stringify({expires,deployment}));
    });
    await new Promise((resolve,reject) => bridge.once('error',reject).listen(0,'127.0.0.1',resolve));
    t.after(() => {bridge.close(); bridge.closeAllConnections();});
    const child = spawn(process.execPath,[fileURLToPath(new URL('../mobile.mjs',import.meta.url)), '--usb']);
    const exited = once(child,'exit');
    t.after(async () => {child.stdin.end(); await exited;});
    const lines = createInterface({input:child.stdout})[Symbol.asyncIterator]();
    async function nextMatching(pattern) {
        for (;;) {
            const line = await lines.next();
            assert.ok(!line.done,'gateway exited before pairing');
            if (pattern.test(line.value)) return line.value;
        }
    }
    await nextMatching(/Ctrl\+C/);
    expires = Date.now()+2500;
    child.stdin.write('http://127.0.0.1:'+bridge.address().port+'/shop#'+token+'\n');
    const phone = new URL(await nextMatching(/^http:.*#/));
    const rpc = await nextMatching(/^http:.*\/rpc\//);
    const url = phone.origin+'/v1/request';
    assert.equal((await fetch(url)).status,410);
    const headers = {'x-ogop-session':token};
    const paired = await (await fetch(url,{headers})).json();
    assert.deepEqual(paired.deployment,deployment);
    assert.equal(paired.wallet_rpc_url,rpc);
    const verification = await (await fetch(phone.origin+'/')).text();
    assert.match(verification, /src="\/verify-logo\.svg"/);
    const mark = await fetch(phone.origin+'/verify-logo.svg');
    assert.equal(mark.headers.get('content-type'), 'image/svg+xml');
    assert.match(await mark.text(), /<svg\b/);
    const common = await fetch(phone.origin+'/style.css');
    assert.equal(common.status, 200);
    assert.match(await common.text(), /\.verification-grid/);
    const html = await (await fetch(phone.origin+'/shop')).text();
    assert.match(html, /href="\/style\.css"/);
    const logos = new Set([...html.matchAll(/(?:src|srcset)="([^"]+\.svg)"/g)].map(m=>m[1]));
    assert.equal(logos.size,2);
    for (const path of logos) {
        const response = await fetch(phone.origin+path);
        assert.equal(response.status,200);
        assert.equal(response.headers.get('content-type'),'image/svg+xml');
        assert.equal(await response.text(),'<svg/>');
    }
    const denied = await fetch(rpc,{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method:'eth_sendTransaction'})});
    assert.equal((await denied.json()).error.code,-32601);
    assert.equal((await fetch(url,{method:'POST',headers:{...headers,origin:'https://other.invalid'}})).status,403);
    await new Promise(resolve=>setTimeout(resolve,Math.max(0,expires-Date.now()+20)));
    assert.equal((await fetch(url,{headers})).status,410);
    assert.equal((await fetch(rpc,{method:'POST'})).status,410);
    assert.equal((await fetch(phone.origin+'/shop-logo.svg')).status,410);
});
