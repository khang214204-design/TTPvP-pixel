// Dựng map từ dữ liệu trong maps.js. Mọi hình đều vẽ bằng mã.
import { bayer, canvas, hash, mul, noise, paint, rgb } from './px.js';
import { ISLE_PROPS, MAPS } from './maps.js';
import { sprite, tallOf } from './props.js';
export { MAPS };

const FIELD = 452;                      // đất liền trải tới đây rồi tan vào sương
const TRI = [7, 3, 5, 1, 6, 2, 4, 0];   // tám quẻ, mỗi bit một vạch liền hoặc đứt
const TAU = Math.PI * 2;

// ---------- Hoa văn khắc trên đài: 1 là nét vàng, 2 là nét mực ----------
function taiji(wx, wy, r) {
  if (r > 31.5) return 1;
  const top = Math.hypot(wx, wy + 15.5), bot = Math.hypot(wx, wy - 15.5);
  if (top < 4.5) return 2; if (bot < 4.5) return 1;
  const dark = top < 15.5 ? false : bot < 15.5 ? true : wx > 0; return dark ? 2 : 1;
}
const CARVE = {
  bagua(wx, wy, r, an) {
    if (r < 34) return taiji(wx, wy, r);
    if (Math.abs(r - 40) < 1 || Math.abs(r - 78) < 1.2) return 1;
    if (r > 48 && r < 70) {
      const k = Math.round(an / (Math.PI / 4)), a = k * Math.PI / 4, u = wx * Math.cos(a) + wy * Math.sin(a), v = -wx * Math.sin(a) + wy * Math.cos(a);
      for (let b = 0; b < 3; b++) if (Math.abs(u - 53 - b * 6.5) < 1.7 && Math.abs(v) < 11) return TRI[(k + 8) % 8] >> b & 1 || Math.abs(v) > 2 ? 2 : 0;
    }
    return 0;
  },
  // Ngôi sao năm cánh nối năm hành
  five(wx, wy, r, an, m) {
    if (Math.abs(r - 118) < 1.4 || Math.abs(r - 126) < 1) return 1;
    for (let i = 0; i < 5; i++) {
      const p = i => [Math.cos(i * TAU / 5 - Math.PI / 2) * 100, Math.sin(i * TAU / 5 - Math.PI / 2) * 100], a = p(i), b = p(i + 2);
      const d = Math.hypot(wx - a[0], wy - a[1]); if (d < 19) return d > 16.5 ? 1 : d < 11 ? rgb(m.five[i]) : 2;
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = ((wx - a[0]) * (b[0] - a[0]) + (wy - a[1]) * (b[1] - a[1])) / l, v = ((wx - a[0]) * (b[1] - a[1]) - (wy - a[1]) * (b[0] - a[0])) / l; if (u > 0 && u < l && Math.abs(v) < 1.2) return 1;
    }
    return 0;
  },
  moon(wx, wy, r) { const d = Math.hypot(wx - 26, wy + 10); if (r < 74 && d > 66) return 1; if (r < 78 && r > 76) return 1; if (Math.abs(r - 150) < 1.2) return 1; return r < 74 ? (noise(wx * .06, wy * .06, 0, 4) > .6 ? 2 : 0) : 0; },
  gear(wx, wy, r, an) { const t = ((an / TAU * 16) % 1 + 1) % 1 < .5 ? 84 : 72; if (r < t && r > 58 || r < 18 && r > 9) return 2; if (r < t + 2 && r > 56 || r < 20 && r > 7) return 1; const k = ((an / TAU * 5) % 1 + 1) % 1; return r < 58 && Math.abs(k - .5) * TAU / 5 * r < 5 ? 2 : 0; },
};
const RINGS = [0, 40, 78, 108, 138, 168, 198, 999], COUNT = [1, 16, 20, 28, 34, 40, 48];

