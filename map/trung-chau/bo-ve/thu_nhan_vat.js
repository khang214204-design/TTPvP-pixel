// Thử bảng Thông tin nhân vật, mục Công pháp: trang chạy ở cổng 8123, rồi node thu_nhan_vat.js [địa chỉ]. Ảnh ra ../ma-ve/anh/nv-*.png.
const { chromium } = require('playwright'), ANH = __dirname + '/../ma-ve/anh/';
(async () => {
  const b = await chromium.launch(), sai = [], loi = [];
  await Promise.all([[844, 390], [667, 375], [1366, 768], [390, 844]].map(async ([width, height]) => {
    const p = await (await b.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true })).newPage(), dung = (d, s) => d || sai.push(`${width}x${height} ${s}`); p.on('pageerror', e => loi.push(String(e)));
    await p.goto(process.argv[2] || 'http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di?.canh() && window.KyNang?.du);
    for (const f of ['kiem-tong', 'dan-tong', 'nho-mon', 'dao-mon']) {
      await p.evaluate(async f => { await Di.sangCanh('lang'); await Chieu.doi(f); }, f); await p.waitForTimeout(400); await p.locator('#m-nguoi').tap(); await p.locator('#nhan-vat [data-the="cong-phap"]').tap(); dung(await p.locator('#nhan-vat').isVisible(), 'không mở được');
      dung(await p.locator('#nhan-vat .nc').count() >= 4, 'thiếu chiêu'); await p.locator('[data-con=chung]').tap(); const n = p.locator('#nhan-vat .ds button'); dung(await n.count() === 3, 'thiếu mục Chung');
      for (let i = 0; i < 3; i++) { await n.nth(i).tap(); const r = await p.evaluate(() => { const h = document.querySelector('#nhan-vat .hop'), k = document.getElementById('khung').getBoundingClientRect(), v = h.getBoundingClientRect(); return [document.querySelector('#nhan-vat p').textContent.length > 10, h.scrollHeight <= h.clientHeight + 1 && v.top >= k.top && v.bottom <= k.bottom && v.left >= k.left && v.right <= k.right, /undefined|null|NaN/.test(h.textContent)]; }); dung(r[0] && r[1] && !r[2], `${f} chiêu ${i}: ${r}`); if (i === 1) await p.screenshot({ path: `${ANH}nv-${width}-${f}.png` }); }
      await p.locator('#nhan-vat .dong').tap(); dung(await p.locator('#nhan-vat').isHidden(), 'không đóng được');
    }
    dung(await p.evaluate(() => { const c = document.querySelector('.nutchieu.c1'), r = c.getBoundingClientRect(); c.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9, clientX: r.x + 9, clientY: r.y + 9, bubbles: true })); return document.querySelector('#chieu .loi').textContent === Chieu.BC.PHAI['dao-mon'].chieu[0].ten; }), 'giữ nút vẫn hiện miêu tả');
  })); console.log(sai.length ? sai : 'Đạt hết', 'lỗi', loi); await b.close();
})();
