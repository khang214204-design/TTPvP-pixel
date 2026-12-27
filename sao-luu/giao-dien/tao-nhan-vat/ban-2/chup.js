const { chromium } = require('playwright'), http = require('http'), fs = require('fs');
const D = '/home/user/tao2/ra/', T = { html: 'text/html', js: 'text/javascript', json: 'application/json', png: 'image/png' };
const nv = { toc_nguoi: 'ho', gioi: 'nu', tuoi: 'thanh', da: 'hong', toc: 'nua-bui', mai: 'hai-ben', toc_mau: 'do', mat: 'trai-xoan', may: 'lieu', mat_kieu: 'dao-hoa', trong: '#b4771e', mieng: 'son', trang_diem: 'hoa-dien', dau: [], rau: '', dac_diem: 'tai-cao', sau_nguoi: 'duoi-cao', ao: 'kiem-tong' };
(async () => {
  const sv = http.createServer((q, r) => { const f = D + (q.url === '/' ? 'index.html' : q.url.slice(1)); if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[f.split('.').pop()] }); r.end(fs.readFileSync(f)); }).listen(8126);
  const b = await chromium.launch(), c = await b.newContext({ viewport: { width: 390, height: 780 }, deviceScaleFactor: 2, reducedMotion: 'reduce' }), p = await c.newPage();
  await p.addInitScript(n => localStorage.setItem('tao-nv-3', JSON.stringify({ nv: n, ten: 'Vân Nguyệt' })), nv);
  await p.goto('http://localhost:8126/'); await p.waitForSelector('#noi .o');
  const s = async i => { await p.waitForTimeout(300); await p.screenshot({ path: `/tmp/ref/d${i}.png` }); };
  await s(1); await p.click('[data-the="1"]'); await s(2); await p.click('[data-the="3"]'); await s(3); await b.close(); sv.close();
})();
