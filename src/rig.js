// Nhân vật pixel dựng bằng khung xương 3D nhỏ rồi tô thẳng ra điểm ảnh.
// Nhờ vậy một bộ tư thế dùng được cho mọi hướng và cả hai góc nhìn.
// Hệ toạ độ của nhân vật: f = phía trước, s = bên phải, u = lên trên.
import { MOVES } from './moves.js';
import { hex } from './look.js';
import { faceTex, N as FACE_N } from './face.js';

// ---------- Tư thế ----------
const STAND = { h: 15, hf: 0, z: 0, lean: 1, side: 0, tw: .35, spin: 0, fall: 0, sc: 1,
  lf: 5, ls: -3.5, lu: 0, rf: -5, rs: 3.5, ru: 0,
  rhf: 3, rhs: 8, rhu: 13, lhf: 6, lhs: -5, lhu: 18, sy: .5, sp: -.45, ly: -.5, lp: -.45, nod: 0 };   // sy, sp: hướng vũ khí tay phải; ly, lp: tay trái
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
// Khuôn động tác theo tên anim. T là khung chạm đòn, E là khung kết thúc, nên một khuôn dùng cho mọi tốc độ.
const crouch = pose({ h: 9, lean: 5, lf: 8, rf: -8, rhf: 2, rhs: 9, rhu: 12, lhf: 2, lhs: -9, lhu: 12 });
const palms = pose({ ...low, lf: 11, rhf: 15, rhs: 3, rhu: 22, lhf: 15, lhs: -3, lhu: 22, lean: 6, tw: 0, sy: 1.57, sp: .9, ly: -1.57, lp: .9 });
const chestHands = pose({ h: 14, lean: 0, tw: 0, lf: 2, rf: -2, rhf: 7, rhs: 2, rhu: 21, lhf: 7, lhs: -2, lhu: 20, sy: 1.57, sp: 1.1, ly: -1.57, lp: 1.1, nod: 1 });
const wide = pose({ h: 14, lean: -5, lf: 6, rf: -6, ls: -6, rs: 6, rhf: 1, rhs: 14, rhu: 24, lhf: 1, lhs: -14, lhu: 24, sy: 1.5, sp: .5, ly: -1.5, lp: .5, nod: -3 });
const fist = (sd, r) => sd > 0 ? pose({ ...low, lf: 11, rhf: r, rhs: 1, rhu: 21, lhf: 3, lhs: -6, lhu: 19, tw: -.7, lean: 7, sy: 0, sp: 0 }) : pose({ ...low, rf: 9, lf: -8, lhf: r, lhs: -1, lhu: 21, rhf: 3, rhs: 6, rhu: 19, tw: .7, lean: 7, sy: .3, sp: .6, ly: 0, lp: 0 });
const strike = (w, h, f, k = .45) => (T, E) => [[0, STAND], [T * k, w], [T - 2, w], [T, h], [T + 3, f], [T + (E - T) * .5, f], [E, STAND]];
const TPL = {
  slashR: strike(swing(135, 22, 9, .25, { h: 13 }), swing(35, 19, 13, 0, low), swing(-100, 16, 11, -.1, low)),
  slashL: strike(swing(-135, 18, 8, .1, { h: 13 }), swing(-30, 19, 13, .05, low), swing(110, 22, 11, .2, low)),
  smash: (T, E) => [[0, STAND], [T * .6, pose({ z: 3, h: 16, lean: -4, rhf: -3, rhs: 4, rhu: 35, lhf: 0, lhs: -2, lhu: 33, sy: 3.1, sp: .5 })], [T - 3, pose({ z: 6, h: 15, lean: 0, rhf: 5, rhs: 2, rhu: 34, lhf: 4, lhs: -1, lhu: 31, sy: 0, sp: 1.3, lu: 3 })], [T, pose({ h: 9, lean: 9, lf: 10, rf: -9, rhf: 14, rhs: 1, rhu: 11, lhf: 11, lhs: -2, lhu: 11, sy: 0, sp: -.4 })], [T + (E - T) * .5, pose({ h: 9.5, lean: 8, lf: 10, rf: -9, rhf: 13, rhs: 1, rhu: 9, lhf: 10, lhs: -2, lhu: 9, sy: 0, sp: -.45 })], [E, STAND]],
  thrust: strike(pose({ ...low, rhf: -8, rhs: 6, rhu: 19, sy: 0, sp: .03, tw: .9, lean: 1 }), pose({ ...low, lf: 12, rhf: 16, rhs: 1, rhu: 20, sy: 0, sp: 0, tw: -.5, lean: 7 }), pose({ ...low, lf: 12, rhf: 14, rhs: 1, rhu: 20, sy: 0, sp: 0, tw: -.5, lean: 6 })),
  leap: (T, E) => [[0, STAND], [T * .22, crouch], [T * .6, pose({ z: 26, h: 15, lean: -4, rhf: -3, rhs: 4, rhu: 35, lhf: 0, lhs: -2, lhu: 33, sy: 3.1, sp: .4, lu: 5, ru: 3 })], [T - 4, pose({ z: 16, h: 14, lean: 4, rhf: 7, rhs: 2, rhu: 33, lhf: 6, lhs: -1, lhu: 30, sy: 0, sp: 1.2, lu: 3, ru: 6 })], [T, pose({ h: 8, lean: 10, lf: 11, rf: -9, rhf: 14, rhs: 1, rhu: 9, lhf: 11, lhs: -2, lhu: 9, sy: 0, sp: -.35 })], [T + (E - T) * .55, pose({ h: 8.5, lean: 9, lf: 11, rf: -9, rhf: 13, rhs: 1, rhu: 9, lhf: 10, lhs: -2, lhu: 9, sy: 0, sp: -.4 })], [E, STAND]],
  spin: (T, E, L) => { const n = Math.max(1, Math.round((L - T + 8) / 10)), sp = -Math.PI * 2 * n; return [[0, STAND], [T - 6, swing(110, 17, 9, 0, { h: 11, tw: 1 })], [T - 3, swing(80, 18, 13, 0, { h: 12 })], [L + 5, swing(80, 20, 14, .05, { h: 13, z: 3, spin: sp })], [L + 12, swing(-60, 16, 12, -.2, { ...low, spin: sp })], [E, pose({ spin: sp })]]; },
  spinS: (T, E) => [[0, STAND], [T * .4, swing(110, 17, 9, 0, { h: 11, tw: 1 })], [T + 4, swing(80, 20, 13, .05, { h: 13, z: 3, spin: -Math.PI * 2 })], [T + 10, swing(-60, 16, 12, -.2, { ...low, spin: -Math.PI * 2 })], [E, pose({ spin: -Math.PI * 2 })]],
  dualR: strike(swing(120, 22, 9, .3, { h: 13, lhf: 5, lhs: -8, lhu: 17, ly: -1.2, lp: .3 }), swing(25, 19, 13, 0, { ...low, lhf: -5, lhs: -9, lhu: 15, ly: -2.4 }), swing(-70, 17, 11, 0, { ...low, lhf: -5, lhs: -9, lhu: 15, ly: -2.4 })),
  dualL: strike(pose({ h: 13, lhf: -4, lhs: -10, lhu: 22, ly: -2.1, lp: .3, tw: -.7, rhf: 5, rhs: 8, rhu: 17, sy: 1.2 }), pose({ ...low, lhf: 13, lhs: -4, lhu: 19, ly: -.4, lp: 0, tw: .2, rhf: -5, rhs: 9, rhu: 15, sy: 2.4 }), pose({ ...low, lhf: 9, lhs: 8, lhu: 17, ly: 1.2, lp: 0, tw: .6, rhf: -5, rhs: 9, rhu: 15, sy: 2.4 })),
  dualX: strike(pose({ h: 14, lean: -3, rhf: 1, rhs: 11, rhu: 29, lhf: 1, lhs: -11, lhu: 29, sy: 1.8, sp: .8, ly: -1.8, lp: .8 }), pose({ ...low, lf: 11, lean: 7, rhf: 13, rhs: 1, rhu: 19, lhf: 13, lhs: -1, lhu: 18, sy: -.5, sp: 0, ly: .5, lp: 0 }), pose({ ...low, lf: 11, lean: 8, rhf: 8, rhs: -8, rhu: 13, lhf: 8, lhs: 8, lhu: 12, sy: -1.4, sp: -.3, ly: 1.4, lp: -.3 })),
  punchR: strike(pose({ ...low, h: 12, rhf: -7, rhs: 7, rhu: 19, lhf: 10, lhs: -3, lhu: 21, tw: .9, lean: 2 }), fist(1, 18), fist(1, 15)),
  punchL: strike(pose({ ...low, h: 12, lhf: -6, lhs: -7, lhu: 19, rhf: 9, rhs: 3, rhu: 21, tw: -.8, lean: 2 }), fist(-1, 18), fist(-1, 15)),
  flurry: (T, E, L) => { const k = [[0, STAND], [T - 5, pose({ ...low, rhf: -5, rhs: 7, rhu: 19, tw: .6 })]]; let i = 0; for (let t = T; t < L - 7; t += 6, i++) k.push([t, fist(i & 1 ? -1 : 1, 17)]); k.push([L - 4, pose({ ...low, h: 10, rhf: -7, rhs: 7, rhu: 15, tw: 1, lean: 1 })], [L, fist(1, 19)], [L + 10, fist(1, 16)], [E, STAND]); return k; },
  kick: strike(pose({ h: 14, lean: -2, rf: -6, ru: 5, lhf: 7, rhf: 3, tw: .6 }), pose({ h: 15, lean: -8, rf: 17, rs: 1, ru: 15, lf: -2, lhf: 5, lhs: -9, lhu: 20, rhf: -4, rhs: 9, rhu: 18, tw: -.5 }), pose({ h: 14, lean: -5, rf: 13, rs: -4, ru: 9, lf: -2, lhf: 5, lhs: -9, rhf: -3, rhs: 9, tw: -.6 })),
  stomp: strike(pose({ h: 16, lean: -3, rf: 4, ru: 13, rhf: 2, rhs: 9, rhu: 27, lhf: 2, lhs: -9, lhu: 27, sy: .8, sp: .9, ly: -.8, lp: .9 }), pose({ h: 9, lean: 3, lf: 5, ls: -8, rf: 5, rs: 8, rhf: 5, rhs: 10, rhu: 9, lhf: 5, lhs: -10, lhu: 9, sy: .8, sp: -.4, ly: -.8 }), pose({ h: 9.5, lean: 2, lf: 5, ls: -8, rf: 5, rs: 8, rhf: 5, rhs: 10, rhu: 10, lhf: 5, lhs: -10, lhu: 10, sy: .8, sp: -.4, ly: -.8 }), .6),
  claw: strike(pose({ ...low, h: 11, rhf: -6, rhs: 9, rhu: 27, lhf: 8, lhs: -5, lhu: 16, tw: 1, sy: 2.4, sp: .4 }), pose({ ...low, h: 10, lf: 13, rhf: 18, rhs: 2, rhu: 20, lhf: -4, lhs: -8, lhu: 14, tw: -.5, lean: 9, sy: -.3, sp: .1 }), pose({ ...low, h: 11, lf: 11, rhf: 8, rhs: -5, rhu: 14, lhf: -4, lhs: -8, lhu: 14, tw: -.7, lean: 6, sy: -1.2, sp: -.2 })),
  cast: strike(pose({ h: 15, lean: -1, rhf: 1, rhs: 7, rhu: 33, lhf: 8, lhs: -1, lhu: 23, sy: 0, sp: 1.4, tw: .1 }), pose({ h: 14, lean: 3, rhf: 10, rhs: 5, rhu: 27, lhf: 13, lhs: -1, lhu: 24, sy: 0, sp: .5, tw: -.2 }), pose({ h: 14.5, lean: 2, rhf: 9, rhs: 5, rhu: 25, lhf: 12, lhs: -1, lhu: 24, sy: 0, sp: .4, tw: -.1 })),
  push: strike(pose({ ...low, h: 12, rhf: 0, rhs: 5, rhu: 18, lhf: 0, lhs: -5, lhu: 18, lean: -1, sy: 1.57, sp: .9, ly: -1.57, lp: .9 }), palms, palms),
  focus: strike(chestHands, chestHands, chestHands), roar: strike(crouch, wide, wide), dashp: () => [[0, P.dash], [14, P.dash], [24, STAND]],
  flute: (T, E) => { const a = pose({ h: 15, lean: 0, tw: .15, lf: 1.5, rf: -1.5, rhf: 6, rhs: 5, rhu: 25.5, lhf: 6, lhs: -1, lhu: 26, sy: -1.5, sp: .05 }); return [[0, STAND], [T * .6, a], [T + (E - T) * .7, { ...a, nod: 2, lean: 2 }], [E, STAND]]; },
  b1x: strike(swing(150, 24, 10, .4, { h: 11, tw: 1.35 }), swing(20, 20, 14, 0, low), swing(-60, 17, 12, -.2, low)),
  b3x: (T, E, L) => { const a = pose({ h: 12, lean: 3, lf: 8, rf: -8, rhf: 13, rhs: 3, rhu: 20, lhf: 13, lhs: -4, lhu: 20, sy: 0, sp: .1, tw: 0 }); return [[0, STAND], [T * .6, a], [L + 6, { ...a, lean: 0 }], [E, STAND]]; },
};
const built = {};
function frames(id) {
  const m = MOVES[id], a = m.anim || id; if (KEYS[a]) return KEYS[a];
  return built[id] ??= (() => {
    const ts = [...m.hits.map(h => h.t), ...(m.shots || []).map(x => x.t), ...(m.waves || []).map(x => x.t)], z = m.zones?.[0];
    if (z) ts.push(a === 'leap' || a === 'stomp' ? z.t + z.delay : z.t); if (!ts.length && m.self) ts.push(m.self[0].t); if (!ts.length) ts.push(10);
    const T = Math.max(5, Math.min(...ts)), k = TPL[a](T, m.total, Math.max(...ts)); return k.filter((q, i) => !i || q[0] > k[i - 1][0]);
  })();
}
function keyed(id, t) {
  const k = frames(id); let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++;
  const [t0, a] = k[i], [t1, b] = k[i + 1]; let u = Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
  u = t1 - t0 <= 5 ? 1 - (1 - u) * (1 - u) : u * u * (3 - 2 * u);
  return mix(a, b, u);
}

