// xianxia/nho-but-mac — Nho Môn LMB: Bút Mặc Tam Thức (3-beat calligraphic brush ink strokes, integrates Chính Khí)
import { Particles, Bits, Lights, P, B, Rng, fit, sparkle, clamp, smooth, ease, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, drawObliqueInkSlash, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.05;
const S1 = 0.08, S2 = 0.30, S3 = 0.52;

export const meta = {
  name: "Bút Mặc Tam Thức",
  desc: "Three brisk calligraphic brush strokes sweeping along aim, trailing ink droplets and jade Chính Khí motes.",
  tags: ["xianxia", "nho_mon", "brush", "ink", "lmb", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far oblique ink-brush arcs", draw: "near ink-brush arcs, jade brush glint & ink droplets" },
  options: {
    palette: ["#0d111a", "#1c2638", "#2d6b58", "#48b08e", "#a2e8c8", "#f0ebd8", "#ffffff"],
    seed: 201,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

const GUARD = { ...READY, weapon: "handle", fx: 12, fy: -22, sa: -0.7 };
const SWEEP1 = { ...GUARD, x: 4, crouch: 3, lean: 4, fx: 20, fy: -24, sa: 0.55, ghost: 1 };
const SWEEP2 = { ...GUARD, x: 6, crouch: 2, lean: 2, fx: 19, fy: -34, sa: -1.1, ghost: 1 };

export const act = {
  target: { x: 48 },
  poses: [[-0.1, GUARD], [S1, SWEEP1, "snap"], [S2, SWEEP2, "snap"], [S3, SWEEP1, "snap"], [0.85, GUARD], [D, GUARD]],
  hits: [
    { t: S1 + 0.04, stop: 0.03, shake: 0.08, amp: 1, push: 1.0, straw: 6 },
    { t: S2 + 0.04, stop: 0.03, shake: 0.08, amp: 1, push: -1.0, straw: 6 },
    { t: S3 + 0.04, stop: 0.05, shake: 0.12, amp: 1, push: 1.6, straw: 10 },
  ],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 44, 0.5, 42, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[2]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  const strokes = [
    { t0: S1, r: 30, a0: ob.aim - 1.05, a1: ob.aim + 0.95, w: 9, hit: false },
    { t0: S2, r: 33, a0: ob.aim + 1.1, a1: ob.aim - 0.95, w: 10, hit: false },
    { t0: S3, r: 40, a0: ob.aim - 1.25, a1: ob.aim + 1.25, w: 12, hit: false },
  ];
  let t = 0;

  function drawLayer(p, far) {
    if (t >= D) return;
    const cx = ob.dx * 10, cy = ob.dy * 10;
    for (let i = 0; i < 3; i++) {
      const s = strokes[i];
      const u = t - s.t0;
      if (u < 0 || u > 0.36) continue;
      const sweep = ease.outExpo(clamp(u / 0.08));
      const tail = smooth(0.08, 0.34, u);
      const span = s.a1 - s.a0;
      drawObliqueInkSlash(p, cx, cy, s.r, ob.floorK, 14, s.a0 + span * tail, s.a0 + span * sweep, s.w * (1 - tail * 0.4), clamp(u / 0.35), C, {
        inkCol: DEEP_INK, alpha: 1 - tail * 0.72, glowK: 0.45, far,
      });
      if (!far && u >= 0.04 && u < 0.16) {
        sparkle(p, cx + ob.dx * s.r, cy - 14 + ob.dy * s.r, i === 2 ? 9 : 6, C[5], C[4], 0.85);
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
      for (let i = 0; i < 3; i++) {
        const s = strokes[i];
        if (!s.hit && t >= s.t0 + 0.04) {
          s.hit = true;
          const ix = ob.dx * s.r, iy = ob.dy * s.r - 14;
          lights.add(ix, iy, i === 2 ? 32 : 22, C[4], 0.65, 0.18);
          for (let k = 0; k < (i === 2 ? 8 : 4); k++) {
            const a = ob.aim + R.range(-0.85, 0.85);
            const sp = R.range(35, 95);
            bits.add({ kind: B.DRIP, x: ix, y: iy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * ob.floorK - 35, s: 1.5, c: R.chance(0.6) ? DEEP_INK : C[3], life: R.range(0.2, 0.38), bounce: 0.2 });
            ps.spawn(P.MOTE, ix, iy, Math.cos(a) * sp * 0.6, Math.sin(a) * sp * ob.floorK - 20, R.range(0.2, 0.35), C[5]);
          }
        }
      }
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
