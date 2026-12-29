// Hình hiệu ứng Hỏa, Thủy (ChatGPT vẽ, PR #42), dùng chung cho cháy, dập và ghép chiêu. Tấm giao-dien/he.webp do bo-ve/gop_giao_dien.py xếp: mỗi hàng một dải, ô 64, chân ở hàng 58.
// ve: vẽ một khung ngay lúc này, trả về false khi dải đã hết. tha: thả một hiệu ứng chạy một lượt trên map, đứng chung hàng trước sau với đồ vật.
window.HinhHe = (() => {
  const HANG = { 'lua-bat': [0, 6, 12], 'lua-chay': [1, 8, 12, 1], 'than-khoi': [2, 6, 8], 'nuoc-te': [3, 6, 15], 'hoi-nuoc': [4, 6, 10], 'uot-nhe': [5, 4, 4, 1], 'ngung-thuy': [6, 8, 12] }, GIUA = new Set(['uot-nhe', 'ngung-thuy']), tron = Math.round; let im = null, ds = [];
  Chung.anh('giao-dien/he.webp').then(i => { im = i; }).catch(console.error);
  function ve(g, ten, t, x, y, k = 1, cao = 1) { const [h, n, f, lap] = HANG[ten]; let i = Math.floor(Math.max(0, t) * f); if (lap) i = Chung.it ? 0 : i % n; else if (i >= n) return false; if (im) { const w = tron(64 * k), H = tron(64 * k * cao); g.drawImage(im, i * 64, h * 64, 64, 64, tron(x - w / 2), tron(y - H * (GIUA.has(ten) ? .5 : 58 / 64)), w, H); } return true; }
  const lau = ten => HANG[ten][1] / HANG[ten][2];
  function tha(ten, x, y, c = y, k = 1) { if (ds.length < 40) ds.push({ ten, x, y, c, k, t: 0 }); }
  function buoc(dt) { ds = ds.filter(e => (e.t += dt) < lau(e.ten)); }
  const vat = trong => ds.filter(e => trong(e.x, e.y - 24, 80 * e.k)).map(e => ({ c: e.c + .6, x: e.x - 32 * e.k, y: e.y - 58 * e.k, rong: 64 * e.k, cao: 64 * e.k, tuVe(q) { q.globalAlpha = 1; ve(q, e.ten, e.t, e.x, e.y, e.k); } }));
  return { ve, tha, buoc, vat, lau, xoa() { ds = []; }, get so() { return ds.length; }, get san() { return !!im; } };
})();
