// node di.js : đi thử trên map như người chơi. Đi dọc đường lớn bằng phím, và đứng thử sau từng cột xem có bị chặn hay không. Ảnh ở /tmp/ttpvp-di-*.png
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), D = __dirname + '/../trang/', T = { html: 'text/html', js: 'text/javascript', css: 'text/css', webp: 'image/webp' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8146);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }); p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 500))); await p.goto('http://localhost:8146/#viec'); await p.waitForSelector('#ma button'); await p.click('#di'); await p.waitForSelector('.di');
  const cho = () => p.evaluate(() => thuMap().slice(0, 2).map(Math.round)), chup = n => p.screenshot({ path: `/tmp/ttpvp-di-${n}.png` }), dat = (x, y) => p.evaluate(([x, y]) => { const n = thuMap.nguoi; n.x = x; n.y = y; }, [x, y]);
  await p.waitForSelector('#noi-chuyen:not([hidden])'); const dau = await cho();
  // đúng đường trong clip: từ tửu quán đi chéo xuống quảng trường
  let truoc = dau, ket = 0; for (const [k, ms] of [[['s'], 500], [['d', 's'], 700], [['d', 's'], 700], [['d', 's'], 700], [['d'], 600], [['d', 's'], 700], [['d', 's'], 700]]) { for (const x of k) await p.keyboard.down(x); await p.waitForTimeout(ms); for (const x of k) await p.keyboard.up(x); const c = await cho(); console.log(k.join('+'), c, Math.round(Math.hypot(c[0] - truoc[0], c[1] - truoc[1]))); truoc = c; await chup('duong-' + ++ket); }
  // sau lưng các cột: mỗi chỗ phải đứng được và đi ngang qua được
  const r = await p.evaluate(() => { const K = KHU_THANH, C = K.canh, tr = (x, y) => K.luoi[Math.floor((y - C.y) / K.o)]?.[Math.floor((x - C.x) / K.o)] === '.', COT = [[1172, 645], [1395, 953], [1695, 955], [1740, 1310], [1740, 1078], [1918, 1400], [2175, 1090], [2175, 1310]]; return COT.map(([x, y]) => [x, y, ...[-30, -50, -80].map(d => tr(x, y + d) ? 'đi được' : 'chặn')].join(' ')); }); console.log(r.join('\n'));
  let i = 0; for (const [x, y] of [[1740, 1275], [1740, 1045], [2175, 1270], [1100, 1010], [1930, 1010], [1560, 1230]]) { await dat(x, y); await p.waitForTimeout(900); await chup('sau-' + ++i); }
  await b.close(); sv.close();
})();
