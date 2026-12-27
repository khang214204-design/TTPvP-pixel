// Chiêu lấy từ gói tu-tien-skills. Số liệu nằm trong ky-nang/goi.json (do ma-ve/xuat_ky_nang.mjs làm ra), ở đây chỉ có cách đánh.
// Kiếm tông: kiemDuoi (kiếm đuổi), kiemHap (kiếm xoay quanh người), tranKiem (đặt trận tại điểm). Đạo môn: bangLoi, nguHanhLuan, danThe, thienLoi. Đan tông: docBao, duocDinh, danThe, damDoc; sách làm thêm: docCham, coTrung, thoiDoc, hoaXa, chuongKhi, danVu, và 14 kiểu từ hoaChi tới thienHoa.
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

  // ---- dấu độc: chiêu gieo thì cộng dấu, Thôi Độc Quyết nổ hết dấu
  const DAU = { max: 5, lau: 8 }, soDau = d => d.docAn && d.docAn.het > C.gio ? d.docAn.n : 0, gieo = (d, n = 1) => { d.docAn = { n: Math.min(DAU.max, soDau(d) + n), het: C.gio + DAU.lau }; };
  function veDau(q, ds) { if (C) for (const d of ds) { const n = soDau(d); if (d.yeu > C.gio) { const x = Math.round(d.x - 44), y = Math.round(d.y + 12); for (const [m, e] of [['#1a1024', 2], ['#cfa8ea', 0]]) { q.fillStyle = m; q.fillRect(x - 2 - e, y - 8 - e, 4 + e * 2, 9 + e * 2); for (let i = 0; i < 6; i++) q.fillRect(x - 6 + i - e, y + i - e, 12 - i * 2 + e * 2, 1 + e * 2); } } if (n) for (let i = 0; i < n; i++) { const x = Math.round(d.x + (i - (n - 1) / 2) * 13), y = Math.round(d.y + 17), a = Math.min(1, (d.docAn.het - C.gio) * 2); q.globalAlpha = a; for (const [m, r] of [['#1c2a18', 6], ['#a6e04a', 4], ['#efffc8', 1]]) { q.fillStyle = m; for (let j = -r; j <= r; j++) q.fillRect(x - r + Math.abs(j), y + j, (r - Math.abs(j)) * 2 + 1, 1); } } q.globalAlpha = 1; } }
  const khi = (s, k) => { s.n.tang = kep((s.n.tang || 0) - k.tieu + k.them, 0, D.tang[k.phai].max); }, trungAi = (x, z, r) => C.dich().filter(d => C.xa(d, x, z) < r).sort((p, q) => C.xa(p, x, z) - C.xa(q, x, z))[0], con = d => C.dich().includes(d);
  const tron = (q, x, y, r, ...ms) => { for (const [i, m] of ms.entries()) { q.fillStyle = m; q.beginPath(); q.arc(x - (i > 1 ? r * .3 : 0), y - (i > 1 ? r * .3 : 0), Math.max(1, i === 0 ? r + 2 : i === 1 ? r : r * .35), 0, 7); q.fill(); } };
  function veCo(q, x, y, t, k = 1) { // con cổ trùng: thân tím, cánh vỗ
    const v = Math.abs(Math.sin(t * 34)), e = (a, b, r1, r2, m, n = 0) => { q.fillStyle = m; q.beginPath(); q.ellipse(x + a * k, y + b * k, r1 * k, r2 * k, n, 0, 7); q.fill(); }; e(0, 5, 8, 9, '#1a1024'); for (const [b, r] of [[9, 4], [5, 6], [1, 6]]) { e(0, b, r, 3, '#7a4ab0'); e(0, b - 1, r - 2, 1, '#cfa8ea'); }
    for (const s of [-1, 1]) { const n = s * (.5 - v * .7); e(s * 9, -1 - v * 3, 10, 5, '#1c2a18', n); e(s * 9, -1 - v * 3, 8, 3.4, '#a6e04a', n); e(s * 10, -2 - v * 3, 5, 1.4, '#efffc8', n); } e(0, -5, 6, 5, '#1a1024'); e(0, -5, 4.4, 3.6, '#5a3090'); q.fillStyle = '#ff6a4a'; for (const s of [-4, 1]) q.fillRect(x + s * k, y - 6 * k, 3 * k, 2 * k);
  }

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
          for (let i = 0; i < k.so; i++) s.moc(b.layDa + i * CACH, () => { const to = i === k.so - 1; s.no.push(i); C.lac(to ? 7 : 3); for (const [x, z, , nh] of s.nam) if (nh === i) { for (let j = 0; j < 4; j++) dam(x, z, C.rand(0, TAU), C.rand(40, 150), C.rand(12, 19), C.rand(.5, .9), C.rand(20, 90)); C.toe(x, z, 14, 5, DOCT, 0, 3.14, 300); } no(s, R, st * f, { khung: to ? .05 : 0, rung: 2, day: to ? 34 : 3, cs: DOC, mau: '#d8ff8a' }, d => { if (to) gieo(d); C.toe(d.x, C.zz(d), 44, 7, DOCT, 0, 3.14, 360); }); });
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
          for (let i = 0; i < k.so; i++) s.moc(b.layDa + i * (b.lau - .7) / (k.so - 1), () => { if (!i) { C.lac(10); C.buiVong(s.dx, s.dz, R * .5, 24, 100, 260, 10, 18, .6); for (let j = 0; j < 16; j++) C.da(s.dx + C.rand(-R, R) * .7, s.dz + C.rand(-R, R) * .7, C.rand(0, TAU), C.rand(40, 160), C.rand(160, 380), 2 + j % 3, ['#3a2a1c', '#7a5a34']); } no(s, R, st * f, { soCao: 96, khung: i ? 0 : .07, rung: i ? 1 : 7, r: i ? 34 : 64, cs: DOC, mau: '#d8ff8a' }, d => { gieo(d); if (!i) d.trung?.({ khoa: b.khoa }); C.toe(d.x, C.zz(d), 40, i ? 4 : 14, DOCT, 0, 3.14, 300); }); });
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

    docCham(k, b) { // kim độc: nhanh, một mục tiêu
      const { O, K } = C, V = 1000, st = k.nhan * D.quyDoi.st, DAI = b.tam * O;
      return { hoi: k.hoi, tay: b.layDa + .16, het: b.layDa + DAI / V + .3, ngam: { h: 'duong', dai: DAI, rong: 14 },
        vao(s) { khi(s, k); s.d = 40; s.f = tiep(s, k); s.moc(b.layDa, () => C.bui(...C.at(s, 20), s.a + PI, 120, 8, .3)); },
        buoc(s, dt) {
          const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 14) : 4 + (t - b.layDa) * 9, t < b.layDa ? '#d8ff8a' : 0); if (t < b.layDa || s.xong) return; s.d += V * dt; s.p = C.at(s, s.d); const d = trungAi(...s.p, 24);
          if (d) { s.xong = t; gieo(d, 2); C.danh(s, d, st * s.f, { goc: s.a, day: 8, r: 46, khung: .03, rung: 3, cs: DOC, mau: '#d8ff8a' }); C.toe(d.x, C.zz(d) + 3, 50, 12, DOCT, s.a, .9, 480); for (let i = 0; i < 4; i++) dam(d.x, C.zz(d), C.rand(0, TAU), 40, C.rand(8, 13), .5, 40); } else if (s.d > DAI || C.chan(s.p[0], s.p[1] * K)) s.xong = t;
        },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.duong(s.x, s.y, DAI, 14, s.a), s.t / b.layDa, .7); },
        sang(s) { const u = kep(s.t / b.layDa, 0, 1); if (s.t < b.layDa) { const [x, z] = C.at(s, 34); C.quang(x, z * K - 50, 34 * u + 6, '#a6e04a', .8); return; } if (s.xong || !s.p) return; const [x, z] = s.p, y = z * K - 50; C.tuyen(x - s.c * 110, y - s.s * 110 * K, x, y, 5, '#6aa84a', .5); C.tuyen(x - s.c * 60, y - s.s * 60 * K, x, y, 5, '#d8ff8a', .8); C.tuyen(x - s.c * 34, y - s.s * 34 * K, x, y, 3, '#ffffff', 1); C.quang(x, y, 34, '#a6e04a', .8); },
        den: s => s.p && !s.xong ? [[s.p[0], s.p[1] * K - 40, 110, '#a6e04a', .7]] : [],
        hinhNut(q) { for (const [m, w] of [['#1c2a18', 9], ['#a6e04a', 5], ['#ffffff', 2]]) { q.strokeStyle = m; q.lineWidth = w; q.beginPath(); q.moveTo(9, 39); q.lineTo(39, 9); q.stroke(); } tron(q, 12, 36, 5, '#1a1024', '#7a4ab0', '#cfa8ea'); },
      };
    },

    coTrung(k, b) { // cổ trùng đuổi theo một kẻ rồi bám vào cắn
      const { O, K } = C, V = 330, BAY = 2.2, st = k.nhan * D.quyDoi.st / k.so;
      return { hoi: k.hoi, tay: b.layDa + .2, het: b.layDa + BAY + k.so + .4, ngam: { h: 'duong', dai: b.tam * O, rong: 26 },
        vao(s) { khi(s, k); s.f = tiep(s, k); s.p = [...C.at(s, 30), 52]; s.a1 = s.a; const lech = d => { const [u, v] = C.doc(s, d); return Math.abs(Math.atan2(v, u)); }; s.muc = C.dich().filter(d => C.xa(d, s.x, s.z) < b.tam * O && lech(d) < 1).sort((p, q) => lech(p) - lech(q))[0]; },
        buoc(s, dt) {
          const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 8) : 4 + (t - b.layDa) * 8, t < b.layDa ? '#cfa8ea' : 0); if (t < b.layDa) { C.hut(s, 50, '#cfa8ea', dt); return; } if (s.xong) return; const m = s.muc, thoi = () => { s.xong = 1; s.het = t + .1; for (let i = 0; i < 4; i++) dam(s.p[0], s.p[1], C.rand(0, TAU), 40, 9, .4, 30); };
          if (m && !con(m)) return thoi();
          if (s.bam) { s.p = [m.x + Math.sin(t * 5) * 14, C.zz(m) + 4, 62 + Math.cos(t * 7) * 8]; if (t >= s.ke) { s.ke += 1; gieo(m); C.danh(s, m, st * s.f, { goc: s.a1, day: 0, r: 30, khung: 0, rung: 1, cs: DOC, mau: '#d8ff8a' }); C.toe(m.x, C.zz(m) + 3, 56, 6, DOCT, 0, 3.14, 260); if (++s.can >= k.so) thoi(); } return; }
          if (m) s.a1 = Math.atan2(C.zz(m) - s.p[1], m.x - s.p[0]); const x = s.p[0] + Math.cos(s.a1) * V * dt, z = s.p[1] + Math.sin(s.a1) * V * dt; s.p = [x, z, 54 + Math.sin(t * 9) * 8]; if (Math.random() < dt * 24) C.them({ loai: 'dom', x, z, h: s.p[2], vh: 10, mau: '#a6e04a', c: 2, doi: .5 });
          const d = m ? C.xa(m, x, z) < 20 && m : trungAi(x, z, 24); if (d) { s.muc = d; s.bam = 1; s.can = 0; s.ke = t + .15; } else if (t > b.layDa + BAY) thoi();
        },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.duong(s.x, s.y, b.tam * O, 26, s.a), s.t / b.layDa, .7); },
        dung(s, ds) { if (!s.xong) { const [x, z, h] = s.p; ds.push({ y: z * K + 6, ve: () => veCo(C.g, x, z * K - h, s.t, (s.bam ? 1.1 : 1.4) * kep(s.t / b.layDa, .2, 1)) }); } },
        den: s => s.xong ? [] : [[s.p[0], s.p[1] * K - s.p[2], 90, '#cfa8ea', .6]],
        hinhNut(q) { veCo(q, 24, 27, .05, 1.9); },
      };
    },

    thoiDoc(k, b) { // nổ hết dấu độc trên một kẻ
      const { O, K } = C, st = k.nhan * D.quyDoi.st;
      return { hoi: k.hoi, tay: b.layDa + .2, het: b.layDa + .7, ngam: { h: 'tron', r: b.r * O, xa: b.tam * O }, thieu: thieu(k),
        vao(s) {
          khi(s, k); const f = tiep(s, k); s.muc = C.LOC.tron(s.dx, s.dz, b.r * O).sort((p, q) => soDau(q) - soDau(p) || C.xa(p, s.dx, s.dz) - C.xa(q, s.dx, s.dz))[0]; s.co = s.muc ? soDau(s.muc) : 0;
          s.moc(b.layDa, () => { const d = s.muc; if (!d || !con(d)) return; const c = soDau(d); d.docAn = null; s.co = c; s.no = [d.x, C.zz(d)]; C.danh(s, d, (st + b.moiDau * c) * f, { goc: s.a, day: 6 + c * 6, r: 50 + c * 12, khung: .03 + c * .012, rung: 2 + c * 1.6, lon: c > 2, cs: DOC, mau: '#d8ff8a' }); C.toe(...s.no, 50, 8 + c * 6, DOCT, 0, 3.14, 300 + c * 60); for (let i = 0; i < 3 + c * 3; i++) dam(...s.no, C.rand(0, TAU), C.rand(40, 90 + c * 25), C.rand(10, 15 + c), C.rand(.5, .9), C.rand(20, 90)); });
        },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 6) : 5 + (t - b.layDa) * 8, t < b.layDa ? '#d8ff8a' : 0); if (t < b.layDa) C.hut(s, 56, '#a6e04a', dt, 70); },
        dat(s) { const m = s.muc, x = m && !s.no ? m.x : s.dx, y = m && !s.no ? m.y : s.dz * K, u = s.t / b.layDa; if (u < 1) { C.elip(x, y, 14 + (1 - u) * 60, 3, '#a6e04a', .9); C.elip(x, y, 14, 2, '#efffc8', u); } else if (s.no) { const v = kep((s.t - b.layDa) / .4, 0, 1); C.elip(s.no[0], s.no[1] * K, 20 + (30 + s.co * 12) * C.ez(v), 4, '#d8ff8a', 1 - v); } },
        sang(s) { const m = s.muc, u = s.t / b.layDa; if (m && u < 1) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + u * 2, r = 64 * (1 - u) + 10; C.tuyen(m.x + Math.cos(a) * r, m.y - 50 + Math.sin(a) * r * .7, m.x + Math.cos(a) * r * .6, m.y - 50 + Math.sin(a) * r * .42, 3, i % 2 ? '#b07ae0' : '#d8ff8a', .4 + u * .6); } else if (s.no) { const v = (s.t - b.layDa) / .22; if (v < 1) C.quang(s.no[0], s.no[1] * K - 48, 60 + s.co * 22, '#a6e04a', 1 - v); } },
        den: s => s.no ? [[s.no[0], s.no[1] * K - 40, 120 + s.co * 30, '#a6e04a', kep(1 - (s.t - b.layDa) * 2, 0, 1)]] : [],
        hinhNut(q) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; q.strokeStyle = i % 2 ? '#b07ae0' : '#a6e04a'; q.lineWidth = 4; q.beginPath(); q.moveTo(24 + Math.cos(a) * 11, 24 + Math.sin(a) * 11); q.lineTo(24 + Math.cos(a) * 21, 24 + Math.sin(a) * 21); q.stroke(); } tron(q, 24, 24, 8, '#1c2a18', '#5a9a3a', '#efffc8'); },
      };
    },

    hoaXa(k, b) { // rắn lửa trườn thẳng, xuyên người
      const { O, K } = C, V = 560, DAI = b.tam * O, RONG = 26, st = k.nhan * D.quyDoi.st, dot = (s, d) => C.at(s, d, Math.sin(d / 30) * 17 * kep((d - 40) / 60, 0, 1));
      return { hoi: k.hoi, tay: b.layDa + .25, het: b.layDa + DAI / V + .55, ngam: { h: 'duong', dai: DAI, rong: RONG },
        vao(s) { khi(s, k); s.f = tiep(s, k); s.da = new Set(); s.d = 44; s.moc(b.layDa, () => { C.lac(3); C.buiVong(s.n.x, s.n.y / K, 20, 10, 80, 160, 7, 12, .4); }); },
        buoc(s, dt) {
          const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 8) : 4 + (t - b.layDa) * 8, t < b.layDa ? '#ffb060' : 0); if (t < b.layDa) return C.hut(s, 54, '#ff9a40', dt); if (s.dut) return; s.d += V * dt; const p = dot(s, s.d); if (Math.random() < dt * 60) C.them({ loai: 'canh', x: p[0], z: p[1], h: C.rand(6, 30), vh: C.rand(20, 80), g: 60, c: 2, luon: 20, doi: C.rand(.3, .6) });
          for (const d of C.LOC.duong(s, Math.min(s.d, DAI) - 14, RONG - 8)) if (!s.da.has(d)) { s.da.add(d); C.danh(s, d, st * s.f, { goc: s.a, day: 16, r: 54, khung: .03, rung: 4, cs: ['#e0431c', '#ffd45a'], mau: '#ffb060' }); d.trung?.({ chay: 1.5 }); C.toe(d.x, C.zz(d) + 3, 40, 12, ['#fff6cc', '#ffd45a', '#ff7a22'], s.a, 1, 460); }
          if (s.d >= DAI || C.chan(p[0], p[1] * K)) { s.dut = t; s.het = t + .4; C.toe(...p, 24, 14, ['#fff6cc', '#ffd45a', '#ff7a22'], 0, 3.14, 360); C.lac(3); }
        },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.duong(s.x, s.y, DAI, RONG, s.a), s.t / b.layDa, .8); },
        dung(s, ds) { // từng đốt xếp theo hàng chân để đi vòng qua người đúng trước sau
          if (s.t < b.layDa) return; const tan = s.dut ? 1 - kep((s.t - s.dut) / .35, 0, 1) : 1; for (let i = 15; i >= 0; i--) { const d = s.d - i * 13; if (d < 44) continue; const [x, z] = dot(s, d), r = (i ? 12 - i * .6 : 15) * tan, y = z * K - 14 - Math.max(0, 5 - i) * 4; if (r < 1) continue; ds.push({ y: z * K, ve: () => { C.cau(x, y, r + 2, '#6a1810'); C.cau(x, y, r, i % 3 ? '#e0431c' : '#ff7a22'); C.cau(x, y - r * .3, r * .5, '#ffd45a'); if (!i) { const X = x + s.c * 9, Y = y + s.s * 9 * K; C.g.fillStyle = '#fff6cc'; for (const w of [-6, 6]) C.g.fillRect(Math.round(X - s.s * w - 2), Math.round(Y - 4 + s.c * w * K - 2), 4, 4); } } }); }
        },
        sang(s) { if (s.t < b.layDa) return; const tan = s.dut ? 1 - kep((s.t - s.dut) / .35, 0, 1) : 1; for (let i = 0; i < 16; i += 3) { const d = s.d - i * 13; if (d < 44) continue; const [x, z] = dot(s, d); C.lua(x, z * K - 14, (.95 - i * .04) * tan, i); } const [x, z] = dot(s, s.d); C.quang(x, z * K - 30, 60, '#ff7a22', .7 * tan); },
        den: s => s.t < b.layDa ? [] : [[...(([x, z]) => [x, z * K - 20])(dot(s, s.d)), 200, '#ff9a50', kep((s.het - s.t) * 3, 0, .9)]],
        hinhNut(q) { for (let i = 13; i >= 0; i--) { const x = 37 - i * 2.2, y = 15 + i * 1.7 + Math.sin(i * .9) * 5, r = i ? 6 - i * .28 : 8; tron(q, x, y, r, '#6a1810', i % 2 ? '#e0431c' : '#ff7a22', '#ffd45a'); } q.fillStyle = '#fff6cc'; q.fillRect(38, 11, 3, 3); q.fillRect(33, 11, 3, 3); },
      };
    },

    chuongKhi(k, b) { // ném hồ lô, vỡ ra vùng khí độc
      const { K } = C, R = b.r * C.O, st = k.nhan * D.quyDoi.st / k.so, het = b.layDa + b.lau, hoLo = (q, x, y, n = 1) => { tron(q, x, y + 5 * n, 10 * n, '#1c140e', '#b0783c', '#ffe0a0'); tron(q, x, y - 8 * n, 6 * n, '#1c140e', '#c9904a', '#ffe0a0'); q.fillStyle = '#c9443a'; q.fillRect(x - 6 * n, y - 4 * n, 12 * n, 3 * n); q.fillStyle = '#5a3a20'; q.fillRect(x - 2 * n, y - 18 * n, 4 * n, 5 * n); };
      return { hoi: k.hoi, tay: b.layDa, het, ngam: { h: 'tron', r: R, xa: b.tam * C.O }, thieu: thieu(k),
        vao(s) {
          khi(s, k); const f = tiep(s, k); s.moc(b.layDa, () => { C.lac(4); C.toe(s.dx, s.dz, 12, 14, ['#ffe0a0', '#b0783c', '#a6e04a'], 0, 3.14, 380); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; dam(s.dx, s.dz, a, C.rand(120, 260), C.rand(13, 20), C.rand(.7, 1.1), C.rand(10, 40)); } });
          for (let i = 0; i < k.so; i++) s.moc(b.layDa + .1 + i * (b.lau - .9) / (k.so - 1), () => no(s, R, st * f, { khung: 0, rung: 1, day: 0, r: 30, cs: DOC, mau: '#d8ff8a' }, d => { gieo(d); C.toe(d.x, C.zz(d), 40, 4, DOCT, 0, 3.14, 240); }));
        },
        buoc(s, dt) { const t = s.t; s.nv('danh3', t < .25 ? 1 + t * 8 : 4 + (t - .25) * 9); if (t < b.layDa || t > het - .5) return; for (const d of C.LOC.tron(s.dx, s.dz, R)) d.cham = Math.max(d.cham || 0, .15); if (Math.random() < dt * 34) { const a = C.rand(0, TAU), r = Math.sqrt(Math.random()) * R * .92; dam(s.dx + Math.cos(a) * r, s.dz + Math.sin(a) * r, C.rand(0, TAU), 26, C.rand(13, 21), C.rand(.9, 1.4), C.rand(10, 30)); } },
        dat(s) { const x = s.dx, y = s.dz * K; if (s.t < b.layDa) return C.vung(C.D.tron(x, y, R), s.t / b.layDa, .85); const u = C.ez((s.t - b.layDa) / .35), a = kep((het - s.t) * 2, 0, 1); C.g.globalAlpha = .34 * a; C.g.fillStyle = '#2f4a24'; C.D.tron(x, y, R * u)(1); C.g.fill(); C.g.globalAlpha = 1; C.elip(x, y, R * u, 3, '#a6e04a', .85 * a); C.elip(x, y, R * u * (.35 + s.t * .25 % .6), 2, '#b07ae0', .5 * a, 0, .6); },
        dung(s, ds) { const u = (s.t - .2) / (b.layDa - .2); if (u > 0 && u < 1) { const x = lan(s.x, s.dx, u), z = lan(s.z, s.dz, u), h = 50 * (1 - u) + Math.sin(u * PI) * 110; ds.push({ y: z * K + 2, ve: () => { const q = C.g; q.save(); q.translate(Math.round(x), Math.round(z * K - h)); q.rotate(u * 9); hoLo(q, 0, 0); q.restore(); } }); } },
        den: s => s.t < b.layDa ? [] : [[s.dx, s.dz * K - 20, 240, '#a6e04a', .55 * kep((het - s.t) * 2, 0, 1)]],
        hinhNut(q) { for (const [x, y, r] of [[11, 35, 8], [37, 34, 9], [25, 39, 8]]) tron(q, x, y, r, '#1c2a18', '#5a9a3a', '#d8ff8a'); hoLo(q, 24, 23, 1.15); },
      };
    },

    danVu(k, b) { // năm viên đan rơi rải rác
      const { O, K } = C, st = k.nhan * D.quyDoi.st / (k.so + 1), ROI = .3, CACH = .16, MAU = [['#8a1c14', '#ff6a4a'], ['#8a5010', '#ffd45a'], ['#0f5a34', '#6af0a0'], ['#4a2a78', '#b07ae0'], ['#5a9a3a', '#d8ff8a']];
      return { hoi: k.hoi, tay: b.layDa + .3, het: b.layDa + k.so * CACH + .9, ngam: { h: 'tron', r: b.r * O, xa: b.tam * O }, thieu: thieu(k),
        vao(s) {
          khi(s, k); const f = tiep(s, k), a0 = C.rand(0, TAU); s.vien = Array.from({ length: k.so }, (_, i) => { const to = i === k.so - 1, a = a0 + i * TAU / (k.so - 1), r = to ? 0 : 1.25 * O; return { x: s.dx + Math.cos(a) * r, z: s.dz + Math.sin(a) * r, to, r: (to ? 1.35 : .95) * O, t: b.layDa + i * CACH + (to ? .12 : 0), m: MAU[i % 5] }; });
          for (const v of s.vien) s.moc(v.t, () => { v.no = 1; C.lac(v.to ? 8 : 4); C.nut(v.x, v.z, v.to ? 52 : 32, v.m[1]); C.buiVong(v.x, v.z, 14, v.to ? 18 : 10, 90, v.to ? 260 : 180, 8, 14, .5); C.toe(v.x, v.z, 16, v.to ? 22 : 12, ['#ffffff', v.m[1], '#a6e04a'], 0, 3.14, v.to ? 520 : 380); for (let i = 0; i < 4; i++) dam(v.x, v.z, C.rand(0, TAU), 70, C.rand(10, 15), .6, 50); for (const d of C.LOC.tron(v.x, v.z, v.r)) { gieo(d); C.danh(s, d, st * f * (v.to ? 2 : 1), { goc: Math.atan2(C.zz(d) - v.z, d.x - v.x), day: v.to ? 30 : 5, r: v.to ? 70 : 46, khung: v.to ? .06 : 0, rung: 3, cs: DOC, mau: '#d8ff8a' }); } });
        },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 5) : 5 + (t - b.layDa) * 7, t < b.layDa ? '#ffd45a' : 0); if (t < b.layDa - .1) C.hut(s, 70, '#ffd45a', dt, 80); },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.tron(s.dx, s.dz * K, b.r * O), s.t / b.layDa, .55); for (const v of s.vien) { if (v.no) { const u = (s.t - v.t) / .35; if (u < 1) C.elip(v.x, v.z * K, v.r * C.ez(u), 4, v.m[1], 1 - u); } else C.elip(v.x, v.z * K, v.r, 2, v.m[1], .35 + .6 * kep(s.t / v.t, 0, 1)); } },
        dung(s, ds) { for (const v of s.vien) { const u = (s.t - v.t + ROI) / ROI; if (u <= 0 || v.no) continue; const h = 380 * (1 - u), r = v.to ? 17 : 11; ds.push({ y: v.z * K, ve: () => { const y = v.z * K - h - r; C.cau(v.x, y, r + 2, '#1a0c12'); C.cau(v.x, y, r, v.m[0]); C.cau(v.x - r * .15, y - r * .15, r * .72, v.m[1]); C.cau(v.x - r * .35, y - r * .35, r * .25, '#ffffff'); } }); } },
        sang(s) { for (const v of s.vien) { const u = (s.t - v.t + ROI) / ROI; if (u > 0 && !v.no) { const y = v.z * K - 380 * (1 - u) - 14; C.tuyen(v.x, y - 100, v.x, y - 8, v.to ? 16 : 9, v.m[1], .45); C.tuyen(v.x, y - 60, v.x, y - 8, v.to ? 7 : 4, '#ffffff', .6); C.quang(v.x, y, v.to ? 56 : 36, v.m[1], .7); } else if (v.no && s.t - v.t < .2) C.quang(v.x, v.z * K - 14, v.r * 1.4, v.m[1], 1 - (s.t - v.t) / .2); } },
        den: s => [[s.dx, s.dz * K - 20, 260, '#ffd45a', s.t < b.layDa ? .4 : kep((s.het - s.t) * 1.4, 0, .85)]],
        hinhNut(q) { for (const [x, y, r, i] of [[12, 15, 6, 0], [35, 12, 6, 2], [13, 35, 6, 3], [38, 33, 6, 1], [25, 25, 9, 4]]) { q.globalAlpha = .5; q.fillStyle = MAU[i][1]; q.fillRect(x - 2, y - r - 8, 4, 8); q.globalAlpha = 1; tron(q, x, y, r, '#1a0c12', MAU[i][1], '#ffffff'); } },
      };
    },

    hoaChi(k, b) { // búng một viên đan lửa
      const { O, K } = C, V = 780, st = k.nhan * D.quyDoi.st, DAI = b.tam * O;
      return { hoi: k.hoi, tay: b.layDa + .18, het: b.layDa + DAI / V + .35, ngam: { h: 'duong', dai: DAI, rong: 16 },
        vao(s) { khi(s, k); s.d = 40; s.f = tiep(s, k); },
        buoc(s, dt) {
          const t = s.t; s.nv('danh1', t < b.layDa ? 1 + t * 8 : 3 + (t - b.layDa) * 10); if (t < b.layDa || s.xong) return; s.d += V * dt; s.p = C.at(s, s.d); if (Math.random() < dt * 60) C.them({ loai: 'canh', x: s.p[0], z: s.p[1], h: 50, vh: C.rand(-10, 40), g: 60, c: 2, luon: 10, doi: .35 }); const d = trungAi(...s.p, 24);
          if (d) { s.xong = t; const doc = soDau(d) > 0; C.danh(s, d, st * s.f * (doc ? b.themDoc : 1), { goc: s.a, day: 14, r: doc ? 72 : 54, khung: .05, rung: 4, cs: ['#e0431c', '#ffd45a'], mau: '#ffb060' }); d.trung?.({ chay: 1 }); C.toe(d.x, C.zz(d) + 3, 50, doc ? 22 : 14, ['#fff6cc', '#ffd45a', doc ? '#a6e04a' : '#ff7a22'], s.a, 1.2, 520); } else if (s.d > DAI || C.chan(s.p[0], s.p[1] * K)) s.xong = t;
        },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.duong(s.x, s.y, DAI, 16, s.a), s.t / b.layDa, .7); },
        sang(s) { let x, y, r = 8; if (s.t < b.layDa) { const p = C.at(s, 32); x = p[0]; y = p[1] * K - 50; r = 3 + 6 * s.t / b.layDa; } else { if (s.xong || !s.p) return; x = s.p[0]; y = s.p[1] * K - 50; C.tuyen(x - s.c * 70, y - s.s * 70 * K, x, y, 12, '#ff7a22', .55); C.tuyen(x - s.c * 36, y - s.s * 36 * K, x, y, 7, '#ffd45a', .9); } C.quang(x, y, r * 6, '#ff7a22', .8); C.cau(x, y, r + 2, '#8a1c14'); C.cau(x, y, r, '#ff7a22'); C.cau(x, y, r * .55, '#fff6cc'); },
        den: s => s.p && !s.xong ? [[s.p[0], s.p[1] * K - 40, 140, '#ff9a50', .8]] : [],
        hinhNut(q) { for (const [m, w] of [['#8a1c14', 12], ['#ff7a22', 8], ['#ffd45a', 3]]) { q.strokeStyle = m; q.lineWidth = w; q.beginPath(); q.moveTo(8, 40); q.lineTo(30, 18); q.stroke(); } tron(q, 32, 16, 10, '#8a1c14', '#ff7a22', '#ffffff'); },
      };
    },

    doanTrang(k, b) { // gói thuốc bột: kẻ trúng đánh yếu đi
      const { O, K } = C, st = k.nhan * D.quyDoi.st, goi = (q, x, y, n) => { q.fillStyle = '#1a1024'; q.fillRect(x - 9 * n, y - 8 * n, 18 * n, 17 * n); q.fillStyle = '#e8dcc0'; q.fillRect(x - 7 * n, y - 6 * n, 14 * n, 13 * n); q.fillStyle = '#8a56b8'; q.fillRect(x - 7 * n, y - 1 * n, 14 * n, 3 * n); q.fillRect(x - 1.5 * n, y - 6 * n, 3 * n, 13 * n); };
      return { hoi: k.hoi, tay: b.layDa, het: b.layDa + .9, ngam: { h: 'tron', r: b.r * O, xa: b.tam * O },
        vao(s) { khi(s, k); const f = tiep(s, k); s.moc(b.layDa, () => { for (let i = 0; i < 12; i++) C.them({ loai: 'bui', x: s.dx, z: s.dz, h: C.rand(10, 50), vx: C.rand(-110, 110), vz: C.rand(-110, 110), vh: 20, can: 3, r: C.rand(11, 18), doi: C.rand(.6, 1), mau: KTIM }); const d = trungAi(s.dx, s.dz, b.r * O); if (!d) return; gieo(d); d.yeu = C.gio + b.yeu; C.danh(s, d, st * f, { goc: s.a, day: 4, r: 46, khung: .03, rung: 2, cs: ['#5a3090', '#cfa8ea'], mau: '#cfa8ea' }); C.bao(d, 'Yếu đi', '#cfa8ea', 26); C.toe(d.x, C.zz(d), 50, 10, ['#ffffff', '#cfa8ea', '#8a56b8'], 0, 3.14, 320); }); },
        buoc(s) { s.nv('danh3', s.t < .22 ? 1 + s.t * 9 : 4 + (s.t - .22) * 9); },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.tron(s.dx, s.dz * K, b.r * O), s.t / b.layDa, .8); },
        dung(s, ds) { const u = (s.t - .18) / (b.layDa - .18); if (u > 0 && u < 1) { const x = lan(s.x, s.dx, u), z = lan(s.z, s.dz, u), h = 50 * (1 - u) + 30 * u + Math.sin(u * PI) * 80; ds.push({ y: z * K + 2, ve: () => { const q = C.g; q.save(); q.translate(Math.round(x), Math.round(z * K - h)); q.rotate(u * 7); goi(q, 0, 0, 1); q.restore(); } }); } },
        hinhNut(q) { for (const [x, y, r] of [[13, 36, 7], [35, 37, 8], [24, 40, 7]]) tron(q, x, y, r, '#4a3266', '#8a56b8', '#cfa8ea'); goi(q, 24, 21, 1.3); },
      };
    },

    dangToa(k, b) { // dây leo khoá chân một kẻ
      const { O, K } = C, st = k.nhan * D.quyDoi.st;
      return { hoi: k.hoi, tay: b.layDa + .15, het: b.layDa + b.khoa + .5, ngam: { h: 'tron', r: b.r * O, xa: b.tam * O }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); s.moc(b.layDa, () => { const d = s.muc = trungAi(s.dx, s.dz, b.r * O); C.lac(4); C.buiVong(s.dx, s.dz, 14, 12, 80, 170, 8, 13, .5); for (let i = 0; i < 8; i++) C.da(s.dx, s.dz, C.rand(0, TAU), C.rand(50, 140), C.rand(140, 300), 2 + i % 3, ['#3a2a1c', '#7a5a34']); if (!d) return; s.dx = d.x; s.dz = C.zz(d); gieo(d); C.danh(s, d, st * f, { goc: s.a, day: 0, r: 50, khung: .05, rung: 4, cs: DOC, mau: '#a6e04a' }); d.trung?.({ khoa: b.khoa }); }); },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 5) : 5 + (t - b.layDa) * 8, t < b.layDa ? '#a6e04a' : 0); if (t < b.layDa) C.hut(s, 40, '#a6e04a', dt, 60); if (s.muc && con(s.muc)) { s.dx = s.muc.x; s.dz = C.zz(s.muc); } },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.tron(s.dx, s.dz * K, b.r * O), s.t / b.layDa, .8); },
        dung(s, ds) { const m = C.ez((s.t - b.layDa) / .12) * kep((s.het - s.t) * 4, 0, 1); if (m > .03) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, x = s.dx + Math.cos(a) * 30, z = s.dz + Math.sin(a) * 30; ds.push({ y: z * K, ve: () => reCay(C.g, x, z * K, (66 + i % 3 * 12) * m, -Math.cos(a) * 1.1, i + s.t, .75) }); } },
        hinhNut(q) { for (const [x, n, p] of [[9, 1.3, 0], [39, -1.3, 2], [17, .8, 4], [31, -.8, 1]]) reCay(q, x, 44, 37, n, p, .55); },
      };
    },

    docTuyen(k, b) { // dòng độc chảy dài, để lại vệt
      const { O, K } = C, V = 440, DAI = b.tam * O, RONG = 28, st = k.nhan * D.quyDoi.st, bo2 = i => Math.sin(i * 1.9) * 7;
      return { hoi: k.hoi, tay: b.layDa + .25, het: b.layDa + b.lau + .6, ngam: { h: 'duong', dai: DAI, rong: RONG }, thieu: thieu(k),
        vao(s) { khi(s, k); s.f = tiep(s, k); s.d = 40; s.da = new Set(); for (let i = 1; i < k.so; i++) s.moc(b.layDa + .55 + i * .6, () => { for (const d of C.LOC.duong(s, Math.max(20, s.d - 14), RONG - 14)) { gieo(d); C.danh(s, d, st * .2 * s.f, { goc: s.a, day: 0, r: 26, khung: 0, rung: 0, cs: DOC, mau: '#d8ff8a' }); } }); },
        buoc(s, dt) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 7) : 4 + (t - b.layDa) * 8, t < b.layDa ? '#a6e04a' : 0); if (t < b.layDa) return C.hut(s, 40, '#a6e04a', dt); if (s.dung0) return; s.d = Math.min(DAI, s.d + V * dt); const p = C.at(s, s.d); if (Math.random() < dt * 50) dam(p[0], p[1], s.a + C.rand(-1.5, 1.5), 50, C.rand(9, 14), .5, 40); for (const d of C.LOC.duong(s, s.d - 14, RONG - 10)) if (!s.da.has(d)) { s.da.add(d); gieo(d); C.danh(s, d, st * .4 * s.f, { goc: s.a, day: 14, r: 48, khung: .03, rung: 3, cs: DOC, mau: '#d8ff8a' }); C.toe(d.x, C.zz(d), 30, 9, DOCT, s.a, 1, 360); } if (s.d >= DAI || C.chan(p[0], p[1] * K)) s.dung0 = 1; },
        dat(s) { if (s.t < b.layDa) return C.vung(C.D.duong(s.x, s.y, DAI, RONG, s.a), s.t / b.layDa, .8); const a = kep((s.het - s.t) * 2, 0, 1), g = C.g; for (const [m, dr, o] of [['#1c2a18', 0, .75], ['#4a7a34', 6, .8], ['#8ac84a', 14, .55]]) { g.fillStyle = m; g.globalAlpha = o * a; g.beginPath(); const mep = []; for (let d = 34, i = 0; d <= s.d; d += 14, i++) { const w = (RONG - dr + bo2(i + (dr ? s.t * 2 : 0)) * .6) * Math.min(1, (d - 20) / 40, (s.d - d + 10) / 24); mep.push([d, Math.max(1, w)]); } for (const [d, w] of mep) { const [x, z] = C.at(s, d, w); g.lineTo(x, z * K); } for (const [d, w] of mep.reverse()) { const [x, z] = C.at(s, d, -w); g.lineTo(x, z * K); } g.fill(); } g.fillStyle = '#efffc8'; for (let i = 0; i < 14; i++) { const d = 44 + (i * 47 + s.t * 60) % Math.max(20, s.d - 40), [x, z] = C.at(s, d, Math.sin(i * 4) * 15); g.globalAlpha = .8 * a; g.fillRect(Math.round(x) - 3, Math.round(z * K), 6, 2); } g.globalAlpha = 1; },
        den: s => s.t < b.layDa ? [] : [[...(([x, z]) => [x, z * K - 10])(C.at(s, s.d * .6)), 210, '#a6e04a', .5 * kep((s.het - s.t) * 2, 0, 1)]],
        hinhNut(q) { for (const [m, w] of [['#1c2a18', 17], ['#4a7a34', 13], ['#a6e04a', 6]]) { q.strokeStyle = m; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); q.moveTo(9, 38); q.quadraticCurveTo(18, 18, 26, 26); q.quadraticCurveTo(33, 33, 39, 11); q.stroke(); } q.lineCap = 'butt'; q.fillStyle = '#efffc8'; q.fillRect(16, 25, 4, 2); q.fillRect(32, 24, 4, 2); },
      };
    },

    phiLo(k, b) { // lò nhỏ lăn thẳng, đụng thì nổ
      const { O, K } = C, V = 400, DAI = b.tam * O, R = b.r * O, st = k.nhan * D.quyDoi.st;
      return { hoi: k.hoi, tay: b.layDa + .2, het: b.layDa + DAI / V + 1, ngam: { h: 'duong', dai: DAI, rong: 26, no: R },
        vao(s) { khi(s, k); s.f = tiep(s, k); s.d = 50; s.p = C.at(s, 50); },
        buoc(s, dt) {
          const t = s.t; s.nv('danh3', t < b.layDa ? 1 + t * 7 : 4 + (t - b.layDa) * 9); if (t < b.layDa || s.no) return; s.d += V * dt; s.p = C.at(s, s.d); if (Math.random() < dt * 30) C.bui(...s.p, s.a + PI, 60, 9, .4); if (!trungAi(...s.p, 30) && s.d < DAI && !C.chan(s.p[0], s.p[1] * K)) return;
          s.no = t; s.het = t + .6; [s.dx, s.dz] = s.p; C.lac(7); C.nut(s.dx, s.dz, 46, '#ff9a40'); C.buiVong(s.dx, s.dz, 20, 18, 120, 260, 9, 15, .5); C.toe(s.dx, s.dz, 24, 26, ['#fff6cc', '#ffd45a', '#ff7a22'], 0, 3.14, 540); for (let i = 0; i < 12; i++) C.da(s.dx, s.dz, C.rand(0, TAU), C.rand(60, 220), C.rand(180, 380), 2 + i % 3, ['#8a4e22', '#e8b060']); no(s, R, st * s.f, { day: 26, khung: .06, rung: 6, cs: ['#e0431c', '#ffd45a'], mau: '#ffb060' }, d => d.trung?.({ chay: 1.2 }));
        },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.duong(s.x, s.y, DAI, 26, s.a), s.t / b.layDa, .8); else if (s.no) { const u = (s.t - s.no) / .4; if (u < 1) C.elip(s.dx, s.dz * K, R * C.ez(u), 4, '#ffd45a', 1 - u); } },
        dung(s, ds) { if (!s.no) ds.push({ y: s.p[1] * K, ve: () => { const q = C.g, u = kep(s.t / b.layDa, .2, 1); q.save(); q.translate(Math.round(s.p[0]), Math.round(s.p[1] * K - 24)); q.rotate(s.t < b.layDa ? 0 : (s.d - 50) / 26 * (s.c < 0 ? -1 : 1)); q.drawImage(C.lo, -24 * u, -27 * u, 48 * u, 54 * u); q.restore(); } }); },
        sang(s) { if (s.no) { const u = (s.t - s.no) / .25; if (u < 1) C.quang(s.dx, s.dz * K - 24, 130, '#ff9a40', 1 - u); } else C.quang(s.p[0], s.p[1] * K - 24, 40, '#ff7a22', .5); },
        den: s => [[s.p[0], s.p[1] * K - 20, s.no ? 260 : 130, '#ff9a50', kep((s.het - s.t) * 2, 0, .9)]],
        hinhNut(q) { for (const [y, l] of [[16, 4], [27, 2], [38, 6]]) { q.fillStyle = '#ff9a40'; q.fillRect(l, y, 12, 3); } q.save(); q.translate(30, 25); q.rotate(.5); q.drawImage(C.lo, -15, -17, 30, 34); q.restore(); },
      };
    },

    bachHoa(k, b) { // phấn hoa làm chậm
      const { O, K } = C, R = b.tam * O, st = k.nhan * D.quyDoi.st, HOA = ['#ffb0cc', '#ffe0ea', '#e06a9a', '#d8ff8a'], canh = (q, x, y, r, m, a) => { q.fillStyle = m; q.beginPath(); q.ellipse(x, y, r, r * .55, a, 0, 7); q.fill(); };
      return { hoi: k.hoi, tay: b.layDa + .3, het: b.layDa + .9, ngam: { h: 'quat', r: R, nua: b.goc },
        vao(s) { khi(s, k); const f = tiep(s, k); s.moc(b.layDa, () => { s.hoa = Array.from({ length: 34 }, (_, i) => ({ a: s.a + C.rand(-b.goc, b.goc), r: R * C.rand(.35, 1), m: HOA[i % 4], q: C.rand(0, 6), h: C.rand(14, 74) })); for (let i = 0; i < 9; i++) C.them({ loai: 'bui', x: s.n.x + s.c * 30, z: s.n.y / K + s.s * 30, h: 30, ...(a => ({ vx: Math.cos(a) * C.rand(150, 420), vz: Math.sin(a) * C.rand(150, 420) }))(s.a + C.rand(-b.goc, b.goc)), vh: 10, can: 2.6, r: C.rand(12, 20), doi: .8, mau: ['#ffe0ea', '#f0a8c4', '#b86a90'] }); for (const d of C.LOC.quat(s, R, b.goc)) { gieo(d); d.cham = Math.max(d.cham || 0, b.cham); C.danh(s, d, st * f, { goc: s.a, day: 6, r: 44, khung: .02, rung: 2, cs: ['#b86a90', '#ffe0ea'], mau: '#ffb0cc' }); C.toe(d.x, C.zz(d), 50, 8, HOA, 0, 3.14, 260); } }); },
        buoc(s, dt) { const t = s.t; s.nv('danh2', t < b.layDa ? 1 + t * 5 : 3 + (t - b.layDa) * 9); if (t < b.layDa) C.hut(s, 50, '#ffb0cc', dt); },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.quat(s.x, s.y, R, s.a, b.goc), s.t / b.layDa, .85); },
        sang(s) { if (!s.hoa) return; const u = kep((s.t - b.layDa) / .85, 0, 1), e = C.ez(u * 1.3); for (const h of s.hoa) { const r = 30 + (h.r - 30) * e, x = s.x + Math.cos(h.a) * r + Math.sin(u * 5 + h.q) * 6, y = s.y + Math.sin(h.a) * r * K - h.h * (1 - u * .7); C.g.globalAlpha = kep((1 - u) * 3, 0, 1); canh(C.g, x, y, 5, h.m, h.q + u * 5); } C.g.globalAlpha = 1; },
        den: s => s.hoa ? [[...(([x, z]) => [x, z * K - 30])(C.at(s, R * .55)), 200, '#ffb0cc', kep((s.het - s.t) * 1.5, 0, .7)]] : [],
        hinhNut(q) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; canh(q, 24 + Math.cos(a) * 11, 24 + Math.sin(a) * 11, 12, '#7a2a54', a); canh(q, 24 + Math.cos(a) * 11, 24 + Math.sin(a) * 11, 10, i % 2 ? '#ffb0cc' : '#ff90b8', a); } tron(q, 24, 24, 6, '#8a5010', '#ffd45a', '#ffffff'); },
      };
    },

    phunVu(k, b) { // hồ lô phun sương bốn đợt, đẩy lùi
      const { O, K } = C, R = b.tam * O, st = k.nhan * D.quyDoi.st / k.so, CACH = .17;
      return { hoi: k.hoi, tay: b.layDa + k.so * CACH + .05, het: b.layDa + k.so * CACH + .5, ngam: { h: 'quat', r: R, nua: b.goc }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); for (let i = 0; i < k.so; i++) s.moc(b.layDa + i * CACH, () => { C.lac(2); const [x, z] = C.at(s, 40); for (let j = 0; j < 9; j++) { const a = s.a + C.rand(-b.goc, b.goc), v = C.rand(260, 620); C.them({ loai: 'bui', x, z, h: 44, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: C.rand(-20, 20), can: 3, r: C.rand(13, 21), doi: C.rand(.45, .75), mau: ['#e8fff0', '#a8d8c0', '#5a9a8a'] }); } for (const d of C.LOC.quat(s, R, b.goc)) C.danh(s, d, st * f, { goc: Math.atan2(C.zz(d) - s.z, d.x - s.x), day: 24, r: 36, khung: 0, rung: 2, cs: ['#3a8a7a', '#e8fff0'], mau: '#a8ffdc' }); }); },
        buoc(s) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 8) : 4 + (t * 12 | 0) % 2); },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.quat(s.x, s.y, R, s.a, b.goc), s.t / b.layDa, .85); },
        dung(s, ds) { if (s.t < s.tayT) { const [x, z] = C.at(s, 30); ds.push({ y: z * K + (s.s < 0 ? -8 : 4), ve: () => { const q = C.g, r = s.t > b.layDa ? Math.sin(s.t * 70) * 1.5 : 0; q.save(); q.translate(Math.round(x), Math.round(z * K - 46)); q.rotate(Math.atan2(s.s * K, s.c) + PI / 2); tron(q, r, 9, 11, '#1c140e', '#b0783c', '#ffe0a0'); tron(q, r, -5, 7, '#1c140e', '#c9904a', '#ffe0a0'); q.fillStyle = '#c9443a'; q.fillRect(-7 + r, -1, 14, 3); q.restore(); } }); } },
        hinhNut(q) { q.save(); q.translate(16, 32); q.rotate(.8); tron(q, 0, 7, 10, '#1c140e', '#b0783c', '#ffe0a0'); tron(q, 0, -6, 6, '#1c140e', '#c9904a', '#ffe0a0'); q.restore(); for (const [x, y, r] of [[29, 19, 5], [37, 24, 6], [35, 11, 7]]) tron(q, x, y, r, '#3a8a7a', '#a8d8c0', '#ffffff'); },
      };
    },

    diaLien(k, b) { // ba đoá sen lửa mọc lần lượt theo hướng đánh
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st / k.so, CACH = .24;
      return { hoi: k.hoi, tay: b.layDa + .3, het: b.layDa + k.so * CACH + .8, ngam: { h: 'tron', r: R * 2, xa: b.tam * O }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); s.bong = Array.from({ length: k.so }, (_, i) => { const u = (i - 1) * b.cach * O; return { x: s.dx + s.c * u, z: s.dz + s.s * u, t: b.layDa + i * CACH }; }); for (const v of s.bong) s.moc(v.t, () => { v.no = 1; C.lac(4); C.nut(v.x, v.z, 34, '#ff9a40'); C.toe(v.x, v.z, 12, 16, ['#fff6cc', '#ffd45a', '#ff7a22'], 0, 3.14, 380); for (let i = 0; i < 6; i++) C.khoi(v.x + C.rand(-16, 16), v.z, 20, 80, C.rand(9, 14), .7); for (const d of C.LOC.tron(v.x, v.z, R)) { C.danh(s, d, st * f, { goc: s.a, day: 8, r: 52, khung: .02, rung: 3, cs: ['#e0431c', '#ffd45a'], mau: '#ffb060' }); d.trung?.({ chay: 1.2 }); } }); },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 5) : 5 + (t - b.layDa) * 7, t < b.layDa ? '#ffb060' : 0); if (t < b.layDa) C.hut(s, 40, '#ff9a40', dt); },
        dat(s) { for (const v of s.bong) { if (!v.no) { C.vung(C.D.tron(v.x, v.z * K, R), kep(s.t / v.t, 0, 1), .75); } else { const u = (s.t - v.t) / .35; if (u < 1) C.elip(v.x, v.z * K, R * C.ez(u), 4, '#ffd45a', 1 - u); } } },
        dung(s, ds) { for (const v of s.bong) if (v.no) { const m = C.ez((s.t - v.t) / .14) * kep((v.t + .9 - s.t) * 3, 0, 1); if (m > .03) ds.push({ y: v.z * K, ve: () => { const w = Math.round(84 * m), h = Math.round(70 * m), y = v.z * K; for (let i = 0; i < 5; i++) C.lua(v.x + (i - 2) * 13, y - 4, 1.5 * m, i); C.g.drawImage(C.sen(1), Math.round(v.x - w / 2), Math.round(y + 12 - h), w, h); } }); } },
        sang(s) { for (const v of s.bong) if (v.no) C.quang(v.x, v.z * K - 24, 70, '#ff7a22', .6 * kep((v.t + .8 - s.t) * 2, 0, 1)); },
        den: s => [[s.dx, s.dz * K - 20, 280, '#ff9a50', s.t < b.layDa ? .3 : kep((s.het - s.t) * 1.5, 0, .9)]],
        hinhNut(q) { for (const [x, y, w] of [[1, 24, 22], [25, 24, 22], [9, 6, 30]]) q.drawImage(C.sen(1), x, y, w, w * .83); },
      };
    },

    hoaHoan(k, b) { // vòng lửa bung ra, đẩy xa
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st;
      return { hoi: k.hoi, tay: b.layDa + .25, het: b.layDa + .75, ngam: { h: 'quanh', r: R },
        vao(s) { khi(s, k); const f = tiep(s, k); s.moc(b.layDa, () => { s.dx = s.n.x; s.dz = s.n.y / K; s.no = 1; C.lac(6); C.buiVong(s.dx, s.dz, 24, 22, 180, 330, 9, 15, .5); no(s, R, st * f, { day: 1.6 * O, khung: .05, rung: 5, cs: ['#e0431c', '#ffd45a'], mau: '#ffb060' }, d => { d.trung?.({ chay: 1 }); C.toe(d.x, C.zz(d), 40, 10, ['#fff6cc', '#ffd45a', '#ff7a22'], Math.atan2(C.zz(d) - s.dz, d.x - s.dx), .8, 460); }); }); },
        buoc(s, dt) { const t = s.t; s.nv('dam', t < b.layDa ? 1 + t * 6 : 3 + (t - b.layDa) * 9); if (t < b.layDa) C.hut(s, 20, '#ff9a40', dt, 100); },
        dat(s) { if (!s.no) C.vung(C.D.tron(s.n.x, s.n.y, R), s.t / b.layDa, .8); },
        vong(s, sau) { const u = (s.t - b.layDa) / .32, r = R * C.ez(u), tan = 1 - kep((s.t - b.layDa - .3) / .4, 0, 1); for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; if ((Math.sin(a) < 0) === sau) C.lua(s.dx + Math.cos(a) * r, (s.dz + Math.sin(a) * r) * K + 4, (1.5 + .35 * Math.sin(i * 2.7)) * tan, i); } },
        dung(s, ds) { if (s.no) ds.push({ y: s.dz * K - R * K * .7, ve: () => this.vong(s, true) }, { y: s.dz * K + R * K * .7, ve: () => this.vong(s, false) }); },
        sang(s) { if (s.no) { const u = (s.t - b.layDa) / .3; if (u < 1) { C.elip(s.dx, s.dz * K, R * C.ez(u), 4, '#fff6cc', 1 - u); C.quang(s.dx, s.dz * K - 20, 130, '#ff7a22', 1 - u); } } },
        den: s => [[s.n.x, s.n.y - 20, 280, '#ff9a50', s.no ? kep((s.het - s.t) * 2, 0, .95) : .3]],
        hinhNut(q) { for (const [m, w] of [['#8a1c14', 11], ['#ff7a22', 7], ['#ffd45a', 3]]) { q.strokeStyle = m; q.lineWidth = w; q.beginPath(); q.ellipse(24, 27, 16, 11, 0, 0, 7); q.stroke(); } for (let i = 0; i < 5; i++) { q.fillStyle = i % 2 ? '#ffd45a' : '#ff7a22'; q.beginPath(); q.moveTo(6 + i * 8, 20); q.lineTo(9 + i * 8, 6 + i % 2 * 5); q.lineTo(12 + i * 8, 20); q.fill(); } },
      };
    },

    phucCo(k, b) { // trứng cổ chôn dưới đất, có kẻ tới gần thì nở
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st, trung = (q, x, y, n) => { tron(q, x, y, 9 * n, '#1a1024', '#7a4ab0', '#cfa8ea'); q.fillStyle = '#a6e04a'; for (const [i, j] of [[-4, 3], [3, 4], [4, -2]]) q.fillRect(x + i * n, y + j * n, 2 * n, 2 * n); };
      return { hoi: k.hoi, tay: b.layDa + .15, het: b.layDa + b.lau, ngam: { h: 'tron', r: R, xa: b.tam * O }, thieu: thieu(k),
        vao(s) { khi(s, k); s.f = tiep(s, k); if (this.cu && !this.cu.no) this.cu.het = 0; this.cu = s; s.moc(b.layDa, () => { C.buiVong(s.dx, s.dz, 8, 8, 40, 90, 6, 10, .4); C.nut(s.dx, s.dz, 20, '#b07ae0'); }); },
        buoc(s) { const t = s.t; s.nv('dam', t < b.layDa ? 1 + t * 6 : 3 + (t - b.layDa) * 9); if (t < b.layDa + .5 || s.no) return; if (!trungAi(s.dx, s.dz, .9 * O)) return; s.no = t; s.het = t + .9; C.lac(5); C.toe(s.dx, s.dz, 12, 22, DOCT, 0, 3.14, 460); for (let i = 0; i < 12; i++) dam(s.dx, s.dz, i / 12 * TAU, C.rand(80, 190), C.rand(11, 17), .8, 60); no(s, R, st * s.f, { day: 10, khung: .05, rung: 4, cs: DOC, mau: '#d8ff8a' }, d => gieo(d, 3)); },
        dat(s) { const x = s.dx, y = s.dz * K; if (s.t < b.layDa) return C.vung(C.D.tron(x, y, R), s.t / b.layDa, .8); if (s.no) { const u = (s.t - s.no) / .4; if (u < 1) C.elip(x, y, R * C.ez(u), 4, '#a6e04a', 1 - u); return; } C.elip(x, y, .9 * O, 2, '#b07ae0', .45 + .25 * Math.sin(s.t * 4), 0, .6); },
        dung(s, ds) { const x = s.dx, y = s.dz * K; if (s.no) { const u = (s.t - s.no) / .9; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + u * 4, r = 14 + u * 60, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r * K; ds.push({ y: Y, ve: () => { C.g.globalAlpha = kep((1 - u) * 3, 0, 1); veCo(C.g, X, Y - 30 - u * 40, s.t + i, .9); C.g.globalAlpha = 1; } }); } } else if (s.t > b.layDa) ds.push({ y, ve: () => { const n = 1 + .08 * Math.sin(s.t * 5); trung(C.g, x - 9, y - 4, .8 * n); trung(C.g, x + 9, y - 3, .8 / n); trung(C.g, x, y - 1, n); } }); },
        den: s => s.t > b.layDa ? [[s.dx, s.dz * K - 10, s.no ? 200 : 70, '#a6e04a', .5]] : [],
        hinhNut(q) { q.fillStyle = '#3a2a1c'; q.beginPath(); q.ellipse(24, 36, 20, 8, 0, 0, 7); q.fill(); trung(q, 15, 29, 1); trung(q, 33, 29, 1); trung(q, 24, 24, 1.2); },
      };
    },

    hoThe(k, b) { // khiên vàng
      const { K } = C, het = b.layDa + b.lau;
      return { hoi: k.hoi, tay: b.layDa + .2, het, ngam: { h: 'than' }, thieu: thieu(k),
        vao(s) { khi(s, k); s.moc(b.layDa, () => { s.kh = s.n.khien = { con: b.khien, het: C.gio + b.lau - .1 }; C.lac(2); C.bao(s.n, `Khiên ${b.khien}`, '#ffe9a0', 28); C.buiVong(s.n.x, s.n.y / K, 18, 12, 60, 130, 7, 11, .4); }); },
        buoc(s, dt) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 7) : 5, t < b.layDa ? '#ffd45a' : 0); if (t < b.layDa) C.hut(s, 50, '#ffd45a', dt); else if (s.n.khien !== s.kh) s.het = Math.min(s.het, t); },
        mai(s, sau) { const { n } = s, u = C.ez((s.t - b.layDa) / .2) * kep((s.het - s.t) * 5, 0, 1), sap = s.het - s.t < 1.2 && Math.floor(s.t * 8) % 2; if (u <= 0) return; const g = C.g; for (let j = 0; j < 4; j++) for (let i = 0; i < 12; i++) { const a = (i + j % 2 / 2) / 12 * TAU + s.t * .5; if ((Math.sin(a) < 0) !== sau || !sau && j > 1) continue; const w = Math.sin((j + .7) / 4.4 * PI), x = n.x + Math.cos(a) * 42 * w * u, y = n.y - 12 - j * 26 + Math.sin(a) * 42 * w * K; g.globalAlpha = (sap ? .4 : sau ? .6 : 1) * u; g.fillStyle = '#ffd45a'; g.fillRect(Math.round(x) - 5, Math.round(y) - 7, 10, 2); g.fillRect(Math.round(x) - 5, Math.round(y) + 5, 10, 2); g.fillStyle = '#ffe9a0'; g.globalAlpha *= .6; g.fillRect(Math.round(x) - 5, Math.round(y) - 5, 10, 10); } g.globalAlpha = 1; },
        dung(s, ds) { if (s.t > b.layDa) ds.push({ y: s.n.y - 1, ve: () => this.mai(s, true) }, { y: s.n.y + 1, ve: () => this.mai(s, false) }); },
        sang(s) { if (s.t < b.layDa) C.quang(s.n.x, s.n.y - 50, 60 * s.t / b.layDa + 8, '#ffd45a', .8); },
        den: s => [[s.n.x, s.n.y - 40, 130, '#ffd45a', .45 * kep((s.het - s.t) * 3, 0, 1)]],
        hinhNut(q) { q.fillStyle = '#5a3a10'; q.beginPath(); q.moveTo(24, 3); q.lineTo(42, 10); q.quadraticCurveTo(42, 34, 24, 45); q.quadraticCurveTo(6, 34, 6, 10); q.fill(); q.fillStyle = '#ffd45a'; q.beginPath(); q.moveTo(24, 7); q.lineTo(38, 12); q.quadraticCurveTo(38, 32, 24, 41); q.quadraticCurveTo(10, 32, 10, 12); q.fill(); tron(q, 24, 23, 8, '#8a5010', '#d98a1c', '#fff6cc'); },
      };
    },

    thanhTam(k, b) { // gỡ trạng thái xấu, đứng vững
      const { K } = C, het = b.layDa + b.lau, la = (q, x, y, n, a) => { q.save(); q.translate(x, y); q.rotate(a); for (const [m, w] of [['#0f5a34', 1], ['#6af0a0', .72]]) { q.fillStyle = m; q.beginPath(); q.moveTo(-10 * n * w, 0); q.quadraticCurveTo(0, -8 * n * w, 10 * n * w, 0); q.quadraticCurveTo(0, 8 * n * w, -10 * n * w, 0); q.fill(); } q.fillStyle = '#e8fff0'; q.fillRect(-6 * n, -.5 * n, 12 * n, n); q.restore(); };
      return { hoi: k.hoi, tay: b.layDa + .2, het, ngam: { h: 'than' },
        vao(s) { khi(s, k); s.moc(b.layDa, () => { const { n } = s; n.vung = C.gio + b.lau; n.suc = Math.min(3, n.suc + 1); n.cham = n.khoaChan = n.doc = 0; C.bao(n, 'Thanh tâm', '#a8ffc8', 28); C.buiVong(n.x, n.y / K, 18, 12, 60, 130, 7, 11, .4); for (let i = 0; i < 16; i++) C.them({ loai: 'dom', x: n.x + C.rand(-28, 28), z: n.y / K + C.rand(-12, 12), h: C.rand(0, 40), vh: C.rand(50, 130), can: .8, mau: i % 2 ? '#6af0a0' : '#e8fff0', c: 2 + i % 2, doi: C.rand(.5, .9) }); }); },
        buoc(s, dt) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 7) : 5, t < b.layDa ? '#6af0a0' : 0); if (t < b.layDa) C.hut(s, 50, '#6af0a0', dt); },
        dat(s) { const u = (s.t - b.layDa) / .45; if (u > 0 && u < 1) C.elip(s.n.x, s.n.y, 16 + 60 * C.ez(u), 3, '#6af0a0', 1 - u); },
        dung(s, ds) { if (s.t < b.layDa) return; const m = kep((het - s.t) * 3, 0, 1); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + s.t * 2.2, x = s.n.x + Math.cos(a) * 36, z = s.n.y / K + Math.sin(a) * 36; ds.push({ y: z * K, ve: () => { C.g.globalAlpha = m; la(C.g, x, z * K - 46 + Math.sin(s.t * 3 + i) * 5, 1.4, a); C.g.globalAlpha = 1; } }); } },
        den: s => [[s.n.x, s.n.y - 40, 110, '#6af0a0', .4 * kep((het - s.t) * 3, 0, 1)]],
        hinhNut(q) { for (const [x, y, a] of [[15, 28, -2.2], [33, 28, -.9], [24, 15, -1.57]]) la(q, x, y, 1.25, a); q.fillStyle = '#0f5a34'; q.fillRect(23, 28, 3, 15); },
      };
    },

    cuuChuyen(k, b) { // chín viên đan giữ mạng
      const { K } = C, het = b.layDa + b.lau + .6;
      return { hoi: k.hoi, tay: b.layDa + .25, het, ngam: { h: 'than' }, thieu: thieu(k),
        vao(s) { khi(s, k); s.moc(b.layDa, () => { s.n.batTu = C.gio + b.lau; C.lac(6); C.bao(s.n, 'Hoàn hồn!', '#ffe9a0', 34); C.buiVong(s.n.x, s.n.y / K, 24, 18, 110, 230, 9, 15, .5); }); s.moc(b.layDa + b.lau, () => { const { n } = s; s.xong = 1; n.mau = Math.min(100, n.mau + b.hoiMau); C.lac(4); C.bao(n, `+${b.hoiMau}`, '#8affb0', 34); C.toe(n.x, n.y / K, 50, 26, ['#ffffff', '#ffe9a0', '#6af0a0'], 0, 3.14, 460); }); },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 6) : 5 + (t - b.layDa) * 8, t < b.layDa ? '#ffe9a0' : 0); if (t < b.layDa) C.hut(s, 60, '#ffe9a0', dt, 100); else if (!s.xong && Math.random() < dt * 14) C.them({ loai: 'dom', x: s.n.x + C.rand(-24, 24), z: s.n.y / K + C.rand(-10, 10), h: 0, vh: C.rand(60, 130), can: .6, mau: Math.random() < .5 ? '#ffe9a0' : '#6af0a0', c: 2, doi: .8 }); },
        dat(s) { if (s.t < b.layDa) return; const a = kep((het - s.t) * 2, 0, 1); C.elip(s.n.x, s.n.y, 58, 3, '#ffd45a', .8 * a); C.elip(s.n.x, s.n.y, 46, 2, '#6af0a0', .6 * a, 0, .6); },
        dung(s, ds) { const mo = C.ez(s.t / b.layDa), con9 = s.xong ? 1 - (s.t - b.layDa - b.lau) / .5 : 1; if (con9 <= 0) return; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + s.t * 1.8, r = 58 * mo * con9, x = s.n.x + Math.cos(a) * r, z = s.n.y / K + Math.sin(a) * r, y = z * K - 48 - Math.sin(s.t * 3 + i * 2) * 8; ds.push({ y: z * K, ve: () => { C.cau(x, y, 9, '#5a3010'); C.cau(x, y, 7, i % 3 === 0 ? '#6af0a0' : '#ffd45a'); C.cau(x - 2, y - 2, 3, '#ffffff'); } }); } },
        sang(s) { if (s.t > b.layDa && !s.xong) C.quang(s.n.x, s.n.y - 46, 80 + 8 * Math.sin(s.t * 6), '#ffd45a', .35); },
        den: s => [[s.n.x, s.n.y - 40, 230, '#ffe9a0', .7 * kep((het - s.t) * 2, 0, 1)]],
        hinhNut(q) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; tron(q, 24 + Math.cos(a) * 16, 24 + Math.sin(a) * 16, 4.5, '#5a3010', i % 2 ? '#6af0a0' : '#ffd45a', '#ffffff'); } tron(q, 24, 24, 8, '#8a5010', '#ffd45a', '#ffffff'); },
      };
    },

    thienHoa(k, b) { // lò khổng lồ rơi xuống
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st, het = b.layDa + b.lau + .6, ROI = .22;
      return { hoi: k.hoi, tay: b.layDa + .3, het, ngam: { h: 'tron', r: R, xa: b.tam * O }, thieu: thieu(k),
        vao(s) {
          khi(s, k); const f = tiep(s, k), L = ['#e0431c', '#ffd45a']; s.lua = Array.from({ length: 30 }, (_, i) => { const a = i * 2.4, r = R * .94 * Math.sqrt((i + .5) / 30); return [s.dx + Math.cos(a) * r, s.dz + Math.sin(a) * r, C.rand(1.2, 2), i]; });
          s.moc(b.layDa, () => { s.no = 1; C.lac(14); C.nut(s.dx, s.dz, 110, '#ff9a40'); C.buiVong(s.dx, s.dz, 50, 34, 240, 430, 13, 23, .8); for (let i = 0; i < 30; i++) C.da(s.dx, s.dz, C.rand(0, TAU), C.rand(90, 330), C.rand(240, 520), 2 + i % 4, i % 3 ? ['#8a4e22', '#e8b060'] : ['#3a2a1c', '#7a5a34']); C.toe(s.dx, s.dz, 40, 44, ['#fff6cc', '#ffd45a', '#ff7a22'], 0, 3.14, 700); no(s, R, st * .7 * f, { day: 1.4 * O, nga: 1, khung: .1, rung: 12, lon: 1, r: 84, cs: L, mau: '#ffb060' }, d => d.trung?.({ chay: 2 })); });
          for (let i = 1; i < k.so; i++) s.moc(b.layDa + i * b.lau / k.so, () => no(s, R, st * .3 / (k.so - 1) * f, { day: 0, soCao: 96, khung: 0, rung: 1, r: 30, cs: L, mau: '#ffb060' }, d => d.trung?.({ chay: .8 })));
        },
        toi: s => .4 * kep(s.t / .4, 0, 1) * kep((b.layDa + .8 - s.t) * 2, 0, 1),
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2.5, t * 3) : 5 + (t - b.layDa) * 7, t < b.layDa ? '#ff9a40' : 0); if (t < b.layDa) C.hut(s, 70, '#ff9a40', dt, 110); else if (t < het - .8 && Math.random() < dt * 14) C.khoi(s.dx + C.rand(-R, R) * .7, s.dz + C.rand(-R, R) * .7, 20, 90, C.rand(10, 17), .9); },
        dat(s) { const x = s.dx, y = s.dz * K; if (!s.no) { C.vung(C.D.tron(x, y, R), s.t / b.layDa, .9); const u = s.t / b.layDa; C.g.globalAlpha = .5 * u; C.g.fillStyle = '#07050d'; C.g.beginPath(); C.g.ellipse(x, y, 30 + 66 * u, (30 + 66 * u) * K, 0, 0, 7); C.g.fill(); C.g.globalAlpha = 1; return; } const a = kep((het - s.t) * 2, 0, 1); C.g.globalAlpha = .4 * a; C.g.fillStyle = '#5a1a10'; C.D.tron(x, y, R)(1); C.g.fill(); C.g.globalAlpha = 1; C.elip(x, y, R, 3, '#ff9a40', .9 * a); const u = (s.t - b.layDa) / .4; if (u < 1) C.elip(x, y, R * 1.15 * C.ez(u), 6, '#fff6cc', 1 - u); },
        dung(s, ds) {
          const x = s.dx, y = s.dz * K, u = (s.t - b.layDa + ROI) / ROI, tan = kep((b.layDa + 1.3 - s.t) * 2.5, 0, 1); if (u > 0 && tan > 0) ds.push({ y: y + 6, cao: 230, che: [x - 100, y - 220, 200, 226], ve: () => { C.g.globalAlpha = tan; C.g.drawImage(C.lo, Math.round(x - 96), Math.round(y + 14 - 216 - 520 * (1 - kep(u, 0, 1)) + (s.no ? 10 : 0)), 192, 216); C.g.globalAlpha = 1; } });
          if (s.no) { const m = C.ez((s.t - b.layDa) / .3) * kep((het - s.t) * 2, 0, 1); for (const [a, z, n, i] of s.lua) ds.push({ y: z * K, ve: () => C.lua(a, z * K + 4, n * m, i) }); }
        },
        sang(s) { const x = s.dx, y = s.dz * K, u = (s.t - b.layDa + ROI) / ROI; if (u > 0 && u < 1) for (const e of [-60, -20, 24, 64]) C.tuyen(x + e, y - 760 * (1 - u) - 420, x + e, y - 520 * (1 - u) - 180, 10, '#ffb060', .6); if (s.no) { const v = (s.t - b.layDa) / .3; if (v < 1) C.quang(x, y - 40, 260, '#ffb060', 1 - v); } },
        den: s => [[s.dx, s.dz * K - 20, 420, '#ff9a50', s.no ? .95 * kep((het - s.t) * 1.5, 0, 1) : .35]],
        hinhNut(q) { for (const [x, y, r] of [[9, 40, 6], [39, 40, 6], [24, 42, 7]]) tron(q, x, y, r, '#8a1c14', '#ff7a22', '#ffd45a'); q.fillStyle = '#ffd45a'; for (const x of [10, 22, 34]) q.fillRect(x, 1, 3, 8); q.drawImage(C.lo, 7, 4, 34, 38); },
      };
    },
  };

  const lam = id => { const k = D.theo[id], b = D.chieu[id]; return k && KIEU[b?.kieu] ? { id, ma: id, loai: D.loai[id], ten: k.ten.split(' · ')[0], nhan: b.nhan, ta: b.ta, tieu: k.tieu || 0, themTang: k.them || 0, linh: k.qi * D.quyDoi.linh, ...KIEU[b.kieu](k, b) } : null; };
  // sách làm thêm của phái, để người chơi tự phối; gọi sau bo()
  const sachThem = phai => D.kyNang.filter(k => k.phai === phai && k.tieu !== undefined && D.loai[k.id] && !D.bo[phai]?.includes(k.id)).map(k => lam(k.id)), loaiCu = ten => D.loai[ten];
  function bo(phai, BC) { // làm bốn ô từ dữ liệu; ô nào chưa có cách đánh thì null
    const ds = D?.bo[phai]; if (!ds) return null; C = BC.cong;
    const ra = ds.map(lam);
    return Object.assign(ra, { tang: D.tang[phai] });
  }
  return { mo, bo, sachThem, loaiCu, veDau, soDau, get du() { return D; } };
})();
