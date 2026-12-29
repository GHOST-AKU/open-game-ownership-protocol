// SPDX-License-Identifier: Apache-2.0
// Pair existing desktop bridge sessions with wallet browsers on a trusted LAN.
import https from 'node:https';
import http from 'node:http';
import QRCode from 'qrcode';
import {readFile} from 'node:fs/promises';
import {servedPage} from './served-page.mjs';
import {randomBytes} from 'node:crypto';
import {createInterface} from 'node:readline/promises';
import {isIPv4} from 'node:net';

const [address, certFile, keyFile, dnsName] = process.argv.slice(2);
const usb = address === '--usb';
const ip = usb ? '127.0.0.1' : address;
if (usb ? process.argv.length !== 3 : !isIPv4(ip) || !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip) || !certFile || !keyFile)
    throw new Error('Usage: npm run mvp:mobile -- --usb OR <private LAN IPv4> <cert.pem> <key.pem> [DNS name]');
if (dnsName && !/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(dnsName))
    throw new Error('Expected a DNS hostname covered by the certificate');
const host = (dnsName || ip).toLowerCase() + ':9443';
const origin = (usb ? 'http://' : 'https://') + host;
const rpcPath = '/rpc/' + randomBytes(32).toString('hex');
const sessions = new Map();
const rpcMethods = new Set(('eth_chainId net_version eth_blockNumber eth_getBalance eth_getCode eth_call ' +
    'eth_estimateGas eth_getTransactionCount eth_gasPrice eth_maxPriorityFeePerGas eth_feeHistory ' +
    'eth_getBlockByHash eth_getBlockByNumber eth_getTransactionReceipt eth_getTransactionByHash ' +
    'eth_getLogs eth_getStorageAt eth_sendRawTransaction').split(' '));
const assets = new Map(Object.entries({'/shop':'shop.html', '/':'confirmation.html', '/shop.css':'shop.css',
    '/style.css':'style.css','/shop-page.mjs':'shop-page.mjs','/shop-i18n.mjs':'shop-i18n.mjs','/page.mjs':'page.mjs'}));
const apiRoutes = new Set(['request','shop','state','shop/faucet','shop/quote','shop/launch','result','register',
    'order','primary','transaction']);
