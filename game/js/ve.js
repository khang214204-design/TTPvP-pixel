// Tải hình, vẽ chữ pixel, vẽ map Lôi đài sinh tử.
// Tâm đài là gốc toạ độ. Điểm (x, z) trên sàn lên màn hình ở (x, z*K).
const K = .62, BIEN = 380, R_DAI = 410;          // độ dẹt mặt sàn, bán kính đi được, bán kính mặt đài
const TAM_NEN = [800, 650];                      // tâm đài trong hai lớp nền
const KHUNG = BO_HINH.khung, TAM = BO_HINH.tam;  // khung hình nhân vật và điểm chân
const H = {};                                   // mọi hình đã tải
const rand = (a, b) => a + Math.random() * (b - a);
const kep = (v, a, b) => v < a ? a : v > b ? b : v;

const DS_MAP = ['vuc', 'dai', 'tran', 'may', 'cong', 'nguoi-xem', 'co-sinh', 'co-tu', 'trong', 'den-long', 'bia-sinh', 'bia-tu', 'dinh', 'lua-lon', 'binh-khi', 'cot-den', 'tru-xich', 'xich', 'coc'];
const DS_CHIEU = ['dai-thu-an', 'linh-dang', 'hoa-tru', 'rong-dau', 'rong-dot', 'phi-kiem', 'no-ngoc', 'no-lua', 'no-kiem', 'cham', 'bieu-tuong', 'chu-chien', 'chu-thang', 'chu-bai', 'tua'];

function taiHinh(tienDo) {
  const ds = [];
  for (const n of DS_MAP) ds.push([n, `hinh/map/${n}.png`]);
  for (const n of DS_CHIEU) ds.push([n, `hinh/chieu/${n}.png`]);
  for (const v of Object.values(BO_HINH.nhan_vat)) for (const d of Object.values(v.dong_tac)) {
    for (const h of Object.values(d.huong)) ds.push([h.file, 'hinh/nhan-vat/' + h.file]);
  }
  for (const [k, v] of Object.entries(BO_HINH.hieu_ung)) ds.push(['hu:' + k, 'hinh/nhan-vat/' + v.file]);
  let xong = 0;
  return Promise.all(ds.map(([k, u]) => new Promise((ok, loi) => {
    const im = new Image();
    im.onload = () => { H[k] = im; tienDo(++xong / ds.length); ok(); };
    im.onerror = () => loi(new Error('Không tải được ' + u));
    const goi = typeof GOI_HINH !== 'undefined' && GOI_HINH[u];   // bản đóng gói, xem ve/dong-goi.py
    im.src = goi ? 'data:image/png;base64,' + goi : u;
  })));
}

function vai(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }

// ---- bản tô một màu của dải hình: chớp trắng, bóng, tàn ảnh, viền sáng
const khoMau = new Map();
function toMau(im, mau) {
  let m = khoMau.get(im);
  if (!m) khoMau.set(im, m = {});
  if (!m[mau]) {
    const [c, g] = vai(im.width, im.height);
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = mau; g.fillRect(0, 0, c.width, c.height);
    m[mau] = c;
  }
  return m[mau];
}
const khoSang = {};
function quang(g, x, y, r, mau, a) {              // quầng sáng cộng màu
  r = Math.max(2, Math.round(r / 6) * 6);
  const k = r + mau;
  let c = khoSang[k];
  if (!c) {
    let q; [c, q] = vai(r * 2, r * 2);
    const n = parseInt(mau.slice(1), 16), rgb = `${n >> 16},${n >> 8 & 255},${n & 255}`;
    const gr = q.createRadialGradient(r, r, 0, r, r, r);
    for (let i = 0; i <= 8; i++) gr.addColorStop(i / 8, `rgba(${rgb},${((1 - i / 8) ** 2).toFixed(3)})`);
    q.fillStyle = gr; q.fillRect(0, 0, r * 2, r * 2);
    khoSang[k] = c;
  }
  const o = g.globalCompositeOperation, al = g.globalAlpha;
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = kep(a, 0, 1);
  g.drawImage(c, Math.round(x - r), Math.round(y - r));
  g.globalCompositeOperation = o; g.globalAlpha = al;
}

