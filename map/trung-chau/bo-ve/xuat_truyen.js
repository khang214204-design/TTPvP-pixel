// Vẽ sẵn người dùng riêng cho truyện từ bộ Tạo nhân vật: dân làng đứng (nguoi/npc) và Lục Tiểu Mãn lúc đấu tập (nguoi/tap). Trang đi thử đang chạy ở cổng 8123: node xuat_truyen.js
// Người khai báo ở choi/truyen/nguoi.js (NGUOI_TRUYEN, mục ve). Đổi mặt, áo ở đó thì chạy lại file này.
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process'), RA = __dirname + '/../choi/nguoi/';
(async () => {
  fs.mkdirSync(RA + 'tap/tieu-man', { recursive: true }); const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di, null, { timeout: 60000 });
  const r = await p.evaluate(async () => {
    const G = await taoGhep(KHO), D = await taoDi(window.nguonDi), ra = {}, cat = (c, x, y, w, h) => { const t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h); return t.toDataURL().split(',')[1]; };
    for (const [ma, n] of Object.entries(NGUOI_TRUYEN)) if (n.ve && !n.tap) ra['npc/' + ma] = cat(await D.tam(HoiThoai.veNguoi(G, n.ve)), 0, 0, 1248, 176);
    const m = HoiThoai.veNguoi(G, NGUOI_TRUYEN['tieu-man-tap'].ve), H = await D.tamDanh(m); // hàng của tấm đánh: đứng 0, chạy 1, danh1 2, trúng 10
    for (const h of ['xuong', 'ngang', 'len']) for (const [k, hang, so] of [['dung', 0, 6], ['di', 1, 8], ['danh', 2, 6], ['trung', 10, 4]]) ra[`tap/tieu-man/${k}-${h}`] = cat(H[h], 0, hang * 176, so * 208, 176);
    return ra;
  });
  await b.close();
  for (const [f, d] of Object.entries(r)) { fs.writeFileSync(RA + f + '.png', Buffer.from(d, 'base64')); execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]+".png").save(sys.argv[1]+".webp",lossless=True,method=5)', RA + f]); fs.unlinkSync(RA + f + '.png'); }
  const dt = (k, fps, so_khung, lap, them) => ({ fps, so_khung, lap, huong: Object.fromEntries(['xuong', 'ngang', 'len'].map(h => [h, `tieu-man/${k}-${h}.webp`])), ...them });
  fs.writeFileSync(RA + 'tap/quai.json', JSON.stringify({ quai: { 'tieu-man': { dong_tac: { dung: dt('dung', 6, 6, true), di: dt('di', 12, 8, true), danh: dt('danh', 14, 6, false, { khung_trung: 3 }), trung: dt('trung', 10, 4, false), nga: dt('trung', 6, 4, false) } } } }, null, 1)); console.log(Object.keys(r).length, 'hình');
})();
