// xianxia/phi-kiem-ho-than — Thanh Trúc Phong Vân Kiếm Hạp / Ngự Kiếm Phi Thứ
// 7 crisp pixel-art Flying Swords erupt into a tilted 3D orbit behind & in front of the hero
// (drawBack / draw split) with glowing curved energy ribbons, then lock onto the target and dart
// forward sequentially in converging curved trajectories, piercing with parry sparks & cross-glints!

import {
  Particles,
  Lights,
  P,
  Rng,
  fit,
  band,
  sparkle,
  clamp,
  smooth,
  ease,
  TAU,
  WHITE,
  READY,
} from "../../../pixelfx/src/core/index.js";
import { drawFlyingSword } from "./_xianxia-lib.js";

const TX = 114;
const D = 2.05;

export const meta = {
  name: "Phi Kiếm Hộ Thân",
  desc: "Seven flying swords erupt into a 3D orbital halo around the hero with trailing spirit ribbons, then lock on and pierce the target sequentially in curved arcs.",
  tags: ["xianxia", "sword", "artifact", "homing", "one-shot"],
  size: [264, 152],
  origin: [64, 134],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#051a14", "#0c4a38", "#168a68", "#2fd49c", "#8efad4", "#e6fff6", "#ffffff"],
    seed: 37,
  },
};

