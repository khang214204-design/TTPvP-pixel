// Shared Eastern Xianxia pixel-art primitives for bespoke Tru Tiên / Tu Tiên effects.
// Crisp 1px ink contours, dark-to-bright palette ramps, additive light, and 3D floor perspective splits.

import { clamp, TAU, WHITE, INK, hex, mix, scale, sparkle } from "../../../pixelfx/src/core/index.js";

export const DEEP_INK = hex("#09060f");
export const GOLD_PAPER = hex("#f4d078");
export const GOLD_PAPER_D = hex("#c9963c");
export const VERMILION = hex("#e62e2d");
export const VERMILION_HI = hex("#ff7a59");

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
 * Draw a crisp pixel-art Eastern Jian (Phi Kiếm / Tru Tiên Kiếm) centered along its axis.
 * Tip points toward `angle` (radians, 0 = right, PI/2 = down).
 */
export function drawFlyingSword(p, cx, cy, angle, len, C, { alpha = 1, glowK = 0.55, big = false, ink = DEEP_INK } = {}) {
  if (alpha <= 0.02) return;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const nx = -sa;
  const ny = ca;
  const pt = (along, perp) => [cx + ca * along + nx * perp, cy + sa * along + ny * perp];

  const tipL = len * 0.68;
  const guardL = -len * 0.16;
  const pommelL = -len * 0.34;
  const halfW = big ? Math.max(3.6, len * 0.088) : Math.max(1.4, len * 0.078);
  const guardW = big ? halfW * 2.75 : halfW * 2.25;

  const [tipX, tipY] = pt(tipL, 0);
  const [shLX, shLY] = pt(tipL * 0.72, -halfW * 0.82);
  const [shRX, shRY] = pt(tipL * 0.72, halfW * 0.82);
  const [baseLX, baseLY] = pt(guardL, -halfW);
  const [baseRX, baseRY] = pt(guardL, halfW);
  const [gLX, gLY] = pt(guardL - (big ? 1.5 : 0.6), -guardW);
  const [gRX, gRY] = pt(guardL - (big ? 1.5 : 0.6), guardW);
  const [gMidX, gMidY] = pt(guardL + (big ? 2.2 : 1.0), 0);
  const [pomX, pomY] = pt(pommelL, 0);

  // Additive blade aura behind/along blade
  if (glowK > 0.05) {
    p.glowLine(baseLX, baseLY, tipX, tipY, big ? 13 : 6, C[4], glowK * alpha * 0.55);
    p.glow(tipX, tipY, big ? 14 : 6, C[5], glowK * alpha * 0.65);
  }

  // Ink outer silhouette of blade
  if (big) {
    const [oTipX, oTipY] = pt(tipL + 1.5, 0);
    const [oShLX, oShLY] = pt(tipL * 0.72, -(halfW * 0.82 + 1.2));
    const [oShRX, oShRY] = pt(tipL * 0.72, halfW * 0.82 + 1.2);
    const [oBLX, oBLY] = pt(guardL - 1, -(halfW + 1.2));
    const [oBRX, oBRY] = pt(guardL - 1, halfW + 1.2);
    p.poly([[oTipX, oTipY], [oShLX, oShLY], [oBLX, oBLY], [oBRX, oBRY], [oShRX, oShRY]], ink, alpha);
  }

  // Main blade body (lit left/top face brighter, right/bottom face deeper)
  p.poly([[tipX, tipY], [shLX, shLY], [baseLX, baseLY], [gMidX, gMidY]], C[5], alpha);
  p.poly([[tipX, tipY], [gMidX, gMidY], [baseRX, baseRY], [shRX, shRY]], C[3], alpha);

  // Dark ink edge outline on blade flanks
  p.line(baseLX, baseLY, shLX, shLY, C[1], alpha);
  p.line(shLX, shLY, tipX, tipY, C[6], alpha);
  p.line(baseRX, baseRY, shRX, shRY, ink, alpha);
  p.line(shRX, shRY, tipX, tipY, C[2], alpha);

  // White-hot central spine ridge
  p.line(gMidX, gMidY, tipX, tipY, WHITE, alpha);

  // Ornate wing crossguard & hilt + glowing pommel
  if (big) {
    // Swept cloud-wing crossguard
    const [gwLX, gwLY] = pt(guardL + 2.4, -guardW * 0.65);
    const [gwRX, gwRY] = pt(guardL + 2.4, guardW * 0.65);
    p.poly([[gLX, gLY], [gwLX, gwLY], [gMidX, gMidY], [gwRX, gwRY], [gRX, gRY], [pt(guardL - 2.6, 0)[0], pt(guardL - 2.6, 0)[1]]], C[2], alpha);
    p.line(gLX, gLY, gMidX, gMidY, C[6], alpha);
    p.line(gRX, gRY, gMidX, gMidY, C[5], alpha);
    // Etched glowing Daoist runes down the greatsword spine
    for (let k = 0.14; k <= 0.56; k += 0.14) {
      const [rx, ry] = pt(len * k - len * 0.08, 0);
      p.px(rx, ry, WHITE);
      p.glow(rx, ry, 5, C[5], 0.45 * alpha);
    }
    p.beam(pt(guardL - 2, 0)[0], pt(guardL - 2, 0)[1], pomX, pomY, 3.2, C[1], alpha);
    p.circle(pomX, pomY, 2.3, C[5], alpha);
    p.px(pomX, pomY, WHITE);
  } else {
    p.line(gLX, gLY, gRX, gRY, C[6], alpha);
    p.line(pt(guardL - 0.8, -guardW * 0.8)[0], pt(guardL - 0.8, -guardW * 0.8)[1], pt(guardL - 0.8, guardW * 0.8)[0], pt(guardL - 0.8, guardW * 0.8)[1], ink, alpha);
    p.line(gMidX, gMidY, pomX, pomY, C[2], alpha);
    p.dot(pomX, pomY, C[6], alpha);
  }

  // Razor tip glint
  if (alpha > 0.45) {
    sparkle(p, tipX, tipY, big ? 6 : 2.5, WHITE, C[5], (big ? 0.85 : 0.4) * alpha);
  }
}

