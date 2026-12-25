// Hiệu ứng: vệt chém, tia lửa, vùng báo chiêu, vết rạch trên đá, số sát thương.
// Tất cả tô thẳng vào hai lớp điểm ảnh (mặt đất và trên không) rồi vẽ một lần.
import { bayer, canvas, hash } from './px.js';
import { angDiff } from './sim.js';

const C = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const pal = s => s.split(' ').map(C);
export const palette = pal;
export const PAL = {
  bang: pal('#ffffff #e8faff #90d8f4 #3c78b0'), linh: pal('#ffffff #d0fff8 #60e8f0 #2078a0'), minh: pal('#ffffff #d0f4ff #50c8ff #204c98'), go: pal('#ffffff #d0ffec #60ffd0 #20806c'),
  hero: pal('#ffffff #c8fff2 #5fe0cf #1f8593'), rival: pal('#ffffff #ffdbe0 #ff7a92 #a8264e'), boss: pal('#fff6d0 #ffb850 #ec4a24 #7a1230'),
  // năm hành
  kim: pal('#ffffff #fff0b0 #ffd050 #a87020'), moc: pal('#ffffff #d0ffb8 #68d860 #207848'), thuy: pal('#ffffff #c8f0ff #58b8ff #2060b8'), hoa: pal('#ffffff #ffe0a0 #ff8838 #b03020'), tho: pal('#ffffff #ffe4b0 #d8a050 #7a4a28'),
  blood: pal('#ffd8c8 #ff6a5c #c81830 #500818'), white: pal('#ffffff #ffffff #e8f0ff #a8b8d8'), heal: pal('#ffffff #d8ffd0 #80f0a0 #30a070'),
  gold: pal('#ffffff #fff0b0 #ffc650 #c06a20'), blue: pal('#ffffff #c0f0ff #50b8ff #2458c8'), red: pal('#ffffff #ffc0a0 #ff4030 #a01030'), dust: pal('#f6d2a4 #d9a585 #a8787a #7a5468'),
};
const DARK0 = C('#4b2c46'), LIP0 = C('#f3c795'), TRI8 = [7, 3, 5, 1, 6, 2, 4, 0];
const FONT = ['01110100011000110001100011000101110', '00100011000010000100001000010001110', '01110100010000100110010001000011111', '11110000010000101110000010000111110', '00010001100101010010111110001000010', '11111100001111000001000011000101110', '01110100001000011110100011000101110', '11111000010001000100010000100001000', '01110100011000101110100011000101110', '01110100011000101111000010000101110'];

export class Layer {
  constructor() { this.cv = canvas(1, 1); this.dirty = false; }
  size(w, h) { this.w = w; this.h = h; this.cv.width = w; this.cv.height = h; this.cx = this.cv.getContext('2d'); this.img = this.cx.createImageData(w, h); this.px = new Uint32Array(this.img.data.buffer); }
  begin() { if (this.dirty) this.px.fill(0); this.was = this.dirty; this.dirty = false; }
  set(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.px[y * this.w + x] = c; this.dirty = true; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.set(x + i, y + j, c); }
  flush(ctx) { if (!this.dirty && !this.was) return; this.cx.putImageData(this.img, 0, 0); if (this.dirty) ctx.drawImage(this.cv, 0, 0); }
}

export class Fx {
  constructor() { this.g = new Layer(); this.a = new Layer(); this.list = []; this.parts = []; this.scars = []; this.nums = []; this.lights = []; this.t = 0; this.setMap(null); }
  // Màu vết rạch và bụi theo mặt đất của từng map
  setMap(m) { this.dark = m?.scar ? C(m.scar[0]) : DARK0; this.lip = m?.scar ? C(m.scar[1]) : LIP0; this.dustPal = m?.dust ? pal(m.dust) : PAL.dust; }
  size(w, h) { this.g.size(w, h); this.a.size(w, h); }
  clear() { this.list = []; this.parts = []; this.nums = []; this.scars = []; this.lights = []; }

