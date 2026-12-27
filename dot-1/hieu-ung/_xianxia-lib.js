// Shared Eastern Xianxia pixel-art primitives for bespoke Tru Tiên / Tu Tiên effects (v2.1 oblique-ready, zero-GC).
// Supports both side-view defaults (floorK ~0.22-0.25) and oblique top-down game mode (floorK = 0.5, 8-dir aim, noActor).
// Crisp 1px ink contours, dark-to-bright palette ramps, additive light, and drawBack/draw depth splits.

import { clamp, TAU, WHITE, hex, sparkle } from "../../../pixelfx/src/core/index.js";

export const DEEP_INK = hex("#09060f");
export const GOLD_PAPER = hex("#f4d078");
export const GOLD_PAPER_D = hex("#c9963c");
export const VERMILION = hex("#e62e2d");
export const VERMILION_HI = hex("#ff7a59");
export const JADE_DARK = hex("#113830");
export const BONE_LIGHT = hex("#eef0e4");
export const BRONZE_DARK = hex("#593216");
export const BRONZE_MID = hex("#b07428");
export const BRONZE_HI = hex("#f2c868");

export const KEEP_FAR = (g) => Math.sin(g) < 0;
export const KEEP_NEAR = (g) => Math.sin(g) >= 0;

/** Pre-allocate a fixed array of [x, y] point pairs (reused across frames, zero GC). */
export function makeBuf(n) {
  const arr = new Array(n);
  for (let i = 0; i < n; i++) arr[i] = [0, 0];
  return arr;
}

/** Mutate an existing point pair inside a pre-allocated buffer. */
export function setPt(buf, i, x, y) {
  buf[i][0] = x;
  buf[i][1] = y;
}

// Reusable module-level scratch buffers (zero per-frame allocations in draw/drawBack!)
const _S4 = makeBuf(4);
const _S4B = makeBuf(4);
const _S5 = makeBuf(5);
const _S6 = makeBuf(6);
const _S6B = makeBuf(6);
const _S8 = makeBuf(8);
const _S10 = makeBuf(10);
const _O_OUT = { floorK: 0.24, aim: 0, noActor: false, tx: 0, ty: 0, gx: 1, gz: 0, dx: 1, dy: 0, px: 0, py: 0.24, dist: 100, isUp: false };

/**
 * Resolve oblique projection & aim parameters into a caller-owned target object (or reusable scratch when out omitted).
 * - `o.floorK`: ground ellipse height/width ratio (default preserves v2 side-view; game passes 0.5).
 * - `o.aim`: ground aim angle in radians (0 = right, PI/2 = down).
 * - `o.tx, o.ty`: explicit target offset relative to caster foot.
 * - `o.noActor`: true omits hero/dummy and compacts reach to fit cleanly inside 160x170 sheets.
 */
export function resolveObliqueParams(o, defaultDist, defaultFloorK = 0.24, compactMaxDist = 52, out = _O_OUT) {
  const floorK = typeof o?.floorK === "number" && Number.isFinite(o.floorK) ? clamp(o.floorK, 0.15, 1.0) : defaultFloorK;
  const noActor = !!o?.noActor;
  let tx, ty, aim, dist;
  if (typeof o?.tx === "number" || typeof o?.ty === "number") {
    tx = typeof o?.tx === "number" ? o.tx : defaultDist;
    ty = typeof o?.ty === "number" ? o.ty : 0;
    const gzRaw = ty / Math.max(0.15, floorK);
    aim = typeof o?.aim === "number" ? o.aim : Math.atan2(gzRaw, tx);
    dist = Math.hypot(tx, gzRaw);
    if (dist < 1) dist = compactMaxDist * 0.5;
  } else {
    aim = typeof o?.aim === "number" && Number.isFinite(o.aim) ? o.aim : 0;
    dist = noActor ? Math.min(defaultDist, compactMaxDist) : defaultDist;
    tx = Math.cos(aim) * dist;
    ty = Math.sin(aim) * dist * floorK;
  }
  const gx = Math.cos(aim);
  const gz = Math.sin(aim);
  out.floorK = floorK;
  out.aim = aim;
  out.noActor = noActor;
  out.tx = tx;
  out.ty = ty;
  out.gx = gx;
  out.gz = gz;
  out.dx = gx;
  out.dy = gz * floorK;
  out.px = -gz;
  out.py = gx * floorK;
  out.dist = dist;
  out.isUp = gz < -0.15;
  return out;
}

/** Return a reusable zero-GC state object for an effect instance. */
export function makeObliqueState() {
  return { floorK: 0.5, aim: 0, noActor: false, tx: 0, ty: 0, gx: 1, gz: 0, dx: 1, dy: 0, px: 0, py: 0.5, dist: 50, isUp: false };
}

// 8 authentic Bagua trigrams (3 lines each: 1 = Yang solid, 0 = Yin broken)
const BAGUA = [
  [1, 1, 1], // Càn
  [0, 1, 1], // Đoài
  [1, 0, 1], // Ly
  [0, 0, 1], // Chấn
  [1, 1, 0], // Tốn
  [0, 1, 0], // Khảm
  [1, 0, 0], // Cấn
  [0, 0, 0], // Khôn
];

/**
 * Draw a crisp pixel-art Eastern Jian (Phi Kiếm / Tru Tiên Kiếm) centered along its axis (zero-GC).
 */
