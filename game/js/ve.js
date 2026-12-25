// Tải hình, vẽ chữ pixel, vẽ map Lôi đài sinh tử.
// Toạ độ thế giới: x = 0 là giữa đài, y tính theo khung cao 300 px, chân nhân vật ở y = 248.
const SAN = 248, SAU = 212, TRUOC = 276, BIEN = 372;
const H = {};                                   // mọi hình đã tải
const rand = (a, b) => a + Math.random() * (b - a);
const kep = (v, a, b) => v < a ? a : v > b ? b : v;

const DS_MAP = ['troi', 'trang', 'nui-xa', 'nui-gan', 'may', 'khan-dai', 'cong', 'nguoi-xem', 'co-sinh', 'co-tu', 'trong', 'den-long', 'mat-dai', 'tran', 'bia-sinh', 'bia-tu', 'dinh', 'lua-lon', 'binh-khi', 'tru-xich'];
const DS_CHIEU = ['kiem-khi', 'dai-thu-an', 'linh-dang', 'hoa-tru', 'rong-dau', 'rong-dot', 'phi-kiem', 'no-ngoc', 'no-lua', 'no-kiem', 'cham', 'bieu-tuong', 'chu-chien', 'chu-thang', 'chu-bai', 'tua'];

function taiHinh(tienDo) {
  const ds = [];
  for (const n of DS_MAP) ds.push([n, `hinh/map/${n}.png`]);
  for (const n of DS_CHIEU) ds.push([n, `hinh/chieu/${n}.png`]);
  for (const v of Object.values(BO_HINH.nhan_vat)) for (const d of Object.values(v.dong_tac)) {
    ds.push([d.file, 'hinh/nhan-vat/' + d.file]);
    if (d.vet) ds.push([d.vet, 'hinh/nhan-vat/' + d.vet]);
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
function vienSang(im) {                          // viền phía trên, nơi trăng hắt xuống
  let m = khoMau.get(im);
  if (!m) khoMau.set(im, m = {});
  if (!m.vien) {
    const [c, g] = vai(im.width, im.height);
    g.drawImage(im, 0, 0);
    g.globalCompositeOperation = 'destination-out';
    g.drawImage(im, 0, 3); g.drawImage(im, 1, 2); g.drawImage(im, -1, 2);
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#ff9a4a'; g.fillRect(0, 0, c.width, c.height);
    m.vien = c;
  }
  return m.vien;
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
  const khach = [], tan = [], vet = [];
  let seed = 7;
  const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  [[140, -500], [162, -492], [185, -486]].forEach(([y, x0], hang) => {
    for (let x = x0; x < 500; x += 21 + r() * 3) {
      if (Math.abs(x) < 134 - hang * 2 || r() < .06) continue;
      khach.push({ x: x + r() * 4, y, k: Math.floor(r() * 12), p: r() * 6.28, h: r() });
    }
  });
  for (let i = 0; i < 46; i++) tan.push({ x: rand(-460, 460), y: rand(0, 290), v: rand(5, 18), p: rand(0, 6), s: rand(.7, 1.25) });
  const DINH = [-196, 196, -404, 404], BINH = [[-236, 0], [-142, 1], [150, 2], [240, 3], [-342, 2], [340, 1]];
  let reo = 0, lucTran = 0, chopKG = [0, 0], set = 0;

  const S = {
    khoi() { reo = .1; lucTran = 0; vet.length = 0; set = 0; chopKG = [0, 0]; },
    coVu(v) { reo = Math.min(1, reo + v); },
    get reo() { return reo; },
    chopKetGioi(b) { chopKG[b] = 1; },
    sang(v) { lucTran = Math.max(lucTran, v); },
    chopSet(v = 1) { set = v; },
    themVet(v) { vet.push({ t: 0, ...v }); if (vet.length > 26) vet.shift(); },
    buoc(dt) {
      reo = Math.max(.08, reo - dt * .3);
      lucTran = Math.max(0, lucTran - dt * .8);
      set = Math.max(0, set - dt * 3);
      for (let i = 0; i < 2; i++) chopKG[i] = Math.max(0, chopKG[i] - dt * 2);
      for (let i = vet.length; i--;) if ((vet[i].t += dt) > vet[i].doi) vet.splice(i, 1);
      for (const e of tan) { e.y -= e.v * dt; e.x += Math.sin(e.y * .05 + e.p) * 8 * dt; if (e.y < 0) { e.y = 290; e.x = rand(-460, 460); } }
    },
    // nền phía sau nhân vật
    sau(g, cam, VW, t, kiep) {
      const m = VW / 2;
      const tr = H.troi; g.drawImage(tr, Math.round(m - tr.width / 2 - cam * .02), 0);
      const mx = m - cam * .07;
      g.drawImage(H.trang, Math.round(mx - 118), -14);
      quang(g, mx, 104, 170, '#ff7a3c', .28 + Math.sin(t * .7) * .03);
      g.drawImage(H['nui-xa'], Math.round(m - 380 - cam * .13), 0);
      g.drawImage(H['nui-gan'], Math.round(m - 430 - cam * .24), 0);
      const mw = 640, mo = ((t * 5 + cam * .32) % mw + mw) % mw;
      for (let x = -mo; x < VW; x += mw) g.drawImage(H.may, Math.round(x), 146);
      if (kiep > 0) {                                     // thiên kiếp: mây đen phủ trời
        g.globalAlpha = .55 * kiep; g.fillStyle = '#120a22'; g.fillRect(0, 0, VW, 214); g.globalAlpha = 1;
      }
      if (set > 0) { g.globalAlpha = set * .5; g.fillStyle = '#c9b8ff'; g.fillRect(0, 0, VW, 214); g.globalAlpha = 1; }
      const s = m - cam * .58;
      g.drawImage(H['khan-dai'], Math.round(s - 500), 0);
      const ng = H['nguoi-xem'];
      for (const k of khach) {
        const x = s + k.x;
        if (x < -24 || x > VW + 24) continue;
        const len = k.h < reo, nhun = len ? Math.max(0, Math.sin(t * 9 + k.p)) * 3 : Math.sin(t * 1.6 + k.p) > .86 ? 1 : 0;
        g.drawImage(ng, (k.k + (len ? 12 : 0)) * 24, 0, 24, 34, Math.round(x - 12), Math.round(k.y - 32 - nhun), 24, 34);
      }
      const f8 = Math.floor(t * 8), f6 = Math.floor(t * 7);
      for (const [x, n, d] of [[-345, 'co-sinh', 0], [-262, 'co-sinh', 3], [222, 'co-tu', 5], [304, 'co-tu', 2]]) khung(g, H[n], (f8 + d) % 8, 46, 130, s + x, SAU - 128);
      g.drawImage(H.trong, Math.round(s - 196), SAU - 60); g.drawImage(H.trong, Math.round(s + 136), SAU - 60);
      g.drawImage(H.cong, Math.round(s - 130), SAU - 182);
      quang(g, s, 186, 66, '#ff6a30', .32 + Math.sin(t * 5) * .04);
      for (const [x, y, d] of [[-108, 101, 0], [-68, 101, 2], [68, 101, 4], [108, 101, 1]]) {
        khung(g, H['den-long'], (f6 + d) % 6, 22, 44, s + x - 11, y);
        quang(g, s + x, y + 18, 30, '#ff8a3c', .4 + Math.sin(t * 6 + d) * .05);
      }
    },
    // mặt đài và đồ vật trên đài
    dai(g, cam, VW, t, kiep) {
      const f = VW / 2 - cam;
      g.drawImage(H['mat-dai'], Math.round(f - 430), 0);
      if (f + 430 < VW) { g.save(); g.translate(Math.round(f + 430), 0); g.scale(-1, 1); g.drawImage(H['mat-dai'], 700, 0, 160, 300, -160, 0, 160, 300); g.restore(); }   // sàn nối thêm khi máy quay nhường chỗ cho nút
      const o = g.globalCompositeOperation;
      g.globalCompositeOperation = 'lighter';
      g.globalAlpha = kep(.16 + Math.sin(t * 1.8) * .06 + lucTran * .6 + kiep * .3, 0, 1);
      g.drawImage(H.tran, Math.round(f - 200), SAU);
      g.globalAlpha = 1; g.globalCompositeOperation = o;
      for (const v of vet) veVet(g, v, f);
      for (const x of DINH) quang(g, f + x, 226, 84, '#ff7a30', .2 + Math.sin(t * 11 + x) * .02 + Math.sin(t * 17 + x * 2) * .02);
      const fr = Math.floor(t * 12);
      for (const [n, x, mau] of [['bia-sinh', -300, '#4fe0a8'], ['bia-tu', 252, '#ff4a34']]) {
        g.drawImage(H[n], 0, 0, 48, 92, Math.round(f + x), SAU - 80, 48, 92);
        g.globalAlpha = .7 + Math.sin(t * 2.2 + x) * .3;
        g.drawImage(H[n], 48, 0, 48, 92, Math.round(f + x), SAU - 80, 48, 92);
        g.globalAlpha = 1;
        quang(g, f + x + 24, SAU - 32, 42, mau, .26 + Math.sin(t * 2.2 + x) * .08);
      }
      for (const [x, k] of BINH) g.drawImage(H['binh-khi'], k * 30, 0, 30, 50, Math.round(f + x - 15), SAU - 38 + k % 3 * 2, 30, 50);
      DINH.forEach((x, i) => {
        g.drawImage(H.dinh, Math.round(f + x - 22), SAU - 36);
        khung(g, H['lua-lon'], (fr + i * 3) % 8, 40, 52, f + x - 20, SAU - 73);
        quang(g, f + x, SAU - 46, 66, '#ff9a40', .42 + Math.sin(t * 13 + i) * .04);
      });
    },
    // lớp phủ trước nhân vật: kết giới, tàn lửa, trụ xích
    truoc(g, cam, VW, t, xA, xB) {
      const f = VW / 2 - cam;
      for (let b = 0; b < 2; b++) {
        const d = b ? 1 : -1, x = f + d * (BIEN + 22);
        if (x < -40 || x > VW + 40) continue;
        const gan = Math.max(0, 1 - (BIEN - Math.max(d * xA, d * xB)) / 90), a = .16 + gan * .3 + chopKG[b] * .6;
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) {
          g.globalAlpha = kep(a * (1 - i / 9) * .6, 0, 1); g.fillStyle = '#ff6a3a';
          g.fillRect(Math.round(x + d * i * 3), 40, 3, TRUOC - 40);
        }
        g.globalAlpha = kep(a * 1.7, 0, 1); g.fillStyle = '#ffd28a';
        g.fillRect(Math.round(x), 40, 1, TRUOC - 40);
        for (let i = 0; i < 9; i++) {                        // phù văn trôi lên
          const y = 270 - ((t * 16 + i * 26) % 234), n = (i * 5 + b * 3) % 7;
          for (let j = 0; j < 4; j++) if ((n + 3) >> j & 1) g.fillRect(Math.round(x + d * 6) - (d < 0 ? 7 : 0), Math.round(y + j * 3), 7 - j % 2 * 3, 1);
        }
        g.restore();
      }
      for (const e of tan) {
        const x = VW / 2 + e.x - cam * e.s;
        g.fillStyle = Math.sin(t * 6 + e.p) > 0 ? '#ffb347' : '#d9541c';
        g.fillRect(Math.round(x), Math.round(e.y), 1, 1);
      }
      for (const x of [-560, 560]) {
        const px = VW / 2 + x - cam * 1.3;
        if (px > -60 && px < VW + 60) g.drawImage(H['tru-xich'], Math.round(px - 27), 158);
      }
    },
  };

  // Dấu vết để lại trên mặt đài: vết chém, vết cháy, hố nứt; nguội dần rồi mờ đi
  function veVet(g, v, f) {
    const a = kep((v.doi - v.t) / 2, 0, 1), nong = kep(1 - v.t / 1.6, 0, 1), x0 = f + v.x;
    const ve = (mau, al, dy) => {
      g.globalAlpha = al; g.fillStyle = mau;
      if (v.loai === 'chem') {
        for (let i = 0; i <= v.r; i += 1) {
          const u = i / v.r, w = Math.sin(u * Math.PI);
          g.fillRect(Math.round(x0 + v.dir * (i - v.r * .3)), Math.round(SAN + v.y + dy + Math.sin(u * 2.6 + .3) * v.cong), 1, Math.max(1, Math.round(w * 2.4)));
        }
      } else {
        for (const q of v.tia) {
          let px = x0, py = SAN + v.y + dy;
          for (const [dx, dyy] of q) {
            const n = Math.max(2, Math.abs(Math.round(dx)));
            for (let i = 0; i < n; i++) g.fillRect(Math.round(px + dx * i / n), Math.round(py + dyy * i / n), 1, 1);
            px += dx; py += dyy;
          }
        }
      }
    };
    if (v.loai === 'chay') {
      g.globalAlpha = .5 * a; g.fillStyle = '#120a0c';
      for (let i = -4; i <= 4; i++) { const w = v.r * Math.sqrt(1 - i * i / 25); g.fillRect(Math.round(x0 - w), Math.round(SAN + v.y + i), Math.round(w * 2), 1); }
      if (nong > 0) quang(g, x0, SAN + v.y, v.r * 1.2, '#ff5a20', nong * .4);
    } else {
      ve('#140c10', .85 * a, 0);
      ve('#b08a72', .4 * a, 1);
      if (nong > 0) { g.globalCompositeOperation = 'lighter'; ve(v.mau, nong, 0); g.globalCompositeOperation = 'source-over'; }
    }
    g.globalAlpha = 1;
  }
  S.nut = (x, mau, r) => {
    const tia = [];
    for (let i = 0; i < 11; i++) {
      const g = i / 11 * 6.28 + rand(-.2, .2), q = [];
      for (let j = 0; j < 3; j++) q.push([Math.cos(g + rand(-.4, .4)) * r / 3, Math.sin(g + rand(-.4, .4)) * r / 3 * .16]);
      tia.push(q);
    }
    S.themVet({ loai: 'nut', x, y: 2, mau, doi: 9, tia });
  };
  return S;
})();
