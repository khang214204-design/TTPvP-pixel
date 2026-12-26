// node thu.js [thư mục trang] : chụp và soát tràn, đè, nút nhỏ ở các cỡ máy. Cỡ dọc thì khung tự xoay ngang.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/../trang/', T = { html: 'text/html', js: 'text/javascript', png: 'image/png', webp: 'image/webp' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { console.log('thiếu', q.url); r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8134);
  const b = await chromium.launch();
  await Promise.all([[360, 740, 3], [360, 640, 3], [800, 300, 3], [844, 390, 2], [1280, 720, 1], [1920, 1000, 1]].map(async ([w, h, s]) => {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: s, reducedMotion: 'reduce', hasTouch: true })).newPage(), ten = w + 'x' + h;
    p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 300))); p.on('console', m => m.type() === 'error' && !/fonts|ERR_/.test(m.text()) && console.log(m.text()));
    await p.goto('http://localhost:8134/'); await p.waitForSelector('#menu button'); if (h > w) await p.waitForSelector('#xoay', { state: 'detached' });
    const chup = async n => { await p.waitForTimeout(150); await p.screenshot({ path: `/tmp/ttpvp-m-${ten}-${n}.png` });
      const x = await p.evaluate(() => { const q = [...document.querySelectorAll('button,h1,h2,li,.chieu div,.phai p,#ta-nut,#ke-tiep,.tien,.lon b,.lon small,.ten-bac')].filter(e => e.offsetParent && !e.classList.contains('the') && !e.style.opacity), R = e => e.getBoundingClientRect(), t = e => (e.id || e.textContent).slice(0, 30);
        const lo = []; for (const e of q) { const r = R(e); if (r.right > innerWidth + 1 || r.left < -1 || r.top < -1 || r.bottom > innerHeight + 1 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline') lo.push('tràn ' + t(e)); if (e.tagName === 'BUTTON' && (r.height < 43.5 || r.width < 43.5)) lo.push('nhỏ ' + t(e)); }
        for (const e of document.querySelectorAll('#noi-truyen')) if (e.offsetParent && e.scrollHeight > e.clientHeight + 1) lo.push('cuộn ' + (e.scrollHeight - e.clientHeight));
        for (const a of q) for (const c of q) if (a !== c && !a.contains(c) && !c.contains(a)) { const s = R(a), t2 = R(c); if (s.left < t2.right - 1 && t2.left < s.right - 1 && s.top < t2.bottom - 1 && t2.top < s.bottom - 1) lo.push('đè ' + t(a) + ' / ' + t(c)); } return lo; }); if (x.length) console.log(ten, n, x); };
    await chup('1'); await p.click('#n-pvp'); await chup('1b'); await p.click('#vao-chinh'); await p.waitForSelector('#pvp:not([hidden])'); await chup('4'); await p.click('[data-loai="2"]'); await chup('5');
    await p.click('#pvp [data-ve]'); await p.waitForSelector('#chinh:not([hidden])'); await p.click('#n-truyen'); await p.click('#vao-chinh'); await p.waitForSelector('#truyen:not([hidden])'); await chup('2'); for (let i = 0; i < 4; i++) { await p.click('#dot'); await chup('3' + i); }
    await p.click('#truyen [data-ve]'); await p.waitForSelector('#chinh:not([hidden])'); await chup('6'); await p.close();
  }));
  await b.close(); sv.close();
})();
