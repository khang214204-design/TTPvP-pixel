const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = __dirname + '/ra/', T = { html: 'text/html', js: 'text/javascript', png: 'image/png' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8135);
  const b = await chromium.launch();
  await Promise.all([async () => { // điện thoại cầm dọc: khung xoay, kéo map, chuyển màn
    const p = await (await b.newContext({ viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, hasTouch: true })).newPage(), c = n => p.screenshot({ path: `/tmp/ref/m-d-${n}.png` });
    p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 300))); await p.goto('http://localhost:8135/'); await p.waitForSelector('#tai', { state: 'detached' }); await p.waitForTimeout(500); await c('xoay'); await p.waitForSelector('#xoay', { state: 'detached' });
    await p.evaluate(() => document.getElementById('n-truyen').click()); await p.waitForTimeout(430); await c('bay'); await p.waitForSelector('#truyen:not([hidden])');
    const v = () => p.evaluate(() => document.querySelector('[data-vung="0"]').getBoundingClientRect().top); const a = await v(); await p.mouse.move(200, 200); await p.mouse.down(); await p.mouse.move(200, 120, { steps: 5 }); await p.mouse.up(); console.log('kéo ngang 80 px, nhãn dời', Math.round(await v() - a)); await p.waitForTimeout(100); await c('keo');
    await p.setViewportSize({ width: 740, height: 360 }); await p.waitForTimeout(300); await c('ngang'); await p.setViewportSize({ width: 360, height: 740 });
    await p.tap('#truyen [data-ve]'); await p.waitForSelector('#chinh:not([hidden])'); await p.waitForTimeout(150); await c('ve');
    await p.tap('#n-pvp'); await p.waitForTimeout(500); await c('tran'); await p.waitForSelector('#pvp:not([hidden])'); await p.tap('#tim'); await p.keyboard.press('Escape'); await p.waitForSelector('#chinh:not([hidden])'); await p.tap('#toi'); console.log(await p.textContent('#bao'));
  }, async () => {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.on('pageerror', e => console.log('LỖI', e.stack.slice(0, 300))); await p.goto('http://localhost:8135/'); await p.waitForSelector('#tai', { state: 'detached' });
    await p.hover('#n-pvp'); await p.waitForTimeout(1000); await p.screenshot({ path: '/tmp/ref/m-pc-dem.png' });
  }].map(f => f()));
  await b.close(); sv.close();
})();
