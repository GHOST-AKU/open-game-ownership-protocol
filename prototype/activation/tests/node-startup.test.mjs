// SPDX-License-Identifier: Apache-2.0
// Exercise the actual CLI before Anvil can touch an incomplete Windows bundle.
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {copyFile, mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

async function fixture(t) {
    const folder = await mkdtemp(path.join(tmpdir(), 'ogop-node-startup-'));
    t.after(() => rm(folder, {recursive: true, force: true}));
    const scripts = path.join(folder, 'prototype', 'activation', 'scripts');
    const runtime = path.join(folder, 'prototype', 'activation', 'runtime');
    await mkdir(scripts, {recursive: true});
    await mkdir(runtime);
    for (const name of ['node.mjs', 'chain-state.mjs'])
        await copyFile(new URL('../scripts/' + name, import.meta.url), path.join(scripts, name));
    // Reuse installed dependencies; the temporary runtime stays isolated from every real chain.
    await symlink(fileURLToPath(new URL('../../../node_modules', import.meta.url)),
        path.join(folder, 'node_modules'), 'junction');
    const run = () => spawnSync(process.execPath, [path.join(scripts, 'node.mjs'), '--shop'], {
        encoding: 'utf8', timeout: 10000,
        env: {...process.env, OGOP_ANVIL: path.join(folder, 'anvil-must-not-start')},
    });
    return {runtime, run};
}

test('shop refuses missing deployment before starting Anvil or changing its snapshot', async t => {
    const {runtime, run} = await fixture(t);
    const filename = path.join(runtime, 'shop-chain-state.json');
    const original = '{"player_data":"preserve these exact bytes"}';
    await writeFile(filename, original);
    const result = run();
    assert.equal(result.error, undefined);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /缺少配套 deployment\.json/);
    assert.doesNotMatch(result.stderr, /Install the free Anvil/);
    assert.equal(await readFile(filename, 'utf8'), original);
    assert.deepEqual(await readdir(runtime), ['shop-chain-state.json']);
});

test('shop refuses missing snapshot without creating an empty chain', async t => {
    const {runtime, run} = await fixture(t);
    await writeFile(path.join(runtime, 'deployment.json'), '{}');
    const result = run();
    assert.equal(result.error, undefined);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /缺少配套 shop-chain-state\.json/);
    assert.doesNotMatch(result.stderr, /Install the free Anvil/);
    assert.deepEqual(await readdir(runtime), ['deployment.json']);
});
