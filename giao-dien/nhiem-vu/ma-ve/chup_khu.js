// Chụp một khu của trang đi thử thành hình thu nhỏ cho mini map và cảnh nền cho màn thử.
// node chup_khu.js <thư mục map/trung-chau/choi> [mã khu]  ->  ../trang/hinh/mini-<khu>.webp, ../trang/khu-<khu>.js ; khu thanh thêm canh-thanh.webp, sau-thanh (vật nào đứng trước) và lưới chỗ nào đi được
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), D = process.argv[2].replace(/\/$/, '') + '/', MA = process.argv[3] || 'thanh', RA = __dirname + '/../trang/';
const T = { html: 'text/html', js: 'text/javascript', json: 'application/json', webp: 'image/webp', css: 'text/css', woff2: 'font/woff2' };
const CANH = { x: 500, y: 330, w: 2100, h: 1240 }; // phần thành đủ chứa các đường đi thử
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8143);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); await p.goto('http://localhost:8143/'); await p.waitForFunction(() => window.Di && document.getElementById('tai').hidden);
  const o = await p.evaluate(async ([MA, C]) => {
    await Di.sangCanh(MA); Buoi.h = 10; const S = Di.canh(), { ng } = Di, L = S.L, bd = [ng.x, ng.y], chup = async (x, y, w, h, z, q) => { const c = Object.assign(document.createElement('canvas'), { width: Math.round(w * z), height: Math.round(h * z) }), g = c.getContext('2d', { alpha: false }); S.ve({ g, VW: c.width, VH: c.height, z, cx: x, cy: y, W: w, H: h, tg: 1, toan: true, dt: 0 }); return [c, q]; };
    ng.x = ng.y = -900; await new Promise(r => setTimeout(r, 300)); ng.x = ng.y = -900;
    const [n] = await chup(0, 0, L.w, L.h, 1), nho = Object.assign(document.createElement('canvas'), { width: L.w / 4, height: L.h / 4 }), q = nho.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(n, 0, 0, nho.width, nho.height);
    const kq = { mini: nho.toDataURL('image/webp', .85), khu: { ten: S.ten, w: L.w, h: L.h, noi: S.noi.map(([t, x, y]) => [t, Math.round(x), Math.round(y)]), cong: S.loiRa.map(([x, y, , t]) => [t.split(/[:(]/)[0].trim(), Math.round(x), Math.round(y)]), nguoi: (S.nguoi || []).map(([, t, x, y]) => [t, Math.round(x), Math.round(y)]), batDau: bd.map(Math.round) } };
    if (MA === 'thanh') {
      kq.canh = (await chup(C.x, C.y, C.w, C.h, 1))[0].toDataURL('image/webp', .78); const O = 8, sau = new Uint16Array(C.w * C.h), do_ = await Chung.anh('ve/thanh/do.webp'); // O: cỡ ô của lưới đi được, chỉ lấy đúng chỗ chân bị chặn
      kq.khu.o = O; kq.khu.luoi = Array.from({ length: C.h / O }, (_, j) => Array.from({ length: Math.floor(C.w / O) }, (_, k) => S.chan(C.x + k * O + O / 2, C.y + j * O + O / 2) ? '#' : '.').join(''));
      // sau: mỗi điểm của cảnh ghi hàng chân của vật đứng trước nhất ở đó, để người đi ra sau thì bị che đúng chỗ
      for (const v of L.vat.slice().sort((a, b) => a.c - b.c)) {
        const x = Math.round(v.x), y = Math.round(v.y), w = v.rong, h = v.cao; if (!w || x + w <= C.x || x >= C.x + C.w || y + h <= C.y || y >= C.y + C.h) continue; const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), q = c.getContext('2d', { willReadFrequently: true });
        if (v.tuVe) { q.translate(-x, -y); v.tuVe(q, 0); } else { const m = L.hinh[v.h]; if (v.lat) { q.translate(w, 0); q.scale(-1, 1); } q.drawImage(do_, m[0], m[1], w, h, 0, 0, w, h); }
        const px = q.getImageData(0, 0, w, h).data, chan = Math.max(1, Math.min(4095, Math.round(v.c - C.y))); for (let b = Math.max(0, C.y - y); b < h && y + b < C.y + C.h; b++) for (let a = Math.max(0, C.x - x); a < w && x + a < C.x + C.w; a++) if (px[(b * w + a) * 4 + 3] > 128) sau[(y + b - C.y) * C.w + x + a - C.x] = chan;
      }
      const cs = Object.assign(document.createElement('canvas'), { width: C.w, height: C.h }), qs = cs.getContext('2d'), im = qs.createImageData(C.w, C.h); sau.forEach((v, i) => { im.data[i * 4] = v >> 4; im.data[i * 4 + 1] = (v & 15) << 4; im.data[i * 4 + 3] = 255; }); qs.putImageData(im, 0, 0); kq.sau = cs.toDataURL('image/png');
    } return kq;
  }, [MA, CANH]);
  const ghi = (t, u) => fs.writeFileSync(RA + 'hinh/' + t, Buffer.from(u.split(',')[1], 'base64')); ghi(`mini-${MA}.webp`, o.mini); if (o.canh) { ghi('canh-thanh.webp', o.canh); ghi('sau-thanh.png', o.sau); }
  fs.writeFileSync(RA + `khu-${MA}.js`, `// Do ma-ve/chup_khu.js tạo ra từ trang đi thử, đừng sửa tay.\nwindow.KHU_${MA.toUpperCase()} = ${JSON.stringify({ ...o.khu, ...(o.canh ? { canh: CANH } : {}) })};\n`);
  console.log(o.khu.ten, 'xong'); await b.close(); sv.close();
})();
