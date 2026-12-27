#!/usr/bin/env node
// Procedural 48x48 transparent pixel-art icon generator for ALL skills in data/skills.json -> icons/<id>.png
// Also outputs previews/icons-sheet-dot1.png (2x zoomed sample sheet for visual QA).
// Original procedural Eastern Xianxia art — zero external assets, commercial-safe.

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { encodePNG } from "../../pixelfx/tools/lib/png.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DATA_DIR = path.join(ROOT, "data");
const OUT_DIR = path.join(ROOT, "icons");
const PREVIEW_DIR = path.join(ROOT, "previews");

const W = 48;
const H = 48;
const OUT_COL = [9, 6, 15, 255]; // #09060f crisp dark outline

const TIER_RIM = {
  hoang: "#b8844c",
  huyen: "#62b8c8",
  dia: "#a066e6",
  thien: "#f0b438",
  tien: "#78ffe0",
  than: "#ff8866",
};

function parseHex(h, a = 255) {
  const s = h.replace("#", "");
  return [
    parseInt(s.slice(0, 2), 16),
    parseInt(s.slice(2, 4), 16),
    parseInt(s.slice(4, 6), 16),
    a,
  ];
}

function makeBuf(w = W, h = H) {
  return new Uint8ClampedArray(w * h * 4);
}

function pset(buf, x, y, col, w = W, h = H) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 0 || ix >= w || iy < 0 || iy >= h) return;
  const i = (iy * w + ix) * 4;
  if (col[3] === 255 || buf[i + 3] === 0) {
    buf[i] = col[0]; buf[i + 1] = col[1]; buf[i + 2] = col[2]; buf[i + 3] = col[3];
  } else {
    const a = col[3] / 255;
    buf[i] = Math.round(buf[i] * (1 - a) + col[0] * a);
    buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + col[1] * a);
    buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + col[2] * a);
    buf[i + 3] = Math.min(255, Math.round(buf[i + 3] + col[3] * (1 - buf[i + 3] / 255)));
  }
}

function fillRect(buf, x0, y0, rw, rh, col) {
  for (let y = Math.floor(y0); y < Math.ceil(y0 + rh); y++) {
    for (let x = Math.floor(x0); x < Math.ceil(x0 + rw); x++) {
      pset(buf, x, y, col);
    }
  }
}

function ellipse(buf, cx, cy, rx, ry, col, hollow = false, thick = 1.5) {
  const x0 = Math.floor(cx - rx - thick - 1);
  const x1 = Math.ceil(cx + rx + thick + 1);
  const y0 = Math.floor(cy - ry - thick - 1);
  const y1 = Math.ceil(cy + ry + thick + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) / Math.max(0.5, rx);
      const ny = (y - cy) / Math.max(0.5, ry);
      const d = nx * nx + ny * ny;
      if (hollow) {
        const inner = Math.pow(Math.max(0, 1 - thick / Math.max(rx, ry)), 2);
        if (d <= 1.0 && d >= inner) pset(buf, x, y, col);
      } else if (d <= 1.0) {
        pset(buf, x, y, col);
      }
    }
  }
}

function line(buf, x0, y0, x1, y1, col, thick = 1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 1.8));
  const r = thick <= 1 ? 0 : (thick - 1) * 0.5;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = x0 + dx * t;
    const py = y0 + dy * t;
    if (r <= 0.1) pset(buf, px, py, col);
    else ellipse(buf, px, py, r, r, col);
  }
}

function tri(buf, ax, ay, bx, by, cx, cy, col) {
  const minX = Math.floor(Math.min(ax, bx, cx));
  const maxX = Math.ceil(Math.max(ax, bx, cx));
  const minY = Math.floor(Math.min(ay, by, cy));
  const maxY = Math.ceil(Math.max(ay, by, cy));
  const area = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
  if (Math.abs(area) < 0.01) return;
  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const w1 = ((bx - x) * (cy - y) - (by - y) * (cx - x)) / area;
      const w2 = ((cx - x) * (ay - y) - (cy - y) * (ax - x)) / area;
      const w3 = 1 - w1 - w2;
      if (w1 >= -0.02 && w2 >= -0.02 && w3 >= -0.02) pset(buf, x, y, col);
    }
  }
}

function applyOutline(buf, alphaMin = 200) {
  const solid = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) solid[i] = buf[i * 4 + 3] >= alphaMin ? 1 : 0;
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const idx = y * W + x;
      if (solid[idx]) continue;
      if (solid[idx - 1] || solid[idx + 1] || solid[idx - W] || solid[idx + W]) {
        const bi = idx * 4;
        buf[bi] = OUT_COL[0]; buf[bi + 1] = OUT_COL[1]; buf[bi + 2] = OUT_COL[2]; buf[bi + 3] = 255;
      }
    }
  }
}