  arc(x, y, z, a, half, r, w, dir, p, life = 11) { this.list.push({ k: 'arc', x, y, z, a, half, r, w, dir, p, t: 0, life }); }
  streak(x, y, z, a, len, w, p, life = 9) { this.list.push({ k: 'streak', x, y, z, a, len, w, p, t: 0, life }); }
  ring(x, y, z, r0, r1, w, p, life = 16) { this.list.push({ k: 'ring', x, y, z, r0, r1, w, p, t: 0, life }); }
  column(x, y, p, life = 20, w = 9) { this.list.push({ k: 'col', x, y, p, t: 0, life, w }); }
  bolt(x, y, p) { this.list.push({ k: 'bolt', x, y, p, t: 0, life: 14, s: Math.random() * 999 | 0 }); }
  star(x, y, z, r, p, life = 7) { this.list.push({ k: 'star', x, y, z, r, p, t: 0, life }); }
  light(x, y, z, r, col, life) { this.lights.push({ x, y, z, r, col, t: 0, life }); }
  num(x, y, z, n, c, big) { this.nums.push({ x: x + (Math.random() - .5) * 12, y, z, n: String(n), c, big, t: 0 }); }

  sparks(x, y, z, a, n, p, sp = 3, spread = 1) {
    if (this.parts.length > 420) return;
    for (let i = 0; i < n; i++) { const b = a + (Math.random() - .5) * 2 * spread, v = sp * (.35 + Math.random() * .9); this.parts.push({ x, y, z, vx: Math.cos(b) * v, vy: Math.sin(b) * v, vz: (Math.random() - .25) * sp * .8, g: .12, t: 0, life: 12 + Math.random() * 18, p, k: 'spark' }); }
  }
  dust(x, y, n, sp = 1, a = null, p = this.dustPal) {
    if (this.parts.length > 420) return;
    for (let i = 0; i < n; i++) { const b = a === null ? Math.random() * 6.3 : a + (Math.random() - .5) * 1.4, v = sp * (.4 + Math.random()); this.parts.push({ x, y, z: 1 + Math.random() * 3, vx: Math.cos(b) * v, vy: Math.sin(b) * v, vz: .25 + Math.random() * .5, g: .008, t: 0, life: 16 + Math.random() * 18, p, k: 'puff', s: 2 + Math.random() * 3 }); }
  }
  ember(x, y, z, p, vz = .5) { if (this.parts.length < 420) this.parts.push({ x, y, z, vx: (Math.random() - .5) * .5, vy: (Math.random() - .5) * .3, vz: vz * (.5 + Math.random()), g: -.002, t: 0, life: 40 + Math.random() * 50, p, k: 'ember' }); }

  // Hạt trôi theo thời tiết của map: tuyết, cánh hoa, lá, đom đóm, ma trơi
  mote(k, x, y, z, p) { if (this.parts.length < 420) this.parts.push({ x, y, z, vx: k === 'fly' ? 0 : .35 + Math.random() * .5, vy: 0, vz: k === 'snow' ? -.5 - Math.random() * .3 : k === 'fly' || k === 'wisp' ? .12 : -.38, g: 0, t: 0, life: 90 + Math.random() * 90, p, k: 'mote', w: k, s: Math.random() * 9 }); }

  // Vết rạch trên mặt đài: danh sách điểm tính sẵn, mờ dần theo mẫu rải hạt
  scarArc(x, y, a, half, r, w, K) {
    const pts = []; const R = r + 2;
    for (let sy = -Math.ceil(R * K); sy <= R * K; sy++) for (let sx = -R | 0; sx <= R; sx++) {
      const dx = sx, dy = sy / K, d = Math.hypot(dx, dy), u = angDiff(Math.atan2(dy, dx), a) / half; if (Math.abs(u) > 1) continue;
      const th = w * Math.pow(1 - u * u, .7) * (.7 + hash(sx >> 1, sy >> 1, 5) * .5), v = (r - d) / th; if (v < 0 || v > 1) continue;
      pts.push(sx, sy, v < .3 ? 2 : 0);
    }
    this.pushScar(x, y, pts, K);
  }
  scarLine(x, y, a, len, w, K) {
    const pts = [], c = Math.cos(a), s = Math.sin(a), n = Math.ceil(len);
    for (let sy = -n; sy <= n; sy++) for (let sx = -n; sx <= n; sx++) { const dx = sx, dy = sy / K, u = (dx * c + dy * s) / len * 2, v = -dx * s + dy * c; if (Math.abs(u) > 1) continue; const th = w * (1 - u * u) * (.6 + hash(sx >> 1, sy >> 1, 6) * .6); if (Math.abs(v) > th) continue; pts.push(sx, sy, v > th * .4 ? 2 : 0); }
    this.pushScar(x, y, pts, K);
  }
  scarCrater(x, y, r, K) {
    const pts = [];
    for (let sy = -Math.ceil(r * K); sy <= r * K; sy++) for (let sx = -r | 0; sx <= r; sx++) { const dy = sy / K, d = Math.hypot(sx, dy), an = Math.atan2(dy, sx), rays = Math.abs(((an * 1.75 + hash(Math.floor(an * 1.75 + 20), 3, r | 0) * .5) % 1 + 1) % 1 - .5); if (d < r * .34 * (.8 + hash(sx >> 1, sy >> 1) * .4) || d < r * (.7 + hash(Math.floor(an * 1.75 + 20), 1) * .3) && rays * d < 1.3) pts.push(sx, sy, sy < 0 && d > r * .26 || hash(sx, sy) > .85 ? 2 : 0); }
    this.pushScar(x, y, pts, K);
  }
  pushScar(x, y, pts, K) { this.scars.push({ x, y, pts: Int16Array.from(pts), t: 0, K }); if (this.scars.length > 14) this.scars.shift(); }

