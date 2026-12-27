// node do.js : máy chậm 6 lần, mạng 4G chậm: bao lâu thì hiện, lúc tự đi trên map có mượt không
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), D = __dirname + '/../trang/', T = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8145);
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true })).newPage(), c = await p.context().newCDPSession(p);
  await c.send('Emulation.setCPUThrottlingRate', { rate: 6 }); await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 });
  const t = Date.now(); await p.goto('http://localhost:8145/#viec', { waitUntil: 'commit' }); await p.waitForSelector('#ma button'); console.log('hiện sau', Date.now() - t, 'ms'); await p.waitForFunction(() => [...document.images].every(i => i.complete)); console.log('đủ hình sau', Date.now() - t, 'ms'); await p.click('#di'); await p.waitForSelector('.di'); console.log('ra map sau', Date.now() - t, 'ms');
  await p.waitForTimeout(700); const d = await p.evaluate(() => new Promise(r => { const a = []; let c = performance.now(); const f = n => { a.push(n - c); c = n; a.length < 120 ? requestAnimationFrame(f) : r(a); }; requestAnimationFrame(f); })); d.sort((a, b) => a - b); console.log('khung hình giữa', d[60].toFixed(0), '95%', d[114].toFixed(0), 'lâu nhất', d[119].toFixed(0), 'ms');
  await b.close(); sv.close();
})();
