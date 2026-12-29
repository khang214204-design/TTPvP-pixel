// Cháy và dập, chạy trên lớp vật lý (vat-ly.js). Chỉ bật ở khu có 'chay: true' (đang thử ở Hầm mỏ, Khang đồng ý 29/12/2026).
// Rất khô: đòn lửa nào cũng bén. Khô: đòn lửa từ sức 2 trở lên. Tươi: chỉ tuyệt kỹ. Còn lại không cháy, chỉ ám đen. Cháy 2 giây thì lan sang đồ khô sát bên, tối đa 8 đám.
// Gặp nước thì tắt, ướt 10 giây không bén lại. Cháy hết thành than rồi liền lại như đồ vỡ. Lôi đánh đồ khô cũng bén, gió thổi lửa lan nhanh theo hướng gió.
// vat-ly.js gọi trung, voDo, quen, giu, vePhu, veDat, buoc; canh.js lấy vat(); di.js gọi vaoCanh. Số dưới đây là SỐ THỬ.
window.Chay = (() => {
  const { ng, it } = Chung, rand = (a, b) => a + Math.random() * (b - a), tron = Math.round;
  const LOAI = {}; for (const [k, ds] of Object.entries({ rat: ['rom', 'vai', 'bao', 'phoi-lua', 'ao'], kho: ['coc-go', 'thung', 'rao-go', 'rao', 'xe-mo', 'go-gay', 'khung-ham', 'ong-thong', 'ban', 'cui', 'mang', 'xe', 'gia-phoi', 'gia-thuoc'], tuoi: ['cay', 'bui', 'truc'] })) for (const t of ds) LOAI[t] = k;
  const SUC = { rat: 1, kho: 2, tuoi: 5 }, LAU = { rat: 5.5, kho: 11, tuoi: 8 }, LAN = 2, TOIDA = 8, UOT = 10, XA = 44, CO = [[64, 44], [96, 66], [128, 90]]; // XA: khoảng cách trên sàn còn bén sang được; CO: ba cỡ lửa, [cỡ ô, chiều cao ngọn]; hình ở hinh-he.js
  let S = null, L = null, chay = new Set(), uot = new Set(), den = new Set(), vung = [], gio = 0, choDau = 0, hoiAm = 0;
  const C = () => window.Chieu?.BC?.cong, K = () => VatLy.K;
  function vaoCanh(s) { for (const m of [...chay, ...uot, ...den]) quen(m); chay.clear(); uot.clear(); den.clear(); vung = []; window.HinhHe?.xoa(); S = s; L = s.chay ? s.L : null; }

  // ---- khoảng cách hai món tính theo ô chân, nhớ lại vì đồ không đi đâu
  const chan = m => m.chanCh ||= (m.o || [[m.x, m.y]]).filter((_, i, a) => a.length < 40 || i % Math.ceil(a.length / 40) === 0);
  const gan = (a, b) => { let d = 1e9; for (const [x, y] of chan(a)) for (const [u, v] of chan(b)) d = Math.min(d, Math.hypot(x - u, (y - v) / K())); return d; };
  const ke = m => m.keCh ||= VatLy.mon.filter(k => k !== m && ['rat', 'kho'].includes(LOAI[k.loai]) && Math.abs(k.x - m.x) < 400 && gan(m, k) < XA);
  function phu(m, mau, a) { // bản tô màu của cả món, dùng cho cháy đen và ướt
    const [c, q] = VatLy.chup(m); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = a; q.fillStyle = mau; q.fillRect(0, 0, c.width, c.height); return c;
  }

  // ---- bén lửa, tắt
  function ben(m) {
    if (!L || !LOAI[m.loai] || m.lua || m.tt || m.uot > 0 || chay.size >= TOIDA) return false; m.anhDen ||= phu(m, '#120b0c', .84);
    const ds = [], n = Math.max(1, Math.min(5, tron(Math.sqrt(m.w * m.h) / 34))), d = m.anhDen.getContext('2d').getImageData(0, 0, m.anhDen.width, m.anhDen.height), W = d.width, H = d.height;
    for (let i = 0; i < n; i++) for (let k = 0; k < 30; k++) { // chân lửa nằm đúng trên thân món đồ
      const x = tron(W * (i + rand(.2, .8)) / n), y = tron(H * (i % 2 ? rand(.45, .75) : rand(.7, .97))); if (!(d.data[(Math.min(H - 1, y) * W + Math.min(W - 1, x)) * 4 + 3] > 200)) continue;
      const X = m.x0 + x, q = m.manh.find(q => X >= q.x && X < q.x + q.rong) || m.manh[0], co = m.w * m.h > 14000 ? (i % 2 ? 1 : 2) : m.w * m.h > 5000 ? 1 : 0; ds.push({ X, Y: m.y0 + y + 4, c: Math.max(q.c, m.y0 + y) + .5 + i * .01, co, p: rand(0, 8), tre: i * .35, k: rand(.85, 1.1) }); break;
    }
    if (!ds.length) return false; const R = 150 + 34 * n, dn = [m.x, m.y - m.h * .35, R, 0, true, m.x * .7, true, Chung.MAU_DEN.lua]; L.den.push(dn); m.lua = { t: 0, doi: LAU[LOAI[m.loai]] * rand(.9, 1.15), cho: LAN, ds, dn, u: 0 }; m.am = Math.max(m.am || 0, .05); chay.add(m); VatLy.giuVe(m);
    const c = C(); if (c) for (let i = 0; i < 8; i++) c.tia(m.x + rand(-.4, .4) * m.w, m.y / K(), rand(4, m.h * .6), rand(0, 6.28), rand(20, 90), rand(60, 200), ['#ffd45a', '#ff7a22'][i % 2], .6, 3); if (hoiAm <= 0) { window.Am?.phat('lua-phut', { to: .6 }); hoiAm = .5; } return true;
  }
  function tat(m, hoi) { // hoi: tắt vì nước, bốc hơi trắng
    const f = m.lua; if (!f) return; m.lua = null; chay.delete(m); L.den = L.den.filter(d => d !== f.dn); if (m.am > .02) { den.add(m); m.phai = 14; } const c = C(); if (!c) return; if (hoi) for (const l of f.ds) HinhHe.tha('hoi-nuoc', l.X, l.Y, l.c, CO[l.co][0] / 64);
    for (const l of f.ds) for (let i = 0; i < 1; i++) c.them({ loai: 'khoi', x: l.X + rand(-10, 10), z: m.y / K() + 2, h: m.y - l.Y + rand(4, 26), vx: rand(-20, 20), vh: rand(50, 110), can: 1.2, r: rand(9, 17), doi: rand(.7, 1.3), nong: 0 });
  }
  function lam(m) { if (m.lua) tat(m, true); if (!LOAI[m.loai] && !(m.am > 0)) return; if (LOAI[m.loai]) { if (!(m.uot > 0)) m.anhUot = phu(m, '#16324e', .42); m.uot = UOT; uot.add(m); VatLy.giuVe(m); } else m.phai = Math.min(m.phai || 14, 1.2); } // đá sắt ám đen gặp nước thì sạch dần
  function nuoc(x, z, r, doi = 9) { // vũng nước trên sàn: dập mọi thứ trong vùng và ngăn lửa lan qua
    if (!L) return; vung.push({ x, z, r, t: 0, doi }); if (vung.length > 8) vung.shift(); for (const m of VatLy.mon) if (!m.tt && VatLy.dinh(m, { h: 'tron', x, z, r }, 4)) lam(m);
  }
  const trongNuoc = m => vung.some(v => v.t < v.doi - 1 && chan(m).some(([x, y]) => Math.hypot(x - v.x, y / K() - v.z) < v.r));

  // ---- đòn đánh: trả về các món đã xử lý theo hệ, để khỏi tính vỡ nữa
  function trung(v, suc, he) {
    if (!L) return null; const xong = new Set(), trungMon = VatLy.mon.filter(m => !m.tt && VatLy.dinh(m, v, 4));
    if (he === 'hoa' || he === 'loi') { let moi = 0; for (const m of trungMon) { const l = LOAI[m.loai]; if (m.lua) { if (suc < 5) xong.add(m); continue; } if (l && suc >= SUC[l] && (moi < 3 || suc > 3) && ben(m)) { moi++; xong.add(m); } else if (l !== 'tuoi' && he === 'hoa' && suc > 1 && !l) { m.anhDen ||= phu(m, '#120b0c', .84); m.am = Math.min(.6, (m.am || 0) + .3); m.phai = 14; den.add(m); VatLy.giuVe(m); } } }
    else if (he === 'thuy' || he === 'bang') { for (const m of trungMon) { lam(m); if (suc < 3 && LOAI[m.loai]) xong.add(m); } if (v.h === 'tron' && v.r > 40 && !vung.some(u => Math.hypot(u.x - v.x, u.z - v.z) < 40 && u.t < .5)) nuoc(v.x, v.z, Math.min(110, v.r), 8); }
    else if (he === 'phong') for (const m of trungMon) if (m.lua) { const h = v.h === 'tron' ? 0 : Math.cos(v.a); for (const k of ke(m)) if (!h || (k.x - m.x) * h > -20) if (!trongNuoc(k)) ben(k); m.lua.cho = 1; }
    return xong;
  }
  function voDo(m) { if (!L) return; if (m.lua) tat(m); if (m.loai === 'chum') { const z = m.y / K(), c = C(); nuoc(m.x, z, 104, 11); window.Am?.phat('trung-nhe'); if (c) for (let i = 0; i < 26; i++) c.tia(m.x, z, 26, rand(0, 6.28), rand(60, 320), rand(60, 260), ['#2f78c8', '#8fd0f4', '#ffffff'][i % 3], .6, 4); } }
  function quen(m) { if (m.lua) tat(m); m.uot = m.am = 0; m.anhDen = m.anhUot = null; uot.delete(m); den.delete(m); }
  const giu = m => !!(m.lua || m.uot > 0 || m.am > 0);

  function buoc(dt) {
    if (!L) return; gio += dt; hoiAm -= dt; let j = 0; for (const v of vung) if ((v.t += dt) < v.doi) vung[j++] = v; vung.length = j; const c = C();
    for (const m of [...chay]) {
      const f = m.lua; f.t += dt; f.u = Math.min(1, f.t / .7, (f.doi - f.t) / 1.2 + .25); m.am = Math.max(m.am, Math.min(1, f.t / f.doi * 1.25)); f.dn[3] = .95 * f.u;
      if ((f.cho -= dt) <= 0) { f.cho = 1.1; const k = ke(m).filter(k => !k.lua && !k.tt && !(k.uot > 0) && !(k.am > .9) && !trongNuoc(k))[0]; if (k) ben(k); }
      if (c && !it && Math.random() < dt * 2.2) { const l = f.ds[Math.floor(Math.random() * f.ds.length)]; c.khoi(l.X, m.y / K() + 2, m.y - l.Y + CO[l.co][1] * .7, rand(60, 100), rand(8, 14), rand(.9, 1.5), rand(-14, 14), 0); } if (c && Math.random() < dt * 5) c.tia(f.ds[0].X + rand(-.3, .3) * m.w, m.y / K(), rand(20, m.h * .8), rand(0, 6.28), rand(5, 30), rand(120, 220), Math.random() < .5 ? '#ffd45a' : '#ff7a22', .8, 2);
      if (f.t >= f.doi) { for (const l of f.ds) HinhHe.tha('than-khoi', l.X, l.Y, l.c, CO[l.co][0] / 64); tat(m); if (m.vo) { const a = m.anhDen; VatLy.dat(m.x, m.y / K(), Math.min(44, m.r), 2, 'hoa'); m.am = 0; den.delete(m); m.anhDen = m.anhUot = null; VatLy.sapThan(m, a); } else { m.am = 1; m.phai = 24; } }
    }
    for (const m of uot) if ((m.uot -= dt) <= 0) { m.uot = 0; m.anhUot = null; uot.delete(m); } else if (c && Math.random() < dt * 1.5) c.tia(m.x + rand(-.4, .4) * m.w, m.y / K(), rand(.1, .5) * m.h, 0, 0, 0, '#8fd0f4', .4, 2);
    for (const m of den) if (!m.lua && (m.phai -= dt) < 4) { m.am = Math.max(0, m.am - dt * .25); if (!m.am) { den.delete(m); m.anhDen = null; } }
    if ((choDau -= dt) <= 0) { choDau = .5; const nong = (x, y) => [...chay].some(m => m.lua.u > .5 && chan(m).some(([a, b]) => Math.hypot(a - x, (b - y) / K()) < 26)); // đứng sát lửa thì bỏng nhẹ
      const n = window.Chieu?.n; if (n && !ng.bay && chay.size && nong(ng.x, ng.y) && n.mau > 1) { n.mau = Math.max(1, n.mau - 2); n.yen = Math.min(n.yen, .3); window.Chieu.BC.bao(n, '-2', '#ff9a50', 24); } if (chay.size) for (const d of window.Chieu?.nom || []) if (d.hien > .5 && nong(d.x, d.y)) d.trung?.({ chay: 1 }); }
  }

  // ---- vẽ
  function vePhu(q, m, g) { const a = m.anhDen && m.am > .02 ? m.am : 0, b = m.uot > 0 && m.anhUot ? Math.min(1, m.uot / 2) : 0; if (!a && !b) return; const cu = g.globalAlpha; for (const [im, k] of [[m.anhUot, b], [m.anhDen, a]]) if (k) { g.globalAlpha = cu * k; g.drawImage(im, q.x - m.x0, q.y - m.y0, q.rong, q.cao, tron(q.x), tron(q.y), q.rong, q.cao); } g.globalAlpha = cu; }
  function vat(trong) { // ngọn lửa đứng chung hàng trước sau với đồ vật, tự sáng
    const ds = []; if (!L) return ds;
    for (const m of chay) { const f = m.lua; if (!trong(m.x, m.y - m.h / 2, m.w + 80)) continue; for (const l of f.ds) { const u = Math.min(f.u, Math.max(0, (f.t - l.tre) / .5)) * l.k; if (u <= .05) continue; const w = CO[l.co][0], t = f.t - l.tre, bat = HinhHe.lau('lua-bat'), h = f.doi - f.t < 1.2 ? u : 1; ds.push({ c: l.c, x: l.X - w / 2, y: l.Y - w * h, rong: w, cao: w * h * 1.1, sang: true, oSang: true, tuVe(q) { q.globalAlpha = 1; HinhHe.ve(q, t < bat ? 'lua-bat' : 'lua-chay', t < bat ? t : gio + l.p, l.X, l.Y, w / 64, h); } }); } } return ds;
  }
  const kVung = {}; function hinhVung(r) { // vũng nước vẽ sẵn: mép lồi lõm, viền sẫm, vệt sáng
    r = tron(r / 10) * 10; const k = K(), ma = r + '|' + k; if (kVung[ma]) return kVung[ma]; const [c, q] = Chung.vai(r * 2 + 8, tron(r * 2 * k) + 8), mep = a => .86 + .08 * Math.sin(a * 3 + 1) + .06 * Math.sin(a * 7);
    for (let y = -r * k; y < r * k; y += 2) for (let x = -r; x < r; x += 2) { const a = Math.atan2(y / k, x), d = Math.hypot(x, y / k) / (r * mep(a)); if (d > 1) continue; q.globalAlpha = d > .94 ? .55 : .62; q.fillStyle = d > .94 ? '#0c1a28' : d > .86 && y > 0 ? '#7fb6cf' : (Math.floor(y / 6) + Math.floor((x + y) / 26)) % 5 ? '#2c5a78' : '#4a86a6'; q.fillRect(tron(x + r + 4), tron(y + r * k + 4), 2, 2); } return kVung[ma] = c;
  }
  function veDat(g, trong) {
    for (const v of vung) { const y = v.z * K(); if (!trong(v.x, y, v.r)) continue; const c = hinhVung(v.r), u = 1 - (1 - Math.min(1, v.t / .35)) ** 2, w = tron(c.width * u), h = tron(c.height * u); g.globalAlpha = Math.min(1, (v.doi - v.t) / 2); g.drawImage(c, tron(v.x - w / 2), tron(y - h / 2), w, h); if (v.t < 1.2) { const p = v.t / 1.2; g.globalAlpha = 1 - p; g.strokeStyle = '#d8f2ff'; g.lineWidth = 2; g.beginPath(); g.ellipse(v.x, y, v.r * p, v.r * p * K(), 0, 0, 7); g.stroke(); } } for (const m of uot) if (trong(m.x, m.y, 60)) { g.globalAlpha = .8 * Math.min(1, m.uot / 2); HinhHe.ve(g, 'uot-nhe', gio, m.x, m.y + 8, m.w > 110 ? 2 : 1); } g.globalAlpha = 1;
  }
  // Đổi máy nhìn trong cùng một căn hầm (Ham.doi): gói lửa, vũng nước, độ ướt, vết cháy, tro theo chỗ trên sàn rồi trải lại ở hình của góc kia. g: một mục của Ham.GOC
  const goi = G => L && { vung: vung.map(v => ({ ...v, uv: G.uv(v.x, v.z * K()) })), mon: VatLy.mon.filter(m => giu(m) || m.than && m.tt === 'vo').map(m => ({ loai: m.loai, uv: G.uv(m.x, m.y), lua: m.lua && { t: m.lua.t, doi: m.lua.doi, cho: m.lua.cho }, uot: m.uot || 0, am: m.am || 0, phai: m.phai || 0, than: m.than && m.tt === 'vo' ? [m.t, m.cho] : null })) };
  function trai(g, G) {
    if (!g || !L) return; const da = new Set(); hoiAm = 1; vung = g.vung.map(({ uv, ...v }) => { const [x, y] = G.P(...uv); return { ...v, x, z: y / K() }; });
    for (const c of g.mon) {
      let m = null, it = 110; /* khung hầm, ống dài đo tâm lệch tới 87 giữa góc chéo và góc thẳng */ for (const k of VatLy.mon) if (k.loai === c.loai && !da.has(k)) { const [u, v] = G.uv(k.x, k.y), d = Math.hypot(u - c.uv[0], v - c.uv[1]); if (d < it) { it = d; m = k; } } if (!m) continue; da.add(m);
      if (c.than) { VatLy.sapThan(m, phu(m, '#120b0c', .84)); [m.t, m.cho] = c.than; continue; }
      if (c.lua) { for (let i = 0; i < 6 && !m.lua; i++) ben(m); if (m.lua) Object.assign(m.lua, c.lua); } else if (c.uot) { lam(m); m.uot = c.uot; }
      if (c.am) { m.anhDen ||= phu(m, '#120b0c', .84); m.am = c.am; m.phai = c.phai; if (!m.lua) den.add(m); VatLy.giuVe(m); }
    }
  }
  const dungLai = () => { for (const m of VatLy.mon) { quen(m); } for (const m of [...VatLy.dong]) if (m.tt) m.cho = 0; vung = []; }; // nút Dựng lại của khu thử
  return { vaoCanh, trung, voDo, quen, giu, buoc, vePhu, veDat, vat, nuoc, ben, goi, trai, dungLai, LOAI, get so() { return chay.size; }, get dang() { return chay; }, get vung() { return vung; } };
})();
