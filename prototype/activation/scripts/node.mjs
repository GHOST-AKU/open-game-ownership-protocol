// SPDX-License-Identifier: Apache-2.0
// THE PRACTICE CHAIN: start Anvil on this machine and preserve its state.
// This is developer equipment, not a mining requirement for ordinary players.

// Future explicit development command. No mainnet connection or asset purchase.
// Use the filesystem helpers for local assets, exports, or preserved state.
import {mkdir} from 'node:fs/promises';
// Make these declarations available to the module below.
import {fileURLToPath} from 'node:url';
// Make these declarations available to the module below.
import {spawn} from 'node:child_process';
// Make these declarations available to the module below.
import net from 'node:net';
const directory = fileURLToPath(new URL('../runtime/', import.meta.url));
// Create the output directory if this is the first run.
await mkdir(directory, {recursive : true});
const occupied = await new Promise(resolve => {
    // Probe the loopback port before starting a node; leave an existing listener alone.
    const socket = net.connect({host : '127.0.0.1', port : 8545});
    socket.once('connect', () => {
        socket.destroy();
        resolve(true);
    });
    socket.once('error', () => resolve(false));
});
if (occupied)
    throw new Error('Port 8545 already in use; refusing to replace or kill another process.');
// Start the configured Anvil executable with this development profile's fixed options.
const child =
    spawn(process.env.OGOP_ANVIL ?? 'anvil',
          [
              '--host', '127.0.0.1', '--port', '8545', '--chain-id', '31337', '--hardfork',
              'cancun', '--block-time', '1', '--state', directory + 'anvil-state.json',
              '--state-interval', '10', '--preserve-historical-states'
          ],
          {stdio : 'inherit'});
child.on('error', e => {
    process.stderr.write('Install the free Anvil executable or set OGOP_ANVIL. ' + e.message +
                         '\n');
    process.exitCode = 1;
});
child.on('exit', code => { process.exitCode = code ?? 1; });
// Close owned resources when the process receives this shutdown signal.
process.on('SIGINT', () => child.kill('SIGINT'));
// Close owned resources when the process receives this shutdown signal.
process.on('SIGTERM', () => child.kill('SIGTERM'));
