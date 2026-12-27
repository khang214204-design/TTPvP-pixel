#!/usr/bin/env node
// Renders 2x zoomed 3x2 contact-sheet PNG previews for ALL 28 bespoke xianxia/* pixel-art effects
// into /home/antigravity/tu-tien-skills/previews/<name>.png, plus previews/oblique-8dir-check.png
// testing 8 aim directions (0..315 deg) with floorK=0.5, noActor=true strictly inside 160x170 bounds!

import fs from "fs";
import path from "path";
import { performance } from "perf_hooks";
import { fileURLToPath, pathToFileURL } from "url";
import { encodePNG } from "../../pixelfx/tools/lib/png.mjs";
import { createFrame, clearFrame, composite, backdrop } from "../../pixelfx/src/core/index.js";
import { createAct } from "../src/xianxia-fx.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FX_DIR = path.join(ROOT, "src", "fx-xianxia");
const OUT_DIR = path.join(ROOT, "previews");

const EFFECTS = fs
  .readdirSync(FX_DIR)
  .filter((f) => f.endsWith(".js") && !f.startsWith("_"))
  .map((f) => f.replace(/\.js$/, ""))
  .sort();

const EIGHT_DIR_CHECK = [
  "kiem-khi-hoa-long",
  "thuy-mac-kiem-vu",
  "tien-am-lien-hoa",
  "phap-thien-tuong-dia",
  "nho-chu-tram",
  "nguthu-phoc-sat",
  "khi-phi-hoan",
  "khi-ho-lo-tram-tien",
];

const W = 280;
const H = 168;
const GROUND_Y = 142;
const COLS = 3;
const ROWS = 2;
const ZOOM = 2;
const PAD = 4;

fs.mkdirSync(OUT_DIR, { recursive: true });
const bg = backdrop("ground", W, H, GROUND_Y);
const frame = createFrame(W, H, 0, 0);
const cellRgba = new Uint8ClampedArray(W * H * 4);

const loadedMods = {};

for (const name of EFFECTS) {
  const mod = await import(pathToFileURL(path.join(FX_DIR, `${name}.js`)).href);
  loadedMods[name] = mod;
  const dur = mod.meta.duration;
  const isDot1 = name.startsWith("nho-") || name.startsWith("nguthu-") || name.startsWith("khi-");
  const tx = mod.act?.target?.x ?? 90;
  const heroX = isDot1 ? Math.round(W * 0.42) : Math.max(48, Math.min(92, Math.round(W * 0.5 - tx * 0.5)));
  const heroY = isDot1 ? 112 : GROUND_Y;

  const sampleFracs = [0.08, 0.22, 0.36, 0.52, 0.7, 0.88];
  const sampleTimes = sampleFracs.map((f) => +(f * dur).toFixed(3));

  const act = createAct(mod, { x: heroX, y: heroY, floorK: isDot1 ? 0.5 : mod.meta.options?.floorK });
  const dt = 1 / 30;
  let guard = 0;
  while (act.t < 0 && guard++ < 60) act.update(dt);

  const sheetW = COLS * (W * ZOOM) + (COLS + 1) * PAD;
  const sheetH = ROWS * (H * ZOOM) + (ROWS + 1) * PAD;
  const sheet = new Uint8ClampedArray(sheetW * sheetH * 4);
  for (let i = 0; i < sheetW * sheetH; i++) {
    sheet[i * 4] = 11; sheet[i * 4 + 1] = 10; sheet[i * 4 + 2] = 18; sheet[i * 4 + 3] = 255;
  }

  let sampleIdx = 0;
  let totalMs = 0;
  let peakMs = 0;
  let frameCount = 0;

  while (!act.done() && frameCount < 160) {
    const t0 = performance.now();
    act.update(dt);
    clearFrame(frame);
    act.draw(frame);
    composite(frame, cellRgba, bg, 1.0);
    const ms = performance.now() - t0;
    totalMs += ms;
    if (ms > peakMs) peakMs = ms;
    frameCount++;

    while (sampleIdx < sampleTimes.length && act.t >= sampleTimes[sampleIdx]) {
      const col = sampleIdx % COLS;
      const row = Math.floor(sampleIdx / COLS);
      const ox = PAD + col * (W * ZOOM + PAD);
      const oy = PAD + row * (H * ZOOM + PAD);
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          const si = (y * W + x) * 4;
          const r = cellRgba[si], g = cellRgba[si + 1], b = cellRgba[si + 2], a = cellRgba[si + 3];
          for (let zy = 0; zy < ZOOM; zy++) {
            for (let zx = 0; zx < ZOOM; zx++) {
              const di = ((oy + y * ZOOM + zy) * sheetW + (ox + x * ZOOM + zx)) * 4;
              sheet[di] = r; sheet[di + 1] = g; sheet[di + 2] = b; sheet[di + 3] = a;
            }
          }
        }
      }
      sampleIdx++;
    }
  }

  clearFrame(frame);
  act.draw(frame, { body: false, target: false });
  let leftover = 0;
  for (let i = 0; i < frame.color.length; i++) if (frame.color[i] || (frame.light[i] & 0xffffff)) leftover++;

  fs.writeFileSync(path.join(OUT_DIR, `${name}.png`), encodePNG(sheetW, sheetH, sheet));
  console.log(
    `[preview] ${name.padEnd(24)} dur=${dur.toFixed(2)}s avg=${(totalMs / Math.max(1, frameCount)).toFixed(2)}ms  peak=${peakMs.toFixed(2)}ms  endLeftover=${leftover}px`
  );
}

