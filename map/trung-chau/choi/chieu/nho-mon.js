// Cách đánh 28 cuốn của Nho môn. Số liệu ở ky-nang/goi.json; ky-nang.js gọi KieuNho(T) với T là đồ nghề của nó. Nạp trước ky-nang.js.
// Dấu của phái là Mực Ấn (mục tiêu.mucAn): chiêu gieo thì cộng, Chữ Phá, Mực Vũ Phiến, Vạn Tự Quy Tông thì nổ hết. Bốn chiêu cũ (Chữ Trảm, Quạt Phiến Phong, Chữ Cấm, Ngôn Xuất Pháp Tùy) giữ hình trong bo-chieu.js, chỉ lấy số mới.
window.KieuNho = T => {
  const { kep, lan, PI, TAU, khi, thieu, trungAi, con } = T, NG = ['#2f9f7c', '#a8ffdc', '#ffffff'], NGOC = '#48b08e', SANG = '#a2e8c8', GIAY = '#f0ebd8', MUC = '#0d111a', TOE = ['#ffffff', '#c8ffe8', '#4fd6a4'], rand = (a, b) => a + Math.random() * (b - a), tr = Math.round;
  const MAX = 5, LAU = 8, gio = () => T.C.gio, soMuc = d => d.mucAn && d.mucAn.het > gio() ? d.mucAn.n : 0, an = (d, n = 1) => { d.mucAn = { n: Math.min(MAX, soMuc(d) + n), het: gio() + LAU }; };
  let K = .5; addEventListener('gocnhin', e => { K = e.detail; });
  const O = 52, st = k => k.nhan * T.D.quyDoi.st;

  // ---- đồ vẽ của phái: giọt mực, mảnh giấy, bút, sách, chữ
  const giot = (x, z, h, n, a = 0, rong = PI, v = 200, vh = 170) => { for (let i = 0; i < n; i++) { const b = a + rand(-rong, rong), w = rand(v * .3, v); T.C.them({ loai: 'muc', x: x + rand(-6, 6), z, h: h * rand(.6, 1.3), vx: Math.cos(b) * w, vz: Math.sin(b) * w, vh: rand(10, vh), g: 700, can: .9, c: 1 + i % 4, doi: 2.6, tham: 1 }); } };
  const manh = (x, z, h, n, v = 150) => { for (let i = 0; i < n; i++) { const b = rand(0, TAU); T.C.them({ loai: 'la', x, z, h: rand(6, h), vx: Math.cos(b) * rand(30, v), vz: Math.sin(b) * rand(30, v), vh: rand(40, 170), g: 150, can: 1.6, luon: 40, mau: i % 3 ? GIAY : SANG, c: 3, doi: rand(.7, 1.3) }); } };
  const trung = (s, d, v, o = {}, gieo = 0) => { const a = o.goc ?? s.a; T.C.danh(s, d, v, { goc: a, r: 46, khung: .03, rung: 3, cs: NG, mau: '#a8ffdc', ...o }); T.C.toe(d.x, T.C.zz(d) + 2, 50, 6, TOE, a, 1, 420); giot(d.x, T.C.zz(d), 50, o.lon ? 12 : 5, a, 1.1, 190); if (gieo) an(d, gieo); };
  const tamRa = (s, d) => Math.atan2(T.C.zz(d) - s.dz, d.x - s.dx); // góc từ tâm chỗ đánh ra mục tiêu
  const chuV = (ten, x, y, k, kieu = 0, a = 1, dep = 1) => { if (a <= .02 || k < 2) return; const g = T.C.g; g.globalAlpha = kep(a, 0, 1); g.drawImage(T.C.chu(ten, kieu), tr(x - k / 2), tr(y - k * dep / 2), tr(k), tr(k * dep)); g.globalAlpha = 1; }, CHU = ['ngon', 'phong', 'tram', 'cam', 'dinh', 'pha', 'lenh'];
  function but(q, x, y, L, goc, a = 1, W = L * .1) { // bút lông: x y là ngòi, goc là hướng từ ngòi lên cán
    const c = Math.cos(goc), s = Math.sin(goc), o = q.globalAlpha; q.globalAlpha = o * kep(a, 0, 1); for (const vien of [1, 0]) for (let i = 0; i < L; i += 2) { const u = i / L, w = (u < .1 ? .25 + u * 6 : u < .3 ? 1.1 - Math.abs(u - .2) * 2 : u < .37 ? .95 : u > .95 ? .8 : .62) * W, m = vien ? '#0b0f18' : u < .12 ? '#1c2638' : u < .3 ? GIAY : u < .37 ? NGOC : u > .95 ? NGOC : '#7a4a26', e = vien ? w + 3 : w; q.fillStyle = m; q.fillRect(tr(x + c * i - e / 2), tr(y + s * i - e / 2), Math.max(2, tr(e)), Math.max(2, tr(e))); if (!vien && u > .37 && u < .95) { q.fillStyle = '#b9793f'; q.fillRect(tr(x + c * i - e / 2), tr(y + s * i - e / 2), Math.max(1, tr(e * .35)), 2); } } q.globalAlpha = o;
  }
  function sach(q, x, y, w, a = 1, lat = 0) { // sách mở; lat: trang đang lật
    const h = w * .52, o = q.globalAlpha; q.globalAlpha = o * kep(a, 0, 1); q.fillStyle = '#0b0f18'; q.fillRect(tr(x - w / 2 - 3), tr(y - h / 2 - 1), tr(w + 6), tr(h + 5)); q.fillStyle = '#2d6b58'; q.fillRect(tr(x - w / 2 - 1), tr(y - h / 2 + 1), tr(w + 2), tr(h + 1));
    for (const e of [-1, 1]) for (let i = 0; i < w / 2; i += 2) { const dy = Math.sin(i / (w / 2) * PI) * h * .1; q.fillStyle = i < 4 ? '#c9bf9f' : i / (w / 2) > .85 ? '#dcd3b8' : GIAY; q.fillRect(tr(x + (e < 0 ? -i - 2 : i)), tr(y - h / 2 - dy), 2, tr(h)); } q.fillStyle = '#1c2638'; const n = Math.max(2, Math.floor(w / 18)); for (const e of [-1, 1]) for (let i = 1; i <= n; i++) q.fillRect(tr(x + e * w / 2 * i / (n + 1) - 1), tr(y - h * .34), Math.max(1, tr(w / 50)), tr(h * (.4 + (i * 7 % 3) * .12))); if (lat) { const u = lat % 1, X = Math.cos(u * PI) * w / 2; q.fillStyle = '#ffffff'; q.fillRect(tr(Math.min(x, x + X)), tr(y - h / 2 - Math.sin(u * PI) * h * .4), Math.max(2, tr(Math.abs(X))), tr(h)); } q.globalAlpha = o;
  }
  const dia = (x, y, r, a, m = MUC) => { const g = T.C.g; if (r < 1 || a <= .02) return; g.globalAlpha = a; g.fillStyle = m; const n = Math.ceil(r * K); for (let i = -n; i <= n; i += 2) { const w = r * Math.sqrt(Math.max(0, 1 - i * i / (n * n))) * (.94 + (Math.abs(i * 7) % 5) * .015); g.fillRect(tr(x - w), tr(y + i), tr(w * 2), 2); } g.globalAlpha = 1; };
  const vong = (x, y, R, u, m = '#d8fff0', d = 4) => { if (u >= 0 && u < 1) T.C.elip(x, y, R * T.C.ez(u), d, m, 1 - u); };

  // ---- khung chung: lấy đà, giờ khoá tay, đèn
  const gom = (s, dt, lay, tay = 'danh1') => { const t = s.t; s.nv(t < lay ? tay : 'danh3', t < lay ? 1 + Math.min(2, t / lay * 2) : 3 + (t - lay) * 9, t < lay ? '#7df0c8' : 0); if (t < lay) T.C.hut(s, 56, '#a8ffdc', dt, 60); };
  const den = (r, f) => s => [[...(f ? f(s) : [s.dx ?? s.n.x, (s.dz ?? s.n.y / K) * K]), r, '#9fffe0', .8 * kep(s.t * 5, .2, 1) * kep((s.het - s.t) * 2.5, 0, 1)]];
  const M = (k, b, ngam, o, tre = .8, them = .2) => ({ hoi: k.hoi, tay: b.layDa + them, het: b.layDa + tre, ngam, thieu: thieu(k), buoc(s, dt) { gom(s, dt, b.layDa); }, hinhNut: q => q.drawImage(T.icon, (k.so_ % 7) * 48 + 3, Math.floor(k.so_ / 7) * 48 + 3, 42, 42, 0, 0, 48, 48), ...o });
  const dat = (b, R, h = 'tron') => ({ h, r: R, xa: b.tam * O }), nhac = (s, b, R) => { if (s.t < b.layDa) { T.C.vung(T.C.D.tron(s.dx, s.dz * K, R), s.t / b.layDa, .85); return true; } };

  return { soMuc, an, veDau(q, d) { // giọt mực viền ngọc dưới chân mục tiêu
      const n = soMuc(d); for (let i = 0; i < n; i++) { const x = tr(d.x + (i - (n - 1) / 2) * 13), y = tr(d.y + 18); q.globalAlpha = Math.min(1, (d.mucAn.het - gio()) * 2); for (const [m, e] of [['#e8fff6', 2], [NGOC, 1], [MUC, 0]]) { q.fillStyle = m; q.fillRect(x - 3 - e, y - 2 - e, 7 + e * 2, 6 + e * 2); q.fillRect(x - 1 - e, y - 6 - e, 3 + e * 2, 5 + e); } q.fillStyle = '#ffffff'; q.fillRect(x - 2, y - 1, 2, 2); q.globalAlpha = 1; } },
    KIEU: {
    nhoCu(k, b) { // chiêu cũ, số mới; dat: đánh ở điểm ngắm chứ không quanh mình
      const cu = T.C.goc('nho-mon', b.o), R = b.r && b.r * O; return { ...cu, hoi: k.hoi, thieu: thieu(k), st: st(k), day_: b.day, R, gieo: b.gieo ? d => an(d) : null, ngam: { ...cu.ngam, ...(R ? { r: R } : {}), ...(b.dat ? { h: 'tron', xa: b.tam * O } : {}) }, hinhNut: M(k, b, {}, {}).hinhNut,
        vao(s) { khi(s, k); if (b.dat) { s.x = s.dx; s.z = s.dz; s.y = s.dz * K; } cu.vao.call(this, s); } };
    },

    phiMuc(k, b) { // vật bay thẳng, trúng kẻ đầu tiên: giot (giọt mực), but (ba mũi bút), gian (thẻ ngọc quay)
      const DAI = b.tam * O, V = b.v || 820, CACH = .1, v1 = st(k) / k.so;
      return M(k, b, { h: 'duong', dai: DAI, rong: b.rong || 18 }, {
        vao(s) { khi(s, k); s.v = Array.from({ length: k.so }, (_, i) => ({ d: 40, ban: b.layDa + i * CACH, le: k.so > 1 ? (i - 1) * 9 : 0 })); for (const v of s.v) s.moc(v.ban, () => { const [x, z] = T.C.at(s, 44, v.le); giot(x, z, 48, 3, s.a, .6, 160, 80); }); },
        buoc(s, dt) { const t = s.t; if (k.so > 1 && t > b.layDa) s.nv('dam', 2 + (t - b.layDa) * 9); else gom(s, dt, b.layDa); for (const v of s.v) { if (t < v.ban || v.xong) continue; v.d += V * dt; const [x, z] = T.C.at(s, v.d, v.le), d = trungAi(x, z, 26); if (Math.random() < dt * 30) T.C.them({ loai: 'muc', x, z, h: rand(38, 54), g: 500, c: 1, doi: 2, tham: 1 }); if (d) { v.xong = t; trung(s, d, v1, { day: (b.day || .12) * O, r: b.hinh === 'gian' ? 58 : 44, khung: k.so > 1 ? .02 : .04 }, b.gieo && !s.da_?.has(d) ? b.gieo : 0); (s.da_ ||= new Set()).add(d); if (b.hinh === 'gian') manh(d.x, T.C.zz(d), 70, 9); else T.C.buiVong(d.x, T.C.zz(d), 6, 5, 40, 80, 6, 9, .3); } else if (v.d > DAI || T.C.chan(x, z * K)) { v.xong = t; giot(x, z, 46, 4, s.a, 1, 90, 60); } } },
        dat(s) { if (s.t < b.layDa) T.C.vung(T.C.D.duong(s.x, s.y, DAI, b.rong || 18, s.a), s.t / b.layDa, .7); },
        sang(s) { const g = T.C.g, t = s.t, goc = Math.atan2(s.s * K, s.c); if (t < b.layDa) { const x = s.n.x + s.c * 46, y = s.n.y + s.s * 46 * K - 48, u = t / b.layDa; T.C.quang(x, y, 16 + 20 * u, '#7df0c8', .8 * u); g.fillStyle = MUC; g.fillRect(tr(x - 5 * u), tr(y - 5 * u), tr(10 * u), tr(10 * u)); return; }
          for (const v of s.v) { if (t < v.ban || v.xong) continue; const [x, z] = T.C.at(s, v.d, v.le), y = z * K - 48, L = Math.min(v.d - 30, b.hinh === 'but' ? 100 : 74), X = x - s.c * L, Y = y - s.s * L * K; T.C.tuyen(X, Y, x, y, 9, NGOC, .35); T.C.tuyen(lan(X, x, .35), lan(Y, y, .35), x, y, 5, MUC, .95); T.C.tuyen(lan(X, x, .6), lan(Y, y, .6), x, y, 2, '#e8fff6', .9);
            if (b.hinh === 'but') { but(g, x + Math.cos(goc) * 16, y + Math.sin(goc) * 16, 62, goc + PI, 1, 8); T.C.quang(x, y, 26, '#a8ffdc', .7); } else if (b.hinh === 'gian') { g.save(); g.translate(tr(x), tr(y)); g.rotate(t * 26); for (const [m, w, h] of [['#0b0f18', 46, 18], ['#2d6b58', 42, 14], [SANG, 38, 10]]) { g.fillStyle = m; g.fillRect(-w / 2, -h / 2, w, h); } g.fillStyle = MUC; for (const e of [-12, -4, 4, 12]) g.fillRect(e - 1, -3, 3, 6); g.restore(); T.C.quang(x, y, 34, '#a8ffdc', .5); } else { for (const [m, r] of [['#7df0c8', 11], [MUC, 8]]) { g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.fillStyle = '#ffffff'; g.fillRect(tr(x - 4), tr(y - 5), 3, 3); } } },
        den: s => s.v.filter(v => s.t > v.ban && !v.xong).map(v => { const [x, z] = T.C.at(s, v.d); return [x, z * K - 40, 110, '#9fffe0', .7]; }) }, DAI / V + k.so * CACH + .3, k.so > 1 ? .34 : .14);
    },

    chuAn(k, b) { // viết một chữ rồi ấn xuống một kẻ. dinh: ghim chân; pha: nổ hết Mực Ấn
      const R = b.r * O, pha = b.chu === 'pha', LEN = b.khoa || .5;
      return M(k, b, dat(b, R), {
        vao(s) { khi(s, k); s.muc = trungAi(s.dx, s.dz, R + 14); s.moc(b.layDa, () => { const d = s.muc && con(s.muc) ? s.muc : trungAi(s.dx, s.dz, R); s.no = 1; s.co = 0; T.C.lac(pha ? 5 : 3); T.C.buiVong(s.dx, s.dz, 14, 12, 70, 160, 7, 12, .4); if (!d) return; s.muc = d; s.dx = d.x; s.dz = T.C.zz(d); if (pha) { s.co = soMuc(d); d.mucAn = null; const c = s.co; trung(s, d, st(k) + b.moiDau * c, { day: 6 + c * 4, r: 56 + c * 11, khung: .05 + c * .012, rung: 4 + c * 1.4, lon: c > 1 }); manh(s.dx, s.dz, 90, 8 + c * 5, 120 + c * 40); if (c) T.C.nut(s.dx, s.dz, 26 + c * 8, '#7df0c8'); } else { trung(s, d, st(k), { day: 0, khung: .05, rung: 4 }, b.gieo); d.trung?.({ khoa: b.khoa }); } }); },
        buoc(s, dt) { gom(s, dt, b.layDa); if (!s.no && s.muc && con(s.muc)) { s.dx = s.muc.x; s.dz = T.C.zz(s.muc); } },
        dat(s) { const x = s.dx, y = s.dz * K; if (!s.no) return T.C.vung(T.C.D.tron(x, y, R), s.t / b.layDa, .8); const v = s.t - b.layDa, a = kep((s.het - s.t) * 5, 0, 1); if (pha) { vong(x, y, 60 + s.co * 16, v / .35, '#e8fff6', 5); return; } dia(x, y, 40, .35 * a); T.C.elip(x, y, 42, 3, '#7df0c8', a); for (let i = 0; i < 4; i++) { const p = PI / 4 + i * PI / 2; T.C.tuyen(x + Math.cos(p) * 46, y + Math.sin(p) * 46 * K, x + Math.cos(p) * 14, y + Math.sin(p) * 14 * K, 6, MUC, .9 * a); T.C.tuyen(x + Math.cos(p) * 46, y + Math.sin(p) * 46 * K, x + Math.cos(p) * 14, y + Math.sin(p) * 14 * K, 2, '#a8ffdc', a); } },
        sang(s) { const x = s.dx, y = s.dz * K, v = s.t - b.layDa; if (v < 0) { const u = s.t / b.layDa; T.C.quang(x, y - 60, 50 * u, '#7df0c8', .5); const g = T.C.g, im = T.C.viet(b.chu, u * 1.15); g.drawImage(im, tr(x - 60), tr(y - 190 + 40 * u ** 4), 120, 120); return; } if (pha) { const p = v / .4; if (p < 1) { const k = 150 - 40 * T.C.ez(p * 3); T.C.quang(x, y - 50, 90 + s.co * 18, '#a8ffdc', 1 - p); chuV(b.chu, x, y - 56, k, v < .07 ? 1 : 0, 1 - p); for (let i = 0; i < 2 + s.co; i++) { const q = i / (2 + s.co) * TAU + .4, L = (40 + s.co * 14) * T.C.ez(p * 1.5); T.C.tuyen(x + Math.cos(q) * L * .4, y - 52 + Math.sin(q) * L * .3, x + Math.cos(q) * L * 1.5, y - 52 + Math.sin(q) * L * 1.1, 6 * (1 - p), i % 2 ? '#ffffff' : '#7df0c8', 1 - p); } } } else { const a = kep((s.het - s.t) * 5, 0, 1); chuV(b.chu, x, y - 58, 78 + 60 * (1 - T.C.ez(v * 7)), v < .08 ? 1 : 2, .9 * a); if (v < .2) T.C.quang(x, y - 50, 90, '#a8ffdc', 1 - v * 5); } },
        den: den(170) }, LEN + .15);
    },

    phanBut(k, b) { // bút khổng lồ bổ xuống gần người
      const R = b.r * O;
      return M(k, b, dat(b, R), {
        vao(s) { khi(s, k); s.moc(b.layDa, () => { s.no = 1; T.C.lac(9); T.C.nut(s.dx, s.dz, 50, '#7df0c8'); T.C.buiVong(s.dx, s.dz, 18, 18, 130, 270, 9, 16, .5); giot(s.dx, s.dz, 10, 18, 0, PI, 260, 260); for (let i = 0; i < 8; i++) T.C.da(s.dx, s.dz, rand(0, TAU), rand(60, 190), rand(160, 340), 2 + i % 3); const d = trungAi(s.dx, s.dz, R + 16); if (d) trung(s, d, st(k), { day: b.day * O, nga: 1, khung: .09, rung: 8, r: 84, lon: 1 }); }); },
        dat(s) { const x = s.dx, y = s.dz * K; if (nhac(s, b, R)) return; const v = s.t - b.layDa; dia(x, y, 44, .55 * kep((s.het - s.t) * 2, 0, 1)); T.C.elip(x, y, 48, 3, GIAY, kep((s.het - s.t) * 2, 0, 1)); vong(x, y, 120, v / .35, GIAY, 5); },
        dung(s, ds) { const u = s.t / b.layDa, v = s.t - b.layDa, a = kep(u * 3, 0, 1) * kep((.55 - v) * 5, 0, 1); if (a > 0) ds.push({ y: s.dz * K + 4, ve: () => but(T.C.g, s.dx, s.dz * K + 2 - (u < .8 ? 110 + 26 * u : 130 * Math.max(0, 1 - (u - .8) / .2)), 190, -PI / 2 + (u < .8 ? .35 * u : .28 * Math.max(0, 1 - (u - .8) / .2)), a, 24) }); },
        sang(s) { const v = (s.t - b.layDa) / .25; if (v >= 0 && v < 1) { T.C.quang(s.dx, s.dz * K - 20, 130, '#a8ffdc', 1 - v); T.C.tuyen(s.dx, s.dz * K - 230, s.dx, s.dz * K, 14 * (1 - v), '#ffffff', 1 - v); } }, den: den(210) }, .75, .3);
    },

    truongQuyen(k, b) { // cuộn tranh lăn mở trên đất, hai đợt sóng mực
      const DAI = b.tam * O, R = b.rong * O / 2, MO = .28, v1 = st(k) / k.so;
      return M(k, b, { h: 'duong', dai: DAI, rong: R }, {
        vao(s) { khi(s, k); for (let i = 0; i < k.so; i++) s.moc(b.layDa + .16 + i * .26, () => { s['no' + i] = s.t; T.C.lac(3); for (const d of T.C.LOC.duong(s, DAI, R)) trung(s, d, v1, { day: 6, khung: .02 }, i ? 0 : b.gieo); }); s.moc(b.layDa + .85, () => { for (let u = 60; u < DAI; u += 50) manh(...T.C.at(s, u), 14, 2, 60); }); },
        dat(s) { if (s.t < b.layDa) return T.C.vung(T.C.D.duong(s.x, s.y, DAI, R, s.a), s.t / b.layDa, .8); const g = T.C.g, v = s.t - b.layDa, dau = 34 + (DAI - 34) * T.C.ez(v / MO), dit = 34 + (DAI - 34) * kep((v - .72) / .22, 0, 1), o = (u, w) => { const [x, z] = T.C.at(s, u, w); return [x, z * K]; }, hinh = (u0, u1, w, m, a) => { g.globalAlpha = a; g.fillStyle = m; g.beginPath(); for (const [u, q] of [[u0, -w], [u1, -w], [u1, w], [u0, w]]) g.lineTo(...o(u, q)); g.fill(); g.globalAlpha = 1; }; if (dau - dit < 2) return;
          hinh(dit, dau, R + 5, '#0b0f18', .8); hinh(dit, dau, R + 2, '#2d6b58', 1); hinh(dit, dau, R - 4, GIAY, 1); for (let u = 60; u < DAI; u += 64) if (u > dit + 20 && u < dau - 30) { const c = (u * 7 % 5) / 5; for (const [w, h, m] of [[-R * .35, 30, '#8f9a94'], [R * .1, 44, '#3a4650'], [R * .4, 24, '#1c2638']]) { g.fillStyle = m; g.beginPath(); g.moveTo(...o(u - h * .7, w + 8)); g.lineTo(...o(u + c * 14, w - 12)); g.lineTo(...o(u + h * .7, w + 8)); g.fill(); } }
          for (let i = 0; i < k.so; i++) if (s['no' + i]) { const p = (s.t - s['no' + i]) / .3; if (p < 1) { const u = lan(40, DAI, p); if (u < dau && u > dit) { T.C.tuyen(...o(u, -R), ...o(u, R), 12 * (1 - p * .4), MUC, .9); T.C.tuyen(...o(u + 7, -R), ...o(u + 7, R), 4, '#7df0c8', 1 - p * .5); } } } },
        dung(s, ds) { const v = s.t - b.layDa; if (v < 0) return; const dau = 34 + (DAI - 34) * T.C.ez(v / MO), dit = 34 + (DAI - 34) * kep((v - .72) / .22, 0, 1), a = kep((s.het - s.t) * 8, 0, 1); for (const u of [dau, dit]) { const [x0, z0] = T.C.at(s, u, -R - 6), [x1, z1] = T.C.at(s, u, R + 6); ds.push({ y: Math.max(z0, z1) * K, ve: () => { T.C.tuyen(x0, z0 * K - 6, x1, z1 * K - 6, 17, '#0b0f18', a); T.C.tuyen(x0, z0 * K - 6, x1, z1 * K - 6, 12, '#7a4a26', a); T.C.tuyen(x0, z0 * K - 9, x1, z1 * K - 9, 4, '#c98a4a', a); } }); } },
        den: den(220, s => { const [x, z] = T.C.at(s, DAI * .5); return [x, z * K]; }) }, 1);
    },

    mucLong(k, b) { // rồng mực lao thẳng, xuyên người
      const DAI = b.tam * O, V = 780, R = b.rong * O / 2;
      return M(k, b, { h: 'duong', dai: DAI, rong: R }, {
        vao(s) { khi(s, k); s.d = 20; s.da_ = new Set(); s.moc(b.layDa, () => { T.C.lac(5); T.C.buiVong(s.n.x, s.n.y / K, 16, 10, 80, 160, 7, 12, .4); }); },
        than(s, d) { const [x, z] = T.C.at(s, d, Math.sin(d * .035 + s.t * 7) * 13); return [x, z * K - 46 + Math.sin(d * .03 + s.t * 5) * 6]; },
        buoc(s, dt) { gom(s, dt, b.layDa, 'danh2'); if (s.t < b.layDa || s.xong) return; s.d += V * dt; const [x, z] = T.C.at(s, s.d); if (Math.random() < dt * 60) giot(x, z, 46, 1, s.a, 2, 90, 60); for (const d of T.C.dich()) { const [u, v] = T.C.doc(s, d); if (!s.da_.has(d) && u > 0 && u < s.d + 20 && Math.abs(v) < R + 12) { s.da_.add(d); trung(s, d, st(k), { day: 14, khung: .05, rung: 5, r: 66 }); giot(d.x, T.C.zz(d), 50, 8, s.a + PI / 2, .5, 240); giot(d.x, T.C.zz(d), 50, 8, s.a - PI / 2, .5, 240); } } if (s.d > DAI + 30) { s.xong = s.t; s.het = Math.min(s.het, s.t + .4); } },
        dat(s) { if (s.t < b.layDa) T.C.vung(T.C.D.duong(s.x, s.y, DAI, R, s.a), s.t / b.layDa, .8); else dia(...T.C.at(s, Math.min(s.d, DAI)).map((v, i) => i ? v * K : v), 26, .3 * (s.xong ? 0 : 1)); },
        sang(s) { if (s.t < b.layDa) return; const g = T.C.g, duoi = s.xong ? (s.t - s.xong) * V : 0, L = 230, mau = [[NGOC, 6], [MUC, 0]], a = s.xong ? kep(1 - (s.t - s.xong) * 3, 0, 1) : 1; for (const [m, e] of mau) for (let q = L; q > 0; q -= 4) { const d = s.d - q; if (d < 24 || d < s.d - L + duoi) continue; const [x, y] = this.than(s, d), u = 1 - q / L, w = 4 + 20 * u ** .6 + e; g.globalAlpha = a * (e ? .8 : 1); g.fillStyle = m; g.fillRect(tr(x - w / 2), tr(y - w / 2), tr(w), tr(w)); if (!e && Math.floor(d / 16) % 2) { g.fillStyle = '#2d6b58'; g.fillRect(tr(x - w / 4), tr(y - w / 2), tr(w / 2), 3); } }
          const [x, y] = this.than(s, s.d), [x0, y0] = this.than(s, s.d - 14), h = Math.atan2(y - y0, x - x0); g.save(); g.globalAlpha = a; g.translate(tr(x), tr(y)); if (Math.cos(h) < 0) { g.scale(-1, 1); g.rotate(PI - h); } else g.rotate(h); for (const [m, e] of [[NGOC, 3], [MUC, 0]]) { g.fillStyle = m; g.fillRect(-16 - e, -13 - e, 28 + e * 2, 24 + e * 2); g.fillRect(8, -9 - e, 24 + e, 9 + e * 2); g.fillRect(8, 4 - e, 18 + e, 6 + e * 2); g.fillRect(-26 - e, -24 - e, 6 + e * 2, 14 + e * 2); g.fillRect(-20 - e, -18 - e, 10 + e * 2, 6 + e * 2); } g.fillStyle = '#ffffff'; g.fillRect(2, -8, 7, 5); g.fillStyle = '#48f0b0'; g.fillRect(5, -7, 4, 4); g.fillStyle = GIAY; for (const e of [12, 18, 24]) g.fillRect(e, 1, 3, 4); g.restore(); g.globalAlpha = 1; T.C.quang(x, y, 60, '#7df0c8', .5 * a); },
        den: s => s.t > b.layDa ? [[...T.C.at(s, s.d).map((v, i) => i ? v * K - 40 : v), 190, '#9fffe0', kep((s.het - s.t) * 3, 0, .8)]] : [] }, DAI / V + .5);
    },

    hoaVan(k, b) { // cánh chữ nhỏ toả hình quạt, ba nhịp
      const DAI = b.tam * O, v1 = st(k) / k.so;
      return M(k, b, { h: 'quat', r: DAI, nua: b.goc }, {
        vao(s) { khi(s, k); s.v = Array.from({ length: 27 }, (_, i) => ({ a: s.a + (i % 9 - 4) / 4 * b.goc * .92 + rand(-.06, .06), t: b.layDa + Math.floor(i / 9) * .13, c: CHU[i % 7], h: rand(26, 66), q: rand(0, 6) })); for (let i = 0; i < k.so; i++) s.moc(b.layDa + .14 + i * .13, () => { T.C.lac(2); for (const d of T.C.LOC.quat(s, DAI, b.goc)) trung(s, d, v1, { goc: Math.atan2(T.C.zz(d) - s.z, d.x - s.x), day: 5, khung: .015, rung: 2, r: 38 }, i ? 0 : b.gieo); }); },
        dat(s) { if (s.t < b.layDa) T.C.vung(T.C.D.quat(s.x, s.y, DAI, s.a, b.goc), s.t / b.layDa, .8); },
        sang(s) { for (const v of s.v) { const u = (s.t - v.t) / .42; if (u < 0 || u > 1) continue; const r = 30 + (DAI - 30) * T.C.ez(u), x = s.x + Math.cos(v.a) * r, y = s.y + Math.sin(v.a) * r * K - v.h - Math.sin(u * PI) * 10; T.C.g.globalAlpha = 1; const w = 20 * Math.abs(Math.cos(s.t * 9 + v.q)) + 6; T.C.g.globalAlpha = kep((1 - u) * 3, 0, 1); T.C.g.drawImage(T.C.chu(v.c, v.h > 46 ? 1 : 0), tr(x - w / 2), tr(y - 14), tr(w), 29); T.C.g.globalAlpha = 1; if (u > .85) T.C.quang(x, y, 14, '#a8ffdc', .7); } },
        den: den(210, s => [s.x + s.c * 90, s.y + s.s * 45 - 20]) }, .95);
    },

    mucVu(k, b) { // sóng mực bán nguyệt, nổ hết Mực Ấn trên kẻ trúng
      const DAI = b.tam * O;
      return M(k, b, { h: 'quat', r: DAI, nua: b.goc }, {
        vao(s) { khi(s, k); s.moc(b.layDa, () => { for (let i = 0; i < 26; i++) { const a = s.a + rand(-1, 1) * b.goc, r = rand(50, 120); giot(s.x + Math.cos(a) * r, s.z + Math.sin(a) * r, 30, 1, a, .2, 260, 120); } }); s.moc(b.layDa + .1, () => { T.C.lac(5); s.no = []; for (const d of T.C.LOC.quat(s, DAI, b.goc)) { const c = soMuc(d); d.mucAn = null; trung(s, d, st(k) + b.moiDau * c, { goc: Math.atan2(T.C.zz(d) - s.z, d.x - s.x), day: 16, khung: .05 + c * .01, rung: 4 + c, r: 58 + c * 8, lon: c > 2 }); if (c) s.no.push([d.x, d.y, c]); } }); },
        buoc(s, dt) { gom(s, dt, b.layDa, 'danh2'); },
        dat(s) { if (s.t < b.layDa) return T.C.vung(T.C.D.quat(s.x, s.y, DAI, s.a, b.goc), s.t / b.layDa, .8); const a = .4 * kep((s.het - s.t) * 2, 0, 1), g = T.C.g; g.globalAlpha = a; g.fillStyle = MUC; T.C.D.quat(s.x, s.y, DAI, s.a, b.goc)(T.C.ez((s.t - b.layDa) / .16)); g.fill(); g.globalAlpha = 1; },
        sang(s) { const v = s.t - b.layDa; if (v < 0) return; const u = v / .36; if (u < 1) { const R = 40 + (DAI - 50) * T.C.ez(u * 1.3); T.C.liem(s.x, s.y - 34, R, s.a - b.goc, s.a + b.goc, 1, 0, 58 * (1 - u * .6), [MUC, '#1c2638', '#e8fff6'], 1 - u * u); T.C.liem(s.x, s.y - 34, R + 8, s.a - b.goc * .9, s.a + b.goc * .9, 1, 0, 12 * (1 - u), NG, 1 - u); } for (const [x, y, c] of s.no || []) { const p = (v - .1) / .3; if (p < 1) for (let i = 0; i < c * 2; i++) { const q = i / (c * 2) * TAU, L = 20 + 60 * T.C.ez(p); T.C.tuyen(x + Math.cos(q) * L * .5, y - 50 + Math.sin(q) * L * .4, x + Math.cos(q) * L, y - 50 + Math.sin(q) * L * .8, 5 * (1 - p), i % 2 ? '#ffffff' : '#7df0c8', 1 - p); } } },
        den: den(230, s => [s.x + s.c * 90, s.y + s.s * 45 - 20]) }, .8);
    },

    mucTri(k, b) { // nghiên trút mực thành hồ, ba đợt sóng
      const R = b.r * O, NH = .4;
      return M(k, b, dat(b, R), {
        vao(s) { khi(s, k); s.moc(b.layDa, () => { giot(s.dx, s.dz, 12, 18, 0, PI, 220, 220); T.C.lac(4); }); for (let i = 0; i < k.so; i++) s.moc(b.layDa + .06 + i * NH, () => { s['no' + i] = s.t; for (const d of T.C.LOC.tron(s.dx, s.dz, R)) trung(s, d, st(k) / k.so, { goc: tamRa(s, d), day: 0, khung: .015, rung: 2, r: 38 }); for (let j = 0; j < 9; j++) { const a = rand(0, TAU), r = R * Math.sqrt(Math.random()); T.C.them({ loai: 'dom', x: s.dx + Math.cos(a) * r, z: s.dz + Math.sin(a) * r, h: 4, vh: rand(20, 60), mau: '#a8ffdc', c: 2, doi: .6 }); } }); },
        dat(s) { const x = s.dx, y = s.dz * K; if (nhac(s, b, R)) return; const v = s.t - b.layDa, r = R * T.C.ez(v / .2) * (1 - kep((v - k.so * NH) / .35, 0, 1) ** 2); dia(x, y, r + 3, .9, '#2d6b58'); dia(x, y, r, .95); T.C.elip(x, y, r, 2, '#7df0c8', .8); for (let i = 0; i < k.so; i++) if (s['no' + i]) { const p = (s.t - s['no' + i]) / .45; if (p < 1) { T.C.elip(x, y, r * p, 4, '#7df0c8', 1 - p); T.C.elip(x, y, r * p * .7, 2, '#e8fff6', 1 - p); } } T.C.g.globalAlpha = .35; T.C.g.fillStyle = '#5a7a86'; T.C.g.fillRect(tr(x - r * .5), tr(y - r * .22), tr(r * .4), 2); T.C.g.globalAlpha = 1; },
        dung(s, ds) { const v = s.t - b.layDa, u = kep(s.t / .25, 0, 1), a = u * kep((.35 - v) * 5, 0, 1); if (a <= 0) return; ds.push({ y: s.dz * K + 6, ve: () => { const g = T.C.g, x = s.dx, y = s.dz * K - 150, ng = kep((s.t - b.layDa * .5) / (b.layDa * .4), 0, 1); if (ng > .5) { T.C.tuyen(x + 26, y + 10, x + 4, s.dz * K, 13, MUC, a); T.C.tuyen(x + 24, y + 10, x + 1, s.dz * K, 3, '#7df0c8', a); } g.save(); g.globalAlpha = a; g.translate(tr(x), tr(y)); g.rotate(ng * .55); for (const [m, w, h, q] of [['#0b0f18', 76, 28, 0], ['#3c4654', 70, 22, 0], ['#5f6c7c', 70, 5, -8], [MUC, 48, 8, -5]]) { g.fillStyle = m; g.fillRect(-w / 2, q - h / 2, w, h); } g.restore(); g.globalAlpha = 1; } }); },
        den: den(220) }, k.so * NH + .4);
    },

    vanKhe(k, b) { // tờ khế rơi xuống rồi nổ
      const R = b.r * O;
      return M(k, b, dat(b, R), {
        vao(s) { khi(s, k); s.moc(b.layDa, () => { s.no = 1; T.C.lac(7); T.C.buiVong(s.dx, s.dz, 24, 20, 150, 310, 9, 16, .5); manh(s.dx, s.dz, 60, 26, 230); for (const d of T.C.LOC.tron(s.dx, s.dz, R)) trung(s, d, st(k), { goc: tamRa(s, d), day: 18, khung: .06, rung: 6, r: 66 }); }); },
        dat(s) { const x = s.dx, y = s.dz * K; if (nhac(s, b, R)) return; const v = s.t - b.layDa; dia(x, y, R * .7 * T.C.ez(v * 6), .5 * kep((s.het - s.t) * 2, 0, 1)); vong(x, y, R * 1.1, v / .4, '#1c2638', 9); vong(x, y, R * 1.05, v / .4, '#e8fff6', 4); },
        sang(s) { const g = T.C.g, u = kep(s.t / b.layDa, 0, 1), v = s.t - b.layDa, x = s.dx, y = s.dz * K; if (v < 0) { const Y = y - 20 - 260 * (1 - u * u), q = Math.sin(s.t * 6) * .22 * (1 - u), W = 62, H = 84 * (1 - .45 * u); g.save(); g.globalAlpha = kep(u * 4, 0, 1); g.translate(tr(x + Math.sin(s.t * 5) * 16 * (1 - u)), tr(Y)); g.rotate(q); for (const [m, e] of [['#0b0f18', 4], ['#1c2638', 2], [GIAY, 0]]) { g.fillStyle = m; g.fillRect(-W / 2 - e, -H / 2 - e, W + e * 2, H + e * 2); } g.fillStyle = '#1c2638'; for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) if ((i + j * 3) % 4) g.fillRect(-22 + i * 12, tr(-H / 2 + 8 + j * H / 7), 6, 5); g.fillStyle = '#c8362a'; g.fillRect(10, tr(H / 2 - 20), 14, 13); g.restore(); g.globalAlpha = 1; if (u > .6) T.C.quang(x, Y, 60, '#a8ffdc', (u - .6) * 2); } else if (v < .3) { const p = v / .3; T.C.quang(x, y - 20, 190, '#e8fff6', 1 - p); T.C.tuyen(x, y - 160, x, y, 22 * (1 - p), '#ffffff', 1 - p); } }, den: den(260) }, .7);
    },

    thanhAm(k, b) { // bốn dòng thơ xoay rồi rơi, hai vòng sóng âm
      const R = b.r * O;
      return M(k, b, dat(b, R), {
        vao(s) { khi(s, k); for (let i = 0; i < k.so; i++) s.moc(b.layDa + i * .3, () => { s['no' + i] = s.t; T.C.lac(4); T.C.buiVong(s.dx, s.dz, 24, 14, 120, 240, 8, 13, .4); for (const d of T.C.LOC.tron(s.dx, s.dz, R)) { trung(s, d, st(k) / k.so, { goc: tamRa(s, d), day: 10, khung: .04, rung: 4, r: 48 }); d.cham = Math.max(d.cham || 0, .6); } }); },
        dat(s) { const x = s.dx, y = s.dz * K; nhac(s, b, R); for (let i = 0; i < k.so; i++) if (s['no' + i]) { const p = (s.t - s['no' + i]) / .4; for (const [r, m, d] of [[1, '#7df0c8', 6], [.78, GIAY, 3], [.55, '#48b08e', 3]]) if (p < 1) T.C.elip(x, y, R * r * T.C.ez(p), d, m, 1 - p); } },
        sang(s) { const v = s.t - b.layDa, roi = kep(v / .12, 0, 1), a = kep(s.t * 5, 0, 1) * kep((.35 - v) * 5, 0, 1); if (a > 0) for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const q = i * PI / 2 + s.t * 2.6 + j * .17, r = R * .62, z = Math.sin(q); chuV(CHU[(i * 3 + j) % 7], s.dx + Math.cos(q) * r, s.dz * K + z * r * K - 78 * (1 - roi) - 14, 28, 1, a * (z < 0 ? .75 : 1)); } for (let i = 0; i < k.so; i++) if (s['no' + i]) { const p = (s.t - s['no' + i]) / .3; if (p < 1) T.C.quang(s.dx, s.dz * K - 20, 150, '#a8ffdc', .8 * (1 - p)); } }, den: den(250) }, .85);
    },

    tuongVan(k, b) { // bốn cuốn sách bay hai vòng quanh người
      const R = b.r * O, LAU_ = .62;
      return M(k, b, { h: 'quanh', r: R }, {
        vao(s) { khi(s, k); for (let i = 0; i < k.so; i++) s.moc(b.layDa + .1 + i * .3, () => { T.C.lac(3); const x = s.n.x, z = s.n.y / K; for (const d of T.C.LOC.tron(x, z, R)) trung(s, d, st(k) / k.so, { goc: Math.atan2(T.C.zz(d) - z, d.x - x), day: i ? b.day * O : 5, khung: .03, rung: 3, r: 50 }); }); s.moc(b.layDa + LAU_, () => { for (let i = 0; i < 14; i++) T.C.them({ loai: 'dom', x: s.n.x + rand(-50, 50), z: s.n.y / K + rand(-50, 50), h: rand(20, 70), vh: 40, mau: i % 2 ? GIAY : '#a8ffdc', c: 2, doi: .6 }); }); },
        dat(s) { if (s.t < b.layDa + LAU_) T.C.vung(T.C.D.tron(s.n.x, s.n.y, R), kep(s.t / b.layDa, 0, 1), .7); },
        dung(s, ds) { const r = R * .8 * T.C.ez(s.t / b.layDa), a = kep(s.t * 8, 0, 1) * kep((b.layDa + LAU_ + .12 - s.t) * 8, 0, 1); if (a > 0) for (let i = 0; i < 4; i++) { const q = i * PI / 2 + s.t * 15, x = s.n.x + Math.cos(q) * r, y = s.n.y + Math.sin(q) * r * K; ds.push({ y, ve: () => { for (let j = 7; j > 0; j--) { const e = q - j * .11, w = 12 - j * 1.4; T.C.g.globalAlpha = a * .7 * (1 - j / 8); T.C.g.fillStyle = j % 3 === 0 ? '#e8fff6' : j % 2 ? NGOC : MUC; T.C.g.fillRect(tr(s.n.x + Math.cos(e) * r - w / 2), tr(s.n.y + Math.sin(e) * r * K - 42 - w / 2), tr(w), tr(w)); } T.C.g.globalAlpha = 1; sach(T.C.g, x, y - 42, 38, a, s.t * 5 + i * .3); } }); } },
        den: den(210, s => [s.n.x, s.n.y - 30]) }, LAU_ + .2, .5);
    },

    haoNhien(k, b) { // vòng chính khí bùng ra
      const R = b.r * O;
      return M(k, b, { h: 'quanh', r: R }, {
        vao(s) { khi(s, k); s.moc(b.layDa, () => { s.no = 1; s.dx = s.n.x; s.dz = s.n.y / K; T.C.lac(6); T.C.buiVong(s.dx, s.dz, 26, 20, 160, 300, 9, 15, .5); for (const d of T.C.LOC.tron(s.dx, s.dz, R)) trung(s, d, st(k), { goc: tamRa(s, d), day: b.day * O, khung: .05, rung: 5, r: 60 }); }); },
        buoc(s, dt) { gom(s, dt, b.layDa, 'phep'); },
        dat(s) { if (!s.no) return T.C.vung(T.C.D.tron(s.n.x, s.n.y, R), s.t / b.layDa, .8); const v = (s.t - b.layDa) / .4; if (v < 1) { const x = s.dx, y = s.dz * K, r = R * 1.08 * T.C.ez(v); dia(x, y, r, .35 * (1 - v), GIAY); T.C.elip(x, y, r, 8, GIAY, 1 - v); T.C.elip(x, y, r + 6, 3, '#48b08e', 1 - v); T.C.elip(x, y, r * .8, 3, '#ffffff', 1 - v); } },
        sang(s) { const x = s.n.x, y = s.n.y - 50, u = s.t / b.layDa, v = (s.t - b.layDa) / .35; if (u < 1) T.C.quang(x, y, 30 + 50 * u, GIAY, .7 * u); else if (v < 1) { T.C.quang(x, y, 170, GIAY, 1 - v); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + .2, a = 30 + (R - 30) * T.C.ez(v); T.C.tuyen(x + Math.cos(q) * a * .6, y + 14 + Math.sin(q) * a * .6 * K, x + Math.cos(q) * a, y + 14 + Math.sin(q) * a * K, 6 * (1 - v), i % 2 ? '#ffffff' : GIAY, 1 - v); } } }, den: den(260, s => [s.n.x, s.n.y - 30]) }, .5);
    },

    butTran(k, b) { // bút vạch một vòng mực kín quanh mình rồi loé chém
      const R = b.r * O, VE = .2;
      return M(k, b, { h: 'quanh', r: R }, {
        vao(s) { khi(s, k); s.moc(b.layDa + VE, () => { s.no = 1; T.C.lac(6); const x = s.dx = s.n.x, z = s.dz = s.n.y / K; for (let i = 0; i < 20; i++) { const q = i / 20 * TAU; giot(x + Math.cos(q) * R * .9, z + Math.sin(q) * R * .9, 16, 1, q, .4, 120, 160); } for (const d of T.C.LOC.tron(x, z, R)) trung(s, d, st(k), { goc: tamRa(s, d), day: 12, khung: .06, rung: 5, r: 62 }); }); },
        buoc(s, dt) { if (s.t < b.layDa) gom(s, dt, b.layDa, 'danh2'); else s.nv('danh3', 3 + (s.t - b.layDa) * 8); },
        dat(s) { const x = s.n.x, y = s.n.y, w = kep((s.t - b.layDa) / VE, 0, 1), a = kep((s.het - s.t) * 3, 0, 1), g = T.C.g; if (s.t < b.layDa) return T.C.vung(T.C.D.tron(x, y, R), s.t / b.layDa, .8); const X = s.dx ?? x, Y = s.dz !== undefined ? s.dz * K : y; for (let i = 0; i < 90 * w; i++) { const q = s.a + i / 90 * TAU, d = 9 + 5 * Math.sin(i * .4) * (i > 60 ? (i % 3 ? 1 : .1) : 1); g.globalAlpha = a; g.fillStyle = NGOC; g.fillRect(tr(X + Math.cos(q) * R * .92 - d / 2 - 2), tr(Y + Math.sin(q) * R * .92 * K - d / 2 - 1), tr(d + 4), tr(d * .7 + 3)); } for (let i = 0; i < 90 * w; i++) { const q = s.a + i / 90 * TAU, d = 9 + 5 * Math.sin(i * .4) * (i > 60 ? (i % 3 ? 1 : .1) : 1); g.fillStyle = MUC; g.fillRect(tr(X + Math.cos(q) * R * .92 - d / 2), tr(Y + Math.sin(q) * R * .92 * K - d / 2), tr(d), Math.max(2, tr(d * .7))); } g.globalAlpha = 1; },
        sang(s) { const v = s.t - b.layDa; if (v >= 0 && v < VE) { const q = s.a + v / VE * TAU; but(T.C.g, s.n.x + Math.cos(q) * R * .92, s.n.y + Math.sin(q) * R * .92 * K, 90, -PI / 2 + Math.cos(q) * .4, 1, 12); } const p = (v - VE) / .26; if (p >= 0 && p < 1) { T.C.liem(s.dx, s.dz * K - 24, R, s.a + p * 3, s.a + p * 3 + 3, 1, 0, 30 * (1 - p), NG, 1 - p); T.C.liem(s.dx, s.dz * K - 24, R, s.a + PI + p * 3, s.a + PI + p * 3 + 3, 1, 0, 30 * (1 - p), NG, 1 - p); T.C.quang(s.dx, s.dz * K - 30, 170, '#a8ffdc', .7 * (1 - p)); } }, den: den(230, s => [s.n.x, s.n.y - 30]) }, .95, .4);
    },

    phucBua(k, b) { // bùa mực nằm dưới đất, giẫm vào thì nổ
      const R = b.r * O;
      return M(k, b, dat(b, R), {
        vao(s) { khi(s, k); if (this.cu && !this.cu.no) this.cu.het = 0; this.cu = s; s.moc(b.layDa, () => T.C.buiVong(s.dx, s.dz, 12, 8, 30, 80, 6, 9, .35)); },
        buoc(s, dt) { const t = s.t; gom(s, dt, b.layDa); if (t < b.layDa + .5 || s.no || !trungAi(s.dx, s.dz, .8 * O)) return; s.no = t; s.het = t + 1; T.C.lac(6); T.C.nut(s.dx, s.dz, 44, '#7df0c8'); giot(s.dx, s.dz, 20, 26, 0, PI, 280, 300); T.C.buiVong(s.dx, s.dz, 16, 14, 110, 230, 8, 14, .5); for (const d of T.C.LOC.tron(s.dx, s.dz, R)) trung(s, d, st(k), { goc: tamRa(s, d), day: 12, khung: .06, rung: 5, r: 66 }); },
        dat(s) { const x = s.dx, y = s.dz * K, g = T.C.g; if (nhac(s, b, R)) return; if (s.no) { const v = s.t - s.no; dia(x, y, R * T.C.ez(v * 5), .8 * kep((1 - v) * 2, 0, 1)); vong(x, y, R * 1.15, v / .4); return; } g.globalAlpha = .75; g.fillStyle = '#48b08e'; T.C.D.vuong(x, y, 18 + Math.sin(s.t * 4))(1); g.fill(); g.fillStyle = GIAY; T.C.D.vuong(x, y, 14)(1); g.fill(); g.globalAlpha = .9; chuV('cam', x, y, 24, 0, .9, .5); T.C.elip(x, y, .8 * O, 2, '#7df0c8', .3 + .2 * Math.sin(s.t * 4), 0, .5); },
        sang(s) { if (!s.no) return; const v = s.t - s.no, p = v / .4, x = s.dx, y = s.dz * K, g = T.C.g; if (p > 1) return; T.C.quang(x, y - 20, 140, '#a8ffdc', 1 - p); const h = 60 * T.C.ez(p * 3); g.globalAlpha = 1 - p; for (const [m, e] of [['#0b0f18', 3], [GIAY, 0]]) { g.fillStyle = m; g.fillRect(tr(x - 14 - e), tr(y - 20 - h - e), 28 + e * 2, 46 + e * 2); } g.globalAlpha = 1; chuV('cam', x, y + 2 - h, 26, 0, 1 - p); },
        den: s => s.t > b.layDa ? [[s.dx, s.dz * K, s.no ? 210 : 50, '#9fffe0', .5]] : [] }, b.lau);
    },

    nghienBut(k, b) { // linh bút đứng tại chỗ, tự bắn tia mực
      const het = b.layDa + b.lau;
      return M(k, b, dat(b, .8 * O), {
        vao(s) { khi(s, k); if (this.cu) this.cu.het = Math.min(this.cu.het, this.cu.t + .2); this.cu = s; s.con = k.so; s.ke = b.layDa + .4; s.tia = []; s.ng = 0; s.moc(b.layDa, () => { giot(s.dx, s.dz, 10, 10, 0, PI, 130, 150); T.C.lac(3); }); },
        buoc(s, dt) { const t = s.t; gom(s, dt, b.layDa, 'phep'); s.ng *= Math.exp(-5 * dt); if (t < s.ke || !s.con || t > het - .3) return; const d = trungAi(s.dx, s.dz, b.ban * O); if (!d) return; s.ke = t + (b.lau - .9) / k.so; s.con--; const a = tamRa(s, d); s.ng = Math.cos(a) >= 0 ? .6 : -.6; s.tia.push([d.x, d.y - 48, t]); trung(s, d, st(k) / k.so, { goc: a, day: 5, khung: .02, rung: 2, r: 44 }); },
        dat(s) { const x = s.dx, y = s.dz * K; if (nhac(s, b, .8 * O)) return; const a = kep((het - s.t) * 3, 0, 1); dia(x, y, 32, .8 * a); T.C.elip(x, y, 34, 2, '#7df0c8', a); T.C.elip(x, y, 14 + (s.t * 14) % 18, 2, '#48b08e', .8 * a); T.C.elip(x, y, b.ban * O, 2, '#48b08e', .35 * a, 0, .5); },
        dung(s, ds) { if (s.t < b.layDa) return; const a = kep((s.t - b.layDa) * 5, 0, 1) * kep((het - s.t) * 3, 0, 1); ds.push({ y: s.dz * K, ve: () => but(T.C.g, s.dx + s.ng * 20, s.dz * K - 14 + Math.sin(s.t * 3) * 4, 92, -PI / 2 - s.ng, a, 13) }); },
        sang(s) { if (s.t < b.layDa) return; const x = s.dx, y = s.dz * K - 20; T.C.quang(x, y - 30, 56, '#7df0c8', .4 * kep((het - s.t) * 3, 0, 1)); for (const [i, j, t0] of s.tia) { const u = (s.t - t0) / .24; if (u > 1) continue; for (const [m, w] of [[NGOC, 13], [MUC, 8], ['#ffffff', 2]]) T.C.tuyen(lan(x, i, u * .7), lan(y, j, u * .7), i, j, w * (1 - u), m, 1 - u * .4); } },
        den: s => s.t > b.layDa ? [[s.dx, s.dz * K - 40, 150, '#9fffe0', .6 * kep((het - s.t) * 2, 0, 1)]] : [] }, b.lau);
    },

    vanTam(k, b) { // ba dải chữ quấn quanh người đỡ đòn
      const het = b.layDa + b.lau;
      return M(k, b, { h: 'than' }, {
        vao(s) { khi(s, k); s.moc(b.layDa, () => { s.kh = s.n.khien = { con: b.khien, het: T.C.gio + b.lau - .1 }; T.C.lac(2); T.C.bao(s.n, `Khiên ${b.khien}`, '#c8ffe8', 28); manh(s.n.x, s.n.y / K, 80, 10, 90); }); },
        buoc(s, dt) { gom(s, dt, b.layDa, 'phep'); if (s.t > b.layDa && s.n.khien !== s.kh && !s.vo) { s.vo = 1; s.het = Math.min(s.het, s.t + .25); manh(s.n.x, s.n.y / K, 80, 16, 200); } else if (s.kh && s.kh.con !== s.con) { if (s.con !== undefined) s.loe = s.t; s.con = s.kh.con; } },
        dat(s) { if (s.t > b.layDa) T.C.elip(s.n.x, s.n.y, 40, 3, '#7df0c8', .8 * kep((s.het - s.t) * 4, 0, 1)); },
        dai(s, sau) { const a = kep(s.t / b.layDa, 0, 1) * kep((s.het - s.t) * 4, 0, 1), sang = s.loe && s.t - s.loe < .15, g = T.C.g; for (let j = 0; j < 3; j++) { const y = s.n.y - 10 - j * 19, dir = j % 2 ? -1 : 1; for (let i = 0; i < 40; i++) { const q = i / 40 * TAU, z = Math.sin(q); if ((z < 0) !== sau) continue; const x = s.n.x + Math.cos(q) * 36; g.globalAlpha = a * (sau ? .5 : .9); g.fillStyle = sang ? '#ffffff' : '#2d6b58'; g.fillRect(tr(x) - 3, tr(y + z * 14) - 8, 7, 16); g.fillStyle = sang ? '#c8ffe8' : SANG; g.fillRect(tr(x) - 3, tr(y + z * 14) - 8, 7, 2); g.fillRect(tr(x) - 3, tr(y + z * 14) + 6, 7, 2); } for (let i = 0; i < 7; i++) { const q = i / 7 * TAU + s.t * 1.6 * dir, z = Math.sin(q); if ((z < 0) !== sau) continue; chuV(CHU[(i + j * 2) % 7], s.n.x + Math.cos(q) * 36, y + z * 14, 15, 1, a * (sau ? .5 : 1)); } } g.globalAlpha = 1; },
        dung(s, ds) { ds.push({ y: s.n.y - 2, ve: () => this.dai(s, true) }); },
        sang(s) { const g = T.C.g; g.save(); g.beginPath(); g.rect(s.n.x - 60, s.n.y - 62, 120, 80); g.clip(); this.dai(s, false); g.restore(); const v = (s.t - b.layDa) / .3; if (v > 0 && v < 1) T.C.quang(s.n.x, s.n.y - 46, 110, '#a8ffdc', 1 - v); }, // chừa khuôn mặt
        den: den(130, s => [s.n.x, s.n.y - 40]) }, b.lau);
    },

    tinhTam(k, b) { // hồi Chính Khí, gỡ làm chậm
      return M(k, b, { h: 'than' }, {
        vao(s) { s.moc(b.layDa, () => { khi(s, k); s.no = 1; if (s.n.nhanh < 1) { s.n.nhanh = 1; s.n.nhanhT = 0; } s.n.cham = 0; T.C.bao(s.n, `+${k.them} ${T.D.tang[k.phai].ten}`, '#f0ebd8', 28); for (let i = 0; i < 12; i++) T.C.khoi(s.n.x + rand(-20, 20), s.n.y / K, rand(50, 80), rand(40, 80), rand(6, 10), rand(.5, .9), 0, 0); }); },
        buoc(s, dt) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + t / b.layDa * 2 : 3, t < b.layDa ? '#f0ebd8' : 0); T.C.hut(s, 60, Math.random() < .5 ? GIAY : '#a8ffdc', dt, 90); },
        dat(s) { const g = T.C.g, x = s.n.x, y = s.n.y, a = kep(s.t * 6, 0, 1) * kep((s.het - s.t) * 3, 0, 1), q = s.t * 1.8, R = 52, c = (r, i, j, m) => { g.fillStyle = m; g.beginPath(); g.ellipse(x + i, y + j * K, r, r * K, 0, 0, 7); g.fill(); }; g.globalAlpha = .85 * a; c(R + 3, 0, 0, NGOC); c(R, 0, 0, GIAY); g.fillStyle = '#1c2638'; g.beginPath(); for (let i = 0; i <= 24; i++) { const p = q + i / 24 * PI; g.lineTo(x + Math.cos(p) * R, y + Math.sin(p) * R * K); } g.fill(); const h = [Math.cos(q) * R / 2, Math.sin(q) * R / 2]; c(R / 2, h[0], h[1], GIAY); c(R / 2, -h[0], -h[1], '#1c2638'); c(R / 8, h[0], h[1], '#1c2638'); c(R / 8, -h[0], -h[1], GIAY); g.globalAlpha = 1; },
        den: den(140, s => [s.n.x, s.n.y - 30]) }, .75, .3);
    },

    khongThanh(k, b) { // giơ quạt nửa giây, trúng đòn lúc đó thì trả lại
      return M(k, b, { h: 'than' }, {
        vao(s) { const { n } = s; n.tang = kep((n.tang || 0) - k.tieu, 0, T.D.tang[k.phai].max); s.moc(b.layDa, () => { n.guong = s.gu = { het: T.C.gio + b.lau, no: tu => { s.no = s.t; s.het = s.t + .5; n.tang = Math.min(T.D.tang[k.phai].max, n.tang + k.them); T.C.bao(n, 'Phản!', '#a8ffdc', 32); T.C.lac(5); const a = Math.atan2(T.C.zz(tu) - n.y / K, tu.x - n.x); s.gp = a; giot(n.x, n.y / K, 50, 20, a, .7, 340, 140); if (con(tu)) trung(s, tu, st(k), { goc: a, day: 20, khung: .07, rung: 6, r: 70, lon: 1 }); } }; }); },
        buoc(s) { s.nv('do', Math.min(2, s.t * 20), '#f0ebd8'); if (s.t > b.layDa + b.lau && s.n.guong === s.gu) s.n.guong = null; },
        dat(s) { T.C.elip(s.n.x, s.n.y, 40, 3, GIAY, kep((s.het - s.t) * 5, 0, 1)); },
        sang(s) { const g = T.C.g, mo = T.C.ez(s.t / b.layDa), a = kep((s.het - s.t) * 6, 0, 1), x = s.n.x + s.c * 24, y = s.n.y - 26 + s.s * 10, N = 11, R = 40; for (let i = 0; i < N; i++) { const w = 1.25 * mo, b0 = -PI / 2 - w + 2 * w * i / N, b1 = b0 + 2 * w / N; g.globalAlpha = a; g.fillStyle = s.no && s.t - s.no < .1 ? '#ffffff' : i % 2 ? '#e2d4b4' : GIAY; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b0) * R, y + Math.sin(b0) * R * .8); g.lineTo(x + Math.cos(b1) * R, y + Math.sin(b1) * R * .8); g.fill(); T.C.tuyen(x, y, x + Math.cos(b0) * R, y + Math.sin(b0) * R * .8, 2, '#7a4a26', a); } for (let i = 0; i <= 26; i++) { const q = -PI / 2 - 1.25 * mo + 2.5 * mo * i / 26; g.globalAlpha = a; g.fillStyle = NGOC; g.fillRect(tr(x + Math.cos(q) * R) - 2, tr(y + Math.sin(q) * R * .8) - 2, 4, 4); } g.globalAlpha = 1; T.C.quang(x, y - 14, 46, GIAY, .4 * a); if (s.no) { const p = (s.t - s.no) / .35; if (p < 1) { T.C.liem(s.n.x, s.n.y - 44, 40 + 90 * T.C.ez(p), s.gp - .8, s.gp + .8, 1, 0, 40 * (1 - p), [MUC, '#48b08e', '#ffffff'], 1 - p); T.C.quang(s.n.x, s.n.y - 44, 130, '#ffffff', 1 - p); } } },
        den: den(140, s => [s.n.x, s.n.y - 40]) }, b.lau + .1, b.lau);
    },

    thienThu(k, b) { // thiên thư mở trên cao, bốn đợt mưa chữ
      const R = b.r * O, NH = .42;
      return M(k, b, dat(b, R), {
        vao(s) { khi(s, k); s.v = []; for (let i = 0; i < k.so; i++) { for (let j = 0; j < 9; j++) { const a = (i * 9 + j) * 2.4, r = R * .92 * Math.sqrt(((j * 4 + i) % 9 + .5) / 9); s.v.push({ x: s.dx + Math.cos(a) * r, z: s.dz + Math.sin(a) * r, t: b.layDa + .12 + i * NH + rand(-.06, .06), c: CHU[(i + j) % 7] }); } s.moc(b.layDa + .14 + i * NH, () => { s['no' + i] = s.t; T.C.lac(5 + i); for (const d of T.C.LOC.tron(s.dx, s.dz, R)) trung(s, d, st(k) / k.so, { goc: tamRa(s, d), day: 4, khung: .03, rung: 4, r: 52 }); }); } for (const v of s.v) s.moc(v.t, () => { T.C.buiVong(v.x, v.z, 4, 4, 40, 100, 6, 10, .3); giot(v.x, v.z, 10, 2, 0, PI, 110, 120); }); },
        toi: s => .35 * kep(s.t / .4, 0, 1) * kep((s.het - s.t) * 3, 0, 1),
        buoc(s, dt) { gom(s, dt, b.layDa, 'tuyet'); },
        dat(s) { const x = s.dx, y = s.dz * K; if (nhac(s, b, R)) return; const a = kep((s.het - s.t) * 3, 0, 1); dia(x, y, R, .3 * a); T.C.elip(x, y, R, 3, '#7df0c8', .9 * a); for (let i = 0; i < k.so; i++) if (s['no' + i]) vong(x, y, R * 1.05, (s.t - s['no' + i]) / .35, '#e8fff6', 4); for (const v of s.v) if (s.t > v.t) chuV(v.c, v.x, v.z * K, 40, 1, a * kep(1 - (s.t - v.t) * 1.6, 0, 1), .5); },
        sang(s) { const x = s.dx, y = s.dz * K - 165, a = kep(s.t * 3, 0, 1) * kep((s.het - s.t) * 3, 0, 1), W = lan(40, 170, T.C.ez(s.t / b.layDa)); T.C.quang(x, y, 150, '#a8ffdc', .7 * a); sach(T.C.g, x, y + Math.sin(s.t * 3) * 4, W, a, s.t > b.layDa ? s.t * 4 : 0); for (const v of s.v) { const u = (s.t - v.t + .22) / .22; if (u > 0 && u < 1) { const X = lan(x, v.x, .4 + u * .6), Y = lan(y + 20, v.z * K, u * u); T.C.tuyen(X, Y - 60, X, Y, 7, '#7df0c8', .5); chuV(v.c, X, Y, 32, 1, 1); } else if (u >= 1 && u < 1.8) T.C.quang(v.x, v.z * K - 8, 36, '#a8ffdc', 1.8 - u); } }, den: den(330) }, .3 + k.so * NH, .4);
    },

    sonHa(k, b) { // trải tranh núi sông rồi hai vách núi ép vào giữa
      const R = b.r * O, EP = .75;
      return M(k, b, dat(b, R, 'vuong'), {
        vao(s) { khi(s, k); s.moc(b.layDa, () => { s.no = 1; T.C.lac(6); for (const d of T.C.LOC.vuong(s.dx, s.dz, R)) { trung(s, d, st(k) * .3, { day: 0, khung: .04, rung: 3 }); d.cham = Math.max(d.cham || 0, .8); } for (const e of [-1, 1]) T.C.buiVong(s.dx + e * R * .8, s.dz, 26, 12, 60, 140, 9, 14, .5); }); s.moc(b.layDa + EP, () => { s.ep = s.t; T.C.lac(14); T.C.nut(s.dx, s.dz, 96, '#7df0c8'); T.C.buiVong(s.dx, s.dz, 40, 28, 220, 420, 11, 20, .7); manh(s.dx, s.dz, 120, 34, 300); giot(s.dx, s.dz, 60, 30, 0, PI, 340, 320); for (let i = 0; i < 14; i++) T.C.da(s.dx, s.dz, rand(0, TAU), rand(80, 280), rand(200, 440), 2 + i % 3); for (const d of T.C.LOC.vuong(s.dx, s.dz, R)) trung(s, d, st(k) * .7, { goc: tamRa(s, d), day: 10, nga: 1, khung: .1, rung: 10, r: 92, lon: 1 }); }); },
        toi: s => .4 * kep(s.t / .4, 0, 1) * kep((s.het - s.t) * 2.5, 0, 1),
        buoc(s, dt) { gom(s, dt, b.layDa, 'tuyet'); },
        dat(s) { const g = T.C.g, x = s.dx, y = s.dz * K, u = s.t / b.layDa, D = T.C.D; if (u < 1) T.C.vung(D.vuong(x, y, R), u, .85); const m = T.C.ez((u - .35) / .5), v = s.ep ? (s.t - s.ep) / .5 : 0, rx = R * m * (1 - kep(v, 0, 1)); if (m <= 0 || v >= 1) return; const h = R * K, o = (e, c) => { g.fillStyle = c; g.fillRect(tr(x - rx - e), tr(y - h - e), tr(rx * 2 + e * 2), tr(h * 2 + e * 2)); }; g.globalAlpha = .92; o(6, '#0b0f18'); o(4, '#2d6b58'); o(0, GIAY); g.save(); g.beginPath(); g.rect(x - rx, y - h, rx * 2, h * 2); g.clip(); g.fillStyle = '#9ab8b0'; for (let i = 0; i < 5; i++) for (let j = -R; j < R; j += 4) g.fillRect(tr(x + j), tr(y - h * .1 + i * 12 + Math.sin(j * .05 + i + s.t * 3) * 4), 4, 2); for (const [a, b_, c, w] of [[-.7, .5, '#8f9a94', 60], [-.3, .7, '#5b6a70', 70], [.35, .6, '#8f9a94', 66], [.75, .75, '#3a4650', 60]]) { g.fillStyle = c; g.beginPath(); g.moveTo(x + a * R - w, y - h * .1); g.lineTo(x + a * R, y - h * (.1 + b_)); g.lineTo(x + a * R + w, y - h * .1); g.fill(); } g.restore(); g.globalAlpha = 1; for (const e of [-1, 1]) { g.fillStyle = '#7a4a26'; g.fillRect(tr(x + e * rx - 5), tr(y - h - 8), 10, tr(h * 2 + 16)); g.fillStyle = '#c98a4a'; g.fillRect(tr(x + e * rx - 5), tr(y - h - 8), 3, tr(h * 2 + 16)); } },
        nui(s, e) { const g = T.C.g, len = T.C.ez((s.t - b.layDa) / .25), p = kep((s.t - b.layDa - EP + .16) / .16, 0, 1) ** 2, tan = s.ep ? kep(1 - (s.t - s.ep) * 2.4, 0, 1) : 1, x = s.dx + e * lan(R * .95, 26, p), y = s.dz * K + 18, H = 170 * len; if (tan <= 0 || H < 4) return; g.globalAlpha = tan; for (const [m, dw] of [[NGOC, 5], ['#0d111a', 0], ['#2a3646', -10]]) { g.fillStyle = m; for (let i = 0; i < H; i += 4) { const u = i / H, w = (62 * (1 - u) ** .8 + 8 + Math.sin(i * .13) * 5) + dw; if (w > 1) g.fillRect(tr(x - w + (m === '#2a3646' ? -e * 8 : 0)), tr(y - i), tr(w * (m === '#2a3646' ? 1 : 2)), 4); } } g.fillStyle = '#e8fff6'; for (let i = 0; i < 26 * len; i += 4) { const w = (i + 4) * .5; g.fillRect(tr(x - w), tr(y - H + i - 2), tr(w * 2), 4); } g.globalAlpha = 1; },
        dung(s, ds) { if (s.no) for (const e of [-1, 1]) ds.push({ y: s.dz * K + 18, ve: () => this.nui(s, e) }); },
        sang(s) { if (!s.ep) return; const p = (s.t - s.ep) / .35; if (p < 1) { T.C.quang(s.dx, s.dz * K - 50, 270, '#e8fff6', 1 - p); T.C.tuyen(s.dx, s.dz * K - 260, s.dx, s.dz * K, 30 * (1 - p), '#ffffff', 1 - p, 5); } }, den: den(360) }, EP + .8, .5);
    },

    vanTu(k, b) { // năm đợt chữ chụm vào một kẻ, đợt cuối nổ hết Mực Ấn
      const R = b.r * O, NH = .16, BAY = .2, v1 = st(k) / k.so;
      return M(k, b, dat(b, R), {
        vao(s) { khi(s, k); s.muc = trungAi(s.dx, s.dz, R + 20); s.v = []; for (let i = 0; i < k.so; i++) { for (let j = 0; j < 5; j++) s.v.push({ t: b.layDa + i * NH + j * .012, q: (i * 5 + j) * 1.26, c: CHU[(i * 2 + j) % 7] }); s.moc(b.layDa + BAY + i * NH, () => { const d = s.muc && con(s.muc) ? s.muc : trungAi(s.dx, s.dz, R), cuoi = i === k.so - 1; T.C.lac(cuoi ? 11 : 3); if (!d) return; const c = cuoi ? soMuc(d) : 0; if (cuoi) { d.mucAn = null; s.no = s.t; s.co = c; T.C.nut(d.x, T.C.zz(d), 50 + c * 8, '#7df0c8'); T.C.buiVong(d.x, T.C.zz(d), 20, 20, 160, 320, 10, 17, .6); manh(d.x, T.C.zz(d), 90, 16 + c * 4, 240); } trung(s, d, v1 + b.moiDau * c, { day: cuoi ? 26 : 2, nga: cuoi, khung: cuoi ? .1 : .02, rung: cuoi ? 9 : 2, r: cuoi ? 80 + c * 8 : 40, lon: cuoi }); }); } },
        toi: s => .35 * kep(s.t / .4, 0, 1) * kep((s.het - s.t) * 3, 0, 1),
        buoc(s, dt) { gom(s, dt, b.layDa, 'tuyet'); if (s.muc && con(s.muc)) { s.dx = s.muc.x; s.dz = T.C.zz(s.muc); } },
        dat(s) { const x = s.dx, y = s.dz * K; if (nhac(s, b, R)) return; T.C.elip(x, y, 34, 3, '#7df0c8', kep((s.het - s.t) * 3, 0, 1)); if (s.no) vong(x, y, 110 + s.co * 14, (s.t - s.no) / .4, '#e8fff6', 6); },
        cho(s, q) { return [s.n.x + Math.cos(q + s.t * 1.5) * 74, s.n.y - 66 + Math.sin(q + s.t * 1.5) * 56]; },
        dung(s, ds) { const u = kep(s.t / b.layDa, 0, 1); ds.push({ y: s.n.y - 3, ve: () => { for (const v of s.v) if (s.t < v.t) { const [x, y] = this.cho(s, v.q); chuV(v.c, x, y, 28 * u, 1, u); } if (s.t < b.layDa + .5) T.C.quang(s.n.x, s.n.y - 66, 90 * u, '#7df0c8', .5 * u); } }); },
        sang(s) { for (const v of s.v) { const u = (s.t - v.t) / BAY; if (u < 0 || u > 1) continue; const [x0, y0] = this.cho(s, v.q), x1 = s.dx, y1 = s.dz * K - 50, X = p => lan(x0, x1, p), Y = p => lan(y0, y1, p) - Math.sin(p * PI) * 40 * Math.sin(v.q), p = u * u; T.C.tuyen(X(Math.max(0, p - .22)), Y(Math.max(0, p - .22)), X(p), Y(p), 7, '#7df0c8', .7); chuV(v.c, X(p), Y(p), 30, 1, 1); } if (s.no) { const p = (s.t - s.no) / .35; if (p < 1) { const x = s.dx, y = s.dz * K - 50; T.C.quang(x, y, 150 + s.co * 16, '#c8ffe8', 1 - p); for (let i = 0; i < 6 + s.co * 2; i++) { const q = i / (6 + s.co * 2) * TAU, L = (70 + s.co * 12) * T.C.ez(p * 1.4); T.C.tuyen(x + Math.cos(q) * L * .4, y + Math.sin(q) * L * .3, x + Math.cos(q) * L, y + Math.sin(q) * L * .8, 8 * (1 - p), i % 2 ? '#ffffff' : '#7df0c8', 1 - p); } } } }, den: den(260) }, BAY + k.so * NH + .5, .5);
    },
  } };
};