const LEN = { kiem: 25, dao: 27, thuong: 40, song: 16, quyen: 5, quat: 14 };
// Trạng thái hình ảnh đi kèm mỗi đấu sĩ, tách khỏi luật trận đấu
export class Actor {
  constructor(f, look) { this.f = f; this.look = look; this.phase = 0; this.cur = { ...STAND }; this.flash = 0; this.px = f.x; this.py = f.y; this.hair = null; this.tails = null; this.time = Math.random() * 100; this.tip = null; }

  update(dt = 1) {
    const f = this.f; this.time += dt;
    const vx = f.x - this.px, vy = f.y - this.py; this.px = f.x; this.py = f.y;
    const sp = Math.min(6, Math.hypot(vx, vy)); this.phase += sp * .115 / this.look.scale;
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
    if (a !== 'guard') { p.lhf = 2 + mf * R * 6; p.rhf = -1 + mf * L * 3; p.sy = 2.2; p.sp = -.35; p.ly = -2.2; p.lp = -.35; }
    return p;
  }

  // Trả về các đốt xương trong toạ độ thế giới
  joints() {
    const f = this.f, p = this.cur, L = this.look, S = L.scale, sh = L.fem ? 4.3 : 5 * (.6 + L.bulk * .4), wp = L.armor ? null : f.weapon, a = f.a + p.spin, c = Math.cos(a), s = Math.sin(a), ca = Math.cos(p.fall * 1.5), sa = Math.sin(p.fall * 1.5);
    const W = (ff, ss, u) => { const f2 = ff * ca - u * sa, u2 = Math.abs(u * ca + ff * sa) + p.fall * 4; return [f.x + (f2 * c - ss * s) * S, f.y + (f2 * s + ss * c) * S, f.z + (u2 + p.z) * S]; };
    const ct = Math.cos(p.tw), st = Math.sin(p.tw);
    const T = (ff, ss, u) => W(p.hf + ff * ct - ss * st + p.lean * (u - p.h) / 12, ff * st + ss * ct + p.side * (u - p.h) / 12, u);
    const h = p.h, ch = h + 9.5;
    const knee = (ff, ss, u, sd) => W((p.hf + ff) / 2 + 2.6, (sd + ss) / 2, (h + u) / 2 + .5);
    const elbow = (hf, hs, hu, sd) => { const x = T(0, sd * sh, ch); const y = W(hf + p.hf * .5, hs, hu); return [(x[0] + y[0]) / 2 - c * 1.5 * S - s * sd * 1.5 * S, (x[1] + y[1]) / 2 - s * 1.5 * S + c * sd * 1.5 * S, (x[2] + y[2]) / 2 - 1.8 * S]; };
    const rh = W(p.rhf + p.lean * .4, p.rhs, p.rhu + (h - 15) * .6), lh = W(p.lhf + p.lean * .4, p.lhs, p.lhu + (h - 15) * .6);
    const len = L.armor ? 31 : LEN[wp] || 25;
    // Điểm cách bàn tay q đơn vị theo hướng vũ khí, có thể xoè thêm góc dy
    const along = (o, yaw, pit) => (q, dy = 0) => { const cy = Math.cos(pit), df = Math.cos(yaw + dy) * cy * q, ds = Math.sin(yaw + dy) * cy * q, du = Math.sin(pit) * q; return [o[0] + (df * c - ds * s) * S, o[1] + (df * s + ds * c) * S, Math.max(1, o[2] + du * S)]; };
    const B = along(rh, p.sy, p.sp), BL = along(lh, p.ly, p.lp);
    // Vũ khí dài cầm hai tay
    if (wp === 'thuong' && !['cast', 'flute', 'focus', 'push', 'claw', 'roar', 'stomp'].includes(MOVES[f.move]?.anim) && f.st !== 'down' && f.st !== 'ko') { const q = B(11); lh[0] = q[0]; lh[1] = q[1]; lh[2] = q[2]; }
    this.tip = B(len);
    const headU = h + 18, hl = p.lean * .9;
    // Ngửa đầu nhẹ về phía máy quay để thấy mặt khi nhìn từ trên xuống
    const dl = !L.armor && L.scale < 3 && p.fall < .5 ? .36 : 0, cd = Math.cos(dl), sd_ = Math.sin(dl);
    const H = (ff, ss, u) => { const o = W(p.hf + hl + p.nod * .4, p.side * .9, headU - Math.abs(p.nod) * .3), q = W(p.hf + hl + p.nod * .4 + ff, p.side * .9 + ss, headU - Math.abs(p.nod) * .3 + u); if (!dl) return q; const y = q[1] - o[1], z = q[2] - o[2]; return [q[0], o[1] + y * cd - z * sd_, o[2] + y * sd_ + z * cd]; };
    return { W, T, H, S, B, BL, sh, hipL: W(p.hf, -2.4, h), hipR: W(p.hf, 2.4, h), kL: knee(p.lf, p.ls, p.lu, -2.4), kR: knee(p.rf, p.rs, p.ru, 2.4),
      fL: W(p.lf, p.ls, p.lu + 1.5), fR: W(p.rf, p.rs, p.ru + 1.5), tL: W(p.lf + 3, p.ls - .5, p.lu + 1.2), tR: W(p.rf + 3, p.rs + .5, p.ru + 1.2),
      waist: T(0, 0, h + 1), chest: T(0, 0, ch - .5), sL: T(0, -sh, ch), sR: T(0, sh, ch), eL: elbow(p.lhf, p.lhs, p.lhu, -1), eR: elbow(p.rhf, p.rhs, p.rhu, 1), lh, rh, grip: B(-4), guard: B(2.5), tip: this.tip, mid: B(len * .55),
      hemFL: W((p.lf + p.hf) * .55 + 1.5, p.ls * 1.1 - 1, 5.5 + p.lu * .5), hemFR: W((p.rf + p.hf) * .55 + 1.5, p.rs * 1.1 + 1, 5.5 + p.ru * .5), hemB: W(p.hf - 5, 0, 6) };
  }