function isleColor(m, S, wx, wy, r, x, y, R) {
  const an = Math.atan2(wy, wx), g = noise(wx * .05 + 40, wy * .05 + 40) * .6 + noise(wx * .16, wy * .16, 0, 2) * .4, SEAM = S.seam;
  let v = 2.05 + (g - .5) * 1.5 - (wx + wy * .6) / R * .75, seam = false, lip = false;    // sáng ở phía mặt trời
  if (m.tile === 'ring') {
    let i = 1; while (r > RINGS[i]) i++;
    const n = COUNT[i - 1], off = hash(i, 9), q = ((an / TAU + 1 + off / n) % 1) * n, tile = Math.floor(q), fr = q - tile, arc = r * TAU / n, out = Math.min(RINGS[i], R + 1);
    seam = i > 1 && (Math.min(fr, 1 - fr) * arc < .75 || Math.min(r - RINGS[i - 1], out - r) < .75); v += (hash(tile, i, 1) - .5) * .9; lip = i > 1 && r - RINGS[i - 1] < 1.8 && wy > 0;
  } else if (m.tile === 'wood') {
    const row = Math.floor(wy / 13), off = hash(row, 5) * 70, cell = Math.floor((wx + off) / 74), fy = wy / 13 - row; seam = fy < .09 || Math.abs((wx + off) / 74 - cell) < .012;
    v += (hash(cell, row, 1) - .5) * 1.2 + (noise(wx * .03, wy * .7, 0, 3) - .5) * 1.4; lip = fy < .2;
  } else { // bàn cờ
    const n = 24, gx = Math.abs(((wx + n / 2) % n + n) % n - n / 2), gy = Math.abs(((wy + n / 2) % n + n) % n - n / 2);
    v += (noise(wx * .02, wy * .3, 0, 3) - .5) * 1.2; if (Math.max(Math.abs(wx), Math.abs(wy)) < 150) { seam = gx < .7 || gy < .8; if (Math.abs(Math.abs(wx) - 72) < 3.4 && Math.abs(Math.abs(wy) - 72) < 3.6 || r < 3.8) return S.ink; } if (Math.abs(Math.max(Math.abs(wx), Math.abs(wy)) - 150) < 1.4) return S.ink;
  }
  const crack = m.tile === 'ring' && Math.abs(noise(wx * .045 + 9, wy * .045, 0, 7) - .5) < .012 && noise(wx * .02, wy * .02, 0, 8) > .5;
  if (r > R - 7) v += .7; if (r > R - 8.5 && r < R - 7) return SEAM;
  if (hash(x, y, 4) > .965) v -= .8;
  let c = m.stone[Math.max(0, Math.min(4, Math.floor(v + bayer(x, y) * .7)))];
  if (seam || crack) c = mul(m.stone[0], .78 + g * .2); else if (lip) c = m.stone[Math.min(4, Math.max(1, Math.floor(v) + 1))];
  const k = m.carve ? CARVE[m.carve](wx, wy, r, an, m) : 0;
  if (Array.isArray(k)) return mul(k, .7 + g * .5);
  if (k === 1) c = g > .33 ? mul(S.gold, .82 + g * .2) : c; else if (k === 2) c = g > .3 ? mul(S.ink, .85 + g * .4) : c;
  return c;
}
function buildIsle(m, K) {
  const R = m.R + 10, M = 6, w = R * 2 + M * 2, wall = m.water ? 22 : 58, h = Math.ceil(R * 2 * K) + M * 2 + wall, cx = R + M, cy = R * K + M, S = { seam: rgb(m.seam), ink: rgb(m.ink), gold: rgb(m.gold) };
  const cv = paint(w, h, (x, y) => {
    const wx = x + .5 - cx, wy = (y + .5 - cy) / K, r = Math.hypot(wx, wy);
    if (r <= R) return isleColor(m, S, wx, wy, r, x, y, R);
    if (Math.abs(wx) > R) return null;
    const d = y - cy - Math.sqrt(R * R - wx * wx) * K;
    if (d < 0 || d > wall) return null;
    if (m.tile === 'wood') { const p = ((wx % 34) + 34) % 34; if (d < 5) return mul(m.stone[d < 1 ? 4 : 1], .9); return p < 6 ? mul(m.stone[1], 1 - d / wall * .6 - Math.abs(p - 2) * .08) : null; }
    const ang = Math.asin(wx / R), col = Math.floor(ang * 26 + (Math.floor(d / 9) & 1) * .5), row = Math.floor(d / 9);
    if (d < 2) return m.stone[4];
    const seam = d % 9 < 1 || ((ang * 26 + (row & 1) * .5) % 1 + 1) % 1 < .06, frag = noise(wx * .09, 3, 0, 5) * 30 + 26;
    if (d > frag) return null;
    const lum = .95 - d / wall * .62 - wx / R * .32 + (hash(col, row, 3) - .5) * .16;
    const c = m.stone[seam ? 0 : hash(col, row) > .6 ? 1 : 0]; return mul([c[0] * .85, c[1] * .75, c[2] * .95], Math.max(.25, lum));
  });
  return { cv, cx, cy };
}
function buildField(m, K) {
  const F = FIELD, w = F * 2, h = Math.ceil(F * 2 * K), cx = F, cy = F * K, B = m.base;
  const cv = paint(w, h, (x, y) => {
    const wx = x + .5 - cx, wy = (y + .5 - cy) / K, r = Math.hypot(wx, wy); if (r > F) return null;
    const n = noise(wx * .021 + 40, wy * .021 + 40) , n2 = noise(wx * .11, wy * .11, 0, 2);
    if (r > F - 120 && (r - F + 120) / 120 + (n - .5) * .7 > bayer(x, y)) return null;
    let v = 1.75 + (n - .5) * 2.4 + (n2 - .5) * 1.5 - (wx + wy * .6) / F * .5, C = B; const q = m.ground?.(wx, wy, r);
    if (q) { if (typeof q[0] === 'number') return q; C = q[0]; v = 2 + (n2 - .5) * 1.3 + q[1]; } else if (hash(x, y, 4) > .94) v -= .9;
    return C[Math.max(0, Math.min(4, Math.floor(v + bayer(x, y) * .8)))];
  });
  return { cv, cx, cy };
}