/**
 * Draw a 3D perspective Daoist Taiji Yin-Yang + 8 Bagua Trigrams formation on the floor.
 * Splits cleanly across drawBack (far=true, sin(g)<0) and draw (far=false, sin(g)>=0).
 */
export function drawTaijiBagua(p, cx, cy, r, sy, rot, C, far, alpha = 1) {
  if (alpha <= 0.02 || r < 4) return;
  const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
  const at = (g, rad) => [cx + Math.cos(g) * rad, cy + Math.sin(g) * rad * sy];

  // Outer double ritual ring
  const steps = Math.max(36, Math.round(r * 2.2));
  for (let i = 0; i < steps; i++) {
    const g = (i * TAU) / steps;
    if (!keep(g)) continue;
    const [x1, y1] = at(g, r);
    const [x2, y2] = at(g, r * 0.72);
    const [x3, y3] = at(g, r * 0.46);
    const hi = !far;
    p.dot(x1, y1, hi ? C[6] : C[4], alpha);
    p.dot(x1, y1 + 1, hi ? C[4] : C[2], alpha * 0.75);
    p.dot(x2, y2, hi ? C[5] : C[3], alpha * 0.85);
    p.dot(x3, y3, hi ? C[5] : C[3], alpha * 0.9);
  }

  // 8 Bagua Trigrams between inner & outer ring
  for (let k = 0; k < 8; k++) {
    const g = rot + (k * TAU) / 8;
    if (!keep(g)) continue;
    const trig = BAGUA[k];
    const tx = -Math.sin(g);
    const ty = Math.cos(g) * sy;
    const halfSpan = r * 0.14;
    for (let row = 0; row < 3; row++) {
      const rr = r * (0.78 + row * 0.075);
      const [bx, by] = at(g, rr);
      const col = !far ? (row === 2 ? WHITE : C[5]) : C[4];
      if (trig[row] === 1) {
        // Solid Yang bar
        p.line(bx - tx * halfSpan, by - ty * halfSpan, bx + tx * halfSpan, by + ty * halfSpan, col, alpha);
      } else {
        // Broken Yin bar (two halves with clean gap)
        p.line(bx - tx * halfSpan, by - ty * halfSpan, bx - tx * halfSpan * 0.24, by - ty * halfSpan * 0.24, col, alpha);
        p.line(bx + tx * halfSpan * 0.24, by + ty * halfSpan * 0.24, bx + tx * halfSpan, by + ty * halfSpan, col, alpha);
      }
    }
    const [gx, gy] = at(g, r * 0.86);
    p.glow(gx, gy, 7, C[4], (far ? 0.16 : 0.28) * alpha);
  }

  // Inner spinning Taiji S-curve + Yin/Yang fish eyes
  const rInner = r * 0.44;
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const a = rot + u * Math.PI;
    const subA = u * Math.PI;
    const sx = (Math.cos(rot) * (0.5 - u) * 2 + -Math.sin(rot) * Math.sin(subA) * 0.5) * rInner * 0.95;
    const syOff = (Math.sin(rot) * (0.5 - u) * 2 + Math.cos(rot) * Math.sin(subA) * 0.5) * rInner * 0.95;
    if ((syOff < 0) !== far) continue;
    p.dot(cx + sx, cy + syOff * sy, far ? C[5] : WHITE, alpha);
  }
  for (const [sign, col] of [[1, WHITE], [-1, C[2]]]) {
    const g = rot + (sign > 0 ? 0 : Math.PI);
    if (!keep(g)) continue;
    const [ex, ey] = at(g, rInner * 0.48);
    p.dot(ex, ey, col, alpha);
    p.dot(ex + 1, ey, col, alpha * 0.8);
    if (sign > 0) p.glow(ex, ey, 6, C[5], 0.35 * alpha);
  }

  if (far) {
    p.glow(cx, cy, r * 1.15, C[3], 0.25 * alpha);
  }
}