function drawFrameBadge(buf, C, tierHex, isUniversal) {
  // Rounded beveled Xianxia amulet tile (44x44 centered inside 48x48, leaving 2px transparent corners!)
  const rim = parseHex(tierHex);
  const rimDark = [Math.round(rim[0] * 0.45), Math.round(rim[1] * 0.45), Math.round(rim[2] * 0.45), 255];
  const bg0 = C[0];
  const bg1 = C[1];
  const bgGlow = [C[2][0], C[2][1], C[2][2], 140];

  for (let y = 2; y < 46; y++) {
    for (let x = 2; x < 46; x++) {
      // Octagonal/chamfered rounded corners for classic RPG pixel skill icon silhouette
      const dx = Math.max(0, 7 - x, x - 40);
      const dy = Math.max(0, 7 - y, y - 40);
      if (dx + dy > 5) continue;
      const distEdge = Math.min(x - 2, 45 - x, y - 2, 45 - y);
      const diagCorner = dx + dy;
      if (distEdge <= 1 || diagCorner >= 4) {
        pset(buf, x, y, distEdge === 0 || diagCorner === 5 ? rimDark : rim);
      } else {
        // Subtle vertical gradient inside tile
        const gy = (y - 4) / 40;
        const c = gy < 0.35 ? bg1 : bg0;
        pset(buf, x, y, c);
      }
    }
  }
  // Soft inner radial aura behind motif
  ellipse(buf, 24, 24, 15, 14, bgGlow);
  ellipse(buf, 24, 22, 9, 8, [C[3][0], C[3][1], C[3][2], 70]);

  // Crisp top-left bevel highlight + corner studs for high tiers
  line(buf, 8, 3, 39, 3, [255, 255, 255, 110], 1);
  if (isUniversal) {
    // Small jade diamond mark in top-right rim
    pset(buf, 39, 6, [255, 255, 255, 255]);
    pset(buf, 39, 7, rim);
  }
  // Corner studs
  const stud = [255, 248, 220, 230];
  pset(buf, 5, 5, stud); pset(buf, 42, 5, stud);
  pset(buf, 5, 42, stud); pset(buf, 42, 42, stud);
  applyOutline(buf, 220);
}

// Draw crisp pixel strokes of Chinese glyphs (centered at 24,24)
function drawGlyph(buf, kind, C) {
  const dark = OUT_COL;
  const col = kind === "lenh" ? C[5] : C[4];
  const hi = [255, 255, 255, 255];

  const stroke = (x0, y0, x1, y1, th = 3.2) => line(buf, x0, y0, x1, y1, dark, th + 2);
  const fill = (x0, y0, x1, y1, th = 2.6, c = col) => line(buf, x0, y0, x1, y1, c, th);

  if (kind === "tram") {
    // 斬 (slash character)
    stroke(12, 16, 23, 16); stroke(17.5, 12, 17.5, 34); stroke(12.5, 21, 22.5, 21); stroke(12.5, 26, 22.5, 26); stroke(12, 30, 23.5, 30);
    stroke(27, 14, 36, 13); stroke(27, 14, 26.5, 33); stroke(27, 22, 36.5, 22); stroke(32.5, 22, 32.5, 34);
    fill(12, 16, 23, 16); fill(17.5, 12, 17.5, 34); fill(12.5, 21, 22.5, 21); fill(12.5, 26, 22.5, 26); fill(12, 30, 23.5, 30);
    fill(27, 14, 36, 13, 2.4, hi); fill(27, 14, 26.5, 33); fill(27, 22, 36.5, 22, 2.4, hi); fill(32.5, 22, 32.5, 34);
    // Diagonal slash flare
    line(buf, 9, 36, 39, 10, C[5], 1.4);
    line(buf, 11, 35, 37, 11, hi, 1.0);
  } else if (kind === "cam") {
    // 禁 (forbid seal) inside jade octagon ring — thin outer dark stroke so glyph stays crisp & bright at 44px
    ellipse(buf, 24, 24, 15.5, 15.5, dark, true, 2.2);
    ellipse(buf, 24, 24, 14.5, 14.5, C[4], true, 1.8);
    line(buf, 13, 16, 22, 16, dark, 3.0); line(buf, 17.5, 12.5, 17.5, 22, dark, 3.0);
    line(buf, 26, 16, 35, 16, dark, 3.0); line(buf, 30.5, 12.5, 30.5, 22, dark, 3.0);
    line(buf, 16, 25.5, 32, 25.5, dark, 3.0); line(buf, 14, 29.5, 34, 29.5, dark, 3.0); line(buf, 24, 29.5, 24, 35.5, dark, 3.0);
    fill(13, 16, 22, 16, 2.1, C[5]); fill(17.5, 12.5, 17.5, 22, 2.1, hi);
    fill(26, 16, 35, 16, 2.1, C[5]); fill(30.5, 12.5, 30.5, 22, 2.1, hi);
    fill(16, 25.5, 32, 25.5, 2.2, hi); fill(14, 29.5, 34, 29.5, 2.1, C[5]); fill(24, 29.5, 24, 35.5, 2.2, hi);
  } else {
    // 令 (imperial command)
    ellipse(buf, 24, 24, 15.5, 15.5, C[4], true, 2.0);
    stroke(24, 11.5, 13, 21, 2.8); stroke(24, 11.5, 35, 21, 2.8);
    stroke(20, 20, 28, 20, 2.6); stroke(16, 25, 32, 25, 2.6); stroke(32, 25, 26, 31.5, 2.6); stroke(24, 25, 24, 36, 2.6);
    fill(24, 11.5, 13, 21, 2.2, hi); fill(24, 11.5, 35, 21, 2.2, C[5]);
    fill(20, 20, 28, 20, 2.0, hi); fill(16, 25, 32, 25, 2.0, C[5]); fill(32, 25, 26, 31.5, 2.0, C[4]); fill(24, 25, 24, 36, 2.0, hi);
  }
}