const GUARD = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.75 };
const SEAL = { ...GUARD, turn: 0.9, crouch: 2, lean: -2, fx: 2, fy: -34, bx: 11, by: -26, sa: -1.4 };
const COMMAND = { ...GUARD, crouch: 3, lean: 4, fx: 20, fy: -27, bx: -6, by: -22, sa: 0.08, ffx: 11, fbx: -8 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.32, GUARD],
    [-0.08, SEAL],
    [0.52, SEAL],
    [0.6, COMMAND, "snap"],
    [1.45, { ...COMMAND, crouch: 2, lean: 2 }],
    [1.85, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: 0.84, stop: 0.07, shake: 0.14, amp: 2, push: 1.6, straw: 10, flash: 0.06 },
    { t: 1.06, stop: 0.05, shake: 0.12, amp: 2, push: -1.2, straw: 10, flash: 0.06 },
    { t: 1.28, stop: 0.08, shake: 0.18, amp: 2, push: 2.2, straw: 14, flash: 0.07 },
  ],
  dust: [{ t: 0.6, x: 10, n: 5, dir: 1 }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();

  // 7 flying swords with staggered launch times and distinct curved arcs (high, mid, low)
  const N = 7;
  const swords = [];
  for (let i = 0; i < N; i++) {
    const launchT = 0.62 + i * 0.105;
    const flight = 0.22;
    const arcLift = ((i % 3) - 1) * 32 + (i % 2 === 0 ? -12 : 8);
    swords.push({
      phase0: (i * TAU) / N,
      orbitR: 26 + (i % 2) * 5,
      orbitY: -26 + ((i % 3) - 1) * 7,
      launchT,
      hitT: launchT + flight,
      endT: launchT + flight + 0.24,
      arcLift,
      hitY: -26 + R.range(-10, 8),
      len: 17 + (i % 3) * 2,
      hitDone: false,
    });
  }

  let t = 0;

  // Position of sword i at time tt (returns { x, y, ang, far, alpha })
  function swordState(s, tt) {
    if (tt < 0.02 || tt >= s.endT) return null;
    if (tt < s.launchT) {
      const open = ease.outBack(clamp(tt / 0.26));
      const angOrb = s.phase0 + tt * 5.2;
      const x = Math.cos(angOrb) * s.orbitR * open;
      const y = s.orbitY + Math.sin(angOrb) * 10 * open;
      const far = Math.sin(angOrb) < 0;
      // Tangent angle during orbit, smoothly pivoting toward target just before launch!
      const tanAng = Math.atan2(Math.cos(angOrb) * 10, -Math.sin(angOrb) * s.orbitR);
      const aimAng = Math.atan2(s.hitY - y, tx - x);
      const aimBlend = smooth(s.launchT - 0.14, s.launchT, tt);
      const ang = tanAng + (aimAng - tanAng) * aimBlend;
      return { x, y, ang, far, alpha: clamp(tt / 0.12) };
    }
    // Quadratic Bezier curved homing dart piercing through the target!
    const u = (tt - s.launchT) / (s.hitT - s.launchT); // 0..1 to target, 1..2.1 exit behind target
    const ang0 = s.phase0 + s.launchT * 5.2;
    const sx = Math.cos(ang0) * s.orbitR;
    const sy = s.orbitY + Math.sin(ang0) * 10;
    const mx = (sx + tx) * 0.52;
    const my = (sy + s.hitY) * 0.5 + s.arcLift;
    const ex = tx + 24;
    const ey = s.hitY + (s.hitY - my) * 0.35;
    const clampedU = Math.min(1.38, u);
    const k = clampedU <= 1 ? ease.inQuad(clampedU) : 1 + (clampedU - 1) * 0.9;
    const tBez = clamp(k * 0.82, 0, 1);
    const inv = 1 - tBez;
    const x = inv * inv * sx + 2 * inv * tBez * mx + tBez * tBez * ex;
    const y = inv * inv * sy + 2 * inv * tBez * my + tBez * tBez * ey;
    const dx = 2 * inv * (mx - sx) + 2 * tBez * (ex - mx);
    const dy = 2 * inv * (my - sy) + 2 * tBez * (ey - my);
    const fade = u > 1 ? 1 - clamp((tt - s.hitT) / (s.endT - s.hitT)) : 1;
    return { x, y, ang: Math.atan2(dy, dx), far: false, alpha: fade };
  }

  function drawLayer(p, far) {
    if (t >= D) return;
    // Orbital guard ring around hero during Phase 1
    if (t < 1.25) {
      const rFade = smooth(0, 0.18, t) * (1 - smooth(0.8, 1.25, t));
      if (rFade > 0.02) {
        const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
        band(p, 0, -24, 28 * ease.outQuad(clamp(t / 0.25)), 0.36, 2.2, rFade * 0.72, [WHITE, C[6], C[4], C[2]], keep, false);
        band(p, 0, 0, 22, 0.22, 1.8, rFade * 0.5, [C[6], C[4], C[2]], keep, false);
      }
    }

    for (const s of swords) {
      const cur = swordState(s, t);
      if (!cur || cur.far !== far) continue;

      // Flowing luminous energy ribbon trailing each flying sword (5 sampled trail points)
      const pts = [];
      for (let k = 4; k >= 0; k--) {
        const prev = swordState(s, t - k * 0.026);
        if (prev) pts.push([prev.x, prev.y]);
      }
      if (pts.length > 1) {
        for (let i = 1; i < pts.length; i++) {
          const u = i / (pts.length - 1);
          p.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], u > 0.65 ? C[6] : C[4], cur.alpha * u * 0.9);
          if (i === pts.length - 1) {
            p.glowLine(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], 5, C[5], cur.alpha * 0.55);
          }
        }
      }

      drawFlyingSword(p, cur.x, cur.y, cur.ang, s.len, C, {
        alpha: cur.alpha,
        glowK: t >= s.launchT ? 0.8 : 0.45,
      });
    }

    if (!far) {
      // Crisp cross-glint flashes at each sword impact point
      for (const s of swords) {
        if (t >= s.hitT && t < s.hitT + 0.18) {
          const u = (t - s.hitT) / 0.18;
          sparkle(p, tx, s.hitY, 10 * (1 - u * 0.45), WHITE, C[5], (1 - u) * 0.95);
        }
      }
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      for (const s of swords) {
        if (!s.hitDone && t >= s.hitT) {
          s.hitDone = true;
          lights.add(tx, s.hitY, 28, WHITE, 0.78, 0.22);
          for (let k = 0; k < 9; k++) {
            const a = R.range(0, TAU);
            const sp = R.range(60, 175);
            ps.spawn(P.SPARK, tx + R.range(-3, 3), s.hitY, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.14, 0.34));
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