export function drawFlyingSword(p, cx, cy, angle, len, C, { alpha = 1, glowK = 0.55, big = false, ink = DEEP_INK } = {}) {
  if (alpha <= 0.02) return;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const nx = -sa;
  const ny = ca;
  const px = (along, perp) => cx + ca * along + nx * perp;
  const py = (along, perp) => cy + sa * along + ny * perp;

  const tipL = len * 0.68;
  const guardL = -len * 0.16;
  const pommelL = -len * 0.34;
  const halfW = big ? Math.max(3.6, len * 0.088) : Math.max(1.4, len * 0.078);
  const guardW = big ? halfW * 2.75 : halfW * 2.25;

  const tipX = px(tipL, 0), tipY = py(tipL, 0);
  const shLX = px(tipL * 0.72, -halfW * 0.82), shLY = py(tipL * 0.72, -halfW * 0.82);
  const shRX = px(tipL * 0.72, halfW * 0.82), shRY = py(tipL * 0.72, halfW * 0.82);
  const baseLX = px(guardL, -halfW), baseLY = py(guardL, -halfW);
  const baseRX = px(guardL, halfW), baseRY = py(guardL, halfW);
  const gLX = px(guardL - (big ? 1.5 : 0.6), -guardW), gLY = py(guardL - (big ? 1.5 : 0.6), -guardW);
  const gRX = px(guardL - (big ? 1.5 : 0.6), guardW), gRY = py(guardL - (big ? 1.5 : 0.6), guardW);
  const gMidX = px(guardL + (big ? 2.2 : 1.0), 0), gMidY = py(guardL + (big ? 2.2 : 1.0), 0);
  const pomX = px(pommelL, 0), pomY = py(pommelL, 0);

  if (glowK > 0.05) {
    p.glowLine(baseLX, baseLY, tipX, tipY, big ? 13 : 6, C[4], glowK * alpha * 0.55);
    p.glow(tipX, tipY, big ? 14 : 6, C[5], glowK * alpha * 0.65);
  }

  if (big) {
    setPt(_S5, 0, px(tipL + 1.5, 0), py(tipL + 1.5, 0));
    setPt(_S5, 1, px(tipL * 0.72, -(halfW * 0.82 + 1.2)), py(tipL * 0.72, -(halfW * 0.82 + 1.2)));
    setPt(_S5, 2, px(guardL - 1, -(halfW + 1.2)), py(guardL - 1, -(halfW + 1.2)));
    setPt(_S5, 3, px(guardL - 1, halfW + 1.2), py(guardL - 1, halfW + 1.2));
    setPt(_S5, 4, px(tipL * 0.72, halfW * 0.82 + 1.2), py(tipL * 0.72, halfW * 0.82 + 1.2));
    p.poly(_S5, ink, alpha);
  }

  setPt(_S4, 0, tipX, tipY);
  setPt(_S4, 1, shLX, shLY);
  setPt(_S4, 2, baseLX, baseLY);
  setPt(_S4, 3, gMidX, gMidY);
  p.poly(_S4, C[5], alpha);

  setPt(_S4, 0, tipX, tipY);
  setPt(_S4, 1, gMidX, gMidY);
  setPt(_S4, 2, baseRX, baseRY);
  setPt(_S4, 3, shRX, shRY);
  p.poly(_S4, C[3], alpha);

  p.line(baseLX, baseLY, shLX, shLY, C[1], alpha);
  p.line(shLX, shLY, tipX, tipY, C[6], alpha);
  p.line(baseRX, baseRY, shRX, shRY, ink, alpha);
  p.line(shRX, shRY, tipX, tipY, C[2], alpha);
  p.line(gMidX, gMidY, tipX, tipY, WHITE, alpha);

  if (big) {
    setPt(_S6, 0, gLX, gLY);
    setPt(_S6, 1, px(guardL + 2.4, -guardW * 0.65), py(guardL + 2.4, -guardW * 0.65));
    setPt(_S6, 2, gMidX, gMidY);
    setPt(_S6, 3, px(guardL + 2.4, guardW * 0.65), py(guardL + 2.4, guardW * 0.65));
    setPt(_S6, 4, gRX, gRY);
    setPt(_S6, 5, px(guardL - 2.6, 0), py(guardL - 2.6, 0));
    p.poly(_S6, C[2], alpha);
    p.line(gLX, gLY, gMidX, gMidY, C[6], alpha);
    p.line(gRX, gRY, gMidX, gMidY, C[5], alpha);
    for (let k = 0.14; k <= 0.56; k += 0.14) {
      const rx = px(len * k - len * 0.08, 0);
      const ry = py(len * k - len * 0.08, 0);
      p.px(rx, ry, WHITE);
      p.glow(rx, ry, 5, C[5], 0.45 * alpha);
    }
    p.beam(px(guardL - 2, 0), py(guardL - 2, 0), pomX, pomY, 3.2, C[1], alpha);
    p.circle(pomX, pomY, 2.3, C[5], alpha);
    p.px(pomX, pomY, WHITE);
  } else {
    p.line(gLX, gLY, gRX, gRY, C[6], alpha);
    p.line(px(guardL - 0.8, -guardW * 0.8), py(guardL - 0.8, -guardW * 0.8), px(guardL - 0.8, guardW * 0.8), py(guardL - 0.8, guardW * 0.8), ink, alpha);
    p.line(gMidX, gMidY, pomX, pomY, C[2], alpha);
    p.dot(pomX, pomY, C[6], alpha);
  }

  if (alpha > 0.45) {
    sparkle(p, tipX, tipY, big ? 6 : 2.5, WHITE, C[5], (big ? 0.85 : 0.4) * alpha);
  }
}

/** Draw a crisp oblique ring ellipse split across drawBack (far=true) and draw (far=false) (zero-GC). */
export function drawObliqueRing(p, cx, cy, r, floorK, thickness, col, far, alpha = 1, dashed = false) {
  if (alpha <= 0.02 || r < 2) return;
  const steps = Math.max(24, Math.round(r * 2.2));
  const halfT = Math.max(0, (thickness - 1) * 0.5);
  for (let i = 0; i < steps; i++) {
    if (dashed && (i & 3) === 3) continue;
    const g = (i * TAU) / steps;
    const sg = Math.sin(g);
    if ((sg < 0) !== far) continue;
    const cg = Math.cos(g);
    const x = cx + cg * r;
    const y = cy + sg * r * floorK;
    p.dot(x, y, col, alpha);
    if (halfT >= 0.4) {
      p.dot(x, y + 1, col, alpha * 0.78);
    }
    if (halfT >= 1.2) {
      p.dot(x, y - 1, col, alpha * 0.78);
    }
  }
}

