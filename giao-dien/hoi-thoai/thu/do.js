// node do.js : đo trên máy giả lập chậm 6 lần, mạng 4G chậm: lúc hiện ra, nhịp khung hình khi đang nói và lúc hiện câu trả lời
const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/../trang/', T = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8142);
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true })).newPage(), c = await p.context().newCDPSession(p);
  await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8 * 2.5, uploadThroughput: 9e4 }); await c.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  const t = Date.now(); await p.goto('http://localhost:8142/'); await p.waitForSelector('#moi:not([hidden])'); console.log('hiện sau', ((Date.now() - t) / 1000).toFixed(1), 'giây');
  const do_ = async (ten, ms) => { const q = await p.evaluate(ms => new Promise(r => { const a = []; let c = performance.now(), e = c + ms; const f = t => { a.push(t - c); c = t; t < e ? requestAnimationFrame(f) : r(a.slice(1).sort((x, y) => x - y)); }; requestAnimationFrame(f); }), ms); console.log(ten, 'giữa', q[q.length >> 1].toFixed(0), '95%', q[Math.floor(q.length * .95)].toFixed(0), 'lâu nhất', q.at(-1).toFixed(0)); };
  await do_('đứng yên', 3000); await p.tap('#moi'); await do_('mở hội thoại', 2500); await p.tap('#n-qua'); await do_('hiện câu trả lời', 1500); await p.tap('#chon button'); await do_('đổi người nói', 2000);
  await b.close(); sv.close();
})();
