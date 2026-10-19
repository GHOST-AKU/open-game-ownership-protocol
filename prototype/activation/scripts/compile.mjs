// SPDX-License-Identifier: Apache-2.0
// THE CONTRACT WORKSHOP: turn our Solidity sources into deployment artifacts.
// Compilation writes files only; it does not start a chain or spend test assets.

// Explicit future compilation command; never run automatically on installation.
// Use the filesystem helpers for local assets, exports, or preserved state.
import {readFile, writeFile, mkdir} from 'node:fs/promises';
// Make these declarations available to the module below.
import {createRequire} from 'node:module';
// Make these declarations available to the module below.
import {fileURLToPath} from 'node:url';
// Make these declarations available to the module below.
import path from 'node:path';
// Make these declarations available to the module below.
import solc from 'solc';

const require = createRequire(import.meta.url);
const root = fileURLToPath(new URL('../', import.meta.url));
// Compile our two source contracts; dependencies are resolved separately below.
const names = [ 'ActivationRegistry.sol', 'TestAsset.sol' ];
const sources = Object.fromEntries(await Promise.all(
    names.map(async name => [name, {
                  // Read the requested local source or preserved deployment bytes.
                  content : await readFile(path.join(root, 'contracts', name), 'utf8'),
              }])));
const input = {
    language : 'Solidity',
    sources,
    settings : {
        // Match the hardfork selected by the local Anvil node.
        evmVersion : 'cancun',
        // Use the compiler intermediate-representation pipeline chosen for this contract.
        viaIR : true,
        // Keep the existing optimizer settings so this comment pass changes no build configuration.
        optimizer : {enabled : true, runs : 200},
        outputSelection : {
            '*' : {
                '*' :
                    // Keep the storage-proof layout honest, especially the facts mapping at slot zero.
                    [ 'abi', 'evm.bytecode.object', 'evm.deployedBytecode.object', 'storageLayout' ]
            }
        },
    }
};
// Parse the received JSON; its contents still need the checks around this call.
const output = JSON.parse(solc.compile(JSON.stringify(input), {
    // Make these declarations available to the module below.
    import : name => {
        try
        {
            // Read the requested local source or preserved deployment bytes.
            return {contents : require('node:fs').readFileSync(require.resolve(name), 'utf8')};
        }
        catch
        {
            return {error : `Unresolved import: ${name}`};
        }
    }
}));
// Print compiler diagnostics before deciding whether artifact output is safe.
for (const e of output.errors ?? [])
    process.stderr.write(e.formattedMessage + '\n');
// Stop on compiler errors instead of writing misleading partial artifacts.
if (output.errors?.some(e => e.severity === 'error'))
    process.exit(1);
// Create the output directory if this is the first run.
await mkdir(path.join(root, 'artifacts'), {recursive : true});
for (const name of names)
{
    // Remove the .sol suffix to find the named contract in the compiler output.
    const contractName = name.slice(0, -4);
    const c = output.contracts[name][contractName];
    // Keep the storage-proof layout honest, especially the facts mapping at slot zero.
    if (contractName === 'ActivationRegistry' && c.storageLayout.storage[0]?.label !== 'facts')
        throw new Error('Storage proof layout changed');
    // Serialize the structured data for display, export, or the agreed local wire format.
    await writeFile(path.join(root, 'artifacts', contractName + '.json'), JSON.stringify({
        compiler : solc.version(),
        abi : c.abi,
        bytecode : '0x' + c.evm.bytecode.object,
        runtimeBytecode : '0x' + c.evm.deployedBytecode.object,
        // Keep the storage-proof layout honest, especially the facts mapping at slot zero.
        storageLayout : c.storageLayout,
    },
                                                                                         null, 2) +
                                                                              '\n');
}
process.stdout.write('Contract artifacts written. No deployment was performed.\n');