/**
 * Draw a 3D perspective Daoist Taiji Yin-Yang + 8 Bagua Trigrams formation on the floor (zero-GC).
 * Splits cleanly across drawBack (far=true, sin(g)<0) and draw (far=false, sin(g)>=0).
 */
export function drawTaijiBagua(p, cx, cy, r, sy, rot, C, far, alpha = 1) {
  if (alpha <= 0.02 || r < 4) return;
  const steps = Math.max(36, Math.round(r * 2.2));
  const hi = !far;
  for (let i = 0; i < steps; i++) {
    const g = (i * TAU) / steps;
    const sg = Math.sin(g);
    if ((sg < 0) !== far) continue;
    const cg = Math.cos(g);
    const x1 = cx + cg * r, y1 = cy + sg * r * sy;
    const x2 = cx + cg * r * 0.72, y2 = cy + sg * r * 0.72 * sy;
    const x3 = cx + cg * r * 0.46, y3 = cy + sg * r * 0.46 * sy;
    p.dot(x1, y1, hi ? C[6] : C[4], alpha);
    p.dot(x1, y1 + 1, hi ? C[4] : C[2], alpha * 0.75);
    p.dot(x2, y2, hi ? C[5] : C[3], alpha * 0.85);
    p.dot(x3, y3, hi ? C[5] : C[3], alpha * 0.9);
  }

  for (let k = 0; k < 8; k++) {
    const g = rot + (k * TAU) / 8;
    const sg = Math.sin(g);
    if ((sg < 0) !== far) continue;
    const cg = Math.cos(g);
    const trig = BAGUA[k];
    const tx = -sg;
    const ty = cg * sy;
    const halfSpan = r * 0.14;
    for (let row = 0; row < 3; row++) {
      const rr = r * (0.78 + row * 0.075);
      const bx = cx + cg * rr;
      const by = cy + sg * rr * sy;
      const col = hi ? (row === 2 ? WHITE : C[5]) : C[4];
      if (trig[row] === 1) {
        p.line(bx - tx * halfSpan, by - ty * halfSpan, bx + tx * halfSpan, by + ty * halfSpan, col, alpha);
      } else {
        p.line(bx - tx * halfSpan, by - ty * halfSpan, bx - tx * halfSpan * 0.24, by - ty * halfSpan * 0.24, col, alpha);
        p.line(bx + tx * halfSpan * 0.24, by + ty * halfSpan * 0.24, bx + tx * halfSpan, by + ty * halfSpan, col, alpha);
      }
    }
    p.glow(cx + cg * r * 0.86, cy + sg * r * 0.86 * sy, 7, C[4], (far ? 0.16 : 0.28) * alpha);
  }

  const rInner = r * 0.44;
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const subA = u * Math.PI;
    const sx = (Math.cos(rot) * (0.5 - u) * 2 - Math.sin(rot) * Math.sin(subA) * 0.5) * rInner * 0.95;
    const syOff = (Math.sin(rot) * (0.5 - u) * 2 + Math.cos(rot) * Math.sin(subA) * 0.5) * rInner * 0.95;
    if ((syOff < 0) !== far) continue;
    p.dot(cx + sx, cy + syOff * sy, far ? C[5] : WHITE, alpha);
  }
  for (let s = 0; s < 2; s++) {
    const g = rot + (s === 0 ? 0 : Math.PI);
    const sg = Math.sin(g);
    if ((sg < 0) !== far) continue;
    const col = s === 0 ? WHITE : C[2];
    const ex = cx + Math.cos(g) * rInner * 0.48;
    const ey = cy + sg * rInner * 0.48 * sy;
    p.dot(ex, ey, col, alpha);
    p.dot(ex + 1, ey, col, alpha * 0.8);
    if (s === 0) p.glow(ex, ey, 6, C[5], 0.35 * alpha);
  }

  if (far) {
    p.glow(cx, cy, r * 1.15, C[3], 0.25 * alpha);
  }
}

/**
 * Draw a crisp pixel-art Eastern Spirit/Blood Lotus in 3D perspective (zero-GC, drawBack / draw split).
 */
export function drawLotus(p, cx, cy, r, sy, open, rot, C, far, alpha = 1, { darkInk = false } = {}) {
  if (alpha <= 0.02 || open <= 0.02) return;
  const nPetals = 8;
  for (let layer = 0; layer < 2; layer++) {
    const rad = r * (layer === 0 ? 1.0 : 0.65) * open;
    const lift = r * (layer === 0 ? 0.26 : 0.42) * open;
    const off = layer * (Math.PI / nPetals);
    for (let i = 0; i < nPetals; i++) {
      const g = rot + off + (i * TAU) / nPetals;
      const sg = Math.sin(g);
      const isFar = sg < 0;
      if (isFar !== far) continue;
      const cg = Math.cos(g);
      const tx = -sg;
      const ty = cg * sy;
      const bx = cx + cg * rad * 0.22;
      const by = cy + sg * rad * 0.22 * sy;
      const tipX = cx + cg * rad;
      const tipY = cy + sg * rad * sy - lift * (0.65 + 0.35 * Math.abs(cg));
      const midX = (bx + tipX) * 0.52;
      const midY = (by + tipY) * 0.52 - lift * 0.14;
      const w = rad * (layer === 0 ? 0.28 : 0.24);
      const p1x = midX - tx * w, p1y = midY - ty * w;
      const p3x = midX + tx * w, p3y = midY + ty * w;
      setPt(_S4, 0, bx, by);
      setPt(_S4, 1, p1x, p1y);
      setPt(_S4, 2, tipX, tipY);
      setPt(_S4, 3, p3x, p3y);
      const fillCol = darkInk
        ? layer === 0 ? (isFar ? DEEP_INK : C[1]) : C[3]
        : layer === 0 ? (isFar ? C[2] : C[3]) : (isFar ? C[4] : C[5]);
      const rimCol = darkInk
        ? layer === 0 ? C[4] : C[5]
        : layer === 0 ? C[5] : WHITE;
      p.poly(_S4, fillCol, alpha * (isFar ? 0.85 : 0.95));
      p.line(p1x, p1y, tipX, tipY, rimCol, alpha);
      p.line(p3x, p3y, tipX, tipY, darkInk ? DEEP_INK : C[2], alpha * 0.9);
      p.dot(tipX, tipY, WHITE, alpha * 0.9);
      if (!isFar && layer === 1) {
        p.glow(tipX, tipY, 7, C[5], 0.3 * alpha);
      }
    }
  }
  if (!far && open > 0.25) {
    p.ellipse(cx, cy - 1, r * 0.18 * open, Math.max(1.5, r * 0.18 * sy * open), C[6], alpha);
    p.glow(cx, cy - 2, r * 0.55 * open, C[5], 0.45 * alpha);
  }
}

