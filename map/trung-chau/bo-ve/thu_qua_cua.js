// Thử qua cửa thật: đứng gần cửa vài giây cho khu bên kia nạp trước, bước vào cửa, đo tới lúc đi được. Qua lại đủ năm khu, xem toàn cảnh còn đúng. node thu_qua_cua.js [địa chỉ]
const { chromium } = require('playwright'), DC = process.argv[2] || 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2 }), loi = []; let sai = 0; p.on('pageerror', e => loi.push(e.message)); const c = await p.context().newCDPSession(p);
  await p.goto(DC + '#lang'); await p.waitForFunction(() => window.Di?.canh()?.L && window.KyNang?.du, null, { timeout: 60000 }); await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  for (const k of ['ruong', 'thanh', 'kiem', 'thanh', 'ruong', 'lang', 'hang', 'lang']) {
    const r = await p.evaluate(async k => {
      const S = Di.canh(), q = S.cua.find(c => c.canh === k), [a, d, x, y] = q.o, gx = Math.min(Math.max((a + x) / 2, S.gioiHan[0] + 4), S.gioiHan[2] - 4), gy = Math.min(Math.max((d + y) / 2, S.gioiHan[1] + 4), S.gioiHan[3] - 4); Di.ng.x = gx + (gx < S.L.w / 2 ? 400 : -400); Di.ng.y = gy; await new Promise(r => setTimeout(r, 5000));
      if (Di.canh() !== S) return { loi: 'qua cửa sớm' }; const t0 = performance.now(); let cu = t0, dung = 0, chay = true; (function v() { const n = performance.now(); dung = Math.max(dung, n - cu); cu = n; if (chay) requestAnimationFrame(v); })();
      Di.ng.x = gx; Di.ng.y = gy; let t1 = 0; for (let i = 0; i < 400; i++) { await new Promise(r => setTimeout(r, 25)); if (Di.canh().ma === k) { t1 = performance.now(); break; } } await new Promise(r => setTimeout(r, 1500)); chay = false; return { toi: Di.canh().ma, cho: Math.round(t1 - t0), dung: Math.round(dung) };
    }, k); const dat = r.toi === k && r.cho < 900 && r.dung < 500; if (!dat) sai++; console.log(dat ? 'đạt' : 'SAI', 'sang', k, JSON.stringify(r));
  } console.log(sai ? 'SAI ' + sai : 'ĐẠT HẾT', loi); await b.close();
})();