function drawMotif(m, motif, C) {
  const HI = [255, 255, 255, 255];
  const DARK = C[0];
  const C2 = C[2], C3 = C[3], C4 = C[4], C5 = C[5];

  switch (motif) {
    case "brush": {
      // Bamboo calligraphy brush angled diagonally + sweeping jade ink ribbon
      line(m, 11, 35, 32, 14, C3, 4.0);
      line(m, 12, 34, 31, 15, C4, 2.0);
      // Bristle ferrule + ink-dipped tip
      ellipse(m, 33, 13, 3.0, 3.0, C5);
      tri(m, 32, 10, 37, 15, 40, 8, DARK);
      tri(m, 33, 11, 36, 14, 39, 9, C4);
      pset(m, 39, 9, HI);
      // Ink wave slash beneath
      line(m, 12, 22, 24, 35, C2, 4.2);
      line(m, 14, 24, 27, 36, C4, 2.0);
      pset(m, 29, 36, HI);
      break;
    }
    case "glyph_tram": drawGlyph(m, "tram", C); break;
    case "glyph_cam": drawGlyph(m, "cam", C); break;
    case "glyph_lenh": drawGlyph(m, "lenh", C); break;
    case "ink_step": {
      // Swooping ink puddle + agile footstep wave
      ellipse(m, 24, 33, 14, 5.5, DARK);
      ellipse(m, 24, 33, 12, 4.2, C2);
      line(m, 10, 29, 25, 19, C4, 3.5);
      line(m, 25, 19, 37, 14, C5, 2.8);
      line(m, 14, 29, 36, 14, HI, 1.2);
      // Floating ink droplets
      ellipse(m, 15, 17, 2.0, 2.2, C3);
      ellipse(m, 34, 25, 2.2, 2.2, C4);
      break;
    }
    case "fan": {
      // Folding jade scholar fan emitting gale arcs
      tri(m, 24, 36, 8, 18, 20, 11, C2);
      tri(m, 24, 36, 20, 11, 28, 11, C4);
      tri(m, 24, 36, 28, 11, 40, 18, C3);
      for (let a = -0.8; a <= 0.85; a += 0.4) {
        line(m, 24, 36, 24 + Math.sin(a) * 19, 36 - Math.cos(a) * 23, C5, 1.4);
      }
      // Curved wind gusts
      line(m, 10, 12, 24, 8, HI, 1.5);
      line(m, 24, 8, 38, 12, C4, 1.5);
      ellipse(m, 24, 36, 2.2, 2.2, C5);
      break;
    }
    case "whip": {
      // Curving beast-tamer spirit whip + golden fang tip
      line(m, 11, 36, 18, 29, C3, 4.2);
      line(m, 18, 29, 28, 24, C4, 2.8);
      line(m, 28, 24, 35, 13, C5, 2.2);
      line(m, 35, 13, 21, 12, C4, 2.0);
      line(m, 21, 12, 13, 18, C5, 1.6);
      tri(m, 13, 18, 16, 21, 9, 22, HI);
      pset(m, 36, 13, HI);
      break;
    }
    case "claw": {
      // Triple fierce beast claw slash marks
      line(m, 10, 33, 30, 9, C3, 5.0); line(m, 11, 32, 30, 10, C5, 2.2); line(m, 13, 30, 29, 11, HI, 1.0);
      line(m, 15, 37, 36, 13, C3, 5.2); line(m, 16, 36, 35, 14, C4, 2.4); line(m, 18, 34, 34, 15, HI, 1.0);
      line(m, 22, 38, 39, 20, C3, 4.5); line(m, 23, 37, 38, 21, C5, 2.0);
      break;
    }
    case "mount_paw": {
      // Bold spirit-leopard paw print + speed wind ribbons
      ellipse(m, 24, 29, 8.2, 6.2, C3);
      ellipse(m, 24, 28, 6.4, 4.6, C4);
      ellipse(m, 14, 18, 3.6, 4.2, C4); pset(m, 14, 17, HI);
      ellipse(m, 21, 13, 3.6, 4.4, C5); pset(m, 21, 12, HI);
      ellipse(m, 29, 13, 3.6, 4.4, C5); pset(m, 29, 12, HI);
      ellipse(m, 35, 19, 3.4, 4.0, C4);
      line(m, 9, 37, 39, 37, C5, 1.8);
      break;
    }
    case "suppress_ring": {
      // Crushing guard-break circle + downward heavy impact arrows/spikes
      ellipse(m, 24, 31, 14, 7, C4, true, 3.0);
      ellipse(m, 24, 31, 11, 5.5, HI, true, 1.2);
      line(m, 24, 9, 24, 29, C3, 5.6);
      tri(m, 15, 22, 33, 22, 24, 33, C5);
      tri(m, 18, 22, 30, 22, 24, 30, HI);
      break;
    }
    case "beast_shield": {
      // Jade spirit guardian shield + beast diamond crest
      tri(m, 12, 13, 36, 13, 24, 39, C2);
      tri(m, 14, 15, 34, 15, 24, 36, C3);
      fillRect(m, 12, 12, 24, 5, C4);
      ellipse(m, 24, 23, 5.2, 5.2, C5);
      pset(m, 21.5, 22, DARK); pset(m, 26.5, 22, DARK);
      tri(m, 20, 18, 19, 13, 23, 17, C5);
      tri(m, 28, 18, 29, 13, 25, 17, C5);
      line(m, 24, 15, 24, 35, HI, 1.0);
      break;
    }
    case "beast_mask": {
      // Spirit-beast transformation crown mask + radiant twin aura horns
      ellipse(m, 24, 25, 12.5, 11.5, C2);
      tri(m, 13, 20, 10, 8, 20, 15, C4);
      tri(m, 35, 20, 38, 8, 28, 15, C4);
      ellipse(m, 24, 26, 9.5, 8.0, C3);
      ellipse(m, 24, 28, 5.2, 4.2, C4);
      line(m, 16, 22, 21, 24, HI, 2.2);
      line(m, 32, 22, 27, 24, HI, 2.2);
      tri(m, 20, 30, 24, 37, 28, 30, C5);
      pset(m, 24, 18, HI);
      break;
    }
    case "small_ring": {
      // Spinning bronze flying ring with vermilion tassel
      ellipse(m, 24, 23, 11.5, 11.5, C3, true, 4.6);
      ellipse(m, 24, 23, 10.5, 10.5, C4, true, 2.4);
      ellipse(m, 24, 23, 9.8, 9.8, HI, true, 1.0);
      line(m, 32, 31, 38, 38, C5, 3.0);
      pset(m, 15, 15, HI);
      break;
    }
    case "dual_ring": {
      // Interlocking twin golden return hoops (Phi Hoàn)
      ellipse(m, 19, 22, 9.5, 9.5, C3, true, 4.0);
      ellipse(m, 19, 22, 8.8, 8.8, C4, true, 2.0);
      ellipse(m, 29, 26, 9.5, 9.5, C4, true, 4.0);
      ellipse(m, 29, 26, 8.8, 8.8, C5, true, 2.0);
      line(m, 10, 12, 37, 12, HI, 1.4);
      tri(m, 34, 9, 40, 12, 34, 15, HI);
      line(m, 11, 36, 38, 36, C5, 1.4);
      tri(m, 14, 33, 8, 36, 14, 39, C5);
      break;
    }
    case "glide_ring": {
      // Surfing glowing ring disc + horizontal comet trail
      line(m, 8, 28, 28, 28, C5, 4.0);
      line(m, 10, 22, 24, 22, C4, 2.4);
      ellipse(m, 30, 26, 10, 5.2, C3);
      ellipse(m, 30, 26, 8.5, 3.8, C4);
      ellipse(m, 30, 26, 5.5, 2.2, HI);
      line(m, 24, 12, 34, 22, C5, 2.5);
      break;
    }
    case "rope": {
      // Coiled golden Immortal-Binding Rope (Khổn Tiên Thằng)
      ellipse(m, 24, 24, 12, 6, C3, true, 4.2);
      ellipse(m, 24, 18, 10, 5, C4, true, 3.4);
      ellipse(m, 24, 30, 10, 5, C4, true, 3.4);
      line(m, 12, 24, 36, 18, C5, 2.2);
      line(m, 14, 30, 38, 36, C5, 2.2);
      pset(m, 20, 14, HI); pset(m, 29, 25, HI);
      break;
    }
    case "seal": {
      // Massive bronze mountain-crushing square seal (Trấn Sơn Ấn)
      tri(m, 16, 20, 24, 10, 32, 20, C4); // top mountain knob
      ellipse(m, 24, 14, 3.2, 3.0, C5);
      fillRect(m, 11, 20, 26, 16, C2);
      fillRect(m, 12, 21, 24, 14, C3);
      fillRect(m, 13, 21, 22, 4, C4);
      fillRect(m, 11, 34, 26, 4, C5);
      line(m, 16, 26, 32, 26, HI, 1.5);
      line(m, 24, 24, 24, 32, HI, 1.5);
      break;
    }
    case "gourd": {
      // Vermilion-gold Immortal-Slaying Gourd (Hồ Lô Trảm Tiên) + white beam & blade
      ellipse(m, 21, 30, 8.5, 8.5, C5);
      ellipse(m, 21, 30, 6.2, 6.2, C4);
      ellipse(m, 21, 18, 5.2, 5.8, C5);
      fillRect(m, 16, 22, 10, 3, C3); // belt band
      line(m, 24, 15, 38, 10, HI, 3.0); // white laser beam from gourd mouth
      tri(m, 34, 16, 39, 34, 31, 24, C4); // flying blade chopping down
      line(m, 33, 17, 38, 33, HI, 1.5);
      pset(m, 19, 16, HI);
      break;
    }
    case "dragon": {
      // Coiling Eastern jade/gold spirit dragon head & sweeping neck
      line(m, 10, 34, 20, 32, C3, 6.0);
      line(m, 20, 32, 22, 19, C4, 6.5);
      line(m, 22, 19, 33, 16, C4, 7.2);
      ellipse(m, 33, 17, 6.0, 4.8, C5);
      tri(m, 27, 13, 21, 7, 29, 12, C5); // dragon horn
      tri(m, 31, 12, 28, 6, 34, 11, HI);
      line(m, 36, 19, 41, 23, C4, 2.5); // whisker/jaw
      pset(m, 33, 15.5, DARK); pset(m, 34, 15.5, HI);
      break;
    }
    case "multi_sword": {
      // Radial converging flying swords (Vạn Kiếm Quy Tông)
      const angles = [-0.65, -0.32, 0, 0.32, 0.65];
      for (const a of angles) {
        const x1 = 24 + Math.sin(a) * 16;
        const y1 = 10 + Math.abs(a) * 6;
        const x2 = 24 - Math.sin(a) * 3;
        const y2 = 34;
        line(m, x1, y1, x2, y2, a === 0 ? HI : C4, a === 0 ? 3.2 : 2.2);
        fillRect(m, x1 - 2, y1 + 2, 4, 2, C5);
      }
      ellipse(m, 24, 34, 8, 3.2, C4, true, 1.5);
      break;
    }
    case "sword": {
      line(m, 12, 36, 36, 12, C3, 4.2);
      line(m, 13, 35, 36, 12, C4, 2.8);
      line(m, 15, 33, 37, 11, HI, 1.4);
      line(m, 14, 26, 22, 34, C5, 3.0);
      line(m, 9, 39, 16, 32, C3, 3.4);
      pset(m, 37, 11, HI);
      break;
    }
    case "blade": {
      tri(m, 14, 32, 34, 9, 39, 15, C3);
      tri(m, 16, 30, 34, 10, 38, 15, C4);
      line(m, 17, 30, 35, 11, HI, 1.5);
      line(m, 11, 37, 19, 29, C5, 3.5);
      break;
    }
    case "spear": {
      line(m, 10, 38, 32, 16, C3, 2.8);
      tri(m, 28, 14, 34, 20, 40, 8, C4);
      tri(m, 30, 15, 33, 18, 39, 9, HI);
      ellipse(m, 29, 19, 3.0, 3.0, C5); // tassel
      break;
    }
    case "fist":
    case "palm": {
      ellipse(m, 24, 24, 13.5, 13.5, C4, true, 1.8);
      ellipse(m, 24, 26, 8.5, 8.2, C4);
      fillRect(m, 16, 13, 3.5, 12, C5);
      fillRect(m, 20.5, 10, 3.8, 14, HI);
      fillRect(m, 25.2, 11.5, 3.5, 13, C5);
      fillRect(m, 29.6, 14.5, 3.2, 11, C4);
      ellipse(m, 15, 28, 4.0, 2.6, C5);
      break;
    }
    case "bow": {
      line(m, 16, 10, 30, 17, C4, 3.0);
      line(m, 30, 17, 30, 31, C4, 3.0);
      line(m, 30, 31, 16, 38, C4, 3.0);
      line(m, 16, 10, 16, 38, C5, 1.2);
      line(m, 10, 24, 38, 24, HI, 2.0);
      tri(m, 35, 20, 41, 24, 35, 28, C5);
      break;
    }
    case "staff": {
      line(m, 13, 37, 32, 15, C3, 3.2);
      ellipse(m, 32, 14, 6.2, 6.2, C4, true, 2.0);
      ellipse(m, 32, 14, 3.5, 3.5, C5);
      pset(m, 32, 13, HI);
      break;
    }
    case "instrument": {
      // Guqin / pipa silhouette + sound ripples
      ellipse(m, 20, 30, 9.0, 7.5, C3);
      ellipse(m, 20, 30, 6.0, 5.0, C4);
      line(m, 22, 24, 35, 11, C5, 3.2);
      ellipse(m, 20, 30, 2.2, 2.2, DARK);
      line(m, 30, 24, 36, 18, HI, 1.3);
      line(m, 33, 31, 39, 25, C4, 1.3);
      break;
    }
    case "lotus": {
      ellipse(m, 24, 32, 14, 5, C2);
      tri(m, 24, 9, 18, 29, 30, 29, C4);
      tri(m, 11, 20, 18, 30, 24, 24, C3);
      tri(m, 37, 20, 30, 30, 24, 24, C3);
      tri(m, 24, 13, 20, 28, 28, 28, C5);
      ellipse(m, 24, 23, 3.2, 3.2, HI);
      break;
    }
    case "talisman": {
      fillRect(m, 15, 9, 18, 30, C5);
      fillRect(m, 17, 11, 14, 26, C4);
      line(m, 24, 13, 24, 35, DARK, 2.4);
      line(m, 19, 18, 29, 18, DARK, 2.0);
      line(m, 19, 26, 29, 26, DARK, 2.0);
      pset(m, 24, 22, HI);
      break;
    }
    case "bagua": {
      ellipse(m, 24, 24, 14.5, 14.5, C4, true, 3.0);
      ellipse(m, 24, 24, 10.5, 10.5, C5);
      ellipse(m, 24, 19, 5.2, 5.2, DARK);
      ellipse(m, 24, 29, 5.2, 5.2, HI);
      ellipse(m, 24, 19, 1.8, 1.8, HI);
      ellipse(m, 24, 29, 1.8, 1.8, DARK);
      break;
    }
    case "bell": {
      tri(m, 18, 13, 30, 13, 36, 33, C3);
      tri(m, 18, 13, 12, 33, 36, 33, C4);
      ellipse(m, 24, 13, 6.2, 3.2, C5);
      ellipse(m, 24, 33, 12.2, 3.6, C3);
      ellipse(m, 24, 35, 3.5, 3.2, HI);
      break;
    }
    case "cauldron": {
      ellipse(m, 24, 25, 12.0, 9.5, C3);
      fillRect(m, 15, 16, 18, 4, C4);
      line(m, 16, 33, 13, 39, C4, 3.0);
      line(m, 32, 33, 35, 39, C4, 3.0);
      ellipse(m, 24, 25, 6.0, 4.0, C5);
      pset(m, 24, 11, HI); pset(m, 21, 13, C5); pset(m, 27, 13, C5);
      break;
    }
    case "lightning": {
      tri(m, 28, 7, 14, 25, 25, 25, C4);
      tri(m, 22, 21, 34, 21, 18, 40, C5);
      line(m, 26, 10, 18, 24, HI, 2.0);
      line(m, 26, 23, 20, 36, HI, 1.8);
      break;
    }
    case "fire": {
      ellipse(m, 24, 29, 10.5, 10.0, C3);
      tri(m, 14, 27, 24, 7, 34, 27, C4);
      tri(m, 18, 29, 24, 14, 30, 29, C5);
      ellipse(m, 24, 31, 4.5, 4.5, HI);
      break;
    }
    case "ice": {
      line(m, 24, 8, 24, 40, C5, 2.6);
      line(m, 10, 24, 38, 24, C5, 2.6);
      line(m, 13, 13, 35, 35, C4, 2.2);
      line(m, 35, 13, 13, 35, C4, 2.2);
      ellipse(m, 24, 24, 4.5, 4.5, HI);
      break;
    }
    case "poison_leaf": {
      ellipse(m, 24, 24, 10.5, 13.0, C3);
      tri(m, 16, 16, 24, 8, 32, 16, C4);
      line(m, 24, 10, 24, 38, C5, 2.0);
      ellipse(m, 19, 22, 2.2, 2.2, HI);
      ellipse(m, 29, 28, 2.2, 2.2, HI);
      break;
    }
    case "skull_soul": {
      ellipse(m, 24, 22, 10.5, 10.0, C4);
      fillRect(m, 18, 28, 12, 8, C4);
      ellipse(m, 20, 22, 2.8, 2.8, DARK);
      ellipse(m, 28, 22, 2.8, 2.8, DARK);
      pset(m, 20, 22, HI); pset(m, 28, 22, HI);
      line(m, 20, 32, 28, 32, DARK, 1.5);
      break;
    }
    case "shield": {
      tri(m, 11, 12, 37, 12, 24, 39, C3);
      tri(m, 13, 14, 35, 14, 24, 36, C4);
      fillRect(m, 11, 11, 26, 4.5, C5);
      line(m, 24, 14, 24, 34, HI, 1.8);
      break;
    }
    case "heal": {
      ellipse(m, 24, 24, 13.5, 13.5, C3, true, 2.0);
      fillRect(m, 20.5, 12, 7, 24, C4);
      fillRect(m, 12, 20.5, 24, 7, C4);
      fillRect(m, 22, 14, 4, 20, HI);
      fillRect(m, 14, 22, 20, 4, HI);
      break;
    }
    case "dash": {
      line(m, 9, 17, 26, 17, C4, 3.0);
      line(m, 12, 24, 35, 24, C5, 3.6);
      line(m, 9, 31, 26, 31, C4, 3.0);
      tri(m, 30, 14, 41, 24, 30, 34, HI);
      break;
    }
    case "hourglass": {
      fillRect(m, 14, 10, 20, 3.5, C5);
      fillRect(m, 14, 34.5, 20, 3.5, C5);
      tri(m, 15, 13, 33, 13, 24, 25, C4);
      tri(m, 24, 23, 15, 35, 33, 35, C4);
      ellipse(m, 24, 32, 4.5, 2.5, HI);
      break;
    }
    case "heart_eye": {
      ellipse(m, 24, 24, 15, 8.5, C4, true, 2.5);
      ellipse(m, 24, 24, 6.2, 6.2, C5);
      ellipse(m, 24, 24, 2.8, 2.8, DARK);
      pset(m, 25.5, 22.5, HI);
      break;
    }
    case "titan": {
      // Towering golden avatar crown + shoulders
      ellipse(m, 24, 16, 6.5, 6.5, C5);
      tri(m, 11, 36, 14, 22, 34, 22, C4);
      tri(m, 37, 36, 34, 22, 14, 22, C3);
      ellipse(m, 24, 16, 12, 12, C5, true, 1.5);
      pset(m, 22, 15, HI); pset(m, 26, 15, HI);
      break;
    }
    default: {
      // Classic Xuanxia glowing jade scroll/star
      ellipse(m, 24, 24, 11, 11, C4, true, 2.0);
      tri(m, 24, 9, 28, 21, 20, 21, HI);
      tri(m, 24, 39, 28, 27, 20, 27, C5);
      tri(m, 9, 24, 21, 20, 21, 28, C5);
      tri(m, 39, 24, 27, 20, 27, 28, HI);
      break;
    }
  }
  applyOutline(m, 200);
}