/**
 * Draw a crisp pixel-art Daoist Paper Talisman (Đạo Phù): golden parchment + vermilion rune stroke (zero-GC).
 */
export function drawTalisman(p, cx, cy, angle, sc, C, alpha = 1, hot = 0) {
  if (alpha <= 0.02) return;
  const hw = 3.2 * sc;
  const hh = 6.2 * sc;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const rx = (lx, ly) => cx + lx * ca - ly * sa;
  const ry = (lx, ly) => cy + lx * sa + ly * ca;

  setPt(_S4, 0, rx(-hw - 0.8, -hh - 0.8), ry(-hw - 0.8, -hh - 0.8));
  setPt(_S4, 1, rx(hw + 0.8, -hh - 0.8), ry(hw + 0.8, -hh - 0.8));
  setPt(_S4, 2, rx(hw + 0.8, hh + 0.8), ry(hw + 0.8, hh + 0.8));
  setPt(_S4, 3, rx(-hw - 0.8, hh + 0.8), ry(-hw - 0.8, hh + 0.8));
  p.poly(_S4, DEEP_INK, alpha);

  const bodyCol = hot > 0.65 ? WHITE : hot > 0.25 ? C[6] : GOLD_PAPER;
  const i0x = rx(-hw, -hh), i0y = ry(-hw, -hh);
  const i1x = rx(hw, -hh), i1y = ry(hw, -hh);
  const i2x = rx(hw, hh), i2y = ry(hw, hh);
  const i3x = rx(-hw, hh), i3y = ry(-hw, hh);
  setPt(_S4, 0, i0x, i0y);
  setPt(_S4, 1, i1x, i1y);
  setPt(_S4, 2, i2x, i2y);
  setPt(_S4, 3, i3x, i3y);
  p.poly(_S4, bodyCol, alpha);
  p.line(i1x, i1y, i2x, i2y, GOLD_PAPER_D, alpha);
  p.line(i2x, i2y, i3x, i3y, GOLD_PAPER_D, alpha);

  const runeCol = hot > 0.7 ? C[5] : VERMILION;
  setPt(_S6, 0, rx(-hw * 0.5, -hh * 0.65), ry(-hw * 0.5, -hh * 0.65));
  setPt(_S6, 1, rx(hw * 0.5, -hh * 0.58), ry(hw * 0.5, -hh * 0.58));
  setPt(_S6, 2, rx(-hw * 0.35, -hh * 0.22), ry(-hw * 0.35, -hh * 0.22));
  setPt(_S6, 3, rx(hw * 0.45, hh * 0.05), ry(hw * 0.45, hh * 0.05));
  setPt(_S6, 4, rx(-hw * 0.3, hh * 0.38), ry(-hw * 0.3, hh * 0.38));
  setPt(_S6, 5, rx(0, hh * 0.68), ry(0, hh * 0.68));
  p.polyline(_S6, runeCol, alpha);
  p.glow(cx, cy, 8 * sc + hot * 8, hot > 0.3 ? C[5] : VERMILION_HI, (0.28 + hot * 0.65) * alpha);
}

/**
 * Fast Eastern Ink-Wash Calligraphic Slash (zero-GC).
 * Optional `layer`: "back" (world sin < 0) | "front" (world sin >= 0) | undefined (both).
 */
export function drawInkSlash(p, cx, cy, rx, ry, rot, a0, a1, maxW, age, C, { inkCol = DEEP_INK, alpha = 1, glowK = 0.6, layer } = {}) {
  const span = a1 - a0;
  if (Math.abs(span) < 0.04 || maxW < 0.5 || alpha <= 0.02) return;
  const dir = Math.sign(span);
  const absSpan = Math.abs(span);
  const cRot = Math.cos(rot);
  const sRot = Math.sin(rot);
  const B = Math.max(rx, ry) + maxW + 3;
  const sy = ry / Math.max(1, rx);
  const wantBack = layer === "back";
  const splitLayer = layer === "back" || layer === "front";

  p.shade(cx - B, cy - B, cx + B, cy + B, (x, y, out) => {
    if (splitLayer && (y < cy) !== wantBack) return;
    const dx = x - cx;
    const dy = y - cy;
    const lx = dx * cRot + dy * sRot;
    const ly = (-dx * sRot + dy * cRot) / sy;
    const r = Math.hypot(lx, ly);
    if (r > rx + 1.5 || r < rx - maxW - 2.2) return;
    let u = (dir * (Math.atan2(ly, lx) - a0)) % TAU;
    if (u < 0) u += TAU;
    if (u > absSpan) return;
    const v = u / absSpan;
    const w = maxW * Math.pow(Math.sin(Math.PI * Math.pow(v, 1.55)), 0.55);
    if (w < 0.45) return;
    const q = (rx - r) / w;
    if (q < -0.15 || q > 1.2) return;

    if (q < 0.14 && v > 0.35 && age < 0.55) {
      out.c = WHITE;
      out.l = C[5];
      out.k = 0.55 * (1 - age);
    } else if (q < 0.38) {
      out.c = v > 0.55 ? C[6] : C[4];
      out.l = C[4];
      out.k = 0.32 * (1 - age);
    } else if (q < 0.62) {
      out.c = C[2];
    } else {
      out.c = inkCol;
    }
    const dryTail = v < 0.3 ? v / 0.3 : 1;
    out.a = clamp(dryTail * (1 - age * 0.85) * alpha, 0, 1);
  });

  if (glowK > 0.05) {
    for (let u = absSpan * 0.4; u <= absSpan; u += 0.32) {
      const ang = a0 + dir * u;
      const lx = Math.cos(ang) * (rx - maxW * 0.25);
      const ly = Math.sin(ang) * (rx - maxW * 0.25) * sy;
      const gx = cx + lx * cRot - ly * sRot;
      const gy = cy + lx * sRot + ly * cRot;
      if (splitLayer && (gy < cy) !== wantBack) continue;
      p.glow(gx, gy, 7 + maxW * 0.5, C[4], glowK * (1 - age) * (u / absSpan) * alpha);
    }
  }
}

