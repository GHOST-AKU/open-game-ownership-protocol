// SPDX-License-Identifier: Apache-2.0
// The same templates work directly from disk. HTTP uses the bridge's fixed
// asset routes (including the checked artwork) and session-aware modules.
export function servedPage(name, html) {
    const shop = name === 'shop.html';
    if (!shop && name !== 'confirmation.html') throw new Error('Unknown wallet page');
    const controller = shop ? '/shop-page.mjs' : '/page.mjs';
    return html
        .replace('<script defer src="./preview.js"></script>', `<script type="module" src="${controller}"></script>`)
        .replaceAll('href="./style.css"', 'href="/style.css"')
        .replaceAll('href="./shop.css"', 'href="/shop.css"')
        .replaceAll('../../../brand/ogop-cover-logo.svg', shop ? '/shop-logo-static.svg' : '/verify-logo.svg')
        .replaceAll('../../../brand/motion/SVG/02-Hard-Drop.svg', '/shop-logo.svg')
        .replaceAll('../../../prototype/activation/assets/nft/block-garden.png', '/shop-cover.png');
}
