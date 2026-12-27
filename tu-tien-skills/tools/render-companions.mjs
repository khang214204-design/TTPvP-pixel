#!/usr/bin/env node
// Generates transparent RGBA pixel-art companion sprite sheets + JSON metadata into sprites/companions/

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { encodePNG } from "../../pixelfx/tools/lib/png.mjs";
import {
  FRAME_W,
  FRAME_H,
  ANCHOR,
  DIRECTIONS,
  STATES,
  COLS,
  ROWS,
  SHEET_W,
  SHEET_H,
  ATTACH_GUIDE,
  renderFrame,
} from "../src/companions/linh-thu.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_DIR = path.join(ROOT, "sprites", "companions");

fs.mkdirSync(OUT_DIR, { recursive: true });

const sheet = new Uint8ClampedArray(SHEET_W * SHEET_H * 4);
const frames = {};

for (let row = 0; row < DIRECTIONS.length; row++) {
  const dir = DIRECTIONS[row];
  frames[dir] = {};
  for (const st of STATES) {
    frames[dir][st.id] = [];
    for (let f = 0; f < st.count; f++) {
      const col = st.colStart + f;
      const cell = renderFrame(dir, st.id, f);
      const ox = col * FRAME_W;
      const oy = row * FRAME_H;
      for (let y = 0; y < FRAME_H; y++) {
        const srcRowStart = y * FRAME_W * 4;
        const dstRowStart = ((oy + y) * SHEET_W + ox) * 4;
        sheet.set(cell.subarray(srcRowStart, srcRowStart + FRAME_W * 4), dstRowStart);
      }
      frames[dir][st.id].push({
        x: ox,
        y: oy,
        w: FRAME_W,
        h: FRAME_H,
        durationMs: Math.round(1000 / st.fps),
      });
    }
  }
}

const pngPath = path.join(OUT_DIR, "linh-thu.png");
fs.writeFileSync(pngPath, encodePNG(SHEET_W, SHEET_H, sheet));

const meta = {
  id: "linh_thu_thanh_moc",
  name: "Thanh Mộc Linh Báo",
  sect: "ngu_thu_tong",
  license: "Original procedural pixel art — commercial-safe",
  image: "sprites/companions/linh-thu.png",
  sheetSize: { w: SHEET_W, h: SHEET_H },
  frameSize: { w: FRAME_W, h: FRAME_H },
  anchor: ANCHOR,
  grid: { cols: COLS, rows: ROWS },
  directions: DIRECTIONS,
  states: STATES.map((s) => ({
    id: s.id,
    colStart: s.colStart,
    count: s.count,
    fps: s.fps,
    frameMs: Math.round(1000 / s.fps),
    loop: s.loop,
  })),
  frames,
  attachGuide: ATTACH_GUIDE,
};

const jsonPath = path.join(OUT_DIR, "linh-thu.json");
fs.writeFileSync(jsonPath, JSON.stringify(meta, null, 2) + "\n");

console.log(`[companions] Rendered ${SHEET_W}x${SHEET_H} sheet (${COLS}x${ROWS} frames of ${FRAME_W}x${FRAME_H}) -> sprites/companions/linh-thu.png + .json`);
