// Bấm chiêu ngẫu nhiên thật nhiều xem có lúc nào kẹt không ra chiêu được nữa: trang chạy ở cổng 8123, rồi node thu_ket.js. Mỗi lượt là 400 giây chơi.
// Lỗi 27/12: bấm Xuyên Vân Kiếm lần hai trễ thì mọi nút đánh đều chết. Lượt "trễ" dựng lại đúng cảnh đó.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(), loi = [], luot = [['kiem-tong', true, 1], ['kiem-tong', true, 2], ['kiem-tong', false, 3], ['dan-tong', true, 4], ['nho-mon', true, 5], ['dan-tong', false, 6], ['dao-mon', true, 7]];
  await Promise.all(luot.map(async ([phai, moi, hat]) => {
    const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); p.on('pageerror', e => loi.push(String(e))); await p.goto(process.argv[2] || 'http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di?.canh() && window.KyNang?.du);
    const r = await p.evaluate(async ([phai, moi, hat]) => {
      await Chieu.doi(phai); Chieu.doiBo(moi); let sd = hat * 7919, ket = 0, cu, ra = 0; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, d = Chieu.nom[0], sai = []; Di.ng.x = d.x - 80; Di.ng.y = d.y;
      if (phai === 'kiem-tong') for (let tre = .3; tre < 1.1; tre += .05) { Chieu.BC.xoa(); d.x = d.x0; d.y = d.y0; Di.ng.x = d.x - 90; Di.ng.y = d.y; Chieu.tung(0, 0); for (let i = 0; i < tre * 60; i++) Di.buoc(1 / 60); Chieu.tung(0, 0); for (let i = 0; i < 150; i++) Di.buoc(1 / 60); if (Chieu.BC.dangTung() || !Chieu.tung(4, 0)) sai.push('trễ ' + tre.toFixed(2)); }
      for (let i = 0; i < 60 * 400 && sai.length < 3; i++) {
        if (R() < .12) { const k = Math.floor(R() * 8), t = R(); if (k === 5) Chieu.ne(); else if (k > 5) Chieu.do(k === 6); else if (t < .5) ra += !!Chieu.tung(k); else ra += !!Chieu.tung(k, R() * 6.28, { x: Di.ng.x + R() * 300 - 150, y: Di.ng.y + R() * 150 - 75 }); }
        Di.buoc(1 / 60); const s = Chieu.BC.dangTung(); if (s && s === cu) { if (++ket > 240) { sai.push(`kẹt ở ${s.m0.ten} giây ${s.t.toFixed(2)}`); Chieu.BC.xoa(); ket = 0; } } else { cu = s; ket = 0; } }
      return [ra, sai];
    }, [phai, moi, hat]); console.log(phai, moi ? 'bộ mới' : 'bộ cũ', 'ra chiêu', r[0], 'lần;', r[1].length ? r[1] : 'không kẹt');
  })); console.log('lỗi', loi); await b.close();
})();
