// xianxia/van-kiem-quy-tong — Vạn Kiếm Quy Tông / Tru Tiên Cổ Kiếm
// Phase 1 (0..0.42s): Rotating Taiji-Bagua floor ring + Celestial Sword Halo overhead with 16 pixel-art flying swords fanning out.
// Phase 2 (0.42..1.48s): Colossal 54px Tru Tiên Greatsword plunges onto the target with white flash, shock ring & sparks,
// followed by 15 flying swords plunging down and sticking vertically into the ground around the target, vibrating with glints.
// Phase 3 (1.48..2.50s): Planted swords flare bright white and dissolve upward into rising sword-qi motes & glints.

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
import { drawFlyingSword, drawTaijiBagua, DEEP_INK } from "./_xianxia-lib.js";

const TX = 114;
const BIG_HIT = 0.56;
const D = 2.5;

export const meta = {
  name: "Vạn Kiếm Quy Tông",
  desc: "Rotating Taiji sword array, a celestial halo of 16 pixel-art flying swords, a colossal 54px Tru Tiên greatsword plunging into the target, and planted blades dissolving into rising sword-qi.",
  tags: ["xianxia", "sword", "ultimate", "formation", "one-shot"],
  size: [280, 180],
  origin: [76, 152],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#051a14", "#0c4a38", "#168a68", "#2fd49c", "#8efad4", "#e6fff6", "#ffffff"],
    seed: 11,
  },
};

