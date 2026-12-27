// Chiêu lấy từ gói tu-tien-skills. Số liệu nằm trong ky-nang/goi.json (do ma-ve/xuat_ky_nang.mjs làm ra), ở đây chỉ có cách đánh.
// Kiếm tông: kiemDuoi (kiếm đuổi), kiemHap (kiếm xoay quanh người), tranKiem (đặt trận tại điểm). Đạo môn: bangLoi, nguHanhLuan, danThe, thienLoi. Đan tông: docBao, duocDinh, danThe, damDoc.
// Nạp trước choi-chieu.js. KyNang.mo(goc) một lần; KyNang.bo(phái, BC) trả về bốn ô chiêu, ô null thì giữ chiêu cũ.
window.KyNang = (() => {
  let D, C; const ANH = {}, TAU = Math.PI * 2, kep = (v, a, b) => v < a ? a : v > b ? b : v, lan = (a, b, p) => a + (b - a) * p, CS = ['#168a68', '#8efad4', '#ffffff'], TOE = ['#ffffff', '#e6fff6', '#2fd49c'];
  async function mo(goc) {
    const r = await fetch(goc + 'ky-nang/goi.json'); if (!r.ok) throw Error('không nạp được ky-nang/goi.json'); D = await r.json(); D.theo = Object.fromEntries(D.kyNang.map(k => [k.id, k]));
    await Promise.all(Object.keys(D.hinh).flatMap(t => (t === 'phi-kiem' ? ['truoc', 'sang'] : ['sau', 'truoc', 'sang']).map(async l => { ANH[t + l] = await Chung.anh(`${goc}ky-nang/${t}-${l}.webp`); })));
  }
  const o = (q, ten, lop, i, x, y, k = 2, a = 1) => { const h = D.hinh[ten]; if (i < 0 || i >= h.n || a <= .02) return; q.globalAlpha = a; if (lop === 'sang') q.globalCompositeOperation = 'lighter'; q.drawImage(ANH[ten + lop], i % h.cot * h.w, Math.floor(i / h.cot) * h.h, h.w, h.h, Math.round(x - h.x * k), Math.round(y - h.y * k), h.w * k, h.h * k); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; };
  const huong = a => (Math.round(a / TAU * 32) % 32 + 32) % 32, kiem = (q, lop, x, y, a, al = 1, k = 2) => o(q, 'phi-kiem', lop, huong(a), x, y, k, al);

  // ---- đồ dùng chung cho chiêu của Đạo môn, Đan tông
  const PI = Math.PI, BANG = ['#4a90c8', '#d8f4ff'], LOI = ['#5a2fd0', '#d8c4ff'], LOIT = ['#ffffff', '#d8c4ff', '#8a5cff'], DOC = ['#3a6a2a', '#d8ff8a'], DOCT = ['#efffc8', '#a6e04a', '#9a5ad0'], KDOC = ['#c9ec8a', '#6aa84a', '#3a5a38'], KTIM = ['#cfa8ea', '#8a56b8', '#4a3266'], MAY = ['#8a82b0', '#564e7a', '#322c4e'];
  const thieu = k => n => Math.floor(n.tang || 0) < k.tieu ? `${k.ten.split(' · ')[0]}: cần ${k.tieu} ${D.tang[k.phai].ten.split(' / ').at(-1)}, đang có ${Math.floor(n.tang || 0)}` : '';
  const tiep = (s, k) => { const v = s.n.tiep; if (!v || v.he !== k.he || v.het < C.gio) return 1; s.n.tiep = null; C.bao(s.n, `Mạnh gấp ${v.nhan}!`, k.he === 'loi' ? '#d8c4ff' : '#d8ff8a', 30); return v.nhan; }; // chiêu trước đã dẫn lực vào thân thì chiêu cùng hệ này mạnh hơn, dùng một lần
  const no = (s, R, st, o, them) => { for (const d of C.LOC.tron(s.dx, s.dz, R)) { C.danh(s, d, st, { goc: Math.atan2(C.zz(d) - s.dz, d.x - s.dx), r: 48, ...o }); them?.(d); } }; // trúng mọi kẻ trong vòng quanh điểm đặt
  const dam = (x, z, a, v, r, doi, vh = 20) => C.them({ loai: 'bui', x, z, h: C.rand(4, 20), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh, can: 3, r, doi, mau: Math.random() < .3 ? KTIM : KDOC }); // cụm sương độc
  const gay = (x0, y0, x1, y1, n, lech) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, l = i && i < n ? C.rand(-lech, lech) : 0; return [lan(x0, x1, u) + l, lan(y0, y1, u) + (i && i < n ? C.rand(-lech, lech) * .4 : 0)]; });
  const tiaSet = (x, z, t0, cao = 360, to = 1) => { const y = z * C.K, d = gay(x + C.rand(-50, 50), y - cao, x, y, 12, 20), nh = [4, 7].map(i => gay(...d[i], d[i][0] + C.rand(-80, 80), d[i][1] + C.rand(50, 100), 4, 10)); return { t0, duong: [d, ...nh], to, x, y }; }, giat = (x0, y0, x1, y1, t0) => ({ t0, duong: [gay(x0, y0, x1, y1, 7, 11)], to: 1, x: x1, y: y1, ngan: 1 });
  const veSet = (v, t, w) => { const u = (t - v.t0) / (v.ngan ? .18 : .3); if (u < 0 || u >= 1) return; const a = u < .15 ? 1 : (1 - u) * (Math.floor(t * 40) % 3 ? 1 : .55); for (const [m, f, o] of [['#5a2fd0', 2.6, .5], ['#b48cff', 1.5, .85], ['#ffffff', .7, 1]]) v.duong.forEach((d, j) => { for (let i = 1; i < d.length; i++) C.tuyen(...d[i - 1], ...d[i], Math.max(1, w * v.to * f * (j ? .5 : 1) * (1 - u * .5)), m, o * a, Math.max(2, Math.min(5, Math.round(w * v.to * f * .4)))); }); C.quang(v.x, v.y - (v.ngan ? 0 : 10), (v.ngan ? 40 : 90) * v.to, '#b48cff', a); };
  const gaiBang = (x, y, h, w, ng, q = C.g) => { for (const [m, dw, l] of [['#1d3f6a', 2, 0], ['#6ab8ec', 0, 0], ['#d8f4ff', -w * .55, -w * .3]]) { q.fillStyle = m; for (let i = 0; i < h + dw; i += 2) { const r = (w + dw) * (i < h * .25 ? .7 + i / h * 1.2 : 1 - (i / h - .25) / .78); if (r > .6) q.fillRect(Math.round(x + ng * i + l - r), Math.round(y - i), Math.round(r * 2), 2); } } };
  const reCay = (q, x, y, h, ng, pha, k = 1) => { for (const [m, dw, l] of [['#1c140e', 3, 0], ['#5a4028', 0, 0], ['#8a9a4a', -4, -2]]) { q.fillStyle = m; for (let i = 0; i < h; i += 2) { const u = i / h, w = Math.max(1, (12 * (1 - u) ** .7 + 2) * k + dw * k); q.fillRect(Math.round(x + ng * 34 * k * u * u + Math.sin(u * 5 + pha) * 6 * k * u + l * k - w / 2), Math.round(y - i), Math.round(w), 2); } } };
  const zich = (q, ds, k = 1) => { for (const [m, w] of [['#5a2fd0', 6 * k], ['#e8dcff', 3 * k]]) { q.strokeStyle = m; q.lineWidth = w; q.lineJoin = 'miter'; q.beginPath(); ds.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...p)); q.stroke(); } }; // tia sét trên biểu tượng

  const KIEU = {
    kiemDuoi(k, b) {
      const { O, K } = C, st = k.nhan * D.quyDoi.st / k.so, CACH = .09;
      const vt = (s, v, t) => { // chỗ của thanh kiếm lúc t: xoay quanh người, rồi lượn cong tới mục tiêu
        if (t < v.ban) { const mo = kep(t / .26, 0, 1), a = v.a0 + t * 5.2; return { x: s.n.x + Math.cos(a) * 56 * mo, z: s.n.y / K + Math.sin(a) * 56 * mo, h: 54 + v.lech * 10, xoay: a }; }
        if (!v.tu) { const p = vt(s, v, v.ban - .001); v.tu = [p.x, p.z, p.h]; }
        const u = (t - v.ban) / v.bay, e = kep(u, 0, 1) ** 1.5, m = v.muc; if (m && u <= 1) v.toi = [m.x, C.zz(m), 46]; const [x0, z0, h0] = v.tu, [x1, z1, h1] = v.toi, i = 1 - e, L = Math.hypot(x1 - x0, z1 - z0) || 1, cx = (x0 + x1) / 2 - (z1 - z0) / L * v.cong, cz = (z0 + z1) / 2 + (x1 - x0) / L * v.cong;
        return { x: i * i * x0 + 2 * i * e * cx + e * e * x1, z: i * i * z0 + 2 * i * e * cz + e * e * z1, h: lan(h0, h1, e) };
      };
      return {
        hoi: k.hoi, tay: b.layDa + k.so * CACH + .12, het: b.layDa + k.so * CACH + 1.3, ngam: { h: 'duong', dai: b.tam * O, rong: 30 },
        vao(s) {
          const co = Math.min(k.tieu, Math.floor(s.n.tang || 0)), N = Math.max(2, k.so - k.tieu + co); s.n.tang = (s.n.tang || 0) - co;
          const lech = d => { const [u, v] = C.doc(s, d); return Math.abs(Math.atan2(v, u)); }, muc = C.dich().filter(d => C.xa(d, s.x, s.z) < b.tam * O && lech(d) < 1).sort((p, q) => lech(p) - lech(q))[0], xaM = muc ? C.xa(muc, s.x, s.z) : b.tam * O;
          s.v = Array.from({ length: N }, (_, i) => ({ a0: i / N * TAU, lech: i % 3 - 1, ban: b.layDa + i * CACH, bay: .14 + xaM / 1500, muc, cong: (i % 2 ? 1 : -1) * (30 + i % 3 * 26), toi: [...C.at(s, b.tam * O, (i - (N - 1) / 2) * 26), 40], vet: [] }));
          for (const v of s.v) { s.moc(v.ban, () => C.bui(s.n.x, s.n.y / K, s.a + Math.PI + C.rand(-.7, .7), 130, 9, .4)); s.moc(v.ban + v.bay, () => { v.xong = 1; const d = v.muc; if (!d || !C.dich().includes(d)) return; const a = Math.atan2(v.toi[1] - v.tu[1], v.toi[0] - v.tu[0]), cuoi = v === s.v[N - 1]; C.danh(s, d, st, { goc: a, day: cuoi ? O * .7 : 6, r: cuoi ? 72 : 46, khung: 0, rung: cuoi ? 5 : 2, cs: CS }); C.toe(d.x, C.zz(d) + 3, 48, cuoi ? 18 : 8, TOE, a, .9, 560); }); }
        },
        buoc(s, dt) { const t = s.t; if (t < b.layDa) { s.nv('phep', 1 + Math.min(2, t * 8), '#c8ffe8'); C.hut(s, 54, '#8efad4', dt); } else s.nv('phep', 4 + (t - b.layDa) * 7); for (const v of s.v) if (t >= v.ban && !v.xong) { const p = vt(s, v, t); v.goc = v.vet.length ? Math.atan2((p.z * K - p.h) - v.vet.at(-1)[1], p.x - v.vet.at(-1)[0]) : v.goc; v.vet.push([p.x, p.z * K - p.h, t]); if (v.vet.length > 14) v.vet.shift(); v.p = p; } },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.duong(s.x, s.y, b.tam * O, 30, s.a), s.t / b.layDa, .7); if (s.t < b.layDa + .3) C.elip(s.n.x, s.n.y, 56 * kep(s.t / .26, 0, 1) + 1, 2, '#2fd49c', .8 * (1 - kep((s.t - b.layDa) / .3, 0, 1))); },
        ds(s, f) { for (const v of s.v) { if (v.xong) continue; const ch = s.t < v.ban, p = ch ? vt(s, v, s.t) : v.p; if (!p) continue; f(p, ch ? Math.atan2(Math.cos(p.xoay) * K, -Math.sin(p.xoay)) : v.goc ?? s.a, kep(s.t / .14, 0, 1)); } },
        dung(s, ds) { this.ds(s, (p, a, al) => ds.push({ y: p.z * K, ve: () => kiem(C.g, 'truoc', p.x, p.z * K - p.h, a, al) })); },
        sang(s) { for (const v of s.v) for (const [m, w0, a0] of [['#168a68', 12, .4], ['#8efad4', 6, .8], ['#ffffff', 3, .95]]) for (let i = 1; i < v.vet.length; i++) { const u = (s.t - v.vet[i][2]) / .2; if (u < 1) C.tuyen(v.vet[i - 1][0], v.vet[i - 1][1], v.vet[i][0], v.vet[i][1], w0 * (1 - u), m, a0 * (1 - u)); } this.ds(s, (p, a, al) => kiem(C.g, 'sang', p.x, p.z * K - p.h, a, al * .8)); },
        den: s => s.t < b.layDa + .5 ? [[s.n.x, s.n.y - 40, 170, '#8efad4', kep(s.t * 3, 0, .8)]] : [],
        hinhNut(q) { for (const [x, y] of [[17, 15], [24, 24], [31, 33]]) kiem(q, 'truoc', x, y, -.5, 1, 1.1); },
      };
    },

    kiemHap(k, b) {
      const { O, K } = C, st = k.nhan * D.quyDoi.st / k.so, CACH = (b.lau - 1) / k.so, DI = .16, VE = .3, het = b.layDa + b.lau;
      const vong = (s, i) => { const mo = C.ez(s.t / .4) * kep((het - s.t) / .35, 0, 1), a = i / b.soKiem * TAU + s.t * 2.6; return { x: s.n.x + Math.cos(a) * 62 * mo, z: s.n.y / K + Math.sin(a) * 62 * mo, h: 50 + Math.sin(s.t * 3 + i) * 5, a: -Math.PI / 2 + Math.cos(a) * .4, al: mo }; };
      return {
        hoi: k.hoi, tay: b.layDa + .12, het, ngam: { h: 'quanh', r: b.tam * O },
        vao(s) { s.con = k.so; s.ke = b.layDa + .2; s.i = 0; s.bay = null; s.moc(b.layDa, () => { s.n.tang = Math.min(D.tang[k.phai].max, (s.n.tang || 0) + k.them); C.buiVong(s.n.x, s.n.y / K, 20, 14, 80, 200, 8, 14, .5); C.lac(3); }); },
        buoc(s, dt) {
          const t = s.t; if (t < s.tayT) { s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 8) : 5, '#c8ffe8'); C.hut(s, 60, '#8efad4', dt, 90); }
          if (s.bay && t > s.bay.t0 + DI + VE) s.bay = null; if (s.bay && !s.bay.trung && t >= s.bay.t0 + DI) { const { d } = s.bay; s.bay.trung = 1; if (C.dich().includes(d)) { const a = Math.atan2(C.zz(d) - s.n.y / K, d.x - s.n.x); C.danh(s, d, st, { goc: a, day: 8, r: 56, khung: 0, rung: 2, cs: CS }); C.toe(d.x, C.zz(d) + 3, 48, 12, ['#ffffff', '#ce8cff', '#8efad4'], a, 1.4, 520); s.set = { t, x: d.x, y: d.y - 46, gay: Array.from({ length: 4 }, () => { const q = C.rand(0, TAU); return Array.from({ length: 4 }, (_, i) => [Math.cos(q) * i * 13 + C.rand(-7, 7), Math.sin(q) * i * 11 + C.rand(-7, 7)]); }) }; } }
          if (!s.bay && s.con > 0 && t >= s.ke && t < het - .6) { const d = C.dich().filter(d => C.xa(d, s.n.x, s.n.y / K) < b.tam * O).sort((p, q) => C.xa(p, s.n.x, s.n.y / K) - C.xa(q, s.n.x, s.n.y / K))[0]; if (d) { s.con--; s.ke = t + CACH; s.i = (s.i + 4) % b.soKiem; s.bay = { i: s.i, d, t0: t }; } }
        },
        dat(s) { const m = C.ez(s.t / .4) * kep((het - s.t) / .35, 0, 1); C.elip(s.n.x, s.n.y, 62 * m + 1, 2, '#2fd49c', .55 * m, 0, .7); },
        ds(s, f) { for (let i = 0; i < b.soKiem; i++) { const p = vong(s, i), y = s.bay; if (y?.i !== i) { f(p.x, p.z, p.h, p.a, p.al); continue; } const u = (s.t - y.t0) / DI, e = u < 1 ? u * u : 1 - C.ez((s.t - y.t0 - DI) / VE), tx = y.d.x, tz = C.zz(y.d), a = Math.atan2((tz * K - 46) - (p.z * K - p.h), tx - p.x); f(lan(p.x, tx, e), lan(p.z, tz, e), lan(p.h, 46, e), a, p.al, e, p); } },
        dung(s, ds) { this.ds(s, (x, z, h, a, al) => ds.push({ y: z * K, ve: () => kiem(C.g, 'truoc', x, z * K - h, a, al) })); },
        sang(s) {
          this.ds(s, (x, z, h, a, al, e, p) => { if (e > .05) { C.tuyen(p.x, p.z * K - p.h, x, z * K - h, 5, '#8efad4', .55 * e); C.tuyen(p.x, p.z * K - p.h, x, z * K - h, 2, '#ffffff', .8 * e); } kiem(C.g, 'sang', x, z * K - h, a, al * .6); });
          const v = s.set, u = v ? (s.t - v.t) / .22 : 1; if (u < 1) for (const [m, w] of [['#9448f0', 5], ['#f2d8ff', 2]]) for (const q of v.gay) for (let i = 1; i < q.length; i++) C.tuyen(v.x + q[i - 1][0], v.y + q[i - 1][1], v.x + q[i][0], v.y + q[i][1], w, m, 1 - u);
        },
        den: s => [[s.n.x, s.n.y - 40, 150, '#8efad4', .5 * kep((het - s.t) / .35, 0, 1) * kep(s.t * 3, 0, 1)]],
        hinhNut(q) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; kiem(q, 'truoc', 24 + Math.cos(a) * 13, 24 + Math.sin(a) * 13, a + Math.PI / 2, 1, .8); } },
      };
    },

    tranKiem(k, b) {
      const { O, K } = C, h = D.hinh[b.ve], tong = k.nhan * D.quyDoi.st, lon = tong * .4, nho = tong * .6 / (k.so - 1), R = 100, [T1, T2] = b.trung, i = s => Math.floor((s.t - b.layDa) * h.hinh);
      return {
        hoi: k.hoi, tay: b.layDa + 1, het: b.layDa + h.n / h.hinh, ngam: { h: 'tron', r: R, xa: b.tam * O },
        thieu: n => Math.floor(n.tang || 0) < k.tieu ? `${k.ten}: cần ${k.tieu} ${D.tang[k.phai].ten}, đang có ${Math.floor(n.tang || 0)}` : '',
        vao(s) {
          s.n.tang -= k.tieu; const trung = (st, o) => { for (const d of C.LOC.tron(s.dx, s.dz, R)) { const a = Math.atan2(C.zz(d) - s.dz, d.x - s.dx); C.danh(s, d, st, { goc: a, cs: CS, ...o }); C.toe(d.x, C.zz(d) + 3, 44, o.lon ? 26 : 7, TOE, a, 1.6, o.lon ? 760 : 420); } };
          s.moc(b.layDa + T1, () => { C.lac(10); C.nut(s.dx, s.dz, 70, '#8efad4'); C.buiVong(s.dx, s.dz, 16, 20, 90, 280, 9, 18, .6); for (let j = 0; j < 12; j++) C.da(s.dx, s.dz, C.rand(0, TAU), C.rand(60, 220), C.rand(160, 380), 2 + j % 3); trung(lon, { lon: 1, day: 10, r: 110, khung: .08, rung: 10 }); });
          for (let j = 1; j < k.so; j++) s.moc(b.layDa + lan(T1 + .12, T2, j / (k.so - 1)), () => trung(nho, { soCao: 84, day: j === k.so - 1 ? O : 3, r: 44, khung: 0, rung: 3, nga: j === k.so - 1 }));
        },
        toi: s => .45 * kep(s.t / .15, 0, 1) * kep((b.layDa + T2 + .3 - s.t) / .3, 0, 1),
        buoc(s, dt) { const t = s.t; if (t < b.layDa + T1 - .1) { s.nv('tuyet', 1 + Math.min(2, t * 7), '#c8ffe8'); C.hut(s, 70, '#8efad4', dt, 70); } else s.nv('tuyet', 5 + (t - b.layDa - T1 + .1) * 7); },
        dat(s) { if (s.t < b.layDa + T1) C.vung(C.D.tron(s.dx, s.dz * K, R), s.t / (b.layDa + T1), .85); if (i(s) >= 0) o(C.g, b.ve, 'sau', i(s), s.dx, s.dz * K); },
        dung(s, ds) { if (i(s) >= 0) ds.push({ y: s.dz * K + 12, ve: () => o(C.g, b.ve, 'truoc', i(s), s.dx, s.dz * K) }); },
        sang(s) { if (i(s) >= 0) o(C.g, b.ve, 'sang', i(s), s.dx, s.dz * K, 2, .85); },
        den(s) { const t = s.t - b.layDa - T1; return [[s.dx, s.dz * K - 40, 300, '#8efad4', t < 0 ? kep(s.t, 0, .5) : kep(1.2 - t * .7, 0, 1)]]; },
        hinhNut(q) { q.strokeStyle = '#2fd49c'; q.lineWidth = 2; q.beginPath(); q.ellipse(24, 38, 17, 7, 0, 0, 7); q.stroke(); for (const [x, y, l] of [[11, 26, .9], [37, 26, .9], [24, 21, 1.6]]) kiem(q, 'truoc', x, y, Math.PI / 2, 1, l); },
      };
    },

    // ---- Đạo môn
    bangLoi(k, b) { // gai băng mọc khoá chân, rồi sét đánh vỡ băng
      const { K } = C, R = b.r * C.O, st = k.nhan * D.quyDoi.st / k.so;
      return { hoi: k.hoi, tay: b.layDa + .3, het: b.layDa + 1.3, ngam: { h: 'tron', r: R, xa: b.tam * C.O }, thieu: thieu(k),
        vao(s) {
          s.n.tang -= k.tieu; s.set = []; s.gai = Array.from({ length: 22 }, (_, i) => { const a = i * 2.4, r = R * Math.sqrt((i + .5) / 22) * .94; return { x: s.dx + Math.cos(a) * r, z: s.dz + Math.sin(a) * r, h: C.rand(26, 58) * (1.15 - r / R * .4), w: C.rand(7, 11), ng: Math.cos(a) * .28, tre: r / R * .12 }; });
          s.moc(b.layDa, () => { C.lac(5); C.buiVong(s.dx, s.dz, R * .4, 18, 90, 220, 8, 14, .5); no(s, R, st, { khung: .05, rung: 5, cs: BANG }, d => { d.trung?.({ khoa: b.khoa }); C.toe(d.x, C.zz(d), 30, 12, ['#ffffff', '#bfeaff', '#6ac0ff'], 0, 3.14, 380); }); });
          for (let i = 1; i < k.so; i++) s.moc(b.layDa + .16 + i * .2, () => { const cuoi = i === k.so - 1, x = s.dx + (cuoi ? 0 : C.rand(-R * .5, R * .5)), z = s.dz + (cuoi ? 0 : C.rand(-R * .5, R * .5)); s.set.push(tiaSet(x, z, s.t)); C.lac(cuoi ? 7 : 4); if (cuoi) { s.vo = s.t; C.nut(x, z, 60, '#b48cff'); for (const g of s.gai) for (let j = 0; j < 2; j++) C.da(g.x, g.z, C.rand(0, TAU), C.rand(60, 220), C.rand(120, 320), 2 + j, ['#4a90c8', '#d8f4ff']); } no(s, R, st, { khung: cuoi ? .06 : 0, rung: 3, day: cuoi ? 30 : 0, lon: 0, cs: LOI }, d => C.toe(d.x, C.zz(d), 46, 10, LOIT, 0, 3.14, 460)); });
        },
        buoc(s, dt) { const t = s.t; if (t < b.layDa) { s.nv('phep', 1 + Math.min(1, t * 6), '#bfeaff'); C.hut(s, 52, t < b.layDa / 2 ? '#8fd8ff' : '#b48cff', dt, 80); } else s.nv('phep', 4 + (t - b.layDa) * 8); },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.tron(s.dx, s.dz * K, R), s.t / b.layDa, .85); else { const a = kep((s.het - s.t) * 2, 0, 1); C.elip(s.dx, s.dz * K, R, 3, '#bfeaff', .7 * a); C.elip(s.dx, s.dz * K, R * .7, 2, '#6ac0ff', .4 * a, 0, .7); } },
        dung(s, ds) { const u = s.t - b.layDa; if (u < 0 || s.vo) return; for (const g of s.gai) { const m = C.ez((u - g.tre) / .1); if (m > .05) ds.push({ y: g.z * K, ve: () => gaiBang(g.x, g.z * K, g.h * m, g.w, g.ng) }); } },
        sang(s) { for (const v of s.set) veSet(v, s.t, 5); const [x, y] = [s.n.x, s.n.y - 52]; if (s.t < b.layDa) { C.quang(x + s.c * 22, y, 22 + 26 * s.t, '#8fd8ff', .8); } },
        den: s => [[s.dx, s.dz * K - 20, 240, s.set.length ? '#b48cff' : '#8fd8ff', s.t < b.layDa ? .3 : kep((s.het - s.t) * 1.4, 0, .9)]],
        hinhNut(q) { const g = [[14, 40, 22, 6, -.3], [34, 41, 20, 6, .3], [24, 44, 34, 8, 0]]; for (const v of g) gaiBang(...v, q); zich(q, [[30, 2], [22, 15], [29, 16], [19, 32]]); },
      };
    },

    nguHanhLuan(k, b) { // bánh xe ngũ hành bay tới rồi treo lại, bắn sét vào kẻ gần nhất
      const { O, K } = C, st = k.nhan * D.quyDoi.st / k.so, CACH = (b.lau - .5) / k.so, bay0 = b.layDa, BAY = .35, het = bay0 + BAY + b.lau, MAU5 = ['#6fd46a', '#ff7a3a', '#e8c25a', '#e8eef8', '#4aa8ff'];
      const cho = s => { const u = C.ez((s.t - bay0) / BAY); return [lan(s.x + s.c * 30, s.dx, u), lan(s.z + s.s * 30, s.dz, u), 58 + Math.sin(s.t * 4) * 4]; };
      const banh = (x, y, r, q, xoay) => { q.fillStyle = '#1a1420'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; q.fillRect(Math.round(x + Math.cos(a) * r) - 3, Math.round(y + Math.sin(a) * r) - 3, 6, 6); } q.fillStyle = '#d6aa5c'; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; q.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 3, 3); }
        MAU5.forEach((m, i) => { const a = xoay + i / 5 * TAU, c = Math.max(3, Math.round(r * .27)), X = Math.round(x + Math.cos(a) * r), Y = Math.round(y + Math.sin(a) * r); q.fillStyle = '#1a1420'; q.fillRect(X - c - 1, Y - c + 1, c * 2 + 2, c * 2 - 2); q.fillRect(X - c + 1, Y - c - 1, c * 2 - 2, c * 2 + 2); q.fillStyle = m; q.fillRect(X - c + 1, Y - c + 1, c * 2 - 2, c * 2 - 2); q.fillStyle = '#fff'; q.fillRect(X - c + 2, Y - c + 2, 2, 2); }); };
      return { hoi: k.hoi, tay: bay0 + .18, het, ngam: { h: 'tron', r: b.r * O, xa: b.tam * O },
        vao(s) { s.con = k.so; s.ke = bay0 + BAY + .1; s.set = []; s.moc(bay0, () => { s.n.tang = Math.min(D.tang[k.phai].max, (s.n.tang || 0) + k.them); C.lac(2); }); },
        buoc(s, dt) {
          const t = s.t; if (t < s.tayT) { s.nv('danh3', t < bay0 ? 1 + Math.min(1, t * 6) : 4, '#d6e6ff'); C.hut(s, 54, MAU5[Math.floor(t * 20) % 5], dt); } if (t < bay0 + BAY) return;
          const [x, z, h] = cho(s); for (const d of C.LOC.tron(x, z, b.r * O)) d.cham = Math.max(d.cham || 0, .15);
          if (s.con > 0 && t >= s.ke && t < het - .2) { const d = C.dich().filter(d => C.xa(d, x, z) < b.r * O).sort((p, q) => C.xa(p, x, z) - C.xa(q, x, z))[0]; if (!d) return; s.con--; s.ke = t + CACH; const lien = C.dich().filter(e => e !== d && C.xa(e, d.x, C.zz(d)) < 1.6 * O)[0]; s.set.push(giat(x, z * K - h, d.x, d.y - 48, t)); if (lien) s.set.push(giat(d.x, d.y - 48, lien.x, lien.y - 48, t)); for (const e of [d, lien]) if (e) { const a = Math.atan2(C.zz(e) - z, e.x - x); C.danh(s, e, e === d ? st : st * .5, { goc: a, day: 6, khung: 0, rung: 2, r: 46, cs: LOI }); C.toe(e.x, C.zz(e), 48, 9, LOIT, a, 1.4, 420); } }
        },
        dat(s) { const [x, z] = cho(s), a = kep((het - s.t) * 3, 0, 1); if (s.t < bay0) return; C.g.globalAlpha = .3 * a; C.g.fillStyle = '#07050d'; C.g.beginPath(); C.g.ellipse(x, z * K, 22, 8, 0, 0, 7); C.g.fill(); C.g.globalAlpha = 1; if (s.t > bay0 + BAY) C.elip(s.dx, s.dz * K, b.r * O, 2, '#8fb8ff', .55 * a, 0, .6); },
        dung(s, ds) { if (s.t < bay0) return; const [x, z, h] = cho(s); ds.push({ y: z * K + 2, ve: () => { C.g.globalAlpha = kep((het - s.t) * 4, 0, 1); banh(x, z * K - h, 24, C.g, s.t * 7); C.g.globalAlpha = 1; } }); },
        sang(s) { if (s.t >= bay0) { const [x, z, h] = cho(s); C.quang(x, z * K - h, 52, '#8fb8ff', .6 * kep((het - s.t) * 4, 0, 1)); } for (const v of s.set) veSet(v, s.t, 3); },
        den(s) { const [x, z] = cho(s); return [[x, z * K - 40, 170, '#8fb8ff', .7 * kep((het - s.t) * 3, 0, 1)]]; },
        hinhNut(q) { banh(24, 24, 15, q, -PI / 2); },
      };
    },

    danThe(k, b) { // dẫn sét (Đạo môn) hoặc cổ độc (Đan tông) vào thân: đánh quanh mình, đầy tầng, chiêu cùng hệ kế tiếp mạnh hơn
      const { K } = C, R = b.r * C.O, st = k.nhan * D.quyDoi.st / k.so, loi = k.he === 'loi', cs = loi ? LOI : DOC, m = loi ? '#b48cff' : '#a6e04a', ts = loi ? LOIT : DOCT;
      return { hoi: k.hoi, tay: b.layDa + .35, het: b.layDa + .35 + (k.so - 1) * .22 + .5, ngam: { h: 'quanh', r: R },
        vao(s) {
          s.set = []; s.song = [];
          s.moc(b.layDa, () => { const { n } = s; n.tang = Math.min(D.tang[k.phai].max, (n.tang || 0) + k.them); n.tiep = { he: k.he, nhan: b.keTiep, het: C.gio + b.hanKe }; if (b.mau) { n.mau = Math.max(1, n.mau - b.mau); C.bao(n, `-${b.mau} máu`, '#ff8a7a', 26); } if (loi) s.set.push(tiaSet(n.x, n.y / K, s.t)); C.lac(6); });
          for (let i = 0; i < k.so; i++) s.moc(b.layDa + i * .22, () => { s.dx = s.n.x; s.dz = s.n.y / K; s.song.push(s.t); if (loi) for (let j = 0; j < 3; j++) { const a = C.rand(0, TAU), r = C.rand(R * .5, R); s.set.push(giat(s.n.x, s.n.y - 50, s.dx + Math.cos(a) * r, (s.dz + Math.sin(a) * r) * K, s.t)); } else for (let j = 0; j < 12; j++) { const a = j / 12 * TAU + i; dam(s.dx + Math.cos(a) * 26, s.dz + Math.sin(a) * 26, a, 190, 11, .55); } no(s, R, st, { khung: 0, rung: 3, day: 16, cs }, d => C.toe(d.x, C.zz(d), 46, 7, ts, 0, 3.14, 380)); });
        },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 7) : 4 + (t - b.layDa) * 8, m); if (t < b.layDa) C.hut(s, 60, m, dt, 100); },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.tron(s.n.x, s.n.y, R), s.t / b.layDa, .7); for (const t0 of s.song) { const u = (s.t - t0) / .4; if (u < 1) { C.elip(s.dx, s.dz * K, R * C.ez(u) + 4, 4, m, 1 - u); C.elip(s.dx, s.dz * K, R * .8 * C.ez(u) + 4, 2, '#ffffff', .7 * (1 - u)); } } },
        sang(s) { for (const v of s.set) veSet(v, s.t, 3.5); C.quang(s.n.x, s.n.y - 50, 70, m, .7 * kep((s.het - s.t) * 2, 0, 1) * kep(s.t * 3, 0, 1)); },
        den: s => [[s.n.x, s.n.y - 40, 230, m, kep((s.het - s.t) * 1.5, 0, .9)]],
        hinhNut(q) { q.fillStyle = m; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; q.fillRect(23 + Math.cos(a) * 18, 30 + Math.sin(a) * 9, 3, 3); } q.fillStyle = '#e8eef8'; q.fillRect(20, 14, 8, 8); q.fillRect(18, 23, 12, 13); if (loi) zich(q, [[27, 0], [20, 8], [27, 9], [22, 18]]); else { q.fillStyle = '#6a3a9a'; q.fillRect(21, 25, 6, 6); q.fillStyle = '#d8ff8a'; q.fillRect(23, 27, 2, 2); } },
      };
    },

    thienLoi(k, b) { // mây kiếp tụ lại, năm tia thần lôi giáng xuống
      const { K } = C, R = b.r * C.O, st = k.nhan * D.quyDoi.st / k.so, CACH = .22, cuoi = b.layDa + (k.so - 1) * CACH;
      return { hoi: k.hoi, tay: b.layDa + .5, het: cuoi + 1, ngam: { h: 'tron', r: R, xa: b.tam * C.O }, thieu: thieu(k),
        vao(s) {
          s.n.tang -= k.tieu; const f = tiep(s, k); s.set = []; s.may = Array.from({ length: 26 }, (_, i) => [i * 2.4, Math.sqrt((i + .5) / 26), 20 + i % 4 * 7]);
          for (let i = 0; i < k.so; i++) s.moc(b.layDa + i * CACH, () => { const to = i === k.so - 1, a = i * 2.2, r = to ? 0 : R * .6, x = s.dx + Math.cos(a) * r, z = s.dz + Math.sin(a) * r; s.set.push(tiaSet(x, z, s.t, 220, to ? 2 : 1)); if (to) s.set.push(tiaSet(x, z, s.t, 220, 2)); C.lac(to ? 13 : 6); C.nut(x, z, to ? 95 : 46, '#b48cff'); C.buiVong(x, z, 14, to ? 22 : 10, 110, to ? 320 : 200, 9, 17, .6); for (let j = 0; j < (to ? 14 : 5); j++) C.da(x, z, C.rand(0, TAU), C.rand(80, 260), C.rand(160, 420), 2 + j % 3); no(s, R, st * f, { soCao: 96, khung: to ? .09 : .02, rung: to ? 10 : 4, day: to ? 46 : 4, nga: to, r: to ? 90 : 50, cs: LOI }, d => C.toe(d.x, C.zz(d), 46, to ? 20 : 8, LOIT, 0, 3.14, 620)); });
        },
        toi: s => .5 * kep(s.t / .3, 0, 1) * kep((cuoi + .5 - s.t) / .4, 0, 1),
        buoc(s, dt) { const t = s.t; if (t < b.layDa) { s.nv('tuyet', 1 + Math.min(2, t * 5), '#d8c4ff'); C.hut(s, 76, '#b48cff', dt, 110); } else s.nv('tuyet', 5 + (t - b.layDa) * 7); },
        dat(s) { if (s.t < cuoi) C.vung(C.D.tron(s.dx, s.dz * K, R), Math.min(1, s.t / b.layDa), .85); C.elip(s.dx, s.dz * K, R * .72, 2, '#b48cff', .7 * kep(s.t * 2, 0, 1) * kep((s.het - s.t) * 2, 0, 1), 0, .6); },
        sang(s) { for (const v of s.set) veSet(v, s.t, 8); },
        dung(s, ds) { const a = kep(s.t / .35, 0, 1) * kep((cuoi + .45 - s.t) / .35, 0, 1); if (a > .02) ds.push({ y: s.dz * K + R * K + 40, ve: () => { for (const [g, r, c] of s.may) { const q = g + s.t * 1.1, x = s.dx + Math.cos(q) * r * R * .95, y = s.dz * K - 215 + Math.sin(q) * r * R * .3; C.g.globalAlpha = .85 * a; C.g.drawImage(C.cuon(c, MAY, Math.floor(g) % 6), Math.round(x - c * 1.5), Math.round(y - c), c * 3, c * 2); } C.g.globalAlpha = 1; } }); },
        den(s) { const l = s.set.at(-1), v = l ? kep(1 - (s.t - l.t0) * 3, .25, 1) : .4 * kep(s.t * 2, 0, 1); return [[s.dx, s.dz * K - 40, 340, '#b48cff', v * kep((s.het - s.t) * 2, 0, 1)]]; },
        hinhNut(q) { q.fillStyle = '#4a4468'; for (const [x, y, r] of [[12, 12, 9], [24, 9, 11], [36, 12, 9]]) { q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); } q.fillStyle = '#8a80b8'; q.fillRect(14, 4, 18, 3); zich(q, [[26, 16], [17, 30], [26, 30], [20, 47]], 1.4); zich(q, [[11, 18], [7, 27], [12, 28], [8, 37]], .7); zich(q, [[39, 18], [36, 27], [41, 28], [38, 37]], .7); },
      };
    },

    // ---- Đan tông
    docBao(k, b) { // bào tử độc bám đất rồi nổ dây chuyền
      const { K } = C, R = b.r * C.O, st = k.nhan * D.quyDoi.st / k.so, CACH = .17;
      return { hoi: k.hoi, tay: b.layDa + .3, het: b.layDa + k.so * CACH + .9, ngam: { h: 'tron', r: R, xa: b.tam * C.O }, thieu: thieu(k),
        vao(s) {
          s.n.tang -= k.tieu; const f = tiep(s, k); s.no = []; s.nam = Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, r = R * Math.sqrt((i + .5) / 14) * .92; return [s.dx + Math.cos(a) * r, s.dz + Math.sin(a) * r, 6 + i % 3 * 2, i % k.so]; });
          for (let i = 0; i < k.so; i++) s.moc(b.layDa + i * CACH, () => { const to = i === k.so - 1; s.no.push(i); C.lac(to ? 7 : 3); for (const [x, z, , nh] of s.nam) if (nh === i) { for (let j = 0; j < 4; j++) dam(x, z, C.rand(0, TAU), C.rand(40, 150), C.rand(12, 19), C.rand(.5, .9), C.rand(20, 90)); C.toe(x, z, 14, 5, DOCT, 0, 3.14, 300); } no(s, R, st * f, { khung: to ? .05 : 0, rung: 2, day: to ? 34 : 3, cs: DOC, mau: '#d8ff8a' }, d => C.toe(d.x, C.zz(d), 44, 7, DOCT, 0, 3.14, 360)); });
        },
        buoc(s, dt) { const t = s.t; if (t < b.layDa) { s.nv('phep', 1 + Math.min(1, t * 6), '#d8ff8a'); C.hut(s, 54, '#a6e04a', dt, 70); } else s.nv('phep', 4 + (t - b.layDa) * 8); },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.tron(s.dx, s.dz * K, R), s.t / b.layDa, .85); else C.elip(s.dx, s.dz * K, R, 3, '#a6e04a', .7 * kep((s.het - s.t) * 1.6, 0, 1), 0, .7); },
        dung(s, ds) { for (const [x, z, r, i] of s.nam) if (!s.no.includes(i)) { const u = C.ez(s.t / b.layDa), ph = 1 + .16 * Math.sin(s.t * 22 + i); ds.push({ y: z * K, ve: () => { C.cau(x, z * K - r * u, (r + 2) * u * ph, '#1c2a18'); C.cau(x, z * K - r * u, r * u * ph, i % 2 ? '#7a4ab0' : '#5a9a3a'); C.cau(x - 2, z * K - r * u - 2, r * .4 * u, '#d8ff8a'); } }); } },
        den: s => [[s.dx, s.dz * K - 20, 220, '#a6e04a', s.t < b.layDa ? .4 : kep((s.het - s.t) * 1.2, 0, .85)]],
        hinhNut(q) { for (const [x, y, r, m] of [[14, 31, 9, '#5a9a3a'], [33, 32, 10, '#5a9a3a'], [24, 18, 12, '#7a4ab0']]) { q.fillStyle = '#1c2a18'; q.beginPath(); q.arc(x, y, r + 2, 0, 7); q.fill(); q.fillStyle = m; q.beginPath(); q.arc(x, y, r, 0, 7); q.fill(); q.fillStyle = '#d8ff8a'; q.fillRect(x - 5, y - 5, 4, 4); q.fillRect(x + 2, y + 1, 3, 3); } },
      };
    },

    duocDinh(k, b) { // đỉnh thuốc rơi xuống cạnh người: hai đợt lửa sen quanh đỉnh, đứng gần thì hồi máu
      const { K } = C, R = b.r * C.O, st = k.nhan * D.quyDoi.st / k.so, het = b.layDa + b.lau;
      return { hoi: k.hoi, tay: b.layDa + .25, het, ngam: { h: 'quanh', r: R },
        vao(s) {
          s.dx = s.n.x + s.c * 44; s.dz = s.n.y / K + s.s * 44; s.song = []; s.hoi = 0;
          s.moc(b.layDa, () => { s.n.tang = Math.min(D.tang[k.phai].max, (s.n.tang || 0) + k.them); C.lac(6); C.buiVong(s.dx, s.dz, 26, 18, 110, 230, 9, 16, .5); C.nut(s.dx, s.dz, 46, '#6af0a0'); });
          for (let i = 0; i < k.so; i++) s.moc(b.layDa + .1 + i * 1.1, () => { s.song.push(s.t); C.lac(3); no(s, R, st, { khung: .03, rung: 3, day: 26, cs: ['#1f9a5a', '#baffd2'], mau: '#a8ffc8' }, d => { d.trung?.({ chay: 1.2 }); C.toe(d.x, C.zz(d), 44, 9, ['#ffffff', '#a8ffc8', '#3fd48a'], 0, 3.14, 400); }); });
          for (let i = 0; i < 5; i++) s.moc(b.layDa + .4 + i * (b.lau - .8) / 5, () => { if (C.xa(s.n, s.dx, s.dz) > R) return; const h = b.hoiMau / 5; s.n.mau = Math.min(100, s.n.mau + h); s.n.hoiMau?.(h); C.bao(s.n, `+${Math.round(h)}`, '#8affb0', 26); for (let j = 0; j < 6; j++) C.them({ loai: 'dom', x: s.n.x + C.rand(-24, 24), z: s.n.y / K + C.rand(-10, 10), h: C.rand(0, 40), vh: C.rand(50, 110), can: .8, mau: j % 2 ? '#6af0a0' : '#e8fff0', c: 2 + j % 2, doi: C.rand(.5, .9) }); });
        },
        buoc(s, dt) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(1, t * 6) : 4, '#a8ffc8'); if (t > b.layDa && t < het - .4 && Math.random() < dt * 16) C.khoi(s.dx + C.rand(-14, 14), s.dz, 92, C.rand(40, 80), C.rand(7, 12), .8, 0, 0); },
        dat(s) { const h = this.cao(s), a = kep((het - s.t) * 3, 0, 1); C.g.globalAlpha = .4 * a * (1 - h / 300); C.g.fillStyle = '#07050d'; C.g.beginPath(); C.g.ellipse(s.dx, s.dz * K, 44, 15, 0, 0, 7); C.g.fill(); C.g.globalAlpha = 1; if (s.t < b.layDa) C.vung(C.D.tron(s.dx, s.dz * K, R), s.t / b.layDa, .6); else C.elip(s.dx, s.dz * K, R, 2, '#6af0a0', .6 * a, 0, .7); for (const t0 of s.song) { const u = (s.t - t0) / .55; if (u < 1) for (const [r, m, w] of [[1, '#3fd48a', 5], [.88, '#d8ffe8', 2]]) C.elip(s.dx, s.dz * K, R * r * C.ez(u) + 4, w, m, 1 - u); } },
        cao: s => 260 * (1 - kep(s.t / b.layDa, 0, 1) ** 2),
        dung(s, ds) { const h = this.cao(s); ds.push({ y: s.dz * K + 4, ve: () => { C.g.globalAlpha = kep(s.t * 5, 0, 1) * kep((het - s.t) * 4, 0, 1); C.g.drawImage(C.lo, Math.round(s.dx - 42), Math.round(s.dz * K - 90 - h), 84, 94); C.g.globalAlpha = 1; } }); },
        sang(s) { if (s.t < b.layDa) return; const a = kep((het - s.t) * 3, 0, 1), y = s.dz * K; C.quang(s.dx, y - 44, 74, '#3fd48a', .7 * a); for (const t0 of s.song) { const u = (s.t - t0) / .55; if (u < 1) for (let i = 0; i < 14; i++) { const q = i / 14 * TAU, r = R * C.ez(u); C.lua(s.dx + Math.cos(q) * r, y + Math.sin(q) * r * K + 3, 1.3 * (1 - u), i); } } },
        den: s => [[s.dx, s.dz * K - 40, 230, '#6af0a0', .8 * kep((het - s.t) * 2, 0, 1)]],
        hinhNut(q) { q.drawImage(C.lo, 3, 1, 42, 47); q.fillStyle = '#6af0a0'; q.fillRect(21, 26, 6, 16); q.fillRect(16, 31, 16, 6); },
      };
    },

    damDoc(k, b) { // rễ cổ thụ trói chân, đất hoá đầm lầy độc
      const { K } = C, R = b.r * C.O, st = k.nhan * D.quyDoi.st / k.so, het = b.layDa + b.lau;
      return { hoi: k.hoi, tay: b.layDa + .5, het, ngam: { h: 'tron', r: R, xa: b.tam * C.O }, thieu: thieu(k),
        vao(s) {
          s.n.tang -= k.tieu; const f = tiep(s, k); s.re = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * TAU, r = R * (i % 2 ? .92 : .6); return [s.dx + Math.cos(a) * r, s.dz + Math.sin(a) * r, -Math.cos(a), C.rand(60, 105), i % 3 * .05, C.rand(0, 6)]; });
          for (let i = 0; i < k.so; i++) s.moc(b.layDa + i * (b.lau - .7) / (k.so - 1), () => { if (!i) { C.lac(10); C.buiVong(s.dx, s.dz, R * .5, 24, 100, 260, 10, 18, .6); for (let j = 0; j < 16; j++) C.da(s.dx + C.rand(-R, R) * .7, s.dz + C.rand(-R, R) * .7, C.rand(0, TAU), C.rand(40, 160), C.rand(160, 380), 2 + j % 3, ['#3a2a1c', '#7a5a34']); } no(s, R, st * f, { soCao: 96, khung: i ? 0 : .07, rung: i ? 1 : 7, r: i ? 34 : 64, cs: DOC, mau: '#d8ff8a' }, d => { if (!i) d.trung?.({ khoa: b.khoa }); C.toe(d.x, C.zz(d), 40, i ? 4 : 14, DOCT, 0, 3.14, 300); }); });
        },
        toi: s => .3 * kep(s.t / .3, 0, 1) * kep((het - s.t) / .5, 0, 1),
        buoc(s, dt) { const t = s.t; if (t < b.layDa) { s.nv('tuyet', 1 + Math.min(2, t * 5), '#d8ff8a'); C.hut(s, 70, '#a6e04a', dt, 90); return; } s.nv('tuyet', 5 + (t - b.layDa) * 7); if (t > het - .5) return; for (const d of C.LOC.tron(s.dx, s.dz, R)) d.cham = Math.max(d.cham || 0, .15); if (Math.random() < dt * 22) { const a = C.rand(0, TAU), r = Math.sqrt(Math.random()) * R * .9; dam(s.dx + Math.cos(a) * r, s.dz + Math.sin(a) * r, a, 12, C.rand(9, 15), C.rand(.7, 1.1), C.rand(18, 46)); } },
        dat(s) {
          const g = C.g, x = s.dx, y = s.dz * K, u = C.ez((s.t - b.layDa) / .4), a = kep((het - s.t) * 2, 0, 1); if (s.t < b.layDa) return C.vung(C.D.tron(x, y, R), s.t / b.layDa, .85);
          for (const [r, m, o] of [[1, '#1c2a18', .7], [.93, '#34502a', .75], [.7, '#43324f', .5]]) { g.globalAlpha = o * a; g.fillStyle = m; const n = Math.round(R * r * u * K / 2) * 2; for (let j = -n; j <= n; j += 2) { const w = Math.round(R * r * u * Math.sqrt(1 - j * j / (n * n + 1)) * (.96 + .04 * Math.sin(j * .4 + s.t * 2)) / 2) * 2; g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 2); } }
          for (let i = 0; i < 22; i++) { const q = i * 2.4, r = R * .88 * Math.sqrt((i + .5) / 22) * u, p = (s.t * 1.1 + i * .37) % 1, c = Math.round(2 + 4 * p), X = Math.round(x + Math.cos(q) * r), Y = Math.round(y + Math.sin(q) * r * K); g.globalAlpha = a * (p > .85 ? (1 - p) * 6 : .9); g.fillStyle = i % 3 ? '#a6e04a' : '#b07ae0'; g.fillRect(X - c, Y - 1, c * 2, 2); g.fillRect(X - c + 1, Y - c + 1, c * 2 - 2, 2); g.fillStyle = '#efffc8'; g.fillRect(X - 1, Y - c + 1, 2, 1); } g.globalAlpha = 1; C.elip(x, y, R * u, 3, '#a6e04a', .8 * a);
        },
        dung(s, ds) { for (const [x, z, nghieng, h, tre, pha] of s.re) { const m = C.ez((s.t - b.layDa - tre) / .18) * kep((het - .2 - s.t) * 3, 0, 1); if (m > .03) ds.push({ y: z * K, ve: () => reCay(C.g, x, z * K, h * m, nghieng, pha + s.t * 1.4) }); } },
        den: s => [[s.dx, s.dz * K - 20, 330, '#a6e04a', s.t < b.layDa ? .4 : .7 * kep((het - s.t) * 2, 0, 1)]],
        hinhNut(q) { q.fillStyle = '#34502a'; q.beginPath(); q.ellipse(24, 37, 21, 8, 0, 0, 7); q.fill(); q.fillStyle = '#a6e04a'; for (const [x, y] of [[12, 36], [34, 39], [23, 41]]) q.fillRect(x, y, 5, 3); for (const [x, h, n] of [[12, 30, 1], [36, 30, -1], [24, 36, .3]]) reCay(q, x, 39, h, n, 0, .6); },
      };
    },
  };

  function bo(phai, BC) { // làm bốn ô từ dữ liệu; ô nào chưa có cách đánh thì null
    const ds = D?.bo[phai]; if (!ds) return null; C = BC.cong;
    const ra = ds.map(id => { const k = D.theo[id], b = D.chieu[id]; return k && KIEU[b?.kieu] ? { id, ten: k.ten.split(' · ')[0], nhan: b.nhan, ta: b.ta, tieu: k.tieu || 0, themTang: k.them || 0, linh: k.qi * D.quyDoi.linh, ...KIEU[b.kieu](k, b) } : null; });
    return Object.assign(ra, { tang: D.tang[phai] });
  }
  return { mo, bo, get du() { return D; } };
})();
