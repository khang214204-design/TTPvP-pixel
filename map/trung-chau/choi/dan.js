// Người qua đường: đi lại theo buổi, tự tìm đường, dừng lại trò chuyện, chào người chơi. Dữ liệu từng khu ở dan-<khu>.js (window.DAN), hình ở nguoi/dan/<khu>.webp do bo-ve/xuat_dan.js vẽ sẵn.
// di.js gọi DanCu.vaoCanh(S) khi vào khu và DanCu.buoc(dt) mỗi bước; canh.js lấy DanCu.vat() để xếp trước sau, DanCu.veSang(g) để vẽ bong bóng lời; nut-map.js lấy DanCu.gan() cho nút nói chuyện.
// Người qua đường không chặn đường ai: chen nhau thì đi xuyên qua, để người chơi không bao giờ bị kẹt.
window.DanCu = (() => {
  const { ng, anh, quen } = Chung, O = 8, TOC_DO = 66, MAU = {}, bat = m => Math.random() * m, chon = ds => ds[Math.floor(bat(ds.length))];
  let hinhNhat = null, S = null, D = null, dan = [], tam = null, K = null, luoi = null, truong = {}, buoiCu = '', luot = 0, duongDan = '', soTim = 0, hong = 0, viec = null, nghi = 3, soViec = 0, tin = null; // viec: đang có người nhờ: { d, tu, toi, nhan }

  // ---- đường đi: mỗi chỗ đứng loang một lần ra cả khu (nhớ lại), ai muốn tới đó thì cứ lần theo; mỗi khung hình chỉ tìm cho một người
  const o = (x, y) => Math.floor(y / O) * luoi.w + Math.floor(x / O), giua = i => [i % luoi.w * O + 4, Math.floor(i / luoi.w) * O + 4];
  const kin = (x, y) => S.chanGoc(x, y) || S.chanGoc(x - 4, y) || S.chanGoc(x + 4, y) || S.chanGoc(x, y - 3) || S.chanGoc(x, y + 3); // chừa lề để không lẹm góc tường; lề rộng hơn thì khe giữa các sạp ở chợ bị bịt
  const chan = i => (luoi.c[i] ||= kin(...giua(i)) ? 2 : 1) === 2, HAI = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  function loang(ten) { // ve[i]: ô kế tiếp trên đường tới chỗ ten; -1 là chính chỗ đó, -2 là không tới được
    if (truong[ten]) return truong[ten]; const n = luoi.w, ve = new Int32Array(n * luoi.h).fill(-2), [x, y] = D.cho[ten].o, dau = o(x, y), hang = [dau]; ve[dau] = -1;
    for (const c of hang) { const a = c % n, b = Math.floor(c / n); for (const [p, q] of HAI) { const x = a + p, y = b + q, m = y * n + x; if (x < 0 || y < 0 || x >= n || y >= luoi.h || ve[m] !== -2 || chan(m) || (p && q && (chan(b * n + x) || chan(y * n + a)))) continue; ve[m] = c; hang.push(m); } }
    return truong[ten] = ve;
  }
  function thong(a, b) { const m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let i = 1; i <= m; i++) if (kin(a[0] + (b[0] - a[0]) * i / m, a[1] + (b[1] - a[1]) * i / m)) return false; return true; }
  function timDuong(n) {
    const ve = loang(n.toi), d = []; let i = o(n.x, n.y); if (ve[i] === -2) { let gn = 1e9, tot = -2; for (let b = -8; b <= 8; b++) for (let a = -8; a <= 8; a++) { const k = i + a + b * luoi.w, d = a * a + b * b; if (ve[k] >= -1 && d < gn) { gn = d; tot = k; } } i = tot; } if (i < 0) return false; // đứng sát tường thì bước ra ô thoáng gần nhất
    for (; i >= 0; i = ve[i]) d.push(giua(i)); d.push(n.dich); const r = []; let cho = [n.x, n.y];
    for (let k = 0; k < d.length;) { let j = Math.min(d.length - 1, k + 48); while (j > k && !thong(cho, d[j])) j -= j - k > 12 ? 6 : j - k > 4 ? 3 : 1; r.push(cho = d[j]); k = j + 1; } n.duong = r; return true;
  }
  function choDung(ten, n) { // một chỗ trống quanh điểm đứng, cách người khác ít nhất 46
    const [x, y, r] = D.cho[ten].o; let tot = [x, y], xa = -1;
    for (let i = 0; i < 40 && xa < 46; i++) { const a = bat(6.28), k = Math.sqrt(Math.random()) * r, p = [x + Math.cos(a) * k, y + Math.sin(a) * k * .7]; if (kin(...p) || !thong([x, y], p)) continue; const d = Math.min(99, ...dan.filter(m => m !== n && m.dich && m.tt !== 'an').map(m => Math.hypot(m.dich[0] - p[0], (m.dich[1] - p[1]) * 1.4))); if (d > xa) { xa = d; tot = p; } } n.chat = xa < 30; return tot;
  }

  // ---- mỗi người: 'an' ở nhà, 'cho' chờ tìm đường, 'di' đang đi, 'dung' đang đứng
  const lich = n => n.lich[Buoi.buoi().ma] || [];
  const cuaGan = n => Object.entries(D.cho).filter(([, c]) => c.ve).sort((a, b) => Math.hypot(a[1].o[0] - n.x, a[1].o[1] - n.y) - Math.hypot(b[1].o[0] - n.x, b[1].o[1] - n.y))[0][0];
  function diToi(n, ten, ve = false) { n.toi = ten; n.ve = ve || (D.cho[ten].ve && !lich(n).length); n.dich = choDung(ten, n); n.tt = 'cho'; n.dang = 'dung'; n.noi = n.ban = null; }
  function keTiep(n) { const ds = lich(n), khac = ds.filter(t => t !== n.toi); if (!ds.length) return diToi(n, cuaGan(n), true); if (!khac.length) { n.cho = 8 + bat(10); return; } khac.sort((a, b) => (n.nho[a] || 0) - (n.nho[b] || 0)); for (const t of khac) { diToi(n, t); if (!n.chat) return; } n.tt = 'dung'; n.cho = 5; n.dich = [n.x, n.y]; } // chỗ nào cũng chật thì đứng thêm một lát; // chỗ lâu chưa tới thì tới trước
  function xuatHien(n, cua) { const c = D.cho[cua].o; n.x = c[0]; n.y = c[1]; n.mo = 0; n.toi = cua; keTiep(n); }
  const quay = (n, x, y) => { const a = x - n.x, b = y - n.y; if (Math.abs(a) > Math.abs(b) * .9) { n.h = 1; n.lat = a < 0; } else { n.h = b > 0 ? 0 : 2; n.lat = false; } };
  const noi = (n, s, lau = 2.2 + s.length * .055) => { n.noi = s; n.noiCon = lau; }, xaNg = n => Math.hypot(n.x - ng.x, (n.y - ng.y) * 1.4);
  const loi = n => { const ds = [...(n.loi[Buoi.buoi().ma] || []), ...(n.loi.chung || [])]; return ds.length ? ds[n.cau++ % ds.length] : ''; };

  function tamSu(n) { // vừa đứng lại: có ai đứng gần đang rảnh thì quay sang nói vài câu
    const m = dan.find(m => m !== n && m.tt === 'dung' && !m.ban && Math.hypot(m.x - n.x, (m.y - n.y) * 1.4) < 120); if (!m) return; const cau = D.tan[luot++ % D.tan.length];
    n.ban = m; m.ban = n; quay(n, m.x, m.y); quay(m, n.x, n.y); n.cho = Math.max(n.cho, 11); m.cho = Math.max(m.cho, 11); n.kich = cau.map((s, i) => [1 + i * 3.9, i % 2 ? m : n, s]);
  }
  function buocMot(n, dt) {
    if (n.noi && (n.noiCon -= dt) <= 0) n.noi = null; if (n.tt === 'an') return; n.mo = Math.min(1, n.mo + dt * 1.6); n.chaoCho -= dt; const xa = xaNg(n), gan = xa < 84 && !ng.chay;
    if (n.tt === 'cho') { n.t += dt * 5; if (soTim > 0) return; soTim = 1; if (timDuong(n)) n.tt = 'di'; else { hong++; n.tt = n.dang = 'dung'; n.cho = 2; n.nho[n.toi] = ++luot; } return; }
    if (n.tt === 'di') {
      if ((gan && n.nghe > 0) || n.dungLai > 0) { n.nghe -= dt; n.dungLai -= dt; n.dang = 'dung'; n.t += dt * 5; quay(n, ng.x, ng.y); return; } // người chơi đứng ngay cạnh thì dừng lại một lát
      if (xa > 160) n.nghe = 5; n.dang = 'di'; n.t += dt * 8.6; let con = TOC_DO * n.nhanh * dt;
      while (n.duong.length && con > 0) { const [a, b] = n.duong[0], x = a - n.x, y = (b - n.y) / .82, d = Math.hypot(x, y); if (d <= con) { n.x = a; n.y = b; n.duong.shift(); con -= d; } else { n.x += x / d * con; n.y += y / d * con * .82; con = 0; if (Math.abs(x) > Math.abs(y) * (n.h === 1 ? .75 : 1.1)) { n.h = 1; n.lat = x < 0; } else { n.h = y > 0 ? 0 : 2; n.lat = false; } } }
      if (n.ve && n.duong.length < 2 && Math.hypot(n.dich[0] - n.x, n.dich[1] - n.y) < 40) { n.mo -= dt * 3.4; if (n.mo <= 0) { n.tt = 'an'; n.dich = null; } }
      if (!n.duong.length && n.tt === 'di') { if (n.ve) { n.tt = 'an'; n.dich = null; } else { n.tt = 'dung'; n.dang = 'dung'; n.nho[n.toi] = ++luot; n.cho = 9 + bat(16); const [, , , a, b] = D.cho[n.toi].o; if (a) quay(n, a, b); tamSu(n); } }
    } else {
      n.t += dt * 5; n.cho -= dt; if (n.kich?.length) { n.kich[0][0] -= dt; if (n.kich[0][0] <= 0) { const [, ai, s] = n.kich.shift(); if (ai.tt === 'dung') noi(ai, s); if (n.kich.length) n.kich[0][0] = 3.6; } }
      if (n.dungLai > 0) { n.dungLai -= dt; quay(n, ng.x, ng.y); return; } if (n.cho <= 0 && !gan) { if (n.ban) { n.ban.ban = null; n.ban = null; } n.kich = null; keTiep(n); }
    }
    if (xa < 100 && n.chaoCho <= 0 && !dau(n) && !n.noi && !n.ban && !dan.some(m => m.noi && xaNg(m) < 260)) { const s = loi(n); if (s) noi(n, s); n.chaoCho = 40; } // mỗi lúc chỉ một người chào
  }
  function xepTheoGio() { // vừa vào khu: ai đang ở đâu theo giờ thì đứng sẵn ở đó
    for (const n of dan) { const ds = lich(n); if (!ds.length) { n.tt = 'an'; n.dich = null; continue; } n.dich = null; for (let k = 0; k < 6; k++) { n.toi = chon(ds); n.dich = choDung(n.toi, n); if (!n.chat) break; } [n.x, n.y] = n.dich; n.tt = n.dang = 'dung'; n.mo = 1; n.ve = false; n.cho = bat(14); const [, , , a, b] = D.cho[n.toi].o; n.h = 0; if (a) quay(n, a, b); }
  }
  async function vaoCanh(s) {
    S = s; viec = tin = null; nghi = 3; if (DAN_CUA(s)?.nho?.some(d => d.nhat)) hinhNhat ||= await anh('ve/do-nhat.webp'); dan = []; tam = null; truong = {}; const d = DAN_CUA(s)?.vang?.() ? null : DAN_CUA(s), dd = d && `nguoi/dan/${s.ma}`; if (duongDan && duongDan !== dd) quen(duongDan + '.webp'); duongDan = dd || ''; D = d; if (!d) return;
    luoi = { w: Math.ceil(s.L.w / O), h: Math.ceil(s.L.h / O) }; luoi.c = new Uint8Array(luoi.w * luoi.h);
    const [im, k] = await Promise.all([anh(dd + '.webp'), MAU[dd] ||= fetch(dd + '.json').then(r => r.json())]); if (S !== s) return; tam = im; K = k; buoiCu = Buoi.buoi().ma;
    dan = d.nguoi.map((n, i) => ({ ...n, i, x: 0, y: 0, h: 0, lat: false, t: bat(8), nhanh: { lao: .72, thieu: 1.2 }[n.ve.tuoi] || 1, tuoi: n.ve.tuoi, quy: n.ve.toc_nguoi === 'quy', ve: false, dang: 'dung', mo: 0, nho: {}, cau: 0, chaoCho: bat(6), nghe: 5, dungLai: 0, duong: [], muc: [null, n.ten, 0, 0] })); dan.forEach(n => { n.muc.dan = n; }); xepTheoGio();
  }
  const DAN_CUA = s => window.DAN?.[s.ma];
  function buoc(dt) {
    if (!dan.length) return; soTim = 0; const b = Buoi.buoi().ma; // đổi buổi: ai hết việc thì về, ai tới giờ thì ra, lệch nhau vài giây
    if (b !== buoiCu) { buoiCu = b; for (const n of dan) n.doi = .5 + bat(9); }
    if (tin && !tin[2].noi) { NutMap.bao(tin[0], tin[1]); tin = null; } /* nói xong mới báo, để không che lời */ buocViec(dt); for (const n of dan) { if (n.doi > 0 && (n.doi -= dt) <= 0) { const ds = lich(n); if (n.tt === 'an') { if (ds.length) xuatHien(n, cuaGan({ x: D.cho[ds[0]].o[0], y: D.cho[ds[0]].o[1] })); } else if (viec?.nhan && n === viec.toi) n.doi = 5; /* đang có người mang đồ tới thì chưa về */ else if (!ds.includes(n.toi) || !ds.length) { if (n.ban) { n.ban.ban = null; n.ban = n.kich = null; } keTiep(n); } } buocMot(n, dt); n.muc[2] = n.x; n.muc[3] = n.y; }
  }

  // ---- nhờ giúp
  const ngoai = n => n && n.tt !== 'an', ai = t => dan.find(n => n.ten === t);
  function buocViec(dt) {
    if (viec) { nhat(dt); if (!viec.nhan && !(ngoai(viec.tu) && ngoai(viec.toi))) viec = null; return; } if (!D.nho?.length || (nghi -= dt) > 0) return; nghi = 2;
    for (let i = 0; i < D.nho.length; i++) { const d = D.nho[(soViec + i) % D.nho.length], tu = ai(d.tu), toi = ai(d.toi); if (D.ngay && DanhTieng.daLam(S.ma, d.viec)) continue; if (ngoai(tu) && ngoai(toi) && lich(tu).length && lich(toi).length) { soViec += i + 1; viec = { d, tu, toi, nhan: false }; return; } }
  }
  const con = () => viec?.nhan && viec.do?.length ? viec.do : null; // đồ còn phải nhặt
  function nhat() { // lại gần thì tự nhặt
    const ds = con(); if (!ds) return; const i = ds.findIndex(([x, y]) => Math.hypot(x - ng.x, (y - ng.y) * 1.4) < 42); if (i < 0) return; ds.splice(i, 1); const [, ten, cho] = viec.d.nhat;
    NutMap.bao(ds.length ? `Đã lấy ${ten} (${cho.length - ds.length}/${cho.length})` : `Đủ ${ten} rồi, mang về cho ${viec.d.toi}`, ds.length ? 1500 : 3400); window.Am?.phat('bam');
  }
  const dau = n => !viec ? '' : !viec.nhan && n === viec.tu ? '?' : viec.nhan && n === viec.toi && !con() ? '!' : '';
  function giup(n) { // trả về câu phải nói nếu đây là người đang nhờ hoặc người cần gặp
    const k = dau(n), { d } = viec || {}; if (!k) return ''; if (k === '?') { viec.nhan = true; if (d.nhat) viec.do = d.nhat[2].map(q => [...q]); tin = [d.nhat ? `${d.viec}: tìm ${d.nhat[2].length} ${d.nhat[1]}. Xem chấm vàng` : `${d.viec} cho ${d.toi}. Tìm dấu ! hoặc chấm vàng`, 4200, n]; return d.xin; }
    const [lt, dt] = D.thuong; if (D.ngay) DanhTieng.lamXong(S.ma, d.viec); if (D.congHien) { DanhTieng.themCong(S.ma, lt, dt); viec = null; nghi = 4; const so = DanhTieng.soLam(S.ma); tin = [`Xong việc: +${lt} linh thạch, +${dt} cống hiến. Hôm nay ${so}/${D.nho.length} việc`, 4600, n]; return d.xong; } const len = DanhTieng.them(S.ma, lt, dt); viec = null; nghi = 45; tin = [`Đã giúp ${d.tu}: +${lt} linh thạch, +${dt} danh tiếng${len ? `. Lên mức ${len}!` : ''}`, len ? 5200 : 4000, n]; return d.xong;
  }
  function veDau(g, n) { const tl = Math.max(1, 26 / 34 / (g.getTransform().a / (g.canvas.width / g.canvas.clientWidth || 1))); g.save(); g.translate(Math.round(n.x), Math.round(n.y - (n.tuoi === 'thieu' ? 92 : 112) + Math.sin(performance.now() / 300) * 3)); g.scale(tl, tl); g.fillStyle = '#131c33'; g.fillRect(-13, -34, 26, 34); g.fillRect(-15, -32, 30, 30); g.fillStyle = dau(n) === '?' ? '#f0cd8c' : '#a8e08f'; g.fillRect(-11, -32, 22, 30); g.fillRect(-13, -30, 26, 26); g.fillStyle = '#2a1f0c'; g.font = '34px VT323, monospace'; g.textAlign = 'center'; g.fillText(dau(n), 0, -7); g.restore(); }

  // ---- vẽ
  const HANG = { dung: [0, 6], di: [3, 8] };
  function ve(q, n) {
    const [w, h, cx, cy] = K.khung, [hang, so] = HANG[n.dang], i = Math.floor(Chung.it && n.dang === 'dung' ? 0 : n.t) % so, [a, b] = K.cho[n.i], x = Math.round(n.x), y = Math.round(n.y), mo = q.globalAlpha;
    q.save(); q.globalAlpha = mo * Math.max(0, n.mo); if (n.quy) { /* hồn không có bóng */ } else { q.fillStyle = 'rgba(40,34,58,.34)'; q.beginPath(); q.ellipse(x - 3, y, 22, 7, 0, 0, 7); q.fill(); } q.translate(x, y); if (n.lat) q.scale(-1, 1); q.drawImage(tam, a + i * w, b + (hang + n.h) * h, w, h, -cx, -cy, w, h); q.restore();
  }
  const LOAI = ['kiem-go', 'coc', 'kiem', 'la', 'than', 'ao', 'tra', 'tui'];
  const vatNhat = trong => (hinhNhat && con() || []).filter(q => trong(q[0], q[1], 60)).map(([x, y]) => ({ c: y, x: x - 32, y: y - 50, rong: 64, cao: 64, tuVe: q => { const k = Chung.it ? .5 : (performance.now() / 1100) % 1; q.save(); q.strokeStyle = '#f0cd8c'; q.lineWidth = 3; q.globalAlpha = 1 - k; q.beginPath(); q.ellipse(x, y, 16 + k * 24, 7 + k * 11, 0, 0, 7); q.stroke(); q.restore(); q.drawImage(hinhNhat, LOAI.indexOf(viec.d.nhat[0]) * 64, 0, 64, 64, x - 32, y - 52, 64, 64); } }));
  const vat = trong => !tam || window.Truyen?.dung /* đang diễn cảnh truyện thì người qua đường lánh đi */ ? [] : vatNhat(trong).concat(dan.filter(n => n.tt !== 'an' && trong(n.x, n.y - 50, 90)).map(n => ({ c: n.y, x: n.x - K.khung[2], y: n.y - K.khung[3], rong: K.khung[0], cao: K.khung[1], tuVe: q => ve(q, n) })));
  function bong(g, n) { // khung lời, tự xuống dòng; phóng theo màn để chữ luôn cao cỡ 17 điểm trên máy
    const tl = Math.max(1, 17 / 26 / (g.getTransform().a / (g.canvas.width / g.canvas.clientWidth || 1))), X0 = n.x, Y0 = n.y - (n.tuoi === 'thieu' ? 90 : 110); g.save(); g.translate(X0, Y0); g.scale(tl, tl); g.translate(-X0, -Y0);
    g.font = '26px VT323, monospace'; const tu = n.noi.split(' '), d = ['']; for (const t of tu) { const s = d.at(-1) ? d.at(-1) + ' ' + t : t; if (g.measureText(s).width > 290 && d.at(-1)) d.push(t); else d[d.length - 1] = s; }
    const w = Math.ceil(Math.max(...d.map(s => g.measureText(s).width)) / 2) * 2 + 24, h = d.length * 24 + 14, x = Math.round(n.x - w / 2), y = Math.round(n.y - (n.tuoi === 'thieu' ? 96 : 116) - h);
    g.globalAlpha = Math.min(1, n.noiCon * 4); g.fillStyle = '#131c33'; g.fillRect(x - 2, y + 2, w + 4, h - 4); g.fillRect(x + 2, y - 2, w - 4, h + 4); g.fillStyle = '#f6ead0'; g.fillRect(x, y + 2, w, h - 4); g.fillRect(x + 2, y, w - 4, h); const m = Math.round(n.x);
    g.fillStyle = '#131c33'; g.fillRect(m - 8, y + h, 16, 4); g.fillRect(m - 5, y + h + 4, 10, 4); g.fillStyle = '#f6ead0'; g.fillRect(m - 6, y + h - 2, 12, 5); g.fillRect(m - 3, y + h + 3, 6, 3);
    g.fillStyle = '#2a2233'; g.textAlign = 'center'; d.forEach((s, i) => g.fillText(s, m, y + 24 + i * 24)); g.restore();
  }
  return {
    vaoCanh, buoc, vat, get hong() { return hong; }, get dan() { return dan; }, get viec() { return viec; }, dau: () => { if (con()) return con().reduce((a, b) => Math.hypot(a[0] - ng.x, a[1] - ng.y) < Math.hypot(b[0] - ng.x, b[1] - ng.y) ? a : b); const n = viec && (viec.nhan ? viec.toi : viec.tu); return n && ngoai(n) ? [n.x, n.y] : null; },
    veSang(g, trong) { if (window.Truyen?.dung) return; if (tam && viec && !con()) { const n = viec.nhan ? viec.toi : viec.tu; if (!n.noi && ngoai(n) && trong(n.x, n.y - 100, 60)) veDau(g, n); } if (tam) for (const n of dan.filter(n => n.noi && n.tt !== 'an' && xaNg(n) < 420 && trong(n.x, n.y - 100, 60)).sort((a, b) => xaNg(a) - xaNg(b)).slice(0, 3).reverse()) bong(g, n); },
    dangNoi: () => dan.some(n => n.dungLai > 0 && n.noi && xaNg(n) < 140), // đang trả lời người chơi thì ẩn nút nói chuyện cho khỏi che lời
    gan(xa) { const m = viec && !con() && (viec.nhan ? viec.toi : viec.tu); if (m && ngoai(m) && !m.noi && xaNg(m) < 110) return m.muc; const n = dan.filter(n => n.tt === 'di' || n.tt === 'dung').sort((a, b) => xaNg(a) - xaNg(b))[0]; return n && !n.noi && xaNg(n) < Math.min(84, xa) ? n.muc : null; }, // xa: người đứng sẵn gần nhất cách bao nhiêu; người có dấu hỏi, dấu than luôn được ưu tiên; // người gần nhất, theo dạng [mã, tên, x, y] như người đứng sẵn trong khu
    noi(muc) { const n = muc.dan, s = giup(n) || loi(n) || 'Chào ngươi.'; if (n.ban) { n.ban.ban = null; n.ban.kich = null; n.ban = null; } n.kich = null; quay(n, ng.x, ng.y); n.dungLai = 2 + s.length * .055; n.chaoCho = 40; noi(n, s); },
  };
})();
