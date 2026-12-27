// Clip thử ba chiêu: gom lực, đánh xuống, va chạm, dư âm. Dùng map và nhân vật của bản chơi thử.
const O = 52, RA = document.getElementById('ra').getContext('2d'), PI = Math.PI;
const ez = p => 1 - (1 - kep(p, 0, 1)) ** 2, ez3 = p => 1 - (1 - kep(p, 0, 1)) ** 3, lan = (a, b, p) => a + (b - a) * p;
let [C, g] = vai(1440, 810), VW = 1440, VH = 810;
let hat, chuNoi, vong, lop3, T, t, rung, cam, A, E, moc, dungHinh, sc;

// ---- hình cuộn khói, bụi: tròn lồi lõm, ô 2 px, ba bậc sáng
const kCuon = {};
function cuon(r, mau, kieu) {
  r = Math.max(3, Math.round(r / 2) * 2); const k = r + mau.join() + kieu; if (kCuon[k]) return kCuon[k];
  const [c, q] = vai(r * 2 + 4, r * 2 + 4), n = 5 + kieu % 3;
  for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) {
    const a = Math.atan2(y, x), R = r * (.84 + .16 * Math.sin(a * n + kieu * 1.7)); const d = Math.hypot(x, y); if (d > R) continue;
    const s = (-y * .8 - x * .4) / r + (1 - d / R) * .5; q.fillStyle = mau[s > .55 ? 0 : s > -.1 ? 1 : 2]; q.fillRect(x + r, y + r, 2, 2);
  }
  return kCuon[k] = c;
}
const BUI = ['#efe2cf', '#cdbcae', '#9c8d92'], KHOI = ['#a094a4', '#74697c', '#4b4356'], KHOILUA = ['#ffb060', '#c9562a', '#6a3436'], MUC = ['#3a4468', '#1c2340', '#0d1126'];
function them(o) { hat.push({ t: 0, h: 0, vx: 0, vz: 0, vh: 0, g: 0, can: 0, nay: 0, c: 3, doi: .6, xoay: rand(0, 6), ...o }); }
function buiThap(x, z, goc, v, r, doi = .42, mau = BUI) { them({ loai: 'bui', x, z, h: 2, vx: Math.cos(goc) * v, vz: Math.sin(goc) * v, can: 5, r, doi: doi * rand(.8, 1.25), mau, kieu: Math.floor(rand(0, 6)) }); }
function khoi(x, z, h, vh, r, doi, mau = KHOI, vx = 0) { them({ loai: 'khoi', x, z, h, vx, vh, can: 1.4, r, doi, mau, kieu: Math.floor(rand(0, 6)) }); }
function da(x, z, goc, v, vh, c) { them({ loai: 'da', x, z, h: 3, vx: Math.cos(goc) * v, vz: Math.sin(goc) * v, vh, g: 1050, nay: .32, c, doi: rand(1.1, 1.8) }); }
function tia(x, z, h, goc, v, vh, mau, doi = .3, c = 3) { them({ loai: 'tia', x, z, h, vx: Math.cos(goc) * v, vz: Math.sin(goc) * v, vh, g: 500, can: 2.5, mau, c, doi: doi * rand(.7, 1.3) }); }
function noi(s, x, z, h, mau, co = 32) { chuNoi.push({ s, x, z, h, mau, co, t: 0 }); }

