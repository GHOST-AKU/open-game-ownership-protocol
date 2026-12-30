// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import vm from 'node:vm';
import {servedPage} from '../served-page.mjs';

const resources = html => [...html.matchAll(/(?:src|srcset|href)="([^"#]+)"/g)].map(m => m[1]);

for (const [name, moduleName] of [['shop.html','shop-page.mjs'], ['confirmation.html','page.mjs']]) {
    test(name + ' resolves from disk and uses a read-only preview without a wallet', async () => {
        const file = new URL('../public/' + name, import.meta.url);
        const html = await readFile(file, 'utf8');
        const paths = resources(html);
        assert.ok(paths.includes('./style.css'));
        assert.ok(paths.includes('./preview.js'));
        assert.equal(paths.filter(p => /\.m?js$/.test(p)).length, 1);
        for (const path of paths) {
            const asset = new URL(path, file);
            assert.equal(asset.protocol, 'file:');
            assert.ok((await readFile(asset)).length > 0, path);
        }

        const controls = [{}], status = {}, links = [];
        const node = () => ({
            append() {}, replaceChildren(button) { this.firstElementChild = button; },
            setAttribute() {}, addEventListener(event, fn) { this[event] = fn; }
        });
        const steps = name === 'shop.html' ? 3 : 4;
        const rail = {children: Array.from({length: steps}, node)};
        const elements = {status, wallet: {options: [{}]}, 'checkout-rail': rail, 'wizard-progress': rail};
        const document = {
            body: {classList: {contains: c => c === 'store' && name === 'shop.html'}},
            querySelectorAll: s => s.startsWith('button') ? controls : [],
            getElementById: id => elements[id] ??= node(),
            createElement: node,
            querySelector: () => ({append: link => links.push(link)})
        };
        vm.runInNewContext(await readFile(new URL('./preview.js',file),'utf8'), {document});
        const last = name === 'shop.html' ? 'payment' : 'outcome';
        assert.equal(elements[last].hidden, true);
        rail.children.at(-1).firstElementChild.click();
        assert.equal(elements[last].hidden, false);
        assert.equal(elements[name === 'shop.html' ? 'wallet-section' : 'wallet-stage'].hidden, true);
        assert.equal(controls[0].disabled, true);
        assert.match(status.textContent, /只读预览/);
        assert.equal(links[0].href, name === 'shop.html' ? './confirmation.html' : './shop.html');

        const served = servedPage(name, html);
        assert.ok(served.includes('type="module" src="/' + moduleName + '"'));
        assert.doesNotMatch(served, /preview\.js|\.\.\//);
        assert.ok(resources(served).every(path => path.startsWith('/')));
        if (name === 'shop.html') assert.ok(served.includes('src="/shop-cover.png"'));
    });
}
