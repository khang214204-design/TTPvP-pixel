// Hai phép sơ cấp để thử một bộ hiệu ứng cho mỗi hệ: lúc phát, đường bay, lúc trúng, vết để lại (Khang đồng ý thử ở Hầm mỏ, 29/12/2026). Chưa vào bộ chiêu của phái nào.
// Hỏa Đạn Thuật làm bén đồ khô; Ngưng Thủy Thuật dập lửa, để lại vũng nước. Màu lửa cam đỏ lõi vàng, nước lam lõi trắng, không dùng nét chớp kiểu máy móc.
window.PhepThu = (() => {
  const { ng } = Chung, O = 52, TAM = 6.5 * O, PHAT = .16, tron = Math.round, rand = (a, b) => a + Math.random() * (b - a), ez = p => 1 - (1 - Math.max(0, Math.min(1, p))) ** 2; let hoi = { hoa: 0, thuy: 0 }, dt_ = null;
  const HE = { hoa: { cs: ['#a8261a', '#ff7a22', '#ffd45a', '#fff6cc'], quang: '#ff8a3a' }, thuy: { cs: ['#1f5a9c', '#3f96d8', '#a8e2ff', '#ffffff'], quang: '#58b4ff' } };
  const C = () => Chieu.BC.cong, tay = s => { const K = C().K; return [s.n.x + s.c * 38, s.n.y + s.s * 38 * K - 52]; }, viTri = s => { const p = Math.min(1, Math.max(0, (s.t - PHAT) / s.bay)), K = C().K; return [s.x + s.c * 38 + (s.dx - s.x - s.c * 38) * p, s.z + s.s * 38 + (s.dz - s.z - s.s * 38) * p, 50 * (1 - p) + Math.sin(p * Math.PI) * s.cong + 8 * p, p, K]; };
  function vao(s, he) {
    s.bay = Math.max(.16, Math.hypot(s.dx - s.x, s.dz - s.z) / (he === 'hoa' ? 640 : 520)); s.cong = he === 'hoa' ? 12 : 46; s.duoi = [];
    s.moc(PHAT + s.bay, () => { const c = C(), { dx: x, dz: z } = s, h = HE[he]; s.no = s.t; for (const d of c.LOC.tron(x, z, s.m0.ban)) c.danh(s, d, he === 'hoa' ? 26 : 14, { cs: [h.cs[1], h.cs[2]], mau: h.cs[2], day: 16, r: 34 });
      if (he === 'hoa') { c.lac(4); window.Am?.phat('lua-phut'); c.toe(x, z, 16, 18, [h.cs[1], h.cs[2], h.cs[3]], 0, 3.14, 460); for (let i = 0; i < 6; i++) c.khoi(x + rand(-20, 20), z + rand(-14, 14), rand(6, 24), rand(40, 90), rand(12, 20), rand(.5, .9)); c.buiVong(x, z, 16, 10, 120, 220, 8, 13, .4); }
      else { c.lac(2); window.Am?.phat('trung-nhe'); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; c.tia(x + Math.cos(a) * 14, z + Math.sin(a) * 14, 8, a, rand(60, 240), rand(120, 330), h.cs[1 + i % 3], .7, 4); } window.Chay?.nuoc(x, z, s.m0.ban + 14); } });
  }
  const chung = he => ({ ten: '', loai: 'Vùng', he, suc: 2, het: 1.7, ban: he === 'hoa' ? 58 : 72, ngam: { h: 'than' }, vao: s => vao(s, he),
    buoc(s, dt) { if (s.t < PHAT || s.no) return; const [x, z, h, p, K] = viTri(s); s.duoi.unshift([x, z * K - h]); if (s.duoi.length > 12) s.duoi.pop(); if (Math.random() < dt * 60) C().tia(x, z, h, s.a + Math.PI, rand(10, 70), rand(-10, 60), HE[he].cs[1 + tron(rand(0, 2))], .35, 3); },
    dat(s) { const c = C(), h = HE[he], K = c.K; if (!s.no) { c.elip(s.dx, s.dz * K, s.m0.ban * (.7 + .3 * ez(s.t / (PHAT + s.bay))), 2, h.cs[1], .7); return; } const u = (s.t - s.no) / .45; if (u < 1) { c.elip(s.dx, s.dz * K, s.m0.ban * (.4 + .8 * ez(u)), 4, h.cs[2], 1 - u); c.elip(s.dx, s.dz * K, s.m0.ban * (.2 + .7 * ez(u)), 2, h.cs[3], 1 - u); } },
    sang(s) { const c = C(), h = HE[he], g = c.g;
      if (s.t < PHAT) { const [x, y] = tay(s), u = s.t / PHAT; c.quang(x, y, 24 + 40 * u, h.quang, .9 * u); c.cau(x, y, 3 + 10 * u, h.cs[1]); c.cau(x, y, 2 + 6 * u, h.cs[2]); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + s.t * 14, r = 34 * (1 - u); g.fillStyle = h.cs[3]; g.globalAlpha = u; g.fillRect(tron(x + Math.cos(a) * r), tron(y + Math.sin(a) * r * .7), 3, 3); } g.globalAlpha = 1; return; }
      if (!s.no) { const [x, z, H, , K] = viTri(s), y = z * K - H; s.duoi.forEach(([a, b], i) => { const r = 11 * (1 - i / 12); if (r > 1) c.cau(a, b + (he === 'hoa' ? Math.sin(i + s.t * 30) * 2 : 0), r, h.cs[i > 6 ? 0 : 1]); }); s.duoi.slice(0, 5).forEach(([a, b], i) => c.cau(a, b, 8 - i * 1.4, h.cs[2])); c.quang(x, y, 72, h.quang, .7); c.cau(x, y, 13, h.cs[1]); c.cau(x, y, 9, h.cs[2]); c.cau(x - 2, y - 2, 4, h.cs[3]); if (he === 'hoa') for (let i = 0; i < 3; i++) c.lua(x - s.c * i * 9, y + 12 - s.s * K * i * 9, 1 - i * .2, i); return; }
      const u = (s.t - s.no) / .5, x = s.dx, y = s.dz * c.K; if (u >= 1) return; c.quang(x, y - 18, 130, h.quang, .9 * (1 - u));
      if (he === 'hoa') { for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, r = 46 * ez(u); c.lua(x + Math.cos(a) * r, y + Math.sin(a) * r * c.K + 6, (1.7 - (i % 3) * .3) * (1 - u) * (i % 2 ? 1 : 1.25), i); } c.lua(x, y + 6, 2.4 * (1 - u), 4); }
      else for (const [r, H, m] of [[30, 70, 0], [22, 84, 1], [13, 66, 2], [6, 48, 3]]) { const k = Math.sin(Math.min(1, u * 1.15) * Math.PI); g.fillStyle = h.cs[m]; g.globalAlpha = .85; for (let i = -r; i <= r; i += 3) { const v = 1 - (i / r) ** 2, e = tron(H * k * (.45 * v + .55 * Math.abs(Math.sin(i * 1.7 + m)) * v)); if (e > 1) g.fillRect(tron(x + i * (1 + u * .7)), tron(y - e + 4), 3, e); } } g.globalAlpha = 1; },
    den(s) { const K = C().K; if (s.t < PHAT) { const [x, y] = tay(s); return [[x, y, 130, HE[he].quang, s.t / PHAT * .7]]; } if (!s.no) { const [x, z, h] = viTri(s); return [[x, z * K - h, 170, HE[he].quang, .8]]; } return [[s.dx, s.dz * K - 20, 260, HE[he].quang, Math.max(0, .95 - (s.t - s.no) * 1.7)]]; } });
  const M = { hoa: { ...chung('hoa'), ten: 'Hỏa Đạn Thuật' }, thuy: { ...chung('thuy'), ten: 'Ngưng Thủy Thuật' } };
  function nham(he) { // Hỏa: kẻ địch đang nhắm, rồi đồ khô gần nhất phía trước. Thủy: đám cháy gần nhất, rồi kẻ địch, rồi đồ khô
    const K = C().K, n = Chieu.n, tim = ds => { let t = null, it = TAM; for (const m of ds) { const dx = m.x - ng.x, dz = (m.y - ng.y) / K, d = Math.hypot(dx, dz); if (d > TAM) continue; const l = Math.abs(Math.atan2(Math.sin(Math.atan2(dz, dx) - n.goc), Math.cos(Math.atan2(dz, dx) - n.goc))), v = d * (1 + .5 * l / Math.PI); if (v < it) { it = v; t = m; } } return t; };
    const kho = VatLy.mon.filter(m => !m.tt && ['rat', 'kho'].includes(Chay.LOAI[m.loai])), muc = Chieu.muc && Math.hypot(Chieu.muc.x - ng.x, (Chieu.muc.y - ng.y) / K) < 3.5 * O ? Chieu.muc : null; return he === 'hoa' ? muc || tim(kho.filter(m => !m.lua)) : tim([...Chay.dang]) || muc || tim(kho);
  }
  function tung(he) {
    const n = window.Chieu?.n; if (!n || !(window.Chay && Di.canh().chay) || hoi[he] > 0 || n.khoa || n.do || ng.bay) return false; const K = C().K, m = nham(he), x = m ? m.x : ng.x + Math.cos(n.goc) * 4 * O, z = m ? m.y / K : ng.y / K + Math.sin(n.goc) * 4 * O, a = Math.atan2(z - ng.y / K, x - ng.x);
    hoi[he] = .7; n.goc = a; Chieu.BC.tha(M[he], Chieu.phai, n, a, { dx: x, dz: z }); dt_ = { t: 0 }; return true;
  }
  function buoc(dt) { for (const k in hoi) hoi[k] = Math.max(0, hoi[k] - dt); const n = window.Chieu?.n; if (!dt_ || !n) return; dt_.t += dt; if (n.khoa) { dt_ = null; return; } if (dt_.t > .4) { if (n.dt === 'phep') n.dt = null; dt_ = null; } else { n.dt = 'phep'; n.i = dt_.t / .4 * 7.9; } }
  return { tung, buoc, M, hoi };
})();
