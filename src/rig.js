// Nhân vật pixel dựng bằng khung xương 3D nhỏ rồi tô thẳng ra điểm ảnh.
// Nhờ vậy một bộ tư thế dùng được cho mọi hướng và cả hai góc nhìn.
// Hệ toạ độ của nhân vật: f = phía trước, s = bên phải, u = lên trên.
import { MOVES } from './moves.js';

const hex = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const ramp = s => s.split(' ').map(hex);   // tối, vừa, sáng, loé

export const LOOKS = {
  hero: { scale: 1, skin: ramp('#9c5a4a #d98f6c #f6c79a #ffe6c2'), hair: ramp('#141226 #23203c #3b3a63 #6a6fa0'), coat: ramp('#12313f #1b5363 #2f8590 #7fd0c2'),
    inner: ramp('#8d8796 #c9c1c2 #f3ead9 #ffffff'), pants: ramp('#191a2e #282b47 #3f4668 #5d688c'), sash: ramp('#6b1426 #b32636 #e8504a #ff9a72'), boots: ramp('#120f1c #221c2e #3a3046 #5b4c66'),
    blade: ramp('#5f7d94 #a9cbd6 #eafcff #ffffff'), line: hex('#0c0a18'), glow: '#7ff5e0' },
  rival: { scale: 1, skin: ramp('#a06052 #e0a080 #fbd4b0 #fff0d8'), hair: ramp('#2a0f1c #4a1a2a #7a3040 #b05a5a'), coat: ramp('#7a6a80 #b9a9b4 #efe2dc #ffffff'),
    inner: ramp('#5c1230 #951f40 #cf3f4e #f27a6a'), pants: ramp('#4a1230 #751c3c #a12f48 #c95a5a'), sash: ramp('#7a4a10 #c08020 #f0c040 #fff0a0'), boots: ramp('#1c1020 #33203a #51365a #75557c'),
    blade: ramp('#94707a #d6a9a9 #fff0ea #ffffff'), line: hex('#170a18'), glow: '#ff9ab0', long: true },
  boss: { scale: 1.9, skin: ramp('#1a0c14 #2c141c #48202a #7a3036'), hair: ramp('#2a0a10 #5a1018 #a02020 #f05030'), coat: ramp('#17131f #2c2636 #4a4256 #857a90'),
    inner: ramp('#3a0c14 #6e1620 #b02828 #ff6a3a'), pants: ramp('#120e1a #211b2c #362e44 #564b66'), sash: ramp('#5a2a08 #a05010 #e08a20 #ffd060'), boots: ramp('#0e0a14 #1c1624 #322a3e #554a62'),
    blade: ramp('#3a2a3a #77606e #c4a8a8 #ffe0c8'), line: hex('#07040c'), glow: '#ff5a30', armor: true },
};

// ---------- Tư thế ----------
const STAND = { h: 15, hf: 0, z: 0, lean: 1, side: 0, tw: .35, spin: 0, fall: 0, sc: 1,
  lf: 5, ls: -3.5, lu: 0, rf: -5, rs: 3.5, ru: 0,
  rhf: 3, rhs: 8, rhu: 13, lhf: 6, lhs: -5, lhu: 18, sy: .5, sp: -.45, nod: 0 };
const pose = o => ({ ...STAND, ...o });
const mix = (a, b, k) => { const o = {}; for (const n in STAND) o[n] = a[n] + (b[n] - a[n]) * k; return o; };
const D = Math.PI / 180;
// Tay phải vung kiếm: yaw là hướng tay so với phía trước (dương = bên phải)
const swing = (yaw, u = 19, reach = 10, sp = 0, o = {}) => pose({ rhf: Math.cos(yaw * D) * reach, rhs: Math.sin(yaw * D) * reach + 1.5, rhu: u, sy: yaw * D, sp, tw: yaw * D * .33, ...o });

