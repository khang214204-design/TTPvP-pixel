const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/ra/', T = { html: 'text/html', js: 'text/javascript', png: 'image/png' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8132);
  const b = await chromium.launch();
  await Promise.all([[390, 780, 2], [360, 640, 3], [844, 390, 2], [1280, 720, 1]].map(async ([w, h, s]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: s, reducedMotion: 'reduce' })).newPage();
    p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 300))); p.on('console', m => m.type() === 'error' && !/fonts|ERR_/.test(m.text()) && console.log(m.text()));
    await p.goto('http://localhost:8132/'); await p.waitForSelector('#tai', { state: 'detached' });
    const chup = async n => { await p.waitForTimeout(150); await p.screenshot({ path: `/tmp/ref/k-${w}-${n}.png` });
      const x = await p.evaluate(() => { const q = [...document.querySelectorAll('button,h1,h2,li,.chieu div,.duoi p,#ten')].filter(e => e.offsetParent && !e.classList.contains('the') && !e.style.opacity), R = e => e.getBoundingClientRect();
        const lo = []; for (const e of q) { const r = R(e); if (r.right > innerWidth + 1 || r.left < -1 || r.top < -1 || r.bottom > innerHeight + 1 || e.scrollWidth > e.clientWidth + 1) lo.push('tràn ' + (e.id || e.textContent)); if (e.tagName === 'BUTTON' && (r.height < 43.5 || r.width < 43.5)) lo.push('nhỏ ' + (e.id || e.textContent)); }
        const bt = [...q, ...document.querySelectorAll('.ten-bac')].filter(e => e.offsetParent); for (const a of bt) for (const c of bt) if (a !== c && !a.contains(c) && !c.contains(a)) { const s = R(a), t = R(c); if (s.left < t.right - 1 && t.left < s.right - 1 && s.top < t.bottom - 1 && t.top < s.bottom - 1) lo.push('đè ' + (a.id || a.textContent) + ' / ' + (c.id || c.textContent)); } return lo; }); if (x.length) console.log(w, n, x); };
    await chup('1'); await p.click('#n-truyen'); await p.waitForSelector('#truyen:not([hidden])'); await chup('2'); await p.click('#dot'); await chup('3'); for (let i = 0; i < 3; i++) { await p.click('#dot'); await chup('3' + i); }
    await p.click('#truyen [data-ve]'); await p.waitForSelector('#chinh:not([hidden])'); await p.click('#n-pvp'); await p.waitForSelector('#pvp:not([hidden])'); await chup('4'); await p.close();
  }));
  await b.close(); sv.close();
})();
