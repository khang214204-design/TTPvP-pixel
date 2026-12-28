// Thử đường đi mọi khu, chạy sau mỗi lần sửa map: chỗ tới sau khi qua cửa không bị chặn; từ đó đi bộ được tới mọi cửa, người, điểm bấm, tên nơi; không phải lách qua chỗ hẹp mới. node thu_duong.js [địa chỉ] [thư mục ảnh]
const { chromium } = require('playwright'), [DC = 'http://localhost:8123/', anh = ''] = process.argv.slice(2), KHU = ['lang', 'ruong', 'hang', 'thanh', 'kiem'];
(async () => {
  const b = await chromium.launch(), sai = [], loi = [];
  await Promise.all(KHU.map(async ma => {
    const p = await b.newPage({ viewport: { width: 844, height: 390 } }); p.on('pageerror', e => loi.push(e.message)); await p.goto(DC + '#' + ma); await p.waitForFunction(m => window.Di?.canh()?.ma === m && Di.canh().nguoiDung, ma, { timeout: 60000 }); await p.waitForTimeout(2500);
    const r = await p.evaluate(ma => {
      const S = Di.canh(), O = 12, w = Math.ceil(S.L.w / O), h = Math.ceil(S.L.h / O), tr = new Uint8Array(w * h), ra = [], bat = [], AN = ['Chui ra ngoài', 'Mở rương'], HEP = ['nơi Miếu thổ địa', 'Đánh vách nứt', 'nơi Ngã rẽ cụt', 'nơi Mỏ linh thạch', 'Tán tu', 'Tạp dịch', 'Quản kho']; // AN: chỗ ẩn trong hang, phá vách mới vào được. HEP: hẹp tự nhiên (cầu, cổng kho, giữa hai sạp, ngách hang), đã xem ảnh 28/12, đi được
      for (let i = 0; i < w * h; i++) tr[i] = S.chanGoc(i % w * O + 6, (i / w | 0) * O + 6) ? 1 : 0;
      const day = tr.map((v, i) => v || tr[i - 1] || tr[i + 1] || tr[i - w] || tr[i + w] || tr[i - w - 1] || tr[i - w + 1] || tr[i + w - 1] || tr[i + w + 1] ? 1 : 0); // chỗ còn đi thoải mái sau khi mọi vật dày thêm 12 điểm mỗi bên
      const loang = (x, y, tr) => { const t = new Uint8Array(w * h), g = [(y / O | 0) * w + (x / O | 0)]; if (tr[g[0]]) for (let r = 1, c = g[0]; r < 9 && tr[g[0]]; r++) for (const d of [1, -1, w, -w, w + 1, w - 1, 1 - w, -1 - w]) if (!tr[c + d * r]) { g[0] = c + d * r; break; } t[g[0]] = 1; for (const c of g) for (const d of [1, -1, w, -w]) { const m = c + d; if (m >= 0 && m < w * h && Math.abs(m % w - c % w) < 2 && !tr[m] && !t[m]) { t[m] = 1; g.push(m); } } return t; };
      const toi = Object.entries(CANH).flatMap(([k, c]) => (c.cua || []).filter(q => q.canh === ma).map(q => ({ tu: k, d: q.den }))); toi.push({ tu: 'chỗ bắt đầu', d: CANH[ma].batDau });
      const gan = (t, x, y, r) => { for (let j = Math.max(0, (y - r) / O | 0); j <= Math.min(h - 1, (y + r) / O); j++) for (let i = Math.max(0, (x - r) / O | 0); i <= Math.min(w - 1, (x + r) / O); i++) if (t[j * w + i]) return true; return false; };
      const dich = [...S.cua.map(c => ['cửa sang ' + c.canh, c.o]), ...[...(S.nguoiDung || []), ...(S.diem || CANH[ma].diem || [])].map(q => [q[1], [q[2], q[3]]]), ...(S.noi || CANH[ma].noi || []).map(q => ['nơi ' + q[0], [q[1], q[2]], q[3]])];
      for (const { tu, d } of toi) {
        if (S.chanGoc(...d)) { ra.push(`từ ${tu} sang bị chặn ở ${d}`); bat.push(d); }
        const t = loang(...d, tr), t2 = loang(...d, day); let n = 0;
        for (const [ten, o, r] of dich) { if (AN.includes(ten)) continue; const co = o.length === 4 ? (() => { for (let y = o[1] + 4; y < o[3]; y += 8) for (let x = o[0] + 4; x < o[2]; x += 8) if (t[(y / O | 0) * w + (x / O | 0)]) return true; return false; })() : gan(t, o[0], o[1], r || 84); if (!co) ra.push(`từ ${tu} không đi tới được ${ten} ${o}`); else { n++; if (!HEP.includes(ten) && !gan(t2, o.length === 4 ? (o[0] + o[2]) / 2 : o[0], o.length === 4 ? (o[1] + o[3]) / 2 : o[1], Math.max(r || 0, 110))) ra.push(`từ ${tu} tới ${ten} ${o} phải lách qua chỗ hẹp`); } }
        bat.push([tu, n + '/' + dich.length]);
      }
      return { ra, bat };
    }, ma);
    r.ra.forEach(s => sai.push(ma + ': ' + s)); console.log(r.ra.length ? 'SAI' : 'đạt', ma, JSON.stringify(r.bat)); r.ra.forEach(s => console.log('   ', s)); if (anh) await p.screenshot({ path: `${anh}/duong-${ma}.png` });
  }));
  console.log(sai.length ? 'SAI ' + sai.length : 'ĐẠT HẾT', loi); await b.close();
})();
