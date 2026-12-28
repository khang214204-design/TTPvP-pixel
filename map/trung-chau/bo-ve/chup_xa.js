// Vẽ sẵn tấm toàn cảnh cỡ nửa: ve/<khu>/xa.webp. Trang đi thử phải đang chạy ở cổng 8123. Vẽ lại khu nào thì chạy lại: node chup_xa.js hang
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 900, height: 500 } }); await p.goto('http://localhost:8123/#lang'); await p.waitForFunction(() => window.Di);
  for (const ma of process.argv[2] ? process.argv.slice(2) : ['lang', 'ruong', 'thanh', 'hang', 'kiem']) {
    const u = await p.evaluate(async ma => { await Di.sangCanh(ma); return Di.canh().dungXa().toDataURL('image/webp', .9); }, ma); const f = `${__dirname}/../choi/ve/${ma}/xa.webp`; fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); console.log(ma, Math.round(fs.statSync(f).size / 1024) + ' KB');
  }
  await b.close();
})();