// ---------- Biển mây, sương hoặc mặt nước quanh map ----------
function buildClouds(SKY, seed, lo, hi, cover) {
  const n = 384, W = 8;
  return paint(n, n, (x, y) => {
    let v = 0, a = .55, f = W / n, wr = W; for (let o = 0; o < 4; o++) { v += noise(x * f, y * f, wr, seed + o) * a; a *= .5; f *= 2; wr *= 2; }
    let up = 0; a = .55; f = W / n; wr = W; for (let o = 0; o < 3; o++) { up += noise((x - 5) * f, (y - 8) * f, wr, seed + o) * a; a *= .5; f *= 2; wr *= 2; }
    if (v < cover) return null;
    const lit = (v - up) * 3.2 + (v - cover) * 1.6 + .25, k = lo + (hi - lo) * Math.max(0, Math.min(1, lit));
    return SKY[Math.max(0, Math.min(6, Math.floor(k + bayer(x, y))))];
  });
}
// Mặt hồ đêm: vệt sáng nằm ngang và bóng trăng
function buildWater(SKY, seed) {
  const n = 384;
  return paint(n, n, (x, y) => { const s = Math.sin((y + noise(x * 16 / n, y * 32 / n, 0, seed) * 14) * TAU / 24), v = 1.2 + noise(x * 8 / n, y * 24 / n, 8, seed) * 2 + (s > .93 ? 1.6 : 0); return SKY[Math.max(0, Math.min(6, Math.floor(v + bayer(x, y) * .8)))]; });
}

function pillar(m, h, seed) {
  const STONE = m.stone, SEAM = rgb(m.seam);
  const w = 22; return paint(w, h + 8, (x, y) => {
    const cx = w / 2, cap = y < 9, base = y > h - 6, hw = cap ? 9 - (y < 2 ? 2 - y : 0) - (y > 6 ? y - 6 : 0) * .8 : base ? 9 : 6.3, dx = x + .5 - cx;
    const bot = h + Math.sqrt(Math.max(0, 1 - dx * dx / (hw * hw))) * 5; if (Math.abs(dx) > hw || y > bot) return null;
    let v = 2.5 - dx / hw * 1.9 + (noise(x * .3, y * .16, 0, seed) - .5) * 2; if (!cap && !base && (y % 14 < 1)) v -= 1.4; if (cap && y === 8 || base && y === h - 5) v -= 1.6; if (y < 1) v += 1;
    if (Math.abs(dx) > hw - 1) return mul(SEAM, .7);
    return STONE[Math.max(0, Math.min(4, Math.floor(v + bayer(x, y) * .6)))];
  });
}

const ROCKS = { dark: ['#140c18', '#2c1e2c', '#4c3440', '#7c5a5c'], tan: ['#5a3a34', '#8a5e48', '#bc8a62', '#ecc48c'] };
const abgr = c => { const [r, g, b] = rgb(c); return (255 << 24 | b << 16 | g << 8 | r) >>> 0; };

