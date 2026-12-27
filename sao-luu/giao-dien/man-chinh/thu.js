const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/ra/', T = { html: 'text/html', js: 'text/javascript', png: 'image/png' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8131);
  const b = await chromium.launch();
  for (const [w, h, s] of [[390, 780, 2], [360, 640, 3], [844, 390, 2], [1280, 720, 1]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: s, reducedMotion: 'reduce' })).newPage();
    p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 300))); p.on('console', m => m.type() === 'error' && !/fonts|ERR_/.test(m.text()) && console.log(m.text()));
    await p.goto('http://localhost:8131/'); await p.waitForSelector('#tai', { state: 'detached' });
    const chup = async n => { await p.waitForTimeout(120); await p.screenshot({ path: `/tmp/ref/h-${w}-${n}.png` });
      const x = await p.evaluate(() => [...document.querySelectorAll('button,h1,h2,.viec div,.chieu div')].filter(e => e.offsetParent && !e.classList.contains('the') && !e.style.opacity).filter(e => { const r = e.getBoundingClientRect(), n = e.closest('.noi'); return r.right > innerWidth + 1 || r.left < -1 || !n && r.bottom > innerHeight + 1 || e.scrollWidth > e.clientWidth + 1; }).map(e => e.id || e.textContent)); if (x.length) console.log(w, n, 'tràn', x);
      const cu = await p.evaluate(() => [...document.querySelectorAll('.noi')].filter(e => e.offsetParent && e.scrollHeight > e.clientHeight + 1).map(e => e.scrollHeight - e.clientHeight)); if (cu.length) console.log(w, n, 'phải cuộn', cu); };
    await chup('1'); await p.click('#n-truyen', { position: { x: 100, y: 200 } }); await p.waitForSelector('#dot'); await chup('2'); await p.click('#dot'); await chup('3');
    await p.click('#truyen [data-ve]'); await p.waitForSelector('#n-pvp'); await p.click('#n-pvp', { position: { x: 150, y: 200 } }); await p.waitForSelector('#tim'); await chup('4'); await p.close();
  }
  await b.close(); sv.close();
})();