  update() {
    this.t++;
    const age = l => { for (const q of l) q.t++; };
    age(this.list); age(this.nums); age(this.scars); age(this.lights);
    this.list = this.list.filter(q => q.t < q.life); this.nums = this.nums.filter(q => q.t < 46); this.scars = this.scars.filter(q => q.t < 520); this.lights = this.lights.filter(q => q.t < q.life);
    for (const p of this.parts) { p.t++; p.x += p.vx; p.y += p.vy; p.z += p.vz; p.vz -= p.g; if (p.k === 'mote') { p.x += Math.sin(p.t * .05 + p.s) * (p.w === 'fly' ? .5 : .3); if (p.z <= 0) p.t = Math.max(p.t, p.life - 14); } else { p.vx *= .93; p.vy *= .93; } if (p.z < 0) { p.z = 0; p.vz *= -.4; } }
    this.parts = this.parts.filter(p => p.t < p.life);
  }

  // v: { ox, oy, K, Z } để đổi toạ độ thế giới sang màn hình
  drawGround(v, w, meSide, palOf) {
    const L = this.g, zones = w.zones; L.begin(); const DARK = this.dark, LIP = this.lip;
    for (const s of this.scars) { if (s.K !== v.K) continue; const f = s.t > 400 ? (s.t - 400) / 120 : 0, X = Math.round(v.ox + s.x), Y = Math.round(v.oy + s.y * v.K), hot = s.t < 24, P = s.pts; for (let i = 0; i < P.length; i += 3) { const x = X + P[i], y = Y + P[i + 1]; if (f && bayer(x, y) < f) continue; L.set(x, y, P[i + 2] ? LIP : hot && hash(P[i], P[i + 1], s.t >> 2) > s.t / 24 ? 0xffd0f0ff : DARK); } }
    // Bóng của đạn, giúp đoán hướng bay
    for (const q of w.shots) { const X = v.ox + q.x, Y = v.oy + q.y * v.K, r = q.h.r * .8; for (let y = -r * .6 | 0; y <= r * .6; y++) for (let x = -r | 0; x <= r; x++) if (x * x + y * y * 2.8 < r * r && bayer(Math.round(X + x), Math.round(Y + y)) < .55) L.set(X + x, Y + y, 0xff20101c); }
    for (const q of w.waves) this.waveRing(L, v, q, q.f.side === meSide ? palOf(q.f) : q.h.kind === 'red' ? PAL.red : PAL.blue);
    for (const q of zones) {
      if (q.z.dur && q.hot) { this.field(L, v, q, q.f.side === meSide ? palOf(q.f) : q.z.kind === 'red' ? PAL.red : PAL.blue); continue; }
      const mine = q.f.side === meSide, p = mine ? palOf(q.f) : q.z.kind === 'red' ? PAL.red : PAL.blue, k = Math.min(1, q.t / q.z.delay), X = v.ox + q.x, Y = v.oy + q.y * v.K, r = q.r;
      for (let y = Math.floor(-r * v.K); y <= r * v.K; y++) for (let x = Math.floor(-r); x <= r; x++) {
        const d = Math.hypot(x, y / v.K); if (d > r) continue; const px = Math.round(X + x), py = Math.round(Y + y);
        if (d > r - 2) { if (mine || (Math.atan2(y / v.K, x) * r / 7 + this.t * .06 & 1) || k > .85) L.set(px, py, p[k > .85 && this.t & 2 ? 0 : 2]); }
        else if (d < r * k) { if (d > r * k - 2.5) L.set(px, py, p[1]); else if (bayer(px, py) < .34 + (k > .8 ? .2 : 0)) L.set(px, py, p[2]); }
        else if (bayer(px, py) < .13) L.set(px, py, p[3]);
      }
    }
  }

