// Chụp mảnh toàn cảnh quanh chỗ vẽ lại theo góc nhìn thử: ve/<khu>/thu-xa.webp. Trang đi thử đang chạy ở cổng 8123. Vẽ lại thu.webp thì chạy lại: node chup_xa_thu.js lang
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 500 } }); await p.addInitScript(() => localStorage.setItem('cai-dat', '{"goc":"moi"}')); await p.goto('http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di);
  for (const ma of process.argv[2] ? process.argv.slice(2) : ['lang']) {
    const u = await p.evaluate(async ma => { await Di.sangCanh(ma); const [x, y, w, h] = (await fetch(`ve/${ma}/thu.json`).then(r => r.json())).xa, c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(Di.canh().dungXa(), -x, -y); return c.toDataURL('image/webp', .92); }, ma); const f = `${__dirname}/../choi/ve/${ma}/thu-xa.webp`; fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(ma, Math.round(fs.statSync(f).size / 1024) + ' KB');
  }
  await b.close();
})();
