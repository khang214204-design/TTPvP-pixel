// Thử cỡ giao diện lúc đi trên map: nút nhìn nhỏ nhưng vùng chạm vẫn từ 44 px, không nút nào cướp chỗ nút khác, chữ từ 12 px. node thu_giao_dien.js [thư mục ảnh] [địa chỉ]
const { chromium } = require('playwright'), RA = process.argv[2] || '/tmp', DC = process.argv[3] || 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(), sai = [], loi = [];
  for (const [w, h] of [[844, 390], [740, 360], [667, 375], [915, 412], [1280, 800]]) {
    const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: w < 1000 })).newPage(); p.on('pageerror', e => loi.push(e.message));
    await p.goto(DC + '#lang'); await p.waitForFunction(() => window.Di?.canh()?.L && window.KyNang?.du && document.querySelector('.nutchieu')); await p.waitForTimeout(6500);
    const r = await p.evaluate(() => {
      const ra = [], hien = e => e.offsetParent && getComputedStyle(e).visibility !== 'hidden', nut = [...document.querySelectorAll('#di-map button, #chieu button.nutchieu')].filter(hien);
      for (const n of nut) { const o = n.getBoundingClientRect(), x = o.x + o.width / 2, y = o.y + o.height / 2, ten = n.id || n.className, la = (a, c) => { const X = x + a, Y = y + c; if (X < 0 || Y < 0 || X >= innerWidth || Y >= innerHeight) return true; const e = document.elementFromPoint(X, Y); return e === n || n.contains(e); }; for (const [a, c] of [[21, 0], [-21, 0], [0, 21], [0, -21], [0, 0]]) if (!la(a, c)) { ra.push(`${ten} chạm hụt ở ${a},${c}: ${document.elementFromPoint(x + a, y + c)?.id || document.elementFromPoint(x + a, y + c)?.className}`); } }
      for (const e of document.querySelectorAll('#di-map *')) if (hien(e) && !e.closest('svg,kbd') && [...e.childNodes].some(q => q.nodeType === 3 && q.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12) ra.push('chữ nhỏ ' + (e.id || e.className || e.tagName));
      const c = document.querySelector('#mini').getBoundingClientRect(), d = document.querySelector('.nutchieu.dt').getBoundingClientRect(); return { ra, mini: Math.round(c.height / innerHeight * 100), danh: Math.round(d.height / innerHeight * 100) };
    });
    await p.screenshot({ path: `${RA}/gd-${w}.png` }); console.log(w + 'x' + h, 'mini map', r.mini + '%', 'nút đánh', r.danh + '%', r.ra.length ? r.ra : 'đạt'); sai.push(...r.ra); await p.close();
  }
  console.log(sai.length ? 'SAI ' + sai.length : 'ĐẠT HẾT', loi); await b.close();
})();