/**
 * Oblique ground-plane ink-wash crescent sweep aimed cleanly along `aim` in 8 directions (zero-GC).
 * Automatically splits far half (sin(worldAngle) < 0) into `drawBack` and near half into `draw`.
 */
export function drawObliqueInkSlash(p, cx, cy, R, floorK, zLift, aStart, aEnd, maxW, age, C, { inkCol = DEEP_INK, alpha = 1, glowK = 0.55, far = false } = {}) {
  const span = aEnd - aStart;
  if (Math.abs(span) < 0.04 || maxW < 0.5 || alpha <= 0.02) return;
  const dir = Math.sign(span);
  const absSpan = Math.abs(span);
  const bx = R + maxW + 3;
  const by = (R + maxW + 3) * floorK;
  const baseY = cy - zLift;

  p.shade(cx - bx, baseY - by, cx + bx, baseY + by, (x, y, out) => {
    const lx = x - cx;
    const ly = (y - baseY) / Math.max(0.15, floorK);
    if ((ly < 0) !== far) return;
    const r = Math.hypot(lx, ly);
    if (r > R + 1.5 || r < R - maxW - 2.2) return;
    let u = (dir * (Math.atan2(ly, lx) - aStart)) % TAU;
    if (u < 0) u += TAU;
    if (u > absSpan) return;
    const v = u / absSpan;
    const w = maxW * Math.pow(Math.sin(Math.PI * Math.pow(v, 1.45)), 0.55);
    if (w < 0.45) return;
    const q = (R - r) / w;
    if (q < -0.14 || q > 1.18) return;

    if (q < 0.16 && v > 0.3 && age < 0.55) {
      out.c = WHITE;
      out.l = C[5];
      out.k = 0.52 * (1 - age);
    } else if (q < 0.42) {
      out.c = v > 0.5 ? C[6] : C[4];
      out.l = C[4];
      out.k = 0.3 * (1 - age);
    } else if (q < 0.68) {
      out.c = C[2];
    } else {
      out.c = inkCol;
    }
    const dryTail = v < 0.28 ? v / 0.28 : 1;
    out.a = clamp(dryTail * (1 - age * 0.85) * alpha, 0, 1);
  });

  if (glowK > 0.05) {
    for (let u = absSpan * 0.35; u <= absSpan; u += 0.36) {
      const ang = aStart + dir * u;
      if ((Math.sin(ang) < 0) !== far) continue;
      const gx = cx + Math.cos(ang) * (R - maxW * 0.25);
      const gy = baseY + Math.sin(ang) * (R - maxW * 0.25) * floorK;
      p.glow(gx, gy, 7 + maxW * 0.4, C[4], glowK * (1 - age) * (u / absSpan) * alpha);
    }
  }
}

// ---- Original calligraphic Hanzi stroke tables (normalized -0.5..0.5, authored from scratch for Nho Môn) ----

// 斬 (Trảm — cleave/execute)
export const GLYPH_TRAM = [
  [[-0.44, -0.34], [-0.04, -0.36]],
  [[-0.4, -0.2], [-0.4, 0.1]],
  [[-0.4, -0.2], [-0.08, -0.2], [-0.08, 0.1]],
  [[-0.4, -0.05], [-0.08, -0.05]],
  [[-0.4, 0.1], [-0.08, 0.1]],
  [[-0.46, 0.26], [0.0, 0.23]],
  [[-0.24, -0.46], [-0.24, 0.46]],
  [[0.4, -0.42], [0.1, -0.28]],
  [[0.1, -0.29], [0.09, 0.08], [0.02, 0.44]],
  [[0.1, -0.04], [0.46, -0.06]],
  [[0.3, -0.05], [0.3, 0.46]],
];

// 禁 (Cấm — forbid/seal)
export const GLYPH_CAM = [
  [[-0.44, -0.32], [-0.05, -0.33]],
  [[-0.24, -0.46], [-0.24, 0.02]],
  [[-0.25, -0.3], [-0.43, -0.06]],
  [[-0.23, -0.26], [-0.06, -0.1]],
  [[0.05, -0.32], [0.44, -0.33]],
  [[0.25, -0.46], [0.25, 0.02]],
  [[0.24, -0.3], [0.06, -0.06]],
  [[0.26, -0.26], [0.44, -0.06]],
  [[-0.22, 0.1], [0.22, 0.09]],
  [[-0.4, 0.24], [0.4, 0.22]],
  [[0.0, 0.23], [0.0, 0.46], [-0.1, 0.4]],
  [[-0.18, 0.31], [-0.33, 0.44]],
  [[0.18, 0.31], [0.34, 0.44]],
];

// 令 (Lệnh — decree/command)
export const GLYPH_LENH = [
  [[0.0, -0.46], [-0.44, -0.06]],
  [[0.0, -0.46], [0.44, -0.06]],
  [[-0.1, -0.16], [0.09, -0.08]],
  [[-0.32, 0.04], [0.32, 0.02]],
  [[0.32, 0.02], [0.18, 0.3], [0.08, 0.24]],
  [[-0.14, 0.1], [0.06, 0.44]],
];