const P = {
  guard: pose({ h: 13.5, lean: 2, tw: .1, rhf: 8, rhs: 4, rhu: 17, lhf: 9, lhs: -3, lhu: 24, sy: -1.25, sp: .55 }),
  hit: pose({ h: 13, lean: -7, hf: -1, tw: -.3, rhf: -3, rhs: 11, rhu: 15, lhf: 3, lhs: -11, lhu: 20, sy: 1.6, sp: -.5, nod: -3, lf: 7, rf: -6 }),
  stagger: pose({ h: 12, lean: 5, side: 2, tw: .5, rhf: 5, rhs: 9, rhu: 6, lhf: 6, lhs: -4, lhu: 10, sy: .9, sp: -1, nod: 4 }),
  kneel: pose({ h: 8, lean: 3, rf: -7, ru: 0, lf: 6, rhf: 9, rhs: 3, rhu: 15, lhf: 8, lhs: 1, lhu: 13, sy: 0, sp: -1.45, nod: 3 }),
  down: pose({ fall: 1, h: 15, lean: 0, rhf: 2, rhs: 13, rhu: 24, lhf: 1, lhs: -12, lhu: 22, lf: 2, ls: -5, rf: 2, rs: 4, sy: 1.5, sp: .1, tw: 0 }),
  dash: pose({ h: 11, lean: 9, lf: 9, rf: -11, ru: 3, rhf: -7, rhs: 7, rhu: 15, lhf: -4, lhs: -8, lhu: 17, sy: 2.6, sp: -.1, tw: .3, nod: -2 }),
  iai: pose({ h: 10, lean: 7, hf: -2, lf: 9, rf: -9, rhf: 2, rhs: -5, rhu: 13, lhf: 0, lhs: -7, lhu: 13, sy: -2.5, sp: -.2, tw: -.6 }),
  salute: pose({ h: 15, lean: 0, tw: 0, rhf: 7, rhs: 1, rhu: 21, lhf: 7, lhs: -1, lhu: 21, sy: 1.57, sp: -1.2, lf: 1, rf: -1 }),
  calm: pose({ lean: 0, tw: 0, lf: 1.5, rf: -1.5, rhf: 0, rhs: 7, rhu: 11, lhf: -4, lhs: -4, lhu: 13, sy: 2.4, sp: -.75 }),
};
const low = { h: 12.5, lf: 8, rf: -8, lean: 4 };
// Mỗi động tác: [khung hình, tư thế]
const KEYS = {
  l1: [[0, STAND], [4, swing(125, 21, 9, .2, { h: 14 })], [7, swing(40, 19, 12, 0, low)], [10, swing(-95, 16, 11, -.1, low)], [17, swing(-105, 16, 10, -.2, low)], [24, STAND]],
  l2: [[0, swing(-105, 16, 10, -.2, low)], [4, swing(-130, 17, 8, .1, { h: 13 })], [7, swing(-30, 19, 12, .05, low)], [10, swing(105, 22, 11, .2, low)], [17, swing(115, 22, 10, .2, low)], [24, STAND]],
  l3: [[0, swing(115, 22, 10, .2, low)], [6, pose({ ...low, rhf: -8, rhs: 6, rhu: 19, sy: 0, sp: .05, tw: .9, lean: 1 })], [9, pose({ ...low, lf: 12, rhf: 16, rhs: 1, rhu: 20, sy: 0, sp: 0, tw: -.5, lean: 7 })], [18, pose({ ...low, lf: 12, rhf: 15, rhs: 1, rhu: 20, sy: 0, sp: 0, tw: -.5, lean: 6 })], [28, STAND]],
  l4: [[0, STAND], [8, pose({ z: 6, h: 16, lean: -3, rhf: -2, rhs: 4, rhu: 35, lhf: 2, lhs: -3, lhu: 32, sy: 3.1, sp: .5, lu: 3, ru: 4 })], [12, pose({ z: 7, h: 15, lean: 2, rhf: 7, rhs: 2, rhu: 32, lhf: 6, lhs: -1, lhu: 29, sy: 0, sp: 1.1, lu: 2, ru: 5 })], [15, pose({ h: 9, lean: 9, lf: 10, rf: -9, rhf: 14, rhs: 1, rhu: 10, lhf: 11, lhs: -2, lhu: 10, sy: 0, sp: -.45 })], [29, pose({ h: 9.5, lean: 8, lf: 10, rf: -9, rhf: 13, rhs: 1, rhu: 9, lhf: 10, lhs: -2, lhu: 9, sy: 0, sp: -.45 })], [40, STAND]],
  s1: [[0, STAND], [9, swing(150, 9, 11, -.35, { h: 10, lf: 10, rf: -8, lean: 6, tw: 1.2 })], [18, swing(158, 8, 11, -.35, { h: 9, lf: 11, rf: -9, lean: 7, tw: 1.35 })], [21, swing(20, 17, 14, 0, { ...low, lf: 12 })], [24, swing(-120, 28, 11, .5, low)], [36, swing(-130, 29, 10, .6, low)], [46, STAND]],
  s2: [[0, STAND], [10, swing(110, 17, 9, 0, { h: 11, tw: 1 })], [14, swing(80, 18, 13, 0, { h: 12, spin: 0 })], [42, swing(80, 20, 14, .05, { h: 13, z: 3, spin: -Math.PI * 6 })], [50, swing(-60, 16, 12, -.2, { ...low, spin: -Math.PI * 6 })], [62, pose({ spin: -Math.PI * 6 })]],
  s3: [[0, STAND], [8, pose({ h: 15, lean: -1, rhf: 2, rhs: 5, rhu: 36, lhf: 9, lhs: 0, lhu: 22, sy: 0, sp: 1.5, tw: 0 })], [15, pose({ h: 15.5, lean: -1, rhf: 2, rhs: 4, rhu: 37, lhf: 10, lhs: 0, lhu: 23, sy: 0, sp: 1.5, tw: 0 })], [20, pose({ h: 13, lean: 4, rhf: 13, rhs: 4, rhu: 20, lhf: -4, lhs: -8, lhu: 17, sy: 0, sp: 0, tw: -.2 })], [28, pose({ h: 13.5, lean: 3, rhf: 12, rhs: 4, rhu: 19, lhf: -4, lhs: -8, lhu: 17, sy: 0, sp: 0 })], [34, STAND]],
  ult: [[0, STAND], [10, P.iai], [27, pose({ ...P.iai, h: 9, hf: -3 })], [31, swing(70, 18, 14, 0, { ...low, h: 10, lf: 13, rf: -11, lean: 9 })], [44, swing(75, 17, 13, -.1, { ...low, h: 10, lf: 12, rf: -10, lean: 8 })], [62, swing(75, 16, 12, -.3, low)], [74, STAND]],
  b1: [[0, STAND], [18, swing(140, 20, 10, .1, { h: 12, tw: 1.2 })], [31, swing(150, 20, 10, .1, { h: 11, tw: 1.35 })], [34, swing(20, 17, 13, 0, low)], [38, swing(-125, 17, 11, 0, low)], [48, swing(-140, 20, 10, .1, { h: 12, tw: -1.2 })], [59, swing(-145, 20, 10, .1, { h: 11, tw: -1.3 })], [62, swing(-10, 17, 13, 0, low)], [66, swing(120, 17, 11, 0, low)], [82, swing(125, 16, 10, -.2, low)], [96, STAND]],
  b2: [[0, STAND], [16, pose({ h: 16, lean: -4, rhf: -2, rhs: 4, rhu: 36, lhf: 1, lhs: -3, lhu: 34, sy: 3.1, sp: .4 })], [44, pose({ h: 16.5, lean: -5, rhf: -3, rhs: 4, rhu: 37, lhf: 0, lhs: -3, lhu: 35, sy: 3.1, sp: .35 })], [50, pose({ h: 8, lean: 11, lf: 10, rf: -9, rhf: 14, rhs: 1, rhu: 9, lhf: 11, lhs: -2, lhu: 9, sy: 0, sp: -.25 })], [92, pose({ h: 9, lean: 10, lf: 10, rf: -9, rhf: 13, rhs: 1, rhu: 9, lhf: 10, lhs: -2, lhu: 9, sy: 0, sp: -.25 })], [108, STAND]],
  b3: [[0, STAND], [20, pose({ h: 9, lean: 8, lf: 9, rf: -10, rhf: -8, rhs: 7, rhu: 13, sy: 0, sp: 0, tw: .9 })], [35, pose({ h: 8, lean: 9, hf: -3, lf: 9, rf: -10, rhf: -10, rhs: 7, rhu: 12, sy: 0, sp: 0, tw: 1 })], [39, pose({ h: 10, lean: 11, lf: 12, rf: -11, rhf: 14, rhs: 2, rhu: 17, sy: 0, sp: 0, tw: -.4 })], [60, pose({ h: 10, lean: 11, lf: 12, rf: -11, rhf: 14, rhs: 2, rhu: 17, sy: 0, sp: 0, tw: -.4 })], [92, STAND]],
  b4: [[0, STAND], [14, pose({ h: 11, lean: 6, rhf: 5, rhs: 3, rhu: 14, lhf: 5, lhs: -3, lhu: 14, sy: 0, sp: 1.3 })], [48, pose({ h: 10, lean: 7, rhf: 5, rhs: 3, rhu: 13, lhf: 5, lhs: -3, lhu: 13, sy: 0, sp: 1.35 })], [53, pose({ h: 16, lean: -5, rhf: 1, rhs: 14, rhu: 26, lhf: 1, lhs: -14, lhu: 26, sy: 1.5, sp: .3, nod: -3 })], [80, pose({ h: 15, lean: -3, rhf: 1, rhs: 13, rhu: 24, lhf: 1, lhs: -13, lhu: 24, sy: 1.5, sp: .2 })], [100, STAND]],
  b5: [[0, STAND], [18, pose({ h: 16, lean: -2, rhf: 1, rhs: 6, rhu: 36, lhf: 6, lhs: -8, lhu: 26, sy: 0, sp: 1.5 })], [100, pose({ h: 16, lean: -2, rhf: 1, rhs: 6, rhu: 37, lhf: 7, lhs: -9, lhu: 27, sy: 0, sp: 1.5 })], [130, STAND]],
};
function keyed(id, t) {
  const k = KEYS[id]; let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++;
  const [t0, a] = k[i], [t1, b] = k[i + 1]; let u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
  u = t1 - t0 <= 5 ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u);
  return mix(a, b, u);
}

