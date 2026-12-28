// Thử: linh thạch quái rơi vào ví; quái đã hạ thì ra khu khác quay lại vẫn vắng, nút Gọi quái về gọi được. node thu_quai_roi.js [địa chỉ]
const { chromium } = require('playwright'), DC = process.argv[2] || 'http://localhost:8123/';
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 844, height: 390 } }), loi = []; let sai = 0; p.on('pageerror', e => loi.push(e.message)); const kiem = (t, d, x = '') => { console.log(d ? 'đạt' : 'SAI', t, x); if (!d) sai++; };
  await p.goto(DC + '#ruong'); await p.waitForFunction(() => window.Di?.canh()?.L && window.KyNang?.du && Chieu.nom.some(d => d.goiVe)); await p.waitForTimeout(1200);
  const r = await p.evaluate(async () => {
    const con = () => Chieu.nom.filter(d => d.goiVe && d.ma?.startsWith('heo')), buoc = s => { for (let i = 0; i < s * 30; i++) Di.buoc(1 / 30); }, song = () => con().filter(d => !['nga', 'vang'].includes(d.tt)).length;
    for (let i = 0; i < 60 && con().some(d => !d.i && d.tt === 'loang' && d.t === 0); i++) await new Promise(r => setTimeout(r, 50));
    const vi0 = DanhTieng.xem('lang').linhThach, dau = song(); for (const d of con()) d.trung({ st: 9999, goc: 0, day: 0 }); buoc(1.2); let roi = 0; for (const d of con()) for (const v of [...d.roi]) { if (v.ten === 'Linh thạch') roi++; Di.ng.x = v.x; Di.ng.y = v.y; buoc(.1); } buoc(3);
    const vi1 = DanhTieng.xem('lang').linhThach, sau = song(); await Di.sangCanh('lang'); await Di.sangCanh('ruong'); await new Promise(r => setTimeout(r, 1200)); buoc(60); const ve = song(); Di.ng.x = 300; Di.ng.y = 1700; Chieu.goiQuai(); buoc(1); return { dau, sau, ve, goi: song(), roi, cong: vi1 - vi0 };
  });
  kiem('hạ hết heo', r.dau > 0 && r.sau === 0, JSON.stringify(r)); kiem('linh thạch rơi vào ví', r.roi > 0 && r.cong === r.roi); kiem('ra khu khác quay lại vẫn vắng', r.ve === 0); kiem('gọi quái về', r.goi > 0);
  console.log(sai ? 'SAI ' + sai : 'ĐẠT HẾT', loi); await b.close();
})();
