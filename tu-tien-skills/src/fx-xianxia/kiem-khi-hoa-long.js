// xianxia/kiem-khi-hoa-long — Thanh Long Kiếm Khí / Viêm Long Giáng Thế / Lôi Long (v2.1 8-dir oblique, zero-GC)
// An unmistakable, sinuous Eastern Celestial Dragon sweeping from the caster along the oblique aim direction
// in a cresting S-curve through (tx, ty), then coiling skyward around the target!
// Cleanly handles all 8 aim angles (0..315°), flips head crest upright when cos(aim) < 0, and fits in 160x170 when noActor:true.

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
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 112;
const HIT = 0.52;
const D = 2.15;

export const meta = {
  name: "Kiếm Khí Hóa Long",
  desc: "A sinuous Eastern Celestial Dragon sweeps in 8 oblique directions along aim from the caster through (tx, ty) and coils skyward (zero-GC, floorK=0.5 ready).",
  tags: ["xianxia", "dragon", "sword", "elemental", "oblique", "one-shot"],
  size: [272, 176],
  origin: [64, 148],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far ground shock ring, far coils & rear dragon segments", draw: "near coils, dragon head, impact flare & sparks" },
  options: {
    palette: ["#051a14", "#0c4a38", "#168a68", "#2fd49c", "#8efad4", "#e6fff6", "#ffffff"],
    seed: 23,
    floorK: 0.22,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

const GUARD = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.8 };
const WIND = { ...GUARD, x: -8, crouch: 5, lean: -4, fx: -8, fy: -34, sa: -2.6, bx: 10, by: -24, armsFront: true };
const THRUST = { ...GUARD, x: 8, crouch: 4, lean: 6, fx: 22, fy: -25, sa: 0.12, bx: -9, by: -23, ffx: 13, fbx: -10, toeB: true, ghost: 1 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.4, GUARD],
    [-0.14, WIND],
    [0.02, THRUST, "snap"],
    [0.75, { ...THRUST, crouch: 3, lean: 4 }],
    [1.45, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: HIT, stop: 0.14, shake: 0.28, amp: 3, push: 2.8, straw: 22, flash: 0.08 },
    { t: 0.88, stop: 0.05, shake: 0.14, amp: 2, push: -1.6, straw: 12, flash: 0.06 },
  ],
  dust: [{ t: 0.02, x: 10, n: 7, dir: 1 }],
};

// Pre-allocated scratch buffers (zero GC per frame)
const SEGS = 24;
const _nodesX = new Float32Array(SEGS + 1);
const _nodesY = new Float32Array(SEGS + 1);
const _nodesTx = new Float32Array(SEGS + 1);
const _nodesTy = new Float32Array(SEGS + 1);
const _nodesNx = new Float32Array(SEGS + 1);
const _nodesNy = new Float32Array(SEGS + 1);
const _nodesR = new Float32Array(SEGS + 1);
const _nodesFrac = new Float32Array(SEGS + 1);
const _nodesFar = new Uint8Array(SEGS + 1);
const _nodesValid = new Uint8Array(SEGS + 1);

const _p3 = makeBuf(3);
const _p4 = makeBuf(4);
const _p6 = makeBuf(6);
const _p7 = makeBuf(7);
const _p8 = makeBuf(8);
const _p9 = makeBuf(9);
const _p14 = makeBuf(14);
const _antTop = makeBuf(4);
const _antBot = makeBuf(3);
const _antTopF = makeBuf(2);
const _antBotF = makeBuf(2);
const _mane = makeBuf(3);
const _maneB = makeBuf(3);
const _whisk = makeBuf(9);
const _posOut = { x: 0, y: 0, far: false };
const _posOut2 = { x: 0, y: 0, far: false };

function evalDragonPos(s, ob, compact, out) {
  const k = compact ? 0.68 : 1.0;
  if (s <= 1.0) {
    const startX = ob.dx * 10 * k;
    const startY = ob.dy * 10 * k - 18 * k;
    const endX = ob.tx;
    const endY = ob.ty - 18 * k;
    const wave = Math.sin(s * Math.PI * 1.65);
    // Blend oblique lateral weave + vertical crest so all 8 directions read as a soaring S-curve dragon!
    const lat = wave * 12 * k * (Math.abs(ob.gz) > 0.35 ? 1 : 0.45);
    const lift = wave * 16 * k + s * 2 * k;
    out.x = startX + (endX - startX) * s + ob.px * lat;
    out.y = startY + (endY - startY) * s + ob.py * lat - lift;
    out.far = ob.gz < -0.15 && s > 0.12;
    return out;
  }
  const u = s - 1.0;
  const ang = ob.aim + u * TAU * 1.15;
  const rad = (compact ? 17 : 24) * Math.max(0.28, 1 - u * 0.42);
  out.x = ob.tx + Math.cos(ang) * rad;
  out.y = ob.ty - (compact ? 18 : 26) - u * (compact ? 42 : 66) + Math.sin(ang) * rad * Math.max(0.28, ob.floorK);
  out.far = Math.sin(ang) < 0;
  return out;
}