  // Tóc và dải lụa: chuỗi điểm kéo theo, bị gió thổi nhẹ
  chain(name, root, n, len, wind) {
    let c = this[name];
    if (!c || c.length !== n || Math.hypot(c[0][0] - root[0], c[0][1] - root[1]) > 60) c = this[name] = Array.from({ length: n }, (_, i) => [root[0], root[1], root[2] - i * len, root[0], root[1], root[2] - i * len]);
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
  cap(a, b, ra, rb, ramp, bias = 0, o = null) {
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
      if (o) {
        if (o.trim && ((qx * dx + qy * dy) / l2 - 1) * Math.sqrt(l2) > r * o.at) { px[i] = o.trim[ex < -r * .2 ? 2 : ex > r * .5 ? 0 : 1]; continue; }
        if (o.strand) { const v = (qx * dy - qy * dx) / Math.sqrt(l2) / r, q = dy < 0 ? -v : v; px[i] = ramp[q > .45 ? (o.hi && t > .2 ? 3 : 2) : q > -.35 ? 1 : 0]; continue; }
        if (o.shine) { const u = -ey / r, e = Math.abs(ex / r); if (u > .3 - e * .25 && u < .52 - e * .25 && e < .74 && ((x * 7 & 7) !== 3)) { px[i] = ramp[3]; continue; } const l2_ = -.5 * ex / r - .55 * ey / r + .5 * nz; px[i] = ramp[l2_ > .62 ? 2 : l2_ > .12 ? 1 : 0]; continue; }
      }
      const lit = -.62 * ex / r - .5 * ey / r + .6 * nz;       // nắng từ trên bên trái
      px[i] = ramp[lit > .86 ? 3 : lit > .42 ? 2 : lit > -.05 ? 1 : 0];
    }
  }
  // Như cap nhưng màu lấy từ hàm tex(điểm trên bề mặt), dùng để dán mặt
  capTex(a, b, ra, rb, view, tex) {
    const { w, h, px, zb } = this, dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-6, rm = Math.max(ra, rb);
    const x0 = Math.max(1, Math.floor(Math.min(a[0], b[0]) - rm)), x1 = Math.min(w - 2, Math.ceil(Math.max(a[0], b[0]) + rm)), y0 = Math.max(1, Math.floor(Math.min(a[1], b[1]) - rm)), y1 = Math.min(h - 2, Math.ceil(Math.max(a[1], b[1]) + rm));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const qx = x + .5 - a[0], qy = y + .5 - a[1]; let t = (qx * dx + qy * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t;
      const r = ra + (rb - ra) * t, ex = qx - dx * t, ey = qy - dy * t, d2 = ex * ex + ey * ey; if (d2 > r * r) continue;
      const z = a[2] + (b[2] - a[2]) * t + Math.sqrt(1 - d2 / (r * r)) * r, i = y * w + x; if (z < zb[i] - .6) continue;
      const c = tex(x + .5, y + .5, z); if (c) px[i] = c;
    }
  }
  // Tam giác phẳng cho nhà cửa, mái, bia đá. lum 0..3 chọn bậc màu, grain(u, v) thêm vân.
  tri(a, b, c, ramp, lum, grain = null) {
    const { w, h, px, zb } = this, D = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(D) < .01) return;
    const x0 = Math.max(1, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(w - 2, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(1, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(h - 2, Math.ceil(Math.max(a[1], b[1], c[1])));
    if (x0 < this.x0) this.x0 = x0; if (x1 > this.x1) this.x1 = x1; if (y0 < this.y0) this.y0 = y0; if (y1 > this.y1) this.y1 = y1;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const px_ = x + .5 - a[0], py_ = y + .5 - a[1], u = (px_ * (c[1] - a[1]) - (c[0] - a[0]) * py_) / D, v = ((b[0] - a[0]) * py_ - px_ * (b[1] - a[1])) / D;
      if (u < -.001 || v < -.001 || u + v > 1.001) continue; const z = a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v, i = y * w + x; if (z <= zb[i]) continue;
      zb[i] = z; const l = lum + (grain ? grain(u, v, x, y) : 0); px[i] = ramp[l < 1 ? 0 : l < 2 ? 1 : l < 3 ? 2 : 3];
    }
  }
  dot(p, col, tol = 3) { const x = Math.floor(p[0]), y = Math.floor(p[1]); if (x < 1 || y < 1 || x >= this.w - 1 || y >= this.h - 1) return; const i = y * this.w + x; if (p[2] >= this.zb[i] - tol) this.px[i] = col; }
  finish(line, flash, soft = false) {
    const { w, px, zb } = this, y0 = Math.max(1, this.y0 - 1), y1 = Math.min(this.h - 2, this.y1 + 1), x0 = Math.max(1, this.x0 - 1), x1 = Math.min(w - 2, this.x1 + 1);
    const add = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const i = y * w + x;
      if (!px[i]) { if (px[i - 1] || px[i + 1] || px[i - w] || px[i + w]) add.push(i); }
      else if (zb[i - w] - zb[i] > 5 || zb[i - 1] - zb[i] > 5 || zb[i + 1] - zb[i] > 5) { const c = px[i]; add.push(-i); this.t = c; }
    }
    if (flash) for (let i = 0; i < px.length; i++) if (px[i]) px[i] = flash;
    const src = px.slice(); const tint = (c, l) => { if (!c || !soft) return l; const f = (a, b) => Math.round(a * .12 + b * .88); return (255 << 24 | f(c >> 16 & 255, l >> 16 & 255) << 16 | f(c >> 8 & 255, l >> 8 & 255) << 8 | f(c & 255, l & 255)) >>> 0; };
    for (const i of add) if (i > 0) { px[i] = tint(src[i + 1] || src[i - 1] || src[i - w] || src[i + w], line); } else if (!flash) { const c = px[-i]; px[-i] = (255 << 24 | ((c >> 16 & 255) * .55) << 16 | ((c >> 8 & 255) * .5) << 8 | (c & 255) * .5) >>> 0; }
    this.cx.putImageData(this.img, 0, 0);
  }
}

