// Vật lý của khu: chiêu mạnh tới đâu thì đất, đồ vật, cây cối hư tới đó, rồi tự liền lại.
// Bộ chiêu gọi VatLy.va(vùng, sức, hệ, hướng) mỗi khi đòn chạm chỗ nào. Sức: 1 đánh thường, 2 chiêu nhẹ, 3 chiêu nặng, 5 tuyệt kỹ.
// di.js gọi vaoCanh(S), buoc(dt); canh.js gọi veDat(g, trong) dưới chân mọi vật và veVat(q, g, veThuong) cho vật đang có q.vl.
// Nhà, giếng, cổng, đèn chỉ rung. Đồ vỡ có 'oc' trong khu.json (ô chặn của riêng nó) hoặc 'va' thì lúc vỡ đi qua được, liền lại thì chặn như cũ; cây gãy còn gốc nên vẫn chặn.
window.VatLy = (() => {
  // hình vỡ, vết đất vẽ bằng bộ nhớ thường (willReadFrequently): vẽ hàng nghìn điểm nhỏ rồi đọc lại trên chip đồ hoạ làm điện thoại đứng, mất hình
  const vai = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return [c, c.getContext('2d', { willReadFrequently: true })]; };
  let K = .5; addEventListener('gocnhin', e => { K = e.detail; });
  const { ng, it } = Chung, TAU = Math.PI * 2, rand = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => v < a ? a : v > b ? b : v, tron = Math.round;
  // [bền, giây tới lúc liền]. Bền trừ theo sức; để yên 8 giây thì bền đầy lại
  const DO = { rom: [2, 20], vai: [2, 20], 'coc-go': [4, 30], bui: [2, 20], chum: [2, 25], bao: [2, 25], 'gia-thuoc': [2, 25], 'gia-phoi': [2, 25], 'phoi-lua': [2, 25], 'ong-truc': [2, 25], ao: [2, 25], cuoc: [2, 25], thung: [3, 25], rao: [3, 30], 'rao-go': [3, 30], ban: [3, 30], cui: [3, 25], mang: [3, 30], 'vu-khi': [3, 30], 'go-gay': [3, 30], xe: [4, 35], 'moc-nhan': [4, 30], bia: [4, 30], ruong: [4, 35], 'xe-mo': [5, 40], 'ghe-da': [5, 40], truc: [3, 40], cay: [5, 45], da: [8, 45] };
  const DAT = { 1: 0, 2: 10, 3: 20, 5: 45 }, TRAN = { 2: 44, 3: 78, 5: 140 }, CAY = new Set(['cay', 'truc']), YEN = new Set(['npc', 'ga', 'meo', 'cho']), LA = { cay: ['#3f7a3a', '#5f9c46', '#86bd58'], bui: ['#3f7a3a', '#5f9c46', '#86bd58'], truc: ['#4f8f3c', '#86b84e', '#b4d46c'] }; // DAT: vết đất sống mấy giây; TRAN: vết đất lớn nhất
  let S = null, L = null, M = [], ho = [], dong = new Set(), gio = 0, kMau = {};

  // ---- gom các mảnh hình thành từng món: tâm chân, tầm chân, ô chặn
  function dung() {
    const nhom = {}, ds = []; for (const q of L.vat) { if (YEN.has(q.t) || q.tuVe) continue; if (q.n >= 0) (nhom[q.n] ||= []).push(q); else ds.push([q]); }
    const con = new Map(), w = L.o?.[0].length || 0;
    for (const manh of [...ds, ...Object.values(nhom)]) {
      const q = manh[0], loai = manh.map(m => m.t).find(t => DO[t]) || q.t, oc = manh.flatMap(m => m.oc || []).flatMap(([y, x, n]) => Array.from({ length: n }, (_, i) => y * w + x + i)), va = manh.flatMap(m => (m.va || []).map(v => L.va.find(k => k[0] === v[0] && k[1] === v[1] && k[2] === v[2]))).filter(Boolean);
      const m = { loai, manh, oc, va, tt: '', hu: 0, yen: 0, rung: 0, t: 0, cho: 0 };
      if (va.length) { [m.x, m.y, m.r] = va[0]; m.ry = va[0][3]; } else if (oc.length) { const X = oc.map(i => i % w * 8 + 4), Y = oc.map(i => Math.floor(i / w) * 8 + 4), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y); Object.assign(m, { x: (a + b) / 2, y: (c + d) / 2, r: (b - a) / 2, ry: (d - c) / 2, o: oc.map((_, i) => [X[i], Y[i]]) }); } else { const a = Math.min(...manh.map(q => q.x)), b = Math.max(...manh.map(q => q.x + q.rong)); Object.assign(m, { x: (a + b) / 2, y: Math.max(...manh.map(q => q.c)), r: (b - a) / 2, ry: 12, o: manh.map(q => [q.x + q.rong / 2, q.c]) }); }
      m.x0 = Math.min(...manh.map(q => q.x)); m.y0 = Math.min(...manh.map(q => q.y)); m.w = Math.max(...manh.map(q => q.x + q.rong)) - m.x0; m.h = Math.max(...manh.map(q => q.y + q.cao)) - m.y0;
      m.vo = !!DO[loai] && (va.length || oc.length) ? 1 : 0; // không có chỗ chặn riêng thì chỉ rung
      for (const i of oc) con.set(i, (con.get(i) || 0) + 1); M.push(m);
    }
    for (const m of M) if (LA[m.loai]) m.kin = M.some(k => k !== m && CAY.has(k.loai) && Math.abs(k.x - m.x) < (m.w + k.w) * .42 && Math.abs(k.y - m.y) < (m.w + k.w) * .2); // bóng dính bóng cây bên cạnh thì không xoá riêng được
    L.conChan = con; L.monVL = M;
  }
  function vaoCanh(s) { kMau = {}; if (M.length) for (const m of M) lien(m); ho = []; dong.clear(); S = s; L = s.L; M = L.monVL || []; if (!L.monVL) dung(); if (M[0]) chup(M[0])[1].getImageData(0, 0, 1, 1); /* giải nén sẵn tấm hình đồ vật lúc còn màn tải, để đòn đầu tiên làm vỡ đồ không khựng */ }
  const chanO = m => { for (const i of m.oc) L.conChan.set(i, L.conChan.get(i) - 1); for (const v of m.va) v.vo = true; }, traO = m => { for (const i of m.oc) L.conChan.set(i, L.conChan.get(i) + 1); for (const v of m.va) v.vo = false; };
  function lien(m) { window.Chay?.quen(m); m.than = false; if (m.trong) traO(m); m.trong = false; m.tt = ''; m.hu = m.rung = 0; m.vun = m.anh = null; for (const q of m.manh) q.vl = null; dong.delete(m); }

  // canh.js đổi hình vài món (bản thử góc nhìn): đo lại khung hình, món đang vỡ thì cho liền ngay
  function doiHinh(ds, mon) { for (const m of mon) if (m.manh.some(q => ds.includes(q))) { if (m.tt) lien(m); m.anh = null; m.x0 = Math.min(...m.manh.map(q => q.x)); m.y0 = Math.min(...m.manh.map(q => q.y)); m.w = Math.max(...m.manh.map(q => q.x + q.rong)) - m.x0; m.h = Math.max(...m.manh.map(q => q.y + q.cao)) - m.y0; } }

  // ---- vùng đòn
  const trongVung = (v, x, z, r) => { const dx = x - v.x, dz = z - v.z; if (v.h === 'tron') return Math.hypot(dx, dz) < v.r + r; const c = Math.cos(v.a), s = Math.sin(v.a), u = dx * c + dz * s, k = -dx * s + dz * c; if (v.h === 'duong') return u > -r && u < v.dai + r && Math.abs(k) < v.rong + r; const q = Math.hypot(u, k); return q < v.r + r && Math.abs(Math.atan2(k, u)) < v.nua + Math.atan2(r, Math.max(q, 1)); };
  const dinh = (m, v, noi) => m.o ? m.o.some(([x, y]) => trongVung(v, x, y / K, 6 + noi)) : trongVung(v, m.x, m.y / K, m.r + noi);
  function va(v, suc, he = 'tho', da = null) { // da: những món chiêu này đã đánh trúng rồi, mỗi chiêu chỉ trừ bền một lần
    if (!L || !suc) return; const xa = v.h === 'duong' ? v.dai + v.rong : v.r, dx = v.h === 'tron' ? 0 : Math.cos(v.a), lan = suc * 22, lo = window.Chay?.trung(v, suc, he); /* lo: món đã bén lửa hoặc thấm nước, khỏi tính vỡ */
    for (const m of M) {
      if (Math.abs(m.x - v.x) > xa + lan + m.r + 20 || Math.abs(m.y / K - v.z) > xa + lan + m.ry / K + 20 || m.tt || da?.has(m) || lo?.has(m)) continue;
      if (dinh(m, v, 4)) { da?.add(m); const huong = dx || Math.sign(m.x - v.x) || 1; trung(m, suc, huong); } else if (suc > 1 && m.rung < .1 && dinh(m, v, lan)) lay(m, suc * .4, Math.sign(m.x - v.x) || 1); // gần chỗ nổ thì chao theo
    }
    if (suc > 1) for (const q of L.ga || []) if (Math.hypot(q.x - v.x, q.y / K - v.z) < xa + lan * 3) { q.di = [q.x + Math.sign(q.x - v.x || 1) * 60, q.y + rand(-20, 20)]; q.cho = 1.6; } // gà hoảng chạy
  }
  function lay(m, manh, huong) { m.rung = Math.max(m.rung, Math.min(1.6, .35 + manh * .25)); m.huong = huong; for (const q of m.manh) q.vl = m; dong.add(m); if (LA[m.loai]) la(m, Math.min(12, tron(2 + manh * 3))); }
  const C = () => window.Chieu?.BC?.cong;
  function mauLa(m) { // lấy màu tán của chính cây đó, để cây hoa thì rụng hoa
    const i = m.manh[0].h; if (kMau[i]) return kMau[i]; const h = L.hinh[i], [, q] = vai(24, 24), ra = []; S.veMon(q, i, .7, 0, 0, 24, 24); const d = q.getImageData(0, 0, 24, 24).data; for (let k = 0; k < d.length; k += 4) if (d[k + 3] > 250 && d[k] + d[k + 1] + d[k + 2] > 150) ra.push([d[k], d[k + 1], d[k + 2]]);
    ra.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); return kMau[i] = ra.length < 9 ? LA[m.loai] : [.4, .65, .9].map(u => `rgb(${ra[Math.floor(u * ra.length)]})`);
  }
  function la(m, n) { const c = C(); if (!c) return; const mau = mauLa(m); const cao = m.loai === 'bui' ? .5 : .75; for (let i = 0; i < n; i++) c.them({ loai: 'la', x: m.x + rand(-.36, .36) * m.w, z: m.y / K + rand(-16, 16), h: rand(.35, 1) * m.h * cao, vx: rand(-30, 50), vh: rand(-10, 60), g: 120, can: 1.8, luon: 40, mau: mau[i % 3], c: 2 + i % 2, doi: rand(1, 2.2) }); }
  function trung(m, suc, huong) {
    m.yen = 0; lay(m, suc, huong); if (!m.vo) return; m.hu += suc; const ben = m.loai === 'cay' && m.h > 300 ? 6 : DO[m.loai][0];
    if (m.hu < ben) { if (!LA[m.loai]) bui(m, 3); return; } vo(m, suc, huong);
  }
  const bui = (m, n) => { const c = C(); if (c) for (let i = 0; i < n; i++) c.bui(m.x + rand(-1, 1) * m.r, (m.y + rand(-.6, .6) * m.ry) / K, rand(0, TAU), rand(30, 130), rand(7, 13), .5); };

  // ---- vỡ
  function chup(m) { const [c, q] = vai(m.w, m.h); for (const p of m.manh) { const h = L.hinh[p.h]; if (p.lat) { q.save(); q.translate(p.x - m.x0 + h[2], p.y - m.y0); q.scale(-1, 1); S.veMon(q, p.h, 1, 0, 0, h[2], h[3]); q.restore(); } else S.veMon(q, p.h, 1, p.x - m.x0, p.y - m.y0, h[2], h[3]); } return [c, q]; }
  function vo(m, suc, huong) {
    window.Chay?.voDo(m);
    m.t = 0; m.cho = DO[m.loai][1] * rand(.9, 1.2); m.huong = huong; m.rung = 0; const [c, q] = chup(m); m.anh = c; window.Chieu?.BC?.lac(CAY.has(m.loai) ? 2 : 3);
    if (CAY.has(m.loai)) { m.tt = 'do'; la(m, 12); return; }
    m.tt = 'vo'; m.trong = true; chanO(m); bui(m, 8); if (m.loai === 'bui') la(m, 14);
    const co = Math.max(8, Math.ceil(Math.sqrt(m.w * m.h / 90) / 2) * 2), d = q.getImageData(0, 0, m.w, m.h).data, day = m.y0 + m.h; m.vun = [];
    for (let y = 0; y < m.h; y += co) for (let x = 0; x < m.w; x += co) { let k = 0; for (let j = 1; j < co; j += 3) for (let i = 1; i < co; i += 3) if (x + i < m.w && y + j < m.h && d[((y + j) * m.w + x + i) * 4 + 3] > 80) k++; if (k < 3) continue;
      const X = m.x0 + x + co / 2, san = Math.min(day - 4, m.y + rand(-1, 1) * Math.max(8, m.ry)), a = rand(0, TAU), v = rand(20, 70 + suc * 34); m.vun.push({ sx: x, sy: y, x: X, y: san, h: Math.max(0, san - (m.y0 + y + co / 2)), X, Y: m.y0 + y + co / 2, vx: huong * rand(10, 40 + suc * 24) + Math.cos(a) * v * .6, vy: Math.sin(a) * v * .4, vh: rand(30, 120 + suc * 34), goc: 0, xoay: rand(-9, 9), nam: false, mat: Math.random() < .4 }); }
    m.co = co;
  }
  function sapThan(m, anh) { // cháy hết: sập thành than tại chỗ (chay.js gọi), rồi liền lại như đồ vỡ
    m.tt = 'vo'; m.t = 0; m.cho = DO[m.loai][1]; m.huong = 1; m.rung = 0; m.trong = m.than = true; m.anh = anh; chanO(m); const co = m.co = Math.max(8, Math.ceil(Math.sqrt(m.w * m.h / 90) / 2) * 2), d = anh.getContext('2d').getImageData(0, 0, m.w, m.h).data; m.vun = []; dong.add(m); for (const q of m.manh) q.vl = m;
    for (let y = 0; y < m.h; y += co) for (let x = 0; x < m.w; x += co) { if (Math.random() < .35 || !(d[(Math.min(m.h - 1, y + (co >> 1)) * m.w + Math.min(m.w - 1, x + (co >> 1))) * 4 + 3] > 80)) continue; const X = m.x0 + x + co / 2, san = Math.min(m.y0 + m.h - 4, m.y + rand(-1, 1) * Math.max(8, m.ry)); m.vun.push({ sx: x, sy: y, x: X, y: san, h: Math.max(0, san - (m.y0 + y + co / 2)), X, Y: m.y0 + y + co / 2, vx: rand(-14, 14), vy: rand(-6, 6), vh: rand(-10, 20), goc: 0, xoay: rand(-4, 4), nam: false, mat: Math.random() < .2 }); }
  }
  function buoc(dt) {
    window.HinhHe?.buoc(dt); if (!L) return; window.Chay?.buoc(dt); gio += dt; let j = 0; for (const h of ho) { h.t += dt; if (h.t < h.doi) ho[j++] = h; } ho.length = j;
    for (const m of dong) {
      m.rung = Math.max(0, m.rung - dt * 1.7); if (!m.tt) { m.yen += dt; if (m.yen > 8) m.hu = 0; if (!m.rung && !window.Chay?.giu(m)) { for (const q of m.manh) q.vl = null; if (!m.hu) dong.delete(m); } continue; }
      m.t += dt;
      if (m.tt === 'do') { if (m.t > .75 && !m.roi) { m.roi = true; const c = C(), d = m.huong * m.h * .8; window.Chieu?.BC?.lac(5); if (c) for (let i = 0; i < 12; i++) c.bui(m.x + d * rand(.2, 1), m.y / K + rand(-14, 14), rand(0, TAU), rand(40, 150), rand(9, 16), .6); la({ ...m, x: m.x + d * .7, h: 40 }, 14); } }
      else if (m.tt === 'vo') for (const p of m.vun) { if (p.nam) continue; p.vh -= 900 * dt; p.h += p.vh * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.goc += p.xoay * dt; if (p.h <= 0) { p.h = 0; if (p.vh < -140) { p.vh *= -.3; p.vx *= .5; p.vy *= .5; } else { p.nam = true; p.goc = tron(p.goc / (Math.PI / 4)) * Math.PI / 4; } } }
      if (m.tt !== 'lien' && m.t > m.cho) { if (vuong(m)) { m.cho = m.t + 1; continue; } m.tt = 'lien'; m.t = 0; m.roi = false; if (m.than) { m.than = false; m.anh = chup(m)[0]; } if (m.vun) for (const p of m.vun) { p.x1 = p.x; p.y1 = p.y - p.h; } if (m.trong) { traO(m); m.trong = false; } }
      if (m.tt === 'lien') { const c = C(); if (c && Math.random() < dt * 26) c.them({ loai: 'dom', x: m.x + rand(-.5, .5) * m.w * .6, z: m.y / K + 2, h: rand(0, m.h * .6), vh: rand(30, 80), can: 1, mau: ['#8efad4', '#ffffff', '#c8ffe8'][tron(rand(0, 2))], c: 2, doi: rand(.4, .8) }); if (m.t > (CAY.has(m.loai) ? 1.6 : .9)) lien(m); }
    }
  }
  const vuong = m => [ng, ...(window.Chieu?.nom || [])].some(n => (n === ng || n.hien > .5) && (m.o ? m.o.some(([x, y]) => Math.abs(n.x - x) < 20 && Math.abs(n.y - y) < 14) : ((n.x - m.x) / (m.r + 20)) ** 2 + ((n.y - m.y) / (m.ry + 12)) ** 2 < 1)); // có người đứng đó thì chờ, không mọc đè lên người

  // ---- vết trên mặt đất: hố, cháy, sương, độc, mực. Vẽ sẵn rồi dùng lại
  const HE = { tho: ['#1c1218', '#3b2a28', '#d8b98a'], hoa: ['#0c0608', '#2c1412', '#a8603a'], moc: ['#0e1a12', '#21361f', '#86a85a'], kim: ['#161826', '#34384e', '#cfd8ea'], thuy: ['#1a2c48', '#4a74a0', '#d8f2ff'], muc: ['#080c1c', '#1a2240', '#7f8cb4'] }, kHo = {};
  function hinhHo(r, suc, he, kieu) {
    r = Math.max(12, tron(r / 10) * 10); const ma = [r, suc, he, kieu, K].join(); if (kHo[ma]) return kHo[ma]; const ks = Object.keys(kHo); if (ks.length > 24) delete kHo[ks[0]];
    const [toi, giua, sang] = HE[he] || HE.tho, R = tron(r * 1.7), [c, q] = vai(R * 2, R + 8), cx = R, cy = R / 2 + 4, n = (a, b) => Math.abs(Math.sin(a * 12.9 + b * 78.2 + kieu * 37.7) * 43758.5) % 1, mep = a => .82 + .12 * Math.sin(a * 5 + kieu * 2) + .08 * Math.sin(a * 11 + kieu), sau = suc > 2;
    for (let y = -r * K; y <= r * K; y += 2) for (let x = -r; x <= r; x += 2) { const a = Math.atan2(y / K, x), d = Math.hypot(x, y / K) / (r * mep(a)); if (d > 1 || (d > .8 && n(x, y) < (d - .8) * 4)) continue;
      const vach = sau && y < 0 && d > .55, ria = sau && d > .84; q.globalAlpha = ria ? .5 : sau ? .78 - d * .25 : .42 * (1.1 - d); q.fillStyle = ria ? (y > 0 ? sang : giua) : vach ? giua : d < .55 || n(y, x) < .3 ? toi : giua; q.fillRect(tron(cx + x), tron(cy + y), 2, 2); }
    if (sau) { const so = suc > 3 ? 11 : 7; for (let i = 0; i < so; i++) { let a = i / so * TAU + n(i, 1), x = Math.cos(a) * r * .6, y = Math.sin(a) * r * .6 * K; const dai = r * (.6 + n(i, 2) * .45); for (let k = 0; k < dai / 2; k++) { if (k % 7 === 0) a += (n(i, k) - .5) * 1.1; x += Math.cos(a) * 2; y += Math.sin(a) * 2 * K; const d = k > dai / 4 ? 1 : 2; q.globalAlpha = .8; q.fillStyle = toi; q.fillRect(tron((cx + x) / 2) * 2, tron(cy + y), 2, d); q.globalAlpha = .35; q.fillStyle = sang; q.fillRect(tron((cx + x) / 2) * 2, tron(cy + y) + d, 2, 1); } }
      for (let i = 0; i < r / 4; i++) { const a = n(i, 5) * TAU, d = r * (.85 + n(i, 6) * .5), x = tron(cx + Math.cos(a) * d), y = tron(cy + Math.sin(a) * d * K), k = 2 + tron(n(i, 7) * 2) * 2; q.globalAlpha = .9; q.fillStyle = giua; q.fillRect(x, y, k, k); q.fillStyle = sang; q.fillRect(x, y, k, 1); } }
    return kHo[ma] = c;
  }
  const O = (x, y) => L.o?.[Math.floor(y / 8)]?.[Math.floor(x / 8)];
  const uot = (x, y) => 'n#'.includes(O(x, y) || '#') || (L.nuoc || []).some(([a, b, c, d]) => x > a && x < c && y > b && y < d) || (L.song || []).some(([a, b]) => ((x - a) / (L.rong + 20)) ** 2 + ((y - b) / (L.rong * .6 + 10)) ** 2 < 1);
  function dat(x, z, r, suc, he) { // một vết trên đất; gần vết cũ cùng cỡ thì làm mới vết cũ chứ không chồng thêm
    if (!L || suc < 2 || uot(x, z * K)) return; r = Math.min(r, TRAN[suc]); const cu = ho.find(h => Math.hypot(h.x - x, h.z - z) < Math.max(h.r, r) * .55 && h.r >= r * .8); if (cu) { cu.t = Math.min(cu.t, .4); cu.doi = Math.max(cu.doi, DAT[suc]); return; }
    if (ho.length >= 20) ho.shift(); ho.push({ x, z, r, t: 0, doi: DAT[suc] * rand(.9, 1.15), he, suc, c: hinhHo(r, suc, he, tron(rand(0, 2))) });
  }
  const BONG = { cay: [.51, .23, 16, 15], truc: [.38, .14, 12, 14], bui: [.5, .17, 8, 9], da: [.52, .17, 5, 8] }; // bóng vẽ sẵn của từng loại: nửa rộng, nửa cao theo bề rộng hình, lệch tâm
  function veDat(g, trong) {
    for (const m of dong) { if (!m.tt || !trong(m.x, m.y, m.w)) continue;
      const hien = m.tt === 'lien' ? 1 - Math.min(1, m.t) : Math.min(1, m.t * 2); if ((LA[m.loai] || m.loai === 'da') && !m.kin) { const [kx, ky, lx, ly] = BONG[m.loai], rx = m.w * kx, ry = m.w * ky, x = tron(m.x - lx), y = tron(m.y + ly); g.save(); g.globalAlpha = hien; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.clip(); const X = Math.max(0, tron(x - rx)), Y = Math.max(0, tron(y - ry)), W = Math.min(L.w - X, tron(rx * 2)), H = Math.min(L.h - Y, tron(ry * 2)); if (W > 0 && H > 0) S.veNen(g, X, Y, W, H); g.restore(); } // cây không còn thì bóng cũng không còn: vẽ lại đất lên chỗ bóng
    }
    g.globalAlpha = 1;
    for (const h of ho) { const y = h.z * K, R = h.r * 1.8; if (!trong(h.x, y, R)) continue; const u = Math.min(1, h.t * 14), a = kep((h.doi - h.t) / (h.doi * .22), 0, 1), c = h.c; g.globalAlpha = a; const w = c.width * (.6 + .4 * u), k = c.height * (.6 + .4 * u); g.drawImage(c, tron(h.x - w / 2), tron(y - k / 2), tron(w), tron(k));
      if (h.he === 'hoa' && h.t < 6) { g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 9; i++) { const p = i * 2.4 + h.x, d = h.r * (.2 + i % 4 * .17); g.globalAlpha = kep(1 - h.t / 6, 0, 1) * (.5 + .5 * Math.sin(gio * 5 + i * 2)); g.fillStyle = i % 3 ? '#ff7a22' : '#ffd45a'; g.fillRect(tron(h.x + Math.cos(p) * d), tron(y + Math.sin(p) * d * K), 3, 2); } g.globalCompositeOperation = 'source-over'; } }
    g.globalAlpha = 1;
    for (const m of dong) if (m.tt === 'vo' && trong(m.x, m.y, m.w)) for (const p of m.vun) if (p.nam && !p.mat) manhVo(g, m, p, p.x, p.y, p.goc);
    g.globalAlpha = 1; window.Chay?.veDat(g, trong);
  }
  function manhVo(g, m, p, x, y, a) { const k = m.co; if (!a) { g.drawImage(m.anh, p.sx, p.sy, k, k, tron(x - k / 2), tron(y - k / 2), k, k); return; } g.save(); g.translate(tron(x), tron(y)); g.rotate(a); g.drawImage(m.anh, p.sx, p.sy, k, k, -k / 2, -k / 2, k, k); g.restore(); }
  function veVat(q, g, thuong) {
    const m = q.vl, veThuong = g => { thuong(g); window.Chay?.vePhu(q, m, g); }; if (!m.tt) { const a = it ? 0 : Math.sin(m.rung * 26) * m.rung * (LA[m.loai] ? .05 : .025) * (m.huong || 1), Y = m.y; if (Math.abs(a) < .001) return veThuong(g); if (LA[m.loai]) { g.save(); g.transform(1, 0, -a, 1, a * Y, 0); veThuong(g); g.restore(); } else { g.save(); g.translate(tron(a * 60), 0); veThuong(g); g.restore(); } return; } // cây chao cả ngọn, đồ cứng thì giật ngang
    if (q !== m.manh[0]) return; const cu = g.globalAlpha; g.globalAlpha = 1;
    if (m.tt === 'vo') { for (const p of m.vun) if (!p.nam) manhVo(g, m, p, p.x, p.y - p.h, p.goc); }
    else if (m.vun) { const u = Math.min(1, m.t / .8), e = u * u * (3 - 2 * u); if (u >= 1) g.drawImage(m.anh, m.x0, m.y0); else for (const p of m.vun) { if (p.mat) g.globalAlpha = e; manhVo(g, m, p, p.x1 + (p.X - p.x1) * e, p.y1 + (p.Y - p.y1) * e - Math.sin(e * Math.PI) * 16, p.goc * (1 - e)); g.globalAlpha = 1; } }
    else cayGay(g, m); g.globalAlpha = cu;
  }
  function cayGay(g, m) { // gốc còn lại: cắt phần chân của chính cây đó, thêm mặt gỗ
    const cat = tron(m.y - m.y0 - (m.loai === 'truc' ? 16 : 20)), nua = m.loai === 'truc' ? m.w * .3 : 26, gx = tron(m.x - m.x0);
    if (m.tt === 'lien') { const u = Math.min(1, m.t / 1.6), k = .12 + .88 * (1 - (1 - u) ** 3) * (1 + .04 * Math.sin(u * 9) * (1 - u)); g.save(); g.translate(m.x, m.y); g.scale(k, k); g.drawImage(m.anh, m.x0 - m.x, m.y0 - m.y); g.restore(); if (u > .35) return; }
    g.drawImage(m.anh, gx - nua, cat, nua * 2, m.h - cat, m.x0 + gx - nua, m.y0 + cat, nua * 2, m.h - cat);
    if (m.loai === 'cay') { const y = m.y0 + cat; g.fillStyle = '#3a2418'; g.fillRect(m.x - 11, y - 3, 22, 7); g.fillStyle = '#c99a62'; g.fillRect(m.x - 9, y - 3, 18, 5); g.fillStyle = '#e8c48c'; g.fillRect(m.x - 6, y - 2, 11, 2); g.fillStyle = '#8a5a34'; g.fillRect(m.x - 2, y - 1, 4, 1); }
    if (m.tt !== 'do' || m.t > 3.4) return; const u = Math.min(1, m.t / .75), nay = m.t > .75 && m.t < 1.1 ? Math.sin((m.t - .75) / .35 * Math.PI) * .05 : 0, a = m.huong * (1.42 * u * u * u - nay); // đổ nhanh dần, chạm đất nảy nhẹ
    g.save(); g.globalAlpha = kep((3.4 - m.t) / .9, 0, 1); g.translate(m.x, m.y0 + cat); g.rotate(a); g.drawImage(m.anh, 0, 0, m.w, cat, m.x0 - m.x, -cat, m.w, cat); g.restore();
  }
  return { va, dat, doiHinh, dinh, chup, sapThan, giuVe(m) { for (const q of m.manh) q.vl = m; dong.add(m); }, get K() { return K; }, vaoCanh, buoc, veDat, veVat, DO, DAT, get mon() { return M; }, get ho() { return ho; }, get dong() { return dong; } };
})();