// ---- chữ pixel 1 bit, có viền
const khoChu = new Map();
function chuPixel(s, mau = '#fff2d0', co = 16, vien = '#1a0c12') {
  const k = s + '|' + mau + co + vien;
  let c = khoChu.get(k);
  if (c) return c;
  if (khoChu.size > 400) khoChu.clear();
  const [m, q] = vai(4, 4);
  q.font = `${co}px VT323`;
  const w = Math.ceil(q.measureText(s).width) + 4, h = Math.ceil(co * 1.25) + 4;
  m.width = w; m.height = h;
  q.font = `${co}px VT323`; q.textBaseline = 'alphabetic'; q.fillStyle = '#fff';
  q.fillText(s, 2, Math.round(co * .95) + 2);
  const d = q.getImageData(0, 0, w, h);
  for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 105 ? 255 : 0;
  q.putImageData(d, 0, 0);
  let g; [c, g] = vai(w, h);
  if (vien) {
    const v = toMau(m, vien);
    for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1], [0, 2]]) g.drawImage(v, a, b);
  }
  g.drawImage(toMau(m, mau), 0, 0);
  khoChu.set(k, c);
  return c;
}
function viet(g, s, x, y, mau, { canh = 0, co = 16, a = 1, vien } = {}) {   // canh: 0 trái, .5 giữa, 1 phải
  const c = chuPixel(String(s), mau, co, vien), o = g.globalAlpha;
  g.globalAlpha = a;
  g.drawImage(c, Math.round(x - c.width * canh), Math.round(y));
  g.globalAlpha = o;
}

function khung(g, im, i, w, h, x, y, lat) {        // vẽ khung thứ i của dải hình
  if (lat) { g.save(); g.translate(Math.round(x) + w, Math.round(y)); g.scale(-1, 1); g.drawImage(im, i * w, 0, w, h, 0, 0, w, h); g.restore(); }
  else g.drawImage(im, i * w, 0, w, h, Math.round(x), Math.round(y), w, h);
}

