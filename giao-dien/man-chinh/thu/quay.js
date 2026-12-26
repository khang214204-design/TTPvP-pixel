// Chụp từng nhịp chuyển cảnh: node quay.js <truyen|pvp> <di|ve> <rộng> <cao> <tệp ra> [mốc giây...]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/../trang/', T = { html: 'text/html', js: 'text/javascript', png: 'image/png', webp: 'image/webp' }, [, , phan, huong, w, h, ra, ...moc] = process.argv;
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(0);
  const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: +w, height: +h } })).newPage(); p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 400)));
  // đồng hồ giả: mỗi lần gọi __di(ms) thì chạy đúng bấy nhiêu
  await p.addInitScript(() => { let t = 1000, q = []; performance.now = () => t; window.requestAnimationFrame = f => q.push(f); window.cancelAnimationFrame = () => {}; window.__di = ms => { for (let i = 0; i < ms; i += 16) { t += 16; const a = q; q = []; a.forEach(f => f(t)); } }; });
  await p.goto(`http://localhost:${sv.address().port}/`); await p.waitForSelector('#tai', { state: 'detached' });
  await p.addStyleTag({ content: '*,*::before{transition:none!important}' });
  const di = ms => p.evaluate(ms => __di(ms), ms); if (phan === 'pvp') { await p.click('#n-pvp'); await di(1000); }
  await p.click('#vao-chinh'); if (huong === 've') { await di(2300); await p.click(`#${phan} [data-ve]`); }
  let t = 0; for (const m of moc) { await di(m * 1000 - t); t = m * 1000; await p.screenshot({ path: `${ra}-${m}.png` }); }
  await b.close(); sv.close();
})();