const WHITE = 0xffffffff, EYE = hex('#1a1020'), BLACK = [0xff000000, 0xff000000, 0xff000000, 0xff000000];

// Mái tóc: caps vẽ trong hệ toạ độ đầu [f, s, u, f, s, u, r1, r2], chains là lọn thả rơi [f, s, u, số đốt, độ dài đốt, r đầu, r cuối]
const side = (s, a) => a.map(q => [q[0], q[1] * s, q[2], q[3], q[4] * s, q[5], q[6], q[7]]);
const both = a => [...side(1, a), ...side(-1, a)];
const BANGS = [...both([[3.2, 3, 3.6, 3.9, 4.7, -1, 2, .9]]), [3.6, -1, 4.2, 4.6, 1, 3.4, 1.8, 1.2]];
const BUN = [[-2.5, 0, 6.5, -3, 0, 8, 2.4, 1.8]], LOCKS = both([[1.6, 5, 1, 2, 5.4, -6.5, 1.5, .9]]);
const HAIR = [
  { caps: [...BANGS, ...BUN], tie: [-2.4, 5.8, 1.2], chains: [[-4, 0, 5, 6, 3.3, 2.7, 1.2]] },
  { caps: [...both([[3, 2.4, 4.2, 3.6, 5, -1.5, 2.1, 1]]), ...LOCKS], chains: [[-3.6, -3, 1, 7, 3.1, 2.8, 1.4], [-4.2, 0, 1, 7, 3.3, 2.9, 1.4], [-3.6, 3, 1, 7, 3.1, 2.8, 1.4]] },
  { caps: [[3.4, -2.6, 4, 4.4, 3.4, 2.6, 2, 1.4], ...both([[2, 4.8, 1.5, 2.6, 5.2, -4, 1.3, .7]])], tie: [-4.4, 5.2, 1], chains: [[-5, 0, 6, 9, 3.2, 3.1, 1.2]] },
  { caps: [...both([[2.6, 3, 4, 4.4, 4.6, .8, 2, .6], [-1, 4.6, 3.4, -.4, 8, 5.4, 2.2, .5], [-2, 2.4, 6, -2.4, 4.6, 9.6, 2.2, .5], [-4.6, 2.2, 1.4, -7.4, 3.6, -1, 2.2, .6], [1.4, 1.6, 6, 2.8, 2, 8.6, 2, .5]]), [3.6, 0, 4.4, 5, -.6, 2.6, 2, .7], [-5, 0, 4, -8.4, 0, 5, 2.2, .5]], chains: [] },
  { caps: [...BANGS, ...both([[-.6, 4.6, 5.6, -1, 5.4, 6.8, 2.7, 2.5], [2, 5, 0, 2.2, 5.3, -4.5, 1.2, .7]])], tie2: 1, chains: [] },
  { caps: [...both([[3, 2.4, 4, 3.8, 4.8, -1, 2, 1]]), ...both([[-3, 3, 0, -3.4, 2, -3, 2, 1.6]])], braid: 1, chains: [[-5, 0, -2, 8, 3.1, 2, 1.5]] },
  { caps: [...both([[3, 2.6, 4, 3.8, 4.8, -.6, 1.9, .9]]), ...BUN, ...LOCKS], tie: [-2.4, 5.8, 1.2], chains: [[-4, -2.4, 1, 7, 3.2, 2.5, 1.2], [-4, 2.4, 1, 7, 3.2, 2.5, 1.2]] },
  { caps: [[2.6, 1, 5.4, 5, -4, -.4, 2.6, 1.6], [3.4, -1.5, 4.4, 5, -3, .6, 2.2, 1.4], [2.6, 3, 4, 3.6, 5, 0, 1.8, .8], ...both([[-1.6, 4.4, 1, -1.8, 5, -4, 2, 1.1]])], chains: [[-4.6, 0, -1, 4, 2.6, 2.6, 1.2]] },
  { caps: [...both([[2.4, 2, 5, -3, 2.6, 5.4, 1.8, 2], [1, 4.8, 2, -3, 4, 1.4, 1.6, 2]]), [2.8, 0, 5.2, -3, 0, 6.2, 1.8, 2.2]], chains: [[-4.6, -1.6, 2, 6, 3, 2.6, 1], [-4.6, 1.6, 2, 6, 3, 2.6, 1]] },
  { caps: BANGS, tie2: 1, chains: [[-1.4, -5.6, 5, 8, 3, 2.4, .9], [-1.4, 5.6, 5, 8, 3, 2.4, .9]] },
  { bald: 1, caps: [], chains: [] },
];