/**
 * Draw a crisp pixel-art Eastern Spirit/Blood Lotus in 3D perspective (drawBack / draw split).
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
      const isFar = Math.sin(g) < 0;
      if (isFar !== far) continue;
      const cg = Math.cos(g);
      const sg = Math.sin(g);
      const tx = -sg;
      const ty = cg * sy;
      const bx = cx + cg * rad * 0.22;
      const by = cy + sg * rad * 0.22 * sy;
      const tipX = cx + cg * rad;
      const tipY = cy + sg * rad * sy - lift * (0.65 + 0.35 * Math.abs(cg));
      const midX = (bx + tipX) * 0.52;
      const midY = (by + tipY) * 0.52 - lift * 0.14;
      const w = rad * (layer === 0 ? 0.28 : 0.24);
      const pts = [
        [bx, by],
        [midX - tx * w, midY - ty * w],
        [tipX, tipY],
        [midX + tx * w, midY + ty * w],
      ];
      const fillCol = darkInk
        ? layer === 0 ? (isFar ? DEEP_INK : C[1]) : C[3]
        : layer === 0 ? (isFar ? C[2] : C[3]) : (isFar ? C[4] : C[5]);
      const rimCol = darkInk
        ? layer === 0 ? C[4] : C[5]
        : layer === 0 ? C[5] : WHITE;
      p.poly(pts, fillCol, alpha * (isFar ? 0.85 : 0.95));
      p.line(pts[1][0], pts[1][1], tipX, tipY, rimCol, alpha);
      p.line(pts[3][0], pts[3][1], tipX, tipY, darkInk ? DEEP_INK : C[2], alpha * 0.9);
      p.dot(tipX, tipY, WHITE, alpha * 0.9);
      if (!isFar && layer === 1) {
        p.glow(tipX, tipY, 7, C[5], 0.3 * alpha);
      }
    }
  }
  if (!far && open > 0.25) {
    p.ellipse(cx, cy - 1, r * 0.18 * open, r * 0.09 * open, C[6], alpha);
    p.glow(cx, cy - 2, r * 0.55 * open, C[5], 0.45 * alpha);
  }
}

/**
 * Draw a crisp pixel-art Daoist Paper Talisman (Đạo Phù): golden parchment + vermilion rune stroke.
 */