// ---- Render 8-direction oblique check sheet (floorK=0.5, noActor=true, 160x170 cell!) ----
const CW = 160, CH = 170, CX = 80, CY = 105;
const oFrame = createFrame(CW, CH, 0, 0);
const oRgba = new Uint8ClampedArray(CW * CH * 4);
const ANGLES = [0, 45, 90, 135, 180, 225, 270, 315];
const O_PAD = 2;
const OSW = 8 * (CW + O_PAD) + O_PAD;
const OSH = EIGHT_DIR_CHECK.length * (CH + O_PAD) + O_PAD;
const oSheet = new Uint8ClampedArray(OSW * OSH * 4);
for (let i = 0; i < OSW * OSH; i++) {
  oSheet[i * 4] = 16; oSheet[i * 4 + 1] = 19; oSheet[i * 4 + 2] = 28; oSheet[i * 4 + 3] = 255;
}

console.log("\n[8-dir oblique check: floorK=0.5, noActor=true, cell=160x170, origin=[80,105]]");
for (let r = 0; r < EIGHT_DIR_CHECK.length; r++) {
  const name = EIGHT_DIR_CHECK[r];
  const mod = loadedMods[name];
  const peakFrac = name === "nho-chu-tram" ? 0.44 : name === "nguthu-phoc-sat" ? 0.24 : name === "khi-phi-hoan" ? 0.4 : name === "khi-ho-lo-tram-tien" ? 0.46 : 0.42;
  const targetT = mod.meta.duration * peakFrac;
  let maxW = 0, maxH = 0, overflow = 0;
  for (let c = 0; c < ANGLES.length; c++) {
    const deg = ANGLES[c];
    const aim = (deg * Math.PI) / 180;
    const act = createAct(mod, { x: CX, y: CY, floorK: 0.5, aim, noActor: true });
    let g = 0;
    while (act.t < targetT && !act.done() && g++ < 120) act.update(1 / 30);
    clearFrame(oFrame);
    act.draw(oFrame, { body: false, target: false });
    // Compute opaque bounding box
    let minX = CW, maxX = -1, minY = CH, maxY = -1;
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        if (oFrame.color[y * CW + x]) {
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX >= minX) {
      maxW = Math.max(maxW, maxX - minX + 1);
      maxH = Math.max(maxH, maxY - minY + 1);
      if (minX <= 0 || maxX >= CW - 1 || minY <= 0 || maxY >= CH - 1) overflow++;
    }
    composite(oFrame, oRgba, null, 1.0);
    const ox = O_PAD + c * (CW + O_PAD);
    const oy = O_PAD + r * (CH + O_PAD);
    for (let y = 0; y < CH; y++) {
      for (let x = 0; x < CW; x++) {
        const si = (y * CW + x) * 4;
        const a = oRgba[si + 3] / 255;
        const di = ((oy + y) * OSW + (ox + x)) * 4;
        const checker = ((x >> 3) + (y >> 3)) & 1 ? 26 : 34;
        const bgR = checker, bgG = checker + 2, bgB = checker + 8;
        oSheet[di] = Math.round(bgR * (1 - a) + oRgba[si] * a);
        oSheet[di + 1] = Math.round(bgG * (1 - a) + oRgba[si + 1] * a);
        oSheet[di + 2] = Math.round(bgB * (1 - a) + oRgba[si + 2] * a);
        oSheet[di + 3] = 255;
      }
    }
    // Crosshair dot at origin [CX, CY]
    const od = ((oy + CY) * OSW + (ox + CX)) * 4;
    oSheet[od] = 255; oSheet[od + 1] = 80; oSheet[od + 2] = 80; oSheet[od + 3] = 255;
  }
  console.log(`  ${name.padEnd(24)} maxBox=${maxW}x${maxH}  borderTouch=${overflow}/8`);
}

fs.writeFileSync(path.join(OUT_DIR, "oblique-8dir-check.png"), encodePNG(OSW, OSH, oSheet));
console.log(`[8-dir] Saved previews/oblique-8dir-check.png (${OSW}x${OSH})`);
