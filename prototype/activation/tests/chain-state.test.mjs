// SPDX-License-Identifier: Apache-2.0
// Keep the player's accounts and purchases while repairing Anvil's duplicate block-zero entries.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtemp, readFile, readdir, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {keccak256} from 'viem';

const original = JSON.parse(await readFile(new URL('./fixtures/original-genesis.json', import.meta.url), 'utf8'));
const registry = '0x1111111111111111111111111111111111111111';
const deployment = {registry, genesis_hash: '0xc7583c5fbe6a647ef85788147dae76bfa549dc0670e3fc76c9c6c69ec8022e9c',
    code_hash: keccak256('0x6000')};

test('restart repair preserves player state and pins the original genesis', async t => {
    const module = await import('../scripts/chain-state.mjs').catch(error => {
        if (error.code === 'ERR_MODULE_NOT_FOUND') return {};
        throw error;
    });
    assert.equal(typeof module.prepareChainState, 'function', 'the startup path needs a state-preserving genesis repair');
    const {prepareChainState} = module;
    const folder = await mkdtemp(path.join(tmpdir(), 'ogop-chain-state-'));
    t.after(() => rm(folder, {recursive: true, force: true}));
    const filename = path.join(folder, 'state.json');
    const foreign = structuredClone(original);
    foreign.header.timestamp = '0x6ad728cc';
    const later = {header: {number: '0x1'}, transactions: ['existing-player-purchase']};
    const snapshot = {block: {number: '0x1'}, accounts: {[registry]: {code: '0x6000', balance: '0x384', storage: {slot: 'license'}}},
        best_block_number: '0x1', blocks: [foreign, later, original, original],
        transactions: ['purchase', 'activation'], historical_states: {saved: 'keep'}};
    const bytes = JSON.stringify(snapshot);
    await writeFile(filename, bytes);
    const prepared = await prepareChainState(filename, deployment);
    assert.equal(prepared.timestamp, BigInt(original.header.timestamp).toString());
    assert.equal(prepared.removed, 2);
    assert.equal(await readFile(prepared.backup, 'utf8'), bytes);
    const repaired = JSON.parse(await readFile(filename, 'utf8'));
    assert.deepEqual(repaired, {...snapshot, blocks: [later, original]});
    const sameBytes = await readFile(filename, 'utf8');
    const again = await prepareChainState(filename, deployment);
    assert.equal(again.backup, null);
    assert.equal(await readFile(filename, 'utf8'), sameBytes);
    const names = await readdir(folder);
    assert.equal(names.length, 2, 'one original backup and one repaired live state');
    for (const [label, changed] of [
        ['missing original genesis', {...snapshot, blocks: [foreign, later]}],
        ['wrong contract', {...snapshot, accounts: {[registry]: {code: '0x6001'}}}],
        ['unsupported snapshot', {...snapshot, blocks: undefined}],
    ]) {
        const input = JSON.stringify(changed);
        await writeFile(filename, input);
        await assert.rejects(prepareChainState(filename, deployment), undefined, label);
        assert.equal(await readFile(filename, 'utf8'), input, label + ' must not change the file');
        assert.deepEqual(await readdir(folder), names, label + ' must not create repair files');
    }
});
