// Thử đi thẳng vào từng cột đèn, cột cờ, biển: phải lách qua được, không đứng khựng. Chạy như thu.js.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 844, height: 390 } }); await p.goto('http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di);
  for (const ma of ['thanh', 'lang', 'ruong']) console.log(ma, JSON.stringify(await p.evaluate(async ma => {
    await Di.sangCanh(ma); const c = Di.canh(); c.cua = []; const COT = ['den-da', 'den-duong', 'co-phuon', 'co', 'bien', 'duoc'], cot = {}, ket = []; let n = 0; const phim = (k, t) => dispatchEvent(new KeyboardEvent(t, { code: k }));
    for (const q of c.L.vat) if (COT.includes(q.t)) { const k = q.n ?? q.x; (cot[k] ||= []).push(q); }
    for (const m of Object.values(cot)) { const X = (Math.min(...m.map(q => q.x)) + Math.max(...m.map(q => q.x + q.rong))) / 2, Y = Math.max(...m.map(q => q.c)) - 6;
      for (const [ks, x, y] of [[['KeyD'], 1, 0], [['KeyA'], -1, 0], [['KeyS'], 0, 1], [['KeyW'], 0, -1], [['KeyD', 'KeyS'], .77, .63], [['KeyA', 'KeyW'], -.77, -.63], [['KeyD', 'KeyW'], .77, -.63], [['KeyA', 'KeyS'], -.77, .63]]) {
        const a = X - x * 60, d = Y - y * 60; let thoang = !c.chan(a, d); for (const s of [-45, 45]) for (let i = 0; i <= 130; i += 10) if (c.chan(a + x * i - y * s, d + y * i + x * s * .82)) thoang = false; if (!thoang) continue; // chỉ xét chỗ hai bên cột đều trống
        n++; Di.ng.x = a; Di.ng.y = d; ks.forEach(k => phim(k, 'keydown')); for (let i = 0; i < 70; i++) Di.buoc(.02); ks.forEach(k => phim(k, 'keyup')); const di = (Di.ng.x - a) * x + (Di.ng.y - d) * y; if (di < 110) ket.push([Math.round(X), Math.round(Y), ks.join('+'), Math.round(di)]);
      } }
    return { cot: Object.keys(cot).length, luot: n, ket };
  }, ma)));
  await b.close();
})();
