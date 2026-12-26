const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/../trang/', T = { html: 'text/html', js: 'text/javascript', json: 'application/json', png: 'image/png' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8123);
  const b = await chromium.launch();
  for (const [w, h, s] of [[360, 740, 2], [640, 360, 2], [844, 390, 2], [1280, 720, 1]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: s, reducedMotion: 'reduce' })).newPage();
    p.on('pageerror', e => console.log('LỖI', e.message)); p.on('console', m => m.type() === 'error' && console.log('console', m.text().slice(0, 150)));
    await p.goto('http://localhost:8123/'); await p.waitForSelector('#noi .o'); await p.waitForSelector('#xoay', { state: 'detached' });
    const chup = async n => { await p.waitForTimeout(80); await p.screenshot({ path: `/tmp/ttpvp-t-${w}x${h}-${n}.png` });
      const t = await p.evaluate(() => [...document.querySelectorAll('button,h1,#ten')].filter(e => e.offsetParent && !e.closest('#noi,#con,#ao')).filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < 0 || e.scrollWidth > e.clientWidth + 1 || (e.tagName === 'BUTTON' && Math.min(e.offsetWidth, e.offsetHeight) < 40); }).map(e => e.id || e.textContent)); if (t.length) console.log(w, n, 'tràn', t); };
    const ch = process.argv[2] ? JSON.parse(process.argv[2]) : [[0, 0], [0, 2], [1, 0], [2, 1], [2, 2], [3, 0], [3, 1]];
    for (const [i, j] of ch) { await p.click(`[data-the="${i}"]`); await p.click(`#con button >> nth=${j}`); await chup(`${i}${j}`); }
    await p.click('#tiep'); await p.click('#goi'); await chup('ten'); await p.close();
  }
  await b.close(); sv.close();
})();