// Trạng thái hình ảnh đi kèm mỗi đấu sĩ, tách khỏi luật trận đấu
export class Actor {
  constructor(f, look) { this.f = f; this.look = LOOKS[look]; this.phase = 0; this.cur = { ...STAND }; this.flash = 0; this.px = f.x; this.py = f.y; this.hair = null; this.tails = null; this.time = Math.random() * 100; this.tip = null; }

  update(dt = 1) {
    const f = this.f; this.time += dt;
    const vx = f.x - this.px, vy = f.y - this.py; this.px = f.x; this.py = f.y;
    const sp = Math.hypot(vx, vy); this.phase += sp * .115 / this.look.scale;
    const t = f.t; let p, k = .3;
    const breathe = Math.sin(this.time * .055);
    switch (f.st) {
      case 'attack': p = keyed(f.move, t); k = t < 3 ? .6 : 1; break;
      case 'guard': p = P.guard; k = .55; break;
      case 'dash': p = P.dash; k = .5; break;
      case 'hit': p = P.hit; k = .6; break;
      case 'stagger': case 'broken': p = mix(P.stagger, P.kneel, f.st === 'broken' ? .7 : 0); p.side += Math.sin(this.time * .12) * 1.5; k = .25; break;
      case 'thrown': p = P.hit; k = .5; break;
      case 'grab': p = t < 20 ? pose({ ...low, lhf: 13, lhs: 0, lhu: 21, rhf: -5, rhs: 8, tw: -.5 }) : pose({ ...low, lhf: 10, lhs: 8, lhu: 14, lean: 7, tw: .7 }); k = .4; break;
      case 'down': case 'ko': { p = { ...P.down, z: t < 18 ? Math.sin(t / 18 * Math.PI) * 13 : 0 }; k = .22; break; }
      case 'getup': p = P.kneel; k = .25; break;
      default: {
        const a = f.st === 'puppet' ? f.anim : 'idle';
        p = P[a] ? { ...P[a] } : { ...STAND };
        p.h += breathe * .5; p.rhu += breathe * .6; p.lhu += breathe * .5;
        if (sp > .25 && a !== 'kneel') p = this.walk(p, vx, vy, sp, a);
        k = a === 'kneel' ? .12 : .35;
      }
    }
    if (f.st === 'guard' && sp > .25) p = this.walk(p, vx, vy, sp, 'guard');
    this.cur = k >= 1 ? p : mix(this.cur, p, k);
    if (this.flash > 0) this.flash -= dt;
  }
  // Bước chân theo hướng di chuyển thật so với hướng nhìn, nên đi ngang và lùi đều đúng
  walk(p, vx, vy, sp, a) {
    const c = Math.cos(this.f.a), s = Math.sin(this.f.a), mf = (vx * c + vy * s) / sp, ms = (-vx * s + vy * c) / sp;
    const st = Math.min(1, sp / 1.5) * 8.5, ph = this.phase, L = Math.cos(ph), R = -L;
    p = { ...p };
    p.lf = mf * L * st; p.ls = -2.5 + ms * L * st * .7; p.lu = Math.max(0, -Math.sin(ph)) * 5;
    p.rf = mf * R * st; p.rs = 2.5 + ms * R * st * .7; p.ru = Math.max(0, Math.sin(ph)) * 5;
    p.h += Math.abs(Math.sin(ph)) * 1.4 - .8; p.lean += mf * 4;
    if (a !== 'guard') { p.lhf = 2 + mf * R * 6; p.rhf = -1 + mf * L * 3; p.sy = 2.2; p.sp = -.35; }
    return p;
  }

