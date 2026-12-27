#!/usr/bin/env node
// Renders 2x zoomed 3x2 contact-sheet PNG previews for all 10 bespoke xianxia/* pixel-art effects
// into /home/antigravity/tu-tien-skills/previews/<name>.png and benchmarks their per-frame render time!

import fs from "fs";
import path from "path";
import { performance } from "perf_hooks";
import { fileURLToPath } from "url";
import { encodePNG } from "../../pixelfx/tools/lib/png.mjs";
import { createFrame, clearFrame, createAct, composite, backdrop } from "../../pixelfx/src/core/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const FX_DIR = path.join(ROOT, "src", "fx-xianxia");
const OUT_DIR = path.join(ROOT, "previews");

const EFFECTS = [
  "van-kiem-quy-tong",
  "kiem-khi-hoa-long",
  "phi-kiem-ho-than",
  "bat-quai-dao-phu",
  "nhu-lai-than-chuong",
  "hon-don-chung",
  "quy-vuong-huyet-sat",
  "tien-am-lien-hoa",
  "thuy-mac-kiem-vu",
  "phap-thien-tuong-dia",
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

for (const name of EFFECTS) {
  const mod = await import(path.join(FX_DIR, `${name}.js`));
  const dur = mod.meta.duration;
  const tx = mod.act?.target?.x ?? 112;
  const heroX = Math.max(48, Math.min(92, Math.round(W * 0.5 - tx * 0.5)));

  // 6 evenly spaced key story beats across active animation (5% -> 88% of duration)
  const sampleFracs = [0.08, 0.22, 0.36, 0.52, 0.7, 0.88];
  const sampleTimes = sampleFracs.map((f) => +(f * dur).toFixed(3));

  const act = createAct(mod, { x: heroX, y: GROUND_Y });
  const dt = 1 / 30;
  let guard = 0;
  while (act.t < 0 && guard++ < 60) act.update(dt);

  const sheetW = COLS * (W * ZOOM) + (COLS + 1) * PAD;
  const sheetH = ROWS * (H * ZOOM) + (ROWS + 1) * PAD;
  const sheet = new Uint8ClampedArray(sheetW * sheetH * 4);
  // Subtle dark border/gutter (#0b0a12)
  for (let i = 0; i < sheetW * sheetH; i++) {
    sheet[i * 4] = 11;
    sheet[i * 4 + 1] = 10;
    sheet[i * 4 + 2] = 18;
    sheet[i * 4 + 3] = 255;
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
              sheet[di] = r;
              sheet[di + 1] = g;
              sheet[di + 2] = b;
              sheet[di + 3] = a;
            }
          }
        }
      }
      sampleIdx++;
    }
  }

  // Verify clean empty end of effect pixels at t = duration (draw without body/target!)
  clearFrame(frame);
  act.draw(frame, { body: false, target: false });
  let leftover = 0;
  for (let i = 0; i < frame.color.length; i++) if (frame.color[i] || (frame.light[i] & 0xffffff)) leftover++;

  const outPath = path.join(OUT_DIR, `${name}.png`);
  fs.writeFileSync(outPath, encodePNG(sheetW, sheetH, sheet));
  console.log(
    `[preview] ${name.padEnd(22)} avg=${(totalMs / Math.max(1, frameCount)).toFixed(2)}ms  peak=${peakMs.toFixed(2)}ms  endLeftover=${leftover}px  -> previews/${name}.png`
  );
}
