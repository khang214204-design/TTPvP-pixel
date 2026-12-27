// xianxia/hon-don-chung — Hỗn Độn Chung Trấn Thiên / Thần Nông Đỉnh
// A MASSIVE, ORNATE ANCIENT BRONZE-GOLD SPIRIT BELL (~44×46px dome + flared lip + top dragon handle +
// glowing Daoist rune bands + top-left specular highlight & dark ink contour) drops down over the target
// from golden clouds, slams the floor kicking up stone chunks & dust, tolls TWICE emitting expanding
// golden sonic shock rings & shimmering rune glyphs, then ascends into golden mist!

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
import { DEEP_INK } from "./_xianxia-lib.js";

const TX = 114;
const LAND = 0.48;
const TOLL1 = 0.52;
const TOLL2 = 1.18;
const D = 2.5;

export const meta = {
  name: "Hỗn Độn Chung Trấn Thiên",
  desc: "A colossal ancient bronze-gold spirit bell drops over the target, slams the earth, tolls twice with visible expanding golden sonic rings and Daoist runes, then ascends into spirit mist.",
  tags: ["xianxia", "bell", "artifact", "sonic", "ultimate", "one-shot"],
  size: [280, 180],
  origin: [74, 152],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#241604", "#5c3a0a", "#a36c14", "#e6a824", "#ffdc54", "#fff6b8", "#ffffff"],
    seed: 79,
  },
};

const GUARD = { ...READY, weapon: "hammer", fx: 12, fy: -20, sa: -0.65 };
const LIFT = { ...GUARD, crouch: 2, lean: -3, fx: -4, fy: -38, bx: 12, by: -36, sa: -1.6 };
const DROP = { ...GUARD, crouch: 5, lean: 5, fx: 20, fy: -24, bx: -7, by: -24, sa: 0.45, ffx: 12, fbx: -10, toeB: true };

export const act = {
  target: { x: TX },
  poses: [
    [-0.38, GUARD],
    [-0.08, LIFT],
    [LAND - 0.04, LIFT],
    [LAND, DROP, "snap"],
    [1.45, { ...DROP, crouch: 3, lean: 3 }],
    [2.05, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: LAND, stop: 0.16, shake: 0.36, amp: 4, push: 2.6, straw: 26, skin: "holy" },
    { t: TOLL2, stop: 0.12, shake: 0.28, amp: 3, push: -2.2, straw: 16, skin: "holy" },
    { t: 2.1, push: 0, straw: 0, flash: 0, skin: null },
  ],
  dust: [{ t: LAND, x: 12, n: 7, dir: 1 }],
};

/**
 * Draw an ornate colossal Ancient Bronze-Gold Spirit Bell (~44×46px) resting at base (cx, baseY).
 * `tollGlow` (0..1) lights up the etched ancient Daoist bands & rim on each toll!
 */
