const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/../trang/', T = { html: 'text/html', js: 'text/javascript', png: 'image/png', webp: 'image/webp' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8136);
  const b = await chromium.launch();
  await Promise.all([async () => { // điện thoại cầm dọc: khung xoay, kéo map, chuyển màn
    const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true })).newPage(), c = n => p.screenshot({ path: `/tmp/ttpvp-m-d-${n}.png` });
    p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 300))); await p.goto('http://localhost:8136/'); await p.waitForSelector('#menu button'); await p.waitForTimeout(500); await c('xoay'); await p.waitForSelector('#xoay', { state: 'detached' });
    await c('1'); await p.tap('#n-pvp'); await p.waitForTimeout(330); await c('lan'); await p.waitForTimeout(900); await c('dem'); await p.tap('#vao-chinh'); await p.waitForTimeout(560); await c('tran'); await p.waitForSelector('#pvp:not([hidden])'); await p.waitForSelector('#c-bay', { state: 'hidden' }); await p.waitForTimeout(60); await p.keyboard.press('Escape'); await p.waitForSelector('#chinh:not([hidden])'); await p.waitForSelector('#c-bay', { state: 'hidden' }); await p.waitForTimeout(80);
    const phan = () => p.getAttribute('#chinh', 'data-phan'); console.log('về vẫn ở', await phan()); // cầm dọc: vuốt sang phải của khung là kéo xuống trên màn
    await p.mouse.move(180, 250); await p.mouse.down(); await p.mouse.move(180, 380, { steps: 5 }); await p.mouse.up(); console.log('vuốt ra', await phan()); await p.waitForTimeout(400); await c('lan2'); await p.waitForTimeout(700);
    await p.tap('#vao-chinh'); await p.waitForTimeout(560); await c('bay'); await p.waitForSelector('#truyen:not([hidden])'); await p.waitForSelector('#c-bay', { state: 'hidden' });
    const v = () => p.evaluate(() => document.querySelector('[data-vung="0"]').getBoundingClientRect().top); const a = await v(); await p.mouse.move(200, 200); await p.mouse.down(); await p.mouse.move(200, 120, { steps: 5 }); await p.mouse.up(); console.log('kéo 80 px, nhãn dời', Math.round(await v() - a));
    await p.reload(); await p.waitForSelector('#menu button'); console.log('tải lại', await phan()); await p.click('#xoay'); await p.tap('#toi'); await p.waitForTimeout(200); console.log(await p.textContent('#bao'));
  }, async () => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 300))); await p.goto('http://localhost:8136/'); await p.waitForSelector('#menu button');
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1000); await p.screenshot({ path: '/tmp/ttpvp-m-pc-dem.png' });
    console.log('ms mỗi hình', await p.evaluate(() => new Promise(o => { let n = 0, t = performance.now(); const f = () => ++n < 60 ? requestAnimationFrame(f) : o(((performance.now() - t) / 60).toFixed(1)); f(); })));
  }].map(f => f()));
  await b.close(); sv.close();
})();