function drawDragonHead(p, x, y, ang, C, alpha, sc) {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  // Keep crown/horns upright regardless of whether heading left or right!
  const upSign = ca < -0.05 ? -1 : 1;
  const nx = -sa * upSign;
  const ny = ca * upSign;
  const px = (a, b) => x + (ca * a + nx * b) * sc;
  const py = (a, b) => y + (sa * a + ny * b) * sc;

  // Sweeping spirit mane tendrils
  for (let m = 0; m < 4; m++) {
    const my = m === 0 ? -5.0 : m === 1 ? -2.2 : m === 2 ? 0.6 : 3.2;
    const ml = m === 0 ? 15 : m === 1 ? 18 : m === 2 ? 16 : 13;
    const col = m === 0 ? C[5] : m === 1 ? C[6] : m === 2 ? C[4] : C[3];
    setPt(_mane, 0, px(-4, my * 0.7), py(-4, my * 0.7));
    setPt(_mane, 1, px(-4 - ml * 0.48, my * 1.12 - 1.0), py(-4 - ml * 0.48, my * 1.12 - 1.0));
    setPt(_mane, 2, px(-4 - ml, my * 1.32 + (my < 0 ? -0.7 : 0.7)), py(-4 - ml, my * 1.32 + (my < 0 ? -0.7 : 0.7)));
    p.polyline(_mane, DEEP_INK, alpha * 0.85);
    setPt(_maneB, 0, _mane[0][0] - nx * 0.6, _mane[0][1] - ny * 0.6);
    setPt(_maneB, 1, _mane[1][0] - nx * 0.6, _mane[1][1] - ny * 0.6);
    setPt(_maneB, 2, _mane[2][0] - nx * 0.6, _mane[2][1] - ny * 0.6);
    p.polyline(_maneB, col, alpha * 0.95);
  }

  // Branching stag antlers curving back above crown
  setPt(_antTop, 0, px(-3, -4.5), py(-3, -4.5));
  setPt(_antTop, 1, px(-9, -8.5), py(-9, -8.5));
  setPt(_antTop, 2, px(-16, -10.2), py(-16, -10.2));
  setPt(_antTop, 3, px(-21, -9.8), py(-21, -9.8));
  setPt(_antTopF, 0, px(-9.5, -8.6), py(-9.5, -8.6));
  setPt(_antTopF, 1, px(-13.5, -14.0), py(-13.5, -14.0));
  setPt(_antBot, 0, px(-4, 2.2), py(-4, 2.2));
  setPt(_antBot, 1, px(-9.5, 5.8), py(-9.5, 5.8));
  setPt(_antBot, 2, px(-16, 7.2), py(-16, 7.2));
  setPt(_antBotF, 0, px(-10, 6.1), py(-10, 6.1));
  setPt(_antBotF, 1, px(-14, 10.6), py(-14, 10.6));
  p.polyline(_antBot, C[4], alpha * 0.88);
  p.polyline(_antBotF, C[5], alpha * 0.85);
  p.polyline(_antTop, C[6], alpha);
  p.polyline(_antTopF, WHITE, alpha);
  p.line(_antTop[1][0], _antTop[1][1], _antTop[2][0], _antTop[2][1], WHITE, alpha);

  // Outer DEEP_INK skull silhouette
  setPt(_p14, 0, px(17.2, -3.3), py(17.2, -3.3));
  setPt(_p14, 1, px(14.5, -5.5), py(14.5, -5.5));
  setPt(_p14, 2, px(9.8, -4.3), py(9.8, -4.3));
  setPt(_p14, 3, px(4.8, -7.4), py(4.8, -7.4));
  setPt(_p14, 4, px(-2, -7.0), py(-2, -7.0));
  setPt(_p14, 5, px(-7.2, -5.2), py(-7.2, -5.2));
  setPt(_p14, 6, px(-8.2, 0), py(-8.2, 0));
  setPt(_p14, 7, px(-6.2, 5.2), py(-6.2, 5.2));
  setPt(_p14, 8, px(2, 5.9), py(2, 5.9));
  setPt(_p14, 9, px(11.0, 4.4), py(11.0, 4.4));
  setPt(_p14, 10, px(11.8, 2.4), py(11.8, 2.4));
  setPt(_p14, 11, px(6.2, 1.3), py(6.2, 1.3));
  setPt(_p14, 12, px(13.0, 0.2), py(13.0, 0.2));
  setPt(_p14, 13, px(16.5, -1.1), py(16.5, -1.1));
  p.poly(_p14, DEEP_INK, alpha);

  // Upper snout midtones
  setPt(_p8, 0, px(16.2, -2.7), py(16.2, -2.7));
  setPt(_p8, 1, px(14.0, -4.6), py(14.0, -4.6));
  setPt(_p8, 2, px(9.2, -3.4), py(9.2, -3.4));
  setPt(_p8, 3, px(4.4, -6.2), py(4.4, -6.2));
  setPt(_p8, 4, px(-1.8, -5.9), py(-1.8, -5.9));
  setPt(_p8, 5, px(-6.0, -4.2), py(-6.0, -4.2));
  setPt(_p8, 6, px(-6.2, -0.5), py(-6.2, -0.5));
  setPt(_p8, 7, px(12.0, -0.6), py(12.0, -0.6));
  p.poly(_p8, C[2], alpha);

  setPt(_p7, 0, px(15.0, -2.4), py(15.0, -2.4));
  setPt(_p7, 1, px(13.2, -3.9), py(13.2, -3.9));
  setPt(_p7, 2, px(8.8, -2.9), py(8.8, -2.9));
  setPt(_p7, 3, px(4.3, -5.4), py(4.3, -5.4));
  setPt(_p7, 4, px(-1.5, -5.0), py(-1.5, -5.0));
  setPt(_p7, 5, px(-3.8, -2.1), py(-3.8, -2.1));
  setPt(_p7, 6, px(11.6, -1.1), py(11.6, -1.1));
  p.poly(_p7, C[3], alpha);

  setPt(_p4, 0, px(7.0, -3.5), py(7.0, -3.5));
  setPt(_p4, 1, px(4.2, -5.9), py(4.2, -5.9));
  setPt(_p4, 2, px(-1.2, -5.5), py(-1.2, -5.5));
  setPt(_p4, 3, px(-4.8, -4.0), py(-4.8, -4.0));
  p.polyline(_p4, C[5], alpha);
  p.line(px(16.2, -3.1), py(16.2, -3.1), px(13.9, -4.9), py(13.9, -4.9), WHITE, alpha);
  p.line(px(13.9, -4.9), py(13.9, -4.9), px(9.6, -3.8), py(9.6, -3.8), WHITE, alpha);

  // Lower jaw
  setPt(_p6, 0, px(10.2, 3.6), py(10.2, 3.6));
  setPt(_p6, 1, px(2.0, 4.9), py(2.0, 4.9));
  setPt(_p6, 2, px(-5.2, 4.2), py(-5.2, 4.2));
  setPt(_p6, 3, px(-5.6, 1.3), py(-5.6, 1.3));
  setPt(_p6, 4, px(5.6, 1.7), py(5.6, 1.7));
  setPt(_p6, 5, px(10.0, 2.7), py(10.0, 2.7));
  p.poly(_p6, C[1], alpha);
  p.line(px(10.0, 3.7), py(10.0, 3.7), px(1.4, 4.7), py(1.4, 4.7), C[2], alpha);

  // Fangs & dragon pearl
  p.px(px(12.2, 0.2), py(12.2, 0.2), WHITE);
  p.px(px(11.8, 1.0), py(11.8, 1.0), WHITE);
  p.px(px(9.2, 2.5), py(9.2, 2.5), WHITE);
  const pearlX = px(9.6, 1.0), pearlY = py(9.6, 1.0);
  p.circle(pearlX, pearlY, 1.3 * sc, C[6], alpha * 0.92);
  p.px(pearlX, pearlY, WHITE);
  p.glow(pearlX, pearlY, 6 * sc, C[5], 0.35 * alpha);

  // Fierce almond eye
  setPt(_p4, 0, px(5.8, -2.4), py(5.8, -2.4));
  setPt(_p4, 1, px(3.4, -3.9), py(3.4, -3.9));
  setPt(_p4, 2, px(1.0, -3.1), py(1.0, -3.1));
  setPt(_p4, 3, px(3.5, -1.8), py(3.5, -1.8));
  p.poly(_p4, DEEP_INK, alpha);
  const ex = px(3.4, -2.9), ey = py(3.4, -2.9);
  p.px(ex, ey, WHITE);
  p.px(px(4.3, -2.8), py(4.3, -2.8), C[6]);
  p.glow(ex, ey, 5.5 * sc, WHITE, 0.4 * alpha);

  // Flowing S-curve whiskers
  for (let s = 0; s < 2; s++) {
    const sgn = s === 0 ? -1 : 1;
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      const along = 12 - u * 25;
      const wave = sgn * (2.2 + u * 6.2 + Math.sin(u * 6.2 + (sgn > 0 ? 0.8 : 0)) * 2.3);
      setPt(_whisk, k, px(along, wave), py(along, wave));
    }
    p.polyline(_whisk, sgn < 0 ? WHITE : C[6], alpha * 0.88);
  }
  p.glow(x, y, 14 * sc, C[4], 0.26 * alpha);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, TX, 0.22, 46, makeObliqueState());
  const compact = ob.noActor;
  const sc = compact ? 0.78 : 1.0;
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const ringPal = [WHITE, C[6], C[4], C[2]];
  const flarePal = [WHITE, C[6], C[5], C[3]];

  let t = 0;
  let hitDone = false;
  let burst2Done = false;
  let trailAccum = 0;

  function drawDragon(p, far) {
    if (t >= D) return;
    const headS = ease.outQuad(clamp(t / 1.55)) * (compact ? 2.15 : 2.35);
    const bodyLenS = 0.88;
    const fade = 1 - smooth(1.58, D - 0.04, t);
    if (fade <= 0.02) return;

    // Ground shock rings at (tx, ty) using oblique floorK
    if (t >= HIT && t < HIT + 0.65) {
      const u = (t - HIT) / 0.65;
      const keep = far ? KEEP_FAR : KEEP_NEAR;
      const rRing = (compact ? 8 : 12) + ease.outExpo(u) * (compact ? 24 : 52);
      band(p, ob.tx, ob.ty, rRing, ob.floorK, (compact ? 3 : 4) * (1 - u), (1 - u) * 0.9, ringPal, keep, u < 0.25);
    }

    // Build sleek tapering dragon nodes in pre-allocated typed arrays
    for (let i = 0; i <= SEGS; i++) {
      const frac = i / SEGS;
      const s = headS - (1 - frac) * bodyLenS;
      if (s < 0 || s > 2.45) {
        _nodesValid[i] = 0;
        continue;
      }
      evalDragonPos(s, ob, compact, _posOut);
      evalDragonPos(s + 0.03, ob, compact, _posOut2);
      const ang = Math.atan2(_posOut2.y - _posOut.y, _posOut2.x - _posOut.x);
      const txv = Math.cos(ang), tyv = Math.sin(ang);
      const upSign = txv < -0.05 ? -1 : 1;
      _nodesX[i] = _posOut.x;
      _nodesY[i] = _posOut.y;
      _nodesTx[i] = txv;
      _nodesTy[i] = tyv;
      _nodesNx[i] = -tyv * upSign;
      _nodesNy[i] = txv * upSign;
      _nodesR[i] = (0.95 + Math.pow(frac, 0.72) * (compact ? 3.5 : 4.4)) * (0.55 + 0.45 * fade);
      _nodesFrac[i] = frac;
      _nodesFar[i] = _posOut.far ? 1 : 0;
      _nodesValid[i] = 1;
    }

    // Pass 1: Continuous DEEP_INK outer contour & spirit cloud wisps
    for (let i = 1; i <= SEGS; i++) {
      if (!_nodesValid[i] || !_nodesValid[i - 1]) continue;
      if ((_nodesFar[i] === 1) !== far) continue;
      const r = _nodesR[i];
      if (i % 5 === 1) {
        p.disc(_nodesX[i] + _nodesNx[i] * (r + 2.8), _nodesY[i] + _nodesNy[i] * (r + 2.8), r * 1.4 + 2.0, C[4], (d) => (1 - d * d) * 0.2 * fade);
      }
      p.beam(_nodesX[i - 1], _nodesY[i - 1], _nodesX[i], _nodesY[i], r * 2 + 2.0, DEEP_INK, fade);
    }

    // Pass 2: Shaded belly -> main body -> dorsal sheen -> swept fin blades -> dorsal spine ridge
    for (let i = 1; i <= SEGS; i++) {
      if (!_nodesValid[i] || !_nodesValid[i - 1]) continue;
      const isFar = _nodesFar[i] === 1;
      if (isFar !== far) continue;
      const ax = _nodesX[i - 1], ay = _nodesY[i - 1], anx = _nodesNx[i - 1], any = _nodesNy[i - 1], ar = _nodesR[i - 1];
      const bx = _nodesX[i], by = _nodesY[i], bnx = _nodesNx[i], bny = _nodesNy[i], br = _nodesR[i];

      p.beam(ax, ay, bx, by, br * 2.0, isFar ? C[1] : C[2], fade);
      p.beam(ax - anx * ar * 0.14, ay - any * ar * 0.14, bx - bnx * br * 0.14, by - bny * br * 0.14, br * 1.55, isFar ? C[3] : C[4], fade);
      p.beam(ax - anx * ar * 0.42, ay - any * ar * 0.42, bx - bnx * br * 0.42, by - bny * br * 0.42, br * 0.72, isFar ? C[5] : C[6], fade);

      if (i % 3 === 0 && _nodesFrac[i] > 0.12 && _nodesFrac[i] < 0.94) {
        const fx0 = bx - bnx * br * 0.55;
        const fy0 = by - bny * br * 0.55;
        const fTipX = bx - _nodesTx[i] * 4.2 * sc - bnx * (br + 3.0 * sc);
        const fTipY = by - _nodesTy[i] * 4.2 * sc - bny * (br + 3.0 * sc);
        setPt(_p3, 0, fx0, fy0);
        setPt(_p3, 1, fTipX, fTipY);
        setPt(_p3, 2, bx - _nodesTx[i] * 2.4 * sc - bnx * br * 0.4, by - _nodesTy[i] * 2.4 * sc - bny * br * 0.4);
        p.poly(_p3, isFar ? C[4] : C[5], fade * 0.95);
        p.line(fx0, fy0, fTipX, fTipY, WHITE, fade * 0.9);
      }

      p.line(ax - anx * ar * 0.55, ay - any * ar * 0.55, bx - bnx * br * 0.55, by - bny * br * 0.55, isFar ? C[6] : WHITE, fade * 0.92);
      if (i % 6 === 0) p.glow(bx, by, br * 2.1, C[4], 0.18 * fade);
    }

    // Dragon head on matching depth layer
    if (headS >= 0.02 && headS <= 2.38) {
      evalDragonPos(headS, ob, compact, _posOut);
      if (_posOut.far === far) {
        evalDragonPos(headS + 0.03, ob, compact, _posOut2);
        drawDragonHead(p, _posOut.x, _posOut.y, Math.atan2(_posOut2.y - _posOut.y, _posOut2.x - _posOut.x), C, fade, sc);
      }
    }

    if (!far) {
      if (t >= HIT && t < HIT + 0.24) {
        const u = (t - HIT) / 0.24;
        flare(p, ob.tx, ob.ty - 18 * sc, (compact ? 26 : 38) * (1 - u * 0.6), (1 - u) * 0.9, flarePal);
      }
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      const headS = ease.outQuad(clamp(t / 1.55)) * (compact ? 2.15 : 2.35);
      trailAccum += dt;
      if (t < 1.55 && trailAccum >= 0.038) {
        trailAccum = 0;
        evalDragonPos(headS, ob, compact, _posOut);
        ps.spawn(P.MOTE, _posOut.x + R.range(-4, 4), _posOut.y + R.range(-4, 4), R.range(-24, 15), R.range(-24, 8), R.range(0.22, 0.45), C[5]);
        if (R.chance(0.5)) ps.spawn(P.STAR, _posOut.x + R.range(-6, 6), _posOut.y + R.range(-6, 6), R.range(-8, 8), R.range(-16, -4), 0.28, WHITE);
      }
      if (!hitDone && t >= HIT) {
        hitDone = true;
        lights.add(ob.tx, ob.ty - 18 * sc, compact ? 42 : 64, WHITE, 1.0, 0.34);
        const nSp = compact ? 14 : 22;
        for (let k = 0; k < nSp; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(45, compact ? 120 : 195);
          ps.spawn(P.SPARK, ob.tx, ob.ty - 18 * sc, Math.cos(a) * sp, Math.sin(a) * sp - 18, R.range(0.18, 0.44));
        }
      }
      if (!burst2Done && t >= 0.88) {
        burst2Done = true;
        lights.add(ob.tx, ob.ty - 32 * sc, compact ? 34 : 52, C[5], 0.82, 0.3);
        const nSp = compact ? 10 : 14;
        for (let k = 0; k < nSp; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(38, compact ? 95 : 145);
          ps.spawn(P.SPARK, ob.tx + R.range(-5, 5), ob.ty - 30 * sc, Math.cos(a) * sp, Math.sin(a) * sp - 24, R.range(0.18, 0.4));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) {
      drawDragon(p, true);
    },
    draw(p) {
      drawDragon(p, false);
    },
  };
}
