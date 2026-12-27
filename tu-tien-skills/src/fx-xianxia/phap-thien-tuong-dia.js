// xianxia/phap-thien-tuong-dia — Pháp Thiên Tượng Địa / Minh Vương Pháp Tướng (v2.1 8-dir oblique, zero-GC)
// Towering ethereal Minh Vương Dharma Avatar rises behind caster oriented toward `aim` (flips cleanly when cos(aim) < 0),
// slams its colossal armored gauntlet onto (tx, ty), erupting jagged earth pillars & oblique floorK shockwave rings!

import {
  Particles,
  Bits,
  Lights,
  P,
  B,
  Rng,
  fit,
  band,
  crystal,
  flare,
  clamp,
  smooth,
  ease,
  TAU,
  WHITE,
  READY,
} from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, drawInkSlash, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 114;
const SLAM = 0.68;
const D = 2.5;

export const meta = {
  name: "Pháp Thiên Tượng Địa",
  desc: "A towering luminous Dharma Avatar rises behind the caster oriented along 8 oblique aim directions and slams its armored gauntlet onto (tx, ty), erupting earth pillars & shockwaves.",
  tags: ["xianxia", "avatar", "body", "ultimate", "slam", "oblique", "one-shot"],
  size: [280, 180],
  origin: [74, 152],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "Dharma Avatar halo/torso/ribbons, far earth pillars & far shockwaves", draw: "colossal slamming fist, calligraphic downswing arc, near pillars & shockwaves" },
  options: {
    palette: ["#240808", "#66140c", "#b82a12", "#f26018", "#ffa828", "#ffe87a", "#ffffff"],
    seed: 149,
    floorK: 0.22,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

const GUARD = { ...READY, crouch: 4, lean: 2, fx: 13, fy: -21, bx: 7, by: -21 };
const ROAR = { ...GUARD, turn: 1.15, crouch: 2, lean: -3, fx: -12, fy: -39, bx: 14, by: -39, ffx: -2, fbx: 4 };
const SMASH = { ...GUARD, crouch: 7, lean: 6, fx: 20, fy: -15, bx: -6, by: -22, ffx: 13, fbx: -11, toeB: true, ghost: 1 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.45, GUARD],
    [-0.08, ROAR],
    [SLAM - 0.08, { ...ROAR, y: -2 }],
    [SLAM, SMASH, "snap"],
    [1.45, { ...SMASH, crouch: 5, lean: 4 }],
    [2.05, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: SLAM, stop: 0.2, shake: 0.44, amp: 4, push: 3.6, straw: 34, skin: "char" },
    { t: SLAM + 0.22, stop: 0.06, shake: 0.2, amp: 3, push: -2.0, straw: 16 },
    { t: 2.1, push: 0, straw: 0, flash: 0, skin: null },
  ],
  dust: [{ t: SLAM, x: 16, n: 10, dir: 1 }],
};

// Pre-allocated scratch buffers (zero-GC)
const _p3 = makeBuf(3);
const _p4 = makeBuf(4);
const _p4b = makeBuf(4);
const _p5 = makeBuf(5);
const _p6 = makeBuf(6);
const _p7 = makeBuf(7);
const _p8 = makeBuf(8);
const _p11 = makeBuf(11);
const _p11b = makeBuf(11);
const _p7b = makeBuf(7);

