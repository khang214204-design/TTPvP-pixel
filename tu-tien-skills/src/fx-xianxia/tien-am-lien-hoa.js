// xianxia/tien-am-lien-hoa — Phượng Cầu Hoàng / Quảng Lăng Tuyệt Hưởng / Hợp Hoan Nguyệt Hoa (v2.1 8-dir oblique, zero-GC)
// Sweeping crescent moon-blade ribbons oriented along `aim`, blooming multi-petal spirit lotus at (tx, ty) using `floorK`,
// harmonic ripple rings at caster & target, and swirling luminous cherry/lotus petals along the oblique corridor.

import {
  Particles,
  Lights,
  P,
  Rng,
  fit,
  band,
  flare,
  clamp,
  smooth,
  ease,
  TAU,
  WHITE,
  READY,
} from "../../../pixelfx/src/core/index.js";
import { drawLotus, DEEP_INK, KEEP_FAR, KEEP_NEAR, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 114;
const HIT1 = 0.36;
const HIT2 = 0.72;
const D = 2.3;

export const meta = {
  name: "Tiên Âm Liên Hoa",
  desc: "Crescent moon-blade ribbons gliding along 8 oblique aim directions, concentric jade ripples, blooming spirit lotus at (tx, ty), and swirling petals (floorK=0.5 ready, zero-GC).",
  tags: ["xianxia", "music", "lotus", "illusion", "petals", "oblique", "one-shot"],
  size: [272, 168],
  origin: [68, 142],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far lotus petals & far ripple arcs", draw: "crescent moon-blades, silk ribbons, near lotus, petals & sparks" },
  options: {
    palette: ["#04181a", "#0a444a", "#107c7e", "#1ec2b4", "#70f2d8", "#d8fff6", "#ffffff"],
    seed: 103,
    floorK: 0.25,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

const GUARD = { ...READY, weapon: "handle", fx: 12, fy: -23, sa: -0.5 };
const STRUM1 = { ...GUARD, turn: 0.85, crouch: 2, lean: -2, fx: 6, fy: -31, bx: 14, by: -25, sa: -1.1 };
const STRUM2 = { ...GUARD, crouch: 3, lean: 4, fx: 20, fy: -26, bx: -5, by: -24, sa: 0.35, ffx: 11, fbx: -8, ghost: 1 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.35, GUARD],
    [-0.08, STRUM1],
    [0.12, STRUM2, "snap"],
    [0.52, STRUM1],
    [0.64, STRUM2, "snap"],
    [1.4, { ...STRUM2, crouch: 2, lean: 2 }],
    [1.95, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: HIT1, stop: 0.08, shake: 0.14, amp: 2, push: 1.6, straw: 12, skin: "ice" },
    { t: HIT2, stop: 0.13, shake: 0.24, amp: 2, push: 2.4, straw: 18, skin: "holy" },
    { t: 1.95, push: 0, straw: 0, flash: 0, skin: null },
  ],
  dust: [{ t: 0.12, x: 10, n: 5, dir: 1 }],
};

// Pre-allocated scratch buffers (zero-GC)
const _wavePts = makeBuf(17);
const _ribPts = makeBuf(8);
const _WAVE_TS = [0.12, HIT1, HIT2];

function drawCrescentMoon(p, cx, cy, r, rot, C, alpha) {
  if (alpha <= 0.02 || r < 3) return;
  p.glow(cx, cy, r * 1.5, C[4], 0.52 * alpha);
  p.arc(cx, cy, r, (u) => r * 0.42 * Math.sin(u * Math.PI), rot - 1.35, rot + 1.35, (u, v) => (v > 0.72 ? WHITE : v > 0.38 ? C[5] : C[3]), alpha);
  p.arc(cx, cy, r + 0.5, 1.0, rot - 1.2, rot + 1.2, WHITE, alpha * 0.9);
  p.arc(cx, cy, r - r * 0.38, 0.9, rot - 1.05, rot + 1.05, DEEP_INK, alpha * 0.65);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, TX, 0.25, 44, makeObliqueState());
  const compact = ob.noActor;
  const sc = compact ? 0.72 : 1.0;
  const scrAng = Math.atan2(ob.dy, ob.dx);
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[4]] });
  const lights = new Lights();
  const ringPal = [WHITE, C[6], C[5], C[3]];

  const petals = new Array(22);
  for (let i = 0; i < petals.length; i++) {
    const frac = R.range(0.08, 1.08);
    const lat = R.range(-18, 18) * sc;
    petals[i] = {
      x0: ob.tx * frac + ob.px * lat,
      y0: ob.ty * frac + ob.py * lat - R.range(8, compact ? 42 : 70),
      phase: R.range(0, TAU),
      freq: R.range(2.2, 4.0),
      ampX: R.range(6, compact ? 11 : 22),
      ampY: R.range(4, compact ? 7 : 13),
      startT: R.range(0.05, 0.7),
      life: R.range(1.0, 1.6),
      big: R.chance(0.45),
    };
  }

  const moons = [
    { launchT: 0.1, hitT: HIT1, zLift: 22 * sc, rad: compact ? 11 : 15, hitDone: false },
    { launchT: 0.46, hitT: HIT2, zLift: 19 * sc, rad: compact ? 14 : 20, hitDone: false },
  ];

  let t = 0;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;

    // Blooming Spirit Lotus under (tx, ty) using floorK
    if (t >= HIT1 - 0.06) {
      const since = t - (HIT1 - 0.06);
      const lFade = smooth(0, 0.25, since) * (1 - smooth(1.35, D - HIT1, since));
      if (lFade > 0.02) {
        const open = ease.outBack(clamp(since / 0.42));
        drawLotus(p, ob.tx, ob.ty + 1, compact ? 26 : 44, ob.floorK, open, since * 0.85, C, far, lFade);
      }
    }

    // Concentric musical ripple rings at caster (0,0) and target (tx, ty)
    for (let wi = 0; wi < _WAVE_TS.length; wi++) {
      const waveT = _WAVE_TS[wi];
      if (t < waveT || t >= waveT + 0.85) continue;
      const u = (t - waveT) / 0.85;
      const cx = wi === 0 ? 0 : ob.tx;
      const cy = wi === 0 ? 0 : ob.ty;
      const maxR = wi === 2 ? (compact ? 30 : 64) : (compact ? 22 : 44);
      const r = (compact ? 6 : 10) + ease.outQuad(u) * maxR;
      band(p, cx, cy, r, ob.floorK, 2.8 * (1 - u), (1 - u) * 0.9, ringPal, keep, u < 0.25);
      if (!far && wi > 0) {
        const span = (compact ? 20 : 38) + u * (compact ? 14 : 30);
        for (let k = -8; k <= 8; k++) {
          const frac = k / 8;
          const wx = ob.tx + ob.px * frac * span;
          const wy = ob.ty - 20 * sc - u * 12 * sc + ob.py * frac * span + Math.sin(frac * Math.PI * 2.5 + t * 14) * (5 * sc * (1 - u));
          setPt(_wavePts, k + 8, wx, wy);
        }
        p.polyline(_wavePts, u < 0.35 ? WHITE : C[5], (1 - u) * 0.85);
      }
    }

    if (far) return;

    // Crescent Moon-Blades & twin silk ribbons traveling along (dx, dy) -> (tx, ty)
    for (let mi = 0; mi < moons.length; mi++) {
      const m = moons[mi];
      if (t < m.launchT || t > m.hitT + 0.3) continue;
      const u = (t - m.launchT) / (m.hitT - m.launchT);
      const frac = ease.outQuad(Math.min(1.18, u));
      const sx = ob.dx * 10 * sc;
      const sy = ob.dy * 10 * sc - m.zLift;
      const ex = ob.tx;
      const ey = ob.ty - m.zLift;
      const x = sx + (ex - sx) * frac;
      const y = sy + (ey - sy) * frac - Math.sin(Math.min(1, u) * Math.PI) * 8 * sc;
      const fade = u > 1 ? 1 - clamp((t - m.hitT) / 0.3) : clamp((t - m.launchT) / 0.08);

      for (let s = 0; s < 2; s++) {
        const sgn = s === 0 ? -1 : 1;
        for (let k = 0; k <= 7; k++) {
          const rf = k / 7;
          const wave = sgn * Math.sin(rf * 5 + t * 14) * 5 * sc * (1 - rf * 0.35);
          setPt(_ribPts, k, x - ob.dx * rf * 28 * sc + ob.px * wave, y - ob.dy * rf * 28 * sc + ob.py * wave);
        }
        p.polyline(_ribPts, sgn < 0 ? C[6] : C[4], fade * 0.78);
      }
      drawCrescentMoon(p, x, y, m.rad, scrAng, C, fade);
    }

    // Swirling glowing petals
    for (let i = 0; i < petals.length; i++) {
      const pt = petals[i];
      const age = t - pt.startT;
      if (age < 0 || age >= pt.life) continue;
      const u = age / pt.life;
      const a = smooth(0, 0.18, u) * (1 - smooth(0.68, 1, u));
      const ang = age * pt.freq + pt.phase;
      const px = pt.x0 + Math.sin(ang) * pt.ampX + ob.dx * age * 6 * sc;
      const py = pt.y0 + Math.sin(ang * 2) * pt.ampY + age * 4 * sc;
      const flip = Math.cos(ang * 2) > 0;
      p.dot(px, py, WHITE, a);
      p.dot(px + (flip ? 1 : -1), py, C[5], a * 0.9);
      if (pt.big) {
        p.dot(px, py + 1, C[4], a * 0.85);
        p.glow(px, py, 4.5, C[5], 0.3 * a);
      }
    }

    for (let mi = 0; mi < moons.length; mi++) {
      const m = moons[mi];
      if (t >= m.hitT && t < m.hitT + 0.24) {
        const u = (t - m.hitT) / 0.24;
        flare(p, ob.tx, ob.ty - m.zLift, (compact ? 22 : 34) * (1 - u * 0.55), (1 - u) * 0.9, ringPal);
      }
    }

    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      for (let mi = 0; mi < moons.length; mi++) {
        const m = moons[mi];
        if (!m.hitDone && t >= m.hitT) {
          m.hitDone = true;
          lights.add(ob.tx, ob.ty - m.zLift, compact ? 36 : 54, C[5], 0.88, 0.3);
          const nSp = compact ? 10 : 16;
          for (let k = 0; k < nSp; k++) {
            const a = R.range(0, TAU);
            const sp = R.range(38, compact ? 100 : 155);
            ps.spawn(P.SPARK, ob.tx, ob.ty - m.zLift, Math.cos(a) * sp, Math.sin(a) * sp - 15, R.range(0.18, 0.38));
          }
          for (let k = 0; k < 5; k++) {
            ps.spawn(P.STAR, ob.tx + R.range(-12, 12), ob.ty - m.zLift + R.range(-10, 10), R.range(-10, 10), -R.range(14, 34), 0.42, WHITE);
          }
        }
      }
      ps.update(dt);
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