  waveRing(L, v, q, p) {
    const r = q.rad, w = q.h.kind === 'red' ? 7 : 5; for (let y = Math.floor(-r * v.K); y <= r * v.K; y++) for (let x = Math.floor(-r); x <= r; x++) { const d = r - Math.hypot(x, y / v.K); if (d < 0 || d > w * 3) continue; const px = Math.round(v.ox + q.x + x), py = Math.round(v.oy + q.y * v.K + y); if (d < w) L.set(px, py, p[d < 1.5 ? 1 : d < w * .5 ? 0 : 2]); else if (bayer(px, py) < .4 * (1 - (d - w) / (w * 2))) L.set(px, py, p[2]); }
  }
  // Trận pháp đang chạy: lốc xoáy, dung nham, vòng bát quái, ấn giam
  field(L, v, q, p) {
    const X = v.ox + q.x, Y = v.oy + q.y * v.K, r = q.r, t = q.t, fx = q.z.fx, left = q.z.delay + q.z.dur - q.t, fade = left < 24 ? left / 24 : 1;
    for (let y = Math.floor(-r * v.K); y <= r * v.K; y++) for (let x = Math.floor(-r); x <= r; x++) {
      const wy = y / v.K, d = Math.hypot(x, wy); if (d > r) continue; const px = Math.round(X + x), py = Math.round(Y + y), a = Math.atan2(wy, x); if (bayer(px, py) > fade) continue;
      let c = 0;
      if (fx === 'cyclone') { const s = Math.sin(a * 2 + d * .16 + t * .32); if (s > .72) c = p[1]; else if (s > .35 && bayer(px, py) < .5) c = p[2]; else if (bayer(px, py) < .12) c = p[3]; }
      else if (fx === 'lava') { const n = Math.sin(x * .21 + t * .05) + Math.sin(wy * .24 - t * .04) + Math.sin((x + wy) * .13 + t * .03); c = d > r - 3 ? p[3] : n > 1.1 ? 0xffb0f0ff : n > .2 ? 0xff40b0ff : n > -.8 ? 0xff2060e8 : 0xff1828a0; }
      else if (fx === 'bagua') {
        if (d > r - 2 || Math.abs(d - r * .62) < 1) c = p[1];
        else if (d < r * .24) { if (d > r * .24 - 1.6) c = p[1]; else { const k = a + t * .02, X1 = Math.cos(k) * d, Y1 = Math.sin(k) * d, h = r * .12, up = Math.hypot(X1, Y1 + h) < h, dn = Math.hypot(X1, Y1 - h) < h; c = (up ? false : dn ? true : X1 > 0) ? p[0] : p[3]; } }
        else { const k = (a + t * .008) / (Math.PI / 4), i = Math.round(k), da = (k - i) * Math.PI / 4, u = d * Math.cos(da) - r * .7, s = d * Math.sin(da), b = Math.floor(u / 5); if (b >= 0 && b < 3 && u % 5 < 2.6 && Math.abs(s) < 8 && (TRI8[(i % 8 + 8) % 8] >> b & 1 || Math.abs(s) > 1.6)) c = p[0]; else if (bayer(px, py) < .1) c = p[2]; }
      } else { const sp = Math.abs(((a / Math.PI * 3 + t * .012) % 1 + 1) % 1 - .5) * d; if (d > r - 2 || Math.abs(d - r * .72) < 1) c = p[1]; else if (sp < 1 && d > r * .2) c = p[2]; else if (bayer(px, py) < .16) c = p[3]; }
      if (c) L.set(px, py, c);
    }
  }
  // Đạn bay
  shots(v, w, meSide, palOf) {
    const L = this.a;
    for (const q of w.shots) {
      const p = q.f.side === meSide || q.h.kind === 'normal' ? palOf(q.f) : PAL.blue, x = v.ox + q.x, y = v.oy + q.y * v.K - 17 * v.Z, c = Math.cos(q.a), s = Math.sin(q.a) * v.K, r = q.h.r, k = q.h.look;
      if (k === 'orb') { for (let j = -r | 0; j <= r; j++) for (let i = -r | 0; i <= r; i++) { const d = Math.hypot(i, j) / r; if (d > 1) continue; const n = Math.sin(i * .5 + q.t * .3) + Math.cos(j * .6 - q.t * .24); L.set(x + i, y + j, d < .42 ? p[0] : d < .7 ? p[n > .4 ? 0 : 1] : d < .9 ? p[2] : p[3]); } }
      else if (k === 'blade') { for (let u = -1; u <= 1; u += .06) { const bend = (1 - u * u) * r * .9, wd = (1 - u * u) * 4; for (let o = 0; o < wd; o++) L.set(x + c * (bend - o) - s / v.K * u * r * 1.3, y + s * (bend - o) + c * v.K * u * r * 1.3, p[o < 1 ? 0 : o < 2.4 ? 1 : 2]); } }
      else if (k === 'sword' || k === 'dart' || k === 'ice') { const n = k === 'sword' ? 15 : k === 'ice' ? 9 : 8; for (let i = -n; i <= n; i += .7) { const wd = k === 'ice' ? 2.6 * (1 - Math.abs(i) / n) : i > n * .5 ? 1.3 * (1 - (i - n * .5) / (n * .5)) : 1.3; for (let o = -wd; o <= wd; o += .8) L.set(x + c * i - s * o, y + s * i + c * o, k === 'ice' ? p[o < 0 ? 0 : 1] : o < 0 ? 0xffffffff : p[1]); } if (k === 'sword') for (let o = -4; o <= 4; o++) L.set(x - c * n * .45 - s * o, y - s * n * .45 + c * o, p[2]); }
      else if (k === 'note') { const b = Math.sin(q.t * .2 + q.a * 3) * 2; L.rect(x - 3, y + 1 + b, 4, 3, p[1]); L.rect(x, y - 7 + b, 1, 9, p[0]); L.rect(x + 1, y - 7 + b, 3, 2, p[0]); L.set(x + 3, y - 5 + b, p[1]); }
      else if (k === 'axe') { const a = q.t * .42; for (let i = -r; i <= r; i += .7) for (let o = -1; o <= 1; o += .8) L.set(x + Math.cos(a) * i - Math.sin(a) * o, y + (Math.sin(a) * i + Math.cos(a) * o) * .8, 0xff486a9c); for (let u = -.7; u < .7; u += .04) for (let d = r * .45; d < r; d += .8) L.set(x + Math.cos(a + u) * d, y + Math.sin(a + u) * d * .8, d > r - 3 ? 0xffffffff : 0xffb8a8a0); }
      if (q.t % 2 === 0) this.parts.length < 380 && this.parts.push({ x: q.x, y: q.y, z: 17 + (Math.random() - .5) * r, vx: -Math.cos(q.a) * .5, vy: -Math.sin(q.a) * .5, vz: 0, g: 0, t: 0, life: 12, p, k: 'ember' });
    }
  }
  // Bong bóng khiên quanh người
  bubble(v, x, y, p, k) { const L = this.a, X = v.ox + x, Y = v.oy + y * v.K - 20 * v.Z; for (let j = -27; j <= 27; j++) for (let i = -21; i <= 21; i++) { const d = Math.hypot(i / 21, j / 27); if (d > 1 || d < .86) continue; const px = Math.round(X + i), py = Math.round(Y + j); if (d > .94 && bayer(px, py) < .35 + k * .6) L.set(px, py, p[i + j < -14 ? 0 : 1]); else if (bayer(px, py) < .2 * k) L.set(px, py, p[2]); } }
  // Dấu chấm than trên đầu người hoặc vật có thể nói chuyện
  mark(v, x, y, z, done, go) { const L = this.a, X = Math.round(v.ox + x), Y = Math.round(v.oy + y * v.K - z * v.Z + Math.sin(this.t * .1) * 2), E = C('#1a0a1c'), c = C(go ? '#5fe0cf' : done ? '#a890a0' : '#ffc650'); L.rect(X - 2, Y - 11, 5, 13, E); L.rect(X - 1, Y - 10, 3, 7, c); L.rect(X - 1, Y - 1, 3, 2, c); }

