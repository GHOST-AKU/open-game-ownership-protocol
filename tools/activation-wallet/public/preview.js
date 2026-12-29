// SPDX-License-Identifier: Apache-2.0
// Only the desktop bridge and paired gateway supply the live wallet controllers.
const store = document.body.classList.contains('store');
const byId = id => document.getElementById(id);
for (const control of document.querySelectorAll('button, input, select, textarea')) control.disabled = true;
for (const guide of document.querySelectorAll('.mobile-guide, .language-control, .network-name')) guide.hidden = true;

byId('wallet').options[0].textContent = '预览模式 · 钱包未连接';
byId('status').textContent = store
    ? '这是只读预览。请从本地商店服务打开会话链接，连接钱包后购买。'
    : '这是只读预览。请在桌面游戏中发起验证，再打开游戏提供的会话链接。';
if (!store) byId('phase').textContent = '连接钱包';
const link = document.createElement('a');
link.href = store ? './confirmation.html' : './shop.html';
link.textContent = store ? '预览设备验证页 →' : '预览商店页 →';
link.className = 'preview-link';
document.querySelector('.topbar-inner').append(link);