async function body(req) {
    let size = 0;
    const parts = [];
    for await (const chunk of req) {
        size += chunk.length;
        if (size > 131072) throw new Error('REQUEST_TOO_LARGE');
        parts.push(chunk);
    }
    return JSON.parse(Buffer.concat(parts).toString());
}
async function handle(req,res) {
    const send = (status, type, value) => {
        res.writeHead(status, {'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff',
            'Referrer-Policy':'no-referrer','Content-Security-Policy':type === 'image/svg+xml'
                ? "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
                : "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"});
        res.end(value);
    };
    const json = (status, value) => send(status,'application/json',JSON.stringify(value));
    try {
        if (req.headers.host !== host) return json(403,{error:'INVALID_HOST'});
        const url = new URL(req.url, origin);
        if (url.pathname === rpcPath) {
            res.setHeader('Access-Control-Allow-Origin','*');
            res.setHeader('Access-Control-Allow-Headers','Content-Type');
            res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
            if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
            if (req.method !== 'POST') return json(405,{error:'METHOD_NOT_ALLOWED'});
            if (![...sessions.values()].some(entry => entry.expires > Date.now()))
                return json(410,{error:'SESSION_EXPIRED'});
            const payload = await body(req);
            const batch = Array.isArray(payload);
            const calls = batch ? payload : [payload];
            if (!calls.length || calls.length > 32) return json(400,{error:'INVALID_BATCH'});
            if (!calls.every(call => call?.jsonrpc === '2.0' && rpcMethods.has(call.method))) {
                const errors = calls.map(call => ({jsonrpc:'2.0',id:call?.id ?? null,
                    error:{code:-32601,message:'Unsupported wallet RPC request'}}));
                return json(200,batch ? errors : errors[0]);
            }
            const result = await fetch('http://127.0.0.1:8545',{method:'POST',headers:{'content-type':'application/json'},
                body:JSON.stringify(payload),signal:AbortSignal.timeout(12000),redirect:'error'});
            return send(result.status,'application/json',await result.text());
        }
        if ((req.headers.origin && req.headers.origin !== origin) || req.headers['sec-fetch-site'] === 'cross-site' && req.method !== 'GET')
            return json(403,{error:'INVALID_ORIGIN'});
        if (req.method === 'GET' && url.pathname === '/verify-logo.svg')
            return send(200, 'image/svg+xml', await readFile(new URL('../../brand/ogop-cover-logo.svg', import.meta.url)));
        if (req.method === 'GET' && assets.has(url.pathname)) {
            const file = assets.get(url.pathname);
            const type = file.endsWith('.mjs') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html';
            const content = await readFile(new URL('public/'+file,import.meta.url), 'utf8');
            return send(200,type+'; charset=utf-8',file.endsWith('.html') ? servedPage(file, content) : content);
        }
        if (req.method === 'GET' && ['/shop-cover.png','/shop-logo.svg','/shop-logo-static.svg'].includes(url.pathname)) {
            const entry = [...sessions.values()].findLast(s => s.shop && s.expires > Date.now());
            if (!entry) return json(410,{error:'SESSION_EXPIRED'});
            const response = await fetch(entry.origin+url.pathname,{redirect:'error',signal:AbortSignal.timeout(5000)});
            const type = url.pathname.endsWith('.svg') ? 'image/svg+xml' : 'image/png';
            if (!response.ok || response.headers.get('content-type') !== type)
                return json(502,{error:'SHOP_IMAGE_UNAVAILABLE'});
            return send(200,type,Buffer.from(await response.arrayBuffer()));
        }
        if (!url.pathname.startsWith('/v1/') || !apiRoutes.has(url.pathname.slice(4))) return json(404,{error:'NOT_FOUND'});
        const token = req.headers['x-ogop-session'];
        const entry = sessions.get(token);
        if (!entry || Date.now() >= entry.expires) return json(410,{error:'SESSION_EXPIRED'});
        if (!['GET','POST'].includes(req.method)) return json(405,{error:'METHOD_NOT_ALLOWED'});
        const headers = {'x-ogop-session':token};
        const options = {method:req.method,headers,redirect:'error',signal:AbortSignal.timeout(60000)};
        if (req.method === 'POST') {
            if (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json') return json(403,{error:'ORIGIN_AND_JSON_REQUIRED'});
            headers.origin = entry.origin;
            headers['content-type'] = 'application/json';
            options.body = JSON.stringify(await body(req));
        }
        const response = await fetch(entry.origin+url.pathname+url.search,options);
        const data = await response.json();
        if (response.ok && url.pathname === '/v1/request') data.wallet_rpc_url = origin+rpcPath;
        return json(response.status,data);
    } catch { return json(400,{error:'MOBILE_REQUEST_FAILED'}); }
}
const server = usb ? http.createServer(handle) : https.createServer({cert: await readFile(certFile), key: await readFile(keyFile)}, handle);
server.requestTimeout = 15000;
server.headersTimeout = 10000;
await new Promise((resolve,reject) => server.once('error',reject).listen(9443,ip,resolve));
console.log('手机钱包入口已启动。粘贴电脑商店或游戏授权页的完整会话地址，按回车。Ctrl+C 结束。');
const terminal = createInterface({input:process.stdin,output:process.stdout});
try {
    for await (const line of terminal) {
        try {
            const url = new URL(line.trim());
            if (url.protocol !== 'http:' || url.hostname !== '127.0.0.1' || !url.port || url.username || url.password ||
                url.search || !['/','/shop'].includes(url.pathname) || !/^#[a-f0-9]{64}$/.test(url.hash))
                throw new Error();
            const token = url.hash.slice(1);
            const result = await fetch(url.origin+'/v1/request',{headers:{'x-ogop-session':token},redirect:'error',signal:AbortSignal.timeout(3000)});
            if (!result.ok) throw new Error();
            const {expires,deployment} = await result.json();
            if (deployment?.rpc_url !== 'http://127.0.0.1:8545' || !Number.isFinite(expires) || expires <= Date.now()) throw new Error();
            for (const [k,v] of sessions) if (v.expires <= Date.now()) sessions.delete(k);
            sessions.set(token,{origin:url.origin,shop:url.pathname === '/shop',expires});
            const link = origin+url.pathname+url.hash;
            console.log(await QRCode.toString(link,{type:'terminal',small:true}));
            console.log('在手机钱包的 DApp 浏览器打开（临时私有链接）：\n'+link+'\n手动添加网络时的 RPC：\n'+origin+rpcPath);
        } catch { console.error('无法配对。请从正在运行的电脑页面复制完整会话地址并重试。'); }
    }
} finally { server.close(); server.closeAllConnections(); }