export class Stage {
  constructor(id = 'vanKiem') { this.pillars = null; this.made = {}; this.load(id); }
  load(id) {
    if (this.id === id) return; this.id = id; const m = this.map = MAPS[id]; this.R = m.R;
    // Chỉ giữ map đang dùng và map trước đó cho nhẹ máy
    const keep = Object.keys(this.made); if (keep.length > 1 && !this.made[id]) delete this.made[keep[0]];
    const d = this.made[id] ??= this.build(m, id); this.far = d.far; this.near = d.near; this.props = d.props; this.fires = d.fires; this.g = d.g;
  }
  build(m, id) {
    const SKY = m.sky.split(' ').map(rgb), field = m.kind === 'field', d = { g: {}, props: [] };
    d.far = m.water ? buildWater(SKY, 11) : buildClouds(SKY, 11, 0, 3, 0); d.near = m.water ? null : buildClouds(SKY, 47, 1.2, 5.2, .56);
    const add = (type, x, y, seed = 0, o = {}) => { if (m.fire && !o.fire && ['lantern', 'post'].includes(type)) o = { ...o, fire: m.fire }; for (const k in ROCKS) if (o[k]) { o = { ...o, rock: ROCKS[k].map(abgr) }; delete o[k]; } d.props.push({ type: type === 'fire' ? 'fire' : 'sprite', name: type, x, y, seed, o }); };
    if (m.classic) {
      this.pillars = [pillar(m, 56, 1), pillar(m, 40, 2), pillar(m, 62, 3), pillar(m, 28, 4)];
      for (let i = 0; i < 12; i++) { const a = TAU * i / 12 + .13, x = Math.cos(a) * (m.R + 4), y = Math.sin(a) * (m.R + 4), front = y > 60; d.props.push(front ? { type: 'fire', x, y } : { type: i % 3 === 0 ? 'fire' : 'pillar', x, y, cv: this.pillars[i % 4], flag: i % 3 === 1 }); }
    } else if (!field) {
      const L = ISLE_PROPS[id]; L.forEach(([t, o], i) => { const a = TAU * i / L.length + .16, y = Math.sin(a) * (m.R + 2); if (y > 30 && tallOf(t) > 24) add(t === 'altar' ? 'altar' : 'crate' === t ? 'crate' : m.carve === 'moon' ? 'rock' : m.water ? 'lotus' : 'crate', Math.cos(a) * (m.R + 4), Math.sin(a) * (m.R + 4), i, t === 'altar' ? o : { k: .6, dark: 1 }); else add(t, Math.cos(a) * (m.R + 2), y, i, o); });
    } else {
      const rnd = i => hash(i, 77, id.length * 13 + id.charCodeAt(0)), taken = [];
      // Vật cao đứng phía trước sẽ che nhân vật, nên phải lùi ra xa mép sân
      const fits = (x, y, t, gap) => { const r = Math.hypot(x, y), need = y > 0 ? tallOf(t) * 1.5 * y / r : 8; return r > m.R + need + 6 && r < FIELD - 40 && taken.every(q => Math.hypot(q[0] - x, (q[1] - y) * 1.3) > gap + q[2]); };
      for (const [t, x, y, s, o] of m.props) { add(t, x, y, s, o); taken.push([x, y, t === 'house' ? 52 : t === 'pavilion' || t === 'ribs' ? 60 : 18]); }
      const [rt, rn, ro] = m.ring; for (let i = 0; i < rn; i++) { const a = TAU * (i + .3 * rnd(i)) / rn, r = m.R + 12, x = Math.cos(a) * r, y = Math.sin(a) * r; if (taken.some(q => Math.hypot(q[0] - x, q[1] - y) < q[2] + 6)) continue; add(rt, x, y, i % 7, rt === 'fence' ? { ...ro, a: Math.round((a + Math.PI / 2) * 8 / Math.PI) * Math.PI / 8 } : ro); }
      let k = 0; for (const [t, n, o] of m.scatter) for (let i = 0, tries = 0; i < n && tries < n * 14; tries++) { const a = rnd(k++) * TAU, r = m.R + 16 + Math.sqrt(rnd(k++)) * (FIELD - m.R - 70), x = Math.cos(a) * r, y = Math.sin(a) * r, gap = tallOf(t) > 40 ? 15 : 9; if (!fits(x, y, t, gap)) continue; const w = m.ground?.(x, y, r); if (w && t !== 'lotus' && w[0]?.[0]?.[2] > w[0]?.[0]?.[0] + 40 && typeof w[0] !== 'number') continue; add(t, x, y, i % 6, o); taken.push([x, y, gap]); i++; }
    }
    d.fires = d.props.filter(p => p.type === 'fire'); d.props.sort((a, b) => a.y - b.y); return d;
  }
  ground(K) { return this.g[K] ??= this.map.kind === 'field' ? buildField(this.map, K) : buildIsle(this.map, K); }