const GUARD = { ...READY, weapon: "sword", fx: 12, fy: -20, sa: -0.85 };
const CHANT = { ...GUARD, turn: 1.15, crouch: 1, lean: -3, fx: -11, fy: -41, bx: 13, by: -40, sa: -1.65, ffx: -3, fbx: 4 };
const POINT = { ...GUARD, crouch: 5, lean: 5, fx: 20, fy: -27, bx: -8, by: -24, sa: 0.28, ffx: 12, fbx: -10, toeB: true, ghost: 1 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.42, GUARD],
    [-0.14, CHANT],
    [0.36, { ...CHANT, y: -2, crouch: -1 }],
    [0.44, POINT, "snap"],
    [1.35, { ...POINT, crouch: 3, lean: 3 }],
    [2.05, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: BIG_HIT, stop: 0.16, shake: 0.34, amp: 3, push: 3.0, straw: 26, flash: 0.08 },
    { t: 0.82, stop: 0.04, shake: 0.14, amp: 2, push: -1.6, straw: 10, flash: 0.05 },
    { t: 1.08, stop: 0.04, shake: 0.14, amp: 2, push: 1.8, straw: 10, flash: 0.05 },
  ],
  dust: [{ t: 0.44, x: 12, n: 6, dir: 1 }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  // 15 satellite flying swords arranged in a majestic celestial fan above the target
  const swords = [];
  const N = 15;
  for (let i = 0; i < N; i++) {
    const u = (i / (N - 1)) * 2 - 1; // -1 .. +1
    const haloAng = -Math.PI * 0.5 + u * 1.1;
    const haloX = tx + Math.cos(haloAng) * 40;
    const haloY = -88 + Math.sin(haloAng) * 20;
    const landX = tx + u * 46 + R.range(-4, 4);
    const landY = R.range(-2, 4);
    const tilt = Math.PI * 0.5 + u * 0.18 + R.range(-0.06, 0.06);
    const launchT = 0.52 + (Math.abs(u) * 0.42 + (i % 3) * 0.11);
    const flight = 0.18 + R.range(0, 0.04);
    swords.push({
      haloX,
      haloY,
      landX,
      landY,
      tilt,
      launchT,
      hitT: launchT + flight,
      dissolveT: 1.5 + R.range(0, 0.42),
      len: R.range(18, 24),
      planted: false,
      dissolved: false,
      far: landY < 0,
    });
  }

  let t = 0;
  let bigHitDone = false;

  const spawnGroundImpact = (ix, iy, big) => {
    lights.add(ix, iy - 6, big ? 74 : 26, big ? WHITE : C[5], big ? 1.15 : 0.65, big ? 0.36 : 0.2);
    const nSp = big ? 28 : 8;
    for (let k = 0; k < nSp; k++) {
      const a = R.range(-Math.PI, 0);
      const sp = R.range(big ? 75 : 40, big ? 220 : 125);
      ps.spawn(P.SPARK, ix + R.range(-4, 4), iy - 2, Math.cos(a) * sp, Math.sin(a) * sp - (big ? 40 : 15), R.range(0.18, big ? 0.5 : 0.3));
    }
    if (big) {
      for (let k = 0; k < 10; k++) {
        bits.add({
          kind: B.CHUNK,
          x: ix + R.range(-8, 8),
          y: -2,
          vx: R.range(-120, 120),
          vy: R.range(-170, -55),
          a: R.range(0, TAU),
          va: R.range(-9, 9),
          s: R.range(1.4, 2.6),
          c: C[2],
          life: R.range(0.5, 0.9),
          bounce: 0.35,
        });
      }
      for (let k = 0; k < 10; k++) {
        ps.spawn(P.DUST, ix + R.range(-14, 14), -2, R.range(-90, 90), R.range(-36, -8), R.range(0.35, 0.65), C[3], R.range(4, 8));
      }
    }
  };

  function drawLayer(p, far) {
    if (t >= D) return;
    const arrayFade = smooth(0, 0.18, t) * (1 - smooth(1.95, D - 0.05, t));

    // Phase 1..3: Rotating Taiji-Bagua Sword Array on floor under target
    if (arrayFade > 0.02) {
      const rad = 48 * ease.outBack(clamp(t / 0.32));
      drawTaijiBagua(p, tx, 0, rad, 0.24, t * 1.4, C, far, arrayFade * 0.92);
    }

    // Expanding shock rings on colossal sword plunge
    if (t >= BIG_HIT && t < BIG_HIT + 0.55) {
      const u = (t - BIG_HIT) / 0.55;
      const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
      band(p, tx, 0, 10 + ease.outExpo(u) * 62, 0.22, 4.2 * (1 - u), (1 - u) * 0.95, [WHITE, C[6], C[5], C[3]], keep, u < 0.25);
      if (u > 0.08) {
        const u2 = clamp((u - 0.08) / 0.85);
        band(p, tx, 0, 8 + ease.outQuad(u2) * 44, 0.22, 2.5 * (1 - u2), (1 - u2) * 0.75, [C[6], C[4], C[2]], keep, false);
      }
    }

    // Back/front split of satellite planted flying swords
    for (const s of swords) {
      if (s.far !== far) continue;
      if (t < 0.08) continue;
      const appear = clamp((t - 0.08) / 0.24);
      const fadeOut = t > s.dissolveT ? 1 - clamp((t - s.dissolveT) / 0.35) : 1;
      if (fadeOut <= 0.02) continue;

      if (t < s.launchT) {
        // Materializing in the celestial fan overhead
        const bob = Math.sin(t * 7 + s.landX) * 1.5;
        const ang = Math.atan2(s.landY - s.haloY, s.landX - s.haloX);
        drawFlyingSword(p, s.haloX, s.haloY + bob, ang, s.len * (0.7 + 0.3 * appear), C, { alpha: appear * 0.95, glowK: 0.45 });
      } else if (t < s.hitT) {
        // Plunging down with speed-stretched slash trail!
        const u = ease.inQuad((t - s.launchT) / (s.hitT - s.launchT));
        const cx = s.haloX + (s.landX - s.haloX) * u;
        const cy = s.haloY + (s.landY - 10 - s.haloY) * u;
        const ang = Math.atan2(s.landY - s.haloY, s.landX - s.haloX);
        // Luminous descent streak
        const prevU = Math.max(0, u - 0.35);
        const px0 = s.haloX + (s.landX - s.haloX) * prevU;
        const py0 = s.haloY + (s.landY - 10 - s.haloY) * prevU;
        p.line(px0, py0, cx, cy, C[6], 0.9);
        p.glowLine(px0, py0, cx, cy, 7, C[5], 0.7);
        drawFlyingSword(p, cx, cy, ang, s.len * 1.15, C, { alpha: 1, glowK: 0.85 });
      } else {
        // Planted vertically in the ground, vibrating briefly after impact then flaring white to dissolve!
        const sinceHit = t - s.hitT;
        const vib = sinceHit < 0.28 ? Math.sin(sinceHit * 95) * (1 - sinceHit / 0.28) * 0.14 : 0;
        const lift = t > s.dissolveT ? (1 - fadeOut) * 14 : 0;
        const colSet = t > s.dissolveT && fadeOut > 0.55 ? [C[4], C[5], C[6], WHITE, WHITE, WHITE, WHITE] : C;
        drawFlyingSword(p, s.landX, s.landY - 11 - lift, s.tilt + vib, s.len, colSet, { alpha: fadeOut, glowK: 0.4 + (1 - fadeOut) * 0.7 });
      }
    }

    if (far) {
      // Celestial Sword Halo Ring cleanly framed inside viewport
      if (t < 1.2) {
        const hAlpha = smooth(0, 0.2, t) * (1 - smooth(0.85, 1.2, t));
        if (hAlpha > 0.02) {
          const hr = 40 * ease.outQuad(clamp(t / 0.28));
          p.glowRing(tx, -88, hr, 6, C[4], 0.45 * hAlpha);
          p.ring(tx, -88, hr, 1.5, C[6], hAlpha * 0.85);
          p.ring(tx, -88, hr * 0.74, 1, C[4], hAlpha * 0.6);
        }
      }
      return;
    }

    // ---- FRONT LAYER: Colossal 54px Tru Tiên Celestial Greatsword! ----
    if (t >= 0.22 && t < 2.25) {
      const bigFade = t > 1.7 ? 1 - clamp((t - 1.7) / 0.52) : clamp((t - 0.22) / 0.18);
      if (bigFade > 0.02) {
        let by = -102;
        let vib = 0;
        if (t < 0.42) {
          by = -102 + Math.sin(t * 9) * 2;
        } else if (t < BIG_HIT) {
          const u = ease.inQuad((t - 0.42) / (BIG_HIT - 0.42));
          by = -102 + u * 74;
          // Giant heavenly descent beam behind Tru Tiên Kiếm
          p.beam(tx, by - 46, tx, by + 20, 12, C[4], 0.55);
          p.beam(tx, by - 46, tx, by + 20, 4, WHITE, 0.85);
          p.glowLine(tx, by - 55, tx, by + 24, 20, C[5], 0.85);
        } else {
          const since = t - BIG_HIT;
          vib = since < 0.35 ? Math.sin(since * 85) * (1 - since / 0.35) * 0.08 : 0;
          const rise = t > 1.7 ? (1 - bigFade) * 18 : 0;
          by = -28 - rise;
        }
        const palUse = t > 1.7 && bigFade > 0.5 ? [C[4], C[5], C[6], WHITE, WHITE, WHITE, WHITE] : C;
        drawFlyingSword(p, tx, by, Math.PI * 0.5 + vib, 54, palUse, { alpha: bigFade, glowK: 0.95, big: true, ink: DEEP_INK });
      }
    }

    // Blinding 2-frame impact flare when colossal sword slams home
    if (t >= BIG_HIT && t < BIG_HIT + 0.22) {
      const u = (t - BIG_HIT) / 0.22;
      flare(p, tx, -16, 46 * (1 - u * 0.65), (1 - u) * 0.95, [WHITE, C[6], C[5], C[3]]);
      if (u < 0.25) {
        p.circle(tx, -14, 16 * (1 - u * 2), WHITE, 0.9);
      }
    }

    bits.draw(p);
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!bigHitDone && t >= BIG_HIT) {
        bigHitDone = true;
        spawnGroundImpact(tx, 0, true);
      }
      for (const s of swords) {
        if (!s.planted && t >= s.hitT) {
          s.planted = true;
          spawnGroundImpact(s.landX, s.landY, false);
        }
        if (!s.dissolved && t >= s.dissolveT) {
          s.dissolved = true;
          for (let k = 0; k < 5; k++) {
            ps.spawn(P.MOTE, s.landX + R.range(-4, 4), s.landY - R.range(4, 24), R.range(-14, 14), R.range(-65, -28), R.range(0.35, 0.6), C[5]);
          }
          ps.spawn(P.STAR, s.landX, s.landY - 12, 0, -24, 0.35, WHITE);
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
