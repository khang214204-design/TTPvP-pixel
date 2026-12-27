// xianxia/nhu-lai-than-chuong — Như Lai Thần Chưởng / Đại Hoang Tù Thiên Chỉ
// A radiant Sacred Lotus Halo & Mandala opens high above the target with descending golden light shafts;
// a GIANT, SCULPTED, GLOWING GOLDEN PIXEL-ART BUDDHA PALM (~46×52px with 5 distinct sculpted fingers,
// palm Dharma emblem, dark bronze-gold outline & white-hot rim) slams down from the sky onto the target,
// shattering stone chunks, erupting golden lotus petals, shock rings, and leaving a glowing crater!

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
import { drawLotus, DEEP_INK } from "./_xianxia-lib.js";

const TX = 114;
const SLAM = 0.62;
const D = 2.5;

export const meta = {
  name: "Như Lai Thần Chưởng",
  desc: "A sacred golden lotus mandala opens overhead as a colossal sculpted golden Buddha Palm slams from heaven onto the target, shattering stone and leaving a glowing palm crater.",
  tags: ["xianxia", "holy", "buddha", "palm", "ultimate", "one-shot"],
  size: [280, 180],
  origin: [74, 152],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#241604", "#5c3a0a", "#a36c14", "#e6a824", "#ffdc54", "#fff6b8", "#ffffff"],
    seed: 67,
  },
};

const PRAYER = { ...READY, turn: 1.0, crouch: 2, lean: -2, fx: 5, fy: -29, bx: 7, by: -29, ffx: 4, fbx: -4 };
const RAISE = { ...READY, turn: 1.1, crouch: 0, lean: -3, fx: -10, fy: -42, bx: 12, by: -42, ffx: -2, fbx: 4 };
const PRESS = { ...READY, crouch: 6, lean: 6, fx: 20, fy: -22, bx: -6, by: -24, ffx: 12, fbx: -10, toeB: true, ghost: 1 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.45, PRAYER],
    [-0.1, RAISE],
    [SLAM - 0.08, { ...RAISE, y: -2 }],
    [SLAM, PRESS, "snap"],
    [1.45, { ...PRESS, crouch: 4, lean: 3 }],
    [2.05, READY],
    [D, READY],
  ],
  hits: [
    { t: SLAM, stop: 0.18, shake: 0.42, amp: 4, push: 3.2, straw: 32, skin: "holy" },
    { t: 0.92, stop: 0.04, shake: 0.15, amp: 2, push: -1.6, straw: 10 },
    { t: 2.1, push: 0, straw: 0, flash: 0, skin: null },
  ],
  dust: [{ t: SLAM, x: 14, n: 8, dir: 1 }],
};

/**
 * Draw a sculpted, colossal golden pixel-art Buddha Palm (~46×52px) centered at (cx, cy).
 * Open sacred hand silhouette: 5 distinct sculpted fingers + broad palm + luminous Dharma chakra mark!
 */