function pickMotif(sk) {
  const id = sk.id;
  const fx = sk.vfx?.fxId || "";
  // Exact mappings for Đợt 1
  if (id === "sect_nho_but_mac") return "brush";
  if (id === "sect_nho_chu_tram") return "glyph_tram";
  if (id === "sect_nho_dap_mac") return "ink_step";
  if (id === "sect_nho_quat_phien_phong") return "fan";
  if (id === "sect_nho_chu_cam") return "glyph_cam";
  if (id === "sect_nho_ngon_xuat_phap_tuy") return "glyph_lenh";

  if (id === "sect_nguthu_linh_tien") return "whip";
  if (id === "sect_nguthu_phoc_sat") return "claw";
  if (id === "sect_nguthu_thua_thu") return "mount_paw";
  if (id === "sect_nguthu_ap_che") return "suppress_ring";
  if (id === "sect_nguthu_ho_chu") return "beast_shield";
  if (id === "sect_nguthu_nhan_thu_hop_nhat") return "beast_mask";

  if (id === "sect_khi_phi_khuyen") return "small_ring";
  if (id === "sect_khi_phi_hoan") return "dual_ring";
  if (id === "sect_khi_ngu_khi_luu_quang") return "glide_ring";
  if (id === "sect_khi_khon_tien_thang") return "rope";
  if (id === "sect_khi_tran_son_an") return "seal";
  if (id === "sect_khi_ho_lo_tram_tien") return "gourd";

  // Bespoke v2 VFX & common patterns
  if (fx.includes("van-kiem-quy-tong") || fx.includes("phi-kiem")) return "multi_sword";
  if (fx.includes("kiem-khi-hoa-long")) return "dragon";
  if (fx.includes("nhu-lai-than-chuong")) return "palm";
  if (fx.includes("phap-thien-tuong-dia")) return "titan";
  if (fx.includes("hon-don-chung")) return "bell";
  if (fx.includes("bat-quai-dao-phu")) return "bagua";
  if (fx.includes("tien-am-lien-hoa")) return "lotus";
  if (fx.includes("quy-vuong-huyet-sat")) return "skull_soul";
  if (fx.includes("thuy-mac-kiem-vu")) return "sword";

  if (fx.includes("time-stop") || id.includes("than_toc")) return "hourglass";
  if (fx.includes("healing") || id.includes("hoi_xuan") || id.includes("thanh_tam")) return "heal";
  if (fx.includes("shield") || id.includes("ho_the") || id.includes("ho_nguyen")) return "shield";
  if (fx.includes("crit-hit") || id.includes("linh_nhan")) return "heart_eye";
  if (fx.includes("poison") || fx.includes("toxic") || sk.sect === "van_duoc_doc_coc") return "poison_leaf";
  if (fx.includes("lightning") || sk.element === "loi") return "lightning";
  if (fx.includes("ice") || fx.includes("frost") || fx.includes("blizzard") || sk.element === "bang") return "ice";
  if (fx.includes("fire") || fx.includes("meteor") || sk.element === "hoa") return "fire";
  if (fx.includes("soul") || fx.includes("necro") || fx.includes("skull") || sk.sect === "u_minh_huyet_ma_giao") return "skull_soul";
  if (sk.slot === "movement") return "dash";

  if (sk.weapon === "sword") return "sword";
  if (sk.weapon === "blade") return "blade";
  if (sk.weapon === "spear") return "spear";
  if (sk.weapon === "fist") return "fist";
  if (sk.weapon === "claw") return "claw";
  if (sk.weapon === "bow") return "bow";
  if (sk.weapon === "staff") return "staff";
  if (sk.weapon === "instrument") return "instrument";
  if (sk.weapon === "talisman") return "talisman";
  if (sk.weapon === "vessel") return "cauldron";
  if (sk.source === "realm") return "multi_sword";
  return "scroll";
}