  back(c, cam, W, H, t, view) {
    const { K } = view, tile = (im, k, dx, dy) => { const n = 384, ox = ((-cam.x * k + dx) % n + n) % n - n, oy = ((-cam.y * K * k + dy) % n + n) % n - n; for (let y = oy; y < H; y += n) for (let x = ox; x < W; x += n) c.drawImage(im, Math.round(x), Math.round(y)); };
    tile(this.far, this.map.water ? 1 : .25, t * .05, 0); if (this.near) tile(this.near, .5, t * .14, 60);
    const g = this.ground(K); c.drawImage(g.cv, Math.round(W / 2 - cam.x) - g.cx, Math.round(H / 2 - cam.y * K) - Math.round(g.cy));
    // Bóng của vật thể nằm dưới mọi nhân vật
    const X = Math.round(W / 2 - cam.x), Y = Math.round(H / 2 - cam.y * K); c.globalAlpha = .3;
    for (const p of this.props) if (p.type === 'sprite') { const s = this.spr(p, view), x = X + Math.round(p.x) - s.sx, y = Y + Math.round(p.y * K) - s.sy; if (x < W && y < H && x + s.sh.width > 0 && y + s.sh.height > 0) c.drawImage(s.sh, x, y); }
    c.globalAlpha = 1;
  }
  spr(p, view) { return p['s' + view.K] ??= sprite(p.name, p.seed, p.o, view); }
  // Các điểm sáng của map, để phần vẽ cộng quầng sáng
  lights(view) { return this.lit?.id === this.id && this.lit.K === view.K ? this.lit.list : (this.lit = { id: this.id, K: view.K, list: this.props.map(p => p.type === 'fire' ? { x: p.x, y: p.y * view.K - 18, r: 34, col: this.map.fire || '#ff8030' } : p.type === 'sprite' && this.spr(p, view).light ? (l => ({ x: p.x + l.dx, y: p.y * view.K + l.dy, r: l.r, col: l.col }))(this.spr(p, view).light) : null).filter(Boolean) }).list; }
  prop(c, p, sx, sy, t, view, W, H) {
    if (p.type === 'sprite') { const s = this.spr(p, view), x = sx - s.ox, y = sy - s.oy; if (x < W && y < H && x + s.cv.width > 0 && y + s.cv.height > 0) c.drawImage(s.cv, x, y); return; }
    if (p.type === 'pillar') {
      const h = p.cv.height - 8; c.globalAlpha = .28; c.fillStyle = '#2a1238'; for (let i = 0; i < h * .8; i += 1) c.fillRect(sx - 6 + i, sy + (i * .24 | 0), 12, 2); c.globalAlpha = 1;
      if (p.flag) for (let x = 0; x < 30; x++) { const w = Math.round(Math.sin(x * .24 - t * .07) * x * .09), len = 34 - Math.max(0, x - 22) * (x & 1 ? 1.2 : .6); c.fillStyle = Math.cos(x * .24 - t * .07) > .2 ? '#c2333f' : '#8f2038'; c.fillRect(sx + 5 + x, sy - h + 8 + w, 1, len); if (x > 8 && x < 20) { c.fillStyle = '#f0b860'; c.fillRect(sx + 5 + x, sy - h + 20 + w, 1, x === 9 || x === 19 ? 8 : 1); if (x === 14) c.fillRect(sx + 5 + x, sy - h + 14 + w, 1, 20); c.fillRect(sx + 5 + x, sy - h + 28 + w, 1, 1); } }
      c.drawImage(p.cv, sx - 11, sy - h);
    } else {
      c.fillStyle = '#2b1a30'; c.fillRect(sx - 1, sy - 13, 3, 13); c.fillRect(sx - 5, sy - 1, 11, 3); c.fillRect(sx - 6, sy - 17, 13, 4); c.fillRect(sx - 4, sy - 13, 9, 2); c.fillStyle = '#7a4a4a'; c.fillRect(sx - 6, sy - 17, 5, 1);
      for (let i = 0; i < 9; i++) { const k = (t * .05 + i * .37) % 1, x = Math.sin(i * 2.4 + t * .09) * 4 * (1 - k), s = Math.round(5 * (1 - k)); c.fillStyle = k < .3 ? '#fff0b0' : k < .6 ? '#ffb040' : '#e8502c'; c.fillRect(Math.round(sx + x - s / 2), Math.round(sy - 18 - k * 15), s, s); }
    }
  }
}