  drawAir(v) {
    const L = this.a, K = v.K, Z = v.Z; L.begin();
    const SX = x => v.ox + x, SY = (y, z) => v.oy + y * K - z * Z;
    for (const p of this.parts) {
      const x = SX(p.x), y = SY(p.y, p.z), k = p.t / p.life;
      if (p.k === 'spark') { const c = p.p[Math.min(3, k * 4 | 0)], n = k < .5 ? 3 : 2; for (let i = 0; i < n; i++) L.set(x - p.vx * i * .5, y - (p.vy * K - p.vz * Z) * i * .5, c); }
      else if (p.k === 'puff') { const r = p.s * (k < .3 ? .6 + k * 1.4 : 1.02 - (k - .3)); for (let j = -r | 0; j <= r; j++) for (let i = -r | 0; i <= r; i++) if (i * i + j * j <= r * r) if (k < .5 || bayer(x + i, y + j) > (k - .5) * 2) L.set(x + i, y + j, p.p[j < -r * .2 ? 0 : i + j > r * .7 ? 2 : 1]); }
      else if (p.k === 'mote') { const f = k > .85 || p.t < 8; if (f && this.t & 1) continue; const c = p.p[(p.s | 0) % 2 ? 1 : 2]; if (p.w === 'fly' || p.w === 'wisp') { if (Math.sin(p.t * .12 + p.s) > -.3) { L.set(x, y, p.p[0]); L.set(x + 1, y, c); L.set(x - 1, y, c); L.set(x, y - 1, c); L.set(x, y + 1, c); } } else { L.set(x, y, c); if (p.s > 4) L.set(x + 1, y, c); if (p.w !== 'snow' && Math.sin(p.t * .15 + p.s) > 0) L.set(x + 1, y + 1, p.p[2]); } }
      else if (k < .7 || this.t & 2) { L.set(x, y, p.p[1 + (k * 3 | 0)]); if (k < .4) L.set(x + 1, y, p.p[2]); }
    }
    for (const q of this.list) {
      const x = SX(q.x), y = SY(q.y, q.z || 0), k = q.t / q.life, p = q.p;
      if (q.k === 'arc') {
        const head = Math.min(1, (q.t + 1) / 3), tail = Math.max(0, (q.t - 2) / (q.life - 2)), full = q.half > 3, r = q.r;
        for (let j = -Math.ceil(r * K); j <= r * K; j++) for (let i = -r | 0; i <= r; i++) {
          const dy = j / K, d = Math.hypot(i, dy); if (d > r || d < r - q.w - 1) continue;
          let u = (angDiff(Math.atan2(dy, i), q.a) * q.dir / q.half + 1) / 2; if (u < 0 || u > 1) continue;
          if (full) u = (u + q.t * .09) % 1;
          if (u > head || u < tail * .85) continue;
          const uu = (u - tail * .85) / (head - tail * .85), th = q.w * Math.pow(Math.sin(Math.PI * Math.min(1, uu * .82 + .1)), .8) * (1 - k * .55), g = (r - d) / th; if (g > 1) continue;
          if (g > .55 && hash(i >> 1, j, q.t) < k * 1.1) continue;
          L.set(x + i, y + j, p[g < .1 ? 1 : g < .42 ? 0 : g < .68 ? 1 : g < .86 ? 2 : 3]);
        }
      } else if (q.k === 'streak') {
        const c = Math.cos(q.a), s = Math.sin(q.a), n = q.len, w = q.w * (1 - k); for (let i = n * k * .8; i < n; i += .5) { const e = Math.sin(Math.PI * i / n) * w; for (let j = -e; j <= e; j += .7) { const m = Math.abs(j) / (e + .01); L.set(x + c * i - s * j, y + (s * i + c * j) * K, p[m < .4 ? 0 : m < .7 ? 1 : 2]); } }
      } else if (q.k === 'ring') {
        const r = q.r0 + (q.r1 - q.r0) * (1 - (1 - k) * (1 - k)), w = q.w * (1 - k) + .8; for (let j = Math.floor(-r * K); j <= r * K; j++) for (let i = Math.floor(-r); i <= r; i++) { const d = r - Math.hypot(i, j / K); if (d < 0 || d > w) continue; if (hash(i >> 1, j >> 1, q.t >> 1) < k * .7) continue; L.set(x + i, y + j, p[d < w * .3 ? 1 : d < w * .6 ? 0 : 2]); }
      } else if (q.k === 'col') {
        const w = q.w * (k < .2 ? 1 : 1 - (k - .2) / .8), fall = Math.min(1, (q.t + 1) / 3); for (let j = 0; j < 260; j++) { const yy = y - 260 * (1 - fall) - j; for (let i = -w; i <= w; i++) { const m = Math.abs(i) / (w + .01); if (hash(i | 0, (j + q.t * 9) >> 3) < k * .8 && m > .3) continue; L.set(x + i, yy, p[m < .35 ? 0 : m < .65 ? 1 : 2]); } }
      } else if (q.k === 'bolt') {
        let bx = x; const s = q.s + (q.t >> 2); for (let j = 0; j < 260; j++) { if (j % 7 === 0) bx += (hash(j, s) - .5) * 15 + (x - bx) * (j < 20 ? .5 : 0); const w = k < .3 ? 2 : k < .7 ? 1 : 0; if (k > .5 && hash(j >> 2, s) < k) continue; for (let i = -w - 1; i <= w + 1; i++) L.set(bx + i, y - j, p[Math.abs(i) > w ? 2 : 0]); }
      } else if (q.k === 'star') {
        const r = q.r * (1 - k * .5); for (let d = 0; d < 4; d++) { const a = d * Math.PI / 4 + .25, l = d & 1 ? r * .5 : r; for (let i = -l; i <= l; i += .6) { const w = (1 - Math.abs(i) / l) * 2.2 * (1 - k); for (let j = -w; j <= w; j++) L.set(x + Math.cos(a) * i - Math.sin(a) * j, y + Math.sin(a) * i + Math.cos(a) * j, p[Math.abs(i) < l * .4 ? 0 : 1]); } }
      }
    }
    const EDGE = C('#1a0a1c');
    for (const n of this.nums) {
      const s = n.big ? 2 : 1, w = n.n.length * 6 * s, up = 26 * (1 - Math.pow(1 - Math.min(1, n.t / 22), 3)); if (n.t > 34 && n.t & 1) continue;
      const x0 = SX(n.x) - w / 2 | 0, y0 = SY(n.y, n.z) - up - 7 * s | 0;
      for (const pass of [0, 1]) for (let d = 0; d < n.n.length; d++) { const f = FONT[+n.n[d]]; for (let i = 0; i < 35; i++) if (f[i] === '1') { const x = x0 + (d * 6 + i % 5) * s, y = y0 + (i / 5 | 0) * s; if (pass) L.rect(x, y, s, s, n.t < 4 ? 0xffffffff : n.c); else L.rect(x - 1, y - 1, s + 2, s + 2, EDGE); } }
    }
  }