  // Trả về các đốt xương trong toạ độ thế giới
  joints() {
    const f = this.f, p = this.cur, S = this.look.scale, a = f.a + p.spin, c = Math.cos(a), s = Math.sin(a), ca = Math.cos(p.fall * 1.5), sa = Math.sin(p.fall * 1.5);
    const W = (ff, ss, u) => { const f2 = ff * ca - u * sa, u2 = Math.abs(u * ca + ff * sa) + p.fall * 4; return [f.x + (f2 * c - ss * s) * S, f.y + (f2 * s + ss * c) * S, f.z + (u2 + p.z) * S]; };
    const ct = Math.cos(p.tw), st = Math.sin(p.tw);
    const T = (ff, ss, u) => W(p.hf + ff * ct - ss * st + p.lean * (u - p.h) / 12, ff * st + ss * ct + p.side * (u - p.h) / 12, u);
    const h = p.h, ch = h + 9.5;
    const knee = (ff, ss, u, sd) => W((p.hf + ff) / 2 + 2.6, (sd + ss) / 2, (h + u) / 2 + .5);
    const elbow = (hf, hs, hu, sd) => { const x = T(0, sd * 5, ch); const y = W(hf + p.hf * .5, hs, hu); return [(x[0] + y[0]) / 2 - c * 1.5 * S - s * sd * 1.5 * S, (x[1] + y[1]) / 2 - s * 1.5 * S + c * sd * 1.5 * S, (x[2] + y[2]) / 2 - 1.8 * S]; };
    const rh = W(p.rhf + p.lean * .4, p.rhs, p.rhu + (h - 15) * .6), lh = W(p.lhf + p.lean * .4, p.lhs, p.lhu + (h - 15) * .6);
    const len = this.look.armor ? 31 : 25, cy = Math.cos(p.sp);
    const B = q => { const df = Math.cos(p.sy) * cy * q, ds = Math.sin(p.sy) * cy * q, du = Math.sin(p.sp) * q; return [rh[0] + (df * c - ds * s) * S, rh[1] + (df * s + ds * c) * S, Math.max(1, rh[2] + du * S)]; };
    this.tip = B(len);
    const headU = h + 18 , hl = p.lean * .9;
    const H = (ff, ss, u) => W(p.hf + hl + p.nod * .4 + ff, p.side * .9 + ss, headU - Math.abs(p.nod) * .3 + u);
    return { W, T, H, S, hipL: W(p.hf, -2.4, h), hipR: W(p.hf, 2.4, h), kL: knee(p.lf, p.ls, p.lu, -2.4), kR: knee(p.rf, p.rs, p.ru, 2.4),
      fL: W(p.lf, p.ls, p.lu + 1.5), fR: W(p.rf, p.rs, p.ru + 1.5), tL: W(p.lf + 3, p.ls - .5, p.lu + 1.2), tR: W(p.rf + 3, p.rs + .5, p.ru + 1.2),
      waist: T(0, 0, h + 1), chest: T(0, 0, ch - .5), sL: T(0, -5, ch), sR: T(0, 5, ch), eL: elbow(p.lhf, p.lhs, p.lhu, -1), eR: elbow(p.rhf, p.rhs, p.rhu, 1), lh, rh, grip: B(-4), guard: B(2.5), tip: this.tip, mid: B(len * .55),
      hemFL: W((p.lf + p.hf) * .55 + 1.5, p.ls * 1.1 - 1, 5.5 + p.lu * .5), hemFR: W((p.rf + p.hf) * .55 + 1.5, p.rs * 1.1 + 1, 5.5 + p.ru * .5), hemB: W(p.hf - 5, 0, 6) };
  }