// view: { K: độ nén mặt đất, Z: tỉ lệ chiều cao }
export function drawActor(ra, sh, ac, view) {
  const f = ac.f, L = ac.look, J = ac.joints(), S = J.S, cur = ac.cur, h0 = cur.h, k = L.bulk || 1, big = S >= 3, st = HAIR[L.hairStyle] || HAIR[0];
  const X = Math.round(f.x), Y = Math.round(f.y * view.K);
  const pr = p => [p[0] - X + ra.ox, p[1] * view.K - p[2] * view.Z - Y + ra.oy, p[1] * view.Z + p[2] * view.K];
  ra.clear();
  const cap = (a, b, r1, r2, rp, bias, o) => ra.cap(pr(a), pr(b), r1 * S, r2 * S, rp, bias, o), nu = !big && !L.armor, ST = nu ? { strand: 1, hi: 1 } : null, gold = L.trim;
  const chain = (name, root, n, len, r0, r1, rp, wind = 1, tip = null) => { const c = ac.chain(name, root, n, len * S, wind); for (let i = 1; i < n; i++) cap(c[i - 1], c[i], r0 + (r1 - r0) * (i - 1) / (n - 1), r0 + (r1 - r0) * i / (n - 1), tip && i > n - 4 ? tip : rp, 0, nu ? { strand: 1 } : null); return c; };
  // Chân dung phóng lớn thì mảng sáng tối trên da phải nhẹ hơn, không thì mặt loang lổ
  const skin = big ? [L.skin[1], L.skin[2], L.skin[2], L.skin[2]] : L.skin, O = L.outfit, robe = O === 0 || O === 3 || O === 4 || O === 5, armP = O === 5 ? L.skin : L.coat, fw = L.fem ? .86 : 1;
  // chân
  const bootR = O === 1 || O === 5 ? L.pants : L.boots;
  cap(J.hipL, J.kL, 2.6 * k, 2.2 * k, L.pants); cap(J.kL, J.fL, 2.2, 1.9, bootR); cap(J.fL, J.tL, 1.9, 1.5, L.boots);
  cap(J.hipR, J.kR, 2.6 * k, 2.2 * k, L.pants); cap(J.kR, J.fR, 2.2, 1.9, bootR); cap(J.fR, J.tR, 1.9, 1.5, L.boots);
  // tà áo và thân
  if (robe || L.armor) {
    const w = O === 4 ? 1.22 : L.fem ? 1.08 : 1; cap(J.waist, J.hemB, 4 * fw, 3.6 * w, L.coat, -1); cap(J.waist, J.hemFL, 3.8 * fw, 2.9 * w, L.coat); cap(J.waist, J.hemFR, 3.8 * fw, 2.9 * w, L.coat);
    if (O === 4) { const lo = p => [p[0], p[1], Math.max(2, p[2] - 3 * S)]; cap(J.hemB, lo(J.hemB), 4.2, 4.2, L.inner, -1); cap(J.hemFL, lo(J.hemFL), 3.2, 3.4, L.inner, -.5); cap(J.hemFR, lo(J.hemFR), 3.2, 3.4, L.inner, -.5); }
  } else { const m = J.W(cur.hf - 1, 0, h0 - 4); cap(J.waist, m, 4 * k, O === 2 ? 4.8 : 4.4 * k, L.coat); if (O === 2) for (const s of [-1, 1]) cap(J.W(cur.hf + 1, s * 3.4, h0), J.W(cur.hf + 1.5, s * 4.4, h0 - 6), 2.3, 2, L.plate); }
  cap(J.waist, J.chest, 4.1 * k * fw, 4.9 * k * (L.fem ? .9 : 1), L.coat);
  if (L.fem) cap(J.T(2.6, -1.9, h0 + 7), J.T(2.6, 1.9, h0 + 7), 2.6, 2.6, L.coat, .2);
  if (big) { cap(J.T(3, 0, h0 + 6), J.T(1.4, 0, h0 + 12), 2.6, 2.4, [L.skin[0], L.skin[1], L.skin[1], L.skin[1]], .6); for (const q of [-1, 1]) for (const [w, rp, b] of [[1.5, L.inner, 1], [1.2, L.sash, 1.6]]) cap(J.T(1.2, q * (rp === L.sash ? 4.4 : 3), h0 + 12.6), J.T(4.6, q * (rp === L.sash ? 1.6 : .2), h0 + 5), w, w, rp, b); }
  else cap(J.T(2.2, 0, h0 + 2), J.T(2.4, 0, h0 + (nu && O !== 5 ? 7.6 : 10)), 2.2 * k, 2.6 * k, O === 5 ? L.skin : L.inner, L.fem ? 1.4 : 0);
  if (O === 2) { cap(J.T(2.4, -2.2, h0 + 7), J.T(2.4, 2.2, h0 + 7), 3, 3, L.plate, 1); cap(J.T(2.8, 0, h0 + 7), J.T(2.8, 0, h0 + 7), 1.4, 1.4, L.accent, 3.2); }
  if (O === 5 && !L.armor) { cap(J.T(1, 4, h0 + 9), J.T(1, -3, h0 + 3), 2.6, 2.6, L.coat, 1.4); for (let i = 0; i < 9; i++) { const q = i / 8 * Math.PI, p = J.T(4 + Math.sin(q) * 1.4, Math.cos(q) * 4, h0 + 10 - Math.sin(q) * 5); cap(p, p, .95, .95, L.wood, 2.4); } }
  cap(J.T(0, -2.4, h0 + 1.5), J.T(0, 2.4, h0 + 1.5), 3.4 * fw * k, 3.4 * fw * k, L.sash);
  // tay
  const sl = O === 4 ? [2.6, 4.3] : O === 1 || O === 2 ? [2, 1.8] : O === 5 ? [2.1, 1.9] : [2.3, 3], fore = O === 1 ? L.sash : O === 2 ? L.plate : armP, hr = f.weapon === 'quyen' && !L.armor ? 0 : 1.8;
  const so = nu && robe && O !== 5 ? { trim: gold, at: .5 } : null; cap(J.sL, J.eL, 2.4 * k, 2.4 * k, L.coat); cap(J.eL, J.lh, sl[0], sl[1], O === 5 ? L.coat : fore, 0, so); cap(J.sR, J.eR, 2.4 * k, 2.4 * k, armP); cap(J.eR, J.rh, sl[0], sl[1] * .97, fore, 0, so);
  if (hr) { cap(J.lh, J.lh, hr, hr, L.skin, 2); cap(J.rh, J.rh, hr, hr, L.skin, 2); }
  if (O === 2 && !L.armor) for (const [a, s] of [[J.sL, -1], [J.sR, 1]]) cap(a, J.T(0, s * (J.sh + 1.5), h0 + 9.8), 3, 2.6, L.plate, .5);
  if (L.armor) { const u = h0 + 11; cap(J.sL, J.T(0, -8, u), 4, 3, L.sash); cap(J.sR, J.T(0, 8, u), 4, 3, L.sash); cap(J.T(2, -2, h0 + 6), J.T(2, 2, h0 + 6), 2.2, 2.2, L.inner, 2.5); }
  if (O === 3) for (const s of [-3.6, 0, 3.6]) chain('cape' + s, J.T(-3.6, s, h0 + 9.5), 6, 3.7, 2.6, 3.4, L.sash, 1.5);
  // đầu
  const H = J.H, hc = q => cap(H(q[0], q[1], q[2]), H(q[3], q[4], q[5]), q[6], q[7], L.hair, 0, ST);
  const F = L.face?.face ?? 0, jaw = [[1.2, 0, -2.8, 3.7], [.8, 0, -1.8, 4.7], [1.2, 0, -3.1, 4.4], [1.4, 0, -3.6, 2.9]][F];
  if (nu) cap(J.T(1.2, 0, h0 + 9.6), J.T(1.8, 0, h0 + 12), 2.3, 2, [L.skin[0], L.skin[0], L.skin[1], L.skin[1]], 1.6); cap(J.chest, H(0, 0, -3), 2, 2, big ? [L.skin[0], L.skin[1], L.skin[1], L.skin[1]] : skin);
  const h1 = H(0, 0, 0), h2 = H(.4, 0, -.6), h3 = H(jaw[0], jaw[1], jaw[2]);
  const fs = nu ? [L.skin[1], L.skin[2], L.skin[2], L.skin[2]] : skin; cap(h1, h2, 5.6, 5.2, fs); if (!L.armor) cap(h2, h3, 5.1, jaw[3], fs);
  if (L.armor) bossHead(cap, H, L); else {
    if (!st.bald) cap(H(-1.6, 0, 1.5), H(-1.2, 0, 1.2), 5.9, 5.9, L.hair, 0, nu ? { shine: 1 } : null);
    st.caps.forEach(hc);
    if (st.tie) cap(H(st.tie[0], -1.2, st.tie[1]), H(st.tie[0], 1.2, st.tie[1]), st.tie[2] + .3, st.tie[2] + .3, L.sash, 1);
    if (st.tie2) for (const s of [-1, 1]) cap(H(-.4, s * 4.4, 4.4), H(-.4, s * 4.8, 5), 1.5, 1.5, L.sash, 1.4);
    st.chains.forEach((q, i) => { const c = ac.chain('h' + i, H(q[0], q[1], q[2]), q[3], q[4] * S, 1), n = q[3]; for (let j = 1; j < n; j++) { const r = q[5] + (q[6] - q[5]) * j / n; cap(c[j - 1], c[j], st.braid ? r * (j & 1 ? 1.15 : .8) : r, st.braid ? r * (j & 1 ? .8 : 1.15) : r, L.hair, 0, ST); } if (st.braid) cap(c[n - 1], c[n - 1], 1.5, 1.5, L.sash, 1); });
    raceFeatures(cap, chain, J, L, ac, big); accessory(cap, chain, H, L, st);
  }
  if (!(O === 3) && !L.doll) chain('tails', J.T(-3, -2, h0 + 2), 7, 3.2, 1.3, 1, L.sash, 1.7);
  if (O === 4) chain('tail2', J.T(-3, 2, h0 + 9), 9, 3.2, 1.2, 1, L.accent, 2);
  if (!ac.bare) weapon(cap, chain, J, L, f, cur);
  // mặt
  if (L.armor) { if (L.head !== 'crystal') for (const s of [-2.2, 2.2]) { const p = pr(H(6, s, -.2)); ra.dot(p, L.eye, 2.2 * S); p[0]++; ra.dot(p, L.eye, 2.2 * S); } }
  else if (big) {
    const t = L.tex ??= faceTex(L.face), c = Math.cos(f.a), s = Math.sin(f.a), R0 = 5.6 * S, { K, Z } = view, q = pr(h1);
    const tex = (sx, sy, z) => { const y0 = sy - q[1], z0 = z - q[2], wx = sx - q[0], wy = y0 * K + z0 * Z, wz = -y0 * Z + z0 * K, ff = wx * c + wy * s, ss = -wx * s + wy * c; if (ff < 0) return 0; const u = Math.floor((ss / R0 + 1) * FACE_N / 2), v = Math.floor((1 - wz / R0) * FACE_N / 2); return u >= 0 && v >= 0 && u < FACE_N && v < FACE_N ? t[v * FACE_N + u] : 0; };
    ra.capTex(q, pr(h2), 5.6 * S, 5.2 * S, view, tex); ra.capTex(pr(h2), pr(h3), 5.1 * S, jaw[3] * S, view, tex);
  } else if (cur.fall < .5) {
    const a = L.face?.acc, m = L.face?.mark, eye = L.doll ? L.accent[3] : 0;
    const c0 = pr(H(0, 0, 0)), WH = 0xffffffff, lash = hex('#1c1024');
    for (const s of [-2.5, 2.5]) {
      if (a === 4 && s > 0) continue; const p = pr(H(5, s, -1)); if (p[2] < c0[2] + 1.6) continue;
      const x = Math.floor(p[0]), y = Math.floor(p[1]), out = x < c0[0] ? -1 : 1, near = Math.abs(p[0] - c0[0]) < 5, put = (dx, dy, col) => ra.dot([x + dx, y + dy, p[2]], col, 7);
      const iris = eye || L.eye, w = near ? [0, -out] : [0];
      for (const d of w) { put(d, -1, lash); put(d, 0, iris); put(d, 1, iris); } put(w[w.length - 1], 0, WH); put(0, 1, lash); if (near) put(out, -1, lash);
    }
    if (m === 1 || m === 5) ra.dot(pr(H(5.6, 0, 1.6)), hex(L.face.markHex), 2); if (m === 6) for (const s of [-3.4, 3.4]) ra.dot(pr(H(4.6, s, -2.2)), hex(L.face.markHex), 2);
  }
  ra.finish(L.line, ac.flash > 0 ? WHITE : 0, nu);
  if (!sh) return { X, Y };

  // bóng đổ dài theo nắng chiều
  sh.clear();
  const sp = p => [p[0] + p[2] * .85 - X + sh.ox, (p[1] + p[2] * .3) * view.K - Y + sh.oy, 0], sc = (a, b, r1, r2) => sh.cap(sp(a), sp(b), r1 * S, r2 * S, BLACK);
  sc(J.hipL, J.kL, 2.4, 2); sc(J.kL, J.tL, 2, 1.6); sc(J.hipR, J.kR, 2.4, 2); sc(J.kR, J.tR, 2, 1.6); sc(J.waist, J.hemB, 3, 3); sc(J.waist, J.chest, 4, 4.4); sc(J.sL, J.lh, 2, 2); sc(J.sR, J.rh, 2, 2); sc(H(0, 0, 0), H(-1, 0, 2), 5, 5); if (f.weapon || L.armor) sc(J.rh, J.tip, .8, .7); sc(J.chest, H(0, 0, 0), 2, 2);
  sh.cx.putImageData(sh.img, 0, 0);
  return { X, Y };
}