/**
 * Draw an Eastern calligraphic glyph stroke-by-stroke with dark ink halo + jade/gold brush core (zero-GC).
 * When `floorK < 1`, projects cleanly onto the oblique ground plane!
 */
export function drawCalligraphyGlyph(p, cx, cy, size, strokes, progress, C, alpha = 1, { floorK = 1, ink = DEEP_INK, core = null } = {}) {
  if (alpha <= 0.02 || progress <= 0.01) return;
  const total = strokes.length;
  const reveal = clamp(progress) * total;
  const strokeCol = core ?? C[5];
  const hiCol = WHITE;

  for (let s = 0; s < total; s++) {
    if (s >= reveal) break;
    const frac = Math.min(1, reveal - s);
    const pts = strokes[s];
    for (let i = 1; i < pts.length; i++) {
      const segStart = (i - 1) / (pts.length - 1);
      const segEnd = i / (pts.length - 1);
      if (frac <= segStart) break;
      const u = Math.min(1, (frac - segStart) / (segEnd - segStart));
      const x0 = cx + pts[i - 1][0] * size;
      const y0 = cy + pts[i - 1][1] * size * floorK;
      const x1 = cx + (pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u) * size;
      const y1 = cy + (pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u) * size * floorK;
      const bw = Math.max(1.8, size * 0.085);
      p.beam(x0, y0, x1, y1, bw + 1.8, ink, alpha * 0.95);
      p.beam(x0, y0, x1, y1, bw, strokeCol, alpha);
      p.line(x0, y0 - 0.5, x1, y1 - 0.5, hiCol, alpha * 0.65);
    }
  }
}

/** Draw a spinning golden artifact ring (Khí Tông Phi Hoàn / Phi Khuyên) in oblique perspective (zero-GC). */
export function drawGoldRing(p, cx, cy, r, floorK, rot, C, far, alpha = 1) {
  if (alpha <= 0.02 || r < 2) return;
  const steps = Math.max(20, Math.round(r * 2.5));
  const split = far === true || far === false;
  for (let i = 0; i < steps; i++) {
    const g = (i * TAU) / steps;
    const sg = Math.sin(g);
    if (split && (sg < 0) !== far) continue;
    const cg = Math.cos(g);
    const x = cx + cg * r;
    const y = cy + sg * r * floorK;
    const glint = Math.sin(g * 2 - rot * 3) > 0.55;
    p.dot(x, y + 1, DEEP_INK, alpha);
    p.dot(x, y - 1, DEEP_INK, alpha * 0.9);
    p.dot(x, y, glint ? WHITE : sg > 0 ? C[5] : C[3], alpha);
    if (glint) p.dot(x, y - 0.5, C[6], alpha * 0.9);
  }
  if (!split || !far) {
    // 4 bronze/vermilion stud nodes spinning around the ring
    for (let k = 0; k < 4; k++) {
      const g = rot + (k * TAU) / 4;
      const sg = Math.sin(g);
      if (split && (sg < 0) !== far) continue;
      const sx = cx + Math.cos(g) * r;
      const sy = cy + sg * r * floorK;
      p.dot(sx, sy, VERMILION_HI, alpha);
      p.glow(sx, sy, 4, C[5], 0.35 * alpha);
    }
  }
}

/** Draw a carved heavy stone-and-bronze mountain seal (Khí Tông Trấn Sơn Ấn, zero-GC). */
export function drawStoneSeal(p, cx, cy, w, h, C, alpha = 1, hot = 0) {
  if (alpha <= 0.02) return;
  const hw = w * 0.5;
  const hh = h * 0.5;
  const baseCol = hot > 0.5 ? C[5] : C[2];
  const topCol = hot > 0.5 ? WHITE : C[4];
  const sideCol = C[1];

  // Outer shadow ink trapezoid
  setPt(_S8, 0, cx - hw * 0.72 - 1, cy - hh - 1);
  setPt(_S8, 1, cx + hw * 0.72 + 1, cy - hh - 1);
  setPt(_S8, 2, cx + hw + 1, cy + hh * 0.25);
  setPt(_S8, 3, cx + hw + 1, cy + hh + 1);
  setPt(_S8, 4, cx - hw - 1, cy + hh + 1);
  setPt(_S8, 5, cx - hw - 1, cy + hh * 0.25);
  setPt(_S8, 6, cx - hw * 0.72 - 1, cy - hh - 1);
  setPt(_S8, 7, cx - hw * 0.72 - 1, cy - hh - 1);
  p.poly(_S6, DEEP_INK, alpha);
  setPt(_S4, 0, cx - hw - 1, cy + hh * 0.2);
  setPt(_S4, 1, cx + hw + 1, cy + hh * 0.2);
  setPt(_S4, 2, cx + hw + 1, cy + hh + 1);
  setPt(_S4, 3, cx - hw - 1, cy + hh + 1);
  p.poly(_S4, DEEP_INK, alpha);

  // Carved top bevel (mountain ridge pyramid)
  setPt(_S4, 0, cx - hw * 0.68, cy - hh);
  setPt(_S4, 1, cx + hw * 0.68, cy - hh);
  setPt(_S4, 2, cx + hw * 0.94, cy + hh * 0.22);
  setPt(_S4, 3, cx - hw * 0.94, cy + hh * 0.22);
  p.poly(_S4, topCol, alpha);
  // Front vertical bronze face
  setPt(_S4B, 0, cx - hw * 0.94, cy + hh * 0.22);
  setPt(_S4B, 1, cx + hw * 0.94, cy + hh * 0.22);
  setPt(_S4B, 2, cx + hw * 0.94, cy + hh - 0.8);
  setPt(_S4B, 3, cx - hw * 0.94, cy + hh - 0.8);
  p.poly(_S4B, baseCol, alpha);

  // Golden relief rim & recessed crimson seal band
  p.line(cx - hw * 0.68, cy - hh, cx + hw * 0.68, cy - hh, WHITE, alpha * 0.9);
  p.line(cx - hw * 0.94, cy + hh * 0.22, cx + hw * 0.94, cy + hh * 0.22, C[6], alpha);
  p.line(cx - hw * 0.8, cy + hh * 0.56, cx + hw * 0.8, cy + hh * 0.56, hot > 0.3 ? WHITE : VERMILION, alpha);
  p.line(cx, cy - hh, cx, cy + hh * 0.22, sideCol, alpha * 0.7);
  // Coiled lion/dragon knob handle at top center
  p.circle(cx, cy - hh - 2.2, Math.max(2, w * 0.14), DEEP_INK, alpha);
  p.circle(cx, cy - hh - 2.2, Math.max(1.2, w * 0.09), C[5], alpha);
  p.px(cx - 1, cy - hh - 3, WHITE);
}