  // Tóc và dải lụa: chuỗi điểm kéo theo, bị gió thổi nhẹ
  chain(name, root, n, len, wind) {
    let c = this[name];
    if (!c || Math.hypot(c[0][0] - root[0], c[0][1] - root[1]) > 60) c = this[name] = Array.from({ length: n }, (_, i) => [root[0], root[1], root[2] - i * len, root[0], root[1], root[2] - i * len]);
    c[0][0] = root[0]; c[0][1] = root[1]; c[0][2] = root[2];
    for (let i = 1; i < n; i++) {
      const q = c[i], w = Math.sin(this.time * .06 + i * .7) * .05 + .06;
      for (let k = 0; k < 3; k++) { const v = (q[k] - q[k + 3]) * .84; q[k + 3] = q[k]; q[k] += v; }
      q[0] += w * wind; q[2] -= .2;
    }
    for (let r = 0; r < 2; r++) for (let i = 1; i < n; i++) {
      const a = c[i - 1], b = c[i]; const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], d = Math.hypot(dx, dy, dz) || 1, k = len / d;
      b[0] = a[0] + dx * k; b[1] = a[1] + dy * k; b[2] = Math.max(1.5, a[2] + dz * k);
    }
    return c;
  }
}

// ---------- Tô điểm ảnh ----------
export class Raster {
  constructor(size) {
    this.w = this.h = size; this.cv = document.createElement('canvas'); this.cv.width = this.cv.height = size; this.cx = this.cv.getContext('2d');
    this.img = this.cx.createImageData(size, size); this.px = new Uint32Array(this.img.data.buffer); this.zb = new Float32Array(size * size);
    this.ox = size >> 1; this.oy = Math.round(size * .72);
  }
  clear() { this.px.fill(0); this.zb.fill(-1e9); this.x0 = this.y0 = 1e9; this.x1 = this.y1 = -1; }
  cap(a, b, ra, rb, ramp, bias = 0) {
    const { w, h, px, zb } = this, dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-6, rm = Math.max(ra, rb);
    const x0 = Math.max(1, Math.floor(Math.min(a[0], b[0]) - rm)), x1 = Math.min(w - 2, Math.ceil(Math.max(a[0], b[0]) + rm)), y0 = Math.max(1, Math.floor(Math.min(a[1], b[1]) - rm)), y1 = Math.min(h - 2, Math.ceil(Math.max(a[1], b[1]) + rm));
    if (x0 < this.x0) this.x0 = x0; if (x1 > this.x1) this.x1 = x1; if (y0 < this.y0) this.y0 = y0; if (y1 > this.y1) this.y1 = y1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x + .5 - a[0], qy = y + .5 - a[1]; let t = (qx * dx + qy * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = ra + (rb - ra) * t, ex = qx - dx * t, ey = qy - dy * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) continue;
      const nz = Math.sqrt(1 - d2 / (r * r)), z = a[2] + (b[2] - a[2]) * t + nz * r + bias, i = y * w + x;
      if (z <= zb[i]) continue;
      zb[i] = z;
      const lit = -.62 * ex / r - .5 * ey / r + .6 * nz;       // nắng từ trên bên trái
      px[i] = ramp[lit > .86 ? 3 : lit > .42 ? 2 : lit > -.05 ? 1 : 0];
    }
  }
  dot(p, col, tol = 3) { const x = Math.floor(p[0]), y = Math.floor(p[1]); if (x < 1 || y < 1 || x >= this.w - 1 || y >= this.h - 1) return; const i = y * this.w + x; if (p[2] >= this.zb[i] - tol) this.px[i] = col; }
  finish(line, flash) {
    const { w, px, zb } = this, y0 = Math.max(1, this.y0 - 1), y1 = Math.min(this.h - 2, this.y1 + 1), x0 = Math.max(1, this.x0 - 1), x1 = Math.min(w - 2, this.x1 + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * w + x;
      if (!px[i]) { if (px[i - 1] || px[i + 1] || px[i - w] || px[i + w]) add.push(i); }
      else if (zb[i - w] - zb[i] > 5 || zb[i - 1] - zb[i] > 5 || zb[i + 1] - zb[i] > 5) { const c = px[i]; add.push(-i); this.t = c; }
    }
    if (flash) for (let i = 0; i < px.length; i++) if (px[i]) px[i] = flash;
    for (const i of add) if (i > 0) px[i] = line; else if (!flash) { const c = px[-i]; px[-i] = (255 << 24 | ((c >> 16 & 255) * .55) << 16 | ((c >> 8 & 255) * .5) << 8 | (c & 255) * .5) >>> 0; }
    this.cx.putImageData(this.img, 0, 0);
  }
}

