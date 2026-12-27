// xianxia/quy-vuong-huyet-sat — Quỷ Vương Thủy Mặc Huyết Sát / Huyết Hải Tu La (v2.1 oblique-ready, zero-GC)
import {
  Particles,
  Bits,
  Lights,
  P,
  B,
  Rng,
  fit,
  band,
  sparkle,
  flare,
  clamp,
  smooth,
  ease,
  TAU,
  WHITE,
  READY,
} from "../../../pixelfx/src/core/index.js";
import { drawObliqueInkSlash, drawLotus, DEEP_INK, KEEP_FAR, KEEP_NEAR, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 86;
const S1 = 0.04;
const S2 = 0.2;
const S3 = 0.42;
const D = 2.15;

export const meta = {
  name: "Quỷ Vương Huyết Sát",
  desc: "Three calligraphic ink-and-crimson slashes aimed along 8 oblique directions over a blooming blood lotus and vertical-slit demonic eclipse (floorK=0.5 ready, zero-GC).",
  tags: ["xianxia", "demon", "ink", "blood", "slash", "oblique", "one-shot"],
  size: [256, 168],
  origin: [64, 142],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "target",
  layers: { drawBack: "far blood lotus, demonic eclipse eye, ink smoke & far slash arcs", draw: "near blood lotus, near ink-crimson slashes, flare & blood droplets" },
  options: {
    palette: ["#120306", "#3d0812", "#7a1020", "#c21e32", "#f24850", "#ffa6aa", "#ffffff"],
    seed: 91,
    floorK: 0.25,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

const GUARD = { ...READY, weapon: "greatsword", fx: 12, fy: -20, sa: -0.75 };
const WIND = { ...GUARD, x: -6, crouch: 5, lean: -4, fx: -8, fy: -35, sa: -2.6, bx: 9, by: -24, armsFront: true };
const CUT1 = { ...GUARD, x: 14, crouch: 3, lean: 5, fx: 21, fy: -23, sa: 0.62, bx: -8, by: -24, ffx: 13, fbx: -10, toeB: true, ghost: 1 };
const CUT2 = { ...GUARD, x: 18, crouch: 2, lean: -2, fx: 18, fy: -36, sa: -1.4, bx: -7, by: -22, ffx: 12, fbx: -9, ghost: 1 };
const CUT3 = { ...GUARD, x: 24, crouch: 6, lean: 6, fx: 22, fy: -19, sa: 0.72, bx: -9, by: -25, two: true, ffx: 14, fbx: -11, toeB: true, ghost: 1 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.36, GUARD],
    [-0.12, WIND],
    [S1, CUT1, "snap"],
    [S2, CUT2, "snap"],
    [S3, CUT3, "snap"],
    [1.05, { ...CUT3, crouch: 4, lean: 3 }],
    [1.65, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: S1 + 0.04, stop: 0.06, shake: 0.14, amp: 2, push: 2.0, straw: 12, skin: "red" },
    { t: S2 + 0.04, stop: 0.07, shake: 0.16, amp: 2, push: -1.8, straw: 14, skin: "red" },
    { t: S3 + 0.05, stop: 0.16, shake: 0.34, amp: 3, push: 3.4, straw: 28, skin: "shadow" },
    { t: 1.8, push: 0, straw: 0, flash: 0, skin: null },
  ],
  dust: [{ t: S1, x: 12, n: 6, dir: 1 }, { t: S3, x: 24, n: 8, dir: 1 }],
};

const _lotusOpts = { darkInk: true };

function drawDemonEye(p, cx, cy, open, C, alpha) {
  if (open <= 0.02 || alpha <= 0.02) return;
  const rx = 18 * open;
  const ry = 9 * open;
  p.glow(cx, cy, 24 * open, C[3], 0.7 * alpha);
  p.circle(cx, cy, 13 * open, DEEP_INK, alpha * 0.92);
  p.ring(cx, cy, 14 * open, 1.8, C[4], alpha);
  p.ring(cx, cy, 15.5 * open, 1.0, C[5], alpha * 0.7);
  p.ellipse(cx, cy, rx * 0.72, ry * 0.56, C[4], alpha);
  p.ellipse(cx, cy, rx * 0.52, ry * 0.4, C[5], alpha);
  p.ellipse(cx, cy, Math.max(1.1, 2.0 * open), ry * 0.52, DEEP_INK, alpha);
  p.line(cx, cy - ry * 0.45, cx, cy + ry * 0.45, DEEP_INK, alpha);
  p.px(cx - 2 * open, cy - 1.5 * open, WHITE);
  sparkle(p, cx, cy, 5.5 * open, WHITE, C[4], 0.7 * alpha);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, TX, 0.25, 34, makeObliqueState());
  const compact = ob.noActor;
  const sc = compact ? 0.68 : 1.0;
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[2]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();
  const shockPal = [WHITE, C[5], C[3], DEEP_INK];
  const flarePal = [WHITE, C[5], C[4], C[2]];

  const slashes = [
    { t0: S1, R: 34 * sc, zLift: 18 * sc, a0: ob.aim - 1.45, a1: ob.aim + 1.15, w: 11 * sc, hitDone: false },
    { t0: S2, R: 37 * sc, zLift: 20 * sc, a0: ob.aim + 1.5, a1: ob.aim - 1.25, w: 12 * sc, hitDone: false },
    { t0: S3, R: 44 * sc, zLift: 19 * sc, a0: ob.aim - 1.85, a1: ob.aim + 1.55, w: 14 * sc, hitDone: false },
  ];

  const wisps = new Array(8);
  for (let i = 0; i < 8; i++) {
    wisps[i] = { xOff: R.range(-22, 22) * sc, phase: R.range(0, TAU), speed: R.range(16, 30) * sc, rad: R.range(4.5, 8) * sc };
  }

  let t = 0;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;

    const lotusFade = smooth(0.06, 0.25, t) * (1 - smooth(1.55, D - 0.05, t));
    if (lotusFade > 0.02) {
      drawLotus(p, ob.tx, ob.ty + 1, 40 * sc, ob.floorK, ease.outBack(clamp((t - 0.06) / 0.42)), t * 0.65, C, far, lotusFade, _lotusOpts);
    }

    if (far && t >= S3 && t < 1.85) {
      const u = t - S3;
      const open = ease.outBack(clamp(u / 0.22)) * (1 - smooth(0.95, 1.4, u));
      drawDemonEye(p, ob.tx, ob.ty - 58 * sc, open, C, 1 - smooth(1.0, 1.4, u));
      for (let i = 0; i < wisps.length; i++) {
        const w = wisps[i];
        const lift = (u * w.speed) % (42 * sc);
        const wx = ob.tx + w.xOff + Math.sin(t * 4 + w.phase) * 4;
        const wy = ob.ty - 4 - lift;
        const wa = (1 - lift / (42 * sc)) * (1 - smooth(0.95, 1.4, u)) * 0.4;
        p.disc(wx, wy, w.rad * (1 - lift / (65 * sc)), DEEP_INK, wa);
        p.disc(wx, wy - 2, w.rad * 0.5, C[3], wa * 0.65);
      }
    }

    if (t >= S3 + 0.04 && t < S3 + 0.65) {
      const u = (t - S3 - 0.04) / 0.61;
      band(p, ob.tx, ob.ty, (12 + ease.outExpo(u) * 52) * sc, ob.floorK, 4.2 * sc * (1 - u), 1 - u, shockPal, keep, u < 0.25);
    }

    for (let i = 0; i < slashes.length; i++) {
      const s = slashes[i];
      const u = t - s.t0;
      if (u < 0 || u > 0.68) continue;
      const sweep = ease.outExpo(clamp(u / 0.12));
      const tail = smooth(0.14, 0.65, u);
      const span = s.a1 - s.a0;
      drawObliqueInkSlash(p, ob.tx - ob.dx * 12 * sc, ob.ty - ob.dy * 12 * sc, s.R, ob.floorK, s.zLift, s.a0 + span * tail, s.a0 + span * sweep, s.w * (1 - tail * 0.4), clamp(u / 0.66), C, {
        inkCol: DEEP_INK, alpha: 1 - tail * 0.7, glowK: 0.68, far,
      });
    }

    if (!far) {
      if (t >= S3 + 0.04 && t < S3 + 0.26) {
        const u = (t - S3 - 0.04) / 0.22;
        flare(p, ob.tx, ob.ty - 18 * sc, 42 * sc * (1 - u * 0.6), (1 - u) * 0.95, flarePal);
      }
      bits.draw(p);
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      for (let i = 0; i < slashes.length; i++) {
        const s = slashes[i];
        if (!s.hitDone && t >= s.t0 + 0.04) {
          s.hitDone = true;
          const big = i === 2;
          lights.add(ob.tx, ob.ty - 18 * sc, (big ? 62 : 32) * sc, big ? WHITE : C[4], big ? 1.05 : 0.68, big ? 0.34 : 0.2);
          for (let k = 0; k < (big ? (compact ? 12 : 18) : (compact ? 5 : 8)); k++) {
            bits.add({
              kind: B.DRIP, x: ob.tx + R.range(-6, 6), y: ob.ty - 18 * sc + R.range(-8, 8),
              vx: R.range(-95, 145) * sc, vy: R.range(-130, -20) * sc,
              s: R.range(1.1, 2.2), c: R.chance(0.5) ? DEEP_INK : C[3],
              life: R.range(0.32, 0.7), bounce: 0.2,
            });
          }
          for (let k = 0; k < (big ? (compact ? 14 : 22) : (compact ? 6 : 10)); k++) {
            const a = R.range(0, TAU);
            const sp = R.range(48, (big ? 190 : 125) * sc);
            ps.spawn(P.SPARK, ob.tx, ob.ty - 18 * sc, Math.cos(a) * sp, Math.sin(a) * sp - 18, R.range(0.18, 0.42));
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
