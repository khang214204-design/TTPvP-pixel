// Thử trang đi trong Làng: cd ../choi && python3 -m http.server 8123, rồi node thu.js (cần playwright). Ảnh chụp ra anh/.
require('fs').mkdirSync('anh', { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), loi = [], ra = {};
  const mo = async o => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => loi.push(String(e))); p.on('console', m => m.type() === 'error' && loi.push(m.text())); await p.goto('http://localhost:8123/'); await p.waitForFunction(() => window.Lang, null, { timeout: 20000 }); await p.evaluate(() => CANH.anh.xong()); return p; };
  const dat = (p, f, h, x, y, toan) => p.evaluate(([h, x, y, toan]) => { Buoi.h = h; if (x) { Lang.ng.x = x * 1.792; Lang.ng.y = y * 1.792; } Lang.datToan(!!toan); for (let i = 0; i < 60; i++) Lang.buoc(.02); Buoi.h = h; }, [h, x, y, toan]).then(() => p.waitForTimeout(200)).then(() => p.screenshot({ path: 'anh/' + f + '.jpg', type: 'jpeg', quality: 88 }));
  const vt = p => p.evaluate(() => [Math.round(Lang.ng.x), Math.round(Lang.ng.y), +Buoi.h.toFixed(2)]);
  const keo = async (p, a, c, ms) => { const s = await p.context().newCDPSession(p), t = (type, q) => s.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] }); await t('touchStart', a); await t('touchMove', c); await p.waitForTimeout(ms); const r = await vt(p); await t('touchEnd'); return r; };
  await Promise.all([(async () => {
    const p = await mo({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    await dat(p, 'a1', 10); await dat(p, 'a2', 17.6, 700, 295); await dat(p, 'a3', 22, 1437, 480); await dat(p, 'a4', 6, 1097, 395); await dat(p, 'a5', 22, 430, 690); await dat(p, 'a6', 22, 1330, 700); await dat(p, 'a7', 10, 890, 205); await dat(p, 'a8', 18.8, 600, 380);
    ra.loang = await p.evaluate(() => { const S = 9, c = Lang.canh(), L = c.L, W = Math.ceil(L.w / S), H = Math.ceil(L.h / S), seen = new Uint8Array(W * H), k = 1.792, q = [[Math.round(891 * k / S), Math.round(704 * k / S)]]; seen[q[0][1] * W + q[0][0]] = 1; while (q.length) { const [a, b] = q.pop(); for (const [e, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + e, y = b + d; if (x < 0 || y < 0 || x >= W || y >= H || seen[y * W + x] || c.chan(x * S, y * S)) continue; seen[y * W + x] = 1; q.push([x, y]); } } const co = (x, y) => !!seen[Math.round(y * k / S) * W + Math.round(x * k / S)];
      const v = document.createElement('canvas'); v.width = W; v.height = H; const g = v.getContext('2d'), d = g.createImageData(W, H); seen.forEach((s, i) => d.data.set(s ? [90, 255, 90, 255] : [200, 30, 30, 255], i * 4)); g.putImageData(d, 0, 0); window.ban = v.toDataURL();
      return { nha: co(357, 485), truong: co(1437, 480), thuoc: co(430, 845), san: co(1430, 820), cong: co(890, 40), dong: co(1770, 620), ga: co(300, 255), sauNha: co(357, 320), duoiPhai: co(1300, 935), bo: co(300, 690) }; });
    require('fs').writeFileSync('anh/loang.png', Buffer.from((await p.evaluate(() => ban)).split(',')[1], 'base64'));
    ra.fps = await p.evaluate(() => new Promise(r => { Buoi.h = 19; let n = 0, t0 = performance.now(); (function f() { n++ < 90 ? requestAnimationFrame(f) : r((90000 / (performance.now() - t0)).toFixed(1)); })(); }));
    ra.msMoiKhung = await p.evaluate(() => { const t = performance.now(); for (let i = 0; i < 60; i++) Lang.ve(0); return ((performance.now() - t) / 60).toFixed(2); });
  })(), (async () => {
    const p = await mo({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, hasTouch: true, isMobile: true }); ra.cham = [await vt(p), await keo(p, [200, 250], [200, 310], 600), await keo(p, [200, 250], [200, 190], 600)];
    await p.locator('#buoi button').nth(3).tap(); await p.waitForTimeout(3600); ra.dem = [await vt(p), await p.locator('#tenbuoi').innerText()]; await p.screenshot({ path: 'anh/doc.jpg', type: 'jpeg' });
    await p.locator('#canh').tap(); await p.waitForTimeout(1500); ra.canh = await p.locator('#canh').innerText(); await p.screenshot({ path: 'anh/doc2.jpg', type: 'jpeg' }); await p.locator('#canh').tap(); await p.waitForTimeout(500); ra.canh2 = await p.locator('#canh').innerText();
  })(), (async () => {
    const p = await mo({ viewport: { width: 1366, height: 768 } }); const a = await vt(p); await p.keyboard.down('KeyD'); await p.waitForTimeout(700); await p.keyboard.up('KeyD'); ra.phim = [a, await vt(p)]; await dat(p, 'p1', 6, 0, 0, 1); await dat(p, 'p2', 18.8, 0, 0, 1);
  })()]);
  console.log(JSON.stringify(ra), 'loi', loi); await b.close();
})();