function weapon(cap, chain, J, L, f, cur) {
  const B = J.B, BL = J.BL;
  if (L.armor) {
    const a = L.arms;
    if (a === 'fist') { for (const p of [J.lh, J.rh]) { cap(p, p, 3.6, 3.6, L.sash, 1); cap(p, p, 2.2, 2.2, L.blade, 4); } return; }
    if (a === 'axe') { cap(B(-6), B(24), 1, 1, L.wood, 1); for (const d of [-.42, -.2, 0, .2, .42]) cap(B(19), B(27 - Math.abs(d) * 5, d), 1.6, 1.3, L.blade, 1); return; }
    if (a === 'mace') { cap(B(-6), B(22), 1.1, 1.1, L.wood, 1); cap(B(20), B(29), 3.4, 3.8, L.blade); for (const q of [21, 25, 29]) for (const d of [-.17, .17]) cap(B(q), B(q, d), .8, .5, L.sash, 2); return; }
    if (a === 'bow') { cap(B(-4), B(12), 1.8, 1.4, L.coat, 1); cap(B(9), B(10, .9), 1, .7, L.blade, 1); cap(B(9), B(10, -.9), 1, .7, L.blade, 1); cap(B(4), B(19), .5, .5, L.hair, 2); return; }
    if (a === 'spear') { cap(B(-14), B(30), .9, .9, L.boots, 1); cap(B(28), B(40), 2.2, .4, L.blade, 1); return; }
    cap(B(-4), J.rh, .9, .9, L.boots, 1); cap(B(2.5), J.mid, 1.4, 2.5, L.blade); cap(J.mid, J.tip, 2.5, .6, L.blade); return;
  }
  const lamp = f.buff?.power > 0 ? L.accent : L.blade;
  switch (f.weapon) {
    case 'dao': cap(B(-8), J.rh, 1, 1, L.sash, 1); cap(B(-9), B(-9), 1.4, 1.4, L.accent, 1); cap(B(2), B(3), 2, 2, L.sash, 1); cap(B(3), B(15), 1.3, 2.3, lamp, 1); cap(B(15), B(24, .04), 2.3, 2.2, lamp, 1); cap(B(24, .04), B(29, -.04), 2, .5, lamp, 1); break;
    case 'thuong': cap(B(-15), B(28), .85, .85, L.wood, 1); cap(B(-15), B(-16), 1.2, 1, L.plate, 1); cap(B(27), B(28), 1.6, 1.6, L.sash, 1.2); chain('tas', B(27), 4, 1.8, 1.3, .9, L.sash, 1.4); cap(B(29), B(33), .9, 2, lamp, 1); cap(B(33), B(40), 1.9, .4, lamp, 1); break;
    case 'song': for (const b of [B, BL]) { cap(b(-3), b(1), .9, .9, L.boots, 1); cap(b(1.8), b(1.8), 1.5, 1.5, L.sash, 1); cap(b(2), b(11), 1.05, 1.35, lamp, 1); cap(b(11), b(17, .05), 1.25, .4, lamp, 1); } break;
    case 'quyen': for (const [p, e] of [[J.lh, J.eL], [J.rh, J.eR]]) { const q = e.map((v, i) => v + (p[i] - v) * .55); cap(q, p, 2.3, 2.6, L.plate, .5); cap(p, p, 2.5, 2.5, f.buff?.power > 0 ? L.accent : L.plate, 1); cap(p, p, 1.1, 1.1, L.accent, 3); } break;
    case 'quat': { const flat = Math.abs(cur.sp) < .7; for (let i = -3; i <= 3; i++) { const d = i * .2, p = flat ? B(14, d) : [B(13)[0], B(13)[1], B(13)[2]]; if (!flat) { const o = i * 2.1 * J.S, c = Math.cos(f.a + cur.spin), s = Math.sin(f.a + cur.spin); p[0] -= s * o; p[1] += c * o; p[2] -= Math.abs(i) * .7 * J.S; } cap(J.rh, p, .7, 1.25, i & 1 ? L.accent : L.inner, 1); cap(p, p, .8, .8, L.plate, 1.6); } cap(J.rh, J.rh, 1.3, 1.3, L.sash, 2.2); break; }
    case 'kiem': cap(J.grip, J.rh, .9, .9, L.boots, 1); cap(B(-4.5), B(-4.5), 1.1, 1.1, L.accent, 1); cap(J.guard, J.tip, 1.15, .7, lamp, 1); cap(J.guard, J.guard, 1.7, 1.7, L.sash, 1); break;
  }
}