function drawAvatarTorso(p, cx, baseY, riseY, t, C, alpha, sc, flip) {
  if (alpha <= 0.02) return;
  const f = flip ? -1 : 1;
  const px = (lx) => cx + lx * sc * f;
  const py = (ly) => baseY + ly * sc + riseY * sc;
  const headY = -70;
  const shY = -50;

  // 1) Sacred Mandala Halo
  const haloR = 23 * sc;
  const hcy = py(headY - 2);
  p.glow(cx, hcy, 34 * sc, C[3], 0.34 * alpha);
  p.ring(cx, hcy, haloR, Math.max(1, 1.3 * sc), C[5], alpha * 0.92);
  p.ring(cx, hcy, haloR * 0.72, 1.0, WHITE, alpha * 0.85);
  for (let k = 0; k < 8; k++) {
    const a = t * 0.85 + (k * TAU) / 8;
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = -sa, ny = ca;
    const r0 = haloR * 0.74, r1 = haloR + 5 * sc;
    setPt(_p3, 0, cx + ca * r0 - nx * 2 * sc, hcy + sa * r0 - ny * 2 * sc);
    setPt(_p3, 1, cx + ca * r1, hcy + sa * r1);
    setPt(_p3, 2, cx + ca * r0 + nx * 2 * sc, hcy + sa * r0 + ny * 2 * sc);
    p.poly(_p3, C[4], alpha * 0.85);
    p.line(cx + ca * r0, hcy + sa * r0, cx + ca * r1, hcy + sa * r1, WHITE, alpha * 0.9);
  }

  // 2) Celestial silk ribbons (Tiên Đái)
  for (let ri = 0; ri < 2; ri++) {
    const sgn = ri === 0 ? -1 : 1;
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const rx = px(sgn * (12 + Math.sin(u * 2.5) * 18 + u * 14));
      const ry = py(shY - 10 - Math.sin(u * Math.PI * 1.15) * 16 + u * 38 + Math.sin(t * 5.2 + u * 4 + sgn) * 2.6);
      setPt(_p11, i, rx, ry);
      setPt(_p11b, i, rx, ry - 1);
      if (i < 7) setPt(_p7b, i, rx, ry - 2);
    }
    p.polyline(_p11, DEEP_INK, alpha * 0.75);
    p.polyline(_p11b, C[5], alpha * 0.88);
    p.polyline(_p7b, C[6], alpha * 0.72);
    p.glow(_p11[4][0], _p11[4][1], 9 * sc, C[4], 0.2 * alpha);
  }

  // 3) Spectral armored torso & sternum seal
  for (let i = -3; i <= 3; i++) {
    const mx = px(i * 5.2);
    const my = py(shY + 32 + Math.abs(i) * 1.1 + Math.sin(t * 7 + i * 1.3) * 2.6);
    p.disc(mx, my, 8.5 * sc, i % 2 === 0 ? C[1] : C[2], (d) => (1 - d * d) * 0.24 * alpha);
  }
  setPt(_p7, 0, px(-23), py(shY));
  setPt(_p7, 1, px(23), py(shY));
  setPt(_p7, 2, px(15), py(shY + 25));
  setPt(_p7, 3, px(8), py(shY + 36));
  setPt(_p7, 4, px(0), py(shY + 31));
  setPt(_p7, 5, px(-8), py(shY + 36));
  setPt(_p7, 6, px(-15), py(shY + 25));
  p.poly(_p7, DEEP_INK, alpha * 0.92);

  setPt(_p5, 0, px(-19), py(shY + 2));
  setPt(_p5, 1, px(19), py(shY + 2));
  setPt(_p5, 2, px(13), py(shY + 23));
  setPt(_p5, 3, px(0), py(shY + 29));
  setPt(_p5, 4, px(-13), py(shY + 23));
  p.poly(_p5, C[0], alpha * 0.9);

  setPt(_p5, 0, px(-16), py(shY + 4));
  setPt(_p5, 1, px(16), py(shY + 4));
  setPt(_p5, 2, px(9), py(shY + 21));
  setPt(_p5, 3, px(0), py(shY + 25));
  setPt(_p5, 4, px(-9), py(shY + 21));
  p.poly(_p5, C[1], alpha * 0.85);

  p.line(px(-21), py(shY + 1), px(-7), py(shY + 5), C[5], alpha);
  p.line(px(21), py(shY + 1), px(7), py(shY + 5), C[5], alpha);
  for (let ri = 0; ri < 3; ri++) {
    const ry = 10 + ri * 6;
    const hw = 14 - ri * 2;
    p.line(px(-hw), py(shY + ry), px(-5), py(shY + ry + 3), C[4], alpha * 0.9);
    p.line(px(5), py(shY + ry + 3), px(hw), py(shY + ry), C[4], alpha * 0.9);
  }
  setPt(_p4, 0, px(0), py(shY + 6));
  setPt(_p4, 1, px(5.2), py(shY + 13));
  setPt(_p4, 2, px(0), py(shY + 20));
  setPt(_p4, 3, px(-5.2), py(shY + 13));
  p.poly(_p4, DEEP_INK, alpha);
  p.polyline(_p4, C[5], alpha);
  setPt(_p4, 0, px(0), py(shY + 9.5));
  setPt(_p4, 1, px(2.6), py(shY + 13));
  setPt(_p4, 2, px(0), py(shY + 16.5));
  setPt(_p4, 3, px(-2.6), py(shY + 13));
  p.poly(_p4, WHITE, alpha);

  // 4) Winged armored pauldrons
  for (let si = 0; si < 2; si++) {
    const sgn = si === 0 ? -1 : 1;
    const sx = sgn * 20;
    setPt(_p6, 0, px(sx - sgn * 5), py(shY - 2));
    setPt(_p6, 1, px(sx + sgn * 7), py(shY - 11));
    setPt(_p6, 2, px(sx + sgn * 15), py(shY - 7));
    setPt(_p6, 3, px(sx + sgn * 10), py(shY + 2));
    setPt(_p6, 4, px(sx + sgn * 4), py(shY + 7));
    setPt(_p6, 5, px(sx - sgn * 4), py(shY + 4));
    p.poly(_p6, DEEP_INK, alpha * 0.95);
    setPt(_p4, 0, px(sx - sgn * 3), py(shY));
    setPt(_p4, 1, px(sx + sgn * 7), py(shY - 8));
    setPt(_p4, 2, px(sx + sgn * 12), py(shY - 5));
    setPt(_p4, 3, px(sx + sgn * 4), py(shY + 4));
    p.poly(_p4, C[1], alpha * 0.9);
    p.line(_p6[1][0], _p6[1][1], _p6[2][0], _p6[2][1], WHITE, alpha);
  }

  // Rear guard arm
  p.beam(px(-22), py(shY + 2), px(-30), py(shY + 12), 6.8 * sc, DEEP_INK, alpha * 0.9);
  p.beam(px(-22), py(shY + 2), px(-30), py(shY + 12), 4.6 * sc, C[1], alpha * 0.85);
  p.beam(px(-30), py(shY + 12), px(-25), py(shY - 3), 7.2 * sc, DEEP_INK, alpha * 0.9);
  p.beam(px(-30), py(shY + 12), px(-25), py(shY - 3), 5.0 * sc, C[1], alpha * 0.85);

  // 5) Deity helm, flame crown & blazing slanted eyes
  setPt(_p8, 0, px(-8), py(headY - 7));
  setPt(_p8, 1, px(0), py(headY - 10));
  setPt(_p8, 2, px(8), py(headY - 7));
  setPt(_p8, 3, px(8.8), py(headY + 1));
  setPt(_p8, 4, px(5), py(headY + 8));
  setPt(_p8, 5, px(0), py(headY + 11));
  setPt(_p8, 6, px(-5), py(headY + 8));
  setPt(_p8, 7, px(-8.8), py(headY + 1));
  p.poly(_p8, DEEP_INK, alpha);
  setPt(_p8, 0, px(-6.4), py(headY - 6));
  setPt(_p8, 1, px(0), py(headY - 8.5));
  setPt(_p8, 2, px(6.4), py(headY - 6));
  setPt(_p8, 3, px(6.4), py(headY + 1));
  setPt(_p8, 4, px(3.5), py(headY + 6.5));
  setPt(_p8, 5, px(0), py(headY + 8.5));
  setPt(_p8, 6, px(-3.5), py(headY + 6.5));
  setPt(_p8, 7, px(-6.4), py(headY + 1));
  p.poly(_p8, C[1], alpha);

  setPt(_p3, 0, px(-7.8), py(headY - 4));
  setPt(_p3, 1, px(0), py(headY - 1.5));
  setPt(_p3, 2, px(7.8), py(headY - 4));
  p.polyline(_p3, C[5], alpha);
  p.line(px(0), py(headY - 8), px(0), py(headY + 4), C[4], alpha * 0.9);

  // Crown horns + central spire
  for (let si = 0; si < 2; si++) {
    const sgn = si === 0 ? -1 : 1;
    setPt(_p3, 0, px(sgn * 7), py(headY - 7));
    setPt(_p3, 1, px(sgn * 13.5), py(headY - 19));
    setPt(_p3, 2, px(sgn * 3.2), py(headY - 10));
    p.poly(_p3, DEEP_INK, alpha);
    p.polyline(_p3, C[5], alpha);
  }
  setPt(_p5, 0, px(-4), py(headY - 8));
  setPt(_p5, 1, px(-1.4), py(headY - 15));
  setPt(_p5, 2, px(0), py(headY - 22));
  setPt(_p5, 3, px(1.4), py(headY - 15));
  setPt(_p5, 4, px(4), py(headY - 8));
  p.poly(_p5, C[5], alpha);
  p.line(px(0), py(headY - 22), px(0), py(headY - 8), WHITE, alpha);

  for (let si = 0; si < 2; si++) {
    const sgn = si === 0 ? -1 : 1;
    const ex = px(sgn * 3.6);
    const ey = py(headY - 0.5);
    p.line(px(sgn * 1.6), py(headY + 0.3), px(sgn * 6.0), py(headY - 1.5), WHITE, alpha);
    p.px(ex, ey, WHITE);
    p.glow(ex, ey, 4.5 * sc, WHITE, 0.45 * alpha);
  }
}