/** Draw a crimson-gold Daoist Immortal-Slaying Gourd (Hồ Lô Trảm Tiên, zero-GC). */
export function drawHuluGourd(p, cx, cy, sc, C, alpha = 1) {
  if (alpha <= 0.02) return;
  const rTop = 4.2 * sc;
  const rBot = 6.2 * sc;
  const yTop = cy - 5.2 * sc;
  const yBot = cy + 3.4 * sc;
  // Dark ink silhouette
  p.circle(cx, yBot, rBot + 1.1, DEEP_INK, alpha);
  p.circle(cx, yTop, rTop + 1.1, DEEP_INK, alpha);
  // Deep lacquered gourd body
  p.circle(cx, yBot, rBot, C[2], alpha);
  p.circle(cx, yTop, rTop, C[2], alpha);
  p.circle(cx - rBot * 0.22, yBot - rBot * 0.2, rBot * 0.56, C[4], alpha);
  p.circle(cx - rTop * 0.22, yTop - rTop * 0.2, rTop * 0.52, C[5], alpha);
  // Specular highlight & waist vermilion silk ribbon
  p.px(cx - rBot * 0.35, yBot - rBot * 0.35, WHITE);
  p.px(cx - rTop * 0.3, yTop - rTop * 0.3, WHITE);
  p.beam(cx - rTop * 0.9, cy - 1.2 * sc, cx + rTop * 0.9, cy - 1.2 * sc, 2.0 * sc, C[6], alpha);
  p.line(cx + rTop * 0.9, cy - 1.2 * sc, cx + rTop * 1.9, cy + 1.6 * sc, VERMILION_HI, alpha);
  // Gourd spout cork
  p.circle(cx, yTop - rTop - 0.8 * sc, 1.5 * sc, GOLD_PAPER, alpha);
}

/** Draw triple Eastern spirit-beast claw slash streaks aimed along `ang` (zero-GC). */
export function drawBeastClaw(p, cx, cy, ang, len, C, alpha = 1, width = 2.0) {
  if (alpha <= 0.02 || len < 3) return;
  const ca = Math.cos(ang), sa = Math.sin(ang);
  const nx = -sa, ny = ca;
  for (let k = -1; k <= 1; k++) {
    const off = k * (width * 2.15);
    const lScale = k === 0 ? 1.0 : 0.82;
    const hl = len * 0.5 * lScale;
    const x0 = cx - ca * hl + nx * off;
    const y0 = cy - sa * hl + ny * off;
    const x1 = cx + ca * hl + nx * off;
    const y1 = cy + sa * hl + ny * off;
    p.beam(x0, y0, x1, y1, width + 1.4, DEEP_INK, alpha * 0.92);
    p.beam(x0, y0, x1, y1, width * 0.85, k === 0 ? C[5] : C[4], alpha);
    p.line(x0, y0, x1, y1, WHITE, alpha * 0.85);
  }
}

/** Draw a ground-projected octagonal poison spider web (Ngũ Độc Môn Thiên Thù Võng, zero-GC). */
export function drawSpiderWeb(p, cx, cy, r, floorK, rot, C, far, alpha = 1) {
  if (alpha <= 0.02 || r < 4) return;
  const spokes = 8;
  const split = far === true || far === false;
  // Radial strands
  for (let k = 0; k < spokes; k++) {
    const a = rot + (k * TAU) / spokes;
    const sa = Math.sin(a);
    if (split && (sa < 0) !== far) continue;
    const ex = cx + Math.cos(a) * r;
    const ey = cy + sa * r * floorK;
    p.line(cx, cy, ex, ey, C[5], alpha * 0.72);
    p.dot(ex, ey, C[6], alpha * 0.85);
  }
  // 3 concentric web rings
  for (let ring = 1; ring <= 3; ring++) {
    const rr = r * (ring / 3);
    for (let k = 0; k < spokes; k++) {
      const a0 = rot + (k * TAU) / spokes;
      const a1 = rot + ((k + 1) * TAU) / spokes;
      const midSin = Math.sin((a0 + a1) * 0.5);
      if (split && (midSin < 0) !== far) continue;
      const x0 = cx + Math.cos(a0) * rr;
      const y0 = cy + Math.sin(a0) * rr * floorK;
      const x1 = cx + Math.cos(a1) * rr;
      const y1 = cy + Math.sin(a1) * rr * floorK;
      p.line(x0, y0, x1, y1, ring === 3 ? C[6] : C[4], alpha * (ring === 3 ? 0.85 : 0.65));
    }
  }
}

