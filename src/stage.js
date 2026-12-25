// Sân đấu: đài đá tròn trên biển mây lúc hoàng hôn. Mọi hình đều vẽ bằng mã.
import { RULES } from './moves.js';
const R = RULES.arena + 10;
export const hash = (x, y, s = 0) => { let h = (x | 0) * 374761393 + (y | 0) * 668265263 + s * 1274126177; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const smooth = t => t * t * (3 - 2 * t);
export function noise(x, y, wrap = 0, s = 0) {
  const xi = Math.floor(x), yi = Math.floor(y), u = smooth(x - xi), v = smooth(y - yi), m = a => wrap ? ((a % wrap) + wrap) % wrap : a;
  const a = hash(m(xi), m(yi), s), b = hash(m(xi + 1), m(yi), s), c = hash(m(xi), m(yi + 1), s), d = hash(m(xi + 1), m(yi + 1), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const paint = (w, h, fn) => { const c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const p = fn(x, y); if (p) { d[i] = p[0]; d[i + 1] = p[1]; d[i + 2] = p[2]; d[i + 3] = p[3] ?? 255; } } g.putImageData(im, 0, 0); return c; };
const mul = (c, k) => [Math.min(255, c[0] * k), Math.min(255, c[1] * k), Math.min(255, c[2] * k)];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + .5) / 16;

// ---------- Mặt đài ----------
const STONE = ['#6d4a5c', '#8f6262', '#b47f6b', '#d39f78', '#edc48f'].map(rgb), SEAM = rgb('#4a3048'), INK = rgb('#5b3450'), GOLD = rgb('#f3cf8a');
const TRI = [7, 3, 5, 1, 6, 2, 4, 0];   // tám quẻ, mỗi bit một vạch liền hoặc đứt

function carve(wx, wy, r, an) {
  // Vòng bát quái và thái cực khắc chìm giữa đài
  if (r < 34) {
    if (r > 31.5) return 1;
    const top = Math.hypot(wx, wy + 15.5), bot = Math.hypot(wx, wy - 15.5);
    if (top < 4.5) return 2; if (bot < 4.5) return 1;
    const dark = top < 15.5 ? false : bot < 15.5 ? true : wx > 0; return dark ? 2 : 1;
  }
  if (Math.abs(r - 40) < 1 || Math.abs(r - 78) < 1.2) return 1;
  if (r > 48 && r < 70) {
    const k = Math.round(an / (Math.PI / 4)), a = k * Math.PI / 4, u = wx * Math.cos(a) + wy * Math.sin(a), v = -wx * Math.sin(a) + wy * Math.cos(a);
    for (let b = 0; b < 3; b++) if (Math.abs(u - 53 - b * 6.5) < 1.7 && Math.abs(v) < 11) return TRI[(k + 8) % 8] >> b & 1 || Math.abs(v) > 2 ? 2 : 0;
  }
  return 0;
}
const RINGS = [0, 40, 78, 108, 138, 168, 198, R + 1], COUNT = [1, 16, 20, 28, 34, 40, 48];

export function buildGround(K) {
  const m = 6, w = R * 2 + m * 2, wall = 58, h = Math.ceil(R * 2 * K) + m * 2 + wall, cx = R + m, cy = R * K + m;
  const cv = paint(w, h, (x, y) => {
    const wx = x + .5 - cx, wy = (y + .5 - cy) / K, r = Math.hypot(wx, wy);
    if (r > R) {
      if (Math.abs(wx) > R) return null;
      const d = y - cy - Math.sqrt(R * R - wx * wx) * K;
      if (d < 0 || d > wall) return null;
      const ang = Math.asin(wx / R), col = Math.floor(ang * 26 + (Math.floor(d / 9) & 1) * .5), row = Math.floor(d / 9);
      if (d < 2) return STONE[4];
      const seam = d % 9 < 1 || ((ang * 26 + (row & 1) * .5) % 1 + 1) % 1 < .06, frag = noise(wx * .09, 3, 0, 5) * 30 + 26;
      if (d > frag) return null;
      const lum = .95 - d / wall * .62 - wx / R * .32 + (hash(col, row, 3) - .5) * .16;
      const c = STONE[seam ? 0 : hash(col, row) > .6 ? 1 : 0]; return mul([c[0] * .85, c[1] * .75, c[2] * .95], Math.max(.25, lum));
    }
    const an = Math.atan2(wy, wx); let i = 1; while (r > RINGS[i]) i++;
    const n = COUNT[i - 1], off = hash(i, 9), q = ((an / (Math.PI * 2) + 1 + off / n) % 1) * n, tile = Math.floor(q), fr = q - tile, arc = r * Math.PI * 2 / n;
    const eA = Math.min(fr, 1 - fr) * arc, eR = Math.min(r - RINGS[i - 1], RINGS[i] - r), seam = i > 1 && (eA < .75 || eR < .75);
    const g = noise(wx * .05 + 40, wy * .05 + 40) * .6 + noise(wx * .16, wy * .16, 0, 2) * .4;
    let v = 2.05 + (hash(tile, i, 1) - .5) * .9 + (g - .5) * 1.5 - (wx + wy * .6) / R * .75;    // sáng ở phía mặt trời
    const crack = Math.abs(noise(wx * .045 + 9, wy * .045, 0, 7) - .5) < .012 && noise(wx * .02, wy * .02, 0, 8) > .5;
    if (r > R - 7) v += .7; if (r > R - 8.5 && r < R - 7) return SEAM;
    if (hash(x, y, 4) > .965) v -= .8;
    let c = STONE[Math.max(0, Math.min(4, Math.floor(v + bayer(x, y) * .7)))];
    if (seam || crack) c = mul(STONE[0], .78 + g * .2); else if (i > 1 && eR < 1.8 && r - RINGS[i - 1] < 1.8 && wy > 0) c = STONE[Math.min(4, Math.max(1, Math.floor(v) + 1))];
    const k = carve(wx, wy, r, an);
    if (k === 1) c = g > .33 ? mul(GOLD, .82 + g * .2) : c; else if (k === 2) c = g > .3 ? mul(INK, .85 + g * .4) : c;
    return c;
  });
  return { cv, cx, cy };
}

// ---------- Biển mây ----------
const SKY = ['#3c2c5a', '#59386a', '#7d4a74', '#a86278', '#d0837c', '#f0ab82', '#ffd59a'].map(rgb);
function buildClouds(seed, lo, hi, cover) {
  const n = 384, W = 8;
  return paint(n, n, (x, y) => {
    let v = 0, a = .55, f = W / n, wr = W; for (let o = 0; o < 4; o++) { v += noise(x * f, y * f * 1.0, wr, seed + o) * a; a *= .5; f *= 2; wr *= 2; }
    const up = (() => { let q = 0, a = .55, f = W / n, wr = W; for (let o = 0; o < 3; o++) { q += noise((x - 5) * f, (y - 8) * f, wr, seed + o) * a; a *= .5; f *= 2; wr *= 2; } return q; })();
    if (v < cover) return null;
    const lit = (v - up) * 3.2 + (v - cover) * 1.6 + .25, k = lo + (hi - lo) * Math.max(0, Math.min(1, lit));
    return SKY[Math.max(0, Math.min(6, Math.floor(k + bayer(x, y))))];
  });
}

// ---------- Cột đá, cờ, chậu lửa ----------
function pillar(h, seed) {
  const w = 22; return paint(w, h + 8, (x, y) => {
    const cx = w / 2, cap = y < 9, base = y > h - 6, hw = cap ? 9 - (y < 2 ? 2 - y : 0) - (y > 6 ? y - 6 : 0) * .8 : base ? 9 : 6.3, dx = x + .5 - cx;
    const bot = h + Math.sqrt(Math.max(0, 1 - dx * dx / (hw * hw))) * 5; if (Math.abs(dx) > hw || y > bot) return null;
    let v = 2.5 - dx / hw * 1.9 + (noise(x * .3, y * .16, 0, seed) - .5) * 2; if (!cap && !base && (y % 14 < 1)) v -= 1.4; if (cap && y === 8 || base && y === h - 5) v -= 1.6; if (y < 1) v += 1;
    if (Math.abs(dx) > hw - 1) return mul(SEAM, .7);
    return STONE[Math.max(0, Math.min(4, Math.floor(v + bayer(x, y) * .6)))];
  });
}
export class Stage {
  constructor() {
    this.far = buildClouds(11, 0, 3, 0); this.near = buildClouds(47, 1.2, 5.2, .56);
    this.pillars = [pillar(56, 1), pillar(40, 2), pillar(62, 3), pillar(28, 4)];
    this.props = [];
    for (let i = 0; i < 12; i++) {
      const a = Math.PI * 2 * i / 12 + .13, x = Math.cos(a) * (R - 6), y = Math.sin(a) * (R - 6), front = y > 60;
      this.props.push(front ? { type: 'fire', x, y } : { type: i % 3 === 0 ? 'fire' : 'pillar', x, y, cv: this.pillars[i % 4], flag: i % 3 === 1 });
    }
    this.fires = this.props.filter(p => p.type === 'fire'); this.g = {};
  }
  ground(K) { return this.g[K] ??= buildGround(K); }

  back(c, cam, W, H, t, K) {
    const tile = (im, k, dx, dy) => { const n = 384, ox = ((-cam.x * k + dx) % n + n) % n - n, oy = ((-cam.y * K * k + dy) % n + n) % n - n; for (let y = oy; y < H; y += n) for (let x = ox; x < W; x += n) c.drawImage(im, Math.round(x), Math.round(y)); };
    tile(this.far, .25, t * .05, 0);
    tile(this.near, .5, t * .14, 60);
    const g = this.ground(K); c.drawImage(g.cv, Math.round(W / 2 - cam.x) - g.cx, Math.round(H / 2 - cam.y * K) - Math.round(g.cy));
  }
  prop(c, p, sx, sy, t) {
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