function compositeOver(dst, src) {
  for (let i = 0; i < dst.length; i += 4) {
    const a = src[i + 3] / 255;
    if (a <= 0) continue;
    if (a >= 0.999) {
      dst[i] = src[i]; dst[i + 1] = src[i + 1]; dst[i + 2] = src[i + 2]; dst[i + 3] = 255;
    } else {
      dst[i] = Math.round(dst[i] * (1 - a) + src[i] * a);
      dst[i + 1] = Math.round(dst[i + 1] * (1 - a) + src[i + 1] * a);
      dst[i + 2] = Math.round(dst[i + 2] * (1 - a) + src[i + 2] * a);
      dst[i + 3] = Math.min(255, Math.round(dst[i + 3] + src[i + 3] * (1 - dst[i + 3] / 255)));
    }
  }
}

fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(PREVIEW_DIR, { recursive: true });

const palettes = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "palettes.json"), "utf8"));
const palMap = Object.fromEntries(palettes.map((p) => [p.id, p.colors.map((h) => parseHex(h))]));
const skills = JSON.parse(fs.readFileSync(path.join(DATA_DIR, "skills.json"), "utf8"));

const rendered = [];
for (const sk of skills) {
  const C = palMap[sk.vfx?.paletteId] || palMap.thanh_nguyen;
  const tierHex = TIER_RIM[sk.tier] || "#b8844c";
  const base = makeBuf();
  drawFrameBadge(base, C, tierHex, sk.source === "universal");
  const motifBuf = makeBuf();
  drawMotif(motifBuf, pickMotif(sk), C);
  compositeOver(base, motifBuf);
  const outPath = path.join(OUT_DIR, `${sk.id}.png`);
  fs.writeFileSync(outPath, encodePNG(W, H, base));
  rendered.push({ sk, buf: base });
}