function drawSeg(p, ax, ay, bx, by, w0, w1, C, alpha) {
  const ang = Math.atan2(by - ay, bx - ax);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  setPt(_p4, 0, ax - nx * w0, ay - ny * w0);
  setPt(_p4, 1, bx - nx * w1, by - ny * w1);
  setPt(_p4, 2, bx + nx * w1, by + ny * w1);
  setPt(_p4, 3, ax + nx * w0, ay + ny * w0);
  p.poly(_p4, DEEP_INK, alpha * 0.94);

  setPt(_p4b, 0, ax - nx * (w0 - 1.3), ay - ny * (w0 - 1.3));
  setPt(_p4b, 1, bx - nx * (w1 - 1.3), by - ny * (w1 - 1.3));
  setPt(_p4b, 2, bx + nx * (w1 - 1.3), by + ny * (w1 - 1.3));
  setPt(_p4b, 3, ax + nx * (w0 - 1.3), ay + ny * (w0 - 1.3));
  p.poly(_p4b, C[1], alpha * 0.9);
  p.line(_p4[0][0], _p4[0][1], _p4[1][0], _p4[1][1], C[5], alpha);
  p.line(_p4[2][0], _p4[2][1], _p4[3][0], _p4[3][1], C[4], alpha * 0.85);
}

