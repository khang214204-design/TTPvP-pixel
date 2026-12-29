// Ngộ Pháp, bản thử ghép chiêu (Khang duyệt cách làm 29/12/2026; đề xuất: docs/de-xuat-claude/he-ghep-chieu.md ở nhánh phiên giao việc). Một chiêu = hình + hệ + tối đa hai ngộ.
// Đợt thử: ba hình (Chỉ, Phiến, Thuẫn), hai hệ (Hỏa, Thủy), hai ngộ (Phân, Truy). Chỉ dùng ở khu thử Hầm mỏ, chưa vào bộ chiêu của phái nào. Mỗi cặp hình và hệ một bộ hiệu ứng, ngộ chỉ đổi cách bay.
// Ngộ nào cũng có giá: Phân chia sức cho ba nhánh, Truy bay chậm hơn. Các con số dưới đây là SỐ THỬ.
window.Ghep = (() => {
  const { ng } = Chung, O = 52, TAU = Math.PI * 2, PHAT = .14, tron = Math.round, rand = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => v < a ? a : v > b ? b : v, ez = p => 1 - (1 - kep(p, 0, 1)) ** 2, C = () => Chieu.BC.cong;
  const HINH = { chi: { ten: 'Chỉ', dai: 'Đạn bay thẳng', st: 26, hoi: 1.2 }, phien: { ten: 'Phiến', dai: 'Quạt rộng, tầm gần', st: 24, hoi: 2 }, thuan: { ten: 'Thuẫn', dai: 'Khiên quanh người', st: 8, hoi: 5 } };
  const HE = { hoa: { ten: 'Hỏa', dai: 'đốt thêm', cs: ['#a8261a', '#ff7a22', '#ffd45a', '#fff6cc'], quang: '#ff8a3a' }, thuy: { ten: 'Thủy', dai: 'đẩy lùi', cs: ['#1f5a9c', '#3f96d8', '#a8e2ff', '#ffffff'], quang: '#58b4ff' } };
  const NGO = { phan: { ten: 'Phân', dai: 'Tách ba', gia: 'mỗi nhánh yếu hơn' }, truy: { ten: 'Truy', dai: 'Đuổi mục tiêu', gia: 'bay chậm hơn' } };
  const CANH = [['Luyện Khí', 0], ['Trúc Cơ', 1], ['Kim Đan', 2]], TEN = { chi: 'Đạn', phien: 'Phiến', thuan: 'Thuẫn' }, KHO = 'ghep-chieu';
  let ct = { canh: 0, hinh: 'chi', he: 'hoa', ngo: [], ten: '' }, hoi = 0, dt_ = null;
  try { const v = JSON.parse(localStorage.getItem(KHO)); if (v && HINH[v.hinh] && HE[v.he] && CANH[v.canh] && Array.isArray(v.ngo)) ct = { canh: v.canh, hinh: v.hinh, he: v.he, ngo: v.ngo.filter(k => NGO[k]).slice(0, CANH[v.canh][1]), ten: String(v.ten || '').slice(0, 20) }; } catch { /* chưa có thì dùng chiêu mặc định */ }
  const luu = () => { try { localStorage.setItem(KHO, JSON.stringify(ct)); } catch { /* máy không cho lưu thì thôi */ } };
  const goiTen = c => [c.ngo.includes('phan') && 'Tam Phân', c.ngo.includes('truy') && 'Truy Ảnh', HE[c.he].ten, TEN[c.hinh]].filter(Boolean).join(' '), ten = () => ct.ten.trim() || goiTen(ct);

  // ---- đòn trúng: hệ quyết định tác dụng thêm
  function trung(s, d, st, a, r = 40) { const c = C(), h = HE[s.he]; c.danh(s, d, st, { goc: a, day: s.he === 'thuy' ? 78 : 12, r, khung: .03, rung: 2, cs: [h.cs[1], h.cs[2]], mau: h.cs[2] }); if (s.he === 'hoa') d.trung?.({ chay: 2 }); c.toe(d.x, c.zz(d) + 3, 46, 10, h.cs.slice(1), a, .9, 420); }
  const dichGan = (x, z, bo = []) => { const c = C(); let t = null, it = 8 * O; for (const d of c.dich()) { const q = c.xa(d, x, z) + (bo.includes(d) ? 4 * O : 0); if (q < it) { it = q; t = d; } } return t; };

  // ---- viên bay: đạn (Chỉ, mảnh Thuẫn) và lưỡi sóng (Phiến có Truy)
  const V = (s, o) => s.v.push({ x: s.n.x + s.c * 34, z: s.n.y / C().K + s.s * 34, h: 50, a: s.a, t: 0, het: 1.1, vt: 620, r: 15, duoi: [], da: new Set(), ...o });
  function buocVien(s, dt) {
    const c = C(), K = c.K, h = HE[s.he];
    for (const v of s.v) {
      if (v.xong) { v.xong += dt; continue; } v.t += dt;
      if (v.duoi1) { if (!v.muc || !c.dich().includes(v.muc)) v.muc = dichGan(v.x, v.z); if (v.muc) { const m = Math.atan2(c.zz(v.muc) - v.z, v.muc.x - v.x), l = Math.atan2(Math.sin(m - v.a), Math.cos(m - v.a)), q = (3.4 + v.t * 5) * dt; v.a += kep(l, -q, q); } }
      v.x += Math.cos(v.a) * v.vt * dt; v.z += Math.sin(v.a) * v.vt * dt; v.duoi.unshift([v.x, v.z * K - v.h]); if (v.duoi.length > 12) v.duoi.pop();
      if (Math.random() < dt * (v.luoi ? 40 : 30)) c.tia(v.x + rand(-1, 1) * (v.luoi ? v.r : 4), v.z, v.luoi ? rand(4, 40) : v.h, v.a + Math.PI, rand(10, 80), rand(0, 70), h.cs[1 + tron(rand(0, 2))], .4, 3);
      for (const d of c.dich()) if (!v.da.has(d) && c.xa(d, v.x, v.z) < v.r + 18) { v.da.add(d); trung(s, d, v.st, v.a, v.luoi ? 54 : 44); if (!v.luoi) { no(v); break; } }
      if (!v.xong && (v.t > v.het || c.chan(v.x, v.z * K))) no(v);
    }
    function no(v) { v.xong = .001; c.lac(v.nho ? 1 : 3); if (s.he === 'hoa') { window.Am?.phat('lua-phut', { to: v.nho ? .4 : .8 }); c.khoi(v.x, v.z, v.h * .5, 60, 13, .6); } else window.Am?.phat('trung-nhe'); for (let i = 0; i < (v.nho ? 7 : 14); i++) c.tia(v.x, v.z, v.h * .7, rand(0, TAU), rand(40, 220), rand(20, 240), h.cs[1 + i % 3], .55, 4); VatLy?.va?.({ h: 'tron', x: v.x, z: v.z, r: 20 }, v.nho ? 1 : 2, s.he, s.daCham); }
  }
  function veVien(s) {
    const c = C(), h = HE[s.he], K = c.K, g = c.g;
    for (const v of s.v) {
      const x = v.x, y = v.z * K - v.h, k = v.nho ? .68 : 1;
      if (v.xong) { const u = v.xong / .32; if (u < 1) { c.quang(x, y, 90 * k, h.quang, .9 * (1 - u)); if (s.he === 'hoa') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = 30 * k * ez(u); c.lua(x + Math.cos(a) * r, y + Math.sin(a) * r * .7 + 14, 1.4 * k * (1 - u), i); } else HinhHe.ve(g, 'nuoc-te', u * .39, x, y + 16, v.nho ? 1 : 2); } continue; }
      if (v.luoi) { const mo = kep(v.t / .18, .3, 1) * kep((v.het - v.t) / .2, 0, 1); song(g, v.x - Math.cos(v.a) * v.r * .9, v.z - Math.sin(v.a) * v.r * .9, v.r * 1.15, v.a, .85, mo, s.he, v.t); c.quang(x, v.z * K - 20, v.r * 1.6, h.quang, .5 * mo); continue; }
      v.duoi.forEach(([a, b], i) => { const r = 11 * k * (1 - i / 12); if (r > 1) c.cau(a, b + (s.he === 'hoa' ? Math.sin(i + v.t * 30) * 2 : 0), r, h.cs[i > 6 ? 0 : 1]); }); v.duoi.slice(0, 5).forEach(([a, b], i) => c.cau(a, b, (8 - i * 1.4) * k, h.cs[2])); c.quang(x, y, 64 * k, h.quang, .7); c.cau(x, y, 13 * k, h.cs[1]); c.cau(x, y, 9 * k, h.cs[2]); c.cau(x - 2, y - 2, 4 * k, h.cs[3]);
      if (s.he === 'hoa') for (let i = 0; i < 3; i++) c.lua(x - Math.cos(v.a) * i * 9, y + 12 * k - Math.sin(v.a) * K * i * 9, (1 - i * .2) * k, i);
    } g.globalAlpha = 1;
  }
  // một dải lửa hay sóng nước uốn theo cung trên mặt đất, cao ở giữa, thấp hai đầu
  function song(g, x, z, r, a, nua, al, he, t) {
    const c = C(), K = c.K, cs = HE[he].cs; if (al <= 0) return;
    if (he === 'hoa') { const n = Math.max(4, tron(r * nua / 9)); for (let i = 0; i <= n; i++) { const q = a + nua * (i / n * 2 - 1), v = 1 - (i / n * 2 - 1) ** 2; c.lua(x + Math.cos(q) * r, (z + Math.sin(q) * r) * K + 4, (.75 + .95 * v + .2 * Math.sin(i * 2.3 + t * 20)) * al, i); } return; }
    const n = Math.max(12, tron(r * nua * 2 / 3)); for (const [m, f, lui] of [[0, 1, 8], [1, .92, 4], [2, .55, 1], [3, .22, 0]]) { g.fillStyle = cs[m]; g.globalAlpha = .92 * al; for (let i = 0; i <= n; i++) { const p = i / n * 2 - 1, q = a + nua * p, v = 1 - p * p, H = tron((10 + 40 * v) * (m === 3 ? 1 : f) * al * (.8 + .2 * Math.sin(i * .9 + t * 16))), X = x + Math.cos(q) * (r - lui), Y = (z + Math.sin(q) * (r - lui)) * K; if (m === 3) { if (i % 7 < 5) g.fillRect(tron(X), tron(Y - H), 4, 3); } else g.fillRect(tron(X), tron(Y - H), 4, H + 2); } } g.globalAlpha = 1;
  }

  // ---- ba hình
  const LOAI = {
    chi: { het: 2.6, ra(s) { const p = s.phan, d = s.truy, muc = []; for (const g of p ? [-.3, 0, .3] : [0]) { const m = d ? dichGan(s.x, s.z, muc) : null; if (m) muc.push(m); V(s, { a: s.a + g * (d ? 2.2 : 1), st: HINH.chi.st * (p ? .34 : 1), nho: p, r: p ? 11 : 15, vt: d ? 390 : 640, het: d ? 1.9 : 6 * O / 640, duoi1: d, muc: m }); } } },
    phien: { het: 2.4, ra(s) {
      const p = s.phan, c = C(); c.lac(3); window.Am?.phat(s.he === 'hoa' ? 'lua-phut' : 'trung-nhe');
      if (s.truy) { const muc = []; for (const g of p ? [-.8, 0, .8] : [0]) { const m = dichGan(s.x, s.z, muc); if (m) muc.push(m); V(s, { luoi: true, h: 20, a: s.a + g, st: HINH.phien.st * (p ? .34 : 1), r: p ? 30 : 52, vt: 270, het: 1.5, duoi1: true, muc: m }); } return; }
      s.quat = (p ? [-.85, 0, .85] : [0]).map(g => ({ a: s.a + g, nua: p ? .3 : .8, st: HINH.phien.st * (p ? .5 : 1), da: new Set() })); } },
    thuan: { het: 4.4, ra(s) { const c = C(), con = s.truy && !s.phan ? 14 : 22; s.n.khien = s.kh = { con, het: c.gio + 4 }; s.con = con; s.manh = s.phan ? 3 : 1; s.cham = new Map(); s.ban = .9; window.Am?.phat(s.he === 'hoa' ? 'lua-phut' : 'trung-nhe', { to: .7 }); } },
  };
  const TAM = 3.2 * O, LAU = .3; // quạt: tầm và lúc lan ra; lúc xét trúng cộng 30 cho bề dày ngọn lửa, mắt thấy chạm là trúng
  function buocQuat(s) { if (!s.quat) return; const c = C(), u = (s.t - PHAT) / LAU, r = TAM * ez(u); if (u > 1.1) return; for (const q of s.quat) for (const d of c.LOC.quat({ ...s, a: q.a, c: Math.cos(q.a), s: Math.sin(q.a) }, r + 30, q.nua)) if (!q.da.has(d)) { q.da.add(d); trung(s, d, q.st, q.a, 50); } }
  const goLa = s => s.manh > 1 || s.phan ? s.manh : 1; // số lá khiên còn lại
  function buocThuan(s, dt) {
    if (!s.kh || s.tan) return; const c = C(), n = s.n, x = n.x, z = n.y / c.K, R = s.phan ? 78 : 58, song = n.khien === s.kh && s.kh.con > 0 && s.t < PHAT + 4;
    if (song && s.phan && !s.truy) s.manh = Math.ceil(s.kh.con / s.con * 3); if (!song || s.manh < 1) { if (n.khien === s.kh) n.khien = null; s.tan = s.t; s.het = s.t + .4; for (let i = 0; i < 18; i++) c.tia(x + Math.cos(i) * R * .7, z + Math.sin(i) * R * .7, rand(10, 60), rand(0, TAU), rand(40, 160), rand(40, 160), HE[s.he].cs[1 + i % 3], .5, 4); return; }
    for (const d of c.dich()) if (c.xa(d, x, z) < R + 8 && !((s.cham.get(d) || 0) > s.t)) { s.cham.set(d, s.t + .8); trung(s, d, HINH.thuan.st * (s.phan ? s.manh / 3 : 1), Math.atan2(c.zz(d) - z, d.x - x), 38); }
    if (s.truy && (s.ban -= dt) <= 0 && s.t < PHAT + 3.7) { const m = dichGan(x, z); if (m) { s.ban = 1; const i = s.v.length, a = gocLa(s, 0); V(s, { x: x + Math.cos(a) * R, z: z + Math.sin(a) * R, a, st: 9, nho: true, r: 11, vt: 390, het: 1.6, duoi1: true, muc: m }); if (s.phan) { s.manh = 3 - i - 1; s.kh.con = Math.min(s.kh.con, s.con * s.manh / 3); s.het = Math.max(s.het, s.t + 2.1); } } }
  }
  const gocLa = (s, i) => s.t * 3.1 + i * TAU / (s.phan ? 3 : 6);
  function veLa(s, ds) { // lá khiên bay quanh người, nửa sau vẽ trước người, nửa trước vẽ sau
    if (!s.kh || s.tan) return; const c = C(), K = c.K, h = HE[s.he], x = s.n.x, y = s.n.y, mo = ez((s.t - PHAT) / .25) * (s.t > PHAT + 3.4 ? .55 + .45 * Math.sin(s.t * 26) : 1), R = (s.phan ? 78 : 58) * mo;
    for (let i = 0, N = s.phan ? goLa(s) : 6; i < N; i++) { const a = gocLa(s, i), X = x + Math.cos(a) * R, Y = y + Math.sin(a) * R * K; ds.push({ y: Y, ve: () => {
      const g = c.g, k = s.phan ? 1.35 : 1; c.quang(X, Y - 34, 44 * k, h.quang, .45);
      if (s.he === 'hoa') { c.lua(X, Y - 8, 1.5 * k * mo, i); c.lua(X - Math.cos(a + 1.57) * 9, Y - 12 - Math.sin(a + 1.57) * 9 * K, 1.05 * k * mo, i + 3); c.cau(X, Y - 26, 5 * k, h.cs[2]); }
      else for (const [m, w, H] of [[0, 15, 46], [1, 12, 42], [2, 6, 34], [3, 2, 22]]) { g.fillStyle = h.cs[m]; g.globalAlpha = m === 0 ? .7 : .85; for (let q = -H * k / 2; q < H * k / 2; q += 2) { const e = tron(w * k * Math.sqrt(Math.max(0, 1 - (q / (H * k / 2)) ** 2)) / 2) * 2; if (e) g.fillRect(tron(X - e / 2 + Math.sin(q * .16 + s.t * 9) * 2), tron(Y - 34 + q), e, 2); } g.globalAlpha = 1; }
    } }); }
  }
  function taoChieu(c0) {
    const L = LOAI[c0.hinh], H = HE[c0.he]; return { ten: c0.ten?.trim() || goiTen(c0), loai: c0.hinh === 'thuan' ? 'Hộ thân' : 'Ngộ Pháp', he: c0.he, suc: c0.hinh === 'thuan' ? 0 : 2, het: L.het, ngam: { h: 'than' },
      vao(s) { s.he = c0.he; s.v = []; s.daCham = new Set(); s.phan = c0.ngo.includes('phan'); s.truy = c0.ngo.includes('truy'); s.moc(PHAT, () => { s.x = s.n.x; s.z = s.n.y / C().K; L.ra(s); }); },
      buoc(s, dt) { buocQuat(s); buocThuan(s, dt); buocVien(s, dt); },
      dat(s) { const c = C(), K = c.K; if (s.quat) { const u = (s.t - PHAT) / (LAU + .5); if (u < 1) for (const q of s.quat) c.vung(c.D.quat(s.x, s.z * K, TAM * ez(u * 2.2), q.a, q.nua), 0, .5 * (1 - u)); } if (s.kh && !s.tan) { const R = (s.phan ? 78 : 58) * ez((s.t - PHAT) / .25); c.elip(s.n.x, s.n.y, R, 3, H.cs[1], .8); c.elip(s.n.x, s.n.y, R - 5, 2, H.cs[2], .5); if (s.truy) for (let i = 0; i < 4; i++) { const a = i * TAU / 4 - s.t * .8, g = c.g; g.globalAlpha = .95; for (let k = 0; k < 7; k++) { const r = R + 8 + k * 3, w = (6 - k) * 2 + 3; g.fillStyle = H.cs[k > 3 ? 3 : 2]; g.fillRect(tron(s.n.x + Math.cos(a) * r - w / 2), tron(s.n.y + Math.sin(a) * r * K - w * K / 2), w, tron(w * K)); } g.globalAlpha = 1; } /* bốn mũi nhọn chỉ ra ngoài: khiên có Truy, sẽ tự bắn */ } for (const v of s.v) if (!v.xong) { c.elip(v.x, v.z * K, v.luoi ? v.r : v.r * .8, 2, H.cs[0], .5); } },
      dung(s, ds) { veLa(s, ds); },
      sang(s) { const c = C(), K = c.K; if (s.t < PHAT) { const x = s.n.x + s.c * 36, y = s.n.y + s.s * 36 * K - 50, u = s.t / PHAT; c.quang(x, y, 24 + 40 * u, H.quang, .9 * u); c.cau(x, y, 3 + 9 * u, H.cs[1]); c.cau(x, y, 2 + 5 * u, H.cs[2]); } if (s.quat) { const u = (s.t - PHAT) / LAU, r = TAM * ez(u), al = u < 1 ? 1 : 1 - (u - 1) / .9; if (al > 0) for (const q of s.quat) { song(c.g, s.x, s.z, Math.max(20, r), q.a, q.nua, al, s.he, s.t); if (u < 1.3) song(c.g, s.x, s.z, Math.max(14, r * .62), q.a, q.nua * .8, al * .7, s.he, s.t + 1); c.quang(s.x + Math.cos(q.a) * r * .8, (s.z + Math.sin(q.a) * r * .8) * K - 16, 110, H.quang, .6 * al); } } veVien(s); },
      den(s) { const K = C().K, ds = []; if (s.t < PHAT + .5) ds.push([s.n.x, s.n.y - 40, 170, H.quang, .7 * (1 - s.t / (PHAT + .5))]); if (s.kh && !s.tan) ds.push([s.n.x, s.n.y - 30, 170, H.quang, .5]); for (const v of s.v) { const a = v.xong ? .9 - v.xong * 2.6 : .7; if (a > 0) ds.push([v.x, v.z * K - v.h, v.nho ? 110 : 170, H.quang, a]); } return ds; } };
  }
  function tung(c0 = ct) { // tự nhắm kẻ đang được nhắm, không có thì đánh theo hướng đang nhìn
    const n = window.Chieu?.n; if (!n || !window.Ham?.trong || hoi > 0 || n.khoa || n.do || ng.bay) return false; const K = C().K, m = Chieu.muc && Math.hypot(Chieu.muc.x - ng.x, (Chieu.muc.y - ng.y) / K) < 8 * O ? Chieu.muc : null, a = m && c0.hinh !== 'thuan' ? Math.atan2((m.y - ng.y) / K, m.x - ng.x) : n.goc;
    hoi = HINH[c0.hinh].hoi; n.goc = a; Chieu.BC.tha(taoChieu(c0), Chieu.phai, n, a); dt_ = { t: 0 }; return true;
  }
  function buoc(dt) { hoi = Math.max(0, hoi - dt); const n = window.Chieu?.n; if (!dt_ || !n) return; dt_.t += dt; if (n.khoa) { dt_ = null; return; } if (dt_.t > .4) { if (n.dt === 'phep') n.dt = null; dt_ = null; } else { n.dt = 'phep'; n.i = dt_.t / .4 * 7.9; } }
  const chiuDon = () => { const n = Chieu.n; Chieu.BC.danhNguoi(n, { tu: { x: n.x + Math.cos(n.goc) * 60, y: n.y + Math.sin(n.goc) * 60 * C().K }, st: 9, trung: () => true }); }; // thử khiên: nhận một đòn 9 sát thương

  // ---- bảng ghép
  let bang = null; const tao = (t, lop, cha, chu) => { const e = document.createElement(t); if (lop) e.className = lop; if (chu !== undefined) e.textContent = chu; cha?.append(e); return e; };
  function dung() {
    bang = tao('div'); bang.id = 'ghep-chieu'; bang.hidden = true; bang.setAttribute('role', 'dialog'); bang.setAttribute('aria-label', 'Ghép chiêu'); document.getElementById('khung').append(bang); const hop = tao('div', 'hop', bang), dau = tao('div', 'dau', hop); tao('h2', '', dau, 'Ngộ Pháp'); const x = tao('button', 'dong', dau, 'Đóng'); x.onclick = dong; bang.noi = tao('div', 'noi', hop);
    bang.onclick = e => { if (e.target === bang) dong(); }; bang.addEventListener('keydown', e => { e.stopPropagation(); if (e.code === 'Escape') dong(); });
  }
  function ve(giuTen) {
    const N = bang.noi, han = CANH[ct.canh][1]; if (!giuTen) {
      N.replaceChildren(); const hang = (t, ds, nay, f) => { const e = tao('div', 'hang-g', N); tao('b', '', e, t); const g = tao('div', 'chon', e); g.setAttribute('role', 'group'); g.setAttribute('aria-label', t); for (const [k, n, ta, khoa] of ds) { const q = tao('button', '', g); tao('span', '', q, n); if (ta) tao('small', '', q, ta); q.dataset.k = k; q.setAttribute('aria-pressed', nay(k)); q.disabled = !!khoa; q.onclick = () => { f(k); luu(); ve(); bang.querySelector(`[aria-label="${t}"] [data-k="${k}"]`)?.focus(); }; } };
      hang('Cảnh giới', CANH.map(([n, v], i) => [i, n, `${v} ngộ`]), k => k === ct.canh, k => { ct.canh = k; ct.ngo = ct.ngo.slice(0, CANH[k][1]); });
      hang('Hình', Object.entries(HINH).map(([k, v]) => [k, v.ten, v.dai]), k => k === ct.hinh, k => { ct.hinh = k; }); hang('Hệ', Object.entries(HE).map(([k, v]) => [k, v.ten, v.dai]), k => k === ct.he, k => { ct.he = k; });
      hang('Ngộ', Object.entries(NGO).map(([k, v]) => [k, v.ten, han ? `${v.dai}, ${v.gia}` : 'Trúc Cơ mới mở', !han]), k => ct.ngo.includes(k), k => { ct.ngo = ct.ngo.includes(k) ? ct.ngo.filter(q => q !== k) : [...ct.ngo, k].slice(-han); ct.ngo.sort(); });
      const e = tao('label', 'hang-g', N); tao('b', '', e, 'Tên chiêu'); const i = bang.ten = tao('input', '', e); i.maxLength = 20; i.value = ct.ten; i.placeholder = goiTen(ct); i.autocomplete = 'off'; i.oninput = () => { ct.ten = i.value; luu(); capNut(); };
      const h = tao('div', 'cuoi', N), t = tao('button', 'thu', h, 'Thi triển'); h.prepend(e); t.onclick = () => { dong(); hoi = 0; tung(); }; /* bấm từ bảng là để thử kiểu vừa ghép nên không bắt chờ hồi */
    } capNut();
  }
  const capNut = () => dispatchEvent(new CustomEvent('ghepchieu'));
  function mo() { if (!bang) dung(); if (ng.bay) return; bang.hidden = false; ve(); bang.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); } function dong() { if (!bang || bang.hidden) return; bang.hidden = true; document.activeElement?.blur?.(); }
  return { HINH, HE, NGO, CANH, mo, dong, tung, buoc, chiuDon, taoChieu, goiTen, ten, get ct() { return ct; }, get hoi() { return hoi; }, get dangMo() { return !!bang && !bang.hidden; } };
})();
