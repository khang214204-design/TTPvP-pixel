// Bộ chiêu của ba phái, dùng chung cho map cốt truyện và trận đấu. Không phụ thuộc trang nào.
// Toạ độ nhận vào là toạ độ map (x, y của chân). Bên trong đổi sang mặt đất: z = y / K, để vòng tròn, góc quạt và khoảng cách tính đúng.
// Mỗi chiêu mạnh đi đủ bốn bước: gom lực, đánh xuống, va chạm, dư âm.
//
//   const BC = taoBoChieu({ kiem: ảnh phi kiếm, chan: (x, y) => bị chặn hay không, dich: () => [mục tiêu] });
//   BC.tung(phai, so, nguoi, goc, diem)   so 0..3 là chiêu, 4 là đánh thường; goc là góc trên mặt đất; diem {x, y} cho chiêu đặt tại điểm
//   BC.buoc(dt); BC.veDat(g); BC.vatDung() -> [{ y, ve(g) }]; BC.veSang(g); BC.den() -> [[x, y, r, màu, độ sáng]]
//   nguoi: { x, y, goc, dt, i, khoa, nhanh }. Bộ chiêu ghi dt, i (động tác, khung hình) và khoa (đang ra đòn, chưa đi được).
//   mục tiêu: { x, y, trung({ st, goc, day, nga, khung }) }
//   BC.ne(phai, nguoi, goc); BC.do(nguoi, giữ); BC.danhNguoi(nguoi, đòn) khi mục tiêu đánh lại. nguoi có thêm: mau, linh (0 đến 100), suc (0 đến 3), phan (giây còn được phản kích)
window.taoBoChieu = ({ K = .5, kiem, muot, chan = () => false, dich = () => [], vaCham = null } = {}) => {
  addEventListener('gocnhin', e => { K = e.detail; }); // K: độ sâu của sàn theo máy nhìn, khu nào khác 2:1 thì di.js báo
  const O = 52, PI = Math.PI, NGOC = '#5fffc0', XANH = ['#2b4fa8', '#8fc4fa', '#ffffff'], NGOCS = ['#2f9f7c', '#a8ffdc', '#ffffff'];
  const rand = (a, b) => a + Math.random() * (b - a), kep = (v, a, b) => v < a ? a : v > b ? b : v, lan = (a, b, p) => a + (b - a) * p, tron = Math.round;
  const ez = p => 1 - (1 - kep(p, 0, 1)) ** 2, ez3 = p => 1 - (1 - kep(p, 0, 1)) ** 3, ti = (t, a, d) => kep((t - a) / d, 0, 1), trong = (t, a, d) => t >= a && t < a + d;
  let g, gio = 0, rung = 0, tay = null;           // tay: chiêu đang điều khiển người
  const hat = [], so = [], dau = [], anhMo = [], CH = [], hoi = new Map();
  const vai = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.imageSmoothingEnabled = false; return [c, q]; };

  // ---------------------------------------------------------------- đồ vẽ
  const kSang = {};
  function quang(q, x, y, r, mau, a) {
    r = Math.max(4, tron(r / 8) * 8); const k = r + mau; let c = kSang[k];
    if (!c) { let v; [c, v] = vai(r * 2, r * 2); const n = parseInt(mau.slice(1), 16), rgb = `${n >> 16},${n >> 8 & 255},${n & 255}`, d = v.createRadialGradient(r, r, 0, r, r, r); for (let i = 0; i <= 8; i++) d.addColorStop(i / 8, `rgba(${rgb},${((1 - i / 8) ** 2).toFixed(3)})`); v.fillStyle = d; v.fillRect(0, 0, r * 2, r * 2); kSang[k] = c; }
    const o = q.globalCompositeOperation, al = q.globalAlpha; q.globalCompositeOperation = 'lighter'; q.globalAlpha = kep(a, 0, 1); q.drawImage(c, tron(x - r), tron(y - r)); q.globalCompositeOperation = o; q.globalAlpha = al;
  }
  const kCuon = {}, BUI = ['#efe2cf', '#cdbcae', '#9c8d92'], KHOI = ['#a094a4', '#74697c', '#4b4356'], NONG = ['#ffb060', '#c9562a', '#6a3436'], MUC = ['#3a4468', '#1c2340', '#0d1126'];
  function cuon(r, mau, kieu) {                   // cuộn khói, bụi: lồi lõm, ô 2 px, ba bậc sáng
    r = Math.max(4, tron(r / 2) * 2); const k = r + mau[0] + kieu; if (kCuon[k]) return kCuon[k];
    const [c, q] = vai(r * 2 + 4, r * 2 + 4), n = 5 + kieu % 3;
    for (let y = -r; y <= r; y += 2) for (let x = -r; x <= r; x += 2) { const R = r * (.84 + .16 * Math.sin(Math.atan2(y, x) * n + kieu * 1.7)), d = Math.hypot(x, y); if (d > R) continue; const s = (-y * .8 - x * .4) / r + (1 - d / R) * .5; q.fillStyle = mau[s > .55 ? 0 : s > -.1 ? 1 : 2]; q.fillRect(x + r, y + r, 2, 2); }
    return kCuon[k] = c;
  }
  const kChu = new Map();
  function chu(s, x, y, mau, co, a = 1) {
    const k = s + mau + co; let c = kChu.get(k);
    if (!c) { if (kChu.size > 200) kChu.clear(); let q; [c, q] = vai(4, 4); q.font = `${co}px VT323, monospace`; c.width = Math.ceil(q.measureText(s).width) + 6; c.height = Math.ceil(co * 1.2) + 4; q.font = `${co}px VT323, monospace`; q.fillStyle = '#1a0c12'; for (const [i, j] of [[-2, 0], [2, 0], [0, -2], [0, 2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) q.fillText(s, 3 + i, tron(co * .9) + 2 + j); q.fillStyle = mau; q.fillText(s, 3, tron(co * .9) + 2); kChu.set(k, c); }
    g.globalAlpha = a; g.drawImage(c, tron(x - c.width / 2), tron(y)); g.globalAlpha = 1;
  }
  function elip(x, y, r, day, mau, a, nua = 0, ho = 1) { // vòng trên mặt đất; nua 1: nửa sau lưng, 2: nửa trước mặt
    g.fillStyle = mau; const n = Math.max(12, tron(r * 2.2)), b = nua === 1 ? PI : 0, e = nua ? PI : 2 * PI; g.globalAlpha = a;
    for (let i = 0; i < n; i++) { if (ho < 1 && i * 7 % 10 / 10 > ho) continue; const q = b + e * i / n; g.fillRect(tron(x + Math.cos(q) * r), tron(y + Math.sin(q) * r * K), 3, day); } g.globalAlpha = 1;
  }
  // vùng đánh của mình: viền ngọc liền, có nét tối bên dưới để rõ trên cỏ
  function vung(ve, day, a) { g.fillStyle = NGOC; g.globalAlpha = a * .14; ve(1); g.fill(); g.globalAlpha = a * .2; ve(day); g.fill(); ve(1); g.lineJoin = 'round'; g.strokeStyle = '#0a2e28'; g.lineWidth = 5; g.globalAlpha = a * .45; g.stroke(); g.strokeStyle = NGOC; g.lineWidth = 2; g.globalAlpha = a; g.stroke(); g.globalAlpha = 1; }
  const D = { // hình vùng đánh theo mặt đất, x y là toạ độ map
    quat: (x, y, r, a, nua) => k => { g.beginPath(); g.moveTo(x, y); for (let i = 0; i <= 24; i++) { const q = a - nua + 2 * nua * i / 24; g.lineTo(x + Math.cos(q) * r * k, y + Math.sin(q) * r * K * k); } g.closePath(); },
    tron: (x, y, r) => k => { g.beginPath(); g.ellipse(x, y, Math.max(1, r * k), Math.max(1, r * K * k), 0, 0, 2 * PI); g.closePath(); },
    duong: (x, y, dai, rong, a) => k => { const c = Math.cos(a), s = Math.sin(a); g.beginPath(); for (const [u, v] of [[0, -rong], [dai * k, -rong], [dai * k, rong], [0, rong]]) g.lineTo(x + c * u - s * v, y + (s * u + c * v) * K); g.closePath(); },
    vuong: (x, y, r) => k => { g.beginPath(); g.rect(x - r * k, y - r * K * k, r * 2 * k, r * 2 * K * k); },
  };
  function cau(x, y, r, mau) { g.fillStyle = mau; for (let q = -tron(r / 2) * 2; q <= r; q += 2) { const a = Math.asin(kep(q / r, -1, 1)), W = Math.sqrt(Math.max(0, r * r - q * q)), l = tron((W + Math.sin(a * 9 + r * .2) * r * .05) / 2) * 2, w = tron((W + Math.sin(a * 11 + 2 + r * .2) * r * .05) / 2) * 2; if (W > 3) g.fillRect(tron(x) - l, tron(y) + q, l + w, 2); } }
  function noCau(x, y, R, u, ms) { ms.forEach(([m, k, tat]) => cau(x, y, R * k * (.5 + .5 * ez3(u * 2.2)) * (1 - tat * u * u), m)); }
  const LUA3 = [['#ff7a22', 1, .35], ['#ffd45a', .82, .5], ['#ffffff', .63, .85]];
  function sao(x, y, r, u, [m2, m1]) {            // chớp va chạm hình sao
    for (let k = 0; k < 10; k++) { const q = k / 10 * 6.283 + .3, L = r * (k % 2 ? .55 : 1) * (.5 + .6 * ez(u * 2)), w = (k % 2 ? 7 : 11) * (1 - u), c = Math.cos(q), s = Math.sin(q); for (const [m, f, l] of [[m2, 1, 1], [m1, .65, .85], ['#ffffff', .35, .7]]) { g.fillStyle = m; g.beginPath(); g.moveTo(x + c * L * l, y + s * L * l); g.lineTo(x - s * w * f, y + c * w * f); g.lineTo(x + s * w * f, y - c * w * f); g.fill(); } }
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, r * .34 * (1 - u), 0, 7); g.fill();
  }
  function liem(x, y, R, a0, a1, d0, d1, day, cs, al = 1) { // vệt chém: dày giữa, nhọn hai đầu; d1..d0 là đoạn đang hiện
    const n = tron(Math.abs(a1 - a0) * R / 1.8);
    for (let i = Math.floor(n * d1); i < n * d0; i++) { const q = i / n, a = a0 + (a1 - a0) * q, w = Math.sin(q * PI) ** .7 * day * (.3 + .7 * (q - d1) / Math.max(.01, d0 - d1)), c = Math.cos(a), s = Math.sin(a); for (const [l, r0, r1, o] of [[0, -1, -.6, .55], [1, -.62, -.24, .92], [2, -.26, .07, 1]]) { g.globalAlpha = o * al; g.fillStyle = cs[l]; for (let r = R + w * r0; r < R + w * r1 + 1; r += 2) g.fillRect(tron(x + c * r), tron(y + s * r * K), 2, 2); } } g.globalAlpha = 1;
  }
  function tuyen(x0, y0, x1, y1, w0, w1, mau, a = 1, buoc = 2) { // nét thẳng to nhỏ dần, ghép từ ô vuông
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, L / buoc); g.fillStyle = mau; g.globalAlpha = a; for (let i = 0; i <= n; i++) { const q = i / n, w = lan(w0, w1, q); if (w >= .8) g.fillRect(tron(x0 + (x1 - x0) * q - w / 2), tron(y0 + (y1 - y0) * q - w / 2), Math.ceil(w), Math.ceil(w)); } g.globalAlpha = 1;
  }
  function veKiem(x, y, goc, k, a = 1, cat = 70) { g.save(); g.globalAlpha = a; g.translate(tron(x), tron(y)); g.rotate(goc); g.scale(k, k); g.drawImage(kiem, 0, 0, cat, 15, -35, -7, cat, 15); g.restore(); }
  const luoi = []; for (let k = 0; k < 6; k++) { const [c, q] = vai(20, 36); for (const [m, w, h] of [['#a8261a', 9, 32], ['#ff7a22', 7, 25], ['#ffd45a', 4, 16], ['#fff6cc', 2, 8]]) { q.fillStyle = m; for (let y = 0; y < h; y += 2) { const u = y / h, ww = w * Math.sin(PI * (.32 + u * .68)) * (1 - u * .35), dx = Math.sin(u * 4 + k * 1.05) * 3 * u; q.fillRect(tron((10 + dx - ww) / 2) * 2, 34 - y, Math.max(2, tron(ww) * 2), 2); } } luoi.push(c); }
  function lua(x, y, s, k) { if (s > .12) g.drawImage(luoi[Math.floor(gio * 14 + k * 1.7) % 6], tron(x - 10 * s), tron(y - 34 * s), tron(20 * s), tron(36 * s)); }
  const cung = (c, q, w, h) => { const d = q.getImageData(0, 0, w, h); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; q.putImageData(d, 0, 0); return c; };
  const kSen = {}; function sen(mo) {             // sen lửa, nở dần theo mo
    const k = tron(kep(mo, 0, 1) * 10); if (kSen[k]) return kSen[k]; mo = k / 10; const [c, q] = vai(48, 40), cx = 24, cy = 30;
    const canh = (a, L, w, ds) => { for (const [m, f, d] of ds) { q.fillStyle = m; q.beginPath(); const X = Math.sin(a), Y = -Math.cos(a); q.moveTo(cx, cy); q.quadraticCurveTo(cx + X * L * .5 - Y * w * f, cy + Y * L * .5 + X * w * f, cx + X * L * d, cy + Y * L * d); q.quadraticCurveTo(cx + X * L * .5 + Y * w * f, cy + Y * L * .5 - X * w * f, cx, cy); q.fill(); } };
    const A = [['#7a1420', 1.25, 1.06], ['#e0431c', 1, 1], ['#ff8a2a', .55, .8]], B = [['#a8261a', 1.25, 1.07], ['#ff8a2a', 1, 1], ['#ffd45a', .6, .84]], C = [['#d9541c', 1.2, 1.06], ['#ffd45a', 1, 1], ['#fff6cc', .6, .86]];
    for (const [a, L, w, m] of [[1.42, 20, 8, A], [.95, 23, 9, A], [.5, 25, 9, B]]) for (const s of [-1, 1]) canh(s * a * mo, L, w, m); canh(0, 26, 10, B); for (const s of [-1, 1]) canh(s * .72 * mo, 15, 7, C); canh(0, 17, 8, C);
    return kSen[k] = cung(c, q, 48, 40);
  }
  const lo = (() => {                             // lò đan ba chân bằng đồng, vẽ nhỏ rồi phóng gấp đôi
    const W = 48, H = 54, [c, q] = vai(W, H), hang = (y, w, m = 0) => { for (let x = -w; x < w; x++) { const u = (x + .5) / w; q.fillStyle = ['#5a3018', '#8a4e22', '#c17a34', '#e8b060'][Math.min(3, (u < -.7 ? 0 : u < -.42 ? 1 : u < -.05 ? 3 : u < .4 ? 2 : u < .75 ? 1 : 0) + m)]; q.fillRect(24 + x, y, 1, 1); } };
    q.fillStyle = '#8a4e22'; for (const [x, w] of [[3, 7], [38, 7]]) { q.fillRect(x, 10, w, 2); q.fillRect(x, 10, 2, 11); q.fillRect(x + w - 2, 10, 2, 11); }
    for (let y = 3; y < 7; y++) hang(y, y < 4 ? 1 : 3); for (let y = 7; y < 16; y++) hang(y, tron(17 * Math.sqrt(1 - ((16 - y) / 10) ** 2)));
    for (let y = 16; y < 20; y++) hang(y, 20, y === 16 ? 1 : 0); for (let y = 20; y < 42; y++) hang(y, tron(20 * Math.sqrt(Math.max(.1, 1 - ((y - 27) / 17) ** 2))));
    for (const x of [9, 22, 35]) for (let y = 38; y < 53; y++) { q.fillStyle = '#8a4e22'; q.fillRect(x + (y > 48 ? (x < 20 ? -1 : x > 30 ? 1 : 0) : 0), y, 4, 1); q.fillStyle = '#c17a34'; q.fillRect(x + 1, y, 1, 1); }
    q.fillStyle = '#5a3018'; q.fillRect(5, 21, 38, 1); q.fillRect(8, 36, 32, 1); for (const x of [13, 24, 35]) { q.fillStyle = '#2a1410'; q.fillRect(x - 3, 25, 6, 8); q.fillRect(x - 2, 24, 4, 10); }
    const d = q.getImageData(0, 0, W, H), a = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d.data[(y * W + x) * 4 + 3] > 0; q.fillStyle = '#1a0c12'; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) q.fillRect(x, y, 1, 1);
    return c;
  })();
  // ---- chữ viết từng nét, toạ độ 0..1
  const TRAM = [[[.05, .14], [.47, .13]], [[.09, .27], [.09, .59]], [[.09, .27], [.43, .27], [.43, .59]], [[.09, .43], [.43, .43]], [[.09, .58], [.43, .58]], [[0, .74], [.52, .72]], [[.26, 0], [.26, 1]], [[.93, .05], [.62, .19]], [[.62, .17], [.61, .52], [.5, .96]], [[.62, .43], [1.02, .41]], [[.83, .43], [.83, 1]]];
  const CAM = [[[.03, .16], [.46, .15]], [[.25, .01], [.25, .52]], [[.24, .17], [.04, .42]], [[.27, .2], [.44, .36]], [[.54, .16], [.98, .15]], [[.76, .01], [.76, .52]], [[.75, .17], [.55, .42]], [[.77, .19], [.99, .43]], [[.27, .61], [.74, .6]], [[.08, .75], [.93, .73]], [[.5, .74], [.5, 1.02], [.42, .96]], [[.31, .84], [.17, .98]], [[.69, .83], [.85, .98]]];
  const PHONG = [[[.06, .14], [.46, .13]], [[.26, 0], [.26, .42]], [[0, .41], [.52, .39]], [[.06, .62], [.46, .61]], [[.26, .47], [.26, .9]], [[0, .92], [.52, .87]], [[.54, .3], [1.02, .28]], [[.83, .02], [.83, .98], [.7, .9]], [[.62, .48], [.71, .64]]];
  const NGON = [[[.46, .0], [.55, .09]], [[.08, .21], [.92, .19]], [[.24, .36], [.76, .35]], [[.24, .5], [.76, .49]], [[.24, .65], [.24, .98]], [[.24, .65], [.76, .65], [.76, .98]], [[.24, .95], [.76, .94]]];
  const DINH = [[[.5, 0], [.52, .1]], [[.1, .14], [.08, .3]], [[.1, .15], [.91, .14], [.86, .3]], [[.22, .4], [.78, .39]], [[.5, .4], [.5, .88]], [[.5, .62], [.8, .61]], [[.28, .54], [.22, .8], [.02, 1]], [[.22, .78], [.48, .94], [1, .97]]];
  const PHA = [[[0, .1], [.43, .09]], [[.21, .1], [.16, .4], [0, .62]], [[.12, .48], [.12, .86]], [[.12, .48], [.36, .48], [.36, .86]], [[.12, .82], [.36, .82]], [[.54, .22], [.97, .21], [.92, .36]], [[.54, .22], [.53, .65], [.4, 1]], [[.74, 0], [.74, .46]], [[.56, .48], [.91, .47], [.76, .78], [.48, 1]], [[.6, .56], [.76, .8], [1.02, 1]]];
  const LENH = [[[.5, 0], [.3, .22], [0, .42]], [[.5, .02], [.7, .22], [1, .42]], [[.36, .37], [.63, .36]], [[.2, .55], [.8, .54], [.6, .76]], [[.42, .7], [.66, .98]]], NETCHU = { tram: TRAM, cam: CAM, phong: PHONG, ngon: NGON, dinh: DINH, pha: PHA, lenh: LENH };
  const [CN, qn] = vai(180, 180);
  function vietNet(net, p, kieu = 0) {            // kieu 0 mực viền ngọc, 1 trắng, 2 ngọc sáng trên đất
    qn.clearRect(0, 0, 180, 180); const S = 120, X = 28, Y = 28;
    for (const [mau, dam] of [[['#c8ffe8', 3.5], ['#4fd6a4', 2], ['#0e1228', 0]], [['#ffffff', 2]], [['#0e1228', 5], ['#7df0c8', 1.5], ['#ffffff', -3]]][kieu]) { qn.fillStyle = mau;
      net.forEach((n, i) => { const u = kep(p - i, 0, 1); if (u <= 0) return; let L = 0; const d = []; for (let j = 1; j < n.length; j++) { const l = Math.hypot(n[j][0] - n[j - 1][0], n[j][1] - n[j - 1][1]); d.push(l); L += l; } const m = Math.ceil(L * S / 2);
        for (let k = 0; k <= m * u; k++) { let s = k / m * L, j = 0; while (j < d.length - 1 && s > d[j]) s -= d[j++]; const q = kep(s / d[j], 0, 1), x = lan(n[j][0], n[j + 1][0], q), y = lan(n[j][1], n[j + 1][1], q), v = k / m, w = 8.6 - 3.6 * v + (v > .9 ? 1.2 : 0) + dam; qn.fillRect(tron((X + x * S - w / 2) / 2) * 2, tron((Y + y * S - w / 2) / 2) * 2, tron(w / 2) * 2 + 1, tron(w / 2) * 2 + 1); } }); }
    return CN;
  }
  const kNet = {}; const chuXong = (ten, net, kieu) => kNet[ten + kieu] ||= (() => { vietNet(net, 99, kieu); const [c, q] = vai(180, 180); q.drawImage(CN, 0, 0); return c; })();

  // ---------------------------------------------------------------- hạt: có trọng lượng, rơi, nảy, nằm lại
  function them(o) { if (hat.length > 420) hat.splice(0, 20); hat.push({ t: 0, h: 0, vx: 0, vz: 0, vh: 0, g: 0, can: 0, c: 3, doi: .6, xoay: rand(0, 6), kieu: Math.floor(rand(0, 6)), ...o }); }
  const bui = (x, z, a, v, r, doi = .45, mau = BUI) => them({ loai: 'bui', x, z, h: 2, vx: Math.cos(a) * v, vz: Math.sin(a) * v, can: 5, r, doi: doi * rand(.8, 1.25), mau });
  const khoi = (x, z, h, vh, r, doi, vx = 0, nong = 1) => them({ loai: 'khoi', x, z, h, vx, vh, can: 1.4, r, doi, nong });
  const da = (x, z, a, v, vh, c, mau) => them({ loai: 'da', x, z, h: 3, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh, g: 1050, nay: .32, c, mau, doi: rand(1.1, 1.8) });
  const tia = (x, z, h, a, v, vh, mau, doi = .38, c = 4) => them({ loai: 'tia', x, z, h, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh, g: 500, can: 2.5, mau, c, doi: doi * rand(.7, 1.3) });
  const toe = (x, z, h, n, ms, a = 0, rong = 1.1, v = 600) => { for (let i = 0; i < n; i++) tia(x, z, h, a + rand(-rong, rong), rand(v * .35, v), rand(-40, 220), ms[i % ms.length]); };
  const phun = (x, z, h, a, v, vh, r, doi) => them({ loai: 'phun', x, z, h, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh, can: 2.2, r, doi });
  const buiVong = (x, z, r, n, v0, v1, r0, r1, doi) => { for (let i = 0; i < n; i++) { const a = i / n * 6.283; bui(x + Math.cos(a) * r, z + Math.sin(a) * r, a, rand(v0, v1), rand(r0, r1), doi); } };
  const hut = (s, h, mau, dt, nhieu = 60) => { if (Math.random() < dt * nhieu) { const a = rand(0, 6.28), r = rand(50, 90); them({ loai: 'tia', x: s.n.x + Math.cos(a) * r, z: s.n.y / K + Math.sin(a) * r, h: rand(6, h * 1.6), vx: -Math.cos(a) * r * 3.4, vz: -Math.sin(a) * r * 3.4, vh: 30, mau, c: 2, doi: .28 }); } };
  const vet = o => { dau.push({ t: 0, doi: 5, ...o }); if (dau.length > 60) dau.shift(); };
  const nut = (x, z, r, mau) => vet({ loai: 'nut', x, z, mau, doi: 7, tia: Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.28 + rand(-.2, .2); return Array.from({ length: 4 }, () => { const e = a + rand(-.5, .5); return [Math.cos(e) * r / 4, Math.sin(e) * r / 4 * K]; }); }) });
  function buocHat(dt) {
    for (const p of hat) { p.t += dt; p.vh -= p.g * dt; const k = Math.exp(-p.can * dt); p.vx *= k; p.vz *= k; if (!p.g) p.vh *= k; if (p.luon) p.x += Math.sin(p.t * 5 + p.xoay) * p.luon * dt; p.x += p.vx * dt; p.z += p.vz * dt; p.h += p.vh * dt;
      if (p.h < 0) { p.h = 0; if (p.tham) { vet({ loai: 'giot', x: p.x, z: p.z, r: p.c * rand(1.6, 3.2), doi: 2.6 }); p.t = 99; } else if (p.nay && p.vh < -60) { p.vh *= -p.nay; p.vx *= .5; p.vz *= .5; } else { p.vh = 0; const q = Math.exp(-14 * dt); p.vx *= q; p.vz *= q; } } }
    for (const [ds, f] of [[hat, p => p.t < p.doi], [so, c => (c.t += dt) < 1.1], [dau, v => (v.t += dt) < v.doi], [anhMo, a => (a.t += dt) < a.doi]]) { let j = 0; for (const p of ds) if (f(p)) ds[j++] = p; ds.length = j; }
  }
  function veHat(p) {                             // hạt chịu ánh sáng: bụi, khói, đá, mực
    const x = tron(p.x), y = tron(p.z * K - p.h), u = p.t / p.doi;
    if (p.loai === 'bui') { const r = p.r * (.5 + .75 * ez(u * 1.6)), c = cuon(r, p.mau, p.kieu); g.globalAlpha = .95 * (1 - u) ** .6; g.drawImage(c, tron(x - r), tron(y - r * .55), tron(r * 2), tron(r * .95)); }
    else if (p.loai === 'khoi') { const r = p.r * (.45 + .7 * ez(u * 1.3)); g.globalAlpha = .95 * (1 - u) ** .55; g.drawImage(cuon(r, u < .2 && p.nong ? NONG : KHOI, p.kieu), tron(x - r), tron(y - r)); }
    else if (p.loai === 'da') { const c = p.c, a = kep((1 - u) * 4, 0, 1), [m0, m1] = p.mau || ['#4a4658', '#8d89a0']; g.fillStyle = '#07050d'; g.globalAlpha = a * .35; g.fillRect(x - c, tron(p.z * K), c * 2, 2); g.globalAlpha = a; g.fillStyle = m0; g.fillRect(x - c, y - c * 2 + 2, c * 2, c * 2 - 1); g.fillStyle = m1; g.fillRect(x - c, y - c * 2 + 2, c * 2 - 2, Math.max(2, c - 1)); }
    else if (p.loai === 'muc') { const c = p.c, sx = p.vx * .03, sy = (p.vz * K - p.vh) * .03, n = Math.max(1, tron(Math.hypot(sx, sy) / 2)); g.fillStyle = '#0e1228'; for (let i = n; i >= 0; i--) { const q = Math.max(1, tron(c * (1 - i / (n + 1)))); g.fillRect(tron(x - sx * i / n) - q, tron(y - sy * i / n) - q, q * 2, q * 2); } g.fillStyle = '#7df0c8'; g.fillRect(x - c + 1, y - c + 1, Math.max(1, c - 1), Math.max(1, c - 2)); }
    g.globalAlpha = 1;
  }
  const PHUN = [[.14, '#fff6cc'], [.34, '#ffd45a'], [.6, '#ff8a2a'], [.8, '#c9381c'], [9, '#5a3a44']];
  function veHatSang(p) {
    const x = tron(p.x), y = tron(p.z * K - p.h), u = p.t / p.doi;
    if (p.loai === 'tia') { g.globalAlpha = kep((1 - u) * 1.4, 0, 1); g.fillStyle = p.mau; const sx = p.vx * .045 * (1 - u), sy = (p.vz * K - p.vh) * .045 * (1 - u), n = Math.max(1, tron(Math.hypot(sx, sy) / 2)); for (let i = 0; i < n; i++) { const c = Math.max(1, p.c - (i > n / 2 ? 1 : 0)); g.fillRect(tron(x - sx * i / n), tron(y - sy * i / n), c, c); } }
    else if (p.loai === 'canh') { const w = Math.max(1, tron(Math.abs(Math.cos(p.t * 4 + p.xoay)) * p.c * 1.8)), n = u * 1.7; g.globalAlpha = kep((1 - u) * 3, 0, 1); g.fillStyle = n < .35 ? '#ffb347' : n < .7 ? '#d9541c' : '#6a5560'; g.fillRect(x - w, y - p.c, w * 2, p.c * 2 - 1); if (n < .5) { g.fillStyle = '#fff0b0'; g.fillRect(x - w, y - p.c, w, p.c); } }
    else if (p.loai === 'la') { const w = Math.max(1, tron(Math.abs(Math.cos(p.t * 9 + p.xoay)) * p.c * 2)); g.globalAlpha = kep((1 - u) * 3, 0, 1); g.fillStyle = p.mau; g.fillRect(x - w, y - 1, w * 2, Math.max(2, p.c)); }
    else if (p.loai === 'dom') { g.globalAlpha = kep((1 - u) * 2, 0, 1); g.fillStyle = p.mau; g.fillRect(x - 1, y - p.c, 2, p.c * 2); g.fillRect(x - p.c, y - 1, p.c * 2, 2); }
    g.globalAlpha = 1;
  }
  function vePhun() { const ds = hat.filter(p => p.loai === 'phun'); for (const lop of [0, 1]) for (const p of ds) { const u = p.t / p.doi, i = PHUN.findIndex(([m]) => u < m), r = p.r * (.4 + .9 * ez(u * 1.4)) * (u > .75 ? (1 - u) * 4 : 1); cau(p.x, p.z * K - p.h, lop ? r * .62 : r, PHUN[lop ? Math.max(0, i - 1) : Math.min(4, i + (u > .5 ? 0 : 1))][1]); } }
  function veDau(v) {
    const a = kep((v.doi - v.t) / 1.6, 0, 1), nong = kep(1 - v.t / 1.4, 0, 1), x = v.x, y = v.z * K;
    if (v.loai === 'giot') { const r = tron(v.r * kep(v.t * 12, .4, 1)), h = Math.ceil(r * .3); g.globalAlpha = .8 * a; g.fillStyle = '#0d1126'; g.fillRect(tron(x) - r, tron(y) - 1, r * 2, 3); g.fillRect(tron(x) - tron(r * .7), tron(y) - 1 - h, tron(r * 1.4), 3 + 2 * h); g.globalAlpha = 1; return; }
    if (v.loai === 'chay') { const n = tron(v.r * K); g.globalAlpha = .5 * a; g.fillStyle = '#1a0e12'; for (let i = -n; i <= n; i += 2) { const w = v.r * Math.sqrt(1 - i * i / (n * n + 1)) * (.88 + (i * 7 % 5) * .03); g.fillRect(tron(x - w), tron(y + i), tron(w * 2), 2); } g.globalAlpha = 1; return; }
    const net = (mau, al, dy) => { g.globalAlpha = al; g.fillStyle = mau;
      if (v.loai === 'chem') { const n = tron(Math.abs(v.a1 - v.a0) * v.r / 2); for (let i = 0; i <= n; i++) { const u = i / n, q = lan(v.a0, v.a1, u); g.fillRect(tron(x + Math.cos(q) * v.r), tron(y + Math.sin(q) * v.r * K) + dy, 2, Math.max(1, tron(Math.sin(u * PI) * v.day))); } }
      else if (v.loai === 'thang') for (let i = 0; i < v.dai; i += 2) g.fillRect(tron(x + Math.cos(v.a) * i), tron(y + Math.sin(v.a) * i * K) + dy, 2, 1 + (i % 14 < 9) + (i % 38 < 12));
      else for (const q of v.tia) { let X = x, Y = y + dy; for (const [dx, d2] of q) { const n = Math.max(2, Math.ceil(Math.max(Math.abs(dx), Math.abs(d2)))); for (let i = 0; i < n; i++) g.fillRect(tron(X + dx * i / n), tron(Y + d2 * i / n), 2, 1); X += dx; Y += d2; } } };
    net('#1a1016', .75 * a, 0); net('#fff4e0', .22 * a, 2); if (nong > 0) net(v.mau, nong, 0); g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- trúng đòn
  const zz = d => d.y / K, to = d => Math.max(0, (d.than || 0) - 32), xa = (d, x, z) => Math.max(0, Math.hypot(d.x - x, zz(d) - z) - to(d)); // to: mục tiêu to thì trúng tính tới mép thân
  const doc = (s, d) => { const dx = d.x - s.x, dz = zz(d) - s.z; return [dx * s.c + dz * s.s, -dx * s.s + dz * s.c]; }; // toạ độ dọc, ngang theo hướng chiêu
  const LOC = { quat: (s, r, nua) => dich().filter(d => { const [u, v] = doc(s, d); const q = Math.hypot(u, v), b = to(d); return q < r + 14 + b && (Math.abs(Math.atan2(v, u)) < nua + .1 + Math.atan2(b, q) || q < 24 + b); }), tron: (x, z, r) => dich().filter(d => xa(d, x, z) < r + 12), duong: (s, dai, rong) => dich().filter(d => { const [u, v] = doc(s, d); return u > -10 - to(d) && u < dai + 14 + to(d) && Math.abs(v) < rong + 14 + to(d); }), vuong: (x, z, r) => dich().filter(d => Math.abs(d.x - x) < r + 8 + to(d) && Math.abs(zz(d) - z) < r + 8 + to(d)) };
  // va chạm với cảnh: mỗi lần chiêu tính vùng trúng thì báo vùng đó cho phần vật lý của map (vaCham). Sức theo chiêu: đánh thường 1, chiêu 2, chiêu hồi từ 7 giây 3, tuyệt kỹ 5; hộ thân không tính
  let dangRa = null; const HEP = { 'kiem-tong': 'kim', 'dan-tong': 'hoa', 'dao-mon': 'tho', 'nho-mon': 'muc' }, sucCua = s => s.suc ??= s.so > 3 || s.so === undefined ? 1 : [s.m0.loai, s.m0.nhan].includes('Tuyệt kỹ') ? 5 : s.m0.loai === 'Hộ thân' ? 0 : s.m0.hoi >= 7 ? 3 : 2;
  const chamCanh = (v, s = dangRa) => { if (!vaCham || !s || s.t < .04) return; const suc = sucCua(s); if (!suc) return; vaCham.va(v, suc, s.n?.hanh || s.m0.he || HEP[s.phai], s.daCham ||= new Set()); if (suc < 2) return;
    const vd = (x, z, r) => { if ((s.vetDat ||= []).length > 13 || s.vetDat.some(d => Math.hypot(d[0] - x, d[1] - z) < Math.max(d[2], r) * .9)) return; s.vetDat.push([x, z, r]); vaCham.dat(x, z, r, suc, s.m0.he || HEP[s.phai]); }; // một chiêu không cày nát một chỗ nhiều lần
    if (v.h === 'tron') vd(v.x, v.z, Math.max(18, v.r * .62)); else if (v.h === 'duong') { const r = Math.max(16, v.rong * .9); for (let u = 40 + r; u < v.dai; u += r * 2.1) vd(v.x + Math.cos(v.a) * u, v.z + Math.sin(v.a) * u, r); } else { const r = v.r * Math.min(.34, v.nua * .5); for (const k of suc > 2 ? [-.5, .5] : [0]) vd(v.x + Math.cos(v.a + k * v.nua) * v.r * .66, v.z + Math.sin(v.a + k * v.nua) * v.r * .66, r); } };
  // chiêu tự tìm mục tiêu (kiếm bay, đạn) không tính vùng trúng, nên quét theo vùng ngắm của nó, dài dần như đòn đang bay tới
  const quetNgam = s => { const a = s.m0.ngam, t0 = s.tayT * .5; if (!vaCham || s.t < t0 || s.quet >= 1 || !a?.h || a.h === 'than' || s.m0.loai === 'Bẫy') return; if (s.quet === undefined && s.daCham) { s.quet = 1; return; } s.quet = Math.min(1, (s.t - t0) / .35); const v = { x: s.x, z: s.z, a: s.a };
    if (a.h === 'duong') chamCanh({ ...v, h: 'duong', dai: a.dai * s.quet, rong: a.rong || 20 }, s); else if (a.h === 'quat') chamCanh({ ...v, h: 'quat', r: a.r * s.quet, nua: a.nua }, s); else if (s.quet === 1) chamCanh({ h: 'tron', x: a.xa ? s.dx : s.n.x, z: a.xa ? s.dz : s.n.y / K, r: a.r || 40 }, s); };
  if (vaCham) for (const [k, f] of Object.entries(LOC)) LOC[k] = (a, b, c) => { chamCanh(k === 'quat' ? { h: k, x: a.x, z: a.z, a: a.a, r: b, nua: c } : k === 'duong' ? { h: k, x: a.x, z: a.z, a: a.a, dai: b, rong: c } : { h: 'tron', x: a, z: b, r: c }, typeof a === 'object' && a.m0 ? a : dangRa); return f(a, b, c); };
  // Linh căn (Khang duyệt 26/12/2026, docs/he-thong-tu-luyen.md): chiêu mang màu và hiệu ứng của hành, n.hanh do truyện đặt. Mức hiệu ứng là SỐ THỬ. Mỗi chiêu gắn hiệu ứng một lần lên mỗi kẻ; đánh thường chỉ đổi màu.
  const LINH_CAN = {
    kim: { cs: ['#c98a1c', '#fff6cc'], mau: '#fff0b0', gan(s, d, v, a) { const w = tron(v * .12); if (!w) return; s.moc(s.t + .12, () => { d.trung?.({ st: w, goc: a, day: 0, khung: 0, phai: s.phai }); bao(d, String(w), '#fff0b0', 24); CH.push({ phu: 1, t: 0, x: d.x, y: d.y - 54, r: 30, cs: ['#ffd45a', '#ffffff'] }); }); } }, // tia sắc chém thêm một vệt
    moc: { cs: ['#2f7a3a', '#c8f5a0'], mau: '#b8f090', gan(s, d) { if (!d.trum) d.troi = Math.max(d.troi || 0, .6); if (!s.hoiMoc) { s.hoiMoc = 1; s.n.mau = Math.min(s.n.mauMax || 100, s.n.mau + 3); bao(s.n, '+3', '#b8f090', 24); } } }, // rễ trói chân, hồi chút khí huyết
    thuy: { cs: ['#2a5ac8', '#bfe8ff'], mau: '#a8dcff', gan(s, d, v, a) { d.cham = Math.max(d.cham || 0, 1.6); if (!d.trum) { d.vx = (d.vx || 0) + Math.cos(a) * 130; d.vz = (d.vz || 0) + Math.sin(a) * 130; } } }, // làm chậm, đẩy trôi
    hoa: { cs: ['#b8281c', '#ffd45a'], mau: '#ffb060', gan(s, d) { d.trung?.({ chay: 2 }); } }, // cháy thêm
    tho: { cs: ['#7a5220', '#f0d490'], mau: '#f0d490', gan(s, d, v, a) { if (!d.trum) d.trung?.({ st: 0, goc: a, day: 0, nga: true, khung: 0, phai: s.phai }); if (!(s.n.khien?.het > gio)) s.n.khien = { con: 6, het: gio + 4 }; } }, // choáng ngắn, đất bọc thân
  };
  function danh(s, d, st, o = {}) {
    const H = LINH_CAN[s.n?.hanh]; if (H) o = { ...o, cs: H.cs, mau: H.mau };
    chamCanh({ h: 'tron', x: d.x, z: zz(d), r: 24 }, s); (s.trungAi ||= new Set()).add(d);
    const v = tron(st * (s.n?.heCong || 1) * rand(.96, 1.04)), gd = o.goc ?? s.a, khung = o.khung ?? .06; d.trung?.({ st: v, goc: gd, day: o.day || 0, nga: o.nga, khung, phai: s.phai });
    if (H) { toe(d.x, zz(d), 48, 5, H.cs, gd, 1, 420); if (s.so < 4 && !(s.daHanh ||= new Set()).has(d)) { s.daHanh.add(d); H.gan(s, d, v, gd); } }
    const cu = so.find(c => c.d === d && c.cua === s && c.t < .5 && !o.lon && !c.lon); // nhiều nhát của cùng một chiêu thì cộng dồn vào một số
    if (cu) { cu.st += v; cu.s = String(cu.st); cu.t = Math.min(cu.t, .04); } else { let y = d.y - (o.soCao || 122); const x = d.x + 8; for (let k = 0; k < 6 && so.some(c => c.t < .9 && Math.abs(c.x - x) < 56 && Math.abs(c.y - y) < 28); k++) y -= 28; so.push({ d, cua: s, st: v, s: String(v), x, y, mau: o.mau || '#ffe27a', co: o.lon ? 44 : 32, lon: o.lon, t: 0 }); }
    if (o.rung >= 5 || o.lon) window.Am?.phat('trung-manh', { to: o.lon ? 1 : .8 }); else window.Am?.phat('trung-nhe'); if (khung) s.dung = Math.max(s.dung || 0, khung); lac(o.rung ?? 3); if (o.r) CH.push({ phu: 1, t: 0, x: d.x + Math.cos(gd) * 4, y: d.y - (o.cao ?? 50) + Math.sin(gd) * 4 * K, r: o.r, cs: o.cs || XANH });
    const bt = PHAI[s.phai].tang; if (bt) { const v = s.so === 4 ? bt.thuong / bt.soThuong : s.so < 3 && !s.m0.id ? 1 : 0; if (v && !s.tich) { s.tich = 1; s.n.tang = Math.min(bt.max, (s.n.tang || 0) + v); } }
    else if (s.phai === 'kiem-tong' && s.so < 3 && !s.tich) { s.tich = 1; s.n.tang = Math.min(3, (s.n.tang || 0) + 1); }
  }
  // kiếm khí rời lưỡi kiếm bay tiếp về trước (Kiếm tông): trúng kẻ mà nhát chém chưa tới, nhẹ hơn nhát chém. u0: chỗ bắt đầu, dai: bay thêm, R: nửa bề ngang
  const KHI = { het: 9, ngam: { h: 'than' },
    buoc(s, dt) { const p = Math.min(1, s.t / s.lau), q = s.u; s.u = lan(s.u0, s.u0 + s.dai, ez(p)); const [x, z] = at(s, s.u); if (chan(x, z * K)) s.het = Math.min(s.het, s.t + .06); if (Math.random() < dt * 40) bui(...at(s, s.u - 10, rand(-s.R, s.R) * .7), s.a, rand(20, 70), rand(5, 9), .3);
      for (const d of dich()) { if (s.da.has(d)) continue; const [u, v] = doc(s, d); if (u > q - 14 - to(d) && u < s.u + 16 + to(d) && Math.abs(v) < s.R + 10 + to(d)) { s.da.add(d); danh(s, d, s.st, { day: 8, khung: 0, rung: 1, r: 34, cs: XANH }); toe(d.x, zz(d) + 2, 48, 6, ['#ffffff', '#bfe2ff', '#8fc4fa'], s.a, .7, 420); } } },
    sang(s) { const p = s.t / s.lau, a = kep((1 - p) * 2.2, 0, 1), [x, z] = at(s, s.u - s.R * 1.1), nua = .95; liem(x, z * K - 44, s.R * 1.25, s.a - nua, s.a + nua, 1, 0, (s.R > 34 ? 20 : 13) * (1 - p * .5), XANH, a); const [X, Z] = at(s, s.u); quang(g, X, Z * K - 44, s.R * 1.4, '#8fc4fa', .45 * a); },
    den: s => [[...at(s, s.u).map((v, i) => i ? v * K - 30 : v), 110, '#bfe2ff', .6 * kep(1 - s.t / s.lau, 0, 1)]] };
  function khiKiem(s, o) { const [x, z] = [s.n.x, s.n.y / K]; CH.push({ m0: KHI, phai: s.phai, so: 4, n: s.n, a: s.a, c: s.c, s: s.s, x, z, y: s.n.y, t: 0, tayT: 0, ds: [], moc() {}, nv() {}, tich: 1, da: s.trungAi ||= new Set(), u: o.u0, lau: .26, R: 30, ...o, het: o.lau || .26 }); }
  const lac = v => { rung = Math.max(rung, v); };
  const di = (n, x, y) => { const b = Math.max(1, Math.ceil(Math.hypot(x - n.x, y - n.y) / 6)), dx = (x - n.x) / b, dy = (y - n.y) / b; for (let i = 0; i < b; i++) { let ok = false; if (!chan(n.x + dx, n.y)) { n.x += dx; ok = true; } if (!chan(n.x, n.y + dy)) { n.y += dy; ok = true; } if (!ok) return false; } return true; };
  const at = (s, u, v = 0) => [s.x + s.c * u - s.s * v, s.z + s.s * u + s.c * v];
  const tayS = (s, u = 46, h = 48) => [s.n.x + s.c * u, s.n.y + s.s * u * K - h]; // chỗ bàn tay, toạ độ vẽ

  // ---------------------------------------------------------------- các chiêu. s.t tính từ lúc bấm
  const PHAI = {
    'kiem-tong': { ten: 'Kiếm tông', mau: '#8fc4fa', chieu: [
      { ten: 'Xuyên Vân Kiếm', nhan: 'Đánh', hoi: 3, tay: .75, het: 1.3, ngam: { h: 'duong', dai: 5 * O, rong: 26 }, ta: 'Ngự kiếm lao 5 ô, kiếm khí phóng tiếp gần 2 ô. Trúng thì bấm lần nữa để đâm tiếp',
        vao(s) { s.v = []; s.q = 0; s.moc(.25, () => { for (let i = 0; i < 12; i++) bui(s.x, s.z, s.a + PI + rand(-.8, .8), rand(120, 280), rand(11, 18), .55); lac(3); }); },
        laiTay: true, laiCon: s => s.cho > s.t && !s.l2 ? (s.cho - s.t) / 2.5 : 0, // trúng rồi có 2,5 giây để đâm tiếp, trong lúc chờ vẫn đi, đánh, né được
        lai(s, goc) { if (!this.laiCon(s)) return false; s.l2 = s.t; s.cho = 0; s.q = 0; s.a = goc ?? s.a; s.c = Math.cos(s.a); s.s = Math.sin(s.a); s.dt = s.t + .55; return true; },
        buoc(s, dt) {
          const { n, t } = s; let di_ = 0;
          if (t < .25) { s.nv('dam', t < .07 ? 0 : 1, '#d6eeff'); hut(s, 44, '#bfe2ff', dt, 90); }
          else if (t < .37 && !s.cham) { s.nv('dam', 3); di_ = 250 * (ez((t - .25) / .12) - ez((t - dt - .25) / .12)); }
          else if (s.l2) { const q = t - s.l2; if (q < .07) s.nv('dam', 1, '#d6eeff'); else if (q < .17 && !s.c2) { s.nv('dam', 3); di_ = 2 * O * dt / .1; } else s.nv('dam', q < .35 ? 4 : 5); if (!s.c2 && (q >= .17 || q >= .1 && gan().length)) { s.c2 = 1; const ds = gan(); if (ds.length) s.loe = [ds[0].x, zz(ds[0]), t]; for (const d of ds) trungDam(d, 64, 6); } }
          else s.nv('dam', t < .6 ? 4 : 5);
          function gan() { return dich().filter(d => { const dx = d.x - n.x, dz = zz(d) - n.y / K, u = dx * s.c + dz * s.s, v = -dx * s.s + dz * s.c; return u > -6 && u < 84 + to(d) && Math.abs(v) < 38 + to(d); }); }
          function trungDam(d, st, r) { danh(s, d, st, { day: O, rung: 5, r: 70, cao: 46 }); toe(d.x, zz(d) + 2, 46, 20, ['#ffffff', '#bfe2ff', '#8fc4fa'], s.a, .5, 760); for (let i = 0; i < r; i++) da(d.x, zz(d), s.a + rand(-1, 1), rand(80, 200), rand(130, 280), 2 + i % 2); }
          if (di_ > .3) { const x0 = n.x, z0 = n.y / K; if (!di(n, n.x + s.c * di_, n.y + s.s * di_ * K)) s.cham ||= 1; moAnh(s, '#8fc4fa'); s.q += di_; if (s.q > 44) { s.q = 0; s.v.push([n.x + s.c * 34, n.y / K + s.s * 34, t]); } for (let i = 0; i < di_ / 9; i++) { const k = rand(0, 1); bui(lan(x0, n.x, k), lan(z0, n.y / K, k), s.a + (rand(0, 1) < .5 ? 1 : -1) * rand(1.2, 1.9), rand(20, 80), rand(7, 13), .6); }
            if (!s.cham && !s.l2) { const ds = gan(); if (ds.length) { s.cham = 1; s.loe = [ds[0].x, zz(ds[0]), t]; s.cho = t + 2.5; s.het = s.cho + .05; for (const d of ds) trungDam(d, 96, 8); } } }
          if (t >= .37 && !s.vet) { s.vet = 1; if (!s.cham) khiKiem(s, { u0: 60, dai: 1.8 * O, st: 45, R: 26, lau: .26 }); const L = Math.hypot(n.x - s.x, n.y / K - s.z); if (L > 20) vet({ loai: 'thang', x: s.x, z: s.z, a: s.a, dai: L + 30, mau: '#9fd4ff', doi: 4 }); }
        },
        dat(s) { if (s.t < .37) vung(D.duong(s.x, s.y, 5 * O, 26, s.a), ti(s.t, 0, .25), .85); },
        sang(s) {
          const thu = window.CaiDat?.lay('goc') === 'moi', nhat = thu ? .45 : 1; // bản thử góc nhìn: bớt sáng lúc lấy đà và lúc lao, dành chớp mạnh nhất cho lúc trúng; đâm trượt thì không có chớp. Chỉ đổi hình, không đổi giờ, vùng trúng, sát thương
          const { t, n } = s, [hx, hy] = tayS(s, 62, 44), dx = s.c, dy = s.s * K, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, vong = (x, z, r, a, mau, w) => { g.fillStyle = mau; g.globalAlpha = a; for (let q = 0; q < 6.283; q += 3 / r) { const v = Math.cos(q) * r; g.fillRect(tron(x - s.s * v + ux * Math.abs(Math.sin(q)) * 0), tron((z + s.c * v) * K - 44 + Math.sin(q) * r + (Math.abs(s.c) > .7 ? 0 : 0)), w, w); if (Math.abs(s.s) < .5) g.fillRect(tron(x + Math.cos(q) * r * .28), tron(z * K - 44 + Math.sin(q) * r), w, w); } g.globalAlpha = 1; };
          if (t < .25) { const u = t / .25; for (let i = 0; i < 5; i++) { const q = (t * 3.2 + i / 5) % 1, r = Math.max(3, (1 - q) * 46); vong(n.x + s.c * (74 + (1 - q) * 30), n.y / K + s.s * (74 + (1 - q) * 30), r, q * .8 * u, i % 2 ? '#8fc4fa' : '#ffffff', 2); } quang(g, hx, hy, 30 + 26 * u, '#8fc4fa', (thu ? .5 : .8) * u); const k = tron(4 + 10 * u * Math.abs(Math.sin(t * 22))); g.fillStyle = '#fff'; g.fillRect(tron(hx) - k, tron(hy), k * 2, 2); g.fillRect(tron(hx) - 1, tron(hy) - k + 1, 2, k * 2); }
          const lao = t >= .25 && t < .43 && (!s.cham || t < .4) ? 1 - ti(t, .35, .08) : s.l2 && trong(t - s.l2, .06, .16) ? 1 - ti(t - s.l2, .16, .06) : 0;
          if (lao > 0) for (const [m, d, r] of [['#2b4fa8', 150, 34], ['#8fc4fa', 126, 23], [thu ? '#c4e2ff' : '#ffffff', 96, thu ? 8 : 11]]) { g.fillStyle = m; g.globalAlpha = (m === '#2b4fa8' ? .6 * lao : lao) * (thu ? .72 : 1); const l = d * L; for (let i = 0; i < l; i += 2) { const q = i / l, h = r * lao * (q < .22 ? q / .22 : 1 - (q - .22) / .78) ** .8, X = hx + ux * (42 * L - i), Y = hy + uy * (42 * L - i); if (Math.abs(ux) > .6) g.fillRect(tron(X), tron(Y - h), 3, Math.max(1, tron(h * 2))); else g.fillRect(tron(X - h), tron(Y), Math.max(1, tron(h * 2)), 3); } g.globalAlpha = 1; }
          for (const [x, z, t0] of s.v) { const u = (t - t0) / .3; if (u < 1) { vong(x, z, 18 + 34 * ez(u), (1 - u) * .95 * nhat, '#ffffff', 2); vong(x - s.c * 5, z - s.s * 5, 20 + 38 * ez(u), (1 - u) * .7 * nhat, '#8fc4fa', 3); } }
          if (thu && s.loe && t - s.loe[2] < .16) { const u = 1 - (t - s.loe[2]) / .16, X = s.loe[0], Y = s.loe[1] * K - 46; quang(g, X, Y, 96, '#d6eeff', u); g.fillStyle = '#ffffff'; for (const [q, l] of [[0, 62], [1.5708, 40], [.6, 30], [-.6, 30]]) for (let i = -l; i <= l; i += 2) { const w = Math.max(1, tron(6 * u * (1 - Math.abs(i) / l))); g.fillRect(tron(X + Math.cos(q) * i), tron(Y + Math.sin(q) * i), w, w); } }
        },
        den(s) { return [[s.n.x + s.c * 50, s.n.y - 30, 200, '#bfe2ff', s.t < .25 ? s.t * 3.4 : kep(1.1 - (s.l2 ? s.t - s.l2 : s.t), 0, .9)]]; } },

      { ten: 'Khiêu Nguyệt Kiếm', nhan: 'Đánh', hoi: 2.4, tay: .72, het: 1.2, ngam: { h: 'quat', r: 2 * O + 8, nua: PI / 3 }, ta: 'Chém vòng rộng 120°, kiếm khí hình trăng khuyết bay tiếp 2 ô',
        vao(s) {
          s.moc(.3, () => { vet({ loai: 'chem', x: s.x, z: s.z, r: 108, a0: s.a - 1.05, a1: s.a + 1.05, day: 7, mau: '#9fd4ff' }); for (let i = 0; i < 26; i++) { const a = s.a + lan(-1, 1, i / 25); bui(s.x + Math.cos(a) * 104, s.z + Math.sin(a) * 104, a + .5, rand(120, 280), rand(10, 18), .6); } for (let i = 0; i < 9; i++) { const a = s.a + i / 4 - 1; da(s.x + Math.cos(a) * 96, s.z + Math.sin(a) * 96, a, rand(70, 210), rand(150, 330), 2 + i % 3); } });
          s.moc(.33, () => { for (const d of LOC.quat(s, 2 * O + 8, PI / 3)) { danh(s, d, 128, { day: O, rung: 5, r: 74, khung: .075, goc: Math.atan2(zz(d) - s.z, d.x - s.x) }); toe(d.x, zz(d) + 3, 50, 20, ['#ffffff', '#bfe2ff', '#8fc4fa'], s.a, 1.1); } khiKiem(s, { u0: 96, dai: 2 * O, st: 60, R: 64, lau: .36 }); });
        },
        buoc(s, dt) { const t = s.t; if (t < .28) { s.nv('danh3', t < .08 ? 1 : 2, '#d6eeff'); hut(s, 50, '#bfe2ff', dt); } else s.nv('danh3', t < .3 ? 3 : 4 + (t - .3) * 7); },
        dat(s) { if (s.t < .3) vung(D.quat(s.x, s.y, 2 * O + 8, s.a, PI / 3), s.t / .28, .85); },
        sang(s) {
          const { t, n } = s;
          if (t < .28) { const u = t / .28, hx = n.x - s.c * 14, hy = n.y - 58, dx = Math.abs(s.c) > .4 ? -Math.sign(s.c) * .68 : .34, dy = Math.abs(s.c) > .4 ? -.73 : -.94, L = lan(34, 112, ez(u)); for (const [m, w] of [['#4a78d0', 9], ['#8fc4fa', 6], ['#ffffff', 3]]) { tuyen(hx + dx * 8, hy + dy * 8, hx + dx * L * .8, hy + dy * L * .8, w * (.5 + u * .5), w * (.5 + u * .5), m); tuyen(hx + dx * L * .8, hy + dy * L * .8, hx + dx * L, hy + dy * L, w * (.5 + u * .5), 1, m); } const X = hx + dx * L, Y = hy + dy * L, k = tron(4 + u * 8 * Math.abs(Math.sin(t * 24))); quang(g, X, Y, 30 + u * 30, '#8fc4fa', .7 * u); g.fillStyle = '#fff'; g.fillRect(tron(X) - k, tron(Y) - 1, k * 2, 2); g.fillRect(tron(X) - 1, tron(Y) - k, 2, k * 2); }
          else if (t < .58) { const v = t - .28, d1 = ti(v, .05, .24); liem(s.x, s.y - 44, 116, s.a - 1.9, s.a + 1.15, ti(v, 0, .05), d1 * .85, 58 * (1 - d1 * .75), XANH, 1 - d1 ** 3); }
        },
        den(s) { return s.t < .28 ? [[s.n.x, s.n.y - 60, 190, '#8fc4fa', s.t * 3]] : [[s.n.x + s.c * 60, s.n.y + s.s * 40 - 30, 280, '#cfe6ff', kep(1 - (s.t - .28) / .3, 0, 1)]]; } },

      { ten: 'Hồi Phong Phi Kiếm', nhan: 'Đạn', hoi: 5, tay: .45, het: 2.2, ngam: { h: 'duong', dai: 7 * O, rong: 22 }, ta: 'Kiếm bay 7 ô rồi quay về chỗ mình đứng, trúng được hai lượt',
        vao(s) { s.v = []; s.da = [new Set(), new Set()]; s.p = [s.x + s.c * 52, s.z + s.s * 52]; s.moc(.24, () => { s.p0 = at(s, 52); s.pd = at(s, 7 * O); for (let i = 0; i < 8; i++) bui(s.p0[0], s.p0[1], s.a + rand(-.6, .6), rand(100, 220), rand(8, 13)); }); },
        buoc(s, dt) {
          const { t, n } = s; if (t < .24) { s.nv('phep', 1 + t * 8, '#d6eeff'); hut(s, 50, '#bfe2ff', dt); s.p = [n.x + s.c * 52, n.y / K + s.s * 52]; return; } s.nv('phep', 4 + (t - .24) * 12);
          if (s.xong) return; let l = 0; const cu = s.p;
          if (t < .67) { const q = 1 - (1 - (t - .24) / .43) ** 1.5; s.p = [lan(s.p0[0], s.pd[0], q), lan(s.p0[1], s.pd[1], q)]; } else { l = 1; const q = ti(t, .67, .57) ** 1.5; s.p = [lan(s.pd[0], n.x, q), lan(s.pd[1], n.y / K, q)]; if (q >= 1) { s.xong = t; s.bat = [n.x, n.y - 50]; toe(n.x, n.y / K, 50, 14, ['#ffffff', '#8fc4fa'], 0, 3.1, 300); return; } }
          s.v.push([...s.p, t]); if (Math.random() < dt * 40) bui(...s.p, rand(0, 6.28), rand(20, 60), rand(6, 10), .4);
          for (const d of dich()) if (!s.da[l].has(d) && xa(d, ...s.p) < 34) { s.da[l].add(d); const a = Math.atan2(s.p[1] - cu[1], s.p[0] - cu[0]); danh(s, d, 52, { goc: a, day: .4 * O, r: 60, khung: 0 }); toe(d.x, zz(d) + 3, 48, 14, ['#ffffff', '#bfe2ff', '#8fc4fa'], a, .8, 560); }
        },
        dat(s) { if (s.t < .67) vung(D.duong(s.x, s.y, 7 * O, 22, s.a), ti(s.t, 0, .24), .75); else if (!s.xong) { const [x, z] = s.p; for (let i = 0; i < 14; i += 2) tuyen(lan(x, s.n.x, i / 14), lan(z * K, s.n.y, i / 14), lan(x, s.n.x, (i + 1) / 14), lan(z * K, s.n.y, (i + 1) / 14), 3, 3, NGOC, .8, 4); } if (!s.xong) { g.globalAlpha = .35; g.fillStyle = '#07050d'; g.beginPath(); g.ellipse(s.p[0], s.p[1] * K, 24, 6, 0, 0, 7); g.fill(); g.globalAlpha = 1; } },
        sang(s) {
          const { t } = s, V = s.v; for (const [m, w0, a0] of [['#2b4fa8', 20, .45], ['#8fc4fa', 12, .8], ['#ffffff', 5, .95]]) for (let i = 1; i < V.length; i++) { const u = (t - V[i][2]) / .34; if (u < 1) { const w = w0 * (1 - u) ** 1.3; tuyen(V[i - 1][0], V[i - 1][1] * K - 50, V[i][0], V[i][1] * K - 50, w, w, m, a0 * (1 - u * .5), 4); } }
          if (!s.xong) { const X = s.p[0], Y = s.p[1] * K - 50, q = t < .24 ? t * 24 : t * 34, u = ti(t, 0, .2), k = .4 + .75 * u; quang(g, X, Y, 60, '#8fc4fa', .6 * u); elip(X, Y, 38 * u + 1, 2, '#bfe2ff', .8, 0, .7); for (const [d, a] of [[-.7, .25], [-.35, .5], [0, 1]]) { g.save(); g.globalAlpha = a; g.translate(tron(X), tron(Y)); g.scale(1, .55); g.rotate(q + d); g.scale(k, k * 1.3); g.drawImage(kiem, -35, -7); g.restore(); } }
          else if (t < s.xong + .26) { const u = (t - s.xong) / .26; g.strokeStyle = '#d6eeff'; g.lineWidth = 3; g.globalAlpha = 1 - u; g.beginPath(); g.arc(...s.bat, 8 + 40 * ez(u), 0, 7); g.stroke(); g.globalAlpha = 1; }
        },
        den(s) { return s.xong ? [] : [[s.p[0], s.p[1] * K - 40, 180, '#bfe2ff', .9]]; } },

      { ten: 'Thập Kiếm Tề Phi', nhan: 'Tuyệt kỹ', hoi: 8, tay: 1.45, het: 2.9, ngam: { h: 'quat', r: 8 * O, nua: PI / 6 }, ta: 'Toả 3, 6 hoặc 10 phi kiếm tuỳ số tầng kiếm ý',
        vao(s) {
          const N = [3, 3, 6, 10][Math.min(3, Math.floor(s.n.tang || 0))]; s.n.tang = Math.max(0, (s.n.tang || 0) - 3); s.k = []; s.N = N; const muc = LOC.quat(s, 8 * O, PI / 6).sort((a, b) => xa(a, s.x, s.z) - xa(b, s.x, s.z))[0], [cx, cz] = muc ? [muc.x + s.c * 6, zz(muc) + s.s * 6] : at(s, 300);
          const TT = Array.from({ length: N }, (_, i) => i).sort((a, b) => (a * 7 + 3) % 10 - (b * 7 + 3) % 10), giua = TT.indexOf(Math.floor(N / 2)); TT.push(TT.splice(giua, 1)[0]);
          for (let i = 0; i < N; i++) { const e = N < 2 ? 0 : i / (N - 1) * 2 - 1, th = TT.indexOf(i), cuoi = th === N - 1, phi = e * .48, R = 260 + i * 37 % 120, b = s.a + phi, k = { a: e * 1.25, hien: .06 + th * .7 / N, ban: .86 + th * .24 / N + (cuoi ? .06 : 0), bay: cuoi ? .13 : .16, cuoi, k: cuoi ? 1.9 : 1.05, xd: cuoi ? cx : s.x + Math.cos(b) * R, zd: cuoi ? cz : s.z + Math.sin(b) * R, ox: Math.sin(e * 1.25) * 86 - s.c * 14, h: 62 + Math.cos(e * 1.25) * 74, b }; k.vo = 1.95 + th * .02; s.k.push(k);
            s.moc(k.ban + k.bay, () => { lac(cuoi ? 9 : 2); if (cuoi) { buiVong(k.xd, k.zd, 10, 18, 60, 260, 8, 18, .55); nut(k.xd, k.zd, 70, '#9fd4ff'); } else for (let j = 0; j < 4; j++) bui(k.xd, k.zd, b + rand(-.9, .9), rand(60, 150), rand(8, 12), .5); for (let j = 0; j < (cuoi ? 12 : 3); j++) da(k.xd, k.zd, rand(0, 6.28), rand(40, 200), rand(140, cuoi ? 380 : 240), 2 + j % 3);
              if (cuoi) { for (const d of LOC.tron(cx, cz, 62)) { danh(s, d, 240, { day: 1.5 * O, nga: 1, rung: 9, khung: .09, r: 100, lon: 1 }); toe(d.x, zz(d) + 3, 40, 30, ['#ffffff', '#bfe2ff', '#8fc4fa'], s.a, 1.4, 820); } } else for (const d of dich()) { const dx = d.x - s.x, dz = zz(d) - s.z, u = dx * Math.cos(b) + dz * Math.sin(b), v = -dx * Math.sin(b) + dz * Math.cos(b); if (u > 0 && u < R + 24 && Math.abs(v) < 28) { danh(s, d, 38, { day: 6, khung: 0, r: 44 }); toe(d.x, zz(d) + 3, 50, 8, ['#ffffff', '#bfe2ff'], b, .8, 500); } } });
            s.moc(k.vo, () => { for (let j = 0; j < (cuoi ? 16 : 7); j++) them({ loai: 'dom', x: k.xd + rand(-8, 8), z: k.zd, h: rand(6, 52 * k.k), vx: rand(-40, 40), vh: rand(30, 110), can: 1, mau: ['#ffffff', '#bfe2ff', '#8fc4fa'][j % 3], c: 2 + j % 3, doi: rand(.4, .8) }); }); }
        },
        toi: s => .45 * ti(s.t, 0, .12) * ti(-s.t, -.5, .18),
        buoc(s, dt) { const t = s.t; if (t < .8) { s.nv('tuyet', 1 + Math.min(2, t * 8), '#d6eeff'); hut(s, 70, '#bfe2ff', dt, 70); } else s.nv('tuyet', 5 + (t - .8) * 7); },
        dat(s) { const t = s.t; if (t < 1.25) vung(D.quat(s.x, s.y, 8 * O, s.a, PI / 6), ti(t, 0, .86), .75); if (t < 1) { const u = ti(t, 0, .25); elip(s.x, s.y, 54 * u + 1, 2, '#8fc4fa', .9); for (let i = 0; i < 3; i++) { const r = (1 - (t * 1.6 + i / 3) % 1) * 90; elip(s.x, s.y, r + 20, 2, '#bfe2ff', .6 * u * (1 - r / 90)); } } },
        dung(s, ds) { for (const k of s.k) if (s.t >= k.ban + k.bay && s.t < k.vo) ds.push({ y: k.zd * K + 1, ve: () => { const x = k.xd, y = k.zd * K; g.globalAlpha = .4; g.fillStyle = '#07050d'; g.fillRect(tron(x - 10 * k.k), tron(y - 1), tron(26 * k.k), 3); g.globalAlpha = 1; const tr = s.c < 0 ? -1 : 1, u = s.t - k.ban - k.bay; veKiem(x - 11 * k.k * tr, y - 21 * k.k, PI / 2 - tr * .45 + Math.max(0, 1 - u * 5) * Math.sin(u * 120) * .06, k.k, 1, 60); } }); },
        sang(s) {
          const t = s.t; for (const k of s.k) { if (t < k.hien || t >= k.ban + k.bay) continue; const X = s.x + k.ox, Y = s.y - k.h + Math.sin(t * 5 + k.a * 3) * 2, X1 = k.xd, Y1 = k.zd * K - 14;
            if (t < k.ban) { const u = ti(t, k.hien, .1); let g1 = Math.atan2(Y1 - Y, X1 - X), g0 = -PI / 2 + k.a * .8; while (g1 - g0 > PI) g1 -= 2 * PI; while (g0 - g1 > PI) g1 += 2 * PI; quang(g, X, Y, 34 * k.k, '#8fc4fa', .5 + .5 * (1 - u)); veKiem(X, Y, lan(g0, g1, ti(t, .72, .12)), k.k * lan(1.7, 1, u), u); }
            else { const q = (t - k.ban) / k.bay, gd = Math.atan2(Y1 - Y, X1 - X), x = lan(X, X1, q), y = lan(Y, Y1, q), L = Math.hypot(X1 - X, Y1 - Y) * Math.min(q, .55); for (const [m, w] of [['#2b4fa8', 12], ['#8fc4fa', 7], ['#ffffff', 3]]) tuyen(x, y, x - Math.cos(gd) * L, y - Math.sin(gd) * L, w * k.k, 0, m, .8, 3); veKiem(x, y, gd, k.k); quang(g, x, y, 44 * k.k, '#8fc4fa', .5); } }
          if (t > .06 && t < .9) chu(s.k.filter(k => t >= k.hien).length + ' kiếm', s.x, s.y - 206, '#d6eeff', 32);
        },
        den(s) { const t = s.t; return t < 1 ? [[s.x, s.y - 80, 260, '#bfe2ff', ti(t, 0, .5)]] : [[s.k.at(-1).xd, s.k.at(-1).zd * K - 30, 360, '#bfe2ff', kep(2.1 - t, 0, 1)]]; } },
    ] },

    'dan-tong': { ten: 'Đan tông', mau: '#ff9a40', chieu: [
      { ten: 'Đan Hỏa', nhan: 'Đánh', hoi: 3, tay: .75, het: 2.8, ngam: { h: 'quat', r: 4.5 * O, nua: PI / 6 }, ta: 'Thổi lửa hình quạt, để lại vệt cháy 2 giây; thổi vào lò thì lò nổ',
        vao(s) {
          s.chay = []; for (let i = 0; i < 26; i++) { const r = 44 + (i * 47 % 100) / 100 * 180, a = s.a + lan(-.46, .46, (i * 61 % 100) / 100); s.chay.push([s.x + Math.cos(a) * r, s.z + Math.sin(a) * r, .55 + (i * 29 % 100) / 260, i, .3 + r / 760]); } s.chay.sort((a, b) => a[1] - b[1]);
          s.moc(.36, () => { for (const d of LOC.quat(s, 4.5 * O, PI / 6)) { danh(s, d, 74, { day: .3 * O, r: 54, cs: ['#e0431c', '#ffb347'], mau: '#ffb060' }); d.trung?.({ chay: 2 }); } for (const c of CH) if (c.loNo && !c.no && c.t > .75) { const dx = c.dx - s.x, dz = c.dz - s.z, u = dx * s.c + dz * s.s, v = -dx * s.s + dz * s.c; if (Math.hypot(u, v) < 4.5 * O + 40 && Math.abs(Math.atan2(v, u)) < PI / 6 + .3) c.loNo(c.t + .25); } });
          for (const q of [.95, 1.6]) s.moc(q, () => { for (const d of LOC.quat(s, 4.5 * O, PI / 6)) danh(s, d, 14, { khung: 0, rung: 0, mau: '#ff9a50' }); });
        },
        buoc(s, dt) {
          const { t, n } = s, x = n.x + s.c * 66, z = n.y / K + s.s * 66; if (t < .26) { s.nv('phep', 1 + t * 8, '#ffb060'); if (Math.random() < dt * 80) { const a = rand(0, 6.28); them({ loai: 'tia', x: x + Math.cos(a) * 50, z: z + Math.sin(a) * 50, h: rand(20, 80), vx: -Math.cos(a) * 170, vz: -Math.sin(a) * 170, mau: '#ffb347', c: 3, doi: .28 }); } return; } s.nv('phep', t < .6 ? 4 + (t - .26) * 4 : 6 + (t - .6) * 8);
          if (t < .6) { s.no_ = (s.no_ || 0) + dt * 95; while (s.no_ > 1) { s.no_--; const a = s.a + rand(-.44, .44); phun(x, z, 50, a, rand(350, 640), rand(-70, 30), rand(9, 17), rand(.28, .46)); } if (Math.random() < dt * 40) tia(x, z, 50, s.a + rand(-.5, .5), rand(300, 520), rand(-40, 90), '#ffd45a', .3, 3); }
          if (t > .5 && t < 2.3 && Math.random() < dt * 24) { const c = s.chay[Math.floor(rand(0, 26))]; them({ loai: 'tia', x: c[0], z: c[1], h: 8, vh: rand(50, 100), can: .5, mau: Math.random() < .5 ? '#ffd45a' : '#ff7a22', c: 2, doi: .5 }); if (Math.random() < .3) khoi(c[0], c[1], 20, rand(30, 60), rand(6, 10), .7, 0, 0); }
          if (t > .55 && !s.vet) { s.vet = 1; for (const c of s.chay) if (c[3] % 3 === 0) vet({ loai: 'chay', x: c[0], z: c[1], r: 24, doi: 4.5 }); }
        },
        dat(s) { const t = s.t; if (t < .36) vung(D.quat(s.x, s.y, 4.5 * O, s.a, PI / 6), ti(t, 0, .26), .85); else if (t < 2.5) { const a = kep((2.5 - t) * 3, 0, 1); D.quat(s.x, s.y, 4.5 * O, s.a, PI / 6)(1); g.fillStyle = '#ff5a1c'; g.globalAlpha = .2 * a; g.fill(); g.strokeStyle = '#ffb347'; g.lineWidth = 3; g.globalAlpha = .9 * a; g.setLineDash([10, 6]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } },
        sang(s) { const t = s.t; if (t < .3) { const [x, y] = tayS(s, 66, 50), u = t / .28; quang(g, x, y, 30 + 40 * u, '#ff7a22', .8 * u); cau(x, y, 4 + 13 * u, '#ff7a22'); cau(x, y, 3 + 8 * u, '#ffd45a'); cau(x, y, 1 + 5 * u, '#ffffff'); } if (t > .3 && t < 2.5) for (const [x, z, k, i, tr] of s.chay) if (t > tr) lua(x, z * K + 3, k * 1.3 * ez((t - tr) * 6) * kep((2.5 - t) * 2.4 + (i % 5) * .1, 0, 1), i); },
        den(s) { const t = s.t, [x, z] = at(s, 100); return t < .3 ? [[...tayS(s, 60, 40), 180, '#ff9a50', t * 3]] : [[x, z * K - 10, 280, '#ff9a50', kep((2.5 - t) * 2, 0, .95)]]; } },

      { ten: 'Phục Đan', nhan: 'Thân', hoi: 6, tay: .72, het: 1.9, ngam: { h: 'than' }, ta: 'Uống đan: lần đầu hồi máu, lần sau tăng tốc 4 giây, luân phiên',
        vao(s) { s.toc = s.n.dan2 = !s.n.dan2; s.toc = !s.toc; s.m = s.toc ? ['#d98a1c', '#ffd45a', '#fff6cc'] : ['#1f9a5a', '#6af0a0', '#e8fff0'];
          s.moc(.5, () => { const { n } = s; lac(1); so.push({ d: n, s: s.toc ? 'Tăng tốc!' : '+25', x: n.x, y: n.y - 136, mau: s.m[1], co: 36, t: 0 }); if (!s.toc) n.mau = Math.min(n.mauMax || 100, n.mau + 25); if (s.toc) { n.nhanh = 1.45; n.nhanhT = 4; } buiVong(n.x, n.y / K, 16, 12, 60, 130, 7, 11, .4); for (let i = 0; i < 18; i++) them({ loai: 'dom', x: n.x + rand(-30, 30), z: n.y / K + rand(-14, 16), h: rand(0, 40), vh: rand(50, 130), can: .8, mau: s.m[i % 3], c: 2 + i % 3, doi: rand(.6, 1.2) }); }); },
        buoc(s) { const t = s.t; if (t < .72) s.nv(t < .5 ? 'phep' : 'tuyet', t < .5 ? Math.min(2, t * 6) : 1, s.m[1]); },
        dat(s) { const { t, n } = s; if (t > .48 && t < .95) { const u = ti(t, .48, .45); elip(n.x, n.y, 20 + 70 * ez(u), 3, s.m[1], 1 - u); elip(n.x, n.y, 10 + 50 * ez(u), 2, s.m[2], .8 * (1 - u)); } if (t > .5) { const a = kep((1.8 - t) * 2, 0, 1); for (let i = 0; i < 8; i++) { const q = i / 8 * 6.283 + t * 1.4, x = n.x + Math.cos(q) * 44, y = n.y + Math.sin(q) * 44 * K; tuyen(n.x + Math.cos(q) * 26, n.y + Math.sin(q) * 26 * K, x, y, 7, 2, s.m[1], .75 * a); } } },
        xoan(s, nua) { const { t, n } = s, u = ti(t, .5, .3), a = kep((1.7 - t) * 2.4, 0, 1); if (t < .5 || a <= 0) return; for (let k = 0; k < 2; k++) for (let i = 0; i < 46; i++) { const q = i / 46, h = q * 112 * u, w = k * PI + t * 7 - q * 7, z = Math.sin(w); if ((z < 0) !== (nua === 1)) continue; const c = 2 + 3 * Math.sin(q * PI); g.globalAlpha = a * (nua === 1 ? .6 : 1); g.fillStyle = s.m[i % 5 === 0 ? 2 : nua === 1 ? 0 : 1]; g.fillRect(tron(n.x + Math.cos(w) * 32 - c / 2), tron(n.y - h + z * 32 * K - c / 2), tron(c), tron(c)); } g.globalAlpha = 1; },
        dung(s, ds) { ds.push({ y: s.n.y - .5, ve: () => this_(s).xoan(s, 1) }); },
        sang(s) { const { t, n } = s; if (t < .5) { const u = t / .5, x = n.x + s.c * 32 * (1 - ti(t, .32, .18)), y = n.y - lan(44, 116, ez(Math.min(1, u * 1.6))) + 44 * ti(t, .34, .16); quang(g, x, y, 26 + 18 * Math.sin(u * PI), s.m[1], .9); for (let i = 0; i < 3; i++) { const q = t * 12 + i * 2.1; g.fillStyle = s.m[2]; g.fillRect(tron(x + Math.cos(q) * 14), tron(y + Math.sin(q) * 6), 2, 2); } cau(x, y, 7, s.m[0]); cau(x, y, 5, s.m[1]); g.fillStyle = '#fff'; g.fillRect(tron(x) - 3, tron(y) - 3, 3, 2); } this_(s).xoan(s, 2); if (trong(t, .5, .25)) quang(g, n.x, n.y - 50, 90, s.m[1], 1 - (t - .5) * 4); },
        den(s) { return [[s.n.x, s.n.y - 40, 170, s.m[1], .8 * kep(1.8 - s.t, 0, 1)]]; } },

      { ten: 'Trấn Lô', nhan: 'Vùng', hoi: 7, tay: .8, het: 4.6, ngam: { h: 'tron', xa: 4 * O, r: O }, ta: 'Lò đan rơi xuống, đứng 3 giây chắn đường. Thổi Đan Hỏa vào thì nổ rộng 2 ô',
        vao(s) {
          s.loNo = q => { s.no = q; s.moc(q, () => { s.vo = q; lac(10); const { dx: x, dz: z } = s; s.rao = null; vet({ loai: 'chay', x, z, r: 86, doi: 6 }); buiVong(x, z, 40, 26, 190, 300, 11, 19, .6); for (let i = 0; i < 26; i++) da(x, z, rand(0, 6.28), rand(80, 300), rand(220, 480), 2 + i % 4, i % 3 ? ['#8a4e22', '#e8b060'] : null); toe(x, z, 40, 40, ['#fff6cc', '#ffd45a', '#ff7a22'], 0, 3.14, 620); for (let i = 0; i < 16; i++) s.moc(q + .06 + i * .03, () => khoi(x + rand(-16, 16), z - 2, 16, 100 + i * 12, 16 + i * .6 + rand(0, 8), rand(.8, 1.1), rand(-20, 20)));
            for (const d of LOC.tron(x, z, 2 * O)) { danh(s, d, 190, { day: 1.5 * O, nga: 1, rung: 10, khung: .09, r: 80, lon: 1, cs: ['#e0431c', '#ffd45a'], mau: '#ffb060', goc: Math.atan2(zz(d) - z, d.x - x) }); d.trung?.({ chay: 1.5 }); } s.het = q + 1.4; }); };
          s.moc(.72, () => { const { dx: x, dz: z } = s; lac(8); nut(x, z, 74, '#ffb060'); s.rao = [x, z * K, 40, 18]; buiVong(x, z, 34, 24, 150, 280, 11, 19, .6); for (let i = 0; i < 16; i++) da(x, z, rand(0, 6.28), rand(80, 220), rand(180, 400), 2 + i % 3); for (const d of LOC.tron(x, z, O)) danh(s, d, 110, { day: O, rung: 8, khung: .08, r: 70, cs: ['#a8621c', '#ffd98a'], goc: Math.hypot(d.x - x, zz(d) - z) < 4 ? s.a : Math.atan2(zz(d) - z, d.x - x) }); });
          s.moc(3.72, () => { if (!s.no) { s.rao = null; s.tan = 3.72; } });
        },
        buoc(s) { const t = s.t; s.nv('tuyet', t < .5 ? 1 + Math.min(2, t * 6) : 5 + (t - .5) * 8, t < .66 ? '#ffb060' : 0); },
        dat(s) { const { t, dx: x, dz: z } = s, y = z * K; if (t < .72) { vung(D.tron(x, y, O), t / .66, .85); const r = 12 + 34 * ti(t, 0, .7); g.globalAlpha = .2 + .45 * ti(t, 0, .7); g.fillStyle = '#07050d'; g.beginPath(); g.ellipse(x, y, r, r * K, 0, 0, 7); g.fill(); g.globalAlpha = 1; } else if (!s.vo && !(s.tan && t > s.tan + .3)) { g.globalAlpha = .45; g.fillStyle = '#07050d'; g.beginPath(); g.ellipse(x, y - 2, 46, 18, 0, 0, 7); g.fill(); g.globalAlpha = 1; } if (trong(t, .72, .3)) { const u = (t - .72) / .3; elip(x, y, 30 + 80 * ez(u), 4, '#fff0c0', 1 - u); } },
        lo(s) { const { t, dx: x } = s, y = s.dz * K, h = t < .72 ? 420 * (1 - ti(t, .6, .12)) ** 1 : trong(t, .72, .14) ? -3 * Math.sin((t - .72) / .14 * PI) : 0, a = t < .6 ? 0 : s.tan ? 1 - ti(t, s.tan, .3) : 1, rg = s.no && t > s.no - .3 ? Math.sin(t * 90) * 2.5 : 0; if (a <= 0) return; g.globalAlpha = a; g.drawImage(lo, tron(x - 48 + rg), tron(y + 8 - 108 - h), 96, 108); g.globalAlpha = 1; return [x + rg, y - h]; },
        dung(s, ds) { if (s.t >= .6 && !s.vo) ds.push({ y: s.dz * K + 4, cao: 100, che: [s.dx - 44, s.dz * K - 96, 88, 98], ve: () => this_(s).lo(s) }); },
        sang(s) { const { t, dx: x } = s, y = s.dz * K; if (trong(t, .6, .12)) for (const k of [-34, -12, 14, 36]) tuyen(x + k, y - 420 * (1 - ti(t, .6, .12)) - 110, x + k, y - 420 * (1 - ti(t, .6, .12)) - 240, 4, 1, '#ffe9b0', .7); if (t > .72 && !s.vo && !s.tan) { const u = s.no ? ti(t, s.no - .3, .3) : 0, rg = u ? Math.sin(t * 90) * 2.5 : 0, n = .55 + .2 * Math.sin(t * 7); for (const k of [-22, 0, 22]) { g.globalAlpha = .7 + .3 * u; g.fillStyle = u > .3 ? '#fff6cc' : '#ff9a40'; g.fillRect(tron(x + k - 4 + rg), tron(y - 48 - 4 * u), 8, 12 + 6 * u); g.globalAlpha = 1; quang(g, x + k + rg, y - 42, 24 + 50 * u, '#ff7a22', n + u); } } if (s.vo) { const v = t - s.vo; if (v < .16) { noCau(x, y - 44, 104, v / .16, LUA3); quang(g, x, y - 44, 200, '#ff9a40', 1 - v / .16); } vongLua(x, y, v, 2 * O, 2); } },
        den(s) { return s.vo ? [[s.dx, s.dz * K - 10, 380, '#ffb060', kep(1 - (s.t - s.vo - .2) / .9, 0, 1)]] : s.t > .72 ? [[s.dx, s.dz * K - 30, 150, '#ff9a50', s.tan ? 0 : .7]] : []; } },

      { ten: 'Liên Hỏa', nhan: 'Tuyệt kỹ', hoi: 8, tay: .7, het: 2.8, ngam: { h: 'duong', dai: 6 * O, rong: 24, no: 2.5 * O }, ta: 'Đoá sen lửa bay chậm, chạm là nổ rộng 2,5 ô. Bấm lần nữa để nổ sớm',
        vao(s) { s.toiDa = 6 * O; s.d = 72; },
        laiCon: s => s.t >= .4 && !s.no ? kep(1 - (s.d - 72) / (s.toiDa - 72), .01, 1) : 0,
        lai(s) { if (!this.laiCon(s)) return false; s.som = 1; return true; },
        noRa(s) { const { t } = s, [x, z] = s.p; s.no = t; s.het = t + 1.5; lac(9); vet({ loai: 'chay', x, z, r: 84, doi: 6 }); buiVong(x, z, 60, 26, 190, 280, 11, 18, .6); for (let i = 0; i < 12; i++) da(x, z, rand(0, 6.28), rand(60, 210), rand(200, 420), 2 + i % 3); toe(x, z, 30, 34, ['#fff6cc', '#ffd45a', '#ff7a22'], 0, 3.14, 460);
          for (let i = 0; i < 24; i++) { const a = rand(0, 6.28), v = rand(40, 190); them({ loai: 'canh', x: x + Math.cos(a) * 20, z: z + Math.sin(a) * 20, h: rand(30, 70), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: rand(90, 220), g: 170, can: 1.6, luon: 40, c: 2 + i % 2, doi: rand(1.1, 1.8) }); } for (let i = 0; i < 22; i++) s.moc(t + .1 + i * .024, () => khoi(x + rand(-12, 12) * (1 + i * .05), z - 2, 14, 95 + i * 11, 15 + i * .5 + rand(0, 8), rand(.8, 1.15), rand(-24, 24) * i / 16));
          for (const d of LOC.tron(x, z, 2.5 * O)) { danh(s, d, 210, { day: 1.5 * O, nga: 1, rung: 9, khung: .08, lon: 1, mau: '#ffb060', goc: Math.hypot(d.x - x, zz(d) - z) < 6 ? s.a : Math.atan2(zz(d) - z, d.x - x) }); d.trung?.({ chay: 1.5 }); } },
        buoc(s, dt) {
          const t = s.t; if (t < .36) s.nv('phep', 1 + t * 7, '#ffb060'); else s.nv('phep', 4 + (t - .36) * 9); if (s.no) return; if (t < .36) { s.p = at(s, 72); return; }
          s.d += dt * 400; s.p = at(s, s.d); if (Math.random() < dt * 55) them({ loai: 'canh', x: s.p[0], z: s.p[1], h: 50 + rand(-10, 12), vx: -s.c * 40 + rand(-20, 20), vh: rand(-10, 30), g: 60, c: 2, luon: 20, doi: rand(.35, .6) });
          if (s.som || s.d > s.toiDa || dich().some(d => xa(d, ...s.p) < 24) || chan(s.p[0], s.p[1] * K)) this_(s).noRa(s);
        },
        dat(s) { const t = s.t; if (t < .36) vung(D.duong(s.x, s.y, 6 * O, 24, s.a), t / .36, .8); else if (!s.no) { const [x, z] = s.p; quang(g, x, z * K, 60, '#ff7a22', .5); elip(x, z * K, 2.5 * O, 2, NGOC, .7); } else vongLua(s.p[0], s.p[1] * K, t - s.no, 2.5 * O, 1); },
        sang(s) { const t = s.t; if (!s.no) { let [x, y] = tayS(s, lan(54, 72, ti(t, 0, .36)), 50), u = ti(t, 0, .36); if (t >= .36) { x = s.p[0]; y = s.p[1] * K - 52 + Math.sin(t * 9) * 2; } const k = lan(.5, 1.35, u) + (t > .36 ? .1 * Math.sin(t * 16) : 0), w = tron(48 * k), h = tron(40 * k); quang(g, x, y, 40 + 48 * u, '#ff7a22', .75 * u); g.drawImage(sen(ez(u)), tron(x - w / 2), tron(y - h * .62), w, h); quang(g, x, y, 26, '#fff6cc', .8 * u); return; }
          const v = t - s.no, x = s.p[0], y = s.p[1] * K; vongLua(x, y, v, 2.5 * O, 2); if (v < .16) { noCau(x, y - 40, 98, v / .16, LUA3); quang(g, x, y - 40, 190, '#ff9a40', 1 - v / .16); } },
        den(s) { return s.no ? [[s.p[0], s.p[1] * K - 10, 420, '#ffb060', kep(1 - (s.t - s.no - .3) / .8, 0, 1)]] : [[s.p[0], s.p[1] * K - 20, 240, '#ff9a50', ti(s.t, 0, .36)]]; } },
    ] },

    'nho-mon': { ten: 'Nho môn', mau: '#7df0c8', chieu: [
      { ten: 'Chữ Trảm', nhan: 'Đạn', hoi: 3.5, tay: .9, het: 1.8, ngam: { h: 'duong', dai: 6 * O, rong: 1.5 * O }, ta: 'Viết chữ trước mặt, viết xong cả chữ phóng đi 6 ô',
        vao(s) { s.da = new Set(); s.moc(.54, () => { const [x, z] = at(s, 80); for (let i = 0; i < 10; i++) bui(x, z, s.a + PI + rand(-.8, .8), rand(80, 170), rand(8, 13), .4); }); },
        vi(s) { const u = lan(84, 6 * O, ti(s.t, .54, .3) ** 1.25); return at(s, u); },
        vo(s, x, z) { s.xong = s.t; for (const n of TRAM) for (let k = 0; k < 4; k++) { const q = rand(0, 1), p = n[0], e = n.at(-1), px = (lan(p[0], e[0], q) - .5) * 110; them({ loai: 'muc', x: x + px * .6, z: z + rand(-2, 10), h: (1 - lan(p[1], e[1], q)) * 100 + 14, vx: s.c * rand(40, 260) + px, vz: s.s * rand(40, 260) + rand(-110, 110), vh: rand(20, 240), g: 760, can: .8, c: 2 + Math.floor(rand(0, 1) ** 2 * 4), doi: 3, tham: 1 }); } for (let i = 0; i < 12; i++) bui(x, z, s.a + rand(-1.3, 1.3), rand(140, 300), rand(10, 17), .55, i % 2 ? BUI : MUC); s.cx = x; s.cz = z; },
        buoc(s) {
          const t = s.t; if (t < .46) s.nv('danh1', 2 + Math.floor(t * 12) % 3, '#7df0c8'); else s.nv('danh3', t < .5 ? 3 : 4 + (t - .5) * 7); if (t < .46 && Math.random() < .3) { const [x, z] = at(s, 70, rand(-20, 20)); them({ loai: 'muc', x, z, h: rand(30, 90), g: 600, c: 1, doi: 2, tham: 1 }); }
          if (t < .54 || s.xong) return; const [x, z] = this_(s).vi(s), sp = { x, z, c: s.c, s: s.s, a: s.a };
          const ds = dich().filter(d => { if (s.da.has(d)) return false; const [u, v] = doc(sp, d); return Math.abs(u) < 30 + to(d) && Math.abs(v) < 1.5 * O + 14 + to(d); }); if (ds.length) { for (const d of ds) { s.da.add(d); this_(s).gieo?.(d); danh(s, d, this_(s).st || 152, { day: O, rung: 6, khung: .08, r: 80, cs: NGOCS, mau: '#a8ffdc', cao: 56 }); toe(d.x, zz(d), 55, 14, ['#ffffff', '#c8ffe8', '#4fd6a4'], s.a, 1); vet({ loai: 'chem', x: d.x - s.c * 92, z: zz(d) - s.s * 92, r: 92, a0: s.a - .8, a1: s.a + .8, day: 6, mau: '#7df0c8' }); } if (!this_(s).st) this_(s).vo(s, x, z); } else if (t > .84) this_(s).vo(s, x, z);
        },
        dat(s) { if (s.t < .84 && !s.xong) vung(D.duong(s.x, s.y, 6 * O, 1.5 * O, s.a), ti(s.t, 0, .46), .75); },
        sang(s) {
          const t = s.t; if (t < .54) { const [x, z] = at(s, 84), y = z * K - 74, nap = t > .46, k = nap ? 1 + .14 * Math.sin((t - .46) / .08 * PI) : 1, w = tron(168 * k); quang(g, x, y, 90, '#4fd6a4', .45 * ti(t, 0, .46)); g.drawImage(vietNet(TRAM, t / .46 * 11, nap && t < .485 ? 1 : 0), tron(x - w / 2), tron(y - w / 2), w, w); return; }
          if (s.xong) { const u = t - s.xong; if (u < .1) { g.globalAlpha = .9; g.drawImage(chuXong('tram', TRAM, 1), tron(s.cx - 90), tron(s.cz * K - 150), 180, 168); g.globalAlpha = 1; } return; }
          const [x, z] = this_(s).vi(s), y = z * K - 74, L = Math.min(Math.hypot(x - s.x, z - s.z) - 60, 190), ux = s.c, uy = s.s * K; for (let i = 0; i < 9; i++) { const l = L * (.55 + .45 * Math.sin(i * 2.3 + 1) ** 2), e = (i - 4) * 13, X = x + (Math.abs(ux) > .5 ? 0 : e), Y = y + (Math.abs(ux) > .5 ? e : 0); tuyen(X, Y, X - ux * l, Y - uy * l, 6, 0, '#4fd6a4', .8, 3); tuyen(X, Y, X - ux * l * .8, Y - uy * l * .8, 3, 0, '#0e1228', .9, 3); }
          g.drawImage(chuXong('tram', TRAM, 0), tron(x - 90), tron(y - 84), 180, 168); liem(x - s.c * 46, z * K - 50 - s.s * 46 * K, 108, s.a - 1.1, s.a + 1.1, 1, 0, 30, ['#0e1228', '#4fd6a4', '#e8fff6'], .95); quang(g, x + s.c * 20, y + 10, 90, '#7df0c8', .5);
        },
        den(s) { const [x, z] = s.xong ? [s.cx, s.cz] : s.t < .54 ? at(s, 84) : this_(s).vi(s); return [[x, z * K - 50, 240, '#9fffe0', s.xong ? kep(1 - (s.t - s.xong) * 3, 0, 1) : ti(s.t, 0, .4)]]; } },

      { ten: 'Quạt Phiến Phong', nhan: 'Đánh', hoi: 4, tay: .75, het: 1.4, ngam: { h: 'quat', r: 3 * O, nua: PI / 4 }, ta: 'Quạt gió hình quạt 90°, đẩy lùi 2 ô',
        vao(s) {
          for (let j = 0; j < 3; j++) s.moc(.32 + j * .07, () => { for (let i = 0; i < 12; i++) { const a = s.a + lan(-.75, .75, i / 11), [x, z] = [s.x + Math.cos(a) * 50, s.z + Math.sin(a) * 50]; bui(x, z, a, rand(330, 560), rand(9, 16), .55); them({ loai: 'tia', x, z, h: rand(8, 90), vx: Math.cos(a) * rand(380, 640), vz: Math.sin(a) * rand(380, 640), can: 2.4, mau: i % 2 ? '#e8fff6' : '#7df0c8', c: 2, doi: .4 }); if (i % 3 === 0) them({ loai: 'la', x, z, h: rand(20, 80), vx: Math.cos(a) * rand(200, 420), vz: Math.sin(a) * rand(200, 420), vh: rand(20, 120), g: 130, can: 1.8, luon: 60, mau: ['#f4ead2', '#4fd6a4', '#0e1228'][j], c: 3, doi: rand(.8, 1.4) }); } });
          s.moc(.36, () => { for (const d of LOC.quat(s, this_(s).R || 3 * O, PI / 4)) { danh(s, d, this_(s).st || 66, { day: (this_(s).day_ || 2) * O, rung: 4, khung: .04, r: 64, cs: NGOCS, mau: '#a8ffdc', goc: Math.atan2(zz(d) - s.z, d.x - s.x) }); for (let i = 0; i < 6; i++) bui(d.x, zz(d), s.a + rand(-.4, .4), rand(120, 260), rand(9, 14), .6); } });
        },
        buoc(s, dt) { const t = s.t; if (t < .28) { s.nv('danh2', t < .1 ? 0 : 1, '#7df0c8'); hut(s, 60, '#a8ffdc', dt, 50); } else s.nv('danh2', 3 + (t - .28) * 9); },
        dat(s) { if (s.t < .36) vung(D.quat(s.x, s.y, this_(s).R || 3 * O, s.a, PI / 4), ti(s.t, 0, .28), .85); },
        quat(s) { // quạt giấy: từng nan mở ra, giơ ra sau rồi phất tới
          const { t, n } = s, mo = ti(t, .02, .22), ph = ez3((t - .28) / .09), a = 1 - ti(t, .5, .18); if (a <= 0) return; const gm = Math.atan2(s.s * K, s.c), tr = s.c < -.01 ? -1 : 1, giua = lan(-PI / 2 - tr * .75, gm, ph), x = n.x + s.c * lan(4, 34, ph), y = n.y - 56 + s.s * 14 * ph, R = 78, rong = .12 + 1.0 * mo, N = 11;
          for (let i = 0; i < N; i++) { const b0 = giua - rong + 2 * rong * i / N, b1 = giua - rong + 2 * rong * (i + 1) / N; g.globalAlpha = a; g.fillStyle = i % 2 ? '#e2d4b4' : '#f8efd8'; g.beginPath(); g.moveTo(x + Math.cos(b0) * 26, y + Math.sin(b0) * 26); g.lineTo(x + Math.cos(b0) * R, y + Math.sin(b0) * R); g.lineTo(x + Math.cos(b1) * R, y + Math.sin(b1) * R); g.lineTo(x + Math.cos(b1) * 26, y + Math.sin(b1) * 26); g.fill(); }
          for (let i = 0; i <= N; i++) { const b = giua - rong + 2 * rong * i / N; tuyen(x, y, x + Math.cos(b) * R, y + Math.sin(b) * R, 3, 2, '#5a3a20', a); }
          if (mo > .5) for (const [r, d, m] of [[R + 1, 3, '#2f9f7c'], [54, 5, '#0e1228'], [60, 3, '#0e1228']]) for (let q = giua - rong * (r > 70 ? 1 : .6); q < giua + rong * (r > 70 ? 1 : .6); q += .035) { const w = r > 70 ? d : d * Math.abs(Math.sin(q * 5 + r)); g.globalAlpha = a; g.fillStyle = m; g.fillRect(tron(x + Math.cos(q) * r - w / 2), tron(y + Math.sin(q) * r - w / 2), Math.max(1, tron(w)), Math.max(1, tron(w))); } g.globalAlpha = 1;
        },
        sang(s) { const t = s.t; if (s.s < -.2) this_(s).quat(s); for (let j = 0; j < 3; j++) { const u = (t - .31 - j * .07) / .32; if (u > 0 && u < 1) liem(s.x, s.y - 40 + 14 * u, 40 + 130 * ez(u), s.a - .8, s.a + .8, 1, 0, lan(30, 7, u), ['#2f9f7c', '#a8ffdc', '#ffffff'], (1 - u) ** .8); } if (s.s >= -.2) this_(s).quat(s); },
        den(s) { return [[s.x + s.c * 70, s.y + s.s * 40 - 30, 230, '#bfffe8', s.t < .3 ? s.t * 2 : kep(1 - (s.t - .3) * 1.8, 0, 1)]]; } },

      { ten: 'Chữ Cấm', nhan: 'Vùng', hoi: 7, tay: .85, het: 6, ngam: { h: 'vuong', xa: 4 * O, r: 1.5 * O }, ta: 'Viết chữ lên đất, giữ 5 giây: ai đứng trong đó không lướt được',
        vao(s) { s.moc(.7, () => { const { dx: x, dz: z } = s, r = (this_(s).R || 1.5 * O); lac(4); for (let i = 0; i < 28; i++) { const q = i / 28 * 4, e = Math.floor(q), f = (q - e) * 2 - 1, [a, b] = [[f, -1], [1, f], [-f, 1], [-1, -f]][e]; bui(x + a * r, z + b * r, Math.atan2(b, a), rand(60, 150), rand(8, 13), .5); } for (const d of LOC.vuong(x, z, r)) { this_(s).gieo?.(d); danh(s, d, this_(s).st || 60, { r: 60, cs: NGOCS, mau: '#a8ffdc' }); } }); },
        buoc(s, dt) { const t = s.t; s.nv('danh1', t < .7 ? 2 + Math.floor(t * 12) % 3 : 3 + (t - .7) * 12, t < .7 ? '#7df0c8' : 0); if (t > .7 && t < 5.4) { s.trongVung = LOC.vuong(s.dx, s.dz, (this_(s).R || 1.5 * O)); for (const d of s.trongVung) d.cam = .15; if (Math.random() < dt * 16) them({ loai: 'dom', x: s.dx + rand(-74, 74), z: s.dz + rand(-74, 74), vh: rand(20, 60), mau: '#a8ffdc', c: 2, doi: .8 }); } else s.trongVung = []; },
        dat(s) {
          const { t, dx: x } = s, y = s.dz * K, r = (this_(s).R || 1.5 * O), kho = ti(t, 2.6, 3), a = t < .7 ? 1 : kep((5.7 - t) * 2.5, 0, 1); if (t < .7) vung(D.vuong(x, y, r), ti(t, 0, .7), .85);
          else { D.vuong(x, y, r)(1); g.fillStyle = '#0e1a2a'; g.globalAlpha = .34 * a; g.fill(); g.strokeStyle = '#0a2e28'; g.lineWidth = 7; g.globalAlpha = .5 * a; g.stroke(); g.strokeStyle = NGOC; g.lineWidth = 3; g.globalAlpha = a * (.75 + .25 * Math.sin(t * 6)); g.stroke(); g.globalAlpha = 1; }
          const w = 190, h = w * K, im = t < .7 ? vietNet(CAM, t / .66 * 13, 0) : chuXong('cam', CAM, trong(t, .7, .08) ? 1 : 2); g.globalAlpha = a * (1 - .72 * kho); const cat = 180 * kho; g.drawImage(im, 0, 0, 180, 180, tron(x - w / 2), tron(y - h / 2), w, tron(h)); if (kho > 0 && t > .8) { g.globalAlpha = a * .9; g.drawImage(im, 0, cat, 180, 180 - cat, tron(x - w / 2), tron(y - h / 2 + h * kho), w, tron(h * (1 - kho))); } g.globalAlpha = 1;
        },
        tuong(s, sau) { const { t, dx: x } = s, y = s.dz * K, r = (this_(s).R || 1.5 * O); if (t < .7 || t > 5.7) return; const u = ez((t - .7) * 5), a = kep((5.7 - t) * 2.5, 0, 1), cao = (34 + 60 * Math.max(0, 1 - (t - .7) * 3)) * u, Y = sau ? y - r * K : y + r * K; for (let i = 0; i < 26; i++) { const X = x - r + i * r * 2 / 26, h = cao * (.5 + .5 * Math.abs(Math.sin(i * 1.9 + t * 3))); g.fillStyle = '#4fd6a4'; g.globalAlpha = .28 * a; g.fillRect(tron(X), tron(Y - h), 6, tron(h)); g.globalAlpha = .6 * a; g.fillRect(tron(X), tron(Y - h * .3), 6, tron(h * .3)); } g.globalAlpha = a; for (const e of [-1, 1]) { g.fillStyle = '#c8ffe8'; g.fillRect(tron(x + e * r) - 2, tron(Y - cao * 1.5), 4, tron(cao * 1.5)); } g.globalAlpha = 1; },
        dung(s, ds) { ds.push({ y: (s.dz - (this_(s).R || 1.5 * O)) * K, ve: () => this_(s).tuong(s, 1) }, { y: (s.dz + (this_(s).R || 1.5 * O)) * K, ve: () => this_(s).tuong(s, 0) }); },
        sang(s) { const { t } = s; if (t < .66) { const [x, y] = tayS(s, 50, 50); quang(g, x, y, 30, '#7df0c8', .8); tuyen(x, y, s.dx, s.dz * K, 3, 1, '#7df0c8', .35, 5); } if (t > .7) for (const d of s.trongVung || []) { const y = d.y; for (let k = 0; k < 2; k++) { for (let i = 0; i < 22; i++) { const q = i / 22 * 6.283 + t * (k ? -2 : 2), X = d.x + Math.cos(q) * 24, Y = y - 10 - k * 12 + Math.sin(q) * 24 * K; g.globalAlpha = Math.sin(q) < 0 ? .35 : .95; g.fillStyle = i % 2 ? '#0e1228' : '#7df0c8'; g.fillRect(tron(X) - 2, tron(Y) - 1, 5, 3); } } g.globalAlpha = 1; } },
        den(s) { return [[s.dx, s.dz * K, 210, '#7df0c8', kep((5.7 - s.t) * 2, 0, .8) * ti(s.t, .2, .5)]]; } },

      { ten: 'Ngôn Xuất Pháp Tùy', nhan: 'Tuyệt kỹ', hoi: 9, tay: 1.35, het: 5.4, ngam: { h: 'quanh', r: 5 * O }, ta: 'Đọc một lệnh, ai còn trong vòng 5 ô bị khoá một chiêu 4 giây',
        vao(s) {
          s.khoa = []; s.da = new Set(); s.moc(.85, () => { lac(5); buiVong(s.x, s.z, 30, 24, 240, 420, 10, 18, .7); });
        },
        toi: s => .45 * ti(s.t, 0, .12) * ti(-s.t, -.5, .18),
        buoc(s, dt) {
          const t = s.t; if (t < .85) { s.nv('tuyet', 1 + Math.min(2, t * 5), t > .7 ? (Math.floor(t * 30) % 2 ? '#ff4a4a' : '#ffd0d0') : '#7df0c8'); hut(s, 80, '#a8ffdc', dt, 80); } else s.nv('tuyet', 6 + (t - .85) * 6);
          if (t > .85 && t < 1.15) { const R = (this_(s).R || 5 * O) * ez3((t - .85) / .28); for (const d of LOC.tron(s.x, s.z, (this_(s).R || 5 * O))) if (!s.da.has(d) && xa(d, s.x, s.z) < R + 14) { s.da.add(d); const t0 = t; s.khoa.push({ d, t0 }); s.moc(t0 + .2, () => { danh(s, d, this_(s).st || 170, { rung: 7, khung: .09, r: 84, lon: 1, soCao: 184, cs: ['#a8261a', '#ffb0a0'], mau: '#a8ffdc', goc: Math.atan2(zz(d) - s.z, d.x - s.x), day: 10 }); buiVong(d.x, zz(d), 14, 14, 90, 190, 9, 14, .5); for (let i = 0; i < 14; i++) them({ loai: 'muc', x: d.x + rand(-20, 20), z: zz(d), h: rand(40, 100), vx: rand(-150, 150), vz: rand(-90, 90), vh: rand(40, 200), g: 760, can: .8, c: 2 + i % 3, doi: 3, tham: 1 }); d.trung?.({ khoa: 4 }); }); } }
        },
        dat(s) { const { t, x, y } = s; if (t < .85) { vung(D.tron(x, y, (this_(s).R || 5 * O)), t / .85, .7); for (let i = 0; i < 2; i++) elip(x, y, 60 + i * 26 + 6 * Math.sin(t * 9 + i), 2, '#7df0c8', .8, 0, .7); } else if (t < 1.35) { const u = ez3((t - .85) / .28), a = 1 - ti(t, 1.0, .35); elip(x, y, (this_(s).R || 5 * O) * u, 5, '#c8ffe8', a, 1); elip(x, y, (this_(s).R || 5 * O) * u * .86, 3, '#4fd6a4', a * .8, 1); } },
        vongChu(s, nua) { const { t, x, y } = s; if (t > 1.3) return; const bay = ez3((t - .85) / .3), R = lan(62, (this_(s).R || 5 * O), bay), a = 1 - ti(t, 1.05, .25), N = 8; for (let i = 0; i < N; i++) { const q = i / N * 6.283 + t * 2.2, z = Math.sin(q); if ((z < 0) !== (nua === 1)) continue; const u = ti(t, i * .06, .15), k = (nua === 1 ? 34 : 42) * u * (1 + bay * .5); g.globalAlpha = a * (nua === 1 ? .65 : 1); g.drawImage(chuXong(...[['ngon', NGON], ['phong', PHONG], ['tram', TRAM], ['cam', CAM]][i % 4], 2), tron(x + Math.cos(q) * R - k / 2), tron(y + z * R * K - 56 - k / 2), tron(k), tron(k)); } g.globalAlpha = 1; },
        dung(s, ds) { ds.push({ y: s.y - .6, ve: () => this_(s).vongChu(s, 1) }); },
        sang(s) {
          const { t, x, y } = s; this_(s).vongChu(s, 2);
          if (t < .85) quang(g, x, y - 60, 60 + 50 * t, '#7df0c8', .6 * ti(t, 0, .6)); else if (t < 1.35) { const u = ez3((t - .85) / .28), a = 1 - ti(t, 1.0, .35); elip(x, y, (this_(s).R || 5 * O) * u, 6, '#ffffff', a, 2); elip(x, y, (this_(s).R || 5 * O) * u * .86, 3, '#7df0c8', a * .8, 2); for (let i = 0; i < 3; i++) { const v = (t - .85 - i * .06) / .3; if (v > 0 && v < 1) { g.strokeStyle = i % 2 ? '#7df0c8' : '#ffffff'; g.lineWidth = 4 * (1 - v) + 1; g.globalAlpha = 1 - v; g.beginPath(); g.arc(x + s.c * 14, y - 76, 12 + 90 * ez(v), 0, 7); g.stroke(); } } g.globalAlpha = 1; }
          for (const { d, t0 } of s.khoa) { const u = t - t0; if (u < .5) { const p = ez3(u / .2), k = lan(230, 116, p), a = u < .2 ? p : 1 - ti(u, .3, .2); g.globalAlpha = a; if (u >= .2) { g.fillStyle = '#b8281c'; g.fillRect(tron(d.x - 52), tron(d.y - 112), 104, 104); g.fillStyle = '#e8503a'; g.fillRect(tron(d.x - 52), tron(d.y - 112), 104, 4); g.fillRect(tron(d.x - 52), tron(d.y - 112), 4, 104); } g.drawImage(chuXong('phong', PHONG, u >= .2 ? 1 : 0), tron(d.x - k / 2), tron(d.y - 60 - k / 2 - (1 - p) * 70), tron(k), tron(k)); g.globalAlpha = 1; }
            else if (u < 4.2) { const con = 4.2 - u, Y = d.y - 148, X = d.x - 38, a = kep(con * 4, 0, 1); for (let i = 0; i < 4; i++) { g.globalAlpha = a; g.fillStyle = '#0b1020'; g.fillRect(tron(X + i * 20) - 1, tron(Y) - 1, 18, 18); g.fillStyle = i === 1 ? '#5a2028' : '#33507a'; g.fillRect(tron(X + i * 20), tron(Y), 16, 16); if (i === 1) { tuyen(X + 22, Y + 2, X + 34, Y + 14, 3, 3, '#ff5a4a', a); tuyen(X + 34, Y + 2, X + 22, Y + 14, 3, 3, '#ff5a4a', a); } } chu(String(Math.ceil(con)), d.x + 52, Y - 7, '#ffb0a0', 28, a); } }
          if (t > 1.3 && t < 3) { const { n } = s; for (let i = 0; i < 2; i++) { const q = (t * 1.3 + i * .5) % 1; g.globalAlpha = 1 - q; g.fillStyle = '#bfe6ff'; g.fillRect(tron(n.x + (i ? 18 : -20)), tron(n.y - 100 + q * 22), 3, 5); } g.globalAlpha = 1; }
        },
        den(s) { return [[s.x, s.y - 40, s.t < .85 ? 240 : 420, '#9fffe0', s.t < .85 ? ti(s.t, 0, .5) : kep(1 - (s.t - 1) * 2, 0, 1)]]; } },
    ] },
  };
  // đánh thường ba nhát, nhát cuối đẩy lùi 1 ô. Tầm theo vũ khí trong docs/toc-phai-kieu-tu.md: kiếm vừa, trượng dài và quét quanh người, bút xa mà chậm
  const CAN = [0, 1, 2].map(j => ({ ten: 'Đánh', nhan: 'Đánh', hoi: 0, tay: [.32, .32, .46][j], het: .5, ngam: { h: 'quat', r: 78, nua: 1 }, vao(s) { s.moc(j === 2 ? .16 : .1, () => { const ds = LOC.quat(s, 78, 1); for (const d of ds) { danh(s, d, j === 2 ? 44 : 28, { day: j === 2 ? O : 10, khung: j === 2 ? .06 : .035, rung: j === 2 ? 3 : 1, r: j === 2 ? 48 : 34, cs: MAUDT[s.phai], goc: Math.atan2(zz(d) - s.z, d.x - s.x) }); toe(d.x, zz(d) + 2, 48, 7, ['#ffffff', MAUDT[s.phai][1]], s.a, 1, 380); } for (let i = 0; i < (j === 2 ? 8 : 3); i++) { const a = s.a + rand(-.8, .8); bui(s.x + Math.cos(a) * 70, s.z + Math.sin(a) * 70, a, rand(60, 150), rand(6, 11), .35); } }); },
    buoc(s) { const c = j === 2 ? .16 : .1; s.nv('danh' + (j + 1), s.t < c - .04 ? (j === 2 ? 1 + s.t * 12 : s.t * 20) : 3 + (j === 2) + (s.t - c) * 12); }, sang(s) { const c = j === 2 ? .12 : .06, v = s.t - c; if (v < 0 || v > .24) return; const d1 = ti(v, .05, .18), n = j === 1 ? -1 : 1; liem(s.x, s.y - 44, 82, s.a - 1.25 * n, s.a + 1.15 * n, ti(v, 0, .06), d1 * .85, (j === 2 ? 34 : 20) * (1 - d1 * .7), MAUDT[s.phai], 1 - d1 ** 3); } }));
  // Đòn thường mượt: 30 tới 60 hình mỗi giây, nhát sau nối đúng chỗ nhát trước dừng, vệt chém chạy theo vũ khí. muot() trả về { dai, nhat } của phái đang dùng
  // (nguoi/muot.json, vẽ bằng ma-ve/danh_muot.py); trả về null thì đánh bằng hình cũ.
  const TOI = [1.32, 1.36, 1.6], MAUVET = { 'kiem-tong': ['#1d3f9a', '#5aa0f4', '#b8dcff', '#ffffff'], 'dan-tong': ['#a8261a', '#ff7a22', '#ffd45a', '#fff6cc'], 'nho-mon': ['#0e1228', '#1c3a40', '#4fd6a4', '#e8fff6'] };
  const huongM = s => s.M?.luoi[7] ? window.Nguoi3D.goc(s.a) : Math.abs(s.c) > Math.abs(s.s * K) * .9 ? s.c < 0 ? 'trai' : 'ngang' : s.s > 0 ? 'xuong' : 'len'; // cùng cách chia với huong() ở choi-chieu.js
  const luoiVK = (l, t) => { const i = kep(t * 120, 0, l.length / 4 - 1.001), k = Math.floor(i), u = i - k; return [0, 1, 2, 3].map(q => lan(l[k * 4 + q], l[k * 4 + 4 + q], u)); }; // chỗ nắm tính từ chân, hướng vũ khí
  const hinhLuc = (M, t) => { let i = M.gio.length - 1; while (i > 0 && M.gio[i] > t + .004) i--; return M.dau + i; };
  const nhatM = s => s.M ??= muot?.()?.nhat[s.nhat] || null, dauVK = s => { const [x, y, a, b] = luoiVK(s.M.luoi[huongM(s)], s.t), L = muot().dai; return [s.n.x + x + a * L, s.n.y + y + b * L]; };
  function hinhM(s) { // gọi mỗi khung hình: lúc ra đòn thì theo giờ của đòn, xong thì thu vũ khí về cho tới khi người chơi làm việc khác
    const M = s.M, n = s.n; if (tay === s) { s.nv('muot', hinhLuc(M, s.t)); n.thu = s; return; } if (n.thu !== s) return;
    if (!tay && !n.chay && !n.do && !n.khoa && s.t < M.gio[M.gio.length - 1] + .03) { n.dt = 'muot'; n.i = hinhLuc(M, s.t); } else { n.thu = null; if (!tay && n.dt === 'muot') n.dt = null; }
  }
  const TV = 176, [cVet, qVet] = vai(TV, TV);
  function vetVK(s) { // dải sáng từ chỗ vũ khí vừa đi qua tới vũ khí bây giờ: đuôi mảnh, đầu dày, phía trong rách thành sợi. Vẽ ở nửa cỡ rồi phóng gấp đôi cho ra điểm ảnh
    const { M, t } = s, j = s.nhat, l = M.luoi[huongM(s)], to = s.phai === 'kiem-tong', R0 = muot().dai * TOI[j] * (to ? 1 : .94), mau = MAUVET[s.phai], q = qVet;
    for (const [t0, t1] of M.vet) {
      const dau = Math.min(t, t1), dai = j === 2 ? .13 : .1, duoi = Math.max(t0, t - dai); if (t < t0 || dau - duoi < .004) continue;
      const tan = kep((t - t1) / dai, 0, 1), day = (j === 2 ? 44 : 32) * (to ? 1 : .72) * (1 - tan * .4), n = 40, P = [];
      for (let i = 0; i <= n; i++) { const u = i / n, [x, y, a, b] = luoiVK(l, lan(duoi, dau, u)); P.push([x, y, a, b, day * u ** .8, u]); }
      q.clearRect(0, 0, TV, TV); q.save(); q.translate(TV / 2, TV * .62); q.scale(.5, .5);
      const D = (p, v) => { const r = R0 - p[4] * v; return [p[0] + p[2] * r, p[1] + p[3] * r]; };
      const dai_ = (v0, v1, m, u0 = 0, u1 = 1) => { const S = P.filter(p => p[5] >= u0 && p[5] <= u1); if (S.length < 2) return; q.fillStyle = m; q.beginPath(); S.forEach((p, i) => q[i ? 'lineTo' : 'moveTo'](...D(p, v0))); for (let i = S.length; i--;) q.lineTo(...D(S[i], v1)); q.fill(); };
      dai_(0, 1, mau[0]); dai_(0, .8, mau[1]); dai_(.06, .55, mau[2]); dai_(.1, .34, mau[3]); dai_(.62, .68, mau[3], .45, 1);
      q.globalCompositeOperation = 'destination-out'; for (const [v, w, u1] of [[.92, .1, .8], [.76, .07, .62], [.58, .06, .48], [.44, .05, .34]]) dai_(v - w / 2 - tan * .1, v + w / 2 + tan * .1, '#000', 0, Math.min(1, u1 + tan * .5)); q.globalCompositeOperation = 'source-over'; q.restore();
      cung(cVet, q, TV, TV); g.imageSmoothingEnabled = false; g.globalAlpha = 1 - tan * tan; g.drawImage(cVet, tron(s.n.x / 2) * 2 - TV, tron(s.n.y / 2) * 2 - tron(TV * .62) * 2, TV * 2, TV * 2); g.globalAlpha = 1;
    }
  }
  const quayLung = s => { const h = huongM(s); return h === 'len' || h >= 3 && h <= 5; }, vetSau = (s, ds) => { if (s.M && quayLung(s)) ds.push({ y: s.n.y - .5, ve: () => vetVK(s) }); }, vetTruoc = s => { if (s.M && !quayLung(s)) vetVK(s); }; // quay lưng thì vệt nằm sau người
  const CANM = [0, 1, 2].map(j => ({ ten: 'Đánh', nhan: 'Đánh', hoi: 0, tay: CAN[j].tay, het: CAN[j].tay + .3, ngam: CAN[j].ngam, khungThat: 1, vao(s) {
      s.moc(nhatM(s).cham, () => { s.x = s.n.x; s.z = s.n.y / K; for (const d of LOC.quat(s, 78, 1)) { const a = Math.atan2(zz(d) - s.z, d.x - s.x); danh(s, d, j === 2 ? 44 : 28, { day: j === 2 ? O : 12, khung: j === 2 ? .075 : .04, rung: j === 2 ? 5 : 2, r: j === 2 ? 60 : 38, cs: MAUDT[s.phai], goc: a }); toe(d.x, zz(d) + 2, 48, j === 2 ? 16 : 8, ['#ffffff', '#bfe2ff', '#8fc4fa'], s.a, .8, 520); } });
      s.moc(nhatM(s).cham + .02, () => khiKiem(s, j === 2 ? { u0: 62, dai: 2.2 * O, st: 20, R: 42, lau: .32 } : { u0: 58, dai: 1.4 * O, st: 12, R: 28 })); s.moc(j === 2 ? .2 : .13, () => { const x = s.n.x + s.c * 58, z = s.n.y / K + s.s * 58; if (j === 2) { lac(3); vet({ loai: 'chem', x: s.n.x + s.c * 6, z: s.n.y / K + s.s * 6, r: 74, a0: s.a - .5, a1: s.a + .5, day: 5, mau: '#8fc4fa', doi: 3 }); buiVong(x, z, 10, 12, 90, 210, 8, 14, .45); for (let i = 0; i < 7; i++) da(x, z, s.a + rand(-1.2, 1.2), rand(60, 200), rand(120, 260), rand(2, 4)); } else for (let i = 0; i < 5; i++) bui(s.n.x - s.c * 12, s.n.y / K - s.s * 12, s.a + PI + rand(-.7, .7), rand(60, 150), rand(6, 10), .35); }); },
    buoc(s, dt) { const M = s.M, { n, t } = s, [a, b] = M.moc;
      if (tay === s && t > a && t - dt < b) { const p = q => ez((q - a) / (b - a)), gan = Math.min(...LOC.duong(s, 120, 20).map(d => doc({ ...s, x: n.x, z: n.y / K }, d)[0] - to(d)), 999), l = Math.min(M.tien * (p(t) - p(t - dt)), gan - 46); if (l > 0) di(n, n.x + s.c * l, n.y + s.s * l * K); }
      hinhM(s); },
    dung: vetSau, sang: vetTruoc, den: s => [[s.n.x + s.c * 40, s.n.y - 40 + s.s * 40 * K, 150, '#bfe2ff', .55 * ti(s.t, .06, .05) * ti(-s.t, -.34, .14)]] }));
  const MUCS = ['#0e1228', '#4fd6a4', '#e8fff6'], LUAS = ['#fff6cc', '#ffd45a', '#ff7a22'];
  // đòn bay: rời vũ khí ở giây t0, bay thẳng tới dai, chạm người hoặc vật cản thì tan. o: { t0, v, dai, st, day, lon, khoi, ve(s, x, z, u), theo(s, x, z, dt), tan(s, x, z, d) }
  const bay = o => ({ ten: 'Đánh', nhan: 'Đạn', hoi: 0, tay: o.tay, het: o.t0 + o.dai / o.v + .3, ngam: { h: 'duong', dai: o.dai, rong: 18 },
    vao(s) { s.d = 0; nhatM(s); o.vao?.(s); }, buoc(s, dt) {
      if (s.M) hinhM(s); else s.nv(o.dt, s.t < o.t0 ? s.t / o.t0 * o.cham : o.cham + (s.t - o.t0) * 10); if (s.t < o.t0 || s.xong) return; if (!s.d) { s.d = 46; o.phong?.(s); } else s.d += o.v * dt;
      const [x, z] = s.p = at(s, s.d), d = dich().filter(e => xa(e, x, z) < (o.lon ? 34 : 26)).sort((a, b) => xa(a, x, z) - xa(b, x, z))[0]; o.theo?.(s, x, z, dt);
      if (d) { danh(s, d, o.st, { day: o.day, khung: 0, rung: o.lon ? 3 : 1, r: o.lon ? 52 : 38, cs: MAUDT[s.phai], mau: o.mau }); s.xong = s.t; o.tan(s, x, z, d); } else if (s.d > o.dai || chan(x, z * K)) { s.xong = s.t; o.tan(s, x, z); } },
    dung: vetSau, dat(s) { if (!s.p || s.xong) return; g.globalAlpha = .3; g.fillStyle = '#07050d'; g.beginPath(); g.ellipse(s.p[0], s.p[1] * K, o.lon ? 20 : 14, o.lon ? 7 : 5, 0, 0, 7); g.fill(); g.globalAlpha = 1; },
    sang(s) { vetTruoc(s); if (s.t < o.t0) { const [x, y] = s.M ? dauVK(s) : tayS(s, 52, 50), u = s.t / o.t0; quang(g, x, y, 16 + 14 * u, MAUDT[s.phai][1], .6 * u); } else if (s.p && !s.xong) o.ve(s, s.p[0], s.p[1] * K - 48); },
    den: s => s.p && !s.xong ? [[s.p[0], s.p[1] * K - 30, o.lon ? 150 : 110, MAUDT[s.phai][1], .7]] : [] });
  // Nho môn: vẩy bút, nét mực hình lưỡi liềm bay 6 ô; nhát thứ ba là hai nét chéo
  const muc = (dt, t0, cham, tay, st, lon) => bay({ dt, t0, cham, tay, st, lon, v: 640, dai: 6 * O, day: lon ? O : 8, mau: '#a8ffdc',
    phong(s) { const [x, z] = at(s, 50); for (let i = 0; i < (lon ? 7 : 3); i++) them({ loai: 'muc', x, z, h: rand(36, 60), vx: s.c * rand(40, 200) + rand(-50, 50), vz: s.s * rand(40, 200) + rand(-50, 50), vh: rand(20, 120), g: 620, c: 1 + i % 2, doi: 2, tham: 1 }); },
    theo(s, x, z, dt) { if (Math.random() < dt * (lon ? 40 : 22)) them({ loai: 'muc', x, z, h: rand(34, 58), vx: s.c * 60, vz: s.s * 60, g: 620, c: 1 + (lon ? 1 : 0), doi: 2, tham: 1 }); },
    ve(s, x, y) { const R = lon ? 50 : 38, day = lon ? 20 : 15, L = Math.min(s.d - 40, lon ? 90 : 64), ux = s.c, uy = s.s * K; for (const e of [-1, 0, 1]) { const X = x - s.s * e * R * .55, Y = y + s.c * e * R * .55 * K + (Math.abs(ux) > .5 ? e * 9 : 0); tuyen(X, Y, X - ux * L, Y - uy * L, 4, 0, '#4fd6a4', .55, 3); tuyen(X, Y, X - ux * L * .7, Y - uy * L * .7, 2, 0, '#0e1228', .8, 3); }
      for (const n of lon ? [-1, 1] : [s.nhat % 2 ? -1 : 1]) { const h = lon ? 8 * n : 0; liem(x - ux * R, y - uy * R + h, R, s.a - 1.05 * n, s.a + 1.05 * n, 1, 0, day, MUCS, .97); } quang(g, x, y, lon ? 44 : 30, '#7df0c8', .45); },
    tan(s, x, z, d) { const n = lon ? 16 : 8; for (let i = 0; i < n; i++) them({ loai: 'muc', x, z, h: rand(30, 66), vx: s.c * rand(20, 220) + rand(-90, 90), vz: s.s * rand(20, 220) + rand(-90, 90), vh: rand(20, 200), g: 760, can: .8, c: 1 + i % 3, doi: 2.4, tham: 1 }); if (d) toe(x, z, 48, lon ? 12 : 6, ['#ffffff', '#c8ffe8', '#4fd6a4'], s.a, 1, 420); } });
  // Đan tông: lửa trong hồ lô bắn ra 5,5 ô (Khang chê 3,5 ô hơi gần); nhát thứ ba dộng trượng, có người ở gần thì lửa quét quanh mình 2 ô
  const lua3 = (dt, t0, cham, tay, st, lon) => bay({ dt, t0, cham, tay, st, lon, v: 620, dai: 5.5 * O, day: lon ? O : 10, mau: '#ffb060',
    phong(s) { const [x, z] = at(s, 52); for (let i = 0; i < 5; i++) tia(x, z, 50, s.a + rand(-.7, .7), rand(120, 300), rand(0, 90), LUAS[i % 3], .25, 3); },
    theo(s, x, z, dt) { s.no_ = (s.no_ || 0) + dt * 60; while (s.no_ > 1) { s.no_--; phun(x + rand(-4, 4), z + rand(-4, 4), 48 + rand(-4, 4), s.a, rand(60, 190), rand(10, 50), lon ? rand(8, 12) : rand(5, 9), rand(.16, .28)); } },
    ve(s, x, y) { const r = lon ? 17 : 12; quang(g, x, y, r * 3.4, '#ff7a22', .8); cau(x, y, r, '#ff7a22'); cau(x + s.c * 2, y, r * .7, '#ffd45a'); cau(x + s.c * 4, y, r * .4, '#ffffff'); },
    tan(s, x, z, d) { for (let i = 0; i < (lon ? 12 : 7); i++) phun(x, z, 48, rand(0, 6.28), rand(30, 130), rand(-20, 70), rand(6, lon ? 14 : 10), rand(.2, .36)); if (d) toe(x, z, 48, lon ? 14 : 8, LUAS, s.a, 1.2, 420); khoi(x, z, 54, 60, lon ? 13 : 9, .6); } });
  const dong = (() => { const xaRa = lua3('danh3', .2, 5, .52, 42, 1); return { ...xaRa, het: 1.1,
    vao(s) { s.d = 0; nhatM(s); s.vong = dich().some(d => xa(d, s.x, s.z) < 1.9 * O); if (s.vong) s.moc(.2, () => { lac(4); s.no = .2; vet({ loai: 'chay', x: s.x, z: s.z, r: 58, doi: 3 }); buiVong(s.x, s.z, 30, 16, 150, 250, 8, 14, .45); for (const d of LOC.tron(s.x, s.z, 2 * O)) { const a = Math.atan2(zz(d) - s.z, d.x - s.x); danh(s, d, 42, { day: O, khung: .05, rung: 4, r: 52, cs: MAUDT[s.phai], mau: '#ffb060', goc: a }); toe(d.x, zz(d), 44, 9, LUAS, a, 1, 420); } }); },
    buoc(s, dt) { if (s.vong && s.M) hinhM(s); else if (s.vong) s.nv('danh3', s.t < .2 ? s.t / .2 * 5 : 5 + (s.t - .2) * 9); else xaRa.buoc(s, dt); },
    dat(s) { if (!s.vong) xaRa.dat(s); else if (s.no) vongLua(s.x, s.y, s.t - s.no, 2 * O, 1); },
    sang(s) { if (!s.vong) xaRa.sang(s); else { vetTruoc(s); if (!s.no) return; vongLua(s.x, s.y, s.t - s.no, 2 * O, 2); if (s.t < s.no + .12) quang(g, s.x, s.y - 10, 110, '#ff9a40', 1 - (s.t - s.no) / .12); } },
    den: s => s.vong ? s.no ? [[s.x, s.y - 20, 220, '#ffb060', kep(1 - (s.t - s.no) * 1.6, 0, 1)]] : [] : xaRa.den(s) }; })();
  // Đạo môn: ba nhát ba hành, cầu lửa, mũi băng rồi cầu sét lớn; bay 6 ô
  const HANH = { hoa: ['#ff7a22', '#ffd45a', '#a8261a'], bang: ['#6ac0ff', '#e0f6ff', '#2b6aa8'], loi: ['#8a5cff', '#e8dcff', '#4a2ab0'] };
  const linhDan = (he, dt, t0, cham, tay, st, lon) => { const [m, sangM, dam] = HANH[he]; return bay({ dt, t0, cham, tay, st, lon, v: 620, dai: 6 * O, day: lon ? O : 8, mau: sangM,
    phong(s) { const [x, z] = at(s, 48); for (let i = 0; i < 5; i++) tia(x, z, 50, s.a + rand(-.8, .8), rand(100, 260), rand(0, 80), i % 2 ? m : sangM, .22, 3); },
    theo(s, x, z, dt) { if (Math.random() < dt * 70) tia(x, z, rand(40, 56), s.a + PI + rand(-.4, .4), rand(40, 160), rand(-10, 60), Math.random() < .5 ? m : sangM, .3, lon ? 4 : 3); },
    ve(s, x, y) { const r = lon ? 15 : 10; quang(g, x, y, r * 3.4, m, .8); for (let i = 1; i < 6; i++) cau(x - s.c * i * 9, y - s.s * i * 9 * K, r * (1 - i / 6.5), i < 3 ? m : dam); cau(x, y, r + 2, dam); cau(x, y, r, m); cau(x + s.c * 2, y + s.s * K * 2, r * .6, sangM); if (he === 'loi') for (let i = 0; i < 4; i++) { const a = rand(0, 6.28); tuyen(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a + .5) * r * 2, y + Math.sin(a + .5) * r * 2, 3, 1, sangM, .9); } },
    tan(s, x, z, d) { toe(x, z, 48, lon ? 18 : 9, ['#ffffff', sangM, m], 0, 3.14, lon ? 460 : 320); if (he === 'hoa') for (let i = 0; i < 5; i++) phun(x, z, 48, rand(0, 6.28), rand(30, 110), rand(-10, 60), rand(6, 10), rand(.18, .3)); if (he === 'bang') for (let i = 0; i < 5; i++) da(x, z, rand(0, 6.28), rand(40, 130), rand(60, 180), 2, ['#4a90c8', '#d8f4ff']); if (d && lon) lac(3); } }); };
  const THUONG = { 'kiem-tong': CAN, 'dan-tong': [lua3('danh1', .16, 3, .36, 26), lua3('danh2', .16, 3, .36, 26), dong], 'nho-mon': [muc('danh1', .18, 3, .42, 24), muc('danh2', .18, 3, .42, 24), muc('danh3', .24, 4, .58, 44, 1)], 'dao-mon': ['hoa', 'bang', 'loi'].map((he, i) => linhDan(he, 'danh' + (i + 1), i === 2 ? .24 : .18, i === 2 ? 4 : 3, i === 2 ? .56 : .42, i === 2 ? 44 : 24, i === 2)) };
  const MAUDT = { 'tho-ngan': ['#6a5a48', '#e8dcc0', '#ffffff'], 'dao-mon': ['#2b5489', '#9fd0ff', '#ffffff'], 'kiem-tong': XANH, 'dan-tong': ['#c9381c', '#ffb347', '#fff6cc'], 'nho-mon': ['#0e1228', '#4fd6a4', '#e8fff6'] };
  // ---------------------------------------------------------------- né, phản kích, đỡ
  // Mọi phái không trúng đòn trong 0,15 giây. Đòn chạm đúng lúc đó là né hoàn hảo: 0,5 giây để bấm Đánh ra phản kích riêng của phái.
  const DI_ = [[[.38, .02], [.1, .13]], [[.0, .3], [.48, .28]], [[.25, .1], [.25, 1]], [[.24, .33], [.02, .66]], [[.27, .37], [.47, .56]], [[.72, 0], [.52, .25]], [[.64, .11], [.94, .1], [.78, .34], [.5, .53]], [[.63, .22], [.75, .31]], [[.77, .42], [.54, .7]], [[.7, .54], [1.02, .53], [.85, .8], [.5, 1.02]], [[.67, .66], [.8, .77]]];
  const KHOIDAN = ['#f6ecdc', '#d3c4c8', '#a294ac'], tim = (s, d) => Math.atan2(zz(d) - s.z, d.x - s.x);
  const tiep = (s, dt, t0, dai) => { const p = q => ez((q - s.tu) / t0), l = dai * (s.m0.xaNe || 1) * (p(s.t) - p(s.t - dt)); if (l > 0) di(s.n, s.n.x + s.c * l, s.n.y + s.s * l * K); return l > 0; }; // lướt dai trong t0 giây, tính từ s.tu
  const NE = {
    'kiem-tong': { ten: 'Yến Ảnh Bộ', ta: 'Lướt thẳng 2,5 ô', tay: .38, het: .5, ngam: {}, // không đâm tiếp thì khựng 0,2 giây
      vao(s) { s.tu = 0; s.n.bat = .15; for (let i = 0; i < 7; i++) bui(s.x, s.z, s.a + PI + rand(-.6, .6), rand(120, 260), rand(9, 14), .4); },
      buoc(s, dt) { if (tiep(s, dt, .18, 2.5 * O)) moAnh(s, '#78dcff'); s.nv('ne', s.t < .18 ? 1 + s.t * 10 : 3); },
      sang(s) { const u = s.t / .3; if (u < 1) for (const [v, h] of [[-12, 30], [9, 58], [-4, 82]]) { const x = s.n.x - s.s * v, y = s.n.y + s.c * v * K - h, L = Math.min(110, Math.hypot(s.n.x - s.x, s.n.y / K - s.z)) * (1 - u); tuyen(x, y, x - s.c * L, y - s.s * L * K, 3, 0, '#8fc4fa', .8 * (1 - u), 3); } } },
    'dan-tong': { ten: 'Đan Yên Bộ', ta: 'Lướt 1,8 ô, bỏ lại đám khói làm chậm', tay: .26, het: 1.7, ngam: {},
      vao(s) { s.tu = 0; s.n.bat = .15; s.n.khoi = s; for (let i = 0; i < 16; i++) this_(s).hat(s, rand(40, 150)); },
      hat(s, v) { const a = rand(0, 6.28), q = Math.sqrt(rand(0, 1)) * O * .8; them({ loai: 'bui', x: s.x + Math.cos(a) * q, z: s.z + Math.sin(a) * q, h: rand(2, 34), vx: Math.cos(a) * v * .4, vz: Math.sin(a) * v * .4, vh: rand(4, 26), can: 2, r: rand(12, 20), doi: rand(.5, .8), mau: KHOIDAN }); },
      buoc(s, dt) { if (tiep(s, dt, .18, 1.8 * O)) moAnh(s, '#ffbe6e'); s.nv('ne', s.t < .18 ? 1 + s.t * 10 : 3); if (s.t < 1.5 && !s.no) { s.r_ = (s.r_ || 0) + dt * 42; while (s.r_ > 1) { s.r_--; this_(s).hat(s, 20); } for (const d of LOC.tron(s.x, s.z, O)) d.cham = .15; } },
      dat(s) { const a = s.no ? 0 : ti(s.t, 0, .1) * ti(-s.t, -1.5, .3); if (a > 0) elip(s.x, s.y, O, 2, '#ffd9a0', .7 * a, 0, .6); } },
    'nho-mon': { ten: 'Chữ Di', ta: 'Tan thành mực, hiện ra ở chữ cách 3 ô', tay: .32, het: .7, ngam: {}, // chữ hiện trước 0,1 giây nên người khác biết điểm đến
      vao(s) { const m = { x: s.x, y: s.y }; const q = 3 * O * (s.m0.xaNe || 1); di(m, s.x + s.c * q, s.y + s.s * q * K); s.dx = m.x; s.dz = m.y / K; s.moc(.1, () => { s.n.bat = .15; s.n.an = true; this_(s).toe(s.x, s.z); }); s.moc(.2, () => { s.n.x = s.dx; s.n.y = s.dz * K; s.n.an = false; this_(s).toe(s.dx, s.dz); }); },
      toe(x, z) { for (let i = 0; i < 22; i++) { const a = rand(0, 6.28), v = rand(30, 190); them({ loai: 'muc', x: x + rand(-12, 12), z: z + rand(-6, 6), h: rand(8, 96), vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: rand(-10, 150), g: 640, can: 1, c: 1 + i % 4, doi: 2, tham: 1 }); } for (let i = 0; i < 6; i++) bui(x, z, rand(0, 6.28), rand(40, 110), rand(9, 14), .4, MUC); },
      buoc(s) { if (s.t < .1) s.nv('phep', 2 + s.t * 20, '#7df0c8'); else s.nv('danh1', s.t < .2 ? 0 : 3 + (s.t - .2) * 12); },
      dat(s) { const a = ti(s.t, 0, .05) * ti(-s.t, -.7, .35), x = s.dx, y = s.dz * K; g.globalAlpha = .8 * a; g.fillStyle = '#0e1a2a'; g.beginPath(); g.ellipse(x, y, 40, 40 * K, 0, 0, 7); g.fill(); elip(x, y, 40, 2, NGOC, a); g.globalAlpha = a; g.drawImage(chuXong('di', DI_, 2), tron(x - 42), tron(y - 21), 84, 42); g.globalAlpha = 1; },
      den: s => [[s.dx, s.dz * K, 130, '#7df0c8', ti(-s.t, -.6, .4) * .8]] },
  };
  // Đạo môn: hoá tia sét lướt xuyên người, né hoàn hảo thì gọi sét giáng xuống kẻ đánh
  const LOIM = [['#5a2fd0', 9, .5], ['#b48cff', 5, .9], ['#ffffff', 2, 1]], zic = (x0, y0, x1, y1, n, l) => Array.from({ length: n + 1 }, (_, i) => { const q = i && i < n ? rand(-l, l) : 0, u = i / n; return [lan(x0, x1, u) + q, lan(y0, y1, u) + q * .5]; }), veZic = (d, a, f = 1) => { for (const [m, w, o] of LOIM) for (let i = 1; i < d.length; i++) tuyen(...d[i - 1], ...d[i], w * f, w * f, m, o * a); };
  NE['dao-mon'] = { ten: 'Lôi Quang Thiểm', ta: 'Hoá tia sét lướt 3 ô, xuyên qua người', tay: .28, het: .6, ngam: {},
    vao(s) { s.tu = 0; s.n.bat = .15; s.n.an = true; s.moc(.15, () => { s.n.an = false; toe(s.n.x, s.n.y / K, 40, 14, ['#ffffff', '#d8c4ff', '#8a5cff'], 0, 3.14, 380); }); toe(s.x, s.z, 40, 10, ['#ffffff', '#d8c4ff', '#8a5cff'], 0, 3.14, 300); },
    buoc(s, dt) { tiep(s, dt, .15, 3 * O); s.nv('ne', s.t < .15 ? 2 : 3); if (s.t < .2) s.zic = zic(s.x, s.y - 44, s.n.x, s.n.y - 44, 7, 12); },
    dat(s) { elip(s.x, s.y, 18 + 40 * ez(s.t / .5), 3, '#b48cff', kep(1 - s.t / .5, 0, 1), 0, .6); },
    sang(s) { if (s.zic) veZic(s.zic, kep(1 - (s.t - .1) / .35, 0, 1)); if (s.n.an) quang(g, s.n.x, s.n.y - 44, 46, '#d8c4ff', 1); }, den: s => [[s.n.x, s.n.y - 40, 170, '#b48cff', kep(1 - s.t * 1.8, 0, 1)]] };
  const DAMNHE = { ten: 'Đâm lướt', tay: .3, het: .4, ngam: {}, vao(s) { s.tu = 0; s.moc(.07, () => { for (const d of LOC.duong(s, 1.8 * O, 22)) { danh(s, d, 22, { day: 12, khung: .03, rung: 1, r: 36 }); toe(d.x, zz(d) + 2, 46, 8, XANH, s.a, .6, 520); } }); }, // Kiếm tông bấm Đánh lúc đang lướt
    buoc(s, dt) { tiep(s, dt, .1, .7 * O); s.nv('dam', s.t < .04 ? 1 : 3 + (s.t - .04) * 8); }, sang(s) { const u = s.t / .22; if (u < 1) { const [x, y] = tayS(s, 60, 46); for (const [m, w] of [['#2b4fa8', 9], ['#8fc4fa', 5], ['#ffffff', 2]]) tuyen(x + s.c * 46, y + s.s * 46 * K, x - s.c * 60, y - s.s * 60 * K, w * (1 - u) * .4, w * (1 - u), m, .95, 2); } } };
  // Phản kích đau bằng nhát đánh thường cuối chuỗi
  const PHAN = {
    'kiem-tong': { ten: 'Phản kích', tay: .46, het: .7, ngam: {}, // lướt xuyên người, chém một nhát, đứng sau lưng
      vao(s) { const d = s.ke; s.tu = .06; s.dai = d ? xa(d, s.x, s.z) + 1.4 * O : 2.5 * O; s.n.bat = .22; s.moc(.13, () => { const ds = d ? [d] : LOC.duong(s, s.dai, 26); for (const e of ds) { danh(s, e, 44, { day: 14, khung: .08, rung: 5, r: 74 }); toe(e.x, zz(e) + 2, 48, 20, ['#ffffff', '#bfe2ff', '#8fc4fa'], s.a, .5, 760); } if (ds.length) s.n.tang = Math.min(3, (s.n.tang || 0) + 1); }); },
      buoc(s, dt) { if (s.t > s.tu && tiep(s, dt, .12, s.dai)) moAnh(s, '#78dcff'); s.nv('dam', s.t < .06 ? 1 : 3 + (s.t - .06) * 6); },
      sang(s) { const u = ti(s.t, .16, .34); if (s.t < .08 || u >= 1) return; const x1 = s.n.x + s.c * 20, y1 = s.n.y - 48, x0 = s.x - s.c * 10, y0 = s.y - 48, mx = (x0 + x1) / 2, my = (y0 + y1) / 2; for (const [m, w] of [['#2b4fa8', 17], ['#8fc4fa', 10], ['#ffffff', 4]]) for (const [x, y] of [[x0, y0], [x1, y1]]) tuyen(mx, my, x, y, w * (1 - u), 0, m, .95, 3); },
      den: s => [[s.n.x, s.n.y - 40, 200, '#bfe2ff', kep(1 - s.t * 1.6, 0, 1)]] },
    'dan-tong': { ten: 'Phản kích', tay: .5, het: 1.3, ngam: {}, // búng lửa vào khói, khói nổ 1,5 ô
      vao(s) { const k = s.n.khoi; s.kx = k ? k.x : s.x; s.kz = k ? k.z : s.z; s.moc(.2, () => { const { kx: x, kz: z } = s; s.no = .2; if (k) k.no = 1; lac(6); vet({ loai: 'chay', x, z, r: 66, doi: 4 }); buiVong(x, z, 30, 18, 170, 300, 9, 16, .5); for (let i = 0; i < 7; i++) khoi(x + rand(-40, 40), z + rand(-40, 40), 30, rand(50, 110), rand(13, 20), rand(.7, 1.1)); for (const d of LOC.tron(x, z, 1.5 * O)) { const a = Math.atan2(zz(d) - z, d.x - x); danh(s, d, 44, { day: 1.5 * O, khung: .07, rung: 6, r: 66, cs: MAUDT[s.phai], mau: '#ffb060', goc: a }); toe(d.x, zz(d), 44, 12, LUAS, a, 1, 460); d.trung?.({ chay: 2 }); } }); },
      buoc(s) { s.nv('phep', s.t < .1 ? 2 + s.t * 20 : 4 + (s.t - .1) * 9); if (s.t > .06 && s.t < .2) { const u = ti(s.t, .06, .14), [hx, hy] = tayS(s, 30, 50); phun(lan(hx, s.kx, u), lan((hy + 50) / K, s.kz, u), 50 - 30 * u, 0, 0, 10, rand(6, 9), .16); } },
      dat(s) { if (s.no) vongLua(s.kx, s.kz * K, s.t - s.no, 1.5 * O, 1); },
      sang(s) { if (!s.no) return; const v = s.t - s.no, x = s.kx, y = s.kz * K; vongLua(x, y, v, 1.5 * O, 2); if (v < .15) { noCau(x, y - 26, 66, v / .15, LUA3); quang(g, x, y - 26, 140, '#ff9a40', 1 - v / .15); } },
      den: s => s.no ? [[s.kx, s.kz * K - 10, 320, '#ffb060', kep(1 - (s.t - s.no - .2) * 1.4, 0, 1)]] : [] },
    'nho-mon': { ten: 'Phản kích', tay: .48, het: .7, ngam: {}, // nét mực quạt 120°, xa 2,5 ô
      vao(s) { s.tu = 0; s.dai = s.ke ? Math.max(0, xa(s.ke, s.x, s.z) - 1.6 * O) : 0; s.moc(.12, () => { s.x = s.n.x; s.y = s.n.y; s.z = s.y / K; lac(4); for (const d of LOC.quat(s, 2.5 * O, PI / 3)) { const a = tim(s, d); danh(s, d, 44, { day: O, khung: .07, rung: 5, r: 62, cs: NGOCS, mau: '#a8ffdc', goc: a }); toe(d.x, zz(d), 50, 12, ['#ffffff', '#c8ffe8', '#4fd6a4'], a, 1, 480); } for (let i = 0; i < 20; i++) { const a = s.a + rand(-1.05, 1.05), q = rand(60, 125); them({ loai: 'muc', x: s.x + Math.cos(a) * q, z: s.z + Math.sin(a) * q, h: rand(30, 60), vx: Math.cos(a) * rand(60, 220), vz: Math.sin(a) * rand(60, 220), vh: rand(20, 160), g: 720, can: 1, c: 1 + i % 4, doi: 2.4, tham: 1 }); } }); },
      buoc(s, dt) { if (s.dai && tiep(s, dt, .1, s.dai)) moAnh(s, '#1c2340'); s.nv('danh3', s.t < .1 ? 1 + s.t * 20 : 4 + (s.t - .1) * 9); }, // hiện ra ở xa thì áp lại vừa tầm bút
      dat(s) { if (s.t > .1 && s.t < .3) vung(D.quat(s.x, s.y, 2.5 * O, s.a, PI / 3), 1, .7 * ti(-s.t, -.3, .15)); },
      sang(s) { const v = s.t - .08; if (v > 0 && v < .34) { const q = ti(v, .08, .26); liem(s.x, s.y - 46, 104, s.a - 1.05, s.a + 1.05, ti(v, 0, .08), q * .9, 44 * (1 - q * .7), MUCS, 1 - q ** 3); liem(s.x, s.y - 46, 62, s.a - .9, s.a + .9, ti(v, .02, .08), q, 18 * (1 - q), MUCS, 1 - q); } },
      den: s => [[s.x + s.c * 60, s.y - 30, 200, '#9fffe0', kep(1 - s.t * 2, 0, 1)]] },
  };
  PHAN['dao-mon'] = { ten: 'Phản kích', tay: .46, het: .8, ngam: {},
    vao(s) { const d = s.ke || LOC.duong(s, 6 * O, 40)[0]; s.x1 = d ? d.x : s.x + s.c * 90; s.y1 = d ? d.y : s.y + s.s * 90 * K; s.moc(.16, () => { s.no = s.t; s.zic = zic(s.x1 + 30, s.y1 - 360, s.x1, s.y1, 11, 18); lac(6); nut(s.x1, s.y1 / K, 44, '#b48cff'); if (d) { danh(s, d, 44, { day: 20, khung: .07, rung: 5, r: 72, cs: ['#5a2fd0', '#d8c4ff'], mau: '#e8dcff' }); toe(d.x, zz(d), 46, 16, ['#ffffff', '#d8c4ff', '#8a5cff'], 0, 3.14, 520); s.n.tang = Math.min(PHAI['dao-mon'].tang?.max || 5, (s.n.tang || 0) + 1); } }); },
    buoc(s) { s.nv('danh2', s.t < .16 ? 2 + s.t * 12 : 4 + (s.t - .16) * 8, '#d8c4ff'); }, sang(s) { if (s.no) veZic(s.zic, kep(1 - (s.t - s.no) / .3, 0, 1), 1.3); }, den: s => s.no ? [[s.x1, s.y1 - 40, 240, '#b48cff', kep(1 - (s.t - s.no) * 2, 0, 1)]] : [] };
  const DAU = { ten: 'Trúng đòn', tay: .3, het: .32, ngam: { h: 'than' }, vao(s) { s.tu = 0; }, buoc(s, dt) { tiep(s, dt, .18, s.day); s.nv('trung', s.t * 13, s.t < .08 ? '#ffffff' : s.t < .16 ? '#ff6a5a' : 0); } };
  const bao = (n, s, mau, co = 34) => so.push({ d: n, s, x: n.x, y: n.y - 150, mau, co, lon: 1, t: 0 });
  function ngat() { if (tay) { const i = CH.indexOf(tay); if (i >= 0) CH.splice(i, 1); tay.n.khoa = false; tay.n.dt = tay.n.vien = null; tay = null; } } // bỏ dở đòn đang ra
  function ne(phai, n, goc) { // cắt được đánh thường, không cắt được chiêu
    if (n.suc < 1 || dang() && tay.so !== 4) return false; ngat(); thaDo(n); n.suc--; n.phan = 0; n.neTu = { x: n.x, y: n.y }; n.daHoan = false; return ra(thanPhap(phai, n), phai, 5, n, goc);
  }
  // cảnh giới (n.canh) mở dần thân pháp và khiên linh lực. pham: bước tránh ngắn, chưa có khiên; luyen (Luyện Khí tầng 4, đã vào phái): thân pháp của phái, Linh Khí Tráo giảm 30% tốn linh lực; truc (Trúc Cơ): độn thuật xa hơn, Hộ Thể Linh Quang giảm 55%, đúng nhịp thì phản đòn
  const CANH = { pham: { ten: 'Phàm nhân' }, khoi: { ten: 'Luyện Khí tầng 1' }, /* mới vào phái: có thân pháp, chưa có khiên */ luyen: { ten: 'Luyện Khí tầng 4', khien: 'Linh Khí Tráo', giam: .3, ton: 9, tonDon: 6 }, truc: { ten: 'Trúc Cơ', khien: 'Hộ Thể Linh Quang', giam: .55, phan: true } }, canhCua = n => CANH[n.canh] || CANH.luyen;
  const BUOC = { ten: 'Bước tránh', ta: 'Bước nhanh 1 ô để ra khỏi vùng đòn. Vào phái học sách thân pháp rồi mới né xa và phản kích được', tay: .26, het: .3, ngam: {}, vao(s) { s.tu = 0; s.n.bat = .1; for (let i = 0; i < 4; i++) bui(s.x, s.z, s.a + PI + rand(-.5, .5), rand(60, 130), rand(7, 10), .35); }, buoc(s, dt) { tiep(s, dt, .16, O); s.nv('ne', s.t < .16 ? 1 + s.t * 10 : 3); } };
  const DON = {}, TENDON = { 'kiem-tong': ['Kim Độn', ['#ffffff', '#bfe2ff', '#8fc4fa']], 'dan-tong': ['Hỏa Độn', ['#fff6cc', '#ffd45a', '#ff7a22']], 'dao-mon': ['Lôi Độn', ['#ffffff', '#d8c4ff', '#8a5cff']], 'nho-mon': ['Thủy Mặc Độn', ['#e8fff6', '#7df0c8', '#1c2340']] };
  const thanPhap = (phai, n) => { if (n.canh === 'pham' || !NE[phai]) return BUOC; const m = NE[phai]; if (n.canh !== 'truc') return m; const [ten, ms] = TENDON[phai];
    return DON[phai] ||= { ...m, ten, xaNe: 1.4, ta: `${m.ten} luyện thành độn thuật, đi xa hơn gần một nửa`, vao(s) { m.vao.call(this, s); toe(s.x, s.z, 40, 14, ms, s.a + PI, 1, 420); s.moc(Math.min(.2, m.tay - .04), () => toe(s.n.x, s.n.y / K, 40, 14, ms, 0, PI, 380)); }, dat(s) { m.dat?.call(this, s); const u = s.t / .4; if (u < 1) elip(s.x, s.y, 12 + 40 * ez(u), 3, ms[1], 1 - u); } }; };
  const phan = (phai, n) => { if (tay && tay.so === 5 && tay.t < .2) { n.choPhan = phai; return true; } const d = n.ke; n.choPhan = null; ngat(); // đang lướt dở thì lướt xong mới phản kích
    n.phan = 0; return ra(PHAN[phai], phai, 6, n, d ? Math.atan2((d.y - n.y) / K, d.x - n.x) : n.goc, null, { ke: d }); };
  const NHIP = .2; // bấm Đỡ trước lúc đòn chạm không quá chừng này giây thì là phản đòn
  function doDon(n, giu, tiepTuc) { // tiepTuc: vẫn giữ nút từ trước (vừa ra chiêu xong), không tính là bấm mới
    if (!giu) return thaDo(n); const c = canhCua(n); if (n.do || dang() || !c.khien || c.ton && n.linh < (tiepTuc ? 20 : c.ton)) return false; n.do = true; n.doT = gio; n.nhip = !!c.phan && !tiepTuc && gio - (n.bamDo ?? -9) > .45; if (!tiepTuc) n.bamDo = gio; return true; // bấm liên tục thì không được phản đòn
  }
  function thaDo(n) { if (n.do) { n.do = false; if (!tay) n.dt = n.vien = null; } return true; }
  // Đòn của mục tiêu đánh vào người. don: { tu: mục tiêu, st, pha: đòn đỏ không đỡ được, day, trung: (x, y) => có nằm trong vùng đòn không }
  function mat(n, st) { // trừ máu người: khiên đỡ trước, đang giữ mạng thì không cạn; trả về số máu mất thật
    if (n.khien?.het > gio) { const d = Math.min(n.khien.con, st); n.khien.con -= d; st -= d; if (d) bao(n, `Khiên -${tron(d)}`, '#ffe9a0', 26); if (n.khien.con <= 0) { n.khien = null; toe(n.x, n.y / K, 50, 16, ['#ffffff', '#ffe9a0', '#ffd45a'], 0, PI, 420); } }
    n.mau = Math.min(n.mau, Math.max(n.batTu > gio ? 2 : 1, n.mau - st)); return tron(st);
  }
  function danhNguoi(n, { tu, st, pha, day = 20, trung }) {
    if (n.bay) return ''; // đang cưỡi pháp khí trên cao, đòn dưới đất không tới
    const a = Math.atan2((n.y - tu.y) / K, n.x - tu.x), z = n.y / K; if (tu.yeu > gio) st = tron(st * .7); // dính Đoạn Tràng Tán thì đánh yếu đi
    if (n.botDon) st = tron(st * (1 - n.botDon)); if (n.guong?.het > gio && !(n.bat > 0) && trung(n.x, n.y)) { const v = n.guong; n.guong = null; v.no(tu); window.Am?.phat('phan-don'); return 'phan'; } // Không Thành Kế
    if (n.bat > 0 && !n.daHoan && n.neTu && trung(n.neTu.x, n.neTu.y)) { if (n.canh === 'pham') return ''; n.daHoan = true; n.phan = .5; n.ke = tu; bao(n, 'Né hoàn hảo!', '#96e8ff'); return 'hoan'; }
    if (n.bat > 0 || n.an || !trung(n.x, n.y)) return '';
    if (n.do && !pha && Math.cos(a - n.goc) < .05) { const hx = n.x - Math.cos(a) * 26, hz = z - Math.sin(a) * 26;
      if (n.nhip && gio - n.doT <= NHIP) { bao(n, 'Phản đòn!', '#ffd45a'); window.Am?.phat('phan-don'); lac(5); CH.push({ phu: 1, t: 0, x: hx, y: hz * K - 50, r: 70, cs: ['#c98a1c', '#ffe9a0'] }); toe(hx, hz, 50, 18, ['#ffffff', '#ffe9a0', '#ffd45a'], a + PI, 1, 620); return 'phan'; }
      const c = canhCua(n); if (c.ton) n.linh = Math.max(0, n.linh - c.ton); st = mat(n, tron(st * (1 - Math.min(.8, c.giam + (n.themThu || 0))))); n.yen = 0; lac(2); bao(n, `Khiên đỡ, -${st}`, '#bfd4ff', 26); window.Am?.phat('trung-nhe', { cao: 1.25, to: .8 }); CH.push({ phu: 1, t: 0, x: hx, y: hz * K - 48, r: 40, cs: ['#4a6ab8', '#cfe0ff'] }); toe(hx, hz, 48, 8, ['#ffffff', '#cfe0ff'], a + PI, 1, 380); for (let i = 0; i < 5; i++) bui(n.x, z, a + rand(-.7, .7), rand(60, 140), rand(6, 10), .35); di(n, n.x + Math.cos(a) * 8, n.y + Math.sin(a) * 8 * K); return 'do'; }
    st = mat(n, st); n.yen = 0; lac(5); if (st) bao(n, `-${st}`, '#ff8a7a', 32); /* khiên đỡ trọn thì chỉ hiện chữ Khiên */ window.Am?.phat('trung-manh', { cao: .85, to: .6 }); CH.push({ phu: 1, t: 0, x: n.x, y: n.y - 50, r: 50, cs: ['#a8261a', '#ffb0a0'] });
    if (!(dang() && tay.so < 4) && !(n.vung > gio)) { ngat(); thaDo(n); ra(DAU, '', 8, n, a, null, { day }); } return 'trung'; // đang ra chiêu thì mất máu nhưng không bị ngắt
  }
  function veDo(n, truoc) { // khiên mỏng che nửa vòng phía trước người
    const u = ez((gio - n.doT) * 9), sangLen = n.nhip && gio - n.doT <= NHIP, x = n.x, y = n.y, R = 38; if ((Math.sin(n.goc) >= 0) !== truoc && Math.abs(Math.sin(n.goc)) > .3) return;
    for (let i = 0; i <= 30; i++) { const q = i / 30, b = n.goc - PI / 2 * u + PI * u * q, mong = canhCua(n).phan ? 1 : .6, X = x + Math.cos(b) * R, Y = y + Math.sin(b) * R * K, h = 74 * Math.sin(PI * (.18 + .64 * q)) * u, c = Math.abs(q - .5) < .02 || i % 6 === 0; g.globalAlpha = (sangLen ? .5 : .24) * mong; g.fillStyle = sangLen ? '#ffe9a0' : '#8fb8ff'; g.fillRect(tron(X) - 2, tron(Y - h), 5, tron(h)); g.globalAlpha = sangLen ? 1 : .8 * mong; g.fillStyle = sangLen ? '#ffffff' : '#dbe8ff'; g.fillRect(tron(X) - 2, tron(Y - h), 5, 2); g.fillRect(tron(X) - 2, tron(Y) - 1, 5, 2); if (c) { g.globalAlpha *= .5; g.fillRect(tron(X), tron(Y - h), 1, tron(h)); } } g.globalAlpha = 1;
  }

  const this_ = s => s.m0;                         // bản mô tả chiêu của lượt tung s

  let dangDo = null;                              // người đang giơ khiên, để vẽ
  function vongLua(x, y, v, R0, nua) {             // vòng lửa dẹt lan ra; nửa sau tối hơn, nửa trước sáng hơn
    if (v < .02) return; const R = R0 * ez3(v / .24), tan = ti(v, .35, .7); if (tan >= 1) return; const n = Math.max(18, tron(R0 / 4.4));
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + .1; if ((Math.sin(a) < 0) !== (nua === 1)) continue; lua(x + Math.cos(a) * R, y + Math.sin(a) * R * K + 3, (1.05 + .3 * Math.sin(i * 2.7)) * (1 - tan) * kep(v / .06, .3, 1) * (nua === 1 ? .85 : 1), i); }
    if (v < .3) { elip(x, y, R * 1.06, 3, '#fff0b0', 1 - v / .3, nua); elip(x, y, R * .8, 2, '#ff9a40', .7 * (1 - v / .3), nua); }
  }
  function moAnh(s, mau) { const n = s.n; if (gio - (n.moT || 0) < .018) return; n.moT = gio; anhMo.push({ x: n.x, y: n.y, n: { dt: n.dt, i: n.i, goc: n.goc }, mau, t: 0, doi: .26 }); }

  PHAI['tho-ngan'] = { ten: 'Phàm nhân', mau: '#e8dcc0', chieu: [...PHAI['kiem-tong'].chieu], chiMoi: true, pham: true }; THUONG['tho-ngan'] = CAN; // chưa nhập môn: chỉ có đánh thường và bước tránh, bốn ô chiêu để trống (choi-chieu.js ẩn)
  PHAI['dao-mon'] = { ten: 'Đạo môn', mau: '#8fb8ff', chieu: [], chiMoi: true }; // chỉ có bộ lấy từ gói kỹ năng, xem ky-nang.js
  // ---------------------------------------------------------------- vòng đời một lượt tung
  let loiThieu = ''; const GOC = Object.fromEntries(Object.entries(PHAI).map(([p, v]) => [p, v.chieu]));
  function datBo(phai, bo) { if (!bo && PHAI[phai].chiMoi) return; PHAI[phai].chieu = [0, 1, 2, 3].map(k => bo?.[k] || GOC[phai][k]).filter(Boolean); PHAI[phai].tang = bo?.tang; for (let k = 0; k < 4; k++) hoi.delete(phai + k); } // thay ô chiêu; không đưa bo thì về bộ cũ
  const cong = { get g() { return g; }, anhKiem: kiem, O, get K() { return K; }, rand, ez, zz, xa, doc, LOC, dich: () => dich(), danh, at, elip, vung, D, bui, buiVong, da, tia, toe, nut, hut, lac, tuyen: (x0, y0, x1, y1, w, mau, a, buoc) => tuyen(x0, y0, x1, y1, w, w, mau, a, buoc), get gio() { return gio; }, quang: (...a) => quang(g, ...a), cau, them, khoi, lua, cuon, lo, sen: u => sen(u), chan: (x, y) => chan(x, y), bao: (...a) => bao(...a), liem, viet: (ten, p, kieu = 0) => vietNet(NETCHU[ten], p * NETCHU[ten].length, kieu), chu: (ten, kieu = 0) => chuXong(ten, NETCHU[ten], kieu), goc: (phai, o) => GOC[phai][o] }; // đồ nghề cho ky-nang.js
  function tung(phai, k, n, goc, diem) {
    let m0 = k < 4 ? PHAI[phai].chieu[k] : null;
    if (k < 4) for (const s of CH) if (s.m0 === m0 && m0.lai && !(m0.laiTay && dang() && tay !== s && tay.so !== 4) && m0.lai(s, goc)) { // bấm lần hai; laiTay: phải dùng tay, cắt được đánh thường, không cắt chiêu khác
      if (m0.laiTay) { if (tay && tay !== s) ngat(); thaDo(n); tay = s; s.tayT = s.dt; s.het = s.dt + .05; n.khoa = true; n.goc = s.a; } return true; }
    if (k < 4 && conHoi(phai, k) > 0) return false; if (k === 4 && n.phan > 0) return phan(phai, n); if (k === 4 && dang() && tay.so === 5 && phai === 'kiem-tong' && n.canh !== 'pham' && tay.t > .04) { ngat(); return ra(DAMNHE, phai, 7, n, goc); }
    if (dang()) return false; if (k < 4 && (loiThieu = m0.thieu?.(n) || '')) return false; if (k === 4) { m0 = THUONG[phai][n.nhat = gio - (n.nhatT ?? -9) < .75 ? ((n.nhat ?? -1) + 1) % 3 : 0]; if (phai === 'kiem-tong' && muot?.()) m0 = CANM[n.nhat]; } thaDo(n); if (k < 4) n.linh = Math.max(10, n.linh - (m0.linh ?? 12)); return ra(m0, phai, k, n, goc, diem);
  }
  const dang = () => tay && tay.t < tay.tayT;     // đang ra đòn, chưa bấm đòn khác được
  const LUA = new Set(['Đan Hỏa', 'Trấn Lô', 'Liên Hỏa', 'Phản kích', 'Hỏa Đan Chỉ', 'Xích Luyện Hỏa Xà', 'Phi Lô', 'Địa Hỏa Liên', 'Hỏa Hoàn', 'Đan Kiếp Thiên Hỏa']); // chiêu Đan tông có tiếng lửa
  function ra(m0, phai, k, n, goc, diem, them_) {
    const y = n.y, s = { ...them_, m0, phai, so: k, n, a: goc, c: Math.cos(goc), s: Math.sin(goc), x: n.x, y, z: y / K, t: 0, nhat: n.nhat, het: m0.het, tayT: m0.tay, ds: [], moc(t, f) { this.ds.push([t, f]); this.ds.sort((a, b) => a[0] - b[0]); }, nv(dt, i, vien) { if (tay !== this || this.t > this.tayT) return; n.dt = dt; if (!(this.dung > 0)) n.i = i; n.vien = vien || null; } };
    if (m0.ngam.xa) { let dx = (diem?.x ?? n.x + s.c * m0.ngam.xa * .7) - n.x, dz = ((diem?.y ?? n.y + s.s * m0.ngam.xa * .7 * K) - n.y) / K; const L = Math.hypot(dx, dz), f = L > m0.ngam.xa ? m0.ngam.xa / L : 1; s.dx = n.x + dx * f; s.dz = s.z + dz * f; if (L > 4) { s.a = goc = Math.atan2(dz, dx); s.c = Math.cos(goc); s.s = Math.sin(goc); } }
    if (m0.ngam.h !== 'than') n.goc = goc; n.khoa = true; tay = s; if (k === 4) n.nhatT = gio + m0.tay; else if (k < 4) hoi.set(phai + k, [m0.hoi, m0.hoi]); const cuRa = dangRa; dangRa = s; m0.vao?.(s); dangRa = cuRa; if (phai === 'dan-tong' && (k === 4 || LUA.has(m0.ten))) s.moc(Math.min(.35, m0.tay * .45), () => window.Am?.phat('lua-phut', { to: k === 4 ? .45 : .9, cao: k === 4 ? 1.15 : 1 })); CH.push(s); return true;
  }
  function tha(m0, phai, n, goc, them_) { // phù, pháp bảo: ra tức thì, không khoá tay, không tính vào ô chiêu
    const s = { ...them_, m0, phai, so: 9, n, a: goc, c: Math.cos(goc), s: Math.sin(goc), x: n.x, y: n.y, z: n.y / K, t: 0, het: m0.het, tayT: 0, ds: [], tich: 1, suc: m0.suc, moc(t, f) { this.ds.push([t, f]); this.ds.sort((a, b) => a[0] - b[0]); }, nv() {} }; m0.vao?.(s); CH.push(s);
  }
  const conHoi = (phai, k) => hoi.get(phai + k)?.[0] || 0;
  const lai = (phai, k) => Math.max(0, ...CH.map(s => s.m0 === PHAI[phai].chieu[k] && s.m0.laiCon?.(s) || 0)); // còn bấm lần hai được không: 1 là vừa mở, 0 là hết
  function buoc(dt) {
    gio += dt; rung = Math.max(0, rung - dt * 22); for (const h of hoi.values()) h[0] = Math.max(0, h[0] - dt);
    for (const s of [...CH]) { if (s.phu) { s.t += dt; continue; } if (s.dung > 0) { s.dung -= dt; if (s.m0.khungThat && tay === s) continue; } dangRa = s; const t1 = s.t + dt; while (s.ds.length && s.ds[0][0] <= t1) { s.t = Math.max(s.t, s.ds[0][0]); s.ds.shift()[1](); } s.t = t1; s.m0.buoc?.(s, dt); quetNgam(s); dangRa = null; if (tay === s && s.t >= s.tayT) { tay = null; s.n.khoa = false; if (s.n.thu !== s || s.n.chay) s.n.dt = null; s.n.vien = null; } }
    for (let i = CH.length; i--;) if (CH[i].phu ? CH[i].t > .13 : CH[i].t > CH[i].het) CH.splice(i, 1);
    if (tay && !CH.includes(tay)) ngat(); // chốt an toàn: chiêu đã hết mà tay chưa thả thì thả, không bao giờ kẹt
    buocHat(dt);
  }
  function buocNguoi(n, dt) {
    for (const k of ['bat', 'phan']) n[k] = Math.max(0, (n[k] || 0) - dt); n.yen = (n.yen ?? 9) + dt; n.suc = Math.min(3, (n.suc ?? 3) + dt * .45); n.linh = Math.min(n.linhMax || 100, (n.linh ?? 100) + dt * 3 * (n.hoiLinh ?? 1)); n.mau = Math.min(n.mauMax || 100, (n.mau ?? 100) + (n.yen > 5 && !n.doc ? dt * 6 : 0)); // 5 giây không trúng đòn thì hồi máu dần
    if (n.choPhan) phan(n.choPhan, n); if (n.do && canhCua(n).tonDon && (n.linh -= dt * (canhCua(n).tonDon + 3)) <= 0) { n.linh = 0; thaDo(n); bao(n, 'Hết linh lực', '#bfd4ff', 26); } if (n.do) { n.dt = 'do'; n.i = Math.min(2, (gio - n.doT) * 24); n.vien = n.nhip && gio - n.doT <= NHIP ? '#ffe9a0' : null; dangDo = n; } else if (dangDo === n) dangDo = null;
    if (n.nhanhT > 0 && (n.nhanhT -= dt) <= 0) n.nhanh = 1; if (n.nhanhT > 0 && n.chay) { moAnh({ n }, '#ffd45a'); if (Math.random() < dt * 20) bui(n.x, n.y / K, rand(0, 6.28), rand(20, 60), rand(6, 9), .4); } }

  return {
    PHAI, THUONG, NE, CANH, LINH_CAN, canhCua, thanPhap, get K() { return K; }, O, cong, datBo, thieu: () => { const v = loiThieu; loiThieu = ''; return v; }, tung, tha, ne, do: doDon, danhNguoi, NHIP, bao, lac, vaCham, bui: (x, y, a, v) => bui(x, y / K, a, v, rand(8, 14), .45), conHoi, lai, buoc, buocNguoi, quang, anhMo, MAUDT,
    veDat(q) { g = q; for (const v of dau) veDau(v); for (const s of CH) s.m0?.dat?.(s); },
    vatDung() { const ds = []; for (const s of CH) s.m0?.dung?.(s, ds); if (dangDo) { const n = dangDo; ds.push({ y: n.y - 1, ve: () => veDo(n, false) }, { y: n.y + 1, ve: () => veDo(n, true) }); } for (const p of hat) if (p.loai === 'bui' || p.loai === 'khoi' || p.loai === 'da' || p.loai === 'muc') ds.push({ y: p.z * K + (p.loai === 'bui' ? 3 : 0), ve: () => veHat(p) }); for (const v of ds) { const f = v.ve; v.ve = q => { g = q; f(); }; } return ds; },
    veSang(q) { g = q; for (const s of CH) { const H = !s.phu && s.so < 4 && s.t < .5 && LINH_CAN[s.n?.hanh]; if (H) { const p = 1 - s.t / .5; quang(g, s.n.x, s.n.y - 40, 90, H.cs[1], .5 * p); elip(s.n.x, s.n.y, 24 + 70 * (1 - p), 4, H.cs[1], p); } } g.globalAlpha = 1; vePhun(); for (const p of hat) veHatSang(p); for (const s of CH) s.m0?.sang?.(s); for (const s of CH) if (s.phu && s.r) sao(s.x, s.y, s.r, s.t / .13, s.cs); for (const c of so) { const k = c.t < .08 ? 1.25 : 1; chu(c.s, c.x, c.y - ez(c.t / .5) * 22, c.mau, tron(c.co * k), kep((1.1 - c.t) * 4, 0, 1)); } },
    veNgam(q, m, n, goc, diem) { g = q; const a = m.ngam, x = n.x, y = n.y; if (a.h === 'duong') vung(D.duong(x, y, a.dai, a.rong, goc), 0, .9); else if (a.h === 'quat') vung(D.quat(x, y, a.r, goc, a.nua), 0, .9); else if (a.h === 'quanh') vung(D.tron(x, y, a.r), 0, .8); else if (a.xa) { elip(x, y, a.xa, 2, NGOC, .5, 0, .6); vung(D[a.h](diem.x, diem.y, a.r), 0, .95); } },
    den: () => CH.flatMap(s => s.m0?.den?.(s) || []).filter(d => d[4] > .02),
    toi: () => Math.max(0, ...CH.map(s => s.m0?.toi?.(s) || 0)),
    rung: () => rung > .3 ? [tron(Math.sin(gio * 90) * rung), tron(Math.cos(gio * 77) * rung * .6)] : [0, 0],
    rao: () => CH.filter(s => s.rao).map(s => s.rao),   // vật chắn do chiêu dựng: [x, y, nửa ngang, nửa dọc]
    hinh: { lo, sen, chu: ten => chuXong(...{ tram: ['tram', TRAM], cam: ['cam', CAM], ngon: ['ngon', NGON] }[ten], 1) }, // hình dùng lại làm biểu tượng nút
    dangTung: () => tay, xoa() { dangDo = null; CH.length = hat.length = so.length = dau.length = anhMo.length = 0; tay = null; hoi.clear(); },
  };
};
