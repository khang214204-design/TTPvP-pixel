// Thử trang đi trong Làng: cd ../choi && python3 -m http.server 8123, rồi node thu.js (cần playwright). Ảnh chụp ra anh/.
require('fs').mkdirSync('anh', { recursive: true });
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), loi = [], ra = {};
  const mo = async o => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => loi.push(String(e))); p.on('console', m => m.type() === 'error' && loi.push(m.text())); await p.goto('http://localhost:8123/'); await p.waitForFunction(() => window.Lang, null, { timeout: 20000 }); return p; };
  const dat = (p, f, h, x, y, toan) => p.evaluate(([h, x, y, toan]) => { Buoi.h = h; if (x) { Lang.ng.x = x * 1; Lang.ng.y = y * 1; } Lang.datToan(!!toan); for (let i = 0; i < 60; i++) Lang.buoc(.02); Buoi.h = h; }, [h, x, y, toan]).then(() => p.waitForTimeout(200)).then(() => p.screenshot({ path: 'anh/' + f + '.jpg', type: 'jpeg', quality: 88 }));
  const vt = p => p.evaluate(() => [Math.round(Lang.ng.x), Math.round(Lang.ng.y), +Buoi.h.toFixed(2)]);
  const keo = async (p, a, c, ms) => { const s = await p.context().newCDPSession(p), t = (type, q) => s.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] }); await t('touchStart', a); await t('touchMove', c); await p.waitForTimeout(ms); const r = await vt(p); await t('touchEnd'); return r; };
  await Promise.all([(async () => {
    const p = await mo({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    await dat(p, 'a1', 10); await dat(p, 'a2', 17.6, 1010, 390); await dat(p, 'a3', 22, 2240, 720); await dat(p, 'a4', 6, 555, 500); await dat(p, 'a5', 22, 2230, 1240);
    ra.loang = await p.evaluate(() => { const S = 9, c = Lang.canh(), L = c.L, W = Math.ceil(L.w / S), H = Math.ceil(L.h / S), seen = new Uint8Array(W * H), k = 1, q = [[Math.round(1386 / S), Math.round(1010 / S)]]; seen[q[0][1] * W + q[0][0]] = 1; while (q.length) { const [a, b] = q.pop(); for (const [e, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + e, y = b + d; if (x < 0 || y < 0 || x >= W || y >= H || seen[y * W + x] || c.chan(x * S, y * S)) continue; seen[y * W + x] = 1; q.push([x, y]); } } const co = (x, y) => !!seen[Math.round(y * k / S) * W + Math.round(x * k / S)];
      const v = document.createElement('canvas'); v.width = W; v.height = H; const g = v.getContext('2d'), d = g.createImageData(W, H); seen.forEach((s, i) => d.data.set(s ? [90, 255, 90, 255] : [200, 30, 30, 255], i * 4)); g.putImageData(d, 0, 0); window.ban = v.toDataURL();
      return { nha: co(555, 700), truong: co(2240, 690), thuoc: co(655, 1260), san: co(2230, 1240), cong: co(1384, 150), dong: co(2760, 890), ga: co(440, 350), sauNha: co(555, 500) }; });
    require('fs').writeFileSync('anh/loang.png', Buffer.from((await p.evaluate(() => ban)).split(',')[1], 'base64'));
    ra.fps = await p.evaluate(() => new Promise(r => { Buoi.h = 19; let n = 0, t0 = performance.now(); (function f() { n++ < 90 ? requestAnimationFrame(f) : r((90000 / (performance.now() - t0)).toFixed(1)); })(); }));
    ra.msMoiKhung = await p.evaluate(() => { const t = performance.now(); for (let i = 0; i < 60; i++) Lang.ve(0); return ((performance.now() - t) / 60).toFixed(2); });
  })(), (async () => {
    const p = await mo({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, hasTouch: true, isMobile: true }); ra.cham = [await vt(p), await keo(p, [200, 250], [200, 310], 600), await keo(p, [200, 250], [200, 190], 600)];
    await p.locator('#buoi button').nth(3).tap(); await p.waitForTimeout(3600); ra.dem = [await vt(p), await p.locator('#tenbuoi').innerText()]; await p.screenshot({ path: 'anh/doc.jpg', type: 'jpeg' });
  })(), (async () => {
    const p = await mo({ viewport: { width: 1366, height: 768 } }); const a = await vt(p); await p.keyboard.down('KeyD'); await p.waitForTimeout(700); await p.keyboard.up('KeyD'); ra.phim = [a, await vt(p)]; await dat(p, 'p1', 6, 0, 0, 1); await dat(p, 'p2', 18.8, 0, 0, 1);
  })()]);
  console.log(JSON.stringify(ra), 'loi', loi); await b.close();
})();