function raceFeatures(cap, chain, J, L, ac, big) {
  const H = J.H, t = ac.time, ft = L.feat, two = fn => { fn(1); fn(-1); };
  switch (L.race) {
    case 'yeu':
      two(s => {
        if (ft === 2) { cap(H(-1, s * 2.2, 5.6), H(-2, s * 3, 12), 1.7, 1.9, L.hair); cap(H(-2, s * 3, 12), H(-2.6, s * 3.6, 15.5), 1.9, .9, L.hair); cap(H(-.6, s * 2.4, 7.4), H(-1.4, s * 3.1, 13), .9, .9, L.skin, 1.2); }
        else { const w = ft === 0 ? 1 : .82; cap(H(-.4, s * 3.5, 4.8), H(-.9, s * 5 * w, 10.6 * (ft ? .9 : 1)), 2.4, .5, L.hair); cap(H(.7, s * 3.6, 5.4), H(0, s * 4.7 * w, 9 * (ft ? .92 : 1)), 1.3, .4, L.skin, .6); }
      });
      if (ft === 2) cap(J.T(-5, 0, ac.cur.h + 1), J.T(-5.4, 0, ac.cur.h + 1.5), 2.2, 2.2, L.inner); else chain('beast', J.T(-3.6, 1, ac.cur.h), 8, 2.9, ft ? 1.4 : 2, ft ? 1.3 : 3.1, L.hair, 1.4, ft ? null : L.inner);
      break;
    case 'ma':
      two(s => {
        if (ft === 0) { cap(H(1.4, s * 3.2, 4.6), H(.6, s * 6.4, 7), 1.7, 1.4, L.horn); cap(H(.6, s * 6.4, 7), H(0, s * 6.2, 11), 1.4, .5, L.horn); }
        else if (ft === 1) cap(H(2, s * 2.6, 4.8), H(3, s * 4, 12), 1.6, .4, L.horn);
        else if (s > 0) { cap(H(1.4, 3.2, 4.6), H(.2, 6.2, 8), 1.8, 1.3, L.horn); cap(H(.2, 6.2, 8), H(-2, 6.6, 12), 1.3, .4, L.horn); } else cap(H(1.4, -3.2, 4.6), H(.8, -4.8, 6.6), 1.8, 1.5, L.horn);
      }); break;
    case 'linh':
      two(s => cap(H(.2, s * 5, -.4), H(-2, s * (ft === 0 ? 10.5 : 7.6), ft === 0 ? 2.6 : 1), 1.5, .4, L.skin));
      if (ft === 1) { cap(H(0, 0, 6.5), H(.5, .5, 10.5), .6, .5, L.accent); cap(H(.5, .5, 10.5), H(1, 3.4, 13), 1.2, .4, L.accent); cap(H(.5, .5, 10.5), H(0, -2.8, 12.6), 1.2, .4, L.accent); }
      if (ft === 2) for (let i = 0; i < 44; i++) { const q = i / 44 * 6.283, p = H(-6.6, Math.cos(q) * 8.6, 2 + Math.sin(q) * 8.6); cap(p, p, .62, .62, L.accent); }
      break;
    case 'quy':
      if (ft === 1) { for (let i = -4; i < 4; i++) { const a = i * .39, b = a + .39; cap(H(Math.cos(a) * 5.4 + .1, Math.sin(a) * 5.5, 2.6), H(Math.cos(b) * 5.4 + .1, Math.sin(b) * 5.5, 2.6), .95, .95, L.inner, .8); } chain('band', H(-6, 0, 2), 6, 2.8, 1.1, .8, L.inner, 1.6); }
      if (ft === 2) two(s => { const p = s > 0 ? J.rh : J.lh; chain('cuff' + s, p, 5, 2, 1, 1, L.plate, .6); cap(p, p, 2, 2, L.plate, 1); });
      if (ft === 0) for (let i = 0; i < 2; i++) { const q = big ? i * 3.14 + 1.57 : t * .03 + i * 3.14, p = J.W(Math.cos(q) * 13, Math.sin(q) * 13, 26 + Math.sin(t * .05 + i) * 3), up = [p[0], p[1], p[2] + 4.5 * J.S]; cap(p, up, 1.9, .3, L.accent); }
      break;
    case 'long':
      if (ft === 2) two(s => { for (const [a, u, r] of [[3, 3.6, 1], [0, 4.4, 1], [-3, 3.4, .9]]) cap(H(-.4, s * 5, a * .4), H(-2.6, s * (5.6 + u), a + .6), r, .4, L.accent); });
      else two(s => { const g = ft ? .62 : 1; cap(H(.4, s * 2.6, 5), H(-1.4, s * 4.4, 5 + 6 * g), 1.2, .9, L.bone); cap(H(-1.4, s * 4.4, 5 + 6 * g), H(-3.4, s * 5.2, 5 + 10.5 * g), .9, .4, L.bone); cap(H(-.8, s * 4, 5 + 4 * g), H(1.6, s * 6, 5 + 7 * g), .8, .4, L.bone); if (!ft) cap(H(-1.8, s * 4.6, 12), H(-.2, s * 6.6, 14.5), .7, .3, L.bone); });
      chain('beast', J.T(-3.6, 0, ac.cur.h), 9, 2.9, 2.5, .8, L.coat, .8, L.accent); break;
  }
}

