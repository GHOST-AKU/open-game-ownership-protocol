// SPDX-License-Identifier: Apache-2.0
// THE TINY ART GALLERY: serve public image and metadata bytes on loopback only.
// This process has no wallet key and cannot grant permission to run the game.
// The artwork path contains its hash, so the picture has a checkable identity.

// Use Node's HTTP server for this machine's local helper endpoint.
import {createServer} from 'node:http';
// Bring in hashing or signature helpers; gameplay randomness is not used for keys.
import {createHash} from 'node:crypto';
// Use the filesystem helpers for local assets, exports, or preserved state.
import {readFile} from 'node:fs/promises';
// Make these declarations available to the module below.
import {loadArtwork, nftPort} from './nft.mjs';

// Public, read-only display resources. This process has no wallet or signing key.
const port = nftPort();
const artwork = await loadArtwork(port);
const server = createServer(async (request, response) => {
    const send = (status, type, body, cache = 'no-store') => {
        // Send the response status and headers before sending its body.
        response.writeHead(status, {
            'Content-Type' : type,
            // Tell the client the exact byte count, not the number of visible characters.
            'Content-Length' : Buffer.byteLength(body),
            // Choose the cache policy appropriate for the public asset or current session response.
            'Cache-Control' : cache,
            // Allow read-only public NFT assets to be fetched by display clients.
            'Access-Control-Allow-Origin' : '*',
            'X-Content-Type-Options' : 'nosniff',
            // Constrain what this helper page may load, execute, or embed.
            'Content-Security-Policy' : "default-src 'none'; frame-ancestors 'none'",
        });
        // Finish the HTTP response; HEAD requests deliberately omit the body where handled.
        response.end(request.method === 'HEAD' ? undefined : body);
    };

    try
    {
        // Require the exact loopback Host header; another host is not this local service.
        if (request.headers.host !== `127.0.0.1:${port}`)
        {
            return send(403, 'text/plain; charset=utf-8',
                        'Use the loopback address printed at startup.\n');
        }
        // Route only the supported HTTP method for this endpoint.
        if (!['GET', 'HEAD'].includes(request.method))
        {
            return send(405, 'text/plain; charset=utf-8',
                        'Only read-only GET and HEAD are supported.\n');
        }
        const pathname = new URL(request.url, `http://127.0.0.1:${port}`).pathname;
        // Match an explicit route; arbitrary filesystem paths are not accepted.
        if (pathname === artwork.pathname)
        {
            return send(200, artwork.manifest.media_type, artwork.bytes,
                        'public, max-age=31536000, immutable');
        }
        // Match an explicit route; arbitrary filesystem paths are not accepted.
        if (pathname === '/')
        {
            return send(
                200, 'application/json; charset=utf-8',
                // Serialize the structured data for display, export, or the agreed local wire format.
                JSON.stringify({
                    collection : '/collection.json',
                    artwork : artwork.uri,
                    metadata_example : '/metadata/1.json',
                    mode : 'Local development display only; no authentication or signing service.',
                },
                               null, 2));
        }
        // Accept only the simple numeric token metadata routes supported by this local demo.
        const tokenPath = /^\/metadata\/([1-9][0-9]{0,3})\.json$/.exec(pathname);
        // Match an explicit route; arbitrary filesystem paths are not accepted.
        if (pathname === '/collection.json' || tokenPath)
        {
            // Reload the current manifest for each request so a new export takes effect without restarting.
            const collectionBytes =
                // Read the requested local source or preserved deployment bytes.
                await readFile(new URL('../runtime/nft/collection.json', import.meta.url));
            // Parse the received JSON; its contents still need the checks around this call.
            const collection = JSON.parse(collectionBytes.toString('utf8'));
            // Parse the received JSON; its contents still need the checks around this call.
            const deployment = JSON.parse(
                // Read the requested local source or preserved deployment bytes.
                await readFile(new URL('../runtime/deployment.json', import.meta.url), 'utf8'));
            if (collection.format !== 'ogop-local-license-nft-export-0.1' ||
                // Keep this operation bound to the recorded registry rather than another NFT contract.
                collection.registry !== deployment.registry ||
                // Keep the request inside this deployment's pinned profile and rights domain.
                collection.profile_hash !== deployment.profile_hash ||
                collection.rights_hash !== deployment.rights_hash ||
                collection.artwork_sha256 !== artwork.manifest.sha256 ||
                collection.artwork_uri !== artwork.uri)
            {
                return send(503, 'text/plain; charset=utf-8',
                            'Export the current deployment before viewing metadata.\n');
            }
            if (!tokenPath)
                return send(200, 'application/json; charset=utf-8', collectionBytes);

            // Old exports may remain on disk. Only current, explicitly listed tokens are public.
            // Look up the NFT token in the current export allowlist, not in arbitrary old files.
            const token = collection.tokens.find(item => item.token_id === tokenPath[1]);
            if (!token)
                return send(404, 'text/plain; charset=utf-8',
                            'This token is not in the current NFT export.\n');
            // Read the requested local source or preserved deployment bytes.
            const bytes = await readFile(
                new URL(`../runtime/nft/metadata/${tokenPath[1]}.json`, import.meta.url));
            // Match the exported metadata bytes to the current manifest before serving them.
            if (createHash('sha256').update(bytes).digest('hex') !== token.metadata_sha256)
            {
                return send(503, 'text/plain; charset=utf-8',
                            'Metadata export is incomplete; export it again.\n');
            }
            return send(200, 'application/json; charset=utf-8', bytes);
        }
        return send(404, 'text/plain; charset=utf-8', 'NFT resource not found.\n');
    }
    catch (error)
    {
        // Distinguish a missing local export from another server failure.
        const missing = error.code === 'ENOENT';
        send(missing ? 404 : 500, 'text/plain; charset=utf-8',
             missing ? 'Export the matching minted NFT first with npm run mvp:nft:export.\n'
                     : 'Unable to serve the NFT resource.\n');
    }
});

server.on('error', error => {
    process.stderr.write(`NFT resource server: ${error.message}\n`);
    process.exitCode = 1;
});
// Bind this helper to loopback; it is not a public network service.
server.listen(port, '127.0.0.1', () => {
    process.stdout.write(
        `OGOP NFT artwork: ${artwork.uri}\nMetadata: http://127.0.0.1:${port}/metadata/1.json\n`);
});
// Close owned resources when the process receives this shutdown signal.
process.on('SIGINT', () => server.close());
// Close owned resources when the process receives this shutdown signal.
process.on('SIGTERM', () => server.close());
