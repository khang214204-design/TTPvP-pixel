// Vẽ sẵn người qua đường của một khu từ bộ tộc, tóc, áo của màn Tạo nhân vật: node xuat_dan.js thanh (cần playwright, cwebp hoặc Pillow; trang đi thử đang chạy ở cổng 8123).
// Ra choi/nguoi/dan/<khu>.png và .json; mỗi người 8 cột, 6 hàng (đứng, đi; mỗi dáng ba hướng xuống, ngang, lên). Không ghép trong máy người chơi vì mỗi người ghép đủ khung chiếm 10 MB.
const { chromium } = require('playwright'), fs = require('fs'), { execFileSync } = require('child_process'), khu = process.argv[2] || 'thanh', RA = __dirname + '/../choi/nguoi/dan/';
(async () => {
  fs.mkdirSync(RA, { recursive: true }); const b = await chromium.launch(), p = await b.newPage(); await p.goto('http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di);
  const r = await p.evaluate(async khu => {
    const G = await taoGhep(KHO), D = await taoDi(window.nguonDi), hinh = []; let x0 = 208, y0 = 176, x1 = 0, y1 = 0;
    for (const [i, { ve }] of DAN[khu].nguoi.entries()) {
      let h = 97 + i * 7919; const cu = Math.random; Math.random = () => (h = (h * 16807) % 2147483647) / 2147483647; const nen = G.ngauNhien(); Math.random = cu; // phần không ghi thì bốc theo số thứ tự, lần nào chạy cũng ra một người
      const { toc_nguoi, ...con } = ve, c = await D.tam(G.sua({ ...G.doiToc(G.sua({ ...nen, gioi: ve.gioi, tuoi: ve.tuoi }), toc_nguoi), ...con })), d = c.getContext('2d').getImageData(0, 0, 1664, 176 * 6).data;
      for (let y = 0; y < 1056; y++) for (let x = 0; x < 1664; x++) if (d[(y * 1664 + x) * 4 + 3]) { const a = x % 208, e = y % 176; if (a < x0) x0 = a; if (a > x1) x1 = a; if (e < y0) y0 = e; if (e > y1) y1 = e; } hinh.push(c);
    }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, COT = 4, t = document.createElement('canvas'), q = t.getContext('2d'), cho = []; t.width = COT * 8 * w; t.height = Math.ceil(hinh.length / COT) * 6 * h;
    hinh.forEach((c, i) => { const X = i % COT * 8 * w, Y = Math.floor(i / COT) * 6 * h; cho.push([X, Y]); for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) q.drawImage(c, k * 208 + x0, r * 176 + y0, w, h, X + k * w, Y + r * h, w, h); });
    return { khung: [w, h, 104 - x0, 144 - y0], cho, png: t.toDataURL().split(',')[1], co: [t.width, t.height] };
  }, khu);
  fs.writeFileSync(RA + khu + '.png', Buffer.from(r.png, 'base64')); fs.writeFileSync(RA + khu + '.json', JSON.stringify({ khung: r.khung, cho: r.cho })); await b.close();
  execFileSync('python3', ['-c', 'import sys;from PIL import Image;Image.open(sys.argv[1]+".png").save(sys.argv[1]+".webp",lossless=True,method=6)', RA + khu]); fs.unlinkSync(RA + khu + '.png'); console.log(r.khung, r.co, fs.statSync(RA + khu + '.webp').size >> 10, 'KB');
})();
