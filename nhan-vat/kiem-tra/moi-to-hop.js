// Ghép thử mọi tộc, giới tính, tuổi, áo; báo lớp thiếu, SVG hỏng và hình chạm mép khung. node moi-to-hop.js
const { chromium } = require('playwright'), D = __dirname + '/../du-lieu/';
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), loi = [];
  p.on('pageerror', e => loi.push(e.message));
  await p.setContent('<body></body>');
  await p.addScriptTag({ path: D + 'ghep-day-du.js' });
  await p.addScriptTag({ path: D + 'chan-dung-day-du.js' });
  const kq = await p.evaluate(async () => {
    const G = await taoGhep(KHO), C = await taoChanDung(KHO_CD), hong = [], mep = [];
    const chon = k => G.NHOM.flatMap(g => g.muc).find(m => m.khoa === k).chon.map(c => c.v);
    let so = 0;
    for (const gioi of chon('gioi')) for (const tuoi of chon('tuoi')) for (const toc of chon('toc_nguoi')) for (const ao of chon('ao')) {
      const n = { ...G.doiToc(G.sua({ gioi, tuoi }), toc), ao }, ten = [gioi, tuoi, toc, ao].join(' '), c = G.ghep(n), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
      const dac = (x, y) => d[(y * c.width + x) * 4 + 3] > 200;
      let cham = false;
      for (let x = 0; x < c.width; x++) cham ||= dac(x, 0);
      for (let y = 0; y < c.height; y++) cham ||= dac(0, y) || dac(c.width - 1, y);
      if (cham) mep.push(ten);
      const s = C.svg(n);
      if (/undefined|NaN|@\w+@|~/.test(s) || new DOMParser().parseFromString(s, 'image/svg+xml').querySelector('parsererror')) hong.push(ten);
      so++;
    }
    return { so, hong, mep };
  });
  console.log(kq.so, 'tổ hợp, hỏng', kq.hong.length, ', chạm mép', kq.mep.length, loi, kq.hong.slice(0, 5), kq.mep.slice(0, 5));
  await b.close();
  process.exitCode = kq.hong.length || kq.mep.length || loi.length ? 1 : 0;
})();
