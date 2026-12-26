// Nền nghiêng: giả cảm biến của điện thoại, kéo tay, chuột; đo thời gian vẽ khi máy lắc liên tục.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/../trang/', T = { html: 'text/html', js: 'text/javascript', webp: 'image/webp' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8139);
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2.6, hasTouch: true, isMobile: true })).newPage(); p.on('pageerror', e => console.log('LỖI', e.message));
  await p.goto('http://localhost:8139/'); await p.waitForSelector('#menu button'); await p.waitForTimeout(3200); const c = await p.context().newCDPSession(p);
  const o = (beta, gamma) => p.evaluate(([beta, gamma]) => dispatchEvent(new DeviceOrientationEvent('deviceorientation', { beta, gamma })), [beta, gamma]);
  await o(0, -45); await p.waitForTimeout(300); await p.screenshot({ path: '/tmp/ttpvp-n1.png' }); await o(18, -45); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/ttpvp-n2.png' }); await o(-18, -60); await p.waitForTimeout(600); await p.screenshot({ path: '/tmp/ttpvp-n3.png' });
  await c.send('Emulation.setCPUThrottlingRate', { rate: 6 }); const r = p.evaluate(() => new Promise(o => { const a = []; let t = performance.now(), d = t; const f = n => { a.push(n - t); t = n; n - d < 2500 ? requestAnimationFrame(f) : o(a.slice(1).sort((x, y) => x - y)); }; requestAnimationFrame(f); })); for (let i = 0; i < 40; i++) { await o(Math.sin(i / 3) * 18, -45); await p.waitForTimeout(50); } const a = await r; console.log('lắc liên tục, máy chậm 6 lần: giữa', a[a.length >> 1].toFixed(0), 'ms, 95%', a[a.length * .95 | 0].toFixed(0), 'ms');
  await b.close(); sv.close();
})();
