// Chiêu lấy từ gói tu-tien-skills. Số liệu nằm trong ky-nang/goi.json (do ma-ve/xuat_ky_nang.mjs làm ra), ở đây chỉ có cách đánh. Nho môn ở nho-mon.js.
// Kiếm tông: kiemDuoi (kiếm đuổi), kiemHap (kiếm xoay quanh người), tranKiem (đặt trận tại điểm). Đạo môn: bangLoi, nguHanhLuan, danThe, thienLoi. Đan tông: docBao, duocDinh, danThe, damDoc; sách làm thêm: docCham, coTrung, thoiDoc, hoaXa, chuongKhi, danVu, và 14 kiểu từ hoaChi tới thienHoa. Kiếm tông, sách làm thêm: 20 kiểu từ kiemKhi tới kiemVuc.
// Nạp trước choi-chieu.js. KyNang.mo(goc) một lần; KyNang.bo(phái, BC) trả về bốn ô chiêu, ô null thì giữ chiêu cũ.
window.KyNang = (() => {
  let D, C; const ANH = {}, TAU = Math.PI * 2, kep = (v, a, b) => v < a ? a : v > b ? b : v, lan = (a, b, p) => a + (b - a) * p, CS = ['#168a68', '#8efad4', '#ffffff'], TOE = ['#ffffff', '#e6fff6', '#2fd49c'];
  async function mo(goc) {
    const r = await fetch(goc + 'ky-nang/goi.json'); if (!r.ok) throw Error('không nạp được ky-nang/goi.json'); D = await r.json(); D.theo = Object.fromEntries(D.kyNang.map(k => [k.id, k])); D.kyNang.filter(k => k.phai === 'nho-mon').forEach((k, i) => { k.so_ = i; }); ANH.nho = await Chung.anh(goc + 'ky-nang/icon-nho.webp');
    await Promise.all(Object.keys(D.hinh).flatMap(t => (t === 'phi-kiem' ? ['truoc', 'sang'] : ['sau', 'truoc', 'sang']).map(async l => { ANH[t + l] = await Chung.anh(`${goc}ky-nang/${t}-${l}.webp`); })));
  }
  const o = (q, ten, lop, i, x, y, k = 2, a = 1) => { const h = D.hinh[ten]; if (i < 0 || i >= h.n || a <= .02) return; q.globalAlpha = a; if (lop === 'sang') q.globalCompositeOperation = 'lighter'; q.drawImage(ANH[ten + lop], i % h.cot * h.w, Math.floor(i / h.cot) * h.h, h.w, h.h, Math.round(x - h.x * k), Math.round(y - h.y * k), h.w * k, h.h * k); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; };
  const huong = a => (Math.round(a / TAU * 32) % 32 + 32) % 32, kiem = (q, lop, x, y, a, al = 1, k = 2) => o(q, 'phi-kiem', lop, huong(a), x, y, k, al);

  // ---- đồ dùng chung cho chiêu của Đạo môn, Đan tông
  const PI = Math.PI, BANG = ['#4a90c8', '#d8f4ff'], LOI = ['#5a2fd0', '#d8c4ff'], LOIT = ['#ffffff', '#d8c4ff', '#8a5cff'], DOC = ['#3a6a2a', '#d8ff8a'], DOCT = ['#efffc8', '#a6e04a', '#9a5ad0'], KDOC = ['#c9ec8a', '#6aa84a', '#3a5a38'], KTIM = ['#cfa8ea', '#8a56b8', '#4a3266'], MAY = ['#8a82b0', '#564e7a', '#322c4e'];
  const thieu = k => n => Math.floor(n.tang || 0) < k.tieu ? `${k.ten.split(' · ')[0]}: cần ${k.tieu} ${D.tang[k.phai].ten.split(' / ').at(-1)}, đang có ${Math.floor(n.tang || 0)}` : '';
  const tiep = (s, k) => { const v = s.n.tiep; if (!v || v.he !== k.he || v.het < C.gio) return 1; s.n.tiep = null; C.bao(s.n, `Mạnh gấp ${v.nhan}!`, k.he === 'loi' ? '#d8c4ff' : k.he === 'kim' ? '#c8ffe8' : '#d8ff8a', 30); return v.nhan; }; // chiêu trước đã dẫn lực vào thân thì chiêu cùng hệ này mạnh hơn, dùng một lần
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
  function veDau(q, ds) { if (C) for (const d of ds) { NHO?.veDau(q, d); const n = soDau(d), nk = soKiem(d); for (let i = 0; i < nk; i++) { const x = Math.round(d.x + (i - (nk - 1) / 2) * 11), y = Math.round(d.y + (n ? 33 : 18)); q.globalAlpha = Math.min(1, (d.kiemAn.het - C.gio) * 2); for (const [m, e] of [['#0a2e28', 2], ['#8efad4', 0]]) { q.fillStyle = m; q.fillRect(x - 1 - e, y - 8 - e, 3 + e * 2, 13 + e * 2); q.fillRect(x - 4 - e, y - 4 - e, 9 + e * 2, 2 + e * 2); } q.fillStyle = '#ffffff'; q.fillRect(x, y - 1, 1, 5); q.globalAlpha = 1; } if (d.yeu > C.gio) { const x = Math.round(d.x - 44), y = Math.round(d.y + 12); for (const [m, e] of [['#1a1024', 2], ['#cfa8ea', 0]]) { q.fillStyle = m; q.fillRect(x - 2 - e, y - 8 - e, 4 + e * 2, 9 + e * 2); for (let i = 0; i < 6; i++) q.fillRect(x - 6 + i - e, y + i - e, 12 - i * 2 + e * 2, 1 + e * 2); } } if (n) for (let i = 0; i < n; i++) { const x = Math.round(d.x + (i - (n - 1) / 2) * 13), y = Math.round(d.y + 17), a = Math.min(1, (d.docAn.het - C.gio) * 2); q.globalAlpha = a; for (const [m, r] of [['#1c2a18', 6], ['#a6e04a', 4], ['#efffc8', 1]]) { q.fillStyle = m; for (let j = -r; j <= r; j++) q.fillRect(x - r + Math.abs(j), y + j, (r - Math.abs(j)) * 2 + 1, 1); } } q.globalAlpha = 1; } }
  const khi = (s, k) => { s.n.tang = kep((s.n.tang || 0) - k.tieu + k.them, 0, D.tang[k.phai].max); }, trungAi = (x, z, r) => C.dich().filter(d => C.xa(d, x, z) < r).sort((p, q) => C.xa(p, x, z) - C.xa(q, x, z))[0], con = d => C.dich().includes(d);
  const tron = (q, x, y, r, ...ms) => { for (const [i, m] of ms.entries()) { q.fillStyle = m; q.beginPath(); q.arc(x - (i > 1 ? r * .3 : 0), y - (i > 1 ? r * .3 : 0), Math.max(1, i === 0 ? r + 2 : i === 1 ? r : r * .35), 0, 7); q.fill(); } };
  function veCo(q, x, y, t, k = 1) { // con cổ trùng: thân tím, cánh vỗ
    const v = Math.abs(Math.sin(t * 34)), e = (a, b, r1, r2, m, n = 0) => { q.fillStyle = m; q.beginPath(); q.ellipse(x + a * k, y + b * k, r1 * k, r2 * k, n, 0, 7); q.fill(); }; e(0, 5, 8, 9, '#1a1024'); for (const [b, r] of [[9, 4], [5, 6], [1, 6]]) { e(0, b, r, 3, '#7a4ab0'); e(0, b - 1, r - 2, 1, '#cfa8ea'); }
    for (const s of [-1, 1]) { const n = s * (.5 - v * .7); e(s * 9, -1 - v * 3, 10, 5, '#1c2a18', n); e(s * 9, -1 - v * 3, 8, 3.4, '#a6e04a', n); e(s * 10, -2 - v * 3, 5, 1.4, '#efffc8', n); } e(0, -5, 6, 5, '#1a1024'); e(0, -5, 4.4, 3.6, '#5a3090'); q.fillStyle = '#ff6a4a'; for (const s of [-4, 1]) q.fillRect(x + s * k, y - 6 * k, 3 * k, 2 * k);
  }

  // ---- Kiếm tông: dấu kiếm (Quy Kiếm Quyết gọi về thì nổ), kiếm cắm đất, kiếm khổng lồ
  const soKiem = d => d.kiemAn && d.kiemAn.het > C.gio ? d.kiemAn.n : 0, cam = (d, n = 1) => { d.kiemAn = { n: Math.min(DAU.max, soKiem(d) + n), het: C.gio + DAU.lau }; };
  const chem = (s, d, st, o = {}, n = 12) => { C.danh(s, d, st, { goc: s.a, r: 46, khung: .03, rung: 3, cs: CS, mau: '#a8ffe0', ...o }); C.toe(d.x, C.zz(d) + 3, 48, n, o.cs === BANG ? ['#ffffff', '#d8f4ff', '#8fd8ff'] : TOE, o.goc ?? s.a, .9, 480); };
  const dGoc = a => Math.atan2(Math.sin(a) * C.K, Math.cos(a)); // góc trên mặt đất đổi ra góc trên màn hình
  const dungKiem = (x, y, a = 1, n = 1.8, e = 0) => { kiem(C.g, 'truoc', x + e * 12 * n, y - 10 * n, PI / 2 + e, a, n); }; // kiếm cắm mũi xuống đất tại x, y
  const vetSang = (v, t) => { for (const [m, w, a] of [['#168a68', 12, .4], ['#8efad4', 6, .8], ['#ffffff', 3, .95]]) for (let i = 1; i < v.length; i++) { const u = (t - v[i][2]) / .22; if (u < 1) C.tuyen(v[i - 1][0], v[i - 1][1], v[i][0], v[i][1], w * (1 - u), m, a * (1 - u)); } };
  function cuKiem(q, x, y, h, w, a = 1) { // kiếm lớn dựng đứng, mũi ở (x, y): lưỡi thép ngọc, chắn vàng, chuôi quấn vải
    if (a <= 0) return; q.save(); q.globalAlpha *= a; const o = (m, X, Y, W, H) => { q.fillStyle = m; q.fillRect(Math.round(x + X), Math.round(y + Y), Math.max(1, Math.round(W)), Math.max(1, Math.round(H))); }, L = h * .74, b = h < 50 ? 1 : 2;
    for (let i = 0; i < L; i += b) { const u = i / L, r = w / 2 * (u < .16 ? u / .16 : .86 + .14 * u); o('#0a2e28', -r - b, -i - b, r * 2 + b * 2, b); if (r < .8) continue; o('#5fb8a4', -r, -i - b, r, b); o('#c8f4e6', 0, -i - b, r, b); o('#ffffff', r * .45, -i - b, Math.max(1, r * .2), b); o('#1f7a66', -b / 2, -i - b, b, b); }
    o('#2a1a0c', -w * 1.15 - b, -L - h * .055, w * 2.3 + b * 2, h * .055 + b); o('#d8a040', -w * 1.15, -L - h * .045, w * 2.3, h * .045); o('#ffe9a0', -w * 1.15, -L - h * .045, w * 2.3, b); o('#2a1a0c', -w * .3 - b, -h * .96, w * .6 + b * 2, h * .17); for (let i = 0; i < 4; i++) o(i % 2 ? '#1f6a5a' : '#2f9f86', -w * .3, -L - h * .06 - (i + 1) * h * .036, w * .6, h * .036); o('#2a1a0c', -w * .42 - b, -h, w * .84 + b * 2, h * .06); o('#ffd45a', -w * .42, -h + b, w * .84, h * .04); q.restore();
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
          for (let i = 0; i < 5; i++) s.moc(b.layDa + .4 + i * (b.lau - .8) / 5, () => { if (C.xa(s.n, s.dx, s.dz) > R) return; const h = b.hoiMau / 5; s.n.mau = Math.min(s.n.mauMax || 100, s.n.mau + h); s.n.hoiMau?.(h); C.bao(s.n, `+${Math.round(h)}`, '#8affb0', 26); for (let j = 0; j < 6; j++) C.them({ loai: 'dom', x: s.n.x + C.rand(-24, 24), z: s.n.y / K + C.rand(-10, 10), h: C.rand(0, 40), vh: C.rand(50, 110), can: .8, mau: j % 2 ? '#6af0a0' : '#e8fff0', c: 2 + j % 2, doi: C.rand(.5, .9) }); });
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
        vao(s) { khi(s, k); s.moc(b.layDa, () => { s.n.batTu = C.gio + b.lau; C.lac(6); C.bao(s.n, 'Hoàn hồn!', '#ffe9a0', 34); C.buiVong(s.n.x, s.n.y / K, 24, 18, 110, 230, 9, 15, .5); }); s.moc(b.layDa + b.lau, () => { const { n } = s; s.xong = 1; n.mau = Math.min(n.mauMax || 100, n.mau + b.hoiMau); C.lac(4); C.bao(n, `+${b.hoiMau}`, '#8affb0', 34); C.toe(n.x, n.y / K, 50, 26, ['#ffffff', '#ffe9a0', '#6af0a0'], 0, 3.14, 460); }); },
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

    // ---- Kiếm tông, sách làm thêm
    kiemKhi(k, b) { // lưỡi kiếm khí bay nhanh, một mục tiêu
      const { O, K } = C, V = 900, st = k.nhan * D.quyDoi.st, DAI = b.tam * O, luoi = (x, y, a, r, m, w, al) => { for (let i = -10; i <= 10; i++) { const v = i / 10, c = Math.cos(a), n = Math.sin(a), u = -v * v * r * .8; const X = x + c * u - n * v * r, Y = y + (n * u + c * v * r) * .62, g = C.g; g.globalAlpha = al; g.fillStyle = m; const z = Math.max(2, Math.round(w * (1 - v * v * .8))); g.fillRect(Math.round(X - z / 2), Math.round(Y - z / 2), z, z); } C.g.globalAlpha = 1; };
      return { hoi: k.hoi, tay: b.layDa + .16, het: b.layDa + DAI / V + .3, ngam: { h: 'duong', dai: DAI, rong: 22 },
        vao(s) { khi(s, k); s.d = 40; s.f = tiep(s, k); s.moc(b.layDa, () => C.bui(...C.at(s, 20), s.a + PI, 130, 9, .3)); },
        buoc(s, dt) { const t = s.t; s.nv('danh3', t < b.layDa ? 1 + t * 5 : 3 + (t - b.layDa) * 9, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa || s.xong) return; s.d += V * dt; s.p = C.at(s, s.d); const d = trungAi(...s.p, 28); if (d) { s.xong = t; cam(d, 2); chem(s, d, st * s.f, { day: 10, khung: .04, rung: 4 }); } else if (s.d > DAI || C.chan(s.p[0], s.p[1] * K)) s.xong = t; },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.duong(s.x, s.y, DAI, 22, s.a), s.t / b.layDa, .7); },
        sang(s) { if (s.t < b.layDa) return C.quang(s.n.x + s.c * 30, s.n.y - 48 + s.s * 15, 20 + 26 * s.t / b.layDa, '#8efad4', .8); if (s.xong || !s.p) return; for (let i = 4; i >= 0; i--) { const [x, z] = C.at(s, s.d - i * 20), y = z * K - 46; luoi(x, y, s.a, 40, i ? '#2fd49c' : '#168a68', 11, i ? .5 - i * .1 : .9); if (!i) { luoi(x, y, s.a, 38, '#8efad4', 7, 1); luoi(x, y, s.a, 34, '#ffffff', 3, 1); C.quang(x, y, 60, '#2fd49c', .7); } } },
        den: s => s.p && !s.xong ? [[s.p[0], s.p[1] * K - 40, 130, '#8efad4', .7]] : [],
        hinhNut(q) { for (const [m, w] of [['#0f5a48', 12], ['#2fd49c', 8], ['#ffffff', 3]]) { q.strokeStyle = m; q.lineWidth = w; q.beginPath(); q.arc(12, 36, 25, -1.45, -.12); q.stroke(); } },
      };
    },

    truyHon(k, b) { // một thanh phi kiếm đuổi theo, đâm qua rồi vòng lại
      const { O, K } = C, st = k.nhan * D.quyDoi.st / k.so, V = 640;
      return { hoi: k.hoi, tay: b.layDa + .12, het: b.layDa + b.lau, ngam: { h: 'duong', dai: b.tam * O, rong: 24 },
        vao(s) { khi(s, k); s.f = tiep(s, k); s.p = C.at(s, 34); s.g = s.a; s.con = k.so; s.ke = 0; s.vet = []; const lech = d => { const [u, v] = C.doc(s, d); return Math.abs(Math.atan2(v, u)); }; s.muc = C.dich().filter(d => C.xa(d, s.x, s.z) < b.tam * O && lech(d) < 1).sort((p, q) => lech(p) - lech(q))[0]; },
        buoc(s, dt) {
          const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 9) : 4 + (t - b.layDa) * 8, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) { s.p = [s.n.x + s.c * 34, s.n.y / K + s.s * 34]; return; } if (s.xong) return;
          const m = s.muc && con(s.muc) ? s.muc : null; if (m && t > s.ke) { let e = Math.atan2(C.zz(m) - s.p[1], m.x - s.p[0]) - s.g; e = Math.atan2(Math.sin(e), Math.cos(e)); s.g += kep(e, -11 * dt, 11 * dt); } s.p = [s.p[0] + Math.cos(s.g) * V * dt, s.p[1] + Math.sin(s.g) * V * dt]; s.vet.push([s.p[0], s.p[1] * K - 46, t]); if (s.vet.length > 16) s.vet.shift();
          if (m && t > s.ke && C.xa(m, ...s.p) < 24) { s.ke = t + .2; s.con--; cam(m); chem(s, m, st * s.f, { goc: s.g, day: 4, khung: .02 }); } if (!s.con && t > s.ke || !m && t > b.layDa + .9 || s.het - t < .15) { s.xong = t; s.het = Math.min(s.het, t + .25); C.toe(...s.p, 46, 8, TOE, s.g, 3.1, 240); }
        },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.duong(s.x, s.y, b.tam * O, 24, s.a), s.t / b.layDa, .7); const m = s.muc; if (m && !s.xong) C.elip(m.x, m.y, 24 + 3 * Math.sin(s.t * 9), 2, '#8efad4', .8, 0, .6); },
        dung(s, ds) { if (!s.xong) ds.push({ y: s.p[1] * K, ve: () => kiem(C.g, 'truoc', s.p[0], s.p[1] * K - 46, dGoc(s.g), 1, 2.3) }); },
        sang(s) { vetSang(s.vet, s.t); if (!s.xong) kiem(C.g, 'sang', s.p[0], s.p[1] * K - 46, dGoc(s.g), .9, 2.3); },
        den: s => s.xong ? [] : [[s.p[0], s.p[1] * K - 40, 120, '#8efad4', .7]],
        hinhNut(q) { q.strokeStyle = '#2fd49c'; q.lineWidth = 4; q.beginPath(); q.arc(24, 26, 16, .6, 4.6); q.stroke(); q.strokeStyle = '#d8fff0'; q.lineWidth = 1.5; q.stroke(); kiem(q, 'truoc', 30, 13, .5, 1, 1.2); },
      };
    },

    lacKiem(k, b) { // kiếm khổng lồ rơi xuống: r nhỏ thì khoá một kẻ, r lớn thì chấn cả vùng
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st, H = b.cao, W = H * .13, ROI = .16, don = !!b.don;
      return { hoi: k.hoi, tay: b.layDa + .25, het: b.layDa + 1.1, ngam: { h: 'tron', r: R, xa: b.tam * O }, thieu: thieu(k),
        vao(s) {
          khi(s, k); const f = tiep(s, k); s.muc = don ? trungAi(s.dx, s.dz, R + 14) : null;
          s.moc(b.layDa, () => { s.no = 1; C.lac(don ? 6 : 11); C.nut(s.dx, s.dz, don ? 46 : 96, '#8efad4'); C.buiVong(s.dx, s.dz, don ? 12 : 30, don ? 14 : 28, 120, don ? 230 : 380, 9, don ? 15 : 21, .6); for (let i = 0; i < (don ? 8 : 22); i++) C.da(s.dx, s.dz, C.rand(0, TAU), C.rand(60, don ? 170 : 290), C.rand(160, don ? 320 : 460), 2 + i % 3); C.toe(s.dx, s.dz, 20, don ? 18 : 34, TOE, 0, 3.14, don ? 460 : 640);
            const ds = don ? [s.muc && con(s.muc) ? s.muc : trungAi(s.dx, s.dz, R)].filter(Boolean) : C.LOC.tron(s.dx, s.dz, R); for (const d of ds) { cam(d); chem(s, d, st * f, { goc: don ? s.a : Math.atan2(C.zz(d) - s.dz, d.x - s.dx), day: don ? 8 : 1.1 * O, nga: !don, khung: .08, rung: 7, r: 84, lon: 1 }); } });
        },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 5) : 5 + (t - b.layDa) * 7, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) C.hut(s, 60, '#8efad4', dt, 70); if (s.muc && con(s.muc) && t < b.layDa - .12) { s.dx = s.muc.x; s.dz = C.zz(s.muc); } },
        dat(s) { const x = s.dx, y = s.dz * K, u = s.t / b.layDa; if (!s.no) { C.vung(C.D.tron(x, y, R), u, .85); C.elip(x, y, R * (1.7 - .7 * u), 2, '#8efad4', u); } else { const v = (s.t - b.layDa) / .4; if (v < 1) C.elip(x, y, R * 1.1 * C.ez(v), 5, '#d8fff0', 1 - v); } },
        dung(s, ds) { const u = (s.t - b.layDa + ROI) / ROI, tan = kep((s.het - s.t) * 3, 0, 1); if (u > 0 && tan > 0) ds.push({ y: s.dz * K + 4, cao: H + 20, che: [s.dx - W * 2, s.dz * K - H, W * 4, H], ve: () => cuKiem(C.g, s.dx, s.dz * K + 6 - 460 * (1 - kep(u, 0, 1)), H, W, tan) }); },
        sang(s) { const x = s.dx, y = s.dz * K, u = (s.t - b.layDa + ROI) / ROI; if (u > 0 && u < 1) for (const [e, w] of [[-W * .6, 5], [0, 12], [W * .6, 5]]) C.tuyen(x + e, y - 460 * (1 - u) - H - 160, x + e, y - 460 * (1 - u) - H * .3, w, '#8efad4', .6); if (s.no) { const v = (s.t - b.layDa) / .28; if (v < 1) { C.quang(x, y - 30, don ? 120 : 220, '#8efad4', 1 - v); C.tuyen(x, y - H * 1.6, x, y, 16 * (1 - v), '#ffffff', 1 - v); } } },
        den: s => [[s.dx, s.dz * K - 30, don ? 220 : 340, '#8efad4', s.no ? kep((s.het - s.t) * 1.4, 0, .95) : .35]],
        hinhNut(q) { q.fillStyle = '#0f5a48'; q.beginPath(); q.ellipse(24, 41, don ? 11 : 21, don ? 4 : 6, 0, 0, 7); q.fill(); if (!don) { q.strokeStyle = '#8efad4'; q.lineWidth = 2; q.stroke(); } else { q.strokeStyle = '#8efad4'; q.lineWidth = 2; for (const x of [12, 36]) { q.beginPath(); q.moveTo(x, 4); q.lineTo(x, 22); q.stroke(); } } cuKiem(q, 24, 42, 39, don ? 6 : 9, 1); },
      };
    },

    dinhAnh(k, b) { // bốn thanh kiếm ghim bóng, khoá chân một kẻ
      const { O, K } = C, st = k.nhan * D.quyDoi.st, CHO = [[-26, -10], [26, -10], [-18, 20], [18, 20]];
      return { hoi: k.hoi, tay: b.layDa + .15, het: b.layDa + b.khoa + .4, ngam: { h: 'tron', r: b.r * O, xa: b.tam * O }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); s.moc(b.layDa, () => { const d = trungAi(s.dx, s.dz, b.r * O); s.no = 1; C.lac(4); if (d) { s.dx = d.x; s.dz = C.zz(d); s.muc = d; cam(d); chem(s, d, st * f, { day: 0, khung: .05, rung: 4 }); d.trung?.({ khoa: b.khoa }); } for (const [x, z] of CHO) C.buiVong(s.dx + x, s.dz + z, 4, 5, 40, 90, 6, 9, .35); }); },
        buoc(s, dt) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 6) : 4 + (t - b.layDa) * 8, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) C.hut(s, 50, '#8efad4', dt); },
        dat(s) { const x = s.dx, y = s.dz * K; if (!s.no) return C.vung(C.D.tron(x, y, b.r * O), s.t / b.layDa, .8); const a = kep((s.het - s.t) * 4, 0, 1); C.elip(x, y + 2, 38, 3, '#8efad4', .9 * a); CHO.forEach(([i, j], n) => { const [p, q] = CHO[[3, 2, 1, 0][n]]; C.tuyen(x + i, y + j * K, x + p, y + q * K, 2, '#8efad4', .6 * a); }); },
        dung(s, ds) { const u = kep((s.t - b.layDa + .14) / .14, 0, 1), a = kep((s.het - s.t) * 4, 0, 1); if (u > 0) CHO.forEach(([x, z], i) => ds.push({ y: (s.dz + z) * K, ve: () => dungKiem(s.dx + x, (s.dz + z) * K - 240 * (1 - u), a, 1.7, (x < 0 ? -1 : 1) * .3) })); },
        sang(s) { if (s.no) { const v = (s.t - b.layDa) / .22; if (v < 1) C.quang(s.dx, s.dz * K - 20, 90, '#8efad4', 1 - v); } },
        den: s => s.no ? [[s.dx, s.dz * K - 20, 150, '#8efad4', .7 * kep((s.het - s.t) * 3, 0, 1)]] : [],
        hinhNut(q) { q.fillStyle = '#10241f'; q.beginPath(); q.ellipse(24, 38, 17, 6, 0, 0, 7); q.fill(); q.strokeStyle = '#8efad4'; q.lineWidth = 2; q.stroke(); for (const [x, y, a] of [[12, 21, 1.2], [36, 21, 1.94], [24, 26, 1.57]]) kiem(q, 'truoc', x, y, a, 1, 1.05); },
      };
    },

    quyKiem(k, b) { // gọi kiếm ghim trên người địch bay về, nổ hết dấu kiếm
      const { O, K } = C, st = k.nhan * D.quyDoi.st;
      return { hoi: k.hoi, tay: b.layDa + .2, het: b.layDa + .8, ngam: { h: 'tron', r: b.r * O, xa: b.tam * O }, thieu: thieu(k),
        vao(s) {
          khi(s, k); const f = tiep(s, k); s.muc = C.LOC.tron(s.dx, s.dz, b.r * O).sort((p, q) => soKiem(q) - soKiem(p) || C.xa(p, s.dx, s.dz) - C.xa(q, s.dx, s.dz))[0]; s.co = 0;
          s.moc(b.layDa, () => { const d = s.muc; if (!d || !con(d)) return; const c = s.co = soKiem(d); d.kiemAn = null; s.no = [d.x, C.zz(d)]; chem(s, d, (st + b.moiDau * c) * f, { goc: s.a + PI, day: c * 5, r: 50 + c * 12, khung: .03 + c * .012, rung: 2 + c * 1.6, lon: c > 2 }); C.toe(...s.no, 50, 8 + c * 6, TOE, s.a + PI, 1.2, 300 + c * 70); s.v = Array.from({ length: c + 1 }, (_, i) => ({ l: (i - c / 2) * 34, t: i * .03 })); });
        },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 6) : 5 + (t - b.layDa) * 8, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) C.hut(s, 56, '#8efad4', dt, 70); },
        dat(s) { const m = s.muc, x = m && !s.no ? m.x : s.dx, y = m && !s.no ? m.y : s.dz * K, u = s.t / b.layDa; if (u < 1) { C.elip(x, y, 14 + (1 - u) * 60, 3, '#2fd49c', .9); C.elip(x, y, 14, 2, '#d8fff0', u); } else if (s.no) { const v = kep((s.t - b.layDa) / .4, 0, 1); C.elip(s.no[0], s.no[1] * K, 20 + (30 + s.co * 12) * C.ez(v), 4, '#8efad4', 1 - v); } },
        sang(s) {
          const m = s.muc, u = s.t / b.layDa; if (m && u < 1) { for (let i = 0; i < Math.max(1, soKiem(m)); i++) { const a = i * 1.26 + .4 + Math.sin(s.t * 60) * .04 * u; kiem(C.g, 'truoc', m.x + Math.cos(a) * 22, m.y - 50 + Math.sin(a) * 22, a + PI, u, 1.5); kiem(C.g, 'sang', m.x + Math.cos(a) * 22, m.y - 50 + Math.sin(a) * 22, a + PI, u, 1.5); } C.quang(m.x, m.y - 48, 30 + 40 * u, '#2fd49c', .6 * u); }
          if (!s.no) return; const x1 = s.n.x, y1 = s.n.y - 56, x0 = s.no[0], y0 = s.no[1] * K - 48; for (const v of s.v) { const p = kep((s.t - b.layDa - v.t) / .3, 0, 1); if (p >= 1) continue; const cho = p => [lan(x0, x1, p), lan(y0, y1, p) + Math.sin(p * PI) * v.l], [x, y] = cho(p), [i, j] = cho(Math.max(0, p - .14)); C.tuyen(i, j, x, y, 6, '#2fd49c', .6); kiem(C.g, 'truoc', x, y, Math.atan2(y - j, x - i || .1), 1, 1.7); kiem(C.g, 'sang', x, y, Math.atan2(y - j, x - i || .1), 1, 1.7); } const v = (s.t - b.layDa) / .22; if (v < 1) C.quang(x0, y0, 60 + s.co * 22, '#8efad4', 1 - v);
        },
        den: s => s.no ? [[s.no[0], s.no[1] * K - 40, 120 + s.co * 30, '#8efad4', kep(1 - (s.t - b.layDa) * 2, 0, 1)]] : [],
        hinhNut(q) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; kiem(q, 'truoc', 24 + Math.cos(a) * 14, 24 + Math.sin(a) * 14, a + PI, 1, .85); } tron(q, 24, 24, 5, '#0f5a48', '#8efad4', '#ffffff'); },
      };
    },

    truongHong(k, b) { // cầu vồng kiếm quang xuyên cả đường
      const { O, K } = C, DAI = b.tam * O, R = 30, st = k.nhan * D.quyDoi.st;
      return { hoi: k.hoi, tay: b.layDa + .35, het: b.layDa + .7, ngam: { h: 'duong', dai: DAI, rong: R }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); s.moc(b.layDa, () => { s.no = 1; C.lac(8); C.buiVong(s.n.x, s.n.y / K, 20, 14, 100, 200, 8, 14, .5); for (let u = 60; u < DAI; u += 34) C.bui(...C.at(s, u, C.rand(-20, 20)), s.a + (Math.random() < .5 ? 1.4 : -1.4), C.rand(80, 170), C.rand(9, 14), .5); for (const d of C.LOC.duong(s, DAI, R)) { cam(d); chem(s, d, st * f, { day: 22, khung: .06, rung: 6, r: 74 }); } }); },
        buoc(s, dt) { const t = s.t; s.nv('dam', t < b.layDa ? Math.min(1, t * 4) : 3 + (t - b.layDa) * 5, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) C.hut(s, 48, '#8efad4', dt, 110); },
        toi: s => .25 * kep(s.t / .3, 0, 1) * kep((b.layDa + .3 - s.t) * 4, 0, 1),
        dat(s) { if (!s.no) C.vung(C.D.duong(s.x, s.y, DAI, R, s.a), s.t / b.layDa, .85); },
        sang(s) { const [x, z] = C.at(s, 40), y = z * K - 46, u = s.t / b.layDa; if (!s.no) { C.quang(x, y, 20 + 50 * u, '#8efad4', .9); C.quang(x, y, 10 + 16 * u, '#ffffff', 1); return; } const v = s.t - b.layDa, dai = C.ez(v / .1), a = 1 - kep((v - .2) / .4, 0, 1), [X, Z] = C.at(s, lan(40, DAI, dai)), Y = Z * K - 46; for (const [m, w, al] of [['#168a68', 54, .4], ['#2fd49c', 38, .6], ['#8efad4', 24, .9], ['#ffffff', 11, 1]]) C.tuyen(x, y, X, Y, Math.max(1, w * a), m, al * a, 6); for (let i = 0; i < 3; i++) { const p = (v * 3 + i / 3) % 1; if (p < dai) kiem(C.g, 'sang', lan(x, X, p), lan(y, Y, p), dGoc(s.a), a, 2.4); } C.quang(X, Y, 90, '#8efad4', a); },
        den: s => [.2, .5, .8].map(u => { const [x, z] = C.at(s, DAI * u); return [x, z * K - 40, 220, '#8efad4', s.no ? kep((s.het - s.t) * 2, 0, .9) : 0]; }),
        hinhNut(q) { for (const [m, w] of [['#0f5a48', 17], ['#2fd49c', 12], ['#8efad4', 7], ['#ffffff', 3]]) { q.strokeStyle = m; q.lineWidth = w; q.beginPath(); q.moveTo(5, 41); q.lineTo(43, 7); q.stroke(); } },
      };
    },

    vanDiep(k, b) { // bảy thanh kiếm nhỏ toả hình quạt
      const { O, K } = C, V = 760, DAI = b.tam * O, st = k.nhan * D.quyDoi.st / k.so;
      return { hoi: k.hoi, tay: b.layDa + .2, het: b.layDa + DAI / V + .2, ngam: { h: 'quat', r: DAI, nua: b.goc }, thieu: thieu(k),
        vao(s) { khi(s, k); s.f = tiep(s, k); s.v = Array.from({ length: k.so }, (_, i) => ({ a: s.a + (i / (k.so - 1) * 2 - 1) * b.goc * .92, d: 30, ban: b.layDa + Math.abs(i - (k.so - 1) / 2) * .018 })); s.moc(b.layDa, () => { C.lac(3); C.bui(s.n.x, s.n.y / K, s.a + PI, 150, 11, .4); }); },
        cho: (s, v) => [s.x + Math.cos(v.a) * v.d, s.z + Math.sin(v.a) * v.d],
        buoc(s, dt) { const t = s.t; s.nv('danh3', t < b.layDa ? 1 + t * 5 : 3 + (t - b.layDa) * 8, t < b.layDa ? '#c8ffe8' : 0); for (const v of s.v) { if (t < v.ban || v.xong) continue; v.d += V * dt; const p = this.cho(s, v), d = trungAi(...p, 22); if (d) { v.xong = 1; if (!s.gieo?.has(d)) { (s.gieo ||= new Set()).add(d); cam(d); } chem(s, d, st * s.f, { goc: v.a, day: 4, khung: 0, rung: 2, r: 40 }, 5); } else if (v.d > DAI) { v.xong = 1; C.toe(...p, 44, 3, TOE, v.a, .5, 160); } } },
        dat(s) { if (s.t < b.layDa) C.vung(C.D.quat(s.x, s.y, DAI, s.a, b.goc), s.t / b.layDa, .8); },
        dung(s, ds) { const u = kep(s.t / b.layDa, 0, 1); for (const v of s.v) if (!v.xong) { const [x, z] = this.cho(s, s.t < v.ban ? { a: v.a, d: 36 * u } : v); ds.push({ y: z * K, ve: () => kiem(C.g, 'truoc', x, z * K - 46, dGoc(v.a), u, 1.5) }); } },
        sang(s) { for (const v of s.v) if (!v.xong && s.t >= v.ban) { const [x, z] = this.cho(s, v), [i, j] = this.cho(s, { a: v.a, d: Math.max(30, v.d - 70) }); C.tuyen(i, j * K - 46, x, z * K - 46, 5, '#2fd49c', .55); C.tuyen(lan(i, x, .5), lan(j, z, .5) * K - 46, x, z * K - 46, 2, '#ffffff', .8); kiem(C.g, 'sang', x, z * K - 46, dGoc(v.a), .8, 1.5); } },
        den: s => [[s.x + s.c * 90, s.y - 30 + s.s * 45, 200, '#8efad4', kep((s.het - s.t) * 2, 0, .7)]],
        hinhNut(q) { for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .5; kiem(q, 'truoc', 24 + Math.cos(a) * 21, 42 + Math.sin(a) * 25, a, 1, .95); } },
      };
    },

    suongHoa(k, b) { // kiếm khí sương lạnh hình quạt, làm chậm
      const { O, K } = C, DAI = b.tam * O, st = k.nhan * D.quyDoi.st;
      return { hoi: k.hoi, tay: b.layDa + .25, het: b.layDa + 1.1, ngam: { h: 'quat', r: DAI, nua: b.goc },
        vao(s) { khi(s, k); const f = tiep(s, k); s.gai = Array.from({ length: 20 }, (_, i) => { const u = .22 + i / 20 * .74, a = s.a + C.rand(-.9, .9) * b.goc, r = DAI * u; return { x: s.x + Math.cos(a) * r, z: s.z + Math.sin(a) * r, t: b.layDa + u * .2, h: C.rand(20, 42), w: C.rand(5, 9), n: Math.cos(a) * .4 }; }); s.moc(b.layDa + .08, () => { C.lac(4); for (const d of C.LOC.quat(s, DAI, b.goc)) { cam(d); d.cham = Math.max(d.cham || 0, b.cham); chem(s, d, st * f, { goc: Math.atan2(C.zz(d) - s.z, d.x - s.x), day: 14, khung: .04, rung: 4, r: 56, cs: BANG, mau: '#c8f0ff' }); } }); },
        buoc(s, dt) { const t = s.t; s.nv('danh3', t < b.layDa ? 1 + t * 5 : 3 + (t - b.layDa) * 8, t < b.layDa ? '#d8f4ff' : 0); if (t > b.layDa && t < b.layDa + .5 && Math.random() < dt * 70) { const a = s.a + C.rand(-1, 1) * b.goc, r = C.rand(40, DAI); C.them({ loai: 'dom', x: s.x + Math.cos(a) * r, z: s.z + Math.sin(a) * r, h: C.rand(5, 60), vh: C.rand(-10, 40), mau: Math.random() < .5 ? '#d8f4ff' : '#8fd8ff', c: 2, doi: .7 }); } },
        dat(s) { if (s.t < b.layDa) return C.vung(C.D.quat(s.x, s.y, DAI, s.a, b.goc), s.t / b.layDa, .8); C.g.globalAlpha = .3 * kep((s.het - s.t) * 2, 0, 1); C.g.fillStyle = '#a8e0f8'; C.D.quat(s.x, s.y, DAI, s.a, b.goc)(C.ez((s.t - b.layDa) / .2)); C.g.fill(); C.g.globalAlpha = 1; },
        dung(s, ds) { for (const v of s.gai) { const m = C.ez((s.t - v.t) / .1) * kep((s.het - s.t) * 4, 0, 1); if (s.t > v.t && m > .05) ds.push({ y: v.z * K, ve: () => gaiBang(v.x, v.z * K, v.h * m, v.w, v.n) }); } },
        sang(s) { const u = (s.t - b.layDa) / .28; if (u > 0 && u < 1) for (const [m, w] of [['#4a90c8', 12], ['#d8f4ff', 5]]) for (let i = -9; i <= 9; i++) { const a = s.a + i / 9 * b.goc, r = DAI * C.ez(u), x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r * K - 34; C.g.globalAlpha = 1 - u; C.g.fillStyle = m; const z = w * (1 - Math.abs(i) / 14); C.g.fillRect(Math.round(x - z / 2), Math.round(y - z), Math.round(z), Math.round(z * 2)); } C.g.globalAlpha = 1; },
        den: s => [[s.x + s.c * 90, s.y - 20 + s.s * 45, 220, '#8fd8ff', s.t > b.layDa ? kep((s.het - s.t) * 1.5, 0, .8) : .2]],
        hinhNut(q) { for (const [x, h, w, n] of [[9, 20, 4, -.3], [39, 20, 4, .3], [17, 28, 5, -.12], [32, 28, 5, .12]]) gaiBang(x, 45, h, w, n, q); kiem(q, 'truoc', 24, 19, -PI / 2, 1, 1.4); },
      };
    },

    kiemVu(k, b) { // mưa kiếm rơi rải rác trong vùng
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st / k.so, N = 18, ROI = .2;
      return { hoi: k.hoi, tay: b.layDa + .2, het: b.layDa + b.lau + .7, ngam: { h: 'tron', r: R, xa: b.tam * O }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); s.v = Array.from({ length: N }, (_, i) => { const a = i * 2.4, r = R * .92 * Math.sqrt(((i * 7) % N + .5) / N); return { x: s.dx + Math.cos(a) * r, z: s.dz + Math.sin(a) * r, t: b.layDa + i / N * b.lau, n: C.rand(-.25, .25) }; }); for (const v of s.v) s.moc(v.t, () => { C.buiVong(v.x, v.z, 4, 5, 40, 110, 6, 10, .35); C.toe(v.x, v.z, 8, 4, TOE, 0, 3.14, 220); }); for (let i = 0; i < k.so; i++) s.moc(b.layDa + .06 + i * b.lau / k.so, () => { C.lac(2); for (const d of C.LOC.tron(s.dx, s.dz, R)) { if (i % 2 === 0) cam(d); chem(s, d, st * f, { day: 0, khung: 0, rung: 1, r: 40 }, 5); } }); },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 5) : 5 + (t - b.layDa) * 7, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) C.hut(s, 70, '#8efad4', dt, 80); },
        dat(s) { const x = s.dx, y = s.dz * K; if (s.t < b.layDa) return C.vung(C.D.tron(x, y, R), s.t / b.layDa, .85); C.elip(x, y, R, 3, '#8efad4', .8 * kep((s.het - s.t) * 2, 0, 1)); },
        dung(s, ds) { const a = kep((s.het - s.t) * 3, 0, 1); for (const v of s.v) { const u = (s.t - v.t + ROI) / ROI; if (u > 0) ds.push({ y: v.z * K, ve: () => dungKiem(v.x + v.n * 200 * (1 - kep(u, 0, 1)), v.z * K - 380 * (1 - kep(u, 0, 1)), a, 1.7, v.n) }); } },
        sang(s) { for (const v of s.v) { const u = (s.t - v.t + ROI) / ROI; if (u > 0 && u < 1) { const y = v.z * K - 380 * (1 - u), x = v.x + v.n * 200 * (1 - u); C.tuyen(x + v.n * 60, y - 130, x, y - 20, 6, '#2fd49c', .55); C.tuyen(x + v.n * 30, y - 80, x, y - 20, 2, '#ffffff', .8); } else if (u >= 1 && u < 1.8) C.quang(v.x, v.z * K - 10, 40, '#8efad4', (1.8 - u)); } },
        den: s => [[s.dx, s.dz * K - 20, 280, '#8efad4', s.t < b.layDa ? .3 : kep((s.het - s.t) * 1.4, 0, .85)]],
        hinhNut(q) { for (const [x, y] of [[11, 14], [36, 11], [24, 22], [13, 35], [37, 33]]) { q.fillStyle = '#2fd49c88'; q.fillRect(x - 1, y - 17, 3, 8); kiem(q, 'truoc', x, y, PI / 2, 1, .95); } },
      };
    },

    diaKiem(k, b) { // ba bụi kiếm đâm từ đất lên, lần lượt theo hướng đánh
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st / k.so, CACH = .2;
      return { hoi: k.hoi, tay: b.layDa + .3, het: b.layDa + k.so * CACH + .8, ngam: { h: 'tron', r: R * 2, xa: b.tam * O }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); s.bui = Array.from({ length: k.so }, (_, i) => { const u = (i - (k.so - 1) / 2) * b.cach * O; return { x: s.dx + s.c * u, z: s.dz + s.s * u, t: b.layDa + i * CACH, v: Array.from({ length: 7 }, (_, j) => { const a = j * TAU / 6, r = j === 6 ? 0 : R * .6; return [Math.cos(a) * r, Math.sin(a) * r, j === 6 ? 2.6 : 1.8, j === 6 ? 0 : Math.cos(a) * .35]; }) }; }); for (const g of s.bui) s.moc(g.t, () => { g.no = 1; C.lac(5); C.nut(g.x, g.z, 42, '#8efad4'); C.buiVong(g.x, g.z, 12, 12, 90, 190, 8, 13, .45); for (let i = 0; i < 9; i++) C.da(g.x, g.z, C.rand(0, TAU), C.rand(50, 160), C.rand(180, 340), 2 + i % 3); for (const d of C.LOC.tron(g.x, g.z, R)) { cam(d); chem(s, d, st * f, { day: 6, khung: .03, rung: 4, r: 54 }); } }); },
        buoc(s, dt) { const t = s.t; s.nv('danh3', t < b.layDa ? 1 + t * 3 : 3 + (t - b.layDa) * 7, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) C.hut(s, 20, '#8efad4', dt); },
        dat(s) { for (const g of s.bui) if (!g.no) C.vung(C.D.tron(g.x, g.z * K, R), kep(s.t / g.t, 0, 1), .75); else { const u = (s.t - g.t) / .35; if (u < 1) C.elip(g.x, g.z * K, R * C.ez(u), 4, '#d8fff0', 1 - u); } },
        dung(s, ds) { for (const g of s.bui) if (g.no) { const m = C.ez((s.t - g.t) / .1) * kep((g.t + .75 - s.t) * 6, 0, 1); if (m > .05) for (const [x, z, n, e] of g.v) ds.push({ y: (g.z + z) * K, ve: () => { const y = (g.z + z) * K, q = C.g, L = 34 * n * m; q.save(); q.beginPath(); q.rect(g.x + x - 80, y - 200, 160, 202); q.clip(); kiem(q, 'truoc', g.x + x + e * 20, y + 12 * n - L, -PI / 2 + e, 1, n); q.restore(); } }); } },
        sang(s) { for (const g of s.bui) if (g.no) { const u = (s.t - g.t) / .25; if (u < 1) { C.quang(g.x, g.z * K - 30, 100, '#8efad4', 1 - u); C.tuyen(g.x, g.z * K - 120, g.x, g.z * K, 14 * (1 - u), '#d8fff0', 1 - u); } } },
        den: s => [[s.dx, s.dz * K - 20, 280, '#8efad4', s.t < b.layDa ? .25 : kep((s.het - s.t) * 1.5, 0, .8)]],
        hinhNut(q) { q.fillStyle = '#3a3448'; q.fillRect(4, 38, 40, 6); q.fillStyle = '#7a7490'; q.fillRect(4, 38, 40, 2); for (const [x, y, a, n] of [[12, 24, -1.8, 1.1], [36, 24, -1.34, 1.1], [24, 20, -PI / 2, 1.5]]) kiem(q, 'truoc', x, y, a, 1, n); },
      };
    },

    tuTuong(k, b) { // bốn thanh kiếm cắm bốn góc, kiếm khí cắt người đứng trong
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st / k.so, het = b.layDa + b.lau, GOC = [0, 1, 2, 3].map(i => i * PI / 2);
      return { hoi: k.hoi, tay: b.layDa + .15, het, ngam: { h: 'tron', r: R, xa: b.tam * O }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); s.tia = []; s.moc(b.layDa, () => { C.lac(6); for (const a of GOC) { const x = s.dx + Math.cos(a) * R, z = s.dz + Math.sin(a) * R; C.nut(x, z, 26, '#8efad4'); C.buiVong(x, z, 8, 8, 60, 130, 7, 12, .4); } }); for (let i = 0; i < k.so; i++) s.moc(b.layDa + .2 + i * (b.lau - .7) / (k.so - 1), () => { const a = C.rand(0, TAU); s.tia.push([a, a + PI + C.rand(-.7, .7), s.t], [a + 1.6, a + PI + 1.6 + C.rand(-.7, .7), s.t + .05]); for (const d of C.LOC.tron(s.dx, s.dz, R)) { if (i % 2 === 0) cam(d); chem(s, d, st * f, { day: 0, khung: 0, rung: 1, r: 36 }, 5); } }); },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 5) : 5 + (t - b.layDa) * 8, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) return C.hut(s, 50, '#8efad4', dt); if (t < het - .3) for (const d of C.LOC.tron(s.dx, s.dz, R)) d.cham = Math.max(d.cham || 0, .15); },
        dat(s) { const x = s.dx, y = s.dz * K; if (s.t < b.layDa) return C.vung(C.D.tron(x, y, R), s.t / b.layDa, .85); const a = kep((het - s.t) * 3, 0, 1); C.g.globalAlpha = .16 * a; C.g.fillStyle = '#2fd49c'; C.D.tron(x, y, R)(1); C.g.fill(); C.g.globalAlpha = 1; C.elip(x, y, R, 3, '#8efad4', .85 * a); C.elip(x, y, R * .55, 2, '#2fd49c', .7 * a, 0, .6); GOC.forEach((q, i) => { const r = GOC[(i + 1) % 4]; C.tuyen(x + Math.cos(q) * R, y + Math.sin(q) * R * K, x + Math.cos(r) * R, y + Math.sin(r) * R * K, 2, '#8efad4', .7 * a); }); },
        dung(s, ds) { const u = kep((s.t - b.layDa + .16) / .16, 0, 1), a = kep((het - s.t) * 3, 0, 1); if (u > 0) for (const q of GOC) { const x = s.dx + Math.cos(q) * R, y = (s.dz + Math.sin(q) * R) * K; ds.push({ y, ve: () => cuKiem(C.g, x, y + 4 - 300 * (1 - u), 84, 11, a) }); } },
        sang(s) { for (const [p, q, t0] of s.tia) { const u = (s.t - t0) / .22; if (u < 0 || u > 1) continue; const x0 = s.dx + Math.cos(p) * R, y0 = (s.dz + Math.sin(p) * R) * K - 34, x1 = s.dx + Math.cos(q) * R, y1 = (s.dz + Math.sin(q) * R) * K - 34, e = C.ez(u * 2.5); for (const [m, w] of [['#2fd49c', 8], ['#ffffff', 3]]) C.tuyen(lan(x0, x1, u * .6), lan(y0, y1, u * .6), lan(x0, x1, e), lan(y0, y1, e), w * (1 - u), m, 1 - u * .5); } },
        den: s => [[s.dx, s.dz * K - 20, 260, '#8efad4', s.t < b.layDa ? .25 : .7 * kep((het - s.t) * 2, 0, 1)]],
        hinhNut(q) { q.strokeStyle = '#2fd49c'; q.lineWidth = 2; q.strokeRect(11, 17, 26, 20); q.beginPath(); q.moveTo(11, 37); q.lineTo(37, 17); q.stroke(); for (const [x, y] of [[11, 20], [37, 20], [11, 41], [37, 41]]) cuKiem(q, x, y, 20, 4, 1); },
      };
    },

    kiemLuan(k, b) { // vòng kiếm quay quanh mình rồi bung ra
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st / k.so, LAU = .55, N = 10;
      return { hoi: k.hoi, tay: b.layDa + LAU, het: b.layDa + LAU + .25, ngam: { h: 'quanh', r: R },
        vao(s) { khi(s, k); const f = tiep(s, k); for (let i = 0; i < k.so; i++) s.moc(b.layDa + .08 + i * LAU / k.so, () => { const cuoi = i === k.so - 1; C.lac(cuoi ? 6 : 3); C.buiVong(s.n.x, s.n.y / K, 30, 12, 110, 230, 8, 13, .4); for (const d of C.LOC.tron(s.n.x, s.n.y / K, R)) { if (cuoi) cam(d); chem(s, d, st * f, { goc: Math.atan2(C.zz(d) - s.n.y / K, d.x - s.n.x), day: cuoi ? 1.3 * O : 4, khung: cuoi ? .05 : 0, rung: 3, r: 50 }); } }); },
        buoc(s, dt) { const t = s.t; s.nv('danh3', t < b.layDa ? 1 + t * 6 : 3 + (t * 9) % 4, t < b.layDa ? '#c8ffe8' : 0); },
        dat(s) { if (s.t < b.layDa + LAU) C.vung(C.D.tron(s.n.x, s.n.y, R), kep(s.t / b.layDa, 0, 1), .7); },
        ds(s, f) { const u = kep((s.t - b.layDa) / LAU, 0, 1), r = (26 + (R - 34) * C.ez(kep(s.t / b.layDa, 0, 1) * .55 + u * .6)), a = kep(s.t / .12, 0, 1) * kep((s.het - s.t) * 6, 0, 1), x0 = s.t * 6 + u * 9; for (let i = 0; i < N; i++) { const q = i / N * TAU + x0; f(s.n.x + Math.cos(q) * r, s.n.y + Math.sin(q) * r * K, q, a, r); } },
        dung(s, ds) { this.ds(s, (x, y, q, a) => ds.push({ y, ve: () => kiem(C.g, 'truoc', x, y - 40, Math.atan2(Math.cos(q) * K, -Math.sin(q)), a, 1.9) })); },
        sang(s) { this.ds(s, (x, y, q, a, r) => { for (let j = 1; j < 6; j++) { const e = q - j * .08, w = 9 - j * 1.5; C.g.globalAlpha = a * (.8 - j * .12); C.g.fillStyle = j < 3 ? '#8efad4' : '#2fd49c'; C.g.fillRect(Math.round(s.n.x + Math.cos(e) * r - w / 2), Math.round(s.n.y + Math.sin(e) * r * K - 40 - w / 2), Math.round(w), Math.round(w)); } C.g.globalAlpha = 1; kiem(C.g, 'sang', x, y - 40, Math.atan2(Math.cos(q) * K, -Math.sin(q)), a * .7, 1.9); }); },
        den: s => [[s.n.x, s.n.y - 30, 240, '#8efad4', kep((s.het - s.t) * 3, 0, .8)]],
        hinhNut(q) { q.strokeStyle = '#2fd49c'; q.lineWidth = 3; q.beginPath(); q.arc(24, 24, 15, 0, 7); q.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; kiem(q, 'truoc', 24 + Math.cos(a) * 15, 24 + Math.sin(a) * 15, a + PI / 2, 1, .8); } },
      };
    },

    kiemTam(k, b) { // đốt máu nuôi Kiếm Tâm, chiêu kiếm sau mạnh hơn
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st / k.so;
      return { hoi: k.hoi, tay: b.layDa + .3, het: b.layDa + .8, ngam: { h: 'quanh', r: R },
        vao(s) { s.moc(b.layDa, () => { const { n } = s; khi(s, k); n.mau = Math.max(1, n.mau - b.mau); n.tiep = { he: k.he, nhan: b.keTiep, het: C.gio + b.hanKe }; C.bao(n, `-${b.mau} máu, chiêu kế gấp ${b.keTiep}`, '#ffb0a0', 26); C.nut(n.x, n.y / K, 60, '#ff8a7a'); }); for (let i = 0; i < k.so; i++) s.moc(b.layDa + i * .2, () => { s.dx = s.n.x; s.dz = s.n.y / K; s.no = s.t; C.lac(5); C.buiVong(s.dx, s.dz, 20, 16, 130, 260, 8, 14, .45); for (const d of C.LOC.tron(s.dx, s.dz, R)) chem(s, d, st, { goc: Math.atan2(C.zz(d) - s.dz, d.x - s.dx), day: 12, khung: .03, rung: 4 }); }); },
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2, t * 5) : 5 + (t - b.layDa) * 8, t < b.layDa ? '#ff8a7a' : '#c8ffe8'); if (t < b.layDa) C.hut(s, 56, Math.random() < .5 ? '#ff6a5a' : '#8efad4', dt, 120); },
        dat(s) { if (s.t < b.layDa) return C.vung(C.D.tron(s.n.x, s.n.y, R), s.t / b.layDa, .8); const u = (s.t - s.no) / .3; if (u < 1) { C.elip(s.dx, s.dz * K, R * C.ez(u), 5, '#8efad4', 1 - u); C.elip(s.dx, s.dz * K, R * C.ez(u) * .75, 3, '#ff8a7a', 1 - u); } },
        sang(s) { const x = s.n.x, y = s.n.y - 56, u = kep(s.t / b.layDa, 0, 1), a = kep((s.het - s.t) * 3, 0, 1); C.quang(x, y, 30 + 60 * u, s.no ? '#8efad4' : '#ff6a5a', .7 * a); kiem(C.g, 'truoc', x, y - 60 - 10 * u, -PI / 2, u * a, 2.6); kiem(C.g, 'sang', x, y - 60 - 10 * u, -PI / 2, u * a, 2.6); },
        den: s => [[s.n.x, s.n.y - 40, 230, s.no ? '#8efad4' : '#ff8a7a', kep((s.het - s.t) * 2, 0, .85)]],
        hinhNut(q) { q.fillStyle = '#7a1420'; q.beginPath(); q.moveTo(24, 43); q.lineTo(5, 22); q.arc(14.5, 15, 10, 2.6, 6); q.arc(33.5, 15, 10, 3.4, 7); q.closePath(); q.fill(); q.fillStyle = '#e0523c'; q.beginPath(); q.moveTo(24, 38); q.lineTo(9, 21); q.arc(15, 16, 7, 2.6, 6); q.arc(33, 16, 7, 3.4, 7); q.closePath(); q.fill(); kiem(q, 'truoc', 24, 24, -PI / 2, 1, 1.5); },
      };
    },

    phucKiem(k, b) { // kiếm trận chôn dưới đất, có kẻ bước vào thì bật lên
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st, VI = Array.from({ length: 9 }, (_, i) => { const a = i * TAU / 8; return i === 8 ? [0, 0] : [Math.cos(a) * R * .62, Math.sin(a) * R * .62]; });
      return { hoi: k.hoi, tay: b.layDa + .15, het: b.layDa + b.lau, ngam: { h: 'tron', r: R, xa: b.tam * O }, thieu: thieu(k),
        vao(s) { khi(s, k); s.f = tiep(s, k); if (this.cu && !this.cu.no) this.cu.het = 0; this.cu = s; s.moc(b.layDa, () => C.buiVong(s.dx, s.dz, 20, 10, 40, 90, 6, 10, .4)); },
        buoc(s) { const t = s.t; s.nv('dam', t < b.layDa ? 1 + t * 6 : 3 + (t - b.layDa) * 9); if (t < b.layDa + .5 || s.no || !trungAi(s.dx, s.dz, .9 * O)) return; s.no = t; s.het = t + .9; C.lac(6); C.nut(s.dx, s.dz, 56, '#8efad4'); C.buiVong(s.dx, s.dz, 20, 16, 110, 230, 8, 14, .5); for (const d of C.LOC.tron(s.dx, s.dz, R)) { cam(d, 3); chem(s, d, st * s.f, { goc: Math.atan2(C.zz(d) - s.dz, d.x - s.dx), day: 10, khung: .06, rung: 5, r: 66 }); } },
        dat(s) { const x = s.dx, y = s.dz * K; if (s.t < b.layDa) return C.vung(C.D.tron(x, y, R), s.t / b.layDa, .8); if (s.no) { const u = (s.t - s.no) / .4; if (u < 1) C.elip(x, y, R * C.ez(u), 4, '#8efad4', 1 - u); return; } C.elip(x, y, .9 * O, 2, '#2fd49c', .45 + .25 * Math.sin(s.t * 4), 0, .6); for (const [i, j] of VI) { C.g.globalAlpha = .55 + .2 * Math.sin(s.t * 4 + i); C.g.fillStyle = '#8efad4'; C.g.fillRect(Math.round(x + i * .8) - 1, Math.round(y + j * .8 * K) - 5, 3, 6); } C.g.globalAlpha = 1; },
        dung(s, ds) { if (!s.no) return; const u = s.t - s.no, m = C.ez(u / .1), a = kep((.9 - u) * 3, 0, 1); for (const [i, j] of VI) { const y = (s.dz + j) * K; ds.push({ y, ve: () => { const q = C.g; q.save(); q.beginPath(); q.rect(s.dx + i - 60, y - 260, 120, 262); q.clip(); kiem(q, 'truoc', s.dx + i, y + 24 - 62 * m - u * 40, -PI / 2, a, 2); q.restore(); } }); } },
        sang(s) { if (s.no) { const u = (s.t - s.no) / .25; if (u < 1) C.quang(s.dx, s.dz * K - 30, 150, '#8efad4', 1 - u); } },
        den: s => s.t > b.layDa ? [[s.dx, s.dz * K - 10, s.no ? 220 : 60, '#8efad4', .5]] : [],
        hinhNut(q) { q.fillStyle = '#10241f'; q.beginPath(); q.ellipse(24, 34, 20, 9, 0, 0, 7); q.fill(); q.strokeStyle = '#2fd49c'; q.lineWidth = 2; q.setLineDash([4, 3]); q.stroke(); q.setLineDash([]); for (const [x, y] of [[13, 25], [35, 25], [24, 21]]) kiem(q, 'truoc', x, y, -PI / 2, 1, 1); },
      };
    },

    kiemLinh(k, b) { // kiếm linh đứng tại chỗ, tự bắn kiếm khí
      const { O, K } = C, st = k.nhan * D.quyDoi.st / k.so, het = b.layDa + b.lau;
      return { hoi: k.hoi, tay: b.layDa + .15, het, ngam: { h: 'tron', r: .8 * O, xa: b.tam * O }, thieu: thieu(k),
        vao(s) { khi(s, k); s.f = tiep(s, k); s.con = k.so; s.ke = b.layDa + .5; s.tia = []; s.moc(b.layDa, () => { C.lac(3); C.buiVong(s.dx, s.dz, 12, 10, 60, 130, 7, 11, .4); }); },
        buoc(s) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 7) : 4 + (t - b.layDa) * 8, t < b.layDa ? '#c8ffe8' : 0); if (t < s.ke || !s.con || t > het - .4) return; const d = trungAi(s.dx, s.dz, b.ban * O); if (!d) return; s.ke = t + (b.lau - 1) / k.so; s.con--; const a = Math.atan2(C.zz(d) - s.dz, d.x - s.dx); s.tia.push([d.x, d.y - 48, t]); if (s.con % 2) cam(d); chem(s, d, st * s.f, { goc: a, day: 4, khung: 0, rung: 2, r: 42 }, 6); },
        dat(s) { const x = s.dx, y = s.dz * K; if (s.t < b.layDa) return C.vung(C.D.tron(x, y, .8 * O), s.t / b.layDa, .8); const a = kep((het - s.t) * 3, 0, 1); C.elip(x, y, 30, 3, '#8efad4', .85 * a); C.elip(x, y, 20 + 4 * Math.sin(s.t * 5), 2, '#2fd49c', .7 * a, 0, .6); C.elip(x, y, b.ban * O, 2, '#2fd49c', .25 * a, 0, .5); },
        dung(s, ds) { if (s.t < b.layDa) return; const a = kep((s.t - b.layDa) * 5, 0, 1) * kep((het - s.t) * 3, 0, 1); ds.push({ y: s.dz * K, ve: () => cuKiem(C.g, s.dx, s.dz * K - 12 + Math.sin(s.t * 3) * 4, 92, 12, a) }); },
        sang(s) { if (s.t < b.layDa) return; const x = s.dx, y = s.dz * K - 62, a = kep((het - s.t) * 3, 0, 1); C.quang(x, y, 60, '#2fd49c', .5 * a); for (let i = 0; i < 3; i++) { const q = i / 3 * TAU + s.t * 2.4; kiem(C.g, 'sang', x + Math.cos(q) * 32, y + Math.sin(q) * 14, -PI / 2, .7 * a, 1); } for (const [i, j, t0] of s.tia) { const u = (s.t - t0) / .2; if (u > 1) continue; for (const [m, w] of [['#2fd49c', 11], ['#8efad4', 6], ['#ffffff', 3]]) C.tuyen(lan(x, i, u * .7), lan(y, j, u * .7), i, j, w * (1 - u), m, 1 - u * .5); } },
        den: s => s.t > b.layDa ? [[s.dx, s.dz * K - 40, 170, '#8efad4', .6 * kep((het - s.t) * 2, 0, 1)]] : [],
        hinhNut(q) { q.strokeStyle = '#2fd49c'; q.lineWidth = 2; q.beginPath(); q.ellipse(24, 39, 16, 6, 0, 0, 7); q.stroke(); cuKiem(q, 24, 40, 37, 7, 1); q.fillStyle = '#d8fff0'; for (const [x, y] of [[8, 15], [39, 12], [6, 28], [41, 26]]) q.fillRect(x, y, 3, 3); },
      };
    },

    kiemThuan(k, b) { // sáu thanh kiếm dựng quanh người đỡ đòn
      const { K } = C, het = b.layDa + b.lau, N = 6;
      return { hoi: k.hoi, tay: b.layDa + .2, het, ngam: { h: 'than' }, thieu: thieu(k),
        vao(s) { khi(s, k); s.moc(b.layDa, () => { s.kh = s.n.khien = { con: b.khien, het: C.gio + b.lau - .1 }; C.lac(3); C.bao(s.n, `Khiên ${b.khien}`, '#c8ffe8', 28); C.buiVong(s.n.x, s.n.y / K, 24, 12, 60, 130, 7, 11, .4); }); },
        buoc(s, dt) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 7) : 5, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) C.hut(s, 50, '#8efad4', dt); else if (s.n.khien !== s.kh && !s.vo) { s.vo = 1; s.het = Math.min(s.het, t + .25); } },
        dat(s) { if (s.t > b.layDa) C.elip(s.n.x, s.n.y, 46, 3, '#8efad4', .8 * kep((s.het - s.t) * 4, 0, 1)); },
        dung(s, ds) { const u = C.ez(s.t / b.layDa), sap = s.het - s.t < 1.2 && Math.floor(s.t * 8) % 2 ? .45 : 1, co = s.kh ? Math.ceil(N * s.kh.con / b.khien) : N; for (let i = 0; i < N; i++) { if (i >= co) continue; const a = i / N * TAU + s.t * 1.3, x = s.n.x + Math.cos(a) * 46, z = s.n.y / K + Math.sin(a) * 46; ds.push({ y: z * K, ve: () => { const y = z * K - 40 - 60 * (1 - u); kiem(C.g, 'truoc', x, y, PI / 2, u * sap * (Math.sin(a) > .3 ? .8 : 1) * kep((s.het - s.t) * 4, 0, 1), 2.1); } }); } },
        sang(s) { const v = (s.t - b.layDa) / .3; if (v > 0 && v < 1) C.quang(s.n.x, s.n.y - 46, 110, '#8efad4', 1 - v); },
        den: s => [[s.n.x, s.n.y - 40, 130, '#8efad4', .45 * kep((s.het - s.t) * 3, 0, 1)]],
        hinhNut(q) { q.fillStyle = '#0f5a48'; q.beginPath(); q.moveTo(24, 3); q.lineTo(42, 10); q.quadraticCurveTo(42, 34, 24, 45); q.quadraticCurveTo(6, 34, 6, 10); q.fill(); q.strokeStyle = '#8efad4'; q.lineWidth = 2; q.stroke(); for (const x of [14, 34]) kiem(q, 'truoc', x, 21, PI / 2, 1, .9); kiem(q, 'truoc', 24, 25, PI / 2, 1, 1.4); },
      };
    },

    kiemMinh(k, b) { // gỡ trạng thái xấu, đứng vững, thêm Kiếm Ý; hoiMau thì hồi máu dần
      const { K } = C, het = b.layDa + b.lau, hoi = b.hoiMau || 0, M = hoi ? ['#6af0a0', '#e8fff0'] : ['#8efad4', '#ffffff'];
      return { hoi: k.hoi, tay: b.layDa + .2, het, ngam: { h: 'than' }, thieu: thieu(k),
        vao(s) { khi(s, k); s.moc(b.layDa, () => { const { n } = s; if (!hoi) { n.vung = C.gio + b.lau; n.suc = Math.min(3, n.suc + 1); n.cham = n.khoaChan = n.doc = 0; C.bao(n, 'Kiếm tâm thông minh', '#c8ffe8', 26); } C.buiVong(n.x, n.y / K, 18, 12, 60, 130, 7, 11, .4); }); if (hoi) for (let i = 0; i < 5; i++) s.moc(b.layDa + .3 + i * (b.lau - .6) / 4, () => { const { n } = s; n.mau = Math.min(n.mauMax || 100, n.mau + hoi / 5); C.bao(n, `+${hoi / 5}`, '#8affb0', 26); }); },
        buoc(s, dt) { const t = s.t; s.nv('phep', t < b.layDa ? 1 + Math.min(2, t * 7) : 5, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) C.hut(s, 50, M[0], dt); else if (Math.random() < dt * 16) C.them({ loai: 'dom', x: s.n.x + C.rand(-28, 28), z: s.n.y / K + C.rand(-12, 12), h: 0, vh: C.rand(50, 120), can: .8, mau: M[Math.random() < .5 ? 0 : 1], c: 2, doi: .8 }); },
        dat(s) { if (s.t < b.layDa) return; const a = kep((het - s.t) * 3, 0, 1), { x, y } = s.n; C.elip(x, y, 40, 3, M[0], .8 * a); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + s.t * .8; C.tuyen(x + Math.cos(q) * 26, y + Math.sin(q) * 13, x + Math.cos(q) * 36, y + Math.sin(q) * 18, 2, M[0], .8 * a); } },
        dung(s, ds) { const u = C.ez(s.t / b.layDa), a = u * kep((het - s.t) * 3, 0, 1), { x, y } = s.n; if (hoi) for (let i = 0; i < 3; i++) { const q = i / 3 * TAU + s.t * 1.6, X = x + Math.cos(q) * 38, Y = y + Math.sin(q) * 19; ds.push({ y: Y, ve: () => kiem(C.g, 'truoc', X, Y - 44 + Math.sin(s.t * 3 + i) * 6, -PI / 2, a, 1.5) }); } else ds.push({ y: y - 2, ve: () => { for (const i of [-2, -1, 0, 1, 2]) kiem(C.g, 'truoc', x + Math.sin(i * .5) * 62 * u, y - 60 - Math.cos(i * .5) * 40 * u, -PI / 2 + i * .5, a, i ? 1.7 : 2.1); } }); },
        sang(s) { const a = kep((het - s.t) * 3, 0, 1); C.quang(s.n.x, s.n.y - 50, 66, M[0], .3 * a); },
        den: s => [[s.n.x, s.n.y - 40, 130, M[0], .5 * kep((het - s.t) * 3, 0, 1)]],
        hinhNut(q) { if (hoi) { for (const [x, y, a] of [[14, 31, -2.3], [34, 31, -.84], [24, 23, -PI / 2]]) { q.save(); q.translate(x, y); q.rotate(a); q.fillStyle = '#0f5a34'; q.beginPath(); q.ellipse(0, 0, 15, 7, 0, 0, 7); q.fill(); q.fillStyle = '#6af0a0'; q.beginPath(); q.ellipse(0, 0, 12, 4.5, 0, 0, 7); q.fill(); q.restore(); } kiem(q, 'truoc', 24, 22, -PI / 2, 1, 1.4); } else { for (const i of [-2, -1, 1, 2, 0]) kiem(q, 'truoc', 24 + Math.sin(i * .5) * 20, 36 - Math.cos(i * .5) * 18, -PI / 2 + i * .5, 1, i ? .9 : 1.2); tron(q, 24, 39, 5, '#0f5a48', '#8efad4', '#ffffff'); } },
      };
    },

    khaiThien(k, b) { // kiếm quang dựng lên trời rồi bổ xuống cả đường dài
      const { O, K } = C, DAI = b.tam * O, R = 46, st = k.nhan * D.quyDoi.st, BO = .13;
      return { hoi: k.hoi, tay: b.layDa + .5, het: b.layDa + 1.3, ngam: { h: 'duong', dai: DAI, rong: R }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); s.moc(b.layDa, () => { s.no = 1; C.lac(15); for (let u = 60; u < DAI; u += 50) { C.nut(...C.at(s, u, C.rand(-10, 10)), 46, '#8efad4'); C.buiVong(...C.at(s, u), 14, 9, 130, 300, 10, 18, .7); for (let i = 0; i < 4; i++) C.da(...C.at(s, u), C.rand(0, TAU), C.rand(60, 220), C.rand(220, 480), 2 + i % 4); } for (const d of C.LOC.duong(s, DAI, R)) { cam(d, 2); chem(s, d, st * .75 * f, { day: 1.2 * O, nga: 1, khung: .11, rung: 12, r: 100, lon: 1 }, 26); } }); for (let i = 1; i < k.so; i++) s.moc(b.layDa + .15 + i * .14, () => { for (const d of C.LOC.duong(s, DAI, R)) chem(s, d, st * .25 / (k.so - 1) * f, { day: 0, soCao: 96, khung: 0, rung: 2, r: 40 }, 6); }); },
        toi: s => .45 * kep(s.t / .3, 0, 1) * kep((b.layDa + .5 - s.t) * 3, 0, 1),
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2.5, t * 3) : 5 + (t - b.layDa) * 6, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) C.hut(s, 80, '#8efad4', dt, 130); },
        dat(s) { if (!s.no) return C.vung(C.D.duong(s.x, s.y, DAI, R, s.a), s.t / b.layDa, .9); const a = kep((s.het - s.t) * 1.6, 0, 1), [x, z] = C.at(s, 40), [X, Z] = C.at(s, DAI); for (const [m, w] of [['#07261f', 16], ['#2fd49c', 9], ['#ffffff', 3]]) C.tuyen(x, z * K, X, Z * K, w * a, m, .9 * a, 4); },
        dung(s, ds) { if (!s.no) return; const u = s.t - b.layDa; for (let i = 0; i < 12; i++) { const d = 70 + i * (DAI - 90) / 11, t0 = i * .025, m = C.ez((u - t0) / .1) * kep((1.1 - u) * 4, 0, 1), [x, z] = C.at(s, d, (i % 2 ? 1 : -1) * 26), y = z * K; if (u > t0 && m > .05) ds.push({ y, ve: () => { const q = C.g; q.save(); q.beginPath(); q.rect(x - 80, y - 200, 160, 202); q.clip(); kiem(q, 'truoc', x, y + 20 - 46 * m, -PI / 2 + (i % 2 ? .25 : -.25), 1, 2); q.restore(); } }); } },
        sang(s) { // lưỡi kiếm: dựng thẳng trên đầu, tới lúc bổ thì ngả theo hướng đánh
          const [X, Z] = C.at(s, DAI), v = kep((s.t - b.layDa + BO) / BO, 0, 1), cao = 420 * C.ez(s.t / (b.layDa * .75)), q = v * v, x0 = s.n.x + s.c * 44 * q, y0 = lan(s.n.y - 104, s.n.y + s.s * 44 * K - 10, q), x1 = lan(x0, X, q), y1 = lan(s.n.y - 104 - cao, Z * K - 6, q) - Math.sin(q * PI) * 120 * Math.abs(s.c), a = s.no ? 1 - kep((s.t - b.layDa - .1) / .35, 0, 1) : 1, w = 1 + .12 * Math.sin(s.t * 50); if (a <= 0) return;
          for (const [m, r, al] of [['#168a68', 62, .35], ['#2fd49c', 42, .6], ['#8efad4', 26, .9], ['#ffffff', 12, 1]]) { const n = 26; C.g.fillStyle = m; for (let i = 0; i < n; i++) { const p = i / n, e = p > .82 ? (1 - p) / .18 : p < .08 ? .5 + p * 6 : 1; C.tuyen(lan(x0, x1, p), lan(y0, y1, p), lan(x0, x1, p + 1 / n), lan(y0, y1, p + 1 / n), Math.max(1, r * e * a * w * kep(s.t * 3, .1, 1)), m, al * a, 8); } }
          C.quang(x0, y0, 90, '#8efad4', .8 * a); if (s.no) { const u = (s.t - b.layDa) / .3; if (u < 1) for (const p of [.3, .6, .95]) C.quang(...(([x, z]) => [x, z * K - 20])(C.at(s, DAI * p)), 170, '#8efad4', 1 - u); }
        },
        den: s => [[s.n.x, s.n.y - 60, 300, '#8efad4', kep(s.t * 1.5, 0, .8) * kep((s.het - s.t) * 2, 0, 1)], ...[.4, .8].map(u => { const [x, z] = C.at(s, DAI * u); return [x, z * K - 20, 280, '#8efad4', s.no ? kep((s.het - s.t) * 1.4, 0, .95) : 0]; })],
        hinhNut(q) { for (const [m, w] of [['#0f5a48', 15], ['#2fd49c', 10], ['#ffffff', 4]]) { q.fillStyle = m; q.beginPath(); q.moveTo(24 - w / 2, 40); q.lineTo(24 - w / 2, 10); q.lineTo(24, 1); q.lineTo(24 + w / 2, 10); q.lineTo(24 + w / 2, 40); q.fill(); } q.fillStyle = '#d8b060'; q.fillRect(11, 37, 26, 4); q.fillStyle = '#ffffff'; for (const [x, y] of [[8, 12], [38, 18], [7, 27], [40, 6]]) q.fillRect(x, y, 3, 3); },
      };
    },

    kiemVuc(k, b) { // lĩnh vực kiếm quanh chỗ đứng: hai vòng kiếm xoay, cuối cùng hội tụ
      const { O, K } = C, R = b.r * O, st = k.nhan * D.quyDoi.st, het = b.layDa + b.lau + .6, CUOI = b.layDa + b.lau;
      return { hoi: k.hoi, tay: b.layDa + .3, het, ngam: { h: 'quanh', r: R }, thieu: thieu(k),
        vao(s) { khi(s, k); const f = tiep(s, k); s.moc(b.layDa, () => { s.dx = s.n.x; s.dz = s.n.y / K; s.mo = 1; C.lac(8); C.buiVong(s.dx, s.dz, 40, 26, 170, 330, 10, 17, .6); }); for (let i = 0; i < k.so - 1; i++) s.moc(b.layDa + .25 + i * (b.lau - .5) / (k.so - 2), () => { for (const d of C.LOC.tron(s.dx, s.dz, R)) { if (i % 2 === 0) cam(d); chem(s, d, st * .55 / (k.so - 1) * f, { day: 0, khung: 0, rung: 1, r: 36 }, 5); } }); s.moc(CUOI, () => { s.no = 1; C.lac(13); C.nut(s.dx, s.dz, 110, '#8efad4'); C.buiVong(s.dx, s.dz, 40, 30, 230, 420, 12, 21, .7); C.toe(s.dx, s.dz, 40, 40, TOE, 0, 3.14, 700); for (const d of C.LOC.tron(s.dx, s.dz, R)) chem(s, d, st * .45 * f, { goc: Math.atan2(C.zz(d) - s.dz, d.x - s.dx), day: 1.2 * O, nga: 1, khung: .1, rung: 11, r: 90, lon: 1 }, 18); }); },
        toi: s => .4 * kep(s.t / .4, 0, 1) * kep((CUOI + .3 - s.t) * 3, 0, 1),
        buoc(s, dt) { const t = s.t; s.nv('tuyet', t < b.layDa ? 1 + Math.min(2.5, t * 3) : 5 + (t - b.layDa) * 7, t < b.layDa ? '#c8ffe8' : 0); if (t < b.layDa) return C.hut(s, 70, '#8efad4', dt, 110); if (!s.no) for (const d of C.LOC.tron(s.dx, s.dz, R)) d.cham = Math.max(d.cham || 0, .15); },
        dat(s) { const x = s.mo ? s.dx : s.n.x, y = s.mo ? s.dz * K : s.n.y; if (!s.mo) return C.vung(C.D.tron(x, y, R), s.t / b.layDa, .9); const a = kep((CUOI + .15 - s.t) * 4, 0, 1); C.g.globalAlpha = .22 * a; C.g.fillStyle = '#0f5a48'; C.D.tron(x, y, R)(1); C.g.fill(); C.g.globalAlpha = 1; for (const [r, d, m] of [[1, 4, '#8efad4'], [.93, 2, '#2fd49c'], [.5, 2, '#8efad4']]) C.elip(x, y, R * r, d, m, .85 * a); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU + s.t * .3, p = q + TAU * 3 / 8; C.tuyen(x + Math.cos(q) * R * .93, y + Math.sin(q) * R * .93 * K, x + Math.cos(p) * R * .93, y + Math.sin(p) * R * .93 * K, 2, '#2fd49c', .55 * a); } if (s.no) { const u = (s.t - CUOI) / .45; if (u < 1) C.elip(x, y, R * 1.15 * C.ez(u), 6, '#d8fff0', 1 - u); } },
        dung(s, ds) { if (!s.mo || s.no) return; const u = C.ez((s.t - b.layDa) / .3), hop = kep((s.t - CUOI + .28) / .28, 0, 1) ** 2; for (const [n, r, v, h] of [[14, .88, 1.5, 34], [8, .52, -2.2, 70]]) for (let i = 0; i < n; i++) { const q = i / n * TAU + (s.t - b.layDa) * v, x = s.dx + Math.cos(q) * R * r * u * (1 - hop), z = s.dz + Math.sin(q) * R * r * u * (1 - hop); ds.push({ y: z * K, ve: () => kiem(C.g, 'truoc', x, z * K - h, hop ? Math.atan2(-Math.sin(q) * K, -Math.cos(q)) : Math.atan2(Math.cos(q) * K * Math.sign(v), -Math.sin(q) * Math.sign(v)), u, 2) }); } },
        sang(s) { if (!s.mo) return; const x = s.dx, y = s.dz * K; if (!s.no) { for (let i = 0; i < 3; i++) { const p = (s.t * 2.2 + i / 3) % 1, a = Math.floor(s.t * 2.2 + i / 3) * 2.4 + i * 2, b1 = a + 2.6, e = C.ez(p * 2); for (const [m, w] of [['#2fd49c', 7], ['#ffffff', 2]]) C.tuyen(x + Math.cos(a) * R * .9, y + Math.sin(a) * R * .9 * K - 36, x + lan(Math.cos(a), Math.cos(b1), e) * R * .9, y + lan(Math.sin(a), Math.sin(b1), e) * R * .9 * K - 36, w * (1 - p), m, 1 - p); } C.quang(x, y - 30, 130, '#2fd49c', .25); } else { const u = (s.t - CUOI) / .3; if (u < 1) { C.quang(x, y - 40, 280, '#8efad4', 1 - u); C.tuyen(x, y - 420, x, y, 46 * (1 - u), '#8efad4', .8 * (1 - u), 6); C.tuyen(x, y - 420, x, y, 18 * (1 - u), '#ffffff', 1 - u, 6); } } },
        den: s => [[s.mo ? s.dx : s.n.x, (s.mo ? s.dz * K : s.n.y) - 30, 420, '#8efad4', s.mo ? .8 * kep((het - s.t) * 2, 0, 1) : .35]],
        hinhNut(q) { q.strokeStyle = '#2fd49c'; q.lineWidth = 2; for (const r of [20, 11]) { q.beginPath(); q.arc(24, 24, r, 0, 7); q.stroke(); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; kiem(q, 'truoc', 24 + Math.cos(a) * 15, 24 + Math.sin(a) * 15, a + PI, 1, .75); } tron(q, 24, 24, 4, '#0f5a48', '#8efad4', '#ffffff'); },
      };
    },
  };

  const NHO = window.KieuNho?.({ get C() { return C; }, get D() { return D; }, get icon() { return ANH.nho; }, kep, lan, PI, TAU, khi, thieu, trungAi, con }); if (NHO) Object.assign(KIEU, NHO.KIEU);

  const lam = id => { const k = D.theo[id], b = D.chieu[id]; return k && KIEU[b?.kieu] ? { id, ma: id, loai: D.loai[id], ten: k.ten.split(' · ')[0], nhan: b.nhan, ta: b.ta, tieu: k.tieu || 0, themTang: k.them || 0, he: k.he, linh: k.qi * D.quyDoi.linh, ...KIEU[b.kieu](k, b) } : null; };
  // sách làm thêm của phái, để người chơi tự phối; gọi sau bo()
  const sachThem = phai => D.kyNang.filter(k => k.phai === phai && k.tieu !== undefined && D.loai[k.id] && !D.bo[phai]?.includes(k.id)).map(k => lam(k.id)), loaiCu = ten => D.loai[ten];
  function bo(phai, BC) { // làm bốn ô từ dữ liệu; ô nào chưa có cách đánh thì null
    const ds = D?.bo[phai]; if (!ds) return null; C = BC.cong;
    const ra = ds.map(lam);
    return Object.assign(ra, { tang: D.tang[phai] });
  }
  return { mo, bo, sachThem, loaiCu, veDau, soDau, soKiem, soMuc: d => NHO?.soMuc(d) || 0, get du() { return D; } };
})();
