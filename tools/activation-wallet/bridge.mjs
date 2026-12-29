// SPDX-License-Identifier: Apache-2.0
// THE LOCAL COURIER: carry requests between the native game and browser wallet.
// The native verifier makes the final decision; this bridge cannot mint an unlock flag.
// The random session token is temporary access to this local conversation, not a wallet key.

// Use Node's HTTP server for this machine's local helper endpoint.
import httpServer from 'node:http';
// Use the filesystem helpers for local assets, exports, or preserved state.
import {readFile} from 'node:fs/promises';
import {servedPage} from './served-page.mjs';
// Make these declarations available to the module below.
import {createInterface} from 'node:readline';
// Bring in hashing or signature helpers; gameplay randomness is not used for keys.
import {randomBytes, timingSafeEqual} from 'node:crypto';
// Make these declarations available to the module below.
import {fileURLToPath} from 'node:url';
// Make these declarations available to the module below.
import path from 'node:path';
// Use viem to read the local EVM chain or encode wallet requests.
import {createPublicClient, http, encodeFunctionData, verifyTypedData, keccak256} from 'viem';
// Use viem to read the local EVM chain or encode wallet requests.
import {foundry} from 'viem/chains';
// Make these declarations available to the module below.
import {address, domain, grantTypes, primaryTypes, saleTypes, grantTuple, objectHash, jsonWire} from './protocol.mjs';
// Only the explicit shop mode enables the practice faucet and development quote signer.
import {createShop, savedQuote} from './shop.mjs';
import {checkTime} from '../../prototype/activation/scripts/chain-state.mjs';

// Resolve helper assets relative to this module instead of the caller's working folder.
const directory = path.dirname(fileURLToPath(import.meta.url));
// Allow an explicit development deployment file, with the local runtime file as the default.
const deploymentPath =
    process.env.OGOP_DEPLOYMENT ??
    path.resolve(directory, '../../prototype/activation/runtime/deployment.json');
// Parse the received JSON; its contents still need the checks around this call.
const deployment = JSON.parse(await readFile(deploymentPath, 'utf8'));
if (deployment.format !== 'ogop-local-mvp-0.1' || deployment.rpc_url !== 'http://127.0.0.1:8545' ||
    deployment.profile.chain_id !== '31337')
    throw new Error('LOCAL_DEPLOYMENT_REQUIRED');
// Read public state from the explicitly configured local development chain.
const client = createPublicClient(
    {chain : foundry, transport : http(deployment.rpc_url, {timeout : 10000, retryCount : 0})});
const shopMode = process.argv.includes('--shop');
const shop = shopMode ? await createShop({deployment, client, directory, deploymentPath}) : null;
// Create an unpredictable temporary HTTP-session token; this is not a wallet private key.
const secret = randomBytes(32).toString('hex');
// Give this helper instance a separate conversation identity.
const sessionId = randomBytes(16).toString('hex');
// Start in commerce mode until the native parent begins a specific activation request.
let request = {type : 'commerce', id : sessionId};
// Remember whether this helper has retired its temporary session.
let closed = false;
// Set the temporary helper session's expiry, separate from any game-license deadline.
const expires = Date.now() + 15 * 60 * 1000;
// Write one newline-delimited result to the native parent process.
const emit = event => process.stdout.write(jsonWire({...event, session : sessionId}) + '\n');
// Compare equal-length session tokens without an ordinary early-exit string comparison.
const same = (a, b) => typeof a === 'string' && a.length === b.length &&
                       // Compare same-length tokens with the timing-safe helper.
                       timingSafeEqual(Buffer.from(a), Buffer.from(b));
// Attach an HTTP status to a readable local API error.
const error = (message, status = 400) => Object.assign(new Error(message), {status});
// Encode a transaction request for the wallet; the bridge does not sign it.
const transaction = (from, to, abi, functionName, args) => (
    // Encode the selected contract call into wallet transaction data.
    {from : address(from), to : address(to), data : encodeFunctionData({abi, functionName, args})});