function accessory(cap, chain, H, L, st) {
  switch (L.acc) {
    case 1: for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; cap(H(-.6, 0, 10.4), H(-.6 + Math.cos(a) * 10.4, Math.sin(a) * 10.4, 3.2), 1, 1.7, L.wood, 1); } break;
    case 2: for (let i = -4; i < 4; i++) { const a = i * .39, b = a + .39; cap(H(Math.cos(a) * 5.5 + .1, Math.sin(a) * 5.6, 2.4), H(Math.cos(b) * 5.5 + .1, Math.sin(b) * 5.6, 2.4), 1, 1, L.sash, 1); } chain('band2', H(-6.4, 1, 2), 5, 2.6, 1, .7, L.sash, 1.8); break;
    case 3: cap(H(-2.6, -6, 7.2), H(-2.6, 5, 8.4), .65, .65, L.metal, 1); cap(H(-2.6, -6.6, 7), H(-2.6, -6.6, 7), 1.5, 1.5, L.accent, 1); break;
    case 5: cap(H(2, -1, -4), H(2, 1, -4), 3.9, 3.9, L.inner, .5); cap(H(3, 0, -5), H(4, 0, -9), 3, 2, L.inner, .5); break;
    case 7: { const o = [3, -5, 3.8]; for (let i = 0; i < 5; i++) { const a = i * 1.257 + .3, p = H(o[0], o[1] + Math.cos(a) * 1.9, o[2] + Math.sin(a) * 1.9); cap(p, p, 1.4, 1.4, L.sash, 1); } const p = H(o[0] + 1, o[1], o[2]); cap(p, p, .9, .9, L.bone, 2.4); break; }
    case 8: for (const s of [-1, 1]) { cap(H(.6, s * 5.7, -2.6), H(.6, s * 5.8, -5.4), .5, .5, L.plate, 1); const p = H(.6, s * 5.8, -6); cap(p, p, .95, .95, L.accent, 1.4); } break;
  }
}

function bossHead(cap, H, L) {
  const two = fn => { fn(1); fn(-1); };
  switch (L.head) {
    case 'beard': cap(H(-1.6, 0, 1.8), H(-1.2, 0, 1.4), 5.9, 5.9, L.hair); two(s => { cap(H(3, s * 2.4, -2.4), H(4, s * 1.6, -8), 2.6, 1.2, L.hair); cap(H(-1, s * 4.6, 4), H(-2, s * 7, 7), 2, .6, L.hair); }); cap(H(4.6, 0, -4), H(4.2, 0, -10), 2.4, .8, L.hair); cap(H(4.4, -3.4, 2.4), H(4.4, 3.4, 2.4), 1.3, 1.3, L.sash, 1); break;
    case 'puppet': cap(H(.6, -2, 0), H(.6, 2, 0), 5, 5, L.skin); cap(H(4.6, -3, -3.6), H(4.6, 3, -3.6), 1, 1, L.hair, 1.4); cap(H(0, 0, 5), H(0, 0, 10), 1.8, 1, L.sash); two(s => cap(H(0, s * 6, 1), H(0, s * 8, 1), 2, 1.4, L.sash)); cap(H(4.8, -3.6, 3), H(4.8, 3.6, 3), 1, 1, L.sash, 1.6); break;
    case 'horn': cap(H(-1, 0, 1), H(-1, 0, 1), 5.8, 5.8, L.coat); two(s => { cap(H(1, s * 4, 3.5), H(0, s * 10, 6), 2.6, 1.8, L.coat); cap(H(0, s * 10, 6), H(1, s * 11, 13), 1.8, .5, L.hair); }); for (const [f, s, u] of [[-2, 0, 11], [-3, 2, 9], [-3, -2, 9]]) cap(H(-2, s, 5), H(f - 1, s * 1.6, u), 2, .4, L.hair); cap(H(4.8, -2, -3.4), H(4.8, 2, -3.4), .9, .9, L.hair, 1.4); break;
    case 'crystal': cap(H(0, 0, 0), H(0, 0, 1), 5.6, 5.2, L.coat); for (const [f, s, u, r] of [[0, 0, 13, 2.6], [-1, 4, 10, 2.2], [-1, -4.4, 11, 2.2], [-4, 1.6, 9, 2]]) cap(H(f * .5, s * .5, 3), H(f, s, u), r, .4, L.sash); { const p = H(5, 0, .4); cap(p, p, 2, 2, L.sash, 2); } break;
    case 'ox': cap(H(-1, 0, 1), H(-1, 0, 1), 6, 6, L.hair); cap(H(3.4, 0, -1.4), H(7, 0, -3.4), 3.8, 2.9, L.skin); two(s => { cap(H(8.6, s * 1.2, -3), H(8.6, s * 1.2, -3), .7, .7, L.sash, 1); cap(H(.4, s * 4.6, 2.6), H(0, s * 11, 3.6), 2.2, 1.7, L.bone); cap(H(0, s * 11, 3.6), H(3, s * 13, 9), 1.7, .4, L.bone); cap(H(-.6, s * 5, 0), H(-1.6, s * 8.6, -1.4), 1.6, .8, L.skin); }); break;
    case 'helm': cap(H(-1.2, 0, 1), H(-.6, 0, 1.4), 6, 5.8, L.coat); cap(H(1.6, -2, -1.6), H(1.6, 2, -1.6), 4.4, 4.4, L.skin); cap(H(4.6, -3.6, 3), H(4.6, 3.6, 3), 1.2, 1.2, L.sash, 1); cap(H(1, 0, 6), H(-1, 0, 12), 1.6, .5, L.sash); two(s => { cap(H(0, s * 5.4, 1), H(-1, s * 6.4, -6), 2, 1.4, L.coat); cap(H(1, s * 4, 5), H(-1, s * 9, 10), 1.3, .4, L.sash); }); break;
    default: cap(H(3, -3, 3.5), H(5, -8, 10), 1.6, .5, L.sash); cap(H(3, 3, 3.5), H(5, 8, 10), 1.6, .5, L.sash); cap(H(1.6, -2, 0), H(1.6, 2, 0), 4.6, 4.6, L.coat); cap(H(-1.6, 0, 1.5), H(-1.2, 0, 1.2), 5.9, 5.9, L.hair); cap(H(-4, 0, 3), H(-9, 0, 1), 2.6, 1.4, L.hair);
  }
}

// ---------- Chân dung ----------
let PR = null;
const FRONT = { K: .1, Z: Math.sqrt(1 - .01) }, calmPose = { h: 15, lean: 0, tw: 0 };
export function portrait(look, cv, turn = .16) {
  PR ??= new Raster(300); PR.oy = 252;
  const L = { ...look, scale: 4, tex: null }, f = { x: 0, y: 0, z: 0, a: Math.PI / 2 - turn, st: 'puppet', anim: 'calm', t: 0 }, ac = new Actor(f, L);
  Object.assign(ac.cur, calmPose, { rhu: 8, lhu: 8, rhf: 0, lhf: 0, rhs: 8, lhs: -8 }); ac.time = 0; ac.bare = true;
  for (let i = 0; i < 26; i++) drawChains(ac);
  drawActor(PR, null, ac, FRONT);
  const w = cv.width, h = cv.height, c = cv.getContext('2d'); c.clearRect(0, 0, w, h); c.drawImage(PR.cv, PR.ox - (w >> 1), PR.oy - 134 - Math.round(h * .5), w, h, 0, 0, w, h);
}
function drawChains(ac) { drawActor(PR, null, ac, FRONT); }
