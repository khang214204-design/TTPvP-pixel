// Chiêu lấy từ gói tu-tien-skills. Số liệu nằm trong ky-nang/goi.json (do ma-ve/xuat_ky_nang.mjs làm ra), ở đây chỉ có cách đánh.
// Một "kiểu" dùng chung cho nhiều chiêu: kiemDuoi (kiếm đuổi), kiemHap (kiếm xoay quanh người), tranKiem (đặt trận tại điểm).
// Nạp trước choi-chieu.js. KyNang.mo(goc) một lần; KyNang.bo(phái, BC) trả về bốn ô chiêu, ô null thì giữ chiêu cũ.
window.KyNang = (() => {
  let D, C; const ANH = {}, TAU = Math.PI * 2, kep = (v, a, b) => v < a ? a : v > b ? b : v, lan = (a, b, p) => a + (b - a) * p, CS = ['#168a68', '#8efad4', '#ffffff'], TOE = ['#ffffff', '#e6fff6', '#2fd49c'];
  async function mo(goc) {
    const r = await fetch(goc + 'ky-nang/goi.json'); if (!r.ok) throw Error('không nạp được ky-nang/goi.json'); D = await r.json(); D.theo = Object.fromEntries(D.kyNang.map(k => [k.id, k]));
    await Promise.all(Object.keys(D.hinh).flatMap(t => (t === 'phi-kiem' ? ['truoc', 'sang'] : ['sau', 'truoc', 'sang']).map(async l => { ANH[t + l] = await Chung.anh(`${goc}ky-nang/${t}-${l}.webp`); })));
  }
  const o = (q, ten, lop, i, x, y, k = 2, a = 1) => { const h = D.hinh[ten]; if (i < 0 || i >= h.n || a <= .02) return; q.globalAlpha = a; if (lop === 'sang') q.globalCompositeOperation = 'lighter'; q.drawImage(ANH[ten + lop], i % h.cot * h.w, Math.floor(i / h.cot) * h.h, h.w, h.h, Math.round(x - h.x * k), Math.round(y - h.y * k), h.w * k, h.h * k); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; };
  const huong = a => (Math.round(a / TAU * 32) % 32 + 32) % 32, kiem = (q, lop, x, y, a, al = 1, k = 2) => o(q, 'phi-kiem', lop, huong(a), x, y, k, al);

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
  };

  function bo(phai, BC) { // làm bốn ô từ dữ liệu; ô nào chưa có cách đánh thì null
    const ds = D?.bo[phai]; if (!ds) return null; C = BC.cong;
    const ra = ds.map(id => { const k = D.theo[id], b = D.chieu[id]; return k && KIEU[b?.kieu] ? { id, ten: k.ten.split(' · ')[0], nhan: b.nhan, ta: b.ta, linh: k.qi * D.quyDoi.linh, ...KIEU[b.kieu](k, b) } : null; });
    return Object.assign(ra, { tang: D.tang[phai] });
  }
  return { mo, bo, get du() { return D; } };
})();