export function drawTalisman(p, cx, cy, angle, sc, C, alpha = 1, hot = 0) {
  if (alpha <= 0.02) return;
  const hw = 3.2 * sc;
  const hh = 6.2 * sc;
  const ca = Math.cos(angle);
  const sa = Math.sin(angle);
  const pt = (lx, ly) => [cx + lx * ca - ly * sa, cy + lx * sa + ly * ca];

  // Outer dark ink frame
  const outer = [pt(-hw - 0.8, -hh - 0.8), pt(hw + 0.8, -hh - 0.8), pt(hw + 0.8, hh + 0.8), pt(-hw - 0.8, hh + 0.8)];
  p.poly(outer, DEEP_INK, alpha);

  // Parchment body (flares toward white-gold when hot!)
  const bodyCol = hot > 0.65 ? WHITE : hot > 0.25 ? C[6] : GOLD_PAPER;
  const inner = [pt(-hw, -hh), pt(hw, -hh), pt(hw, hh), pt(-hw, hh)];
  p.poly(inner, bodyCol, alpha);
  // Bottom-right subtle parchment shade
  p.line(inner[1][0], inner[1][1], inner[2][0], inner[2][1], GOLD_PAPER_D, alpha);
  p.line(inner[2][0], inner[2][1], inner[3][0], inner[3][1], GOLD_PAPER_D, alpha);

  // Vermilion Daoist calligraphic rune inside talisman
  const runeCol = hot > 0.7 ? C[5] : VERMILION;
  const rPts = [
    pt(-hw * 0.5, -hh * 0.65),
    pt(hw * 0.5, -hh * 0.58),
    pt(-hw * 0.35, -hh * 0.22),
    pt(hw * 0.45, hh * 0.05),
    pt(-hw * 0.3, hh * 0.38),
    pt(0, hh * 0.68),
  ];
  p.polyline(rPts, runeCol, alpha);
  p.glow(cx, cy, 8 * sc + hot * 8, hot > 0.3 ? C[5] : VERMILION_HI, (0.28 + hot * 0.65) * alpha);
}

/**
 * Fast Eastern Ink-Wash Calligraphic Slash:
 * Thick pitch-black ink outer contour + vibrant palette inner body + white-hot leading razor tip.
 */
export function drawInkSlash(p, cx, cy, rx, ry, rot, a0, a1, maxW, age, C, { inkCol = DEEP_INK, alpha = 1, glowK = 0.6 } = {}) {
  const span = a1 - a0;
  if (Math.abs(span) < 0.04 || maxW < 0.5 || alpha <= 0.02) return;
  const dir = Math.sign(span);
  const absSpan = Math.abs(span);
  const cRot = Math.cos(rot);
  const sRot = Math.sin(rot);
  const B = Math.max(rx, ry) + maxW + 3;
  const sy = ry / Math.max(1, rx);

  p.shade(cx - B, cy - B, cx + B, cy + B, (x, y, out) => {
    const dx = x - cx;
    const dy = y - cy;
    const lx = dx * cRot + dy * sRot;
    const ly = (-dx * sRot + dy * cRot) / sy;
    const r = Math.hypot(lx, ly);
    if (r > rx + 1.5 || r < rx - maxW - 2.2) return;
    let u = (dir * (Math.atan2(ly, lx) - a0)) % TAU;
    if (u < 0) u += TAU;
    if (u > absSpan) return;
    const v = u / absSpan; // 0 = tail, 1 = leading razor tip
    // Calligraphic brush width profile: tapers sharply at tip & broken dry-brush tail
    const w = maxW * Math.pow(Math.sin(Math.PI * Math.pow(v, 1.55)), 0.55);
    if (w < 0.45) return;
    const q = (rx - r) / w; // 0 = outer edge, 1 = inner edge
    if (q < -0.15 || q > 1.2) return;

    // Outer razor rim = blinding white -> bright palette -> bold black ink calligraphy body!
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
      // Bold Eastern ink-wash spine & outer dry-brush wake!
      out.c = inkCol;
    }
    // Dry-brush dither fade at the tail
    const dryTail = v < 0.3 ? v / 0.3 : 1;
    out.a = clamp(dryTail * (1 - age * 0.85) * alpha, 0, 1);
  });

  // Glow along leading half of the arc
  if (glowK > 0.05) {
    for (let u = absSpan * 0.4; u <= absSpan; u += 0.32) {
      const ang = a0 + dir * u;
      const lx = Math.cos(ang) * (rx - maxW * 0.25);
      const ly = Math.sin(ang) * (rx - maxW * 0.25) * sy;
      const gx = cx + lx * cRot - ly * sRot;
      const gy = cy + lx * sRot + ly * cRot;
      p.glow(gx, gy, 7 + maxW * 0.5, C[4], glowK * (1 - age) * (u / absSpan) * alpha);
    }
  }
}
