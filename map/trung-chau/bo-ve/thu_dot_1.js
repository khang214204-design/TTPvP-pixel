// Thử lại năm lỗi ChatGPT báo ở kiem-thu/dot-1.md, kèm chuyện người trong khu đều là Nhân tộc. node thu_dot_1.js [địa chỉ] [thư mục ảnh]
const { chromium } = require('playwright'), [DC = 'http://localhost:8123/', ANH = ''] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(), sai = [], loi = [], dung = (d, s) => { console.log(d ? 'đạt' : 'SAI', s); if (!d) sai.push(s); };
  const mo = async (c, khu) => { const p = await c.newPage(); p.on('pageerror', e => loi.push(e.message)); await p.goto(DC + '#' + khu); await p.waitForFunction(k => window.Di?.canh()?.ma === k && Di.canh().nguoiDung && window.KyNang?.du && Chieu.BC, khu, { timeout: 60000 }); await p.waitForTimeout(1200); return p; }, moi = (w = 844, h = 390) => b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true });
  await Promise.all([
    (async () => { // 01: hai thẻ
      const c = await moi(), A = await mo(c, 'thanh'), B = await mo(c, 'thanh'); await A.evaluate(() => { DanhTieng.them('thanh', 500, 0); Do.mua('Thiết Kiếm'); }); await A.waitForTimeout(600); /* người bấm nhanh nhất cũng cách chừng này; sát hơn thì trình duyệt chưa kịp báo sang thẻ kia */ await B.evaluate(() => { DanhTieng.them('thanh', 2, 0); Do.mua('Giày Cỏ'); });
      const xem = p => p.evaluate(() => [DanhTieng.xem('thanh').linhThach, Do.tui()['Thiết Kiếm'], Do.tui()['Giày Cỏ']].join()); await A.waitForTimeout(300); const [x, y] = [await xem(A), await xem(B)]; dung(x === y && x === '302,1,1', `01 hai thẻ cùng ví, cùng túi: ${x} | ${y}`); await A.reload(); await A.waitForFunction(() => window.Do && window.DanhTieng && Chieu.n.tui); dung(await xem(A) === '302,1,1', '01 tải lại vẫn đủ'); await c.close();
    })(),
    (async () => { // 02: thuốc trong rương ẩn
      const c = await moi(), p = await mo(c, 'hang'); await p.evaluate(() => Di.canh().diem.find(d => d[0] === 'ruong-an').lam()); const n = await p.evaluate(() => NutMap.thuoc); await p.reload(); await p.waitForFunction(() => window.NutMap && window.Di?.canh()?.L); dung(n === 5 && await p.evaluate(() => NutMap.thuoc) === 5, '02 rương cho 2 thuốc, tải lại vẫn còn 5'); await c.close();
    })(),
    ...[[800, 360], [667, 375], [667, 320], [844, 390], [1280, 800]].map(async ([w, h]) => { // 03, 05: nút nói chuyện, nút đan
      const c = await moi(w, h), p = await mo(c, 'lang'), r = await p.evaluate(async () => {
        const ra = [], doi = s => new Promise(r => setTimeout(r, s)), hop = e => e.getBoundingClientRect(), v = { ...Do.tui() }; for (const k of Object.keys(Do.MON)) v[k] = 2; Chieu.n.tui = v; Do.luu?.(); ['Hồi Tuyền Đan', 'Ngưng Sương Tán', 'Thanh Lộ Tán'].forEach((t, i) => Do.ganDan(t, i)); const f = Object.keys(Do.MON); Do.macDo(f.find(k => Do.MON[k].loai === 'phu')); Do.macDo(f.find(k => Do.MON[k].o === 'phap-bao')); await doi(300);
        const nut = [...document.querySelectorAll('#di-map .nn, #chieu .nutchieu')].filter(e => e.offsetWidth), tam = nut.map(e => { const o = hop(e); return [o.x + o.width / 2, o.y + o.height / 2, e]; }); let gan = 1e9;
        tam.forEach(([x, y, e], i) => { for (const [a, b, f] of tam.slice(i + 1)) gan = Math.min(gan, Math.hypot(a - x, b - y)); for (let k = 0; k < 16; k++) { const X = x + Math.cos(k * Math.PI / 8) * 21, Y = y + Math.sin(k * Math.PI / 8) * 21, t = document.elementFromPoint(X, Y); if (X < innerWidth && Y < innerHeight && !e.contains(t)) ra.push(`05 ${e.getAttribute('aria-label')} lệch 21 px trúng ${t?.getAttribute('aria-label') || t?.id}`); } }); if (gan < 44) ra.push('05 hai nút cách nhau ' + gan.toFixed(1));
        const n = document.getElementById('noi-chuyen'), can = [...document.querySelectorAll('#theo, #bang-nut button, #mini, #goc-trai, #di-map .nn, #chieu .nutchieu')].filter(e => e.offsetWidth), cho = [[1350, 713], ...Di.canh().nguoiDung.flatMap(q => [[-60, 10], [60, 10], [0, 50], [0, -50]].map(([a, b]) => [q[2] + a, q[3] + b]))]; let so = 0;
        for (const [x, y] of cho) { if (Di.canh().chan(x, y)) continue; Di.ng.x = x; Di.ng.y = y; for (let i = 0; i < 30; i++) Di.buoc(1 / 30); await doi(450); if (n.hidden) continue; so++; const o = hop(n); if (o.x < 0 || o.y < 0 || o.right > innerWidth || o.bottom > innerHeight) ra.push(`03 nút tràn màn ở ${x},${y}`); for (const e of can) { const q = hop(e), a = Math.min(o.right + 8, q.right) - Math.max(o.x - 8, q.x), b = Math.min(o.bottom + 5, q.bottom) - Math.max(o.y - 5, q.y); if (a > 1 && b > 1) ra.push(`03 đứng ${x},${y}: "${n.textContent}" đè ${e.id || e.getAttribute('aria-label')} ${a | 0}x${b | 0}`); } }
        Di.ng.x = 1350; Di.ng.y = 713; for (let i = 0; i < 30; i++) Di.buoc(1 / 30); await doi(600); return { ra, so, gan: gan.toFixed(1) };
      }); if (ANH) await p.screenshot({ path: `${ANH}/dot1-${w}x${h}.png` }); dung(!r.ra.length && r.so > 5, `03, 05 ở ${w}x${h}: thử ${r.so} chỗ đứng, hai nút gần nhất cách ${r.gan} px ${r.ra.slice(0, 6).join('; ')}`); await c.close();
    }),
    ...['lang', 'ruong', 'hang', 'thanh', 'kiem'].map(async ma => { // 04: đi bừa khắp khu, không lúc nào dừng trong chỗ chặn
      const c = await moi(), p = await mo(c, ma), r = await p.evaluate(ma => {
        const S = Di.canh(), ng = Di.ng, ra = [], P = (t, c) => dispatchEvent(new KeyboardEvent(t, { code: c, key: { ArrowRight: 'ArrowRight' }[c] || c })), HU = ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'], qua = S.cua; S.cua = []; let h = 7, so = 0; const ng_ = () => (h = h * 16807 % 2147483647) / 2147483647, [x0, y0, x1, y1] = S.gioiHan;
        const di = (x, y, ph, n) => { ng.x = x; ng.y = y; Di.buoc(0); ph.forEach(k => P('keydown', k)); for (let i = 0; i < n; i++) { Di.buoc(1 / 30); so++; if (S.chan(ng.x, ng.y)) { ra.push(`từ ${x | 0},${y | 0} ${ph} tới ${ng.x.toFixed(1)},${ng.y.toFixed(1)}`); break; } } ph.forEach(k => P('keyup', k)); };
        if (ma === 'lang') di(1644, 1032, ['ArrowRight'], 9); if (ma === 'thanh') di(582, 1296, ['ArrowRight'], 30); const x = ng.x; Object.defineProperty(ng, 'bat', { value: 1, writable: true });
        for (let i = 0; i < 260; i++) { const x = x0 + ng_() * (x1 - x0), y = y0 + ng_() * (y1 - y0), k = ng_() * 4 | 0; if (S.chan(x, y)) continue; di(x, y, ng_() < .5 ? [HU[k]] : [HU[k < 2 ? k : 0], HU[k < 2 ? 2 : k]], 40); } S.cua = qua; return { ra, so, x };
      }, ma); dung(!r.ra.length && r.so > 2000, `04 ${ma}: ${r.so} bước, lọt chỗ chặn ${r.ra.length} ${r.ra.slice(0, 3).join('; ')}`); dung(await p.evaluate(() => Object.values(DAN).every(k => k.nguoi.every(n => n.ve.toc_nguoi === 'nhan'))), ma + ': người qua đường đều là Nhân tộc'); await c.close();
    }),
  ]);
  console.log(sai.length ? 'SAI ' + sai.length : 'ĐẠT HẾT', loi); await b.close(); process.exit(sai.length || loi.length ? 1 : 0);
})();
