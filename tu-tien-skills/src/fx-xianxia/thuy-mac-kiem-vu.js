// xianxia/thuy-mac-kiem-vu — Thủy Mặc Kiếm Khí / Đao Mang Thư Pháp (v2.1 8-dir oblique, drawBack/draw split, zero-GC)
// 2 crisp sweeping Eastern calligraphic ink-wash slashes projected cleanly on the oblique floor plane around `aim`
// (far arc behind character in drawBack, near arc in front in draw), dry-brush wake splatters, ink & spark droplets!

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
  READY,
  WHITE,
} from "../../../pixelfx/src/core/index.js";
import { drawObliqueInkSlash, DEEP_INK, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 66;
const S1 = 0.04;
const S2 = 0.28;
const D = 1.15;

export const meta = {
  name: "Thủy Mặc Kiếm Vũ",
  desc: "Two sweeping Eastern calligraphic ink-wash slashes aimed in 8 oblique directions with proper drawBack/draw depth split, dry-brush tails, and ink droplets (floorK=0.5 ready).",
  tags: ["xianxia", "melee", "sword", "ink", "combo", "oblique", "one-shot"],
  size: [184, 124],
  origin: [52, 108],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far half of oblique calligraphic slashes", draw: "near half of oblique calligraphic slashes, wake splatters & ink droplets" },
  options: {
    palette: ["#051a14", "#0c4a38", "#168a68", "#2fd49c", "#8efad4", "#e6fff6", "#ffffff"],
    seed: 127,
    floorK: 0.45,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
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
  const ob = resolveObliqueParams(o, TX, 0.45, 44, makeObliqueState());
  const compact = ob.noActor;
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  const rad1 = compact ? 38 : 44;
  const rad2 = compact ? 44 : 50;
  const cxBase = ob.dx * (compact ? 14 : 18);
  const cyBase = ob.dy * (compact ? 14 : 18);

  const strokes = [
    { t0: S1, cx: cxBase, cy: cyBase, R: rad1, zLift: compact ? 16 : 22, a0: ob.aim - 1.38, a1: ob.aim + 1.15, w: compact ? 12 : 15, dir: 1, hitDone: false },
    { t0: S2, cx: cxBase * 1.18, cy: cyBase * 1.18, R: rad2, zLift: compact ? 18 : 24, a0: ob.aim + 1.48, a1: ob.aim - 1.25, w: compact ? 14 : 17, dir: -1, hitDone: false },
  ];

  let t = 0;

  function drawLayer(p, far) {
    if (t >= D) return;
    for (let idx = 0; idx < strokes.length; idx++) {
      const s = strokes[idx];
      const u = t - s.t0;
      if (u < 0 || u > 0.58) continue;
      const sweep = ease.outExpo(clamp(u / 0.1));
      const tail = smooth(0.12, 0.55, u);
      const age = clamp(u / 0.56);
      const span = s.a1 - s.a0;
      const aStart = s.a0 + span * tail;
      const aHead = s.a0 + span * sweep;
      drawObliqueInkSlash(p, s.cx, s.cy, s.R, ob.floorK, s.zLift, aStart, aHead, s.w * (1 - tail * 0.45), age, C, {
        inkCol: DEEP_INK,
        alpha: 1 - tail * 0.75,
        glowK: 0.65,
        far,
      });

      // Outer ink-wash wake splatter accents aligned to arc depth
      for (let f = 0; f < 2; f++) {
        const frac = f === 0 ? 0.35 : 0.68;
        const out = f === 0 ? 3.5 : 4.5;
        const len = f === 0 ? 5.2 : 4.0;
        const ang = s.a0 + span * (tail + (sweep - tail) * frac);
        if ((Math.sin(ang) < 0) !== far) continue;
        const px = s.cx + Math.cos(ang) * (s.R + out);
        const py = s.cy - s.zLift + Math.sin(ang) * (s.R + out) * ob.floorK;
        const tipA = ang + s.dir * 0.5;
        p.line(px, py, px + Math.cos(tipA) * len, py + Math.sin(tipA) * len * ob.floorK, DEEP_INK, (1 - tail) * 0.92);
        p.dot(px + s.dir, py - 1, C[5], (1 - tail) * 0.85);
      }

      if (!far && u >= 0.04 && u < 0.2) {
        const ix = s.cx + Math.cos(ob.aim) * (s.R - 4);
        const iy = s.cy - s.zLift + Math.sin(ob.aim) * (s.R - 4) * ob.floorK;
        sparkle(p, ix, iy, (compact ? 8 : 10) * (1 - (u - 0.04) / 0.16), WHITE, C[5], 0.85);
      }
    }

    if (!far) {
      bits.draw(p);
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      for (let i = 0; i < strokes.length; i++) {
        const s = strokes[i];
        if (!s.hitDone && t >= s.t0 + 0.04) {
          s.hitDone = true;
          const big = i === 1;
          const ix = s.cx + Math.cos(ob.aim) * (s.R - 6);
          const iy = s.cy - s.zLift + Math.sin(ob.aim) * (s.R - 6) * ob.floorK;
          lights.add(ix, iy, big ? 40 : 28, C[5], big ? 0.85 : 0.62, 0.22);
          const nInk = big ? (compact ? 7 : 12) : (compact ? 5 : 7);
          for (let k = 0; k < nInk; k++) {
            const a = ob.aim + R.range(-0.95, 0.95);
            const sp = R.range(35, compact ? 95 : 155);
            bits.add({
              kind: B.DRIP,
              x: ix + R.range(-4, 4),
              y: iy + R.range(-5, 5),
              vx: Math.cos(a) * sp,
              vy: Math.sin(a) * sp * ob.floorK - R.range(20, 65),
              s: R.range(1.0, 2.0),
              c: R.chance(0.55) ? DEEP_INK : C[4],
              life: R.range(0.24, 0.48),
              bounce: 0.25,
            });
          }
          const nSp = big ? (compact ? 8 : 14) : (compact ? 6 : 9);
          for (let k = 0; k < nSp; k++) {
            const a = ob.aim + R.range(-1.1, 1.1);
            const sp = R.range(55, compact ? 115 : 175);
            ps.spawn(P.SPARK, ix, iy, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 18, R.range(0.14, 0.3));
          }
        }
      }
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      drawLayer(p, true);
    },
    draw(p) {
      drawLayer(p, false);
    },
  };
}
