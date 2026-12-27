const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/ra/', T = { html: 'text/html', js: 'text/javascript', png: 'image/png' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8133);
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, hasTouch: true })).newPage();
  p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 300))); await p.goto('http://localhost:8133/'); await p.waitForSelector('#tai', { state: 'detached' });
  for (let i = 0; i < 4; i++) { await p.waitForTimeout(1500); await p.screenshot({ path: `/tmp/ref/c${i}.png` }); }
  console.log('khung/giây', await p.evaluate(() => new Promise(o => { let n = 0, a = performance.now(); const g = CanvasRenderingContext2D.prototype, c = g.setTransform; g.setTransform = function (...x) { n++; return c.apply(this, x); }; setTimeout(() => o(Math.round(n / 2 / (performance.now() - a) * 1000)), 2000); })));
  await p.tap('#n-truyen'); await p.waitForSelector('#truyen:not([hidden])'); await p.mouse.move(200, 300); await p.mouse.down(); await p.mouse.move(320, 330, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(100); await p.screenshot({ path: '/tmp/ref/c4.png' });
  for (let i = 0; i < 4; i++) await p.tap('#dot'); await p.waitForTimeout(600); console.log(await p.textContent('#ke-tiep'), await p.textContent('#dot')); await p.reload(); await p.waitForSelector('#tai', { state: 'detached' }); console.log(await p.textContent('#duoi'), await p.textContent('#ten')); await p.tap('#n-pvp'); await p.waitForTimeout(500); await p.tap('[data-loai="1"]'); console.log(await p.textContent('#tim')); await p.keyboard.press('Escape'); await p.waitForTimeout(400); console.log(await p.isVisible('#n-pvp'));
  await b.close(); sv.close();
})();
