// xianxia/tien-am-lien-hoa — Phượng Cầu Hoàng / Quảng Lăng Tuyệt Hưởng / Hợp Hoan Nguyệt Hoa
// Pure Eastern musical & illusory beauty (ZERO sci-fi EMP!):
// - Sweeping crescent moon-blade ribbons & ink-jade concentric musical shockwaves expanding gracefully from caster to target.
// - A Blooming Multi-Petal Spirit Lotus opening beneath the target, floating luminous Eastern musical wave ripples &
//   crescent glints, and a shower of drifting glowing cherry/lotus petals swirling in figure-eight wind currents!

import {
  Particles,
  Lights,
  P,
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
import { drawLotus, DEEP_INK } from "./_xianxia-lib.js";

const TX = 114;
const HIT1 = 0.36;
const HIT2 = 0.72;
const D = 2.3;

export const meta = {
  name: "Tiên Âm Liên Hoa",
  desc: "Sweeping crescent moon-blade ribbons, concentric jade musical ripples, a blooming spirit lotus under the target, and swirling luminous cherry/lotus petals.",
  tags: ["xianxia", "music", "lotus", "illusion", "petals", "one-shot"],
  size: [272, 168],
  origin: [68, 142],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#04181a", "#0a444a", "#107c7e", "#1ec2b4", "#70f2d8", "#d8fff6", "#ffffff"],
    seed: 103,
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

/** Crisp pixel-art Eastern Crescent Moon Blade gliding through the air. */
function drawCrescentMoon(p, cx, cy, r, rot, C, alpha) {
  if (alpha <= 0.02 || r < 3) return;
  p.glow(cx, cy, r * 1.6, C[4], 0.55 * alpha);
  // Swept crescent moon arc: thick glowing center tapering to sharp horns
  p.arc(cx, cy, r, (u) => r * 0.42 * Math.sin(u * Math.PI), rot - 1.35, rot + 1.35, (u, v) => (v > 0.72 ? WHITE : v > 0.38 ? C[5] : C[3]), alpha);
  // Crisp outer white razor glint + inner dark ink contour
  p.arc(cx, cy, r + 0.5, 1.0, rot - 1.2, rot + 1.2, WHITE, alpha * 0.9);
  p.arc(cx, cy, r - r * 0.38, 0.9, rot - 1.05, rot + 1.05, DEEP_INK, alpha * 0.65);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[4]] });
  const lights = new Lights();

  // 24 luminous drifting spirit/cherry petals swirling in graceful figure-eight wind currents!
  const petals = [];
  for (let i = 0; i < 24; i++) {
    petals.push({
      x0: R.range(10, tx + 32),
      y0: -R.range(10, 74),
      phase: R.range(0, TAU),
      freq: R.range(2.2, 4.2),
      ampX: R.range(12, 26),
      ampY: R.range(6, 15),
      startT: R.range(0.05, 0.7),
      life: R.range(1.1, 1.75),
      big: R.chance(0.45),
    });
  }

  // 2 Crescent Moon-Blade Waves sent from hero -> target
  const moons = [
    { launchT: 0.1, hitT: HIT1, yOff: -28, rad: 15, hitDone: false },
    { launchT: 0.46, hitT: HIT2, yOff: -24, rad: 20, hitDone: false },
  ];

  let t = 0;

  function drawLayer(p, far) {
    if (t >= D) return;

    // Blooming Multi-Petal Spirit Lotus unfolding gracefully beneath target!
    if (t >= HIT1 - 0.06) {
      const since = t - (HIT1 - 0.06);
      const lFade = smooth(0, 0.25, since) * (1 - smooth(1.35, D - HIT1, since));
      if (lFade > 0.02) {
        const open = ease.outBack(clamp(since / 0.42));
        drawLotus(p, tx, 2, 44, 0.25, open, since * 0.85, C, far, lFade);
      }
    }

    // Concentric musical shockwave ripples expanding from hero & target!
    for (const waveT of [0.12, HIT1, HIT2]) {
      if (t >= waveT && t < waveT + 0.85) {
        const u = (t - waveT) / 0.85;
        const cx = waveT === 0.12 ? 12 : tx;
        const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
        const r = 10 + ease.outQuad(u) * (waveT === HIT2 ? 64 : 44);
        band(p, cx, 0, r, 0.23, 3.0 * (1 - u), (1 - u) * 0.9, [WHITE, C[6], C[5], C[3]], keep, u < 0.25);
        // Translucent musical harmonic sine wave ribbon arcing across the air!
        if (!far && waveT !== 0.12) {
          const pts = [];
          const span = 38 + u * 30;
          for (let k = -8; k <= 8; k++) {
            const frac = k / 8;
            const wx = tx + frac * span;
            const wy = -28 - u * 18 + Math.sin(frac * Math.PI * 2.5 + t * 14) * (7 * (1 - u));
            pts.push([wx, wy]);
          }
          p.polyline(pts, u < 0.35 ? WHITE : C[5], (1 - u) * 0.85);
        }
      }
    }

    if (far) return;

    // ---- FRONT LAYER: Sweeping Crescent Moon-Blades + Silk Ribbons ----
    for (const m of moons) {
      if (t < m.launchT || t > m.hitT + 0.32) continue;
      const u = (t - m.launchT) / (m.hitT - m.launchT);
      const x = 18 + ease.outQuad(Math.min(1.25, u)) * (tx - 16);
      const y = m.yOff - Math.sin(Math.min(1, u) * Math.PI) * 10;
      const fade = u > 1 ? 1 - clamp((t - m.hitT) / 0.32) : clamp((t - m.launchT) / 0.08);

      // Graceful twin silk/musical ribbon trails behind crescent blade
      for (const sgn of [-1, 1]) {
        const rPts = [];
        for (let k = 0; k <= 7; k++) {
          const frac = k / 7;
          const rx = x - frac * 38;
          const ry = y + sgn * Math.sin(frac * 5 + t * 14) * 6 * (1 - frac * 0.4);
          rPts.push([rx, ry]);
        }
        p.polyline(rPts, sgn < 0 ? C[6] : C[4], fade * 0.78);
      }

      drawCrescentMoon(p, x, y, m.rad, 0, C, fade);
    }

    // Drifting glowing cherry/lotus petals swirling in figure-eight wind currents!
    for (const pt of petals) {
      const age = t - pt.startT;
      if (age < 0 || age >= pt.life) continue;
      const u = age / pt.life;
      const a = smooth(0, 0.18, u) * (1 - smooth(0.68, 1, u));
      const ang = age * pt.freq + pt.phase;
      // Figure-8 Lissajous swirl drifting gracefully right & slightly down
      const px = pt.x0 + Math.sin(ang) * pt.ampX + age * 14;
      const py = pt.y0 + Math.sin(ang * 2) * pt.ampY + age * 6;
      const flip = Math.cos(ang * 2) > 0;
      p.dot(px, py, WHITE, a);
      p.dot(px + (flip ? 1 : -1), py, C[5], a * 0.9);
      if (pt.big) {
        p.dot(px, py + 1, C[4], a * 0.85);
        p.glow(px, py, 5, C[5], 0.32 * a);
      }
    }

    // Impact crescent glints
    for (const m of moons) {
      if (t >= m.hitT && t < m.hitT + 0.24) {
        const u = (t - m.hitT) / 0.24;
        flare(p, tx, m.yOff, 34 * (1 - u * 0.55), (1 - u) * 0.9, [WHITE, C[6], C[5], C[3]]);
      }
    }

    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      for (const m of moons) {
        if (!m.hitDone && t >= m.hitT) {
          m.hitDone = true;
          lights.add(tx, m.yOff, 54, C[5], 0.9, 0.32);
          for (let k = 0; k < 16; k++) {
            const a = R.range(0, TAU);
            const sp = R.range(45, 155);
            ps.spawn(P.SPARK, tx, m.yOff, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.18, 0.42));
          }
          for (let k = 0; k < 6; k++) {
            ps.spawn(P.STAR, tx + R.range(-18, 18), m.yOff + R.range(-16, 16), R.range(-12, 12), -R.range(18, 42), 0.45, WHITE);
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