function buocHat(dt) {
  for (const p of hat) {
    p.t += dt; p.vh -= p.g * dt; const k = Math.exp(-p.can * dt); p.vx *= k; p.vz *= k; if (!p.g) p.vh *= k;
    if (p.luon) p.x += Math.sin(p.t * 5 + p.xoay) * p.luon * dt;
    p.x += p.vx * dt; p.z += p.vz * dt; p.h += p.vh * dt;
    if (p.h < 0) { p.h = 0; if (p.tham) { Map2.push({ x: p.x, z: p.z, r: p.c * rand(1.6, 3.2), t: 0, mau: p.tham }); p.t = 99; } else if (p.nay && p.vh < -60) { p.vh *= -p.nay; p.vx *= .5; p.vz *= .5; } else { p.vh = 0; p.vx *= Math.exp(-14 * dt); p.vz *= Math.exp(-14 * dt); p.nam = 1; } }
  }
  hat = hat.filter(p => p.t < p.doi); for (const c of chuNoi) c.t += dt; chuNoi = chuNoi.filter(c => c.t < 1.1);
  for (const m of Map2) m.t += dt; for (const v of vong) v.t += dt; vong = vong.filter(v => v.t < v.doi);
}
let Map2 = [], camG = 0;
function veHat(p, ox, oy) {
  const x = Math.round(ox + p.x), y = Math.round(oy + p.z * K - p.h), u = p.t / p.doi;
  if (p.loai === 'bui') { const r = p.r * (.5 + .75 * ez(u * 1.6)), c = cuon(r, p.mau, p.kieu); g.globalAlpha = .95 * (1 - u) ** .6; g.drawImage(c, x - r, Math.round(y - r * .55), r * 2, Math.round(r * .95)); }
  else if (p.loai === 'khoi') { const r = p.r * (.45 + .7 * ez(u * 1.3)), c = cuon(r, u < .2 && p.nong ? KHOILUA : p.mau, p.kieu); g.globalAlpha = .95 * (1 - u) ** .55; g.drawImage(c, x - Math.round(r), y - Math.round(r)); }
  else if (p.loai === 'da') { const c = p.c; g.globalAlpha = kep((1 - u) * 4, 0, 1); g.fillStyle = '#07050d'; g.globalAlpha *= .4; g.fillRect(x - c, Math.round(oy + p.z * K), c * 2, 2); g.globalAlpha = kep((1 - u) * 4, 0, 1); g.fillStyle = '#4a4658'; g.fillRect(x - c, y - c * 2 + 2, c * 2, c * 2 - 1); g.fillStyle = '#8d89a0'; g.fillRect(x - c, y - c * 2 + 2, c * 2 - 2, Math.max(2, c - 1)); }
  else if (p.loai === 'muc') { const c = p.c, sx = p.vx * .03, sy = (p.vz * K - p.vh) * .03, n = Math.max(1, Math.round(Math.hypot(sx, sy) / 2)); g.fillStyle = '#0e1228';
    for (let i = n; i >= 0; i--) { const q = Math.max(1, Math.round(c * (1 - i / (n + 1)))), X = Math.round(x - sx * i / n), Y = Math.round(y - sy * i / n); g.fillRect(X - q, Y - q + 1, q * 2, q * 2 - 2 || 1); g.fillRect(X - q + 1, Y - q, q * 2 - 2 || 1, q * 2); }
    g.fillStyle = '#7df0c8'; g.fillRect(x - c + 1, y - c + 1, Math.max(1, c - 1), Math.max(1, c - 2)); }
  g.globalAlpha = 1;
}
function veSang(p, ox, oy) {             // hạt tự sáng, vẽ sau lớp tối
  const x = Math.round(ox + p.x), y = Math.round(oy + p.z * K - p.h), u = p.t / p.doi;
  if (p.loai === 'tia') { const L = kep((1 - u) * 1.4, 0, 1); g.globalAlpha = L; g.fillStyle = p.mau; const sx = p.vx * .045 * (1 - u), sy = (p.vz * K - p.vh) * .045 * (1 - u), n = Math.max(1, Math.round(Math.hypot(sx, sy) / 2)); for (let i = 0; i < n; i++) g.fillRect(Math.round(x - sx * i / n), Math.round(y - sy * i / n), Math.max(1, p.c - (i > n / 2 ? 1 : 0)), Math.max(1, p.c - (i > n / 2 ? 1 : 0))); }
  else if (p.loai === 'canh') {          // cánh sen tàn thành tro
    const w = Math.max(1, Math.round(Math.abs(Math.cos(p.t * 4 + p.xoay)) * p.c * 1.8)), nguoi = kep(u * 1.7, 0, 1); g.globalAlpha = kep((1 - u) * 3, 0, 1);
    g.fillStyle = nguoi < .35 ? '#ffb347' : nguoi < .7 ? '#d9541c' : '#6a5560'; g.fillRect(x - w, y - p.c, w * 2, p.c * 2 - 1); if (nguoi < .5) { g.fillStyle = '#fff0b0'; g.fillRect(x - w, y - p.c, w, p.c); }
  }
  g.globalAlpha = 1;
}
// ---- nhân vật
function hinh(f) { const b = BO_HINH.nhan_vat[f.k].dong_tac[f.dt]; return { im: H[b.huong.ngang.file], i: kep(Math.floor(f.i), 0, b.so_khung - 1), lat: f.trai }; }
function anh(h, im, x, y) { khung(g, im, h.i, KHUNG[0], KHUNG[1], Math.round(x) - (h.lat ? KHUNG[0] - TAM[0] : TAM[0]), Math.round(y) - TAM[1], h.lat); }
function bong(f, ox, oy) {
  const h = hinh(f), x = Math.round(ox + f.x), y = Math.round(oy + f.z * K);
  g.save(); g.globalAlpha = .34; g.transform(h.lat ? -1 : 1, 0, -.52, -.34, x + f.h * .3, y + f.h * .2); g.drawImage(toMau(h.im, '#07050d'), h.i * 208, 0, 208, 146, -104, -144, 208, 146); g.restore();
  g.globalAlpha = .42; g.fillStyle = '#07050d'; for (let q = -7; q <= 7; q++) { const w = Math.round(21 * Math.sqrt(1 - q * q / 56)); g.fillRect(x - w, y + q, w * 2, 1); }
  g.globalAlpha = .6; g.fillStyle = f === E ? '#ff8a4a' : '#5fffc0'; for (let a = 0; a < 6.28; a += .05) g.fillRect(Math.round(x + Math.cos(a) * 26), Math.round(y + Math.sin(a) * 26 * K), 2, 2); g.globalAlpha = 1;
}
function nguoi(f, ox, oy) {
  const h = hinh(f), x = ox + f.x, y = oy + f.z * K - f.h;
  if (f.vien) { const v = toMau(h.im, f.vien); g.globalAlpha = f.va ?? 1; for (const [a, c] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) anh(h, v, x + a, y + c); g.globalAlpha = 1; }
  anh(h, h.im, x, y); if (f.trang > 0) anh(h, toMau(h.im, '#ffffff'), x, y);
}
// ---- hình trên đất
function elip(x, y, r, day, mau, a, nua = 0, rs = 1) {   // nua: 1 nửa sau, 2 nửa trước
  g.fillStyle = mau; const n = Math.max(12, Math.round(r * 2.4)), b = nua === 1 ? PI : 0, e = nua === 0 ? 2 * PI : b + PI;
  for (let i = 0; i < n; i++) { const q = b + (e - b) * i / n; g.globalAlpha = a * (rs < 1 && (i * 7) % 10 / 10 > rs ? 0 : 1); g.fillRect(Math.round(x + Math.cos(q) * r), Math.round(y + Math.sin(q) * r * K), 3, day); } g.globalAlpha = 1;
}
function quatDat(x, y, r, goc, nua, p, mau) { // vùng đánh của mình: ngọc viền liền
  const pt = R => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= 24; i++) { const q = goc - nua + 2 * nua * i / 24; g.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R * K); } g.closePath(); };
  g.fillStyle = mau; g.globalAlpha = .1; pt(r); g.fill(); g.globalAlpha = .16; pt(r * p); g.fill(); g.strokeStyle = mau; g.lineWidth = 2; g.globalAlpha = .75; pt(r); g.stroke(); g.globalAlpha = 1;
}
function tron(x, y, r, mau) { g.fillStyle = mau; for (let q = -Math.round(r / 2) * 2; q <= r; q += 2) { const a = Math.asin(kep(q / r, -1, 1)), W = Math.sqrt(Math.max(0, r * r - q * q)), l = Math.round((W + Math.sin(a * 9 + r * .2) * r * .05) / 2) * 2, w = Math.round((W + Math.sin(a * 11 + 2 + r * .2) * r * .05) / 2) * 2; if (W > 3) g.fillRect(Math.round(x) - l, Math.round(y) + q, l + w, 2); } }
function sao(x, y, r, u, mau, m2) {       // chớp va chạm hình sao: lõi trắng, tia dài ngắn xen nhau
  const n = 10; for (let k = 0; k < n; k++) { const q = k / n * 6.283 + .3, L = r * (k % 2 ? .55 : 1) * (.5 + .6 * ez(u * 2)), w = (k % 2 ? 7 : 11) * (1 - u);
    for (const [c, f, l] of [[m2, 1, 1], [mau, .65, .85], ['#ffffff', .35, .7]]) { g.fillStyle = c; g.beginPath(); const ax = Math.cos(q), ay = Math.sin(q); g.moveTo(x + ax * L * l, y + ay * L * l); g.lineTo(x - ay * w * f, y + ax * w * f); g.lineTo(x + ay * w * f, y - ax * w * f); g.fill(); } }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .34 * (1 - u), 0, 7); g.fill();
}
function luoiLiem(x, y, R, a0, a1, dau, duoi, day, cs, al = 1) { // vệt chém: dày giữa, nhọn hai đầu
  const n = Math.round(Math.abs(a1 - a0) * R / 1.6);
  for (let i = Math.floor(n * duoi); i < n * dau; i++) { const q = i / n, a = a0 + (a1 - a0) * q, w = Math.sin(q * PI) ** .7 * day * (.3 + .7 * (q - duoi) / Math.max(.01, dau - duoi)), c = Math.cos(a), s = Math.sin(a);
    for (const [l, r0, r1, o] of [[0, -1, 0, .5], [1, -.62, 0, .9], [2, -.26, .07, 1]]) { g.globalAlpha = o * al; g.fillStyle = cs[l]; for (let r = R + w * r0; r < R + w * r1 + 1; r += 2) g.fillRect(Math.round(x + c * r), Math.round(y + s * r * K), 2, 2); } }
  g.globalAlpha = 1;
}
// ---- sen lửa
const kSen = {};
function sen(mo) {
  const k = Math.round(kep(mo, 0, 1) * 10); if (kSen[k]) return kSen[k]; mo = k / 10;
  const [c, q] = vai(48, 40); const cx = 24, cy = 30;
  const canh = (goc, L, w, ds) => { for (const [m, f, d] of ds) { q.fillStyle = m; q.beginPath(); const ax = Math.sin(goc), ay = -Math.cos(goc); q.moveTo(cx, cy); q.quadraticCurveTo(cx + ax * L * .5 - ay * w * f, cy + ay * L * .5 + ax * w * f, cx + ax * L * d, cy + ay * L * d); q.quadraticCurveTo(cx + ax * L * .5 + ay * w * f, cy + ay * L * .5 - ax * w * f, cx, cy); q.fill(); } };
  const D1 = [['#7a1420', 1.25, 1.06], ['#e0431c', 1, 1], ['#ff8a2a', .55, .8]], D2 = [['#a8261a', 1.25, 1.07], ['#ff8a2a', 1, 1], ['#ffd45a', .6, .84]], D3 = [['#d9541c', 1.2, 1.06], ['#ffd45a', 1, 1], ['#fff6cc', .6, .86]];
  for (const s of [-1, 1]) canh(s * 1.42 * mo, 20, 8, D1); for (const s of [-1, 1]) canh(s * .95 * mo, 23, 9, D1); for (const s of [-1, 1]) canh(s * .5 * mo, 25, 9, D2); canh(0, 26, 10, D2);
  for (const s of [-1, 1]) canh(s * .72 * mo, 15, 7, D3); canh(0, 17, 8, D3);
  const d = q.getImageData(0, 0, 48, 40); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; q.putImageData(d, 0, 0); return kSen[k] = c;
}
const luoiLua = [];                       // lưỡi lửa mọc từ đất, 6 khung
for (let k = 0; k < 6; k++) { const [c, q] = vai(20, 36); for (const [m, w, h] of [['#a8261a', 9, 32], ['#ff7a22', 7, 25], ['#ffd45a', 4, 16], ['#fff6cc', 2, 8]]) { q.fillStyle = m; for (let y = 0; y < h; y += 2) { const u = y / h, ww = w * Math.sin(PI * (.32 + u * .68)) * (1 - u * .35), dx = Math.sin(u * 4 + k * 1.05) * 3 * u; q.fillRect(Math.round((10 + dx - ww) / 2) * 2, 34 - y, Math.max(2, Math.round(ww) * 2), 2); } } luoiLua.push(c); }
function lua(x, y, s, k) { const c = luoiLua[Math.floor(t * 14 + k * 1.7) % 6]; g.drawImage(c, Math.round(x - 10 * s), Math.round(y - 34 * s), Math.round(20 * s), Math.round(36 * s)); }
// ---- chữ Trảm viết từng nét
const NET = [[[.05, .14], [.47, .13]], [[.09, .27], [.09, .59]], [[.09, .27], [.43, .27], [.43, .59]], [[.09, .43], [.43, .43]], [[.09, .58], [.43, .58]], [[.0, .74], [.52, .72]], [[.26, .0], [.26, 1]], [[.93, .05], [.62, .19]], [[.62, .17], [.61, .52], [.5, .96]], [[.62, .43], [1.02, .41]], [[.83, .43], [.83, 1]]];
const [CN, qn] = vai(180, 180);
function veChu(p, trang) {                // p: số nét đã viết (lẻ được)
  qn.clearRect(0, 0, 180, 180); const S = 120, X = 28, Y = 28;
  for (const [mau, them_] of trang ? [['#ffffff', 2]] : [['#c8ffe8', 3.5], ['#4fd6a4', 2], ['#0e1228', 0]]) { qn.fillStyle = mau;
    NET.forEach((n, i) => { const u = kep(p - i, 0, 1); if (u <= 0) return; let L = 0; const d = []; for (let j = 1; j < n.length; j++) { const l = Math.hypot(n[j][0] - n[j - 1][0], n[j][1] - n[j - 1][1]); d.push(l); L += l; }
      const m = Math.ceil(L * S / 1.5); for (let k = 0; k <= m * u; k++) { let s = k / m * L, j = 0; while (j < d.length - 1 && s > d[j]) s -= d[j++]; const q = kep(s / d[j], 0, 1), x = lan(n[j][0], n[j + 1][0], q), y = lan(n[j][1], n[j + 1][1], q), v = k / m, w = (8.6 - 3.6 * v + (v > .9 ? 1.2 : 0) + Math.sin(v * 20 + i) * .5) + them_; qn.fillRect(Math.round((X + x * S - w / 2) / 2) * 2, Math.round((Y + y * S - w / 2) / 2) * 2, Math.round(w / 2) * 2 + 1, Math.round(w / 2) * 2 + 1); } }); }
  return CN;
}
// ================================================================ ba chiêu
const chop = (t0, d) => t >= t0 && t < t0 + d;
function luc(t0, fn) { moc.push([t0, fn]); }
function day(f, d, T0, T) { f.day = { x: f.x, d, t0: T0, T }; }   // văng nhanh lúc đầu rồi trượt chậm dần
const CANH = [
  { ten: 'Kiếm tông: Khiêu Nguyệt Kiếm', dai: 2.3, nhin() { return (A.x + E.x) / 2 + 4; }, cham: [.42, 1.85], cac: [[.5, 'Gom lực: lưỡi kiếm sáng dài dần'], [.78, 'Đánh xuống: chỉ 3 khung hình'], [.83, 'Va chạm: khựng, chớp, văng 1 ô'], [1.1, 'Dư âm: bụi sát đất, vết rạch trên sàn']],
    vao() {
      A = { k: 'kiem-tong', x: -58, z: 30 }; E = { k: 'nho-mon', x: 44, z: 34, trai: true }; cam = [10, -28];
      luc(.8, () => { Map_.themVet({ loai: 'chem', x: A.x, z: A.z, goc: 0, r: 108, quet: [-1.05, 1.05], day: 8, mau: '#9fd4ff', doi: 6 }); for (let i = 0; i < 26; i++) { const a = lan(-1, 1, i / 25); buiThap(A.x + Math.cos(a) * 104, A.z + Math.sin(a) * 104, a + .5, rand(120, 280), rand(10, 18), .6); } });
      luc(.83, () => { E.trang = .06; E.trungT = t; dungHinh = .075; rung = 5; noi('128', E.x + 34, E.z, 126, '#ffe27a'); day(E, O, .905, .4);
        for (let i = 0; i < 26; i++) tia(E.x + 6, E.z + 4, 50, rand(-1.1, 1.1), rand(260, 640), rand(-40, 220), ['#ffffff', '#bfe2ff', '#8fc4fa'][i % 3], .4, 4);
        for (let i = 0; i < 14; i++) da(A.x + 96 * Math.cos(i / 6.5 - 1), A.z + 96 * Math.sin(i / 6.5 - 1), i / 6.5 - 1, rand(70, 210), rand(150, 330), 2 + i % 3); });
    },
    buoc(dt) {
      const u = kep((t - .5) / .28, 0, 1);
      if (t < .5) [A.dt, A.i] = ['dung', t * 6]; else if (t < .78) [A.dt, A.i] = ['danh3', t < .58 ? 1 : 2]; else if (t < .8) [A.dt, A.i] = ['danh3', 3]; else if (t < 1.25) [A.dt, A.i] = ['danh3', 4 + (t - .8) * 7]; else [A.dt, A.i] = ['dung', t * 6];
      A.vien = t >= .5 && t < .78 ? '#d6eeff' : 0; A.va = u * .9;
      if (t >= .5 && t < .78 && Math.random() < dt * 60) { const a = rand(0, 6.28), r = rand(50, 80); them({ loai: 'tia', x: A.x + Math.cos(a) * r, z: A.z + Math.sin(a) * r, h: rand(10, 60), vx: -Math.cos(a) * r * 3.4, vz: -Math.sin(a) * r * 3.4, vh: 40, g: 0, mau: '#bfe2ff', c: 2, doi: .28 }); }
    },
    dat(ox, oy) { if (t >= .5 && t < .8) quatDat(ox + A.x, oy + A.z * K, 2 * O + 8, 0, PI / 3, kep((t - .5) / .28, 0, 1), '#5fffc0'); },
    truoc(ox, oy) {
      const x = ox + A.x, y = oy + A.z * K, u = kep((t - .5) / .28, 0, 1);
      if (t >= .5 && t < .78) {            // lưỡi sáng dài dần, ánh sáng chạy lên mũi
        const hx = x - 14, hy = y - 58, dx = -.68, dy = -.73, L = lan(34, 112, ez(u)), n = Math.round(L / 1.4);
        for (const [m, w] of [['#4a78d0', 9], ['#8fc4fa', 6], ['#ffffff', 3]]) { g.fillStyle = m; for (let i = 6; i < n; i++) { const q = i / n, r = w * (q > .8 ? (1 - q) * 5 : 1) * (.5 + u * .5); g.fillRect(Math.round(hx + dx * i * 1.4 - r / 2), Math.round(hy + dy * i * 1.4 - r / 2), Math.ceil(r), Math.ceil(r)); } }
        const k = (t * 5) % 1; quang(g, hx + dx * L * k, hy + dy * L * k, 18, '#ffffff', .8); quang(g, hx + dx * L, hy + dy * L, 30 + u * 30, '#8fc4fa', .7 * u);
        const s = Math.round(4 + u * 8 * Math.abs(Math.sin(t * 24))), tx = Math.round(hx + dx * L), ty = Math.round(hy + dy * L); g.fillStyle = '#fff'; g.fillRect(tx - s, ty - 1, s * 2, 2); g.fillRect(tx - 1, ty - s, 2, s * 2);
      }
      if (t >= .78 && t < 1.08) { const v = t - .78; const dau = kep(v / .05, 0, 1), duoi = kep((v - .05) / .24, 0, 1); luoiLiem(x, y - 44, 116, -1.9, 1.15, dau, duoi * .85, 58 * (1 - duoi * .75), ['#2b4fa8', '#8fc4fa', '#ffffff'], 1 - duoi ** 3); }
      if (chop(.83, .13)) sao(ox + E.x - 8, oy + E.z * K - 52, 74, (t - .83) / .13, '#d6eeff', '#5a8ae0');
    },
    sang(D, ox, oy) { if (t > .5 && t < .8) D(ox + A.x - 40, oy + A.z * K - 60, 190, '#8fc4fa', .9 * kep((t - .5) / .28, 0, 1)); if (chop(.78, .3)) D(ox + A.x + 60, oy + A.z * K - 30, 300, '#cfe6ff', 1 - (t - .78) / .3); } },

  { ten: 'Đan tông: Liên Hỏa', dai: 3.5, nhin() { return t < .9 ? A.x + 90 : t < 1.58 ? this.vt()[0] + 10 : E.x - 20; }, cham: [.42, 2.95], cac: [[.5, 'Gom lực: sen lửa mở từng cánh'], [.86, 'Bay chậm, để lại tàn lửa'], [1.58, 'Va chạm: chớp tròn, vòng lửa rộng 2,5 ô'], [1.95, 'Dư âm: khói cuộn lên, cánh sen thành tro']],
    vao() {
      A = { k: 'dan-tong', x: -190, z: 26 }; E = { k: 'kiem-tong', x: 104, z: 32, trai: true }; cam = [-30, -40];
      luc(1.58, () => { const x = E.x - 14, z = E.z; this.no = [x, z]; E.trang = .07; E.trungT = t; E.nga = 1; dungHinh = .08; rung = 8; noi('210', E.x + 10, z, 124, '#ffb060'); day(E, 1.5 * O, 1.66, .55);
        Map_.themVet({ loai: 'chay', x, z, r: 78, doi: 7 });
        for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; buiThap(x + Math.cos(a) * 60, z + Math.sin(a) * 60, a, rand(190, 270), rand(11, 18), .6, i % 2 ? BUI : KHOI); }
        for (let i = 0; i < 16; i++) da(x, z, rand(0, 6.28), rand(60, 210), rand(200, 420), 2 + i % 3);
        for (let i = 0; i < 40; i++) tia(x, z, 30, rand(0, 6.28), rand(120, 420), rand(40, 380), ['#fff6cc', '#ffd45a', '#ff7a22'][i % 3], .45, 3);
        for (let i = 0; i < 26; i++) { const a = rand(0, 6.28), v = rand(40, 190); them({ loai: 'canh', x: x + Math.cos(a) * 20, z: z + Math.sin(a) * 20, h: rand(30, 70), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: rand(90, 220), g: 170, can: 1.6, luon: 40, c: 2 + i % 2, doi: rand(1.2, 1.9) }); } });
      for (let i = 0; i < 26; i++) luc(1.68 + i * .024, () => { const [x, z] = this.no; khoi(x + rand(-12, 12) * (1 + i * .05), z - 2, 14, 95 + i * 11 + rand(-15, 15), 15 + i * .5 + rand(0, 8), rand(.8, 1.15), KHOI, rand(-24, 24) * i / 16); hat[hat.length - 1].nong = 1; });
    },
    vt() { const p = kep((t - .86) / .72, 0, 1); return [lan(A.x + 72, E.x - 12, p), lan(A.z, E.z, p) + 1, 50 - Math.sin(p * PI) * -8 + Math.sin(t * 9) * 2]; },
    buoc(dt) {
      if (t < .5) [A.dt, A.i] = ['dung', t * 6]; else if (t < .86) [A.dt, A.i] = ['phep', 1 + (t - .5) * 7]; else if (t < 1.2) [A.dt, A.i] = ['phep', 4 + (t - .86) * 9]; else [A.dt, A.i] = ['dung', t * 6];
      A.vien = t >= .5 && t < .86 ? '#ffb060' : 0; A.va = .8 * kep((t - .5) / .36, 0, 1);
      if (t > .86 && t < 1.58 && Math.random() < dt * 55) { const [x, z, h] = this.vt(); them({ loai: 'canh', x: x - 10, z, h: h + rand(-10, 12), vx: rand(-60, -10), vh: rand(-10, 30), g: 60, c: 2, luon: 20, doi: rand(.35, .6) }); }
      if (t > 1.7 && t < 2.9 && Math.random() < dt * 26) them({ loai: 'tia', x: E.x + rand(-34, 34), z: E.z + rand(-6, 8), h: rand(4, 14), vh: rand(50, 100), g: 0, can: .5, mau: ['#ffd45a', '#ff7a22'][Math.floor(rand(0, 2))], c: 2, doi: .5 });
    },
    dat(ox, oy) {
      if (t > .86 && t < 1.58) { const [x, z] = this.vt(); quang(g, ox + x, oy + z * K, 60, '#ff7a22', .5); elip(ox + E.x - 12, oy + E.z * K, 2.5 * O, 2, '#5fffc0', .75 * kep((t - .86) * 8, 0, 1)); }
      if (this.no && t > 1.6) this.vongLua(ox, oy, 1);
    },
    vongLua(ox, oy, nua) {
      const [x, z] = this.no, v = t - 1.6, R = 2.5 * O * ez3(v / .24), X = ox + x, Y = oy + z * K, tan = kep((v - .35) / .7, 0, 1); if (tan >= 1) return;
      const n = 30; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + .1; if ((Math.sin(a) < 0) !== (nua === 1)) continue; const s = (1.05 + .3 * Math.sin(i * 2.7)) * (1 - tan) * kep(v / .06, .3, 1) * (nua === 1 ? .85 : 1); if (s > .15) lua(X + Math.cos(a) * R, Y + Math.sin(a) * R * K + 3, s, i); }
      if (v < .3) { elip(X, Y, R * 1.06, 3, '#fff0b0', 1 - v / .3, nua); elip(X, Y, R * .8, 2, '#ff9a40', .7 * (1 - v / .3), nua); }
    },
    truoc(ox, oy) {
      if (t >= .5 && t < 1.58) {
        let x, y, mo, s; if (t < .86) { const u = (t - .5) / .36; x = ox + A.x + lan(54, 72, u); y = oy + A.z * K - 50; mo = ez(u); s = lan(.5, 1.35, u); quang(g, x, y, 40 + 46 * u, '#ff7a22', .7 * u); }
        else { const [a, z, h] = this.vt(); x = ox + a; y = oy + z * K - h; mo = 1; s = 1.35 + .12 * Math.sin(t * 16); quang(g, x, y, 92, '#ff7a22', .75); }
        const c = sen(mo), w = Math.round(48 * s), h = Math.round(40 * s); g.drawImage(c, Math.round(x - w / 2), Math.round(y - h * .62), w, h); quang(g, x, y, 26, '#fff6cc', .8);
      }
      if (this.no && t > 1.6) this.vongLua(ox, oy, 2);
      if (chop(1.58, .16)) { const [x, z] = this.no, u = (t - 1.58) / .16, X = ox + x, Y = oy + z * K - 40; for (const [m, R0, tat] of [['#ff7a22', 98, .35], ['#ffd45a', 80, .5], ['#ffffff', 62, .85]]) tron(X, Y, R0 * (.5 + .5 * ez3(u * 2.2)) * (1 - tat * u ** 2), m); g.globalAlpha = 1; quang(g, X, Y, 190, '#ff9a40', 1 - u); }
      if (t > 1.7 && t < 2.9 && E.dt) { const a = kep((2.9 - t) * 2, 0, 1); for (let i = 0; i < 4; i++) lua(ox + E.x - 34 + i * 23, oy + E.z * K + 2 - (i % 2) * 6, (.42 + .1 * (i % 3)) * a, i + 3); }
    },
    sang(D, ox, oy) { if (t > .5 && t < .86) D(ox + A.x + 72, oy + A.z * K - 40, 220, '#ff9a50', kep((t - .5) / .36, 0, 1)); if (t >= .86 && t < 1.58) { const [x, z] = this.vt(); D(ox + x, oy + z * K - 20, 260, '#ff9a50', 1); } if (t > 1.58 && t < 2.7) D(ox + this.no[0], oy + this.no[1] * K - 10, 420, '#ffb060', kep(1 - (t - 1.9) / .8, 0, 1)); } },

  { ten: 'Nho môn: Chữ Trảm', dai: 2.9, nhin() { return t < 1.04 ? A.x + 90 : E.x - 30; }, cham: [.42, 2.35], cac: [[.5, 'Gom lực: viết từng nét'], [1.0, 'Đánh xuống: viết xong, cả chữ phóng đi'], [1.3, 'Va chạm: chữ vỡ thành mực, văng 1 ô'], [1.62, 'Dư âm: giọt mực rơi, thấm xuống sàn']],
    vao() {
      A = { k: 'nho-mon', x: -170, z: 28 }; E = { k: 'dan-tong', x: 142, z: 32, trai: true }; cam = [-10, -48];
      luc(1.04, () => { for (let i = 0; i < 10; i++) buiThap(A.x + 80, A.z + rand(-20, 20), PI + rand(-.8, .8), rand(80, 170), rand(8, 13), .4); });
      luc(1.3, () => { const x = E.x - 14, z = E.z; E.trang = .06; E.trungT = t; dungHinh = .08; rung = 6; noi('152', E.x, z, 124, '#a8ffdc'); day(E, O, 1.38, .42);
        for (const n of NET) for (let k = 0; k < 5; k++) { const q = rand(0, 1), p = n[0], e = n[n.length - 1], px = (lan(p[0], e[0], q) - .5) * 110, py = (1 - lan(p[1], e[1], q)) * 100 + 14; them({ loai: 'muc', x: x + px * .6, z: z + rand(-2, 10), h: py, vx: rand(40, 260) + px, vz: rand(-110, 110), vh: rand(20, 240), g: 760, can: .8, c: 2 + Math.floor(rand(0, 1) ** 2 * 4), doi: 3, tham: '#0d1126' }); }
        for (let i = 0; i < 16; i++) tia(x, z, 55, rand(-1, 1), rand(150, 380), rand(-60, 200), ['#ffffff', '#c8ffe8', '#4fd6a4'][i % 3], .3, 3);
        for (let i = 0; i < 14; i++) buiThap(x, z, rand(-1.3, 1.3), rand(140, 300), rand(10, 17), .55, i % 2 ? BUI : MUC);
        Map_.themVet({ loai: 'chem', x: x - 80, z, goc: 0, r: 92, quet: [-.85, .85], day: 7, mau: '#7df0c8', doi: 6 }); });
    },
    buoc(dt) {
      if (t < .5) [A.dt, A.i] = ['dung', t * 6]; else if (t < .96) [A.dt, A.i] = ['danh1', 2 + Math.floor((t - .5) * 12) % 3]; else if (t < 1.0) [A.dt, A.i] = ['danh3', 3]; else if (t < 1.45) [A.dt, A.i] = ['danh3', 4 + (t - 1) * 7]; else [A.dt, A.i] = ['dung', t * 6];
      A.vien = t >= .5 && t < 1 ? '#7df0c8' : 0; A.va = .8 * kep((t - .5) / .4, 0, 1);
      if (t > .5 && t < .96 && Math.random() < dt * 30) them({ loai: 'muc', x: A.x + 72 + rand(-30, 40), z: A.z + 4, h: rand(30, 90), vh: 0, g: 600, c: 1, doi: 2, tham: '#0d1126' });
    },
    dat(ox, oy) { if (t > .5 && t < 1.3) { const a = kep((t - .5) * 6, 0, 1) * .7, x = ox + A.x + 40, y = oy + A.z * K, r = 1.5 * O * K; g.strokeStyle = '#5fffc0'; g.fillStyle = '#5fffc0'; g.globalAlpha = a * .13; g.fillRect(x, y - r, 6 * O, r * 2); g.globalAlpha = a; g.lineWidth = 2; g.strokeRect(Math.round(x), Math.round(y - r), 6 * O, Math.round(r * 2)); g.globalAlpha = 1; } },
    truoc(ox, oy) {
      const x0 = A.x + 84, y0 = A.z * K - 74;
      if (t >= .5 && t < 1.04) { const p = (t - .5) / .46 * 11, nap = t > .96; quang(g, ox + x0, oy + y0, 90, '#4fd6a4', .45 * kep(p / 11, 0, 1)); const s = nap ? 1 + .14 * Math.sin((t - .96) / .08 * PI) : 1, w = Math.round(168 * s); g.drawImage(veChu(p, nap && t < .985), Math.round(ox + x0 - w / 2), Math.round(oy + y0 - w / 2), w, w); }
      if (t >= 1.04 && t < 1.3) {          // cả chữ phóng đi, kéo theo vệt mực ngang
        const p = ((t - 1.04) / .26) ** 1.25, xe = E.x - 20; const x = lan(x0, xe, p);
        const L = Math.min(x - x0 + 20, 190); for (let i = 0; i < 9; i++) { const yy = oy + y0 - 50 + i * 13, l = L * (.55 + .45 * Math.sin(i * 2.3 + 1) ** 2); for (const [m, w] of [['#4fd6a4', 6], ['#0e1228', 3]]) { g.fillStyle = m; for (let k = 0; k < l; k += 3) { const h = Math.max(1, w * (1 - k / l)); g.globalAlpha = .9 * (1 - k / l * .6); g.fillRect(Math.round(ox + x - k), Math.round(yy - h / 2), 3, Math.ceil(h)); } } } g.globalAlpha = 1;
        const c = veChu(11, false); g.drawImage(c, Math.round(ox + x - 96), Math.round(oy + y0 - 84), 192, 168); luoiLiem(ox + x - 46, oy + E.z * K - 52, 108, -1.1, 1.1, 1, 0, 30, ['#0e1228', '#4fd6a4', '#e8fff6'], .95); quang(g, ox + x + 20, oy + y0 + 10, 90, '#7df0c8', .5);
      }
      if (chop(1.3, .14)) sao(ox + E.x - 8, oy + E.z * K - 56, 84, (t - 1.3) / .14, '#c8ffe8', '#2f9f7c');
      if (chop(1.3, .1)) { g.globalAlpha = .9; g.drawImage(veChu(11, true), Math.round(ox + E.x - 100), Math.round(oy + E.z * K - 146), 180, 168); g.globalAlpha = 1; }
    },
    sang(D, ox, oy) { if (t > .5 && t < 1.04) D(ox + A.x + 84, oy + A.z * K - 50, 230, '#9fffe0', .9 * kep((t - .5) / .4, 0, 1)); if (t >= 1.04 && t < 1.6) D(ox + (t < 1.3 ? lan(A.x, E.x, (t - 1.04) / .26) : E.x), oy + E.z * K - 40, 300, '#9fffe0', kep(1 - (t - 1.35) / .25, 0, 1)); } },
];
function vao(i) { _s = 4242 + i; hat = []; chuNoi = []; vong = []; Map2 = []; moc = []; t = 0; rung = 0; dungHinh = 0; Map_.khoi(); sc = CANH[i]; sc.no = null; E = null; sc.vao(); for (const f of [A, E]) { f.h = 0; f.dt = 'dung'; f.i = 0; f.trang = 0; } cam = [...cam]; camG = sc.nhin(); }
function buoc(dt) {
  // dừng hình chỉ hai người, hiệu ứng vẫn chạy: thời gian chung không dừng nên cảnh khác không bị khựng
  const t1 = t + dt; moc.sort((a, b) => a[0] - b[0]); while (moc.length && moc[0][0] <= t1) { t = moc[0][0]; moc.shift()[1](); } t = t1;
  const giu = A.dt, gi = A.i; sc.buoc(dt); if (dungHinh > 0) { A.dt = giu; A.i = gi; dungHinh -= dt; }
  const tr = E.trungT; if (tr === undefined) { E.dt = 'dung'; E.i = t * 6 + 2; } else { const v = t - tr; E.trang = Math.max(0, .06 - v); if (E.nga) { E.dt = 'nga'; E.i = v < .08 ? 0 : 1 + (v - .08) * 11; E.h = v > .08 && v < .5 ? Math.sin((v - .08) / .42 * PI) * 38 : 0; if (E.h === 0 && v > .5 && !E.dap) { E.dap = 1; rung = 3; for (let i = 0; i < 12; i++) buiThap(E.x + rand(-40, 40), E.z, rand(0, 6.28), rand(50, 130), rand(8, 14), .5); } } else if (v < .55) { E.dt = 'trung'; E.i = v < .08 ? 0 : 1 + (v - .08) * 6; } else { E.dt = 'dung'; E.i = t * 6; } }
  if (E.day) { const d = E.day, p = (t - d.t0) / d.T; if (p > 0 && p <= 1) { const x = d.x + d.d * ez3(p); if (!E.nga && Math.random() < dt * 60 && p < .75) buiThap(E.x - 8, E.z + rand(-4, 8), PI + rand(-.6, .6), rand(20, 60), rand(6, 10), .42); E.x = x; } }
  rung = Math.max(0, rung - dt * 22); camG += (sc.nhin() - camG) * (1 - Math.exp(-7 * dt)); buocHat(dt); Map_.buoc(dt);
  if (E.day) cam[0] += ((A.x + E.x) / 2 + 4 - cam[0]) * (1 - Math.exp(-2.2 * dt));   // máy quay đuổi theo chậm một nhịp
}
function ve(gan) {
  const z = gan ? 3 : 1; VW = 1440 / z; VH = 810 / z; const w = Math.random, giu = _s; g.globalAlpha = 1;
  const cx = (gan ? camG : cam[0]) + (rung > .3 ? Math.round(Math.sin(t * 90) * rung) : 0), cy = cam[1] + (gan ? 12 : -14) + (rung > .3 ? Math.round(Math.cos(t * 77) * rung * .6) : 0);
  const ox = Math.round(VW / 2 - cx), oy = Math.round(VH / 2 - cy), X = VW / 2 - ox, Y = VH / 2 - oy;
  g.fillStyle = '#0a0713'; g.fillRect(0, 0, VW, VH); Map_.nen(g, X, Y, VW, VH, t, 0);
  for (const m of Map2) { const r = Math.round(m.r * kep(m.t * 12, .4, 1)), x = Math.round(ox + m.x), y = Math.round(oy + m.z * K); g.globalAlpha = .8 * kep((2.6 - m.t) / 1.6, 0, 1); g.fillStyle = m.mau; g.fillRect(x - r, y - 1, r * 2, 3); g.fillRect(x - Math.round(r * .7), y - 1 - Math.ceil(r * .3), Math.round(r * 1.4), 3 + 2 * Math.ceil(r * .3)); if (m.t < .5) { g.globalAlpha = 1 - m.t * 2; g.fillStyle = '#7df0c8'; g.fillRect(x - Math.round(r * .5), y - 1 - Math.ceil(r * .3), r, 1); } } g.globalAlpha = 1;
  sc.dat(ox, oy); bong(A, ox, oy); bong(E, ox, oy);
  const ds = Map_.vat(t); for (const f of [A, E]) ds.push([f.z * K, () => nguoi(f, ox, oy)]); for (const p of hat) if (p.loai !== 'tia' && p.loai !== 'canh') ds.push([p.z * K + (p.loai === 'bui' ? 3 : 0), () => veHat(p, ox, oy)]);
  ds.sort((a, b) => a[0] - b[0]); for (const [, f] of ds) f(g, ox, oy);
  sc.sang(Map_.den, ox, oy); Map_.anhSang(g, ox, oy, VW, VH, t, 0);
  for (const p of hat) if (p.loai === 'tia' || p.loai === 'canh') veSang(p, ox, oy); sc.truoc(ox, oy);
  for (const c of chuNoi) { const k = c.t < .08 ? 1.25 : 1; viet(g, c.s, ox + c.x, oy + c.z * K - c.h - ez(c.t / .5) * 22, c.mau, { canh: .5, co: Math.round(c.co * k), a: kep((1.1 - c.t) * 4, 0, 1) }); }
  _s = giu; RA.imageSmoothingEnabled = false; RA.drawImage(C, 0, 0, VW, VH, 0, 0, 1440, 810);
  RA.fillStyle = 'rgba(12,10,26,.82)'; RA.fillRect(0, 0, 1440, 66); viet(RA, sc.ten, 26, 2, '#ffd257', { co: 52 }); viet(RA, gan ? 'Chậm 4 lần, phóng gần' : 'Tốc độ thật', 1414, 10, '#d8dcf0', { co: 36, canh: 1 });
  if (gan) { let s, n = 0; sc.cac.forEach(([t0, c], i) => { if (t >= t0) { s = c; n = i + 1; } }); if (s) { RA.fillRect(0, 736, 1440, 74); viet(RA, s, 720, 744, '#fff2d0', { co: 52, canh: .5 }); for (let i = 0; i < 4; i++) { RA.fillStyle = i < n ? '#ffd257' : '#4a4668'; RA.fillRect(660 + i * 32, 724, 24, 6); } RA.fillStyle = 'rgba(12,10,26,.82)'; } }
}
const DS = [];                            // mọi khung hình của clip: [cảnh, thời điểm, bước, gần]
CANH.forEach((c, i) => { for (let k = 0; k < c.dai * 60; k++) DS.push([i, k === 0, 1 / 60, 0]); const n0 = Math.round(c.cham[0] * 240), n1 = Math.round(c.cham[1] * 240); for (let k = n0; k < n1; k++) DS.push([i, k === n0, 1 / 240, 1, n0]); });
let dang = -1;
function khungSo(n) { while (dang < n) { const [i, moi, dt, gan, n0] = DS[++dang]; if (moi) { vao(i); for (let k = 0; k < (n0 || 0); k++) buoc(dt); } buoc(dt); } ve(DS[n][3]); }
window.sanSang = Promise.all([taiHinh(() => {}), document.fonts.load('52px VT323', 'ẦÂ')]).then(() => DS.length);
window.dem=()=>{const o={};for(const p of hat)o[p.loai]=(o[p.loai]||0)+1;return JSON.stringify([t.toFixed(3),o,hat.filter(p=>p.loai==='da'||p.loai==='tia').slice(0,3)])};
