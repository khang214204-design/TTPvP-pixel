// Chụp một khu của trang đi thử thành hình thu nhỏ cho mini map và cảnh nền cho màn thử.
// node chup_khu.js <thư mục map/trung-chau/choi> [mã khu]  ->  ../trang/hinh/mini-<khu>.webp, ../trang/khu-<khu>.js ; khu thanh thêm canh-thanh.webp và lưới ô 16 điểm chỗ nào đi được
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
      kq.canh = (await chup(C.x, C.y, C.w, C.h, 1))[0].toDataURL('image/webp', .78); await Chung.anh('ve/thanh/do.webp').then(i => { const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }), q = c.getContext('2d', { willReadFrequently: true }); q.drawImage(i, 0, 0); const px = q.getImageData(0, 0, i.width, i.height).data;
        const che = (x, y) => L.vat.reduce((s, v) => { const h = L.hinh[v.h]; if (!h || v.tuVe || v.c <= y || x <= v.x || x >= v.x + h[2]) return s; return s + [12, 34, 58, 84].filter(u => { const a = Math.round(x - v.x), b = Math.round(y - u - v.y); return b >= 0 && b < h[3] && px[((h[1] + b) * i.width + h[0] + a) * 4 + 3] > 40; }).length; }, 0) > 1; // khuất từ hai chỗ trở lên trên người
        kq.khu.luoi = Array.from({ length: Math.floor(C.h / 16) }, (_, j) => Array.from({ length: Math.floor(C.w / 16) }, (_, k) => { const x = C.x + k * 16 + 8, y = C.y + j * 16 + 8; return S.chan(x, y) || che(x, y) ? '#' : '.'; }).join('')); }); // cảnh nền là một tấm phẳng, nên chỗ khuất sau nhà cũng coi như không đi vào được
    } return kq;
  }, [MA, CANH]);
  const ghi = (t, u) => fs.writeFileSync(RA + 'hinh/' + t, Buffer.from(u.split(',')[1], 'base64')); ghi(`mini-${MA}.webp`, o.mini); if (o.canh) ghi('canh-thanh.webp', o.canh);
  fs.writeFileSync(RA + `khu-${MA}.js`, `// Do ma-ve/chup_khu.js tạo ra từ trang đi thử, đừng sửa tay.\nwindow.KHU_${MA.toUpperCase()} = ${JSON.stringify({ ...o.khu, ...(o.canh ? { canh: CANH } : {}) })};\n`);
  console.log(o.khu.ten, (o.khu.luoi || []).join('\n')); await b.close(); sv.close();
})();
