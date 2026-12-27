// xianxia/thuy-mac-kiem-vu — Thủy Mặc Kiếm Khí / Đao Mang Thư Pháp
// Signature fast Eastern Ink-Wash Calligraphic Melee Combo for basic & mid sword/blade skills:
// 2 crisp sweeping calligraphic slashes where each crescent combines a bold pitch-black ink outer brush wake,
// dry-brush tapered tail splatters, luminous palette-colored razor edge, blinding white tip, and bursting ink+spark droplets!

import {
  Particles,
  Bits,
  Lights,
  P,
  B,
  Rng,
  fit,
  sparkle,
  clamp,
  smooth,
  ease,
  TAU,
  WHITE,
  READY,
} from "../../../pixelfx/src/core/index.js";
import { drawInkSlash, DEEP_INK } from "./_xianxia-lib.js";

const TX = 66;
const S1 = 0.04;
const S2 = 0.28;
const D = 1.15;

export const meta = {
  name: "Thủy Mặc Kiếm Vũ",
  desc: "A brisk two-stroke Eastern calligraphic ink-wash slash combo with pitch-black dry-brush tails, luminous palette razor edges, and bursting ink and spark droplets.",
  tags: ["xianxia", "melee", "sword", "ink", "combo", "one-shot"],
  size: [184, 124],
  origin: [52, 108],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#051a14", "#0c4a38", "#168a68", "#2fd49c", "#8efad4", "#e6fff6", "#ffffff"],
    seed: 127,
  },
};

const GUARD = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.82 };
const WIND1 = { ...GUARD, x: -6, crouch: 4, lean: -4, fx: -7, fy: -34, sa: -2.6, bx: 9, by: -24, armsFront: true };
const CUT1 = { ...GUARD, x: 6, crouch: 4, lean: 5, fx: 20, fy: -21, sa: 0.62, bx: -8, by: -24, ffx: 12, fbx: -9, toeB: true, ghost: 1 };
const CUT2 = { ...GUARD, x: 14, crouch: 3, lean: 3, fx: 19, fy: -36, sa: -1.45, bx: -7, by: -23, ffx: 13, fbx: -10, ghost: 1 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.32, GUARD],
    [-0.1, WIND1],
    [S1, CUT1, "snap"],
    [S2 - 0.04, { ...CUT1, x: 10, crouch: 5 }],
    [S2, CUT2, "snap"],
    [0.68, { ...CUT2, crouch: 2, lean: 1 }],
    [0.98, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: S1 + 0.04, stop: 0.07, shake: 0.14, amp: 2, push: 2.0, straw: 12, flash: 0.06 },
    { t: S2 + 0.04, stop: 0.11, shake: 0.2, amp: 2, push: 2.8, straw: 18, flash: 0.07 },
  ],
  dust: [{ t: S1, x: 8, n: 5, dir: 1 }, { t: S2, x: 14, n: 6, dir: 1 }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  const strokes = [
    { t0: S1, cx: tx - 24, cy: -24, rx: 42, ry: 22, rot: -0.32, a0: -2.25, a1: 0.65, w: 15, hitDone: false },
    { t0: S2, cx: tx - 18, cy: -26, rx: 46, ry: 25, rot: 0.36, a0: 2.2, a1: -0.78, w: 17, hitDone: false },
  ];

  let t = 0;

  return {
    update(dt) {
      t += dt;
      for (let i = 0; i < strokes.length; i++) {
        const s = strokes[i];
        if (!s.hitDone && t >= s.t0 + 0.04) {
          s.hitDone = true;
          const big = i === 1;
          lights.add(tx - 4, -26, big ? 48 : 34, C[5], big ? 0.9 : 0.65, 0.24);
          // Bursting calligraphy ink splatters & razor sparks!
          for (let k = 0; k < (big ? 12 : 7); k++) {
            bits.add({
              kind: B.DRIP,
              x: tx - 4 + R.range(-6, 6),
              y: -26 + R.range(-8, 8),
              vx: R.range(35, 165),
              vy: R.range(-125, -20),
              s: R.range(1.1, 2.2),
              c: R.chance(0.55) ? DEEP_INK : C[4],
              life: R.range(0.28, 0.55),
              bounce: 0.25,
            });
          }
          for (let k = 0; k < (big ? 14 : 9); k++) {
            const a = R.range(-1.4, 1.4);
            const sp = R.range(70, 185);
            ps.spawn(P.SPARK, tx - 4, -26, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.14, 0.34));
          }
        }
      }
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    draw(p) {
      if (t >= D) return;
      for (let idx = 0; idx < strokes.length; idx++) {
        const s = strokes[idx];
        const u = t - s.t0;
        if (u < 0 || u > 0.58) continue;
        const sweep = ease.outExpo(clamp(u / 0.1));
        const tail = smooth(0.12, 0.55, u);
        const age = clamp(u / 0.56);
        const span = s.a1 - s.a0;
        const aHead = s.a0 + span * sweep;
        drawInkSlash(p, s.cx, s.cy, s.rx, s.ry, s.rot, s.a0 + span * tail, aHead, s.w * (1 - tail * 0.45), age, C, {
          inkCol: DEEP_INK,
          alpha: 1 - tail * 0.75,
          glowK: 0.65,
        });
        // Crisp ink-wash wake splatter accents along outer arc edge
        const cr = Math.cos(s.rot), sr = Math.sin(s.rot);
        for (const [frac, out, len] of [[0.35, 3.6, 5.5], [0.68, 4.4, 4.2]]) {
          const ang = s.a0 + span * (tail + (sweep - tail) * frac);
          const lx = Math.cos(ang) * (s.rx + out);
          const ly = Math.sin(ang) * (s.ry + out * 0.6);
          const px = s.cx + lx * cr - ly * sr;
          const py = s.cy + lx * sr + ly * cr;
          const dir = Math.sign(span) * (idx === 0 ? 1 : -1);
          p.line(px, py, px + Math.cos(ang + dir * 0.5) * len, py + Math.sin(ang + dir * 0.5) * len * 0.6, DEEP_INK, (1 - tail) * 0.92);
          p.dot(px + (idx === 0 ? 1 : -1), py - 1, C[5], (1 - tail) * 0.85);
        }
        if (u >= 0.04 && u < 0.2) {
          sparkle(p, tx - 2, -26, 10 * (1 - (u - 0.04) / 0.16), WHITE, C[5], 0.85);
        }
      }
      bits.draw(p);
      ps.draw(p);
      lights.draw(p);
    },
  };
}