/** Draw a carved pale-bone wall spike/rib pillar (Quỷ Tông Cốt Lao, zero-GC). */
export function drawBonePillar(p, x, y, h, w, C, alpha = 1) {
  if (alpha <= 0.02 || h < 2) return;
  const hw = w * 0.5;
  // Dark outline
  setPt(_S4, 0, x - hw - 1, y + 1);
  setPt(_S4, 1, x - hw * 0.55 - 1, y - h - 1);
  setPt(_S4, 2, x + hw * 0.55 + 1, y - h - 1);
  setPt(_S4, 3, x + hw + 1, y + 1);
  p.poly(_S4, DEEP_INK, alpha);
  // Bone shaft (C[5] bone white, C[2] cool shadow)
  setPt(_S4, 0, x - hw, y);
  setPt(_S4, 1, x - hw * 0.45, y - h);
  setPt(_S4, 2, x + hw * 0.45, y - h);
  setPt(_S4, 3, x + hw, y);
  p.poly(_S4, C[5], alpha);
  p.line(x - hw * 0.5, y - 1, x - hw * 0.2, y - h + 1, WHITE, alpha * 0.9);
  p.line(x + hw * 0.6, y - 1, x + hw * 0.3, y - h + 2, C[2], alpha * 0.85);
  // Crown knuckle ridge
  p.dot(x, y - h - 1, WHITE, alpha);
  p.dot(x - 1, y - h * 0.5, C[4], alpha * 0.55);
}

/** Draw a flickering blue-green soul wisp flame (Quỷ Tông Quỷ Hỏa / Đốm Hồn, zero-GC). */
export function drawGhostWisp(p, x, y, r, phase, C, alpha = 1) {
  if (alpha <= 0.02 || r < 1) return;
  const sway = Math.sin(phase * 7) * r * 0.35;
  p.glow(x, y - r * 0.3, r * 2.4, C[4], 0.48 * alpha);
  // Outer flame teardrop
  setPt(_S4, 0, x - r, y);
  setPt(_S4, 1, x + sway, y - r * 2.1);
  setPt(_S4, 2, x + r, y);
  setPt(_S4, 3, x, y + r * 0.75);
  p.poly(_S4, DEEP_INK, alpha * 0.85);
  setPt(_S4, 0, x - r * 0.78, y);
  setPt(_S4, 1, x + sway * 0.85, y - r * 1.85);
  setPt(_S4, 2, x + r * 0.78, y);
  setPt(_S4, 3, x, y + r * 0.55);
  p.poly(_S4, C[3], alpha);
  p.circle(x, y - r * 0.15, r * 0.55, C[4], alpha);
  p.circle(x, y - r * 0.25, r * 0.28, WHITE, alpha);
}

/** Draw an undulating Eastern silk ribbon between (x0,y0) and (x1,y1) (Hợp Hoan Tông, zero-GC). */
export function drawSilkRibbon(p, x0, y0, x1, y1, perpX, perpY, amp, freq, phase, width, C, alpha = 1) {
  if (alpha <= 0.02) return;
  for (let i = 0; i < 10; i++) {
    const u = i / 9;
    const env = Math.sin(u * Math.PI);
    const wave = Math.sin(u * freq + phase) * amp * env;
    setPt(_S10, i, x0 + (x1 - x0) * u + perpX * wave, y0 + (y1 - y0) * u + perpY * wave);
  }
  p.polyline(_S10, C[2], alpha * 0.75);
  for (let i = 0; i < 9; i++) {
    const ax = _S10[i][0], ay = _S10[i][1];
    const bx = _S10[i + 1][0], by = _S10[i + 1][1];
    p.beam(ax, ay, bx, by, width + 1.0, C[3], alpha * 0.85);
    p.beam(ax, ay, bx, by, Math.max(1.0, width * 0.55), i > 4 ? C[5] : C[4], alpha);
    p.line(ax, ay - 0.5, bx, by - 0.5, WHITE, alpha * 0.75);
  }
}

/** Draw a modest, flowing-robe illusion phantom silhouette (Hợp Hoan Tông, zero-GC). */
export function drawPhantomSilhouette(p, cx, cy, sc, C, alpha = 1, sway = 0) {
  if (alpha <= 0.02) return;
  const h = 24 * sc;
  const w = 7.5 * sc;
  p.glow(cx, cy - h * 0.45, 16 * sc, C[4], 0.36 * alpha);
  // Long modest wide-sleeved Xianxia robe silhouette (A-line flared skirt + high collar)
  setPt(_S6, 0, cx - w * 0.45, cy - h * 0.72);
  setPt(_S6, 1, cx + w * 0.45, cy - h * 0.72);
  setPt(_S6, 2, cx + w * 1.15 + sway, cy - h * 0.28);
  setPt(_S6, 3, cx + w * 0.95 + sway * 0.5, cy);
  setPt(_S6, 4, cx - w * 0.95 + sway * 0.5, cy);
  setPt(_S6, 5, cx - w * 1.15 + sway, cy - h * 0.28);
  p.poly(_S6, C[2], alpha * 0.72);
  setPt(_S4, 0, cx - w * 0.32, cy - h * 0.7);
  setPt(_S4, 1, cx + w * 0.32, cy - h * 0.7);
  setPt(_S4, 2, cx + w * 0.65 + sway * 0.4, cy - 1);
  setPt(_S4, 3, cx - w * 0.65 + sway * 0.4, cy - 1);
  p.poly(_S4, C[4], alpha * 0.68);
  // Head & classic cloud hair bun
  p.circle(cx, cy - h * 0.86, 3.3 * sc, C[5], alpha * 0.85);
  p.circle(cx, cy - h * 1.02, 2.0 * sc, C[3], alpha * 0.85);
  p.line(cx - w * 0.45, cy - h * 0.46, cx + w * 0.45, cy - h * 0.46, WHITE, alpha * 0.75); // waist sash
  p.line(cx - w * 1.1 + sway, cy - h * 0.28, cx - w * 1.6 + sway * 1.4, cy - h * 0.08, C[5], alpha * 0.7);
  p.line(cx + w * 1.1 + sway, cy - h * 0.28, cx + w * 1.6 + sway * 1.4, cy - h * 0.08, C[5], alpha * 0.7);
}

/** Simple integer-clamped scratch setter for 10-point ribbon curves. */
export function getScratch10() {
  return _S10;
}
export function getScratch6() {
  return _S6B;
}
export function getScratch4() {
  return _S4;
}
export function getScratch8() {
  return _S8;
}
