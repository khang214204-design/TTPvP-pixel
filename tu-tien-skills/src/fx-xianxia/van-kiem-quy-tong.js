// xianxia/van-kiem-quy-tong — Vạn Kiếm Quy Tông / Tru Tiên Cổ Kiếm (v2.1 oblique-ready, zero-GC)
import {
  Particles,
  Bits,
  Lights,
  P,
  B,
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
import { drawFlyingSword, drawTaijiBagua, DEEP_INK, KEEP_FAR, KEEP_NEAR, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 114;
const BIG_HIT = 0.56;
const D = 2.5;

export const meta = {
  name: "Vạn Kiếm Quy Tông",
  desc: "Rotating Taiji sword array, halo of 15 flying swords, colossal Tru Tiên greatsword plunging into (tx, ty), and planted blades dissolving (floorK=0.5 ready, zero-GC).",
  tags: ["xianxia", "sword", "ultimate", "formation", "oblique", "one-shot"],
  size: [280, 180],
  origin: [76, 152],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "target",
  layers: { drawBack: "far Taiji-Bagua ring, celestial halo, far planted swords", draw: "colossal Tru Tiên greatsword, near swords, impact flare & sparks" },
  options: {
    palette: ["#051a14", "#0c4a38", "#168a68", "#2fd49c", "#8efad4", "#e6fff6", "#ffffff"],
    seed: 11,
    floorK: 0.24,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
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
  const ob = resolveObliqueParams(o, TX, 0.24, 34, makeObliqueState());
  const compact = ob.noActor;
  const sc = compact ? 0.65 : 1.0;
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  const shockPal = [WHITE, C[6], C[5], C[3]];
  const shockPal2 = [C[6], C[4], C[2]];
  const dissolvePal = [C[4], C[5], C[6], WHITE, WHITE, WHITE, WHITE];

  const N = 15;
  const swords = new Array(N);
  for (let i = 0; i < N; i++) {
    const u = (i / (N - 1)) * 2 - 1;
    const haloAng = -Math.PI * 0.5 + u * 1.1;
    const haloX = ob.tx + Math.cos(haloAng) * 40 * sc;
    const haloY = ob.ty - 86 * sc + Math.sin(haloAng) * 18 * sc;
    const landX = ob.tx + u * 44 * sc + R.range(-3, 3) * sc;
    const landY = ob.ty + R.range(-6, 6) * ob.floorK * (compact ? 2.2 : 1);
    const tilt = Math.PI * 0.5 + u * 0.18 + R.range(-0.05, 0.05);
    const launchT = 0.52 + (Math.abs(u) * 0.42 + (i % 3) * 0.11);
    const flight = 0.18 + R.range(0, 0.04);
    swords[i] = {
      haloX, haloY, landX, landY, tilt, launchT,
      hitT: launchT + flight,
      dissolveT: 1.5 + R.range(0, 0.42),
      len: R.range(18, 24) * sc,
      planted: false, dissolved: false,
      far: landY < ob.ty,
    };
  }

  let t = 0;
  let bigHitDone = false;

  const spawnGroundImpact = (ix, iy, big) => {
    lights.add(ix, iy - 6, (big ? 74 : 26) * sc, big ? WHITE : C[5], big ? 1.15 : 0.65, big ? 0.36 : 0.2);
    const nSp = big ? (compact ? 16 : 28) : (compact ? 5 : 8);
    for (let k = 0; k < nSp; k++) {
      const a = R.range(-Math.PI, 0);
      const sp = R.range(big ? 55 : 35, (big ? 210 : 120) * sc);
      ps.spawn(P.SPARK, ix + R.range(-4, 4), iy - 2, Math.cos(a) * sp, Math.sin(a) * sp - (big ? 30 : 12), R.range(0.18, big ? 0.46 : 0.28));
    }
    if (big) {
      const nCh = compact ? 6 : 10;
      for (let k = 0; k < nCh; k++) {
        bits.add({
          kind: B.CHUNK, x: ix + R.range(-6, 6), y: iy - 2,
          vx: R.range(-100, 100) * sc, vy: R.range(-150, -50) * sc,
          a: R.range(0, TAU), va: R.range(-9, 9), s: R.range(1.4, 2.4), c: C[2],
          life: R.range(0.45, 0.85), bounce: 0.35,
        });
      }
    }
  };

  function drawLayer(p, far) {
    if (t >= D) return;
    const arrayFade = smooth(0, 0.18, t) * (1 - smooth(1.95, D - 0.05, t));

    if (arrayFade > 0.02) {
      drawTaijiBagua(p, ob.tx, ob.ty, 46 * sc * ease.outBack(clamp(t / 0.32)), ob.floorK, t * 1.4, C, far, arrayFade * 0.92);
    }

    if (t >= BIG_HIT && t < BIG_HIT + 0.55) {
      const u = (t - BIG_HIT) / 0.55;
      const keep = far ? KEEP_FAR : KEEP_NEAR;
      band(p, ob.tx, ob.ty, (10 + ease.outExpo(u) * 58) * sc, ob.floorK, 4.0 * sc * (1 - u), (1 - u) * 0.95, shockPal, keep, u < 0.25);
      if (u > 0.08) {
        const u2 = clamp((u - 0.08) / 0.85);
        band(p, ob.tx, ob.ty, (8 + ease.outQuad(u2) * 42) * sc, ob.floorK, 2.4 * sc * (1 - u2), (1 - u2) * 0.75, shockPal2, keep, false);
      }
    }

    for (let i = 0; i < N; i++) {
      const s = swords[i];
      if (s.far !== far || t < 0.08) continue;
      const appear = clamp((t - 0.08) / 0.24);
      const fadeOut = t > s.dissolveT ? 1 - clamp((t - s.dissolveT) / 0.35) : 1;
      if (fadeOut <= 0.02) continue;

      if (t < s.launchT) {
        const bob = Math.sin(t * 7 + s.landX) * 1.5;
        const ang = Math.atan2(s.landY - s.haloY, s.landX - s.haloX);
        drawFlyingSword(p, s.haloX, s.haloY + bob, ang, s.len * (0.7 + 0.3 * appear), C, { alpha: appear * 0.95, glowK: 0.45 });
      } else if (t < s.hitT) {
        const u = ease.inQuad((t - s.launchT) / (s.hitT - s.launchT));
        const cx = s.haloX + (s.landX - s.haloX) * u;
        const cy = s.haloY + (s.landY - 10 * sc - s.haloY) * u;
        const ang = Math.atan2(s.landY - s.haloY, s.landX - s.haloX);
        const prevU = Math.max(0, u - 0.35);
        const px0 = s.haloX + (s.landX - s.haloX) * prevU;
        const py0 = s.haloY + (s.landY - 10 * sc - s.haloY) * prevU;
        p.line(px0, py0, cx, cy, C[6], 0.9);
        p.glowLine(px0, py0, cx, cy, 6, C[5], 0.65);
        drawFlyingSword(p, cx, cy, ang, s.len * 1.12, C, { alpha: 1, glowK: 0.85 });
      } else {
        const sinceHit = t - s.hitT;
        const vib = sinceHit < 0.28 ? Math.sin(sinceHit * 95) * (1 - sinceHit / 0.28) * 0.14 : 0;
        const lift = t > s.dissolveT ? (1 - fadeOut) * 12 * sc : 0;
        drawFlyingSword(p, s.landX, s.landY - 10 * sc - lift, s.tilt + vib, s.len, t > s.dissolveT && fadeOut > 0.55 ? dissolvePal : C, { alpha: fadeOut, glowK: 0.4 + (1 - fadeOut) * 0.65 });
      }
    }

    if (far) {
      if (t < 1.2) {
        const hAlpha = smooth(0, 0.2, t) * (1 - smooth(0.85, 1.2, t));
        if (hAlpha > 0.02) {
          const hr = 38 * sc * ease.outQuad(clamp(t / 0.28));
          const hy = ob.ty - 84 * sc;
          p.glowRing(ob.tx, hy, hr, 5, C[4], 0.45 * hAlpha);
          p.ring(ob.tx, hy, hr, 1.4, C[6], hAlpha * 0.85);
          p.ring(ob.tx, hy, hr * 0.74, 1, C[4], hAlpha * 0.6);
        }
      }
      return;
    }

    if (t >= 0.22 && t < 2.25) {
      const bigFade = t > 1.7 ? 1 - clamp((t - 1.7) / 0.52) : clamp((t - 0.22) / 0.18);
      if (bigFade > 0.02) {
        let by = ob.ty - 94 * sc;
        let vib = 0;
        if (t < 0.42) {
          by = ob.ty - 94 * sc + Math.sin(t * 9) * 2;
        } else if (t < BIG_HIT) {
          const u = ease.inQuad((t - 0.42) / (BIG_HIT - 0.42));
          by = ob.ty - 94 * sc + u * 68 * sc;
          p.beam(ob.tx, by - 36 * sc, ob.tx, by + 16 * sc, 10 * sc, C[4], 0.55);
          p.beam(ob.tx, by - 36 * sc, ob.tx, by + 16 * sc, 3.5 * sc, WHITE, 0.85);
        } else {
          const since = t - BIG_HIT;
          vib = since < 0.35 ? Math.sin(since * 85) * (1 - since / 0.35) * 0.08 : 0;
          const rise = t > 1.7 ? (1 - bigFade) * 16 * sc : 0;
          by = ob.ty - 26 * sc - rise;
        }
        drawFlyingSword(p, ob.tx, by, Math.PI * 0.5 + vib, 52 * sc, t > 1.7 && bigFade > 0.5 ? dissolvePal : C, { alpha: bigFade, glowK: 0.9, big: true, ink: DEEP_INK });
      }
    }

    if (t >= BIG_HIT && t < BIG_HIT + 0.22) {
      const u = (t - BIG_HIT) / 0.22;
      flare(p, ob.tx, ob.ty - 14 * sc, 44 * sc * (1 - u * 0.65), (1 - u) * 0.95, shockPal);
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
        spawnGroundImpact(ob.tx, ob.ty, true);
      }
      for (let i = 0; i < N; i++) {
        const s = swords[i];
        if (!s.planted && t >= s.hitT) {
          s.planted = true;
          spawnGroundImpact(s.landX, s.landY, false);
        }
        if (!s.dissolved && t >= s.dissolveT) {
          s.dissolved = true;
          for (let k = 0; k < 4; k++) {
            ps.spawn(P.MOTE, s.landX + R.range(-4, 4), s.landY - R.range(4, 18 * sc), R.range(-12, 12), R.range(-55, -24), R.range(0.3, 0.55), C[5]);
          }
          ps.spawn(P.STAR, s.landX, s.landY - 10 * sc, 0, -20, 0.32, WHITE);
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