function drawColossalFist(p, shX, shY, fx, fy, t, ob, C, alpha, sc, flip) {
  if (alpha <= 0.02) return;
  const f = flip ? -1 : 1;

  // Dramatic sweeping motion arc hugging downswing
  if (t >= 0.46 && t <= SLAM + 0.16) {
    const swingU = ease.inQuad(clamp((t - 0.46) / (SLAM - 0.46)));
    const arcAge = t > SLAM ? clamp((t - SLAM) / 0.18) : 0;
    const aStart = flip ? -1.52 : -1.62;
    const span = (flip ? -1.85 : 1.85) * swingU;
    drawInkSlash(p, ob.tx - f * 38 * sc, ob.ty - 26 * sc, 44 * sc, 48 * sc, flip ? 0.06 : -0.06, aStart + (flip ? -1 : 1) * arcAge * 1.1, aStart + span, 14 * sc * (1 - arcAge * 0.5), arcAge * 0.65, C, {
      inkCol: DEEP_INK,
      alpha: alpha * (1 - arcAge * 0.85),
      glowK: 0.5,
    });
  }

  const midX = (shX + fx) * 0.5;
  const midY = Math.min(shY, fy) - 14 * sc;
  drawSeg(p, shX, shY, midX, midY, 5.2 * sc, 4.6 * sc, C, alpha);
  drawSeg(p, midX, midY, fx, fy, 4.8 * sc, 6.2 * sc, C, alpha);

  // Angular giant armored gauntlet fist
  setPt(_p6, 0, fx - 9 * sc, fy - 6.5 * sc);
  setPt(_p6, 1, fx + 9 * sc, fy - 6.5 * sc);
  setPt(_p6, 2, fx + 10.5 * sc, fy + 1.2 * sc);
  setPt(_p6, 3, fx + 8 * sc, fy + 8 * sc);
  setPt(_p6, 4, fx - 7.5 * sc, fy + 8 * sc);
  setPt(_p6, 5, fx - 10.5 * sc, fy + 2 * sc);
  p.poly(_p6, DEEP_INK, alpha);

  setPt(_p6, 0, fx - 7.6 * sc, fy - 5.2 * sc);
  setPt(_p6, 1, fx + 7.6 * sc, fy - 5.2 * sc);
  setPt(_p6, 2, fx + 9 * sc, fy + 1 * sc);
  setPt(_p6, 3, fx + 6.8 * sc, fy + 6.4 * sc);
  setPt(_p6, 4, fx - 6.2 * sc, fy + 6.4 * sc);
  setPt(_p6, 5, fx - 8.6 * sc, fy + 1.4 * sc);
  p.poly(_p6, C[2], alpha);

  setPt(_p4, 0, fx - 8 * sc, fy - 5.5 * sc);
  setPt(_p4, 1, fx + 8 * sc, fy - 5.5 * sc);
  setPt(_p4, 2, fx + 6.6 * sc, fy - 1.2 * sc);
  setPt(_p4, 3, fx - 6.6 * sc, fy - 1.2 * sc);
  p.poly(_p4, C[4], alpha);

  for (let k = 0; k < 4; k++) {
    const kx = fx + (-4.6 + k * 3.2) * sc;
    setPt(_p4, 0, kx - 1.2 * sc, fy + 0.4 * sc);
    setPt(_p4, 1, kx + 1.2 * sc, fy + 0.4 * sc);
    setPt(_p4, 2, kx + 1.4 * sc, fy + 6.5 * sc);
    setPt(_p4, 3, kx - 1.0 * sc, fy + 6.5 * sc);
    p.poly(_p4, k === 1 || k === 2 ? C[5] : C[4], alpha);
    p.line(kx - 1.0 * sc, fy + 6.3 * sc, kx + 1.3 * sc, fy + 6.3 * sc, WHITE, alpha);
  }
  p.glow(fx, fy + 2, 15 * sc, C[4], 0.4 * alpha);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, TX, 0.22, 42, makeObliqueState());
  const compact = ob.noActor;
  const sc = compact ? 0.72 : 1.0;
  const flip = ob.gx < -0.05;
  const f = flip ? -1 : 1;
  const avX = compact ? -ob.dx * 10 : 8 * f;
  const avBaseY = compact ? -ob.dy * 6 : 0;
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  const pillars = [
    { ox: -24 * sc, oy: -4 * sc, h: 24 * sc, w: 6 * sc, lean: -4 * sc, far: true },
    { ox: -10 * sc, oy: -6 * sc, h: 34 * sc, w: 7.5 * sc, lean: -2 * sc, far: true },
    { ox: 14 * sc, oy: -5 * sc, h: 30 * sc, w: 7 * sc, lean: 2.5 * sc, far: true },
    { ox: 26 * sc, oy: 4 * sc, h: 20 * sc, w: 5.5 * sc, lean: 4.5 * sc, far: false },
    { ox: -4 * sc, oy: 5 * sc, h: 28 * sc, w: 6.5 * sc, lean: 1 * sc, far: false },
  ];
  const crystalPal = [C[0], C[1], C[2], C[4], C[5], C[6], WHITE];
  const crystalOpts = { a: 1, white: 0, glint: false };
  const shockPal = [WHITE, C[6], C[5], C[3]];
  const shockPal2 = [C[6], C[4], C[2]];

  let t = 0;
  let slamDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const avatarAlpha = smooth(0, 0.24, t) * (1 - smooth(1.65, D - 0.05, t));
    const riseY = (1 - ease.outBack(clamp(t / 0.34))) * 18;

    if (far && avatarAlpha > 0.02) {
      drawAvatarTorso(p, avX, avBaseY, riseY, t, C, avatarAlpha, sc, flip);
      for (let k = -2; k <= 2; k++) {
        const fx = avX + k * 8 * sc;
        const fh = (14 + Math.sin(t * 14 + k * 2.1) * 5) * sc;
        p.disc(fx, avBaseY - fh * 0.45, 7 * sc, C[4], (d) => (1 - d * d) * 0.22 * avatarAlpha);
        p.line(fx, avBaseY - 2, fx + Math.sin(t * 12 + k) * 2, avBaseY - fh, C[5], 0.45 * avatarAlpha);
      }
    }

    if (t >= SLAM) {
      const since = t - SLAM;
      const pFade = 1 - smooth(1.05, D - SLAM - 0.05, since);
      const grow = ease.outBack(clamp(since / 0.16));
      if (pFade > 0.02) {
        crystalOpts.a = pFade;
        crystalOpts.white = since < 0.2 ? 1 - since / 0.2 : 0;
        crystalOpts.glint = since < 0.35;
        for (let i = 0; i < pillars.length; i++) {
          const pl = pillars[i];
          if (pl.far !== far) continue;
          crystal(p, ob.tx + pl.ox, ob.ty + pl.oy * ob.floorK, pl.h * grow, pl.w, pl.lean, crystalPal, crystalOpts);
        }
      }
      if (since < 0.72) {
        const u = since / 0.72;
        const keep = far ? KEEP_FAR : KEEP_NEAR;
        band(p, ob.tx, ob.ty, (compact ? 10 : 14) + ease.outExpo(u) * (compact ? 26 : 72), ob.floorK, 4.5 * sc * (1 - u), 1 - u, shockPal, keep, u < 0.25);
        if (u > 0.12) {
          const u2 = clamp((u - 0.12) / 0.8);
          band(p, ob.tx, ob.ty, (compact ? 6 : 10) + ease.outQuad(u2) * (compact ? 18 : 50), ob.floorK, 2.8 * sc * (1 - u2), (1 - u2) * 0.8, shockPal2, keep, false);
        }
      }
    }

    if (far) return;

    if (avatarAlpha > 0.02) {
      const shX = avX + f * 20 * sc;
      const shY = avBaseY + (-46 + riseY) * sc;
      let fx, fy;
      if (t < 0.46) {
        const u = ease.outQuad(clamp(t / 0.46));
        fx = avX + f * (24 + u * 18) * sc;
        fy = avBaseY - (52 + u * 34) * sc;
      } else if (t < SLAM) {
        const u = ease.inQuad((t - 0.46) / (SLAM - 0.46));
        const sx0 = avX + f * 42 * sc;
        const sy0 = avBaseY - 86 * sc;
        fx = sx0 + u * (ob.tx - sx0);
        fy = sy0 + u * (ob.ty - 10 * sc - sy0);
      } else {
        const since = t - SLAM;
        const recoil = Math.min(1, since / 0.22);
        fx = ob.tx;
        fy = ob.ty - 10 * sc + Math.sin(recoil * Math.PI) * 3;
      }
      drawColossalFist(p, shX, shY, fx, fy, t, ob, C, avatarAlpha, sc, flip);
    }

    if (t >= SLAM && t < SLAM + 0.26) {
      const u = (t - SLAM) / 0.26;
      flare(p, ob.tx, ob.ty - 10 * sc, (compact ? 30 : 54) * (1 - u * 0.6), 1 - u, shockPal);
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
        lights.add(ob.tx, ob.ty - 10 * sc, compact ? 52 : 88, WHITE, 1.2, 0.4);
        const nSp = compact ? 16 : 30;
        for (let k = 0; k < nSp; k++) {
          const a = R.range(-Math.PI, 0);
          const sp = R.range(50, compact ? 130 : 235);
          ps.spawn(P.SPARK, ob.tx + R.range(-10, 10), ob.ty - 4, Math.cos(a) * sp, Math.sin(a) * sp - 25, R.range(0.2, 0.5));
        }
        const nCh = compact ? 8 : 14;
        for (let k = 0; k < nCh; k++) {
          bits.add({
            kind: B.CHUNK,
            x: ob.tx + R.range(-14, 14),
            y: ob.ty - 2,
            vx: R.range(-110, 110),
            vy: R.range(-145, -50),
            a: R.range(0, TAU),
            va: R.range(-10, 10),
            s: R.range(1.4, 2.6),
            c: C[2],
            life: R.range(0.5, 0.9),
            bounce: 0.35,
          });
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
