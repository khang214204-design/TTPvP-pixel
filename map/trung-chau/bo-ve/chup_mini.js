// Chụp từng khu thành hình thu nhỏ 1/4 cho mini map: ve/<khu>/mini.webp. Trang đi thử phải đang chạy ở cổng 8123. Vẽ lại khu nào thì chạy lại: node chup_mini.js hang
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 500 } }); await p.goto('http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di);
  for (const ma of process.argv[2] ? process.argv.slice(2) : ['lang', 'ruong', 'thanh', 'hang', 'kiem']) {
    const u = await p.evaluate(async ma => { await Di.sangCanh(ma); Buoi.h = 10; const S = Di.canh(), L = S.L, c = Object.assign(document.createElement('canvas'), { width: L.w, height: L.h }), n = Object.assign(document.createElement('canvas'), { width: L.w / 4, height: L.h / 4 }), cu = L.vat; L.vat = cu.filter(q => q.t !== 'npc'); Di.ng.x = Di.ng.y = -900; S.ve({ g: c.getContext('2d', { alpha: false }), VW: L.w, VH: L.h, z: 1, cx: 0, cy: 0, W: L.w, H: L.h, tg: 1, toan: true, dt: 0 }); L.vat = cu; const q = n.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, n.width, n.height); return n.toDataURL('image/webp', .85); }, ma);
    fs.writeFileSync(`${__dirname}/../choi/ve/${ma}/mini.webp`, Buffer.from(u.split(',')[1], 'base64'));
  }
  await b.close();
})();