// Build contact sheet of 18 Đợt 1 icons + 18 iconic legacy icons (6x6 at 2x zoom = 600x600)
const dot1 = rendered.filter((r) => r.sk.sect === "nho_mon" || r.sk.sect === "ngu_thu_tong" || r.sk.sect === "khi_tong");
const sampleLegacyIds = [
  "sect_kiem_thanh_nguyen_kiem_khi", "sect_kiem_van_kiem_quy_tong", "sect_phap_than_kiem_ngu_loi",
  "sect_the_phap_thien_tuong_dia", "sect_ma_huyet_hai_tu_la", "sect_doc_van_doc_phe_thien",
  "sect_tran_chu_thien_tinh_dau", "sect_phat_nhu_lai_than_chuong", "sect_am_tu_hai_trieu_am",
  "wpn_sword_b4_van_kiem_quy_tong", "wpn_blade_b4_khai_thien_tich_dia", "wpn_bow_b4_hau_nghe_xa_nhat",
  "wpn_ves_b4_hon_don_chung_tran_thien", "bi_bao_dan_dong_quy", "canh_cuu_trong_thien_kiep",
  "chung_hoi_xuan_quyet", "chung_ho_the_linh_quang", "chung_pha_giap_trung_kich",
];
const sampleLegacy = rendered.filter((r) => sampleLegacyIds.includes(r.sk.id));
const cells = [...dot1, ...sampleLegacy].slice(0, 36);
const COLS = 6, ROWS = 6, ZOOM = 2, PAD = 6;
const SW = COLS * (W * ZOOM) + (COLS + 1) * PAD;
const SH = ROWS * (H * ZOOM) + (ROWS + 1) * PAD;
const sheet = new Uint8ClampedArray(SW * SH * 4);
for (let i = 0; i < SW * SH; i++) {
  sheet[i * 4] = 18; sheet[i * 4 + 1] = 20; sheet[i * 4 + 2] = 28; sheet[i * 4 + 3] = 255;
}
cells.forEach((cell, idx) => {
  const c = idx % COLS, r = Math.floor(idx / COLS);
  const ox = PAD + c * (W * ZOOM + PAD);
  const oy = PAD + r * (H * ZOOM + PAD);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const si = (y * W + x) * 4;
      const a = cell.buf[si + 3] / 255;
      for (let zy = 0; zy < ZOOM; zy++) {
        for (let zx = 0; zx < ZOOM; zx++) {
          const di = ((oy + y * ZOOM + zy) * SW + (ox + x * ZOOM + zx)) * 4;
          sheet[di] = Math.round(sheet[di] * (1 - a) + cell.buf[si] * a);
          sheet[di + 1] = Math.round(sheet[di + 1] * (1 - a) + cell.buf[si + 1] * a);
          sheet[di + 2] = Math.round(sheet[di + 2] * (1 - a) + cell.buf[si + 2] * a);
          sheet[di + 3] = 255;
        }
      }
    }
  }
});
fs.writeFileSync(path.join(PREVIEW_DIR, "icons-sheet-dot1.png"), encodePNG(SW, SH, sheet));
console.log(`[icons] Generated ${rendered.length} icons (48x48 RGBA) -> icons/<id>.png + previews/icons-sheet-dot1.png (${SW}x${SH})`);
