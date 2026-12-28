// Thử tự nhắm: trang chạy ở cổng 8123, rồi node thu_nham.js [địa chỉ]. Ảnh ra ../ma-ve/anh/nham-*.png.
const { chromium } = require('playwright'), ANH = __dirname + '/../ma-ve/anh/'; require('fs').mkdirSync(ANH, { recursive: true });
(async () => {
  const b = await chromium.launch(), sai = [], loi = [], dung = (d, s) => { console.log(d ? 'đạt' : 'SAI', s); d || sai.push(s); };
  const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true }), p = await c.newPage(); p.on('pageerror', e => loi.push(String(e.stack || e).slice(0, 300))); await p.goto(process.argv[2] || 'http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di?.canh() && window.Chieu?.BC && KyNang.du);
  await p.evaluate(async () => { await Di.sangCanh('lang'); await Chieu.doi('kiem-tong'); const cu = Chieu.BC.tung; Chieu.BC.tung = (f, k, n, a, d) => { window.ra = { k, a, d }; return cu(f, k, n, a, d); }; });
  // dat: đặt địch quanh người theo [góc độ, số ô]; nhìn về hướng nào
  const dat = (ds, goc = 0, can = [0, 0]) => p.evaluate(([ds, goc, can]) => { const B = Chieu.BC, n = Chieu.n, ng = Di.ng; B.xoa(); n.khoa = false; n.dt = null; n.tang = 9; ng.x = 1800; ng.y = 1640; Chieu.nom.forEach((d, i) => { const v = ds[i]; d.buoc = null; d.hien = v ? 1 : 0; d.yen = 0; d.gay = false; if (v) { const a = v[0] * Math.PI / 180; d.x = d.x0 = ng.x + Math.cos(a) * v[1] * 52; d.y = d.y0 = ng.y + Math.sin(a) * v[1] * 26; } else d.x = d.x0 = 99999; }); n.goc = goc * Math.PI / 180; ng.can = can; window.ra = null; }, [ds, goc, can]);
  const nham = () => p.evaluate(() => { const m = Chieu.muc; return m ? Chieu.nom.indexOf(m) : -1; }), do_ = a => Math.round(a * 180 / Math.PI), kq = () => p.evaluate(() => window.ra);
  const bam = async (k, dx = 0, dy = 0, lau = 60, anh) => { const h = await p.locator('#chieu .nutchieu').nth(k).boundingBox(), x = h.x + h.width / 2, y = h.y + h.height / 2; await p.mouse.move(x, y); await p.mouse.down(); if (dx || dy) await p.mouse.move(x + dx, y + dy, { steps: 4 }); await p.waitForTimeout(lau); if (anh) await p.screenshot({ path: ANH + anh }); await p.mouse.up(); await p.waitForTimeout(60); return kq(); };
  await p.evaluate(() => { Chieu.doiO(0, 'kiem_thanh_quang'); Chieu.doiO(1, 'kiem_lac_tinh'); });
  await dat([[180, 2]], 0); let r = await bam(0); dung(r && Math.abs(do_(r.a)) > 176, 'địch sau lưng 2 ô: chạm là quay lại bắn ' + do_(r?.a));
  await dat([[180, 2]], 0); r = await bam(0, 20, 14); dung(r && Math.abs(do_(r.a)) > 176, 'ngón tay trượt 24 px vẫn tự nhắm ' + do_(r?.a));
  await dat([[-60, 2.5]], 0); r = await bam(1, -18, 10, 400, 'nham-giu.png'); dung(r?.d && Math.hypot(r.d.x - 1800 - Math.cos(-Math.PI / 3) * 130, r.d.y - 1640 - Math.sin(-Math.PI / 3) * 65) < 14, 'chiêu vùng rơi đúng chân địch');
  await dat([[180, 2]], 0); r = await bam(0, 70, 0); dung(r && Math.abs(do_(r.a)) < 5, 'kéo xa thì vẫn nhắm tay được ' + do_(r?.a));
  await dat([[12, 4]], 90); r = await bam(0, 70, 0); dung(r && Math.abs(do_(r.a) - 12) < 3, 'kéo gần đúng thì hút vào địch ' + do_(r?.a));
  await dat([[40, 4]], 90); r = await bam(0, 70, 0); dung(r && Math.abs(do_(r.a)) < 5, 'kéo lệch nhiều thì không hút ' + do_(r?.a));
  await dat([], 30); r = await bam(0); dung(r && Math.abs(do_(r.a) - 30) < 3, 'không có ai thì bắn theo hướng nhìn ' + do_(r?.a));
  await dat([[180, 2.2], [0, 2.4]], 0); await p.waitForTimeout(120); dung(await nham() === 1, 'hai kẻ gần bằng nhau: chọn kẻ trước mặt');
  await dat([[180, 1], [0, 5]], 0); await p.waitForTimeout(120); dung(await nham() === 0, 'kẻ sát lưng vẫn hơn kẻ ở xa trước mặt'); await p.screenshot({ path: ANH + 'nham-vong.png' });
  await dat([[90, 2.6], [0, 2.5]], 45); await p.waitForTimeout(120); const a = await nham(); await p.evaluate(a => { const d = Chieu.nom[a]; d.y = d.y0 += 3; d.x = d.x0 += 5; }, a); await p.waitForTimeout(120); dung(await nham() === a, 'đang nhắm ai thì giữ người đó');
  await dat([[180, 2]], 0); await p.evaluate(() => { const n = document.querySelectorAll('#chieu .nutchieu')[0], v = n.getBoundingClientRect(), x = v.x + v.width / 2, y = v.y + v.height / 2, g = (t, x, y) => n.dispatchEvent(new PointerEvent(t, { pointerId: 5, clientX: x, clientY: y, bubbles: true })); g('pointerdown', x, y); g('pointermove', x + 70, y); g('pointermove', x + 6, y); g('pointerup', x + 6, y); }); r = await kq(); dung(r && Math.abs(do_(r.a)) > 176, 'kéo ra rồi kéo về thì lại tự nhắm ' + do_(r?.a));
  console.log(sai.length ? sai : 'Đạt hết', 'lỗi', loi); await b.close();
})();