  // Dấu báo chiêu trên đầu đối thủ: xanh hình khiên (đỡ được), đỏ hình tam giác (phải né).
  // Vòng tròn khép lại đúng lúc đòn chạm.
  tell(v, x, y, z, kind, k) {
    const L = this.a, X = Math.round(v.ox + x), Y = Math.round(v.oy + y * v.K - z * v.Z), p = kind === 'red' ? PAL.red : PAL.blue, E = C('#1a0a1c');
    const G = kind === 'red' ? ['...#...', '...#...', '..#o#..', '..#o#..', '.##o##.', '.#####.', '###o###', '#######'] : ['#######', '#ooo###', '#oo####', '#o#####', '.#####.', '.#####.', '..###..', '...#...'];
    G.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) L.set(X - 3 + i + a, Y - 4 + j + b, E); }));
    G.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') L.set(X - 3 + i, Y - 4 + j, c === 'o' ? p[0] : p[2]); }));
    const r = 7 + 17 * (1 - k); for (let a = 0; a < 6.283; a += .7 / r) { L.set(X + Math.cos(a) * r, Y + Math.sin(a) * r, k > .75 ? p[0] : p[1]); if (k > .75) L.set(X + Math.cos(a) * (r + 1), Y + Math.sin(a) * (r + 1), p[2]); }
  }
}
export const color = C;
