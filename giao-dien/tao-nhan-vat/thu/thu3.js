// Chụp mọi thẻ con ở một cỡ máy, rồi các tộc
const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/../trang/', T = { html: 'text/html', js: 'text/javascript', json: 'application/json', png: 'image/png' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8125);
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 740, height: 360 }, deviceScaleFactor: 2.625, reducedMotion: 'reduce' })).newPage();
  p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 300)));
  await p.goto('http://localhost:8125/'); await p.waitForSelector('#noi .o');
  const chup = async n => { await p.waitForTimeout(60); await p.screenshot({ path: `/tmp/ttpvp-v-${n}.png`, scale: 'device' }); };
  let q = 0;
  for (let i = 0; i < 4; i++) { await p.click(`[data-the="${i}"]`); const c = await p.$$eval('[data-con]', e => e.map(x => x.dataset.con)); for (const k of c) { await p.click(`[data-con="${k}"]`); await chup('m' + String(q++).padStart(2, '0')); } }
  await p.click('[data-the="0"]'); await p.click('[data-con="toc_nguoi"]'); for (let i = 0; i < 12; i++) { await p.click(`#noi [data-i="${i}"]`); await chup('t' + String(i).padStart(2, '0')); }
  await b.close(); sv.close();
})();