const WHITE = 0xffffffff, EYE = hex('#1a1020'), EYEB = hex('#ff7030');

// view: { K: độ nén mặt đất, Z: tỉ lệ chiều cao }
export function drawActor(ra, sh, ac, view) {
  const f = ac.f, L = ac.look, J = ac.joints(), S = J.S;
  const X = Math.round(f.x), Y = Math.round(f.y * view.K);
  const pr = p => [p[0] - X + ra.ox, p[1] * view.K - p[2] * view.Z - Y + ra.oy, p[1] * view.Z + p[2] * view.K];
  ra.clear();
  const cap = (a, b, r1, r2, rp, bias) => ra.cap(pr(a), pr(b), r1 * S, r2 * S, rp, bias);
  // chân
  cap(J.hipL, J.kL, 2.6, 2.2, L.pants); cap(J.kL, J.fL, 2.2, 1.9, L.boots); cap(J.fL, J.tL, 1.9, 1.5, L.boots);
  cap(J.hipR, J.kR, 2.6, 2.2, L.pants); cap(J.kR, J.fR, 2.2, 1.9, L.boots); cap(J.fR, J.tR, 1.9, 1.5, L.boots);
  // tà áo và thân
  cap(J.waist, J.hemB, 4, 3.6, L.coat, -1); cap(J.waist, J.hemFL, 3.8, 2.9, L.coat); cap(J.waist, J.hemFR, 3.8, 2.9, L.coat);
  cap(J.waist, J.chest, 4.1, 4.9, L.coat); cap(J.T(2.2, 0, ac.cur.h + 2), J.T(2.6, 0, ac.cur.h + 10), 2.4, 2.8, L.inner);
  cap(J.T(0, -2.4, ac.cur.h + 1.5), J.T(0, 2.4, ac.cur.h + 1.5), 3.4, 3.4, L.sash);
  // tay
  cap(J.sL, J.eL, 2.4, 2.4, L.coat); cap(J.eL, J.lh, 2.3, 3, L.coat); cap(J.lh, J.lh, 1.8, 1.8, L.skin, 2);
  cap(J.sR, J.eR, 2.4, 2.4, L.coat); cap(J.eR, J.rh, 2.3, 2.9, L.coat); cap(J.rh, J.rh, 1.8, 1.8, L.skin, 2);
  if (L.armor) { cap(J.sL, J.T(0, -8, ac.cur.h + 11), 4, 3, L.sash); cap(J.sR, J.T(0, 8, ac.cur.h + 11), 4, 3, L.sash); cap(J.T(2, -2, ac.cur.h + 6), J.T(2, 2, ac.cur.h + 6), 2.2, 2.2, L.inner, 2.5); }
  // đầu, tóc
  cap(J.chest, J.H(0, 0, -3), 2, 2, L.skin);
  cap(J.H(0, 0, 0), J.H(.4, 0, -.6), 5.6, 5.2, L.skin);
  cap(J.H(-1.6, 0, 1.5), J.H(-1.2, 0, 1.2), 5.9, 5.9, L.hair);
  if (L.armor) {
    cap(J.H(3, -3, 3.5), J.H(5, -8, 10), 1.6, .5, L.sash); cap(J.H(3, 3, 3.5), J.H(5, 8, 10), 1.6, .5, L.sash);
    cap(J.H(1.6, -2, 0), J.H(1.6, 2, 0), 4.6, 4.6, L.coat);
  } else {
    cap(J.H(3.4, -3, 3.4), J.H(4.2, -4.6, -1), 2, 1, L.hair); cap(J.H(3.4, 3, 3.4), J.H(4.2, 4.6, -1), 2, 1, L.hair); cap(J.H(3.6, -1, 4), J.H(4.6, 1, 3.2), 1.8, 1.2, L.hair);
    cap(J.H(-2.5, 0, 6.5), J.H(-3, 0, 8), 2.4, 1.8, L.hair); cap(J.H(-2.4, -1.2, 5.8), J.H(-2.4, 1.2, 5.8), 1.4, 1.4, L.sash, 1);
  }
  const hair = ac.chain('hair', J.H(-4, 0, L.armor ? 2 : 5), L.long ? 7 : 6, 3.3 * S, 1);
  for (let i = 1; i < hair.length; i++) cap(hair[i - 1], hair[i], 2.7 - i * .3, 2.4 - i * .3, L.hair);
  const tail = ac.chain('tails', J.T(-3, -2, ac.cur.h + 2), 7, 3.2 * S, 1.7);
  for (let i = 1; i < tail.length; i++) cap(tail[i - 1], tail[i], 1.3, 1.1, L.sash);
  // kiếm
  cap(J.grip, J.rh, .9, .9, L.boots, 1); 
  if (L.armor) { cap(J.guard, J.mid, 1.4, 2.5, L.blade); cap(J.mid, J.tip, 2.5, .6, L.blade); } else { cap(J.guard, J.tip, 1.15, .7, L.blade, 1); cap(J.guard, J.guard, 1.7, 1.7, L.sash, 1); }
  // mắt: chỉ vẽ khi mặt hướng về phía người xem
  const eye = (s, u) => { const p = pr(J.H(L.armor ? 6 : 5.4, s, u)); return p; };
  if (ac.cur.fall < .5) for (const s of [-2.2, 2.2]) for (let k = 0; k < (L.armor ? 1 : 2); k++) { const p = eye(s, -.2 - k); ra.dot(p, L.armor ? EYEB : EYE, 2.2 * S); if (L.armor) { p[0]++; ra.dot(p, EYEB, 2.2 * S); } }
  ra.finish(L.line, ac.flash > 0 ? WHITE : 0);

  // bóng đổ dài theo nắng chiều
  sh.clear();
  const sp = p => [p[0] + p[2] * .85 - X + sh.ox, (p[1] + p[2] * .3) * view.K - Y + sh.oy, 0], blk = [0xff000000, 0xff000000, 0xff000000, 0xff000000];
  const sc = (a, b, r1, r2) => sh.cap(sp(a), sp(b), r1 * S, r2 * S, blk);
  sc(J.hipL, J.kL, 2.4, 2); sc(J.kL, J.tL, 2, 1.6); sc(J.hipR, J.kR, 2.4, 2); sc(J.kR, J.tR, 2, 1.6); sc(J.waist, J.hemB, 3, 3); sc(J.waist, J.chest, 4, 4.4); sc(J.sL, J.lh, 2, 2); sc(J.sR, J.rh, 2, 2); sc(J.H(0, 0, 0), J.H(-1, 0, 2), 5, 5); sc(J.rh, J.tip, .8, .7); sc(J.chest, J.H(0, 0, 0), 2, 2);
  sh.cx.putImageData(sh.img, 0, 0);
  return { X, Y };
}
