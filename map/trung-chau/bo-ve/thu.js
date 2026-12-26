// Thử trang đi trong Trung Châu: cd ../choi && python3 -m http.server 8123, rồi node thu.js (cần playwright). Ảnh chụp ra ../ma-ve/anh/.
const ANH = __dirname + '/../ma-ve/anh/'; require('fs').mkdirSync(ANH, { recursive: true });
const { chromium } = require('playwright');
// chỗ phải tới được trong mỗi khu, và chỗ phải bị chặn
const DIEM = {
  lang: { tu: [1386, 1010], toi: { nha: [555, 700], truong: [2240, 690], thuoc: [655, 1260], san: [2230, 1240], cong: [1384, 120], dong: [2740, 890], sauNha: [555, 500] }, chan: { gieng: [1386, 878] } },
  thanh: { tu: [1040, 860], toi: { veRuong: [60, 380], cong: [1910, 560], ben: [260, 930], cho: [1330, 1290], phai: [2900, 1780], sauQuan: [1000, 330], duoi: [500, 1700] }, chan: { ho: [300, 800], quan: [1150, 555], nhaTro: [2260, 1100], ngoaiThanh: [2700, 400] } },
  ruong: { tu: [1606, 1640], toi: { veLang: [1606, 1780], choi: [500, 1700], baiDuoi: [2190, 1470], baiGiua: [800, 990], baiTren: [2420, 300], thuoc: [2420, 1000], cau: [2910, 1486], thanh: [3170, 1486], tayMac: [30, 1342], nhoMon: [1455, 66], ruongNuoc: [440, 480], luaChin: [950, 200], luaNon: [1700, 1300] }, chan: { song: [2950, 700], tuong: [1000, 610], thac: [2939, 340] } },
};
(async () => {
  const b = await chromium.launch(), loi = [], ra = {};
  const mo = async o => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => loi.push(String(e))); p.on('console', m => m.type() === 'error' && loi.push(m.text())); await p.goto('http://localhost:8123/'); await p.waitForFunction(() => window.Di, null, { timeout: 20000 }); return p; };
  const dat = (p, f, h, x, y, toan) => p.evaluate(([h, x, y, toan]) => { Buoi.h = h; if (x) { Di.ng.x = x; Di.ng.y = y; } Di.datToan(!!toan); for (let i = 0; i < 60; i++) Di.buoc(.02); Buoi.h = h; }, [h, x, y, toan]).then(() => p.waitForTimeout(200)).then(() => p.screenshot({ path: ANH + f + '.jpg', type: 'jpeg', quality: 88 }));
  const vt = p => p.evaluate(() => [Di.canh().ma, Math.round(Di.ng.x), Math.round(Di.ng.y)]);
  const loang = (p, D) => p.evaluate(D => { const S = 8, c = Di.canh(), L = c.L, W = Math.ceil(L.w / S), H = Math.ceil(L.h / S), seen = new Uint8Array(W * H), q = [D.tu.map(v => Math.round(v / S))]; seen[q[0][1] * W + q[0][0]] = 1; while (q.length) { const [a, b] = q.pop(); for (const [e, d] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = a + e, y = b + d; if (x < 0 || y < 0 || x >= W || y >= H || seen[y * W + x] || c.chan(x * S, y * S)) continue; seen[y * W + x] = 1; q.push([x, y]); } } const co = ([x, y]) => !!seen[Math.round(y / S) * W + Math.round(x / S)], sai = [];
    for (const [k, v] of Object.entries(D.toi)) if (!co(v)) sai.push('không tới được ' + k); for (const [k, v] of Object.entries(D.chan)) if (co(v)) sai.push('đi xuyên ' + k); return sai.length ? sai : 'đủ'; }, D);
  const keo = async (p, a, c, ms) => { const s = await p.context().newCDPSession(p), t = (type, q) => s.send('Input.dispatchTouchEvent', { type, touchPoints: q ? [{ x: q[0], y: q[1] }] : [] }); await t('touchStart', a); await t('touchMove', c); await p.waitForTimeout(ms); const r = await vt(p); await t('touchEnd'); return r; };
  const ms = p => p.evaluate(() => { const t = performance.now(); for (let i = 0; i < 60; i++) Di.ve(0); return +((performance.now() - t) / 60).toFixed(2); });
  await Promise.all([(async () => {
    const p = await mo({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    ra.thanh = await loang(p, DIEM.thanh); await dat(p, 't1', 10, 1040, 860); await dat(p, 't2', 17.6, 1000, 330); await dat(p, 't3', 22, 1240, 1290); await dat(p, 't4', 6, 330, 965); await dat(p, 't5', 11, 1860, 640); await dat(p, 't6', 12, 980, 740); ra.msThanh = await ms(p);
    await p.evaluate(() => Di.sangCanh('ruong')); ra.ruong = await loang(p, DIEM.ruong);
    await dat(p, 'r1', 10, 800, 990); await dat(p, 'r2', 17.6, 2360, 1010); await dat(p, 'r3', 22, 520, 1700); await dat(p, 'r4', 6, 2800, 1486); await dat(p, 'r5', 11, 950, 230); await dat(p, 'r6', 12, 440, 480); await dat(p, 'r7', 13, 2700, 330);
    ra.fps = await p.evaluate(() => new Promise(r => { Buoi.h = 19; let n = 0, t0 = performance.now(); (function f() { n++ < 90 ? requestAnimationFrame(f) : r((90000 / (performance.now() - t0)).toFixed(1)); })(); })); ra.msRuong = await ms(p);
    await p.evaluate(() => Di.sangCanh('thanh')); await p.locator('#khu').tap(); await p.waitForFunction(() => Di.canh().ma === 'lang'); await p.waitForTimeout(500); ra.lang = await loang(p, DIEM.lang); await dat(p, 'l1', 10, 1386, 1010); await dat(p, 'l2', 22, 2240, 720); ra.msLang = await ms(p);
  })(), (async () => {
    const p = await mo({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, hasTouch: true, isMobile: true }); ra.cham = [await vt(p), await keo(p, [200, 250], [200, 310], 600), await keo(p, [200, 250], [200, 190], 600)];
    ra.ao = await p.evaluate(async () => { const r = []; for (const [m, t] of Chung.AO) { document.getElementById('ao').click(); await new Promise(k => setTimeout(k, 60)); r.push(Di.ng.ao); } return new Set(r).size; });
    await p.locator('#buoi button').nth(3).tap(); await p.waitForTimeout(3600); ra.dem = await p.locator('#tenbuoi').innerText(); await p.screenshot({ path: ANH + 'doc.jpg', type: 'jpeg' });
  })(), (async () => { // đi bộ qua lại hai khu bằng phím
    const p = await mo({ viewport: { width: 1366, height: 768 } }), giu = async (k, dk) => { await p.keyboard.down(k); await p.waitForFunction(dk, null, { timeout: 15000 }); await p.keyboard.up(k); await p.waitForTimeout(500); };
    await dat(p, 'p4', 10, 0, 0, 1); await dat(p, 'p5', 22, 0, 0, 1); await p.evaluate(() => { Di.datToan(false); Di.ng.x = 140; Di.ng.y = 390; }); ra.diBo = [await vt(p)]; await giu('KeyA', () => Di.canh().ma === 'ruong'); ra.diBo.push(await vt(p)); await giu('KeyD', () => Di.canh().ma === 'thanh'); ra.diBo.push(await vt(p)); await p.evaluate(() => Di.sangCanh('ruong')); ra.diBo.push(await vt(p)); await giu('KeyS', () => Di.canh().ma === 'lang'); ra.diBo.push(await vt(p)); await giu('KeyW', () => Di.canh().ma === 'ruong'); ra.diBo.push(await vt(p)); await p.keyboard.down('KeyW'); await p.waitForTimeout(700); await p.keyboard.up('KeyW'); ra.diBo.push(await vt(p));
    await dat(p, 'p1', 10, 0, 0, 1); await dat(p, 'p2', 17.8, 0, 0, 1); await dat(p, 'p3', 22, 0, 0, 1);
  })()]);
  console.log(JSON.stringify(ra), 'loi', loi); await b.close();
})();