// Read the local registry through the deployment's recorded ABI.
async function contractRead(functionName, args = [])
{
    // Read the named contract function through the recorded ABI and chain context.
    return client.readContract(
        {address : deployment.registry, abi : deployment.registry_abi, functionName, args});
}
// Require both the expected chain ID and genesis, not just a friendly network name.
async function ensureChain()
{
    // Confirm the expected local network before trusting the selected wallet or node context.
    if (await client.getChainId() !== 31337 ||
        // Check genesis identity too; a matching chain number alone is not enough.
        (await client.getBlock({blockNumber : 0n})).hash !== deployment.genesis_hash ||
        keccak256(await client.getCode({address: deployment.registry}) ?? '0x') !== deployment.code_hash)
        throw error('CHAIN_OR_DEPLOYMENT_CHANGED');
    checkTime(await client.getBlock());
}
// Package a message and its EIP-712 schema for the wallet to sign.
function typedData(primaryType, types, message)
{
    return {domain : domain(deployment), primaryType, types, message};
}
// Reject quotes and orders that belong to another profile or rights commitment.
function checkedTypedMessage(message)
{
    // Keep the request inside this deployment's pinned profile and rights domain.
    if (message.profileHash !== '0x' + deployment.profile_hash ||
        message.rightsHash !== '0x' + deployment.rights_hash)
        // Keep this object inside the pinned game, registry, and profile domain.
        throw error('DOMAIN_MISMATCH');
}
// Check before spending approval and again before encoding the final purchase.
async function checkPrimary(owner, {quote, signature}) {
    checkedTypedMessage(quote);
    if (address(quote.payer) !== owner || address(quote.recipient) !== owner || BigInt(quote.price) !== 100n)
        throw error('WRONG_BUYER');
    const block = await client.getBlock();
    checkTime(block);
    if (BigInt(quote.deadline) <= block.timestamp || !await contractRead('mintingOpen') ||
        await contractRead('consumedPrimaryNonce', [BigInt(quote.nonce)]))
        throw error('QUOTE_UNAVAILABLE');
    if (!await verifyTypedData({...typedData('PrimaryQuote', primaryTypes, quote),
        address: deployment.issuer, signature})) throw error('QUOTE_MISMATCH');
    try { await contractRead('ownerOf', [BigInt(quote.tokenId)]); }
    catch (err) {
        if (err.walk?.(e => e.name === 'ContractFunctionRevertedError')?.reason === 'NO_LICENSE') return;
        throw err;
    }
    throw error('QUOTE_UNAVAILABLE');
}
// Collect a bounded request body and parse it as JSON.
async function readBody(req)
{
    // Collect only the bounded chunks of this request body.
    const parts = [];
    let count = 0;
    for await (const part of req)
    {
        count += part.length;
        // Cap private API bodies at 128 KiB; an arbitrary upload is not part of this helper.
        if (count > 131072)
            throw error('REQUEST_TOO_LARGE', 413);
        parts.push(part);
    }
    try
    {
        // Parse the received JSON; its contents still need the checks around this call.
        return JSON.parse(Buffer.concat(parts).toString('utf8'));
    }
    catch
    {
        throw error('INVALID_JSON');
    }
}
// Route this local HTTP request after its session and origin checks.
async function handle(req, res)
{
    // Use the actual OS-assigned loopback port when checking the request Host.
    const host = `127.0.0.1:${server.address().port}`;
    const origin = 'http://' + host;
    const respond = (status, body, type = 'application/json') => {
        // Send the response status and headers before sending its body.
        res.writeHead(status, {
            'Content-Type' : type + (type.startsWith('image/') ? '' : '; charset=utf-8'),
            // Choose the cache policy appropriate for the public asset or current session response.
            'Cache-Control' : 'no-store',
            'X-Content-Type-Options' : 'nosniff',
            'Referrer-Policy' : 'no-referrer',
            'X-Frame-Options' : 'DENY',
            // Constrain what this helper page may load, execute, or embed.
            // Only the standalone brand SVGs need embedded CSS for their keyframes.
            'Content-Security-Policy' : type === 'image/svg+xml'
                ? "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
                : "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
        });
        // Finish the HTTP response; HEAD requests deliberately omit the body where handled.
        res.end(type === 'application/json' ? jsonWire(body) : body);
    };
    try
    {
        if (closed || Date.now() > expires)
            // Retire this temporary helper session after closing or timing out.
            throw error('SESSION_EXPIRED', 410);
        // Require the exact loopback Host header; another host is not this local service.
        if (req.headers.host !== host)
            throw error('INVALID_HOST', 403);
        // Keep state-changing requests tied to this local page's origin.
        if (req.headers.origin && req.headers.origin !== origin)
            throw error('INVALID_ORIGIN', 403);
        // Reject a browser request arriving from a different site.
        if (req.headers['sec-fetch-site'] === 'cross-site')
            throw error('CROSS_SITE', 403);
        const url = new URL(req.url, origin);
        // Serve only fixed brand assets. Never resolve a filename from the request.
        if (shop && req.method === 'GET' && url.pathname === '/shop-cover.png')
            return respond(200, shop.artwork.bytes, 'image/png');
        if (shop && req.method === 'GET' && url.pathname === '/shop-logo.svg')
            return respond(200, await readFile(new URL('../../brand/motion/SVG/02-Hard-Drop.svg', import.meta.url)),
                           'image/svg+xml');
        if (req.method === 'GET' && (url.pathname === '/verify-logo.svg' ||
                                     (shop && url.pathname === '/shop-logo-static.svg')))
            return respond(200, await readFile(new URL('../../brand/ogop-cover-logo.svg', import.meta.url)),
                           'image/svg+xml');
        // Route only the supported HTTP method for this endpoint.
        if (req.method === 'GET' && [ '/', '/page.mjs', '/style.css',
            ...(shop ? ['/shop', '/shop-page.mjs', '/shop-i18n.mjs', '/shop.css'] : []) ].includes(url.pathname))
        {
            // Match an explicit route; arbitrary filesystem paths are not accepted.
            const name = url.pathname === '/shop' || (shop && url.pathname === '/') ? 'shop.html' :
                url.pathname === '/' ? 'confirmation.html' : url.pathname.slice(1);
            // Read the requested local source or preserved deployment bytes.
            const content = await readFile(path.join(directory, 'public', name), 'utf8');
            return respond(200, name.endsWith('.html') ? servedPage(name, content) : content,
                           name.endsWith('.mjs')   ? 'text/javascript'
                           : name.endsWith('.css') ? 'text/css'
                                                   : 'text/html');
        }
        // Require the temporary session token before handling this private local API call.
        if (!same(req.headers['x-ogop-session'], secret))
            throw error('SESSION_TOKEN_REQUIRED', 403);
        // Route only the supported HTTP method for this endpoint.
        if (!['GET', 'POST'].includes(req.method))
            throw error('METHOD_NOT_ALLOWED', 405);
        // Route only the supported HTTP method for this endpoint.
        if (req.method === 'POST' &&
            // Keep state-changing requests tied to this local page's origin.
            (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json'))
            throw error('ORIGIN_AND_JSON_REQUIRED', 403);
        // Route only the supported HTTP method for this endpoint.
        if (url.pathname === '/v1/request' && req.method === 'GET')
            return respond(200, {request, deployment, expires});
        if (shop && url.pathname === '/v1/shop' && req.method === 'GET')
            return respond(200, await shop.catalog(url.searchParams.get('owner')));
        // Route only the supported HTTP method for this endpoint.
        if (url.pathname === '/v1/state' && req.method === 'GET')
        {
            await ensureChain();
            const owner = address(url.searchParams.get('owner'));
            // Ask this registry for the selected account's licenses; the native game rechecks ownership later.
            const ids = await contractRead('licensesOf', [ owner ]);
            const snapshots = await Promise.all(
                // Parse the received JSON; its contents still need the checks around this call.
                ids.map(id => contractRead('licenseSnapshot', [ id ]).then(JSON.parse)));
            // Read the named contract function through the recorded ABI and chain context.
            const balance = await client.readContract({
                address : deployment.asset,
                abi : deployment.asset_abi,
                functionName : 'balanceOf',
                args : [ owner ]
            });
            // Read allocated proceeds separately from the wallet's already received balance.
            const claimable = await contractRead('claimable', [ owner ]);
            // Read the named contract function through the recorded ABI and chain context.
            // Read tokens still held by the registry for later claims.
            const reserve = await client.readContract({
                address : deployment.asset,
                abi : deployment.asset_abi,
                functionName : 'balanceOf',
                args : [ deployment.registry ]
            });
            return respond(200, {
                owner,
                balance,
                claimable,
                reserve,
                totalAllocated : await contractRead('totalAllocated'),
                totalClaimed : await contractRead('totalClaimed'),
                licenses : snapshots
            });
        }
        // Route only the supported HTTP method for this endpoint.
        if (req.method !== 'POST')
            throw error('NOT_FOUND', 404);
        const body = await readBody(req);
        // The normal native-game wallet process exposes none of these issuer operations.
        if (shop && url.pathname === '/v1/shop/faucet')
            return respond(200, await shop.faucet(body.owner));
        if (shop && url.pathname === '/v1/shop/quote')
            return respond(200, await shop.quote(body.owner));
        if (shop && url.pathname === '/v1/shop/launch')
            return respond(200, await shop.launch());
        // Match an explicit route; arbitrary filesystem paths are not accepted.
        if (url.pathname === '/v1/result')
        {
            // Match this response to the current request ID so old replies cannot cross sessions.
            if (body.id !== request.id)
                throw error('STALE_REQUEST', 409);
            // Advance only the matching phase of this request conversation.
            if (body.type === 'connected' && request.type === 'connect')
            {
                emit({
                    type : 'connected',
                    // Match this response to the current request ID so old replies cannot cross sessions.
                    id : request.id,
                    owner : address(body.owner),
                    token_id : String(BigInt(body.token_id))
                });
                // Match this response to the current request ID so old replies cannot cross sessions.
                request = {type : 'waiting', id : request.id};
            }
            // Advance only the matching phase of this request conversation.
            else if (body.type === 'registered' && request.type === 'sign')
            {
                if (!/^0x[0-9a-fA-F]{64}$/.test(body.tx_hash))
                    throw error('INVALID_TX_HASH');
                // Match this response to the current request ID so old replies cannot cross sessions.
                emit({type : 'registered', id : request.id, tx_hash : body.tx_hash});
                // Match this response to the current request ID so old replies cannot cross sessions.
                request = {type : 'waiting', id : request.id};
            }
            // Dispatch the declared message type only after the surrounding session checks.
            else if (body.type === 'cancel')
            {
                // Match this response to the current request ID so old replies cannot cross sessions.
                emit({type : 'cancelled', id : request.id});
                // Match this response to the current request ID so old replies cannot cross sessions.
                request = {type : 'cancelled', id : request.id};
            }
            else
                throw error('INVALID_RESULT');
            return respond(200, {received : true});
        }
        // Match an explicit route; arbitrary filesystem paths are not accepted.
        // Build the registration transaction from the native-prepared grant and the owner signature.
        if (url.pathname === '/v1/register')
        {
            // Advance only the matching phase of this request conversation.
            if (request.type !== 'sign' || body.id !== request.id)
                throw error('STALE_REQUEST', 409);
            // Recompute the grant identity before asking the wallet to register it.
            if (objectHash('DeviceGrant', request.grant) !== request.grant_id)
                throw error('GRANT_MISMATCH');
            return respond(
                200,
                transaction(
                    request.grant.owner, deployment.registry, deployment.registry_abi,
                    'registerGrant',
                    // Use the agreed Solidity tuple representation for the owner-signed grant.
                    [ grantTuple(request.grant), body.signature, '0x' + request.device_proof ]));
        }
        // Match an explicit route; arbitrary filesystem paths are not accepted.
        // Build an order using current owner, epochs, nonce, share, and chain time.
        if (url.pathname === '/v1/order')
        {
            await ensureChain();
            const tokenId = BigInt(body.token_id), price = BigInt(body.price),
                  buyer = address(body.buyer);
            if (price <= 0n)
                throw error('PRICE_MUST_BE_POSITIVE');
            // Parse the received JSON; its contents still need the checks around this call.
            const l = JSON.parse(await contractRead('licenseSnapshot', [ tokenId ]));
            // Ask the contract for its current developer share before computing seller proceeds.
            const share = await contractRead('developerShare', [ tokenId, price ]);
            // Read the block data needed for the evidence timestamp or transaction context.
            const timestamp = (await client.getBlock()).timestamp;
            const order = {
                tokenId,
                seller : l.owner,
                buyer,
                recipient : buyer,
                asset : deployment.asset,
                price,
                // Commit to the seller's price minus the contract-computed share.
                minSellerNet : price - share,
                // Commit to exactly this maximum buyer payment.
                maxBuyerPayment : price,
                // Tie the order to the current owner version; resale makes older versions stale.
                ownershipEpoch : BigInt(l.ownership_epoch),
                // Tie the order to the current authorization version too.
                authorizationEpoch : BigInt(l.authorization_epoch),
                // Use the license's current action nonce so an old order cannot be replayed.
                nonce : BigInt(l.next_action_nonce),
                rightsHash : '0x' + deployment.rights_hash,
                profileHash : '0x' + deployment.profile_hash,
                feeVersion : 1,
                // Give this demo order a one-hour acceptance window based on chain time.
                deadline : timestamp + 3600n
            };
            return respond(200, {order, share, typed : typedData('SaleOrder', saleTypes, order)});
        }
        // Match an explicit route; arbitrary filesystem paths are not accepted.
        if (url.pathname === '/v1/primary')
        {
            await ensureChain();
            const owner = address(body.owner);
            const offer = await savedQuote(deployment, deploymentPath, owner);
            await checkPrimary(owner, offer);
            return respond(200, offer);
        }
        // Match an explicit route; arbitrary filesystem paths are not accepted.
        if (url.pathname === '/v1/transaction')
        {
            await ensureChain();
            const owner = address(body.owner);
            // Approve the payment ERC20 amount; this is separate from NFT approval and device authorization.
            if (body.action === 'approve')
            {
                if (body.quote) {
                    await checkPrimary(owner, body);
                    if (BigInt(body.amount) !== BigInt(body.quote.price)) throw error('QUOTE_MISMATCH');
                }
                const amount = BigInt(body.amount);
                if (amount <= 0n)
                    throw error('POSITIVE_AMOUNT_REQUIRED');
                return respond(200, transaction(owner, deployment.asset, deployment.asset_abi,
                                                'approve', [ deployment.registry, amount ]));
            }
            // Forward the issuer-signed primary quote for contract enforcement.
            if (body.action === 'primary')
            {
                await checkPrimary(owner, body);
                return respond(200, transaction(owner, deployment.registry, deployment.registry_abi,
                                                'buyPrimary', [ body.quote, body.signature ]));
            }
            // Forward the seller-signed resale order for atomic payment and license transfer.
            if (body.action === 'resale')
            {
                checkedTypedMessage(body.order);
                if (address(body.order.buyer) !== owner)
                    throw error('WRONG_BUYER');
                return respond(200, transaction(owner, deployment.registry, deployment.registry_abi,
                                                'buyResale', [ body.order, body.signature ]));
            }
            // Encode the selected owner action; the contract still checks who may perform it.
            if ([ 'revokeAll', 'cancelOrders' ].includes(body.action))
                return respond(200, transaction(owner, deployment.registry, deployment.registry_abi,
                                                body.action, [ BigInt(body.token_id) ]));
            // Withdraw the connected account's allocated proceeds to its selected recipient.
            if (body.action === 'claim')
                return respond(200, transaction(owner, deployment.registry, deployment.registry_abi,
                                                'claim', [ address(body.recipient) ]));
            // Encode the issuer-only stop-sales operation; existing licenses are a separate concern.
            if (body.action === 'stopMinting')
                return respond(200, transaction(owner, deployment.registry, deployment.registry_abi,
                                                'stopMinting', []));
            throw error('UNKNOWN_ACTION');
        }
        throw error('NOT_FOUND', 404);
    }
    catch (e)
    {
        respond(e.status ?? 400, {error : e.shortMessage ?? e.message});
    }
}
const server = httpServer.createServer(handle);
// Bound how long an incomplete HTTP request may occupy this helper.
server.requestTimeout = 15000;
// Bound how long a client may take to finish its HTTP headers.
server.headersTimeout = 10000;
// Bind this helper to loopback; it is not a public network service.
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
// Put the session token in the URL fragment, which the browser does not send as an HTTP path.
const url = `http://127.0.0.1:${server.address().port}/${shop ? 'shop' : ''}#${secret}`;
// Tell the native parent the helper is ready and which local URL to open.
emit({type : 'ready', url, id : sessionId});
if (shop) process.stderr.write(`OGOP Blocks shop: ${url}\n`);
if (shop && process.argv.includes('--open')) shop.open(url).catch(error =>
    process.stderr.write(`Open this shop URL in your browser: ${url}\n${error.message}\n`));
// Close owned resources and allow the helper process to finish.
function shutdown()
{
    if (closed)
        return;
    // Retire the session before closing the listener.
    closed = true;
    // Stop accepting new connections while existing work winds down.
    server.close();
    // Schedule a later check or cleanup without blocking this event loop.
    if (shop) {
        // Finish durable writes before releasing the issuer lock, even when the terminal closes.
        shop.idle().then(() => shop.release()).then(() => process.exit(0)).catch(error => {
            process.stderr.write(`Shop shutdown: ${error.message}\n`);
            process.exit(1);
        });
    } else setTimeout(() => process.exit(0), 100).unref();
}
// Read one complete command at a time from the native parent process.
// Listen to complete newline-delimited commands from the native parent.
const input = createInterface({input : process.stdin});
// Handle one newline-delimited message from the native game.
input.on('line', line => {
    try
    {
        // Check a size boundary before accepting or allocating more data.
        if (Buffer.byteLength(line) > 131072)
            throw error('PIPE_MESSAGE_TOO_LARGE');
        // Parse the received JSON; its contents still need the checks around this call.
        const msg = JSON.parse(line);
        // Dispatch the declared message type only after the surrounding session checks.
        // Begin a fresh wallet-selection phase under the native request ID.
        if (msg.type === 'begin')
            // Match this response to the current request ID so old replies cannot cross sessions.
            request = {type : 'connect', id : String(msg.id)};
        // Dispatch the declared message type only after the surrounding session checks.
        else if (msg.type === 'wallet_request')
        {
            // Advance only the matching phase of this request conversation.
            if (msg.id !== request.id || request.type !== 'waiting')
                throw error('STALE_REQUEST');
            request = {
                type : 'sign',
                // Match this response to the current request ID so old replies cannot cross sessions.
                id : msg.id,
                grant : msg.grant,
                grant_id : msg.grant_id,
                device_proof : msg.device_proof,
                typed : typedData(
                    'DeviceGrant', grantTypes,
                    {grantHash : '0x' + msg.grant_id, profileHash : '0x' + deployment.profile_hash})
            };
        }
        // Dispatch the declared message type only after the surrounding session checks.
        else if (msg.type === 'complete')
        {
            // Match this response to the current request ID so old replies cannot cross sessions.
            request = {type : 'complete', id : request.id};
            // Schedule a later check or cleanup without blocking this event loop.
            setTimeout(shutdown, 2000).unref();
        }
        // Dispatch the declared message type only after the surrounding session checks.
        else if (msg.type === 'cancel')
            shutdown();
        else
            throw error('INVALID_PIPE_MESSAGE');
    }
    catch (e)
    {
        emit({type : 'error', message : e.message});
    }
});
// Close the helper when its native parent closes the pipe.
input.on('close', shutdown);
// Close owned resources when the process receives this shutdown signal.
process.on('SIGINT', shutdown);
// Close owned resources when the process receives this shutdown signal.
process.on('SIGTERM', shutdown);
// Schedule a later check or cleanup without blocking this event loop.
setTimeout(shutdown, 15 * 60 * 1000).unref();
