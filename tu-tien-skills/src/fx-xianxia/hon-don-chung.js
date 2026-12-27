// xianxia/hon-don-chung — Hỗn Độn Chung Trấn Thiên / Thần Nông Đỉnh (v2.1 oblique-ready, zero-GC)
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
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 114;
const LAND = 0.48;
const TOLL1 = 0.52;
const TOLL2 = 1.18;
const D = 2.5;

export const meta = {
  name: "Hỗn Độn Chung Trấn Thiên",
  desc: "Ancient bronze-gold spirit bell drops over (tx, ty), slams the earth, tolls twice with oblique sonic shock rings, then ascends (floorK=0.5 ready, zero-GC).",
  tags: ["xianxia", "bell", "artifact", "sonic", "ultimate", "oblique", "one-shot"],
  size: [280, 180],
  origin: [74, 152],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "target",
  layers: { drawBack: "parting clouds & far sonic shockwaves", draw: "bronze-gold spirit bell, near sonic shockwaves, rune dots & sparks" },
  options: {
    palette: ["#241604", "#5c3a0a", "#a36c14", "#e6a824", "#ffdc54", "#fff6b8", "#ffffff"],
    seed: 79,
    floorK: 0.22,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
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

// Pre-allocated scratch buffers (zero-GC)
const _bellPts = makeBuf(9);
const _inkPts = makeBuf(9);
const _TOLLS = [TOLL1, TOLL2];
const _FLASH_TS = [LAND, TOLL2];
const _CLOUDS = [[-22, -78, 13], [-9, -82, 16], [7, -82, 16], [22, -78, 13], [0, -76, 14]];

function drawChaosBell(p, cx, baseY, sc, floorK, tollGlow, vibX, C, alpha) {
  if (alpha <= 0.02 || sc <= 0.1) return;
  const x = cx + vibX;
  const y = baseY;
  const wTop = 14 * sc;
  const wBot = 22 * sc;
  const h = 40 * sc;

  setPt(_bellPts, 0, x - wBot, y);
  setPt(_bellPts, 1, x - wBot * 0.86, y - h * 0.22);
  setPt(_bellPts, 2, x - wTop * 1.15, y - h * 0.72);
  setPt(_bellPts, 3, x - wTop * 0.78, y - h * 0.94);
  setPt(_bellPts, 4, x, y - h);
  setPt(_bellPts, 5, x + wTop * 0.78, y - h * 0.94);
  setPt(_bellPts, 6, x + wTop * 1.15, y - h * 0.72);
  setPt(_bellPts, 7, x + wBot * 0.86, y - h * 0.22);
  setPt(_bellPts, 8, x + wBot, y);

  for (let i = 0; i < 9; i++) {
    const px = _bellPts[i][0], py = _bellPts[i][1];
    setPt(_inkPts, i, px + (px < x ? -1.4 : px > x ? 1.4 : 0), py + (py < y - h * 0.5 ? -1.2 : 0.8));
  }

  p.glow(x, y - h * 0.5, 32 * sc + tollGlow * 12, C[4], (0.42 + tollGlow * 0.45) * alpha);
  p.ring(x, y - h - 4.5 * sc, 5.2 * sc, 2.4 * sc, DEEP_INK, alpha);
  p.ring(x, y - h - 4.5 * sc, 4.2 * sc, 1.5 * sc, C[4], alpha);
  p.poly(_inkPts, DEEP_INK, alpha);

  p.poly(_bellPts, (lx, ly) => {
    const nx = (lx - x) / Math.max(1, wBot);
    const ny = (y - ly) / Math.max(1, h);
    if (Math.abs(ny - 0.34) < 0.085 || Math.abs(ny - 0.68) < 0.065) {
      return (((Math.round((lx - x) * 0.8) + Math.round(ly * 0.6)) & 3) !== 0) ? (tollGlow > 0.35 ? WHITE : C[6]) : C[1];
    }
    const spec = Math.exp(-(((nx + 0.35) / 0.26) ** 2));
    if (spec > 0.72 || tollGlow > 0.72) return C[6];
    if (spec > 0.35 || nx < 0.05) return C[4];
    if (nx < 0.45) return C[3];
    return C[1];
  }, alpha);

  const lipRy = Math.max(2.6, Math.min(7.5, wBot * floorK * 0.48));
  p.ellipse(x, y, wBot, lipRy, DEEP_INK, alpha);
  for (let i = 0; i <= 24; i++) {
    const g = (i / 24) * Math.PI;
    const rx = x + Math.cos(g) * wBot;
    const ry = y + Math.sin(g) * lipRy;
    p.dot(rx, ry, tollGlow > 0.35 ? WHITE : C[5], alpha);
    p.dot(rx, ry - 1, C[6], alpha * 0.85);
  }
  for (let k = -2; k <= 2; k++) {
    const rx = x + k * 5.2 * sc;
    const ry = y - h * 0.52;
    p.circle(rx, ry, 1.3 * sc, DEEP_INK, alpha);
    p.px(rx - 0.5, ry - 0.5, tollGlow > 0.3 ? WHITE : C[6]);
  }
  p.line(x - wTop * 0.85, y - h * 0.76, x - wBot * 0.76, y - h * 0.18, WHITE, alpha * 0.85);
  if (tollGlow > 0.15) sparkle(p, x, y - h * 0.34, 8 * tollGlow * sc, WHITE, C[5], tollGlow * alpha);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, TX, 0.22, 24, makeObliqueState());
  const compact = ob.noActor;
  const sc = compact ? 0.60 : 1.0;
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();
  const shockPal = [WHITE, C[6], C[5], C[3]];

  let t = 0;
  let landDone = false;
  let toll2Done = false;

  const spawnTollBurst = (power) => {
    lights.add(ob.tx, ob.ty - 16 * sc, 72 * power * sc, WHITE, 1.15 * power, 0.36);
    for (let k = 0; k < Math.round((compact ? 14 : 24) * power); k++) {
      const a = R.range(-Math.PI, 0);
      const sp = R.range(compact ? 26 : 48, (compact ? 102 : 185) * power) * sc;
      ps.spawn(P.SPARK, ob.tx + R.range(-10, 10) * sc, ob.ty - 4, Math.cos(a) * sp, Math.sin(a) * sp - 16, R.range(0.18, compact ? 0.36 : 0.48));
    }
  };

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;

    for (let ti = 0; ti < _TOLLS.length; ti++) {
      const tollT = _TOLLS[ti];
      if (t < tollT || t >= tollT + 0.75) continue;
      const u = (t - tollT) / 0.75;
      band(p, ob.tx, ob.ty, (14 + ease.outExpo(u) * 58) * sc, ob.floorK, 4.2 * sc * (1 - u), 1 - u, shockPal, keep, u < 0.25);
      if (!far) {
        const rAir = (16 + ease.outQuad(u) * 44) * sc;
        p.glowRing(ob.tx, ob.ty - 18 * sc, rAir, 4, C[5], (1 - u) * 0.65);
        p.ring(ob.tx, ob.ty - 18 * sc, rAir, 1.4, u < 0.3 ? WHITE : C[6], (1 - u) * 0.85);
        for (let k = 0; k < 8; k++) {
          const a = u * 1.4 + (k * TAU) / 8;
          p.dot(ob.tx + Math.cos(a) * rAir, ob.ty - 18 * sc + Math.sin(a) * rAir * Math.max(0.45, ob.floorK), WHITE, (1 - u) * 0.9);
        }
      }
    }

    if (far) {
      if (t < 0.72) {
        const cf = smooth(0, 0.16, t) * (1 - smooth(0.45, 0.72, t));
        for (let i = 0; i < _CLOUDS.length; i++) {
          const cl = _CLOUDS[i];
          p.disc(ob.tx + cl[0] * sc, ob.ty + cl[1] * sc, cl[2] * sc, C[5], (d) => (1 - d * d) * 0.22 * cf);
        }
        p.glow(ob.tx, ob.ty - 78 * sc, 40 * sc, C[5], 0.32 * cf);
      }
      return;
    }

    if (t >= 0.06 && t < D - 0.05) {
      let by = ob.ty - 78 * sc;
      let bsc = sc;
      let alpha = clamp((t - 0.06) / 0.18);
      let vibX = 0;
      let tollGlow = 0;

      if (t < LAND) {
        const u = ease.inQuad(clamp((t - 0.06) / (LAND - 0.06)));
        by = ob.ty - 78 * sc + u * 78 * sc;
        bsc = (0.84 + u * 0.2) * sc;
      } else if (t < 1.85) {
        by = ob.ty;
        bsc = 1.04 * sc;
        for (let ti = 0; ti < _TOLLS.length; ti++) {
          const dtT = t - _TOLLS[ti];
          if (dtT >= 0 && dtT < 0.42) {
            const k = 1 - dtT / 0.42;
            vibX += Math.sin(dtT * 110) * k * 2.4;
            tollGlow = Math.max(tollGlow, k);
          }
        }
      } else {
        const u = clamp((t - 1.85) / (D - 1.9));
        by = ob.ty - ease.inQuad(u) * 40 * sc;
        bsc = (1.04 - u * 0.15) * sc;
        alpha = 1 - u;
        p.disc(ob.tx, by - 14 * sc, 20 * sc * u, C[5], 0.25 * (1 - u));
      }
      drawChaosBell(p, ob.tx, by, bsc, ob.floorK, tollGlow, vibX, C, alpha);
    }

    for (let fi = 0; fi < _FLASH_TS.length; fi++) {
      const fT = _FLASH_TS[fi];
      if (t >= fT && t < fT + 0.2) {
        const u = (t - fT) / 0.2;
        flare(p, ob.tx, ob.ty - 14 * sc, 40 * sc * (1 - u * 0.6), (1 - u) * 0.9, shockPal);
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
        for (let k = 0; k < (compact ? 7 : 12); k++) {
          bits.add({
            kind: B.CHUNK, x: ob.tx + R.range(-16, 16) * sc, y: ob.ty - 2,
            vx: R.range(-115, 115) * sc, vy: R.range(-145, -50) * sc,
            a: R.range(0, TAU), va: R.range(-9, 9), s: R.range(1.4, 2.5), c: C[2],
            life: R.range(0.5, 0.95), bounce: 0.35,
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
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
