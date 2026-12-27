// Thử màn Tông môn: node thu.js [thư mục ảnh]. Bấm đủ 16 phái, gia nhập, học hết chiêu, đổi phái rồi quay lại.
const { chromium } = require('playwright'), RA = process.argv[2] || '/tmp', T = 'file://' + require('path').resolve(__dirname, '../trang/index.html');
(async () => {
  const b = await chromium.launch(), loi = [], sai = [];
  await Promise.all([[844, 390], [667, 375], [1366, 768], [390, 844]].map(async ([width, height]) => {
    const p = await (await b.newContext({ viewport: { width, height }, hasTouch: true })).newPage(), co = `${width}x${height} `, dung = (d, s) => d || sai.push(co + s); p.on('pageerror', e => loi.push(String(e))); await p.goto(T); await p.waitForTimeout(400); await p.screenshot({ path: `${RA}/tm-${width}.png` });
    const m = p.locator('.moc'), chan = () => p.locator('#chan').innerText(); dung(await m.count() === 16, 'thiếu sơn môn');
    for (let i = 0; i < 16; i++) { await m.nth(i).tap(); const r = await p.evaluate(() => [document.querySelector('h2').textContent, document.querySelector('.moc[aria-pressed=true] b').textContent, document.querySelectorAll('.chieu li').length, document.querySelectorAll('.vai-tro li').length, document.querySelector('#chan').getBoundingClientRect().height]); dung(r[0] === r[1] && (r[2] === 4 || r[3] > 0), 'phái ' + i + ' ' + r); }
    await m.nth(0).tap(); await p.locator('#chan .nut').tap(); dung((await p.locator('#dang').innerText()).includes('Kiếm tông'), 'không vào được phái');
    for (let i = 0; i < 5; i++) await p.locator('#chan .nut').tap(); for (let i = 0; i < 3; i++) await p.locator('.hoc:enabled').first().tap(); dung(await p.locator('.da').count() === 4, 'chưa học đủ'); await p.screenshot({ path: `${RA}/tm-${width}-hoc.png` });
    await m.nth(2).tap(); await p.locator('#chan .nut').tap(); await p.screenshot({ path: `${RA}/tm-${width}-doi.png` }); await p.locator('#chan .nut').tap(); dung((await p.locator('#dang').innerText()).includes('Đạo môn') && await p.locator('.da').count() === 1, 'đổi phái sai');
    await m.nth(0).tap(); await p.locator('#chan .nut').tap(); await p.locator('#chan .nut').tap(); dung(await p.locator('.da').count() === 4, 'về phái cũ mất chiêu'); dung((await p.locator('#tien').innerText()).startsWith('20 '), 'trừ linh thạch sai');
    const t = await p.evaluate(() => { const r = [...document.querySelectorAll('.moc')].map(e => e.getBoundingClientRect()), d = []; r.forEach((a, i) => { if (Math.min(a.width, a.height) < 43) d.push('nhỏ ' + i); r.forEach((c, j) => { if (j > i && a.left < c.right - 3 && c.left < a.right - 3 && a.top < c.bottom - 3 && c.top < a.bottom - 3) d.push(`đè ${i},${j}`); }); }); const v = document.getElementById('khung').getBoundingClientRect(); r.forEach((a, i) => { if (a.left < v.left || a.top < v.top || a.right > v.right || a.bottom > v.bottom) d.push('ra ngoài ' + i); }); return d; }); dung(!t.length, t.join('; '));
  })); console.log(sai.length ? sai : 'Đạt hết', 'lỗi', loi); await b.close();
})();
