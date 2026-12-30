// SPDX-License-Identifier: Apache-2.0
// Only the desktop bridge and paired gateway supply the live wallet controllers.
const store = document.body.classList.contains('store');
const byId = id => document.getElementById(id);
for (const control of document.querySelectorAll('button, input, select, textarea')) control.disabled = true;
for (const guide of document.querySelectorAll('.mobile-guide, .language-control, .network-name')) guide.hidden = true;

byId('wallet').options[0].textContent = '预览模式 · 钱包未连接';
byId('status').textContent = '只读预览 · 点击步骤切换';
if (!store) byId('phase').textContent = '连接钱包';
const link = document.createElement('a');
link.href = store ? './confirmation.html' : './shop.html';
link.textContent = store ? '预览设备验证页 →' : '预览商店页 →';
link.className = 'preview-link';
document.querySelector('.topbar-inner').append(link);


// Let readers inspect each step without creating a session, receipt or signature.
const pages = store ? ['wallet-section', 'funding', 'payment'] :
    ['wallet-stage', 'license-stage', 'sign-stage', 'outcome'];
const rail = byId(store ? 'checkout-rail' : 'wizard-progress');
const titles = store ? ['连接钱包', '准备测试币', '确认购买'] :
    ['连接钱包', '选择游戏许可', '确认设备授权', '等待游戏核验'];
function previewStep(index) {
    pages.forEach((id, i) => {
        byId(id).hidden = i !== index;
        const item = rail.children[i];
        item.className = i === index ? 'current' : i < index ? 'done' : '';
        item.firstElementChild.setAttribute('aria-pressed', String(i === index));
    });
    if (!store) byId('phase').textContent = titles[index];
}
Array.from(rail.children).forEach((item, index) => {
    const control = document.createElement('button');
    control.textContent = titles[index];
    control.addEventListener('click', () => previewStep(index));
    item.replaceChildren(control);
});
if (store) {
    byId('funds').hidden = false;
    byId('refresh').hidden = true;
    byId('license-summary').textContent = '本地测试许可。每份最多授权 5 台设备，授权最长 30 天，单次离线最长 24 小时。';
    byId('buy').textContent = '确认购买 · 100 DEV';
} else {
    byId('grant-license').textContent = 'OGOP Blocks / 示例许可';
    byId('grant-owner').textContent = '示例账户';
    byId('grant-device').textContent = '由桌面游戏提供';
    byId('grant-expiry').textContent = '由授权请求指定';
    byId('grant').textContent = '预览未接收设备请求。';
    byId('outcome-text').textContent = '等待桌面游戏返回核验结果';
    const sample = document.createElement('option');
    sample.textContent = 'OGOP Blocks / 示例许可';
    byId('licenses').append(sample);
}

previewStep(0);