function drawChaosBell(p, cx, baseY, sc, tollGlow, vibX, C, alpha) {
  if (alpha <= 0.02 || sc <= 0.1) return;
  const x = cx + vibX;
  const y = baseY;
  const wTop = 14 * sc;
  const wBot = 22 * sc;
  const h = 40 * sc;

  // Bell silhouette points (rounded crown dome + waist + flared bronze lip)
  const bellPts = [
    [x - wBot, y],
    [x - wBot * 0.86, y - h * 0.22],
    [x - wTop * 1.15, y - h * 0.72],
    [x - wTop * 0.78, y - h * 0.94],
    [x, y - h],
    [x + wTop * 0.78, y - h * 0.94],
    [x + wTop * 1.15, y - h * 0.72],
    [x + wBot * 0.86, y - h * 0.22],
    [x + wBot, y],
  ];

  // Soft spirit aura around bell
  p.glow(x, y - h * 0.5, 36 * sc + tollGlow * 14, C[4], (0.45 + tollGlow * 0.5) * alpha);

  // 1) Top dragon-loop suspension handle (Bồ Lao dragon knob)
  p.ring(x, y - h - 4.5 * sc, 5.5 * sc, 2.6 * sc, DEEP_INK, alpha);
  p.ring(x, y - h - 4.5 * sc, 4.5 * sc, 1.6 * sc, C[4], alpha);
  p.dot(x - 2 * sc, y - h - 8 * sc, WHITE, alpha);

  // 2) Dark ink outer bell contour (shifted +/-1px)
  const inkPts = bellPts.map(([px, py]) => [px + (px < x ? -1.4 : px > x ? 1.4 : 0), py + (py < y - h * 0.5 ? -1.2 : 0.8)]);
  p.poly(inkPts, DEEP_INK, alpha);

  // 3) Bronze-gold 3D cylindrical shaded body (left sunlit, center warm gold, right deep bronze)
  p.poly(bellPts, (lx, ly) => {
    const nx = (lx - x) / Math.max(1, wBot); // -1 left .. +1 right
    const ny = (y - ly) / Math.max(1, h); // 0 bottom .. 1 top
    // Glowing Daoist rune band at mid-height & upper shoulder!
    const inBand1 = Math.abs(ny - 0.34) < 0.085;
    const inBand2 = Math.abs(ny - 0.68) < 0.065;
    if (inBand1 || inBand2) {
      const glyphOn = (((Math.round((lx - x) * 0.8) + Math.round(ly * 0.6)) & 3) !== 0);
      if (glyphOn) return tollGlow > 0.35 ? WHITE : C[6];
      return C[1];
    }
    // Cylindrical lighting ramp (bright specular column on left-center at nx = -0.35)
    const spec = Math.exp(-(((nx + 0.35) / 0.26) ** 2));
    if (spec > 0.72 || tollGlow > 0.72) return C[6];
    if (spec > 0.35 || nx < 0.05) return C[4];
    if (nx < 0.45) return C[3];
    return C[1];
  }, alpha);

  // 4) Flattened perspective bronze bell lip & dark inner mouth (NO circular hang!)
  p.ellipse(x, y, wBot, 3.8 * sc, DEEP_INK, alpha);
  for (let i = 0; i <= 28; i++) {
    const g = (i / 28) * Math.PI;
    const rx = x + Math.cos(g) * wBot;
    const ry = y + Math.sin(g) * 3.8 * sc;
    p.dot(rx, ry, tollGlow > 0.35 ? WHITE : C[5], alpha);
    p.dot(rx, ry - 1, C[6], alpha * 0.85);
  }

  // 5) Crisp decorative rivets/bosses across upper bell shoulder & left specular edge
  for (let k = -2; k <= 2; k++) {
    const rx = x + k * 5.2 * sc;
    const ry = y - h * 0.52;
    p.circle(rx, ry, 1.3 * sc, DEEP_INK, alpha);
    p.px(rx - 0.5, ry - 0.5, tollGlow > 0.3 ? WHITE : C[6]);
  }
  p.line(x - wTop * 0.85, y - h * 0.76, x - wBot * 0.76, y - h * 0.18, WHITE, alpha * 0.85);

  if (tollGlow > 0.15) {
    sparkle(p, x, y - h * 0.34, 8 * tollGlow * sc, WHITE, C[5], tollGlow * alpha);
  }
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  let t = 0;
  let landDone = false;
  let toll2Done = false;

  const spawnTollBurst = (power) => {
    lights.add(tx, -18, 76 * power, WHITE, 1.15 * power, 0.38);
    const nSp = Math.round(24 * power);
    for (let k = 0; k < nSp; k++) {
      const a = R.range(-Math.PI, 0);
      const sp = R.range(55, 195 * power);
      ps.spawn(P.SPARK, tx + R.range(-18, 18), -4, Math.cos(a) * sp, Math.sin(a) * sp - 24, R.range(0.22, 0.52));
    }
    for (let k = 0; k < 10; k++) {
      ps.spawn(P.DUST, tx + R.range(-22, 22), -2, R.range(-100, 100), R.range(-30, -6), R.range(0.4, 0.7), C[4], R.range(5, 8));
    }
  };

  function drawLayer(p, far) {
    if (t >= D) return;

    // Expanding golden sonic shockwaves on BOTH Tolls (TOLL1 & TOLL2)!
    for (const tollT of [TOLL1, TOLL2]) {
      if (t >= tollT && t < tollT + 0.75) {
        const u = (t - tollT) / 0.75;
        const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
        const rFloor = 18 + ease.outExpo(u) * 72;
        band(p, tx, 0, rFloor, 0.22, 4.5 * (1 - u), (1 - u), [WHITE, C[6], C[5], C[3]], keep, u < 0.25);
        // Volumetric mid-air spherical golden sonic wave rings!
        if (!far) {
          const rAir = 20 + ease.outQuad(u) * 58;
          p.glowRing(tx, -22, rAir, 5, C[5], (1 - u) * 0.7);
          p.ring(tx, -22, rAir, 1.5, u < 0.3 ? WHITE : C[6], (1 - u) * 0.9);
          // Shimmering floating rune dots riding the sonic wave
          for (let k = 0; k < 8; k++) {
            const a = u * 1.4 + (k * TAU) / 8;
            p.dot(tx + Math.cos(a) * rAir, -22 + Math.sin(a) * rAir * 0.65, WHITE, (1 - u) * 0.9);
          }
        }
      }
    }

    if (far) {
      // Soft feathered golden clouds parting high overhead as the bell descends
      if (t < 0.72) {
        const cf = smooth(0, 0.16, t) * (1 - smooth(0.45, 0.72, t));
        for (const [ox, oy, rr] of [[-24, -84, 15], [-10, -88, 18], [8, -88, 19], [24, -84, 15], [0, -82, 16]]) {
          p.disc(tx + ox, oy, rr, C[5], (d) => (1 - d * d) * 0.22 * cf);
        }
        p.glow(tx, -86, 44, C[5], 0.35 * cf);
      }
      return;
    }

    // ---- FRONT LAYER: Colossal Ancient Spirit Bell ----
    if (t >= 0.06 && t < D - 0.05) {
      let by = -86;
      let sc = 1.0;
      let alpha = clamp((t - 0.06) / 0.18);
      let vibX = 0;
      let tollGlow = 0;

      if (t < LAND) {
        const u = ease.inQuad(clamp((t - 0.06) / (LAND - 0.06)));
        by = -86 + u * 86;
        sc = 0.85 + u * 0.2;
      } else if (t < 1.85) {
        by = 0;
        sc = 1.05;
        for (const tollT of [TOLL1, TOLL2]) {
          const dtT = t - tollT;
          if (dtT >= 0 && dtT < 0.42) {
            const k = 1 - dtT / 0.42;
            vibX += Math.sin(dtT * 110) * k * 2.5;
            tollGlow = Math.max(tollGlow, k);
          }
        }
      } else {
        // Ascending back into golden spirit mist!
        const u = clamp((t - 1.85) / (D - 1.9));
        by = -ease.inQuad(u) * 48;
        sc = 1.05 - u * 0.15;
        alpha = 1 - u;
        p.disc(tx, by - 14, 24 * u, C[5], 0.25 * (1 - u));
      }

      drawChaosBell(p, tx, by, sc, tollGlow, vibX, C, alpha);
    }

    // Impact flash on slam & second toll
    for (const tollT of [LAND, TOLL2]) {
      if (t >= tollT && t < tollT + 0.2) {
        const u = (t - tollT) / 0.2;
        flare(p, tx, -16, 44 * (1 - u * 0.6), (1 - u) * 0.9, [WHITE, C[6], C[5], C[3]]);
      }
    }

    bits.draw(p);
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!landDone && t >= LAND) {
        landDone = true;
        spawnTollBurst(1.0);
        for (let k = 0; k < 12; k++) {
          bits.add({
            kind: B.CHUNK,
            x: tx + R.range(-20, 20),
            y: -2,
            vx: R.range(-135, 135),
            vy: R.range(-165, -55),
            a: R.range(0, TAU),
            va: R.range(-9, 9),
            s: R.range(1.6, 2.8),
            c: C[2],
            life: R.range(0.55, 1.0),
            bounce: 0.35,
          });
        }
      }
      if (!toll2Done && t >= TOLL2) {
        toll2Done = true;
        spawnTollBurst(0.85);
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