// ---------------------------------------------------------------- map
const Map_ = (() => {
  // mép khán đài vòng cung, khớp với mep_khan() trong ve/loidai.py
  const mep = x => -306 + Math.pow(kep((Math.abs(x) - 350) / 420, 0, 2), 1.7) * 330;
  const khach = [], tan = [], may = [], vet = [], coc = [];
  let seed = 7; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (const [sau, x0] of [[122, 184], [92, 188], [62, 184], [26, 330]]) for (const d of [-1, 1]) for (let x = x0; x < 760; x += 21 + r() * 4) {
    if (r() < .06) continue;
    khach.push({ x: d * x, y: mep(x) - sau - Math.max(0, x - 420) * .05, k: Math.floor(r() * 12), p: r() * 6.28, h: r() });
  }
  khach.sort((a, b) => a.y - b.y);
  for (let i = 0; i < 70; i++) tan.push({ x: rand(-640, 640), y: rand(-330, 330), v: rand(8, 26), p: rand(0, 6), s: rand(.85, 1.3) });
  for (let i = 0; i < 11; i++) may.push({ x: i * 150 - 800, y: [-90, 260, 60, 330, 170, 240, 20, 350, 120, 290, 210][i], k: i % 4, v: rand(5, 11) });
  for (let g = 7.5; g < 360; g += 15) { const a = g * Math.PI / 180, x = Math.cos(a) * 399, z = Math.sin(a) * 399; if ([36, 144, 216, 324].some(q => Math.abs(q - g) < 9) || Math.abs(g - 270) < 9) continue; coc.push([x, z * K]); }
  const DINH = [36, 144, 216, 324].map(g => [Math.cos(g * Math.PI / 180) * 428, Math.sin(g * Math.PI / 180) * 428 * K]);
  const TRU = [[-552, 40], [552, 40]];                     // trụ giữ xích hai bên
  const DEN = [[-66, -300], [66, -300], [-330, -312], [330, -312], [-470, mep(470) - 8], [470, mep(470) - 8]];
  const BINH = [[-338, 92, 0], [352, 70, 1], [-372, -62, 2], [300, -150, 3], [-250, 186, 3], [372, -30, 2]];
  let reo = 0, lucTran = 0, chopKG = [], set = 0;

  const S = {
    khoi() { reo = .1; lucTran = 0; vet.length = 0; set = 0; chopKG = []; },
    coVu(v) { reo = Math.min(1, reo + v); },
    chopKetGioi(goc, v = 1) { chopKG.push({ goc, t: v }); if (chopKG.length > 6) chopKG.shift(); },
    sang(v) { lucTran = Math.max(lucTran, v); },
    chopSet(v = 1) { set = v; },
    themVet(v) { vet.push({ t: 0, ...v }); if (vet.length > 30) vet.shift(); },
    buoc(dt) {
      reo = Math.max(.08, reo - dt * .3); lucTran = Math.max(0, lucTran - dt * .8); set = Math.max(0, set - dt * 3);
      for (const c of chopKG) c.t -= dt * 2; chopKG = chopKG.filter(c => c.t > 0);
      for (let i = vet.length; i--;) if ((vet[i].t += dt) > vet[i].doi) vet.splice(i, 1);
      for (const e of tan) { e.y -= e.v * dt; e.x += Math.sin(e.y * .05 + e.p) * 10 * dt; if (e.y < -340) { e.y = 340; e.x = rand(-640, 640); } }
      for (const m of may) { m.x += m.v * dt; if (m.x > 860) m.x = -860; }
    },
    // vực, mây, khán đài, mặt đài: mọi thứ nằm dưới chân
    nen(g, camX, camY, VW, VH, t, kiep) {
      const ox = VW / 2 - camX, oy = VH / 2 - camY, vx = Math.round(VW / 2 - camX * .72 - TAM_NEN[0]), vy = Math.round(VH / 2 - camY * .72 - TAM_NEN[1]);
      g.drawImage(H.vuc, vx, vy);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = .13 + Math.sin(t * 1.3) * .1; g.drawImage(H.vuc, vx, vy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      for (const m of may) { const x = VW / 2 + m.x - camX * .86 - 150, y = VH / 2 + m.y - camY * .86 - 70; if (x > VW || x < -300) continue; g.globalAlpha = .62; g.drawImage(H.may, m.k * 300, 0, 300, 140, Math.round(x), Math.round(y), 300, 140); } g.globalAlpha = 1;
      for (const [x, y] of TRU) g.drawImage(H['tru-xich'], Math.round(ox + x - 30), Math.round(oy + y - 26));
      g.drawImage(H.dai, Math.round(ox - TAM_NEN[0]), Math.round(oy - TAM_NEN[1]));
      for (const [x, y] of TRU) for (const [a, b] of DINH) if (a * x > 0) {   // xích võng nối trụ với bệ đỉnh
        const x1 = a + Math.sign(x) * 34, y1 = b + 14, L = Math.hypot(x1 - x, y1 - y), n = Math.floor(L / 7);
        for (let i = 0; i <= n; i++) { const u = i / n; g.drawImage(H.xich, Math.round(ox + x + (x1 - x) * u - 4), Math.round(oy + y - 8 + (y1 - y + 8) * u + Math.sin(u * Math.PI) * (26 + Math.sin(t * 1.1 + x) * 2) - 3)); }
      }
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = kep(.14 + Math.sin(t * 1.8) * .06 + lucTran * .6 + kiep * .35, 0, 1); g.drawImage(H.tran, Math.round(ox - R_DAI), Math.round(oy - R_DAI * K) - 2); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      for (const v of vet) veVet(g, v, ox, oy);
      const ng = H['nguoi-xem'];
      for (const k of khach) {
        const x = ox + k.x, y = oy + k.y; if (x < -24 || x > VW + 24 || y < -4 || y > VH + 40) continue;
        const len = k.h < reo, nhun = len ? Math.max(0, Math.sin(t * 9 + k.p)) * 4 : Math.sin(t * 1.6 + k.p) > .86 ? 1 : 0;
        g.globalAlpha = .4; g.fillStyle = '#07050d'; g.fillRect(Math.round(x - 9), Math.round(y - 2), 18, 4); g.globalAlpha = 1;
        g.drawImage(ng, (k.k + (len ? 12 : 0)) * 24, 0, 24, 34, Math.round(x - 12), Math.round(y - 33 - nhun), 24, 34);
      }
    },
    // đồ vật đứng trên sàn: [chiều sâu, hàm vẽ], để xếp chung với nhân vật
    vat(t) {
      const ds = [], f8 = Math.floor(t * 8), f6 = Math.floor(t * 7), fr = Math.floor(t * 12), them = (y, v) => ds.push([y, v]);
      them(-338, (g, x, y) => g.drawImage(H.cong, Math.round(x - 130), Math.round(y - 338 - 186)));
      for (const [x, n, d] of [[-172, 'co-sinh', 0], [-258, 'co-sinh', 3], [172, 'co-tu', 5], [258, 'co-tu', 2]]) them(-316, (g, X, Y) => khung(g, H[n], (f8 + d) % 8, 46, 130, X + x - 23, Y - 316 - 128));
      for (const [x, n] of [[-118, 'bia-sinh'], [118, 'bia-tu']]) them(-314, (g, X, Y) => { const a = Math.round(X + x - 24), b = Math.round(Y - 314 - 90); g.drawImage(H[n], 0, 0, 48, 92, a, b, 48, 92); g.globalAlpha = .7 + Math.sin(t * 2.2 + x) * .3; g.drawImage(H[n], 48, 0, 48, 92, a, b, 48, 92); g.globalAlpha = 1; });
      for (const x of [-215, 215]) them(-310, (g, X, Y) => g.drawImage(H.trong, Math.round(X + x - 30), Math.round(Y - 310 - 64)));
      for (const [x, y] of DEN) them(y, (g, X, Y) => { const l = x < 0; g.save(); g.translate(Math.round(X + x), Math.round(Y + y)); if (l) g.scale(-1, 1); g.drawImage(H['cot-den'], -14, -93); khung(g, H['den-long'], (f6 + Math.abs(x)) % 6, 22, 44, 3, -73); g.restore(); });
      for (const [x, y] of coc) them(y, (g, X, Y) => g.drawImage(H.coc, Math.round(X + x - 7), Math.round(Y + y - 23)));
      for (const [x, z, k] of BINH) them(z * K, (g, X, Y) => g.drawImage(H['binh-khi'], k * 30, 0, 30, 50, Math.round(X + x - 15), Math.round(Y + z * K - 47), 30, 50));
      DINH.forEach(([x, y], i) => them(y + 6, (g, X, Y) => { g.drawImage(H.dinh, Math.round(X + x - 22), Math.round(Y + y - 38)); khung(g, H['lua-lon'], (fr + i * 3) % 8, 40, 52, X + x - 20, Y + y - 75); }));
      return ds;
    },
    // kết giới quanh mép đài, hiện rõ khi có người lại gần hay va vào
    ketGioi(g, ox, oy, t, ai) {
      const muc = ai.map(f => { const d = Math.hypot(f.x, f.z); return { goc: Math.atan2(f.z, f.x), t: kep((d - BIEN + 70) / 70, 0, 1) * .24 }; }).concat(chopKG);
      g.globalCompositeOperation = 'lighter';
      for (const c of muc) if (c.t > .02) for (let i = -13; i <= 13; i++) {
        const a = c.goc + i * .032, m = c.t * (1 - Math.abs(i) / 14), x = Math.round(ox + Math.cos(a) * (BIEN + 20)), y = Math.round(oy + Math.sin(a) * (BIEN + 20) * K);
        g.fillStyle = '#ff6a3a'; for (let j = 0; j < 6; j++) { g.globalAlpha = kep(m * .5 * (1 - j / 6), 0, 1); g.fillRect(x - 6, y - 16 - j * 16, 12, 16); }
        g.globalAlpha = kep(m * 1.2, 0, 1); g.fillStyle = '#ffd28a'; g.fillRect(x - 6, y - 1, 12, 2);
        if (i % 3 === 0) { const h = (t * 30 + i * 17 + 300) % 84; for (let j = 0; j < 4; j++) if ((i * i + 5 + j) % 3) g.fillRect(x - 4, Math.round(y - h - j * 4), 8 - j % 2 * 4, 2); }
      }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    },
    // ---- ánh sáng: phủ một lớp nhân tối lên cảnh, mỗi ngọn lửa và chiêu thức khoét sáng một vùng
    den(x, y, r, mau, a) { dsDen.push([x, y, r, mau, a]); },
    anhSang(g, ox, oy, VW, VH, t, kiep) {
      const w = Math.ceil(VW / 4), h = Math.ceil(VH / 4); if (lop.width < w || lop.height < h) { lop.width = Math.max(w, lop.width); lop.height = Math.max(h, lop.height); }   // chỉ nới, vì ống kính đổi cỡ liên tục
      const D = S.den, lung = (s, k) => 1 + Math.sin(t * s + k) * .04 + Math.sin(t * s * 1.7 + k * 2) * .03;
      DINH.forEach(([x, y], i) => D(ox + x, oy + y - 30, 290 * lung(11, i), '#ffa050', .95));
      for (const [x, y] of DEN) D(ox + x + Math.sign(x) * 14, oy + y - 50, 170, '#ff9a4a', .85);
      D(ox, oy - 370, 200, '#ff7a3a', .8); D(ox - 118, oy - 350, 90, '#4fe0a8', .6); D(ox + 118, oy - 350, 90, '#ff4a34', .7);
      D(ox, oy, 360, '#8f98d0', .42);
      if (lucTran > 0) D(ox, oy, 420, '#ff5a3a', lucTran * .8);
      l.globalCompositeOperation = 'source-over'; l.globalAlpha = 1; l.fillStyle = kiep > 0 ? `rgb(${Math.round(144 - kiep * 58)},${Math.round(136 - kiep * 58)},${Math.round(176 - kiep * 36)})` : '#9088b0'; l.fillRect(0, 0, w, h);
      for (const [x, y, r, mau, a] of dsDen) if (x > -r && y > -r && x < VW + r && y < VH + r) quang(l, x / 4, y / 4, r / 4, mau, a);
      dsDen.length = 0;
      if (set > 0 && Dau.it.chop) { l.globalCompositeOperation = 'lighter'; l.globalAlpha = set * .7; l.fillStyle = '#c9b8ff'; l.fillRect(0, 0, w, h); l.globalAlpha = 1; }
      g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = true; g.drawImage(lop, 0, 0, w, h, 0, 0, w * 4, h * 4); g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
      // quầng và tàn lửa tự sáng
      DINH.forEach(([x, y], i) => quang(g, ox + x, oy + y - 50, 96, '#ff9a40', .42 * lung(13, i)));
      for (const [x, y] of DEN) quang(g, ox + x + Math.sign(x) * 14, oy + y - 54, 48, '#ff8a3c', .5);
      for (const e of tan) { g.fillStyle = Math.sin(t * 6 + e.p) > 0 ? '#ffb347' : '#d9541c'; g.fillRect(Math.round(ox + e.x * e.s), Math.round(oy + e.y * e.s), 2, 2); }
    },
  };
  const dsDen = [], [lop, l] = vai(8, 8);

  // Dấu vết để lại trên mặt đài: vết chém, vết cháy, hố nứt; nguội dần rồi mờ đi
  function veVet(g, v, ox, oy) {
    const a = kep((v.doi - v.t) / 2, 0, 1), nong = kep(1 - v.t / 1.6, 0, 1), x0 = ox + v.x, y0 = oy + v.z * K;
    if (v.loai === 'chay') {
      g.globalAlpha = .5 * a; g.fillStyle = '#0b0812'; const n = Math.round(v.r * K);
      for (let i = -n; i <= n; i++) { const w = v.r * Math.sqrt(1 - i * i / (n * n + 1)) * (.86 + ((i * 7 + Math.round(v.x)) % 5) * .035); g.fillRect(Math.round(x0 - w), Math.round(y0 + i), Math.round(w * 2), 1); }
      g.globalAlpha = 1; if (nong > 0) quang(g, x0, y0, v.r * 1.3, '#ff5a20', nong * .5); return;
    }
    const ve = (mau, al, dy) => {
      g.globalAlpha = al; g.fillStyle = mau;
      if (v.loai === 'chem') {
        const [a0, a1] = v.quet, n = Math.round(Math.abs(a1 - a0) * v.r / 2);
        for (let i = 0; i <= n; i++) { const u = i / n, g_ = v.goc + a0 + (a1 - a0) * u; g.fillRect(Math.round(x0 + Math.cos(g_) * v.r), Math.round(y0 + Math.sin(g_) * v.r * K) + dy, 2, Math.max(1, Math.round(Math.sin(u * Math.PI) * v.day))); }
      } else for (const q of v.tia) {
        let px = x0, py = y0 + dy;
        for (const [dx, dyy] of q) { const n = Math.max(2, Math.ceil(Math.max(Math.abs(dx), Math.abs(dyy)))); for (let i = 0; i < n; i++) g.fillRect(Math.round(px + dx * i / n), Math.round(py + dyy * i / n), 2, 1); px += dx; py += dyy; }
      }
    };
    ve('#0b0812', .8 * a, 0); ve('#8b95ab', .3 * a, 2);
    if (nong > 0) { g.globalCompositeOperation = 'lighter'; ve(v.mau, nong, 0); g.globalCompositeOperation = 'source-over'; }
    g.globalAlpha = 1;
  }
  S.nut = (x, z, mau, r) => {
    const tia = [];
    for (let i = 0; i < 13; i++) { const g = i / 13 * 6.28 + rand(-.2, .2), q = []; for (let j = 0; j < 4; j++) { const e = g + rand(-.5, .5); q.push([Math.cos(e) * r / 4, Math.sin(e) * r / 4 * K]); } tia.push(q); }
    S.themVet({ loai: 'nut', x, z, mau, doi: 9, tia });
  };
  return S;
})();