function drawBuddhaPalm(p, cx, cy, sc, C, alpha) {
  if (alpha <= 0.02 || sc <= 0.1) return;
  const s = sc;

  // Finger specs: [offsetX, baseY, tipX, tipY, width] — Thumb (left), Index, Middle, Ring, Pinky
  const fingers = [
    [-16, 4, -22, -7, 3.6],
    [-10, -6, -11, -24, 3.6],
    [-2.5, -8, -2.5, -28, 3.9],
    [5.5, -7, 6.5, -25, 3.6],
    [13, -3, 15.5, -18, 3.2],
  ];

  // Outer golden aura behind the colossal hand (balanced so center Dharma Wheel stays razor crisp!)
  p.glow(cx, cy - 4 * s, 32 * s, C[4], 0.45 * alpha);
  p.glow(cx, cy + 2 * s, 14 * s, WHITE, 0.22 * alpha);

  // 1) Dark bronze-ink contour pass (hand + all 5 fingers + wrist cuff)
  p.ellipse(cx, cy + 5 * s, 16.5 * s, 14.5 * s, DEEP_INK, alpha);
  p.rect(cx - 10 * s, cy + 16 * s, 20 * s, 7 * s, DEEP_INK, alpha);
  for (const [bx, by, tx, ty, w] of fingers) {
    p.beam(cx + bx * s, cy + by * s, cx + tx * s, cy + ty * s, (w * 2 + 2.2) * s, DEEP_INK, alpha);
  }

  // 2) Warm sculpted gold body pass (darker right/bottom shadow, bright top-left light)
  p.ellipse(cx, cy + 5 * s, 15 * s, 13 * s, C[3], alpha);
  p.ellipse(cx - 2 * s, cy + 3 * s, 12.5 * s, 10.5 * s, C[4], alpha);
  p.ellipse(cx - 3.5 * s, cy + 1.5 * s, 8.5 * s, 7.5 * s, C[5], alpha);

  // Ornate wrist bangle at palm base
  p.rect(cx - 9 * s, cy + 16.5 * s, 18 * s, 5.5 * s, C[2], alpha);
  p.line(cx - 9 * s, cy + 17 * s, cx + 9 * s, cy + 17 * s, C[6], alpha);
  p.line(cx - 8 * s, cy + 19.5 * s, cx + 8 * s, cy + 19.5 * s, WHITE, alpha * 0.8);

  // Sculpted 5 fingers with dark crease separation, gold volume, and bright sunlit ridges
  for (const [bx, by, tx, ty, w] of fingers) {
    p.beam(cx + bx * s, cy + by * s, cx + tx * s, cy + ty * s, w * 2 * s, C[3], alpha);
    p.beam(cx + (bx - 0.8) * s, cy + (by - 0.5) * s, cx + (tx - 0.8) * s, cy + (ty - 0.5) * s, w * 1.25 * s, C[5], alpha);
    p.line(cx + (bx - 1.2) * s, cy + by * s, cx + (tx - 1.0) * s, cy + ty * s, WHITE, alpha * 0.9);
    // Finger joint creases
    const mx = (bx + tx) * 0.52;
    const my = (by + ty) * 0.52;
    p.line(cx + (mx - 1.8) * s, cy + my * s, cx + (mx + 1.6) * s, cy + my * s, C[2], alpha * 0.75);
  }

  // Sculpted palm heel creases & sacred Dharma Wheel / Svastika-Lotus emblem in center of palm!
  p.arc(cx - 2 * s, cy + 7 * s, 10 * s, 1.4 * s, -2.5, -0.4, C[2], alpha * 0.85);
  p.ring(cx, cy + 5 * s, 6.2 * s, 1.5 * s, WHITE, alpha);
  p.ring(cx, cy + 5 * s, 3.0 * s, 1.2 * s, C[6], alpha);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    p.line(cx + Math.cos(a) * 2.8 * s, cy + 5 * s + Math.sin(a) * 2.8 * s, cx + Math.cos(a) * 6.0 * s, cy + 5 * s + Math.sin(a) * 6.0 * s, WHITE, alpha);
  }
  sparkle(p, cx, cy + 5 * s, 5 * s, WHITE, C[5], 0.85 * alpha);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  // Floating golden lotus petals bursting outward on impact
  const petals = [];
  for (let i = 0; i < 18; i++) {
    const a = R.range(-Math.PI, 0);
    petals.push({
      x: tx + R.range(-16, 16),
      y: -6,
      vx: Math.cos(a) * R.range(42, 130),
      vy: Math.sin(a) * R.range(55, 135) - 20,
      phase: R.range(0, TAU),
      life: R.range(0.75, 1.35),
      age: -1,
    });
  }

  let t = 0;
  let slamDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;

    // Sacred Golden Mandala Halo cleanly framed inside top viewport + descending rays
    if (far && t < 1.75) {
      const mFade = smooth(0, 0.24, t) * (1 - smooth(1.25, 1.75, t));
      if (mFade > 0.02) {
        const mr = 32 * ease.outBack(clamp(t / 0.3));
        const my = -96;
        p.glow(tx, my, mr * 1.4, C[4], 0.42 * mFade);
        p.ring(tx, my, mr, 2, C[6], mFade);
        p.ring(tx, my, mr * 0.72, 1.5, WHITE, mFade * 0.85);
        for (let k = 0; k < 12; k++) {
          const a = t * 0.7 + (k * TAU) / 12;
          p.line(tx + Math.cos(a) * mr * 0.72, my + Math.sin(a) * mr * 0.72, tx + Math.cos(a) * mr, my + Math.sin(a) * mr, C[5], mFade);
        }
        // Descending golden light rays parting clouds
        for (let k = -2; k <= 2; k++) {
          const rx = tx + k * 12;
          p.glowLine(rx, my, rx + k * 5, 0, 9, C[4], 0.22 * mFade);
          p.line(rx, my + 4, rx + k * 4, -4, C[6], 0.32 * mFade);
        }
      }
    }

    // Blooming Sacred Lotus & Glowing Palm Crater on the floor
    if (t >= SLAM) {
      const since = t - SLAM;
      const craterFade = 1 - smooth(1.2, D - SLAM - 0.05, since);
      if (craterFade > 0.02) {
        const open = ease.outBack(clamp(since / 0.28));
        drawLotus(p, tx, 2, 42, 0.24, open, since * 0.5, C, far, craterFade * 0.9);
      }
      // Expanding shock rings on slam
      if (since < 0.65) {
        const u = since / 0.65;
        const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
        band(p, tx, 0, 14 + ease.outExpo(u) * 66, 0.22, 5.2 * (1 - u), (1 - u), [WHITE, C[6], C[5], C[3]], keep, u < 0.25);
        if (u > 0.1) {
          const u2 = clamp((u - 0.1) / 0.82);
          band(p, tx, 0, 10 + ease.outQuad(u2) * 46, 0.22, 3 * (1 - u2), (1 - u2) * 0.8, [C[6], C[4], C[2]], keep, false);
        }
      }
    }

    if (far) return;

    // ---- FRONT LAYER: Colossal Sculpted Golden Buddha Palm descending & pressing down! ----
    if (t >= 0.12 && t < 2.25) {
      let py = -96;
      let sc = 0.72;
      let alpha = clamp((t - 0.12) / 0.22);
      if (t < 0.44) {
        const u = clamp((t - 0.12) / 0.32);
        py = -96 + u * 6;
        sc = 0.65 + ease.outBack(u) * 0.35;
      } else if (t < SLAM) {
        const u = ease.inQuad((t - 0.44) / (SLAM - 0.44));
        py = -90 + u * 68;
        sc = 1.0 + u * 0.12;
        // Golden air-compression speed streaks above descending palm
        for (let k = -2; k <= 2; k++) {
          p.line(tx + k * 11, py - 34, tx + k * 11, py - 12, WHITE, 0.7);
        }
      } else {
        const since = t - SLAM;
        const press = Math.min(1, since / 0.14);
        py = -22 + press * 5;
        sc = 1.12 - press * 0.06;
        alpha = 1 - smooth(1.0, 1.6, since);
      }
      drawBuddhaPalm(p, tx, py, sc, C, alpha);
    }

    // Blinding golden impact flare
    if (t >= SLAM && t < SLAM + 0.25) {
      const u = (t - SLAM) / 0.25;
      flare(p, tx, -12, 52 * (1 - u * 0.6), (1 - u), [WHITE, C[6], C[5], C[3]]);
    }

    // Drifting golden lotus petals
    for (const pt of petals) {
      if (pt.age < 0 || pt.age >= pt.life) continue;
      const u = pt.age / pt.life;
      const a = (1 - smooth(0.6, 1, u));
      const flutter = Math.sin(pt.age * 9 + pt.phase) * 2;
      p.px(pt.x, pt.y, WHITE);
      p.dot(pt.x + 1, pt.y + (flutter > 0 ? 1 : 0), C[5], a);
      p.dot(pt.x - 1, pt.y, C[4], a * 0.8);
      p.glow(pt.x, pt.y, 4, C[5], 0.35 * a);
    }

    bits.draw(p);
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!slamDone && t >= SLAM) {
        slamDone = true;
        lights.add(tx, -10, 86, WHITE, 1.25, 0.42);
        for (const pt of petals) pt.age = 0;
        for (let k = 0; k < 30; k++) {
          const a = R.range(-Math.PI, 0);
          const sp = R.range(60, 220);
          ps.spawn(P.SPARK, tx + R.range(-16, 16), -4, Math.cos(a) * sp, Math.sin(a) * sp - 30, R.range(0.22, 0.55));
        }
        for (let k = 0; k < 14; k++) {
          bits.add({
            kind: B.CHUNK,
            x: tx + R.range(-18, 18),
            y: -2,
            vx: R.range(-140, 140),
            vy: R.range(-180, -60),
            a: R.range(0, TAU),
            va: R.range(-10, 10),
            s: R.range(1.6, 3.0),
            c: C[2],
            life: R.range(0.55, 1.05),
            bounce: 0.32,
          });
        }
        for (let k = 0; k < 12; k++) {
          ps.spawn(P.DUST, tx + R.range(-20, 20), -2, R.range(-105, 105), R.range(-36, -8), R.range(0.4, 0.75), C[4], R.range(5, 9));
        }
      }
      for (const pt of petals) {
        if (pt.age < 0 || pt.age >= pt.life) continue;
        pt.age += dt;
        pt.vx *= 1 - 1.6 * dt;
        pt.vy += 85 * dt;
        pt.x += (pt.vx + Math.sin(pt.age * 7 + pt.phase) * 18) * dt;
        pt.y = Math.min(-1, pt.y + pt.vy * dt);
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
