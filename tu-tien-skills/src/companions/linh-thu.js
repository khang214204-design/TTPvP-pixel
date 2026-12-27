// Procedural true-pixel 4-direction Linh Thú (Thanh Mộc Linh Báo — Forest-Spirit Leopard) sprite sheet generator
// 48x48 per frame, 4 directions (down, up, right, left) x 4 states (idle:2, run:4, attack:3, downed:2) = 11 frames/row (528x192 sheet)
// Original procedural Eastern Xianxia art — zero external assets, MIT/commercial-safe.

export const FRAME_W = 48;
export const FRAME_H = 48;
export const ANCHOR = [24, 42];

export const DIRECTIONS = ["down", "up", "right", "left"];

export const STATES = [
  { id: "idle", colStart: 0, count: 2, fps: 4, loop: true },
  { id: "run", colStart: 2, count: 4, fps: 10, loop: true },
  { id: "attack", colStart: 6, count: 3, fps: 12, loop: false },
  { id: "downed", colStart: 9, count: 2, fps: 2, loop: true },
];

export const COLS = STATES.reduce((acc, s) => acc + s.count, 0); // 11
export const ROWS = DIRECTIONS.length; // 4
export const SHEET_W = COLS * FRAME_W; // 528
export const SHEET_H = ROWS * FRAME_H; // 192

export const PALETTE = {
  OUT: [9, 6, 15, 255],        // #09060f crisp pixel outline
  SHD: [16, 32, 20, 145],      // translucent ground contact shadow
  C0: [16, 32, 20, 255],       // #102014 deep forest dark
  C1: [40, 77, 34, 255],       // #284d22 dark coat
  C2: [82, 125, 50, 255],      // #527d32 mid leaf-jade coat
  C3: [143, 106, 56, 255],     // #8f6a38 bronze-earth ruff / ears / paws
  C4: [200, 162, 72, 255],     // #c8a248 golden spirit markings / bell
  C5: [240, 220, 140, 255],    // #f0dc8c bright gold eyes / crest / tail flame
  C6: [255, 255, 255, 255],    // #ffffff highlight / glint
  SL: [240, 220, 140, 220],    // claw slash bright
  SL2: [200, 162, 72, 185],    // outer slash trail
};

function makeBuf(w, h) {
  return new Uint8ClampedArray(w * h * 4);
}

function pset(buf, x, y, col) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  if (ix < 1 || ix >= FRAME_W - 1 || iy < 1 || iy >= FRAME_H - 1) return;
  const i = (iy * FRAME_W + ix) * 4;
  if (col[3] === 255 || buf[i + 3] === 0) {
    buf[i] = col[0];
    buf[i + 1] = col[1];
    buf[i + 2] = col[2];
    buf[i + 3] = col[3];
  } else {
    const a = col[3] / 255;
    buf[i] = Math.round(buf[i] * (1 - a) + col[0] * a);
    buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + col[1] * a);
    buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + col[2] * a);
    buf[i + 3] = Math.min(255, Math.round(buf[i + 3] + col[3] * (1 - buf[i + 3] / 255)));
  }
}

function ellipse(buf, cx, cy, rx, ry, col, yShiftShade = null) {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(cy - ry - 1);
  const y1 = Math.ceil(cy + ry + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const nx = (x - cx) / Math.max(0.5, rx);
      const ny = (y - cy) / Math.max(0.5, ry);
      if (nx * nx + ny * ny <= 1.0) {
        let c = col;
        if (yShiftShade) {
          if (ny < -0.4 && yShiftShade.hi) c = yShiftShade.hi;
          else if (ny > 0.42 && yShiftShade.lo) c = yShiftShade.lo;
        }
        pset(buf, x, y, c);
      }
    }
  }
}

function line(buf, x0, y0, x1, y1, col, thick = 1) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) * 1.6));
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

function applyOutline(buf) {
  const solid = new Uint8Array(FRAME_W * FRAME_H);
  for (let i = 0; i < FRAME_W * FRAME_H; i++) solid[i] = buf[i * 4 + 3] === 255 ? 1 : 0;
  const out = PALETTE.OUT;
  for (let y = 1; y < FRAME_H - 1; y++) {
    for (let x = 1; x < FRAME_W - 1; x++) {
      const idx = y * FRAME_W + x;
      if (solid[idx]) continue;
      if (solid[idx - 1] || solid[idx + 1] || solid[idx - FRAME_W] || solid[idx + FRAME_W]) {
        const bi = idx * 4;
        buf[bi] = out[0]; buf[bi + 1] = out[1]; buf[bi + 2] = out[2]; buf[bi + 3] = 255;
      }
    }
  }
}

function mirrorX(src) {
  const dst = makeBuf(FRAME_W, FRAME_H);
  for (let y = 0; y < FRAME_H; y++) {
    for (let x = 0; x < FRAME_W; x++) {
      const si = (y * FRAME_W + x) * 4;
      const di = (y * FRAME_W + (FRAME_W - 1 - x)) * 4;
      dst[di] = src[si]; dst[di + 1] = src[si + 1]; dst[di + 2] = src[si + 2]; dst[di + 3] = src[si + 3];
    }
  }
  return dst;
}

function drawFlameTailTip(buf, x, y, dirX = -1, dim = false) {
  const P = PALETTE;
  if (dim) {
    tri(buf, x, y + 1, x + dirX * 4, y - 1, x + dirX * 1, y - 3, P.C3);
    pset(buf, x + dirX * 2, y - 1, P.C4);
    return;
  }
  // Tapered Eastern spirit-beast flame plume (no round lollipop!)
  tri(buf, x - 2, y + 1, x + 2, y + 1, x + dirX * 2, y - 6, P.C3);
  tri(buf, x - 1.5, y, x + 1.5, y, x + dirX * 1.5, y - 5, P.C4);
  pset(buf, x, y - 2, P.C5);
  pset(buf, x + dirX * 1, y - 4, P.C5);
  pset(buf, x + dirX * 1, y - 5, P.C6);
}

function drawSpiritWisp(buf, x, y, dim = false) {
  if (dim) { pset(buf, x, y, PALETTE.C4); return; }
  ellipse(buf, x, y, 1.3, 1.6, PALETTE.C4);
  pset(buf, x, y, PALETTE.C5);
  pset(buf, x, y - 1, PALETTE.C6);
}

function compositeLayers(under, over) {
  const out = makeBuf(FRAME_W, FRAME_H);
  for (let i = 0; i < out.length; i += 4) {
    if (over[i + 3] === 255) {
      out[i] = over[i]; out[i + 1] = over[i + 1]; out[i + 2] = over[i + 2]; out[i + 3] = 255;
    } else {
      out[i] = under[i]; out[i + 1] = under[i + 1]; out[i + 2] = under[i + 2]; out[i + 3] = under[i + 3];
    }
  }
  return out;
}

function drawSideRight(state, f) {
  const body = makeBuf(FRAME_W, FRAME_H);
  const fx = makeBuf(FRAME_W, FRAME_H);
  const P = PALETTE;

  let bobY = 0, headDX = 0, headDY = 0, tailLift = 0, lungeX = 0;
  let legFL = [0, 0], legFR = [0, 0], legBL = [0, 0], legBR = [0, 0];
  let downed = false, attackSlash = 0;

  if (state === "idle") {
    bobY = f === 1 ? 1 : 0;
    headDY = f === 1 ? 1 : 0;
    tailLift = f === 1 ? -2 : 0;
  } else if (state === "run") {
    const phases = [
      { bob: -1, hdx: 1, hdy: 0, fl: [5, -3], fr: [2, 0], bl: [-5, -2], br: [-2, 0], tail: -2 },
      { bob: -3, hdx: 1, hdy: -1, fl: [6, -5], fr: [3, -4], bl: [-6, -5], br: [-3, -4], tail: 1 },
      { bob: 0, hdx: 0, hdy: 1, fl: [1, 0], fr: [-3, -1], bl: [-1, 0], br: [2, -2], tail: -1 },
      { bob: -2, hdx: 1, hdy: 0, fl: [-2, -2], fr: [3, -3], bl: [2, -3], br: [-4, -1], tail: -2 },
    ];
    const ph = phases[f % 4];
    bobY = ph.bob; headDX = ph.hdx; headDY = ph.hdy;
    legFL = ph.fl; legFR = ph.fr; legBL = ph.bl; legBR = ph.br;
    tailLift = ph.tail;
  } else if (state === "attack") {
    if (f === 0) {
      bobY = 3; lungeX = -2; headDX = -1; headDY = 1; tailLift = 2;
      legFL = [1, 0]; legFR = [-2, 0]; legBL = [-3, 0]; legBR = [-1, 0];
    } else if (f === 1) {
      bobY = -2; lungeX = 4; headDX = 1; headDY = -1; tailLift = -3;
      legFL = [5, -5]; legFR = [3, -3]; legBL = [-5, -2]; legBR = [-3, -1];
      attackSlash = 1;
    } else {
      bobY = 1; lungeX = 2; headDX = 1; headDY = 1; tailLift = -1;
      legFL = [3, 0]; legFR = [1, 0]; legBL = [-3, 0]; legBR = [-1, 0];
      attackSlash = 2;
    }
  } else if (state === "downed") {
    downed = true;
    bobY = f === 1 ? 1 : 0;
  }

  ellipse(fx, 23 + lungeX * 0.5, 41, downed ? 16 : 12, downed ? 3.5 : 2.8, P.SHD);

  if (downed) {
    // Sleek slumped spirit leopard lying full length
    line(body, 11, 38 + bobY, 6, 35 + bobY, P.C1, 3.2);
    drawFlameTailTip(body, 6, 35 + bobY, -1, true);
    ellipse(body, 21, 36 + bobY, 11.5, 4.8, P.C1, { hi: P.C2, lo: P.C0 });
    ellipse(body, 27, 36 + bobY, 5.5, 4.2, P.C3, { hi: P.C4, lo: P.C1 });
    ellipse(body, 19, 35 + bobY, 6.5, 2.2, P.C2);
    pset(body, 16, 35 + bobY, P.C4); pset(body, 21, 34 + bobY, P.C4);
    ellipse(body, 13, 40, 3.4, 1.5, P.C3);
    ellipse(body, 31, 40, 3.8, 1.6, P.C3);
    // Resting head connected smoothly to mane
    ellipse(body, 33, 36 + bobY, 5.5, 4.0, P.C2, { hi: P.C3, lo: P.C1 });
    ellipse(body, 37.5, 37.5 + bobY, 2.8, 1.9, P.C3);
    tri(body, 30, 33 + bobY, 28.5, 28 + bobY, 32.5, 32 + bobY, P.C1);
    pset(body, 30, 31 + bobY, P.C3);
    line(body, 32.5, 35.5 + bobY, 35, 35.5 + bobY, P.C0, 1);
    pset(body, 38.5, 36.5 + bobY, P.C0);
    drawSpiritWisp(fx, 20, 27 + bobY, true);
    applyOutline(body);
    return compositeLayers(fx, body);
  }

  const cx = 22 + lungeX;
  const cy = 29 + bobY;

  // Tail with tapered spirit-flame brush
  const tx0 = cx - 9, ty0 = cy - 1;
  const tx1 = cx - 14, ty1 = cy - 5 + tailLift * 0.5;
  const tx2 = cx - 16, ty2 = cy - 10 + tailLift;
  line(body, tx0, ty0, tx1, ty1, P.C0, 3.6);
  line(body, tx0, ty0 - 0.5, tx1, ty1 - 0.5, P.C2, 2.2);
  line(body, tx1, ty1, tx2, ty2, P.C1, 2.8);
  drawFlameTailTip(body, tx2, ty2, -0.7, false);

  // Far legs
  line(body, cx - 5, cy + 2, cx - 6 + legBL[0], 39 + legBL[1], P.C0, 3.8);
  ellipse(body, cx - 6 + legBL[0], 40 + legBL[1], 2.4, 1.5, P.C3);
  line(body, cx + 5, cy + 2, cx + 6 + legFL[0], 39 + legFL[1], P.C0, 3.8);
  ellipse(body, cx + 6 + legFL[0], 40 + legFL[1], 2.4, 1.5, P.C3);

  // Muscular torso + thick mane ruff
  ellipse(body, cx, cy, 10.2, 5.4, P.C1, { hi: P.C2, lo: P.C0 });
  ellipse(body, cx + 5, cy - 1.5, 5.8, 5.0, P.C3, { hi: P.C4, lo: P.C1 });
  ellipse(body, cx - 1, cy - 2, 7.6, 2.6, P.C2);
  pset(body, cx - 5, cy - 1, P.C4); pset(body, cx - 4, cy, P.C5);
  pset(body, cx - 1, cy - 2, P.C4); pset(body, cx, cy - 1, P.C4);
  pset(body, cx - 3, cy + 1, P.C0); pset(body, cx + 1, cy + 1, P.C0);

  // Near legs
  line(body, cx - 7, cy + 2, cx - 7 + legBR[0], 40 + legBR[1], P.C1, 4.0);
  line(body, cx - 7, cy + 1, cx - 7 + legBR[0], 38 + legBR[1], P.C2, 2.2);
  ellipse(body, cx - 7 + legBR[0] + 0.5, 41 + legBR[1], 2.5, 1.5, P.C3);

  line(body, cx + 6, cy + 2, cx + 6 + legFR[0], 40 + legFR[1], P.C1, 4.0);
  line(body, cx + 6, cy + 1, cx + 6 + legFR[0], 38 + legFR[1], P.C2, 2.2);
  ellipse(body, cx + 6 + legFR[0] + 0.5, 41 + legFR[1], 2.5, 1.5, P.C3);

  // Head + guaranteed thick neck bridge so head never detaches
  const hx = cx + 9 + headDX;
  const hy = cy - 5.5 + headDY;
  line(body, cx + 5, cy - 2, hx - 1, hy + 1, P.C3, 6.4);
  ellipse(body, cx + 8, cy + 1.5, 1.9, 1.9, P.C4); // spirit collar bell
  pset(body, cx + 8, cy + 0.8, P.C6);

  tri(body, hx - 2, hy - 3, hx - 1, hy - 10, hx + 2, hy - 4, P.C0);
  ellipse(body, hx, hy, 5.6, 4.6, P.C2, { hi: P.C3, lo: P.C1 });
  ellipse(body, hx + 4.4, hy + 1.2, 3.4, 2.4, P.C3, { hi: P.C4, lo: P.C1 });
  if (state === "attack" && f === 1) {
    line(body, hx + 3.5, hy + 2.5, hx + 7.8, hy + 4.0, P.C3, 2.2);
    pset(body, hx + 6.2, hy + 1.4, P.C6);
    pset(body, hx + 6.2, hy + 3.2, P.C6);
  }
  tri(body, hx - 3, hy - 2, hx - 3.5, hy - 10, hx + 0.5, hy - 4, P.C1);
  line(body, hx - 2.6, hy - 3.5, hx - 2.6, hy - 7.5, P.C3, 1);
  pset(body, hx + 1.8, hy - 1.2, P.C5);
  pset(body, hx + 2.5, hy - 1.2, P.C6);
  pset(body, hx + 1.2, hy - 3.8, P.C4);
  pset(body, hx + 2.2, hy - 4.4, P.C5);
  pset(body, hx + 7.4, hy + 0.4, P.C0);

  if (attackSlash === 1) {
    line(fx, hx + 4, hy - 9, hx + 12, hy + 7, P.SL2, 3.0);
    line(fx, hx + 5, hy - 8, hx + 12, hy + 6, P.SL, 1.6);
    line(fx, hx + 8, hy - 10, hx + 13, hy + 3, P.C6, 1.2);
  } else if (attackSlash === 2) {
    line(fx, hx + 7, hy - 4, hx + 12, hy + 6, P.SL2, 1.8);
  }

  drawSpiritWisp(fx, cx - 2, cy - 11 + (f % 2), false);
  applyOutline(body);
  return compositeLayers(fx, body);
}

function drawFrontDown(state, f) {
  const body = makeBuf(FRAME_W, FRAME_H);
  const fx = makeBuf(FRAME_W, FRAME_H);
  const P = PALETTE;

  let bobY = 0, legL = 0, legR = 0, lungeY = 0, downed = false, attackSlash = 0;

  if (state === "idle") bobY = f === 1 ? 1 : 0;
  else if (state === "run") {
    bobY = [-1, -3, 0, -2][f % 4];
    legL = [2, -2, -1, 1][f % 4];
    legR = [-1, 1, 2, -2][f % 4];
  } else if (state === "attack") {
    if (f === 0) { bobY = 2; lungeY = -1; }
    else if (f === 1) { bobY = -2; lungeY = 3; attackSlash = 1; }
    else { bobY = 1; lungeY = 1; attackSlash = 2; }
  } else if (state === "downed") {
    downed = true;
    bobY = f === 1 ? 1 : 0;
  }

  ellipse(fx, 24, 41, downed ? 14 : 11, downed ? 3.5 : 3.0, P.SHD);

  if (downed) {
    // Broad slumped leopard facing viewer with outstretched front paws
    ellipse(body, 24, 34 + bobY, 12.2, 5.2, P.C1, { hi: P.C2, lo: P.C0 });
    ellipse(body, 24, 33 + bobY, 8.2, 3.6, P.C3, { hi: P.C4, lo: P.C1 });
    ellipse(body, 14, 39.5, 4.0, 1.8, P.C3);
    ellipse(body, 34, 39.5, 4.0, 1.8, P.C3);
    // Tail curled on left side
    line(body, 13, 35 + bobY, 9, 32 + bobY, P.C1, 2.8);
    drawFlameTailTip(body, 9, 32 + bobY, -0.5, true);
    // Resting head
    ellipse(body, 24, 35 + bobY, 7.2, 4.8, P.C2, { hi: P.C3, lo: P.C1 });
    ellipse(body, 24, 37.5 + bobY, 3.8, 2.1, P.C3);
    tri(body, 18, 32 + bobY, 15.5, 27 + bobY, 21.5, 31 + bobY, P.C1);
    tri(body, 30, 32 + bobY, 32.5, 27 + bobY, 26.5, 31 + bobY, P.C1);
    line(body, 19.5, 34.5 + bobY, 22, 34.5 + bobY, P.C0, 1.2);
    line(body, 26, 34.5 + bobY, 28.5, 34.5 + bobY, P.C0, 1.2);
    pset(body, 24, 36.5 + bobY, P.C0);
    drawSpiritWisp(fx, 35, 27 + bobY, true);
    applyOutline(body);
    return compositeLayers(fx, body);
  }

  const cx = 24;
  const cy = 27 + bobY + lungeY;

  // Tail peeking cleanly with spirit-flame brush tip
  line(body, cx + 6, cy + 1, cx + 11, cy - 5 + (f % 2), P.C1, 2.8);
  drawFlameTailTip(body, cx + 11, cy - 5 + (f % 2), 0.7, false);

  // Back wider legs
  line(body, cx - 7, cy + 3, cx - 8.5, 37 + legR, P.C0, 4.0);
  line(body, cx + 7, cy + 3, cx + 8.5, 37 + legL, P.C0, 4.0);

  // Broad muscular leopard torso & bronze mane
  ellipse(body, cx, cy + 1, 9.2, 6.8, P.C1, { hi: P.C2, lo: P.C0 });
  ellipse(body, cx, cy + 0.5, 7.6, 5.2, P.C3, { hi: P.C4, lo: P.C1 });
  ellipse(body, cx, cy + 4, 4.4, 3.2, P.C2);

  // Front legs & sturdy paws
  line(body, cx - 4.8, cy + 4, cx - 5.2, 39 + legL, P.C2, 3.8);
  ellipse(body, cx - 5.2, 40.5 + legL, 2.5, 1.6, P.C3);
  line(body, cx + 4.8, cy + 4, cx + 5.2, 39 + legR, P.C2, 3.8);
  ellipse(body, cx + 5.2, 40.5 + legR, 2.5, 1.6, P.C3);

  // Collar bell
  ellipse(body, cx, cy + 4.5, 2.0, 2.0, P.C4);
  pset(body, cx, cy + 3.6, P.C6);

  // Head
  const hy = cy - 6.5;
  tri(body, cx - 6.5, hy - 2, cx - 8, hy - 10.5, cx - 1, hy - 4, P.C1);
  line(body, cx - 6, hy - 3, cx - 6, hy - 7.5, P.C3, 1);
  tri(body, cx + 6.5, hy - 2, cx + 8, hy - 10.5, cx + 1, hy - 4, P.C1);
  line(body, cx + 6, hy - 3, cx + 6, hy - 7.5, P.C3, 1);

  ellipse(body, cx, hy, 7.2, 5.4, P.C2, { hi: P.C3, lo: P.C1 });
  ellipse(body, cx, hy + 2.0, 3.8, 2.5, P.C3, { hi: P.C4, lo: P.C1 });
  // Fierce slanted golden eyes
  line(body, cx - 4.2, hy - 1.2, cx - 2.2, hy - 0.6, P.C5, 1.2);
  pset(body, cx - 2.8, hy - 0.8, P.C6);
  line(body, cx + 4.2, hy - 1.2, cx + 2.2, hy - 0.6, P.C5, 1.2);
  pset(body, cx + 2.8, hy - 0.8, P.C6);
  // Forehead diamond crest
  pset(body, cx, hy - 3.6, P.C4); pset(body, cx, hy - 2.5, P.C5); pset(body, cx, hy - 4.6, P.C6);
  pset(body, cx, hy + 1.4, P.C0);
  if (state === "attack" && f === 1) {
    ellipse(body, cx, hy + 3.2, 2.3, 1.4, P.C0);
    pset(body, cx - 1.2, hy + 2.6, P.C6); pset(body, cx + 1.2, hy + 2.6, P.C6);
  }

  if (attackSlash === 1) {
    line(fx, cx - 11, hy + 9, cx + 11, hy + 14, P.SL2, 3.0);
    line(fx, cx - 9, hy + 9, cx + 10, hy + 13, P.SL, 1.6);
    line(fx, cx - 7, hy + 11, cx + 9, hy + 15, P.C6, 1.2);
  } else if (attackSlash === 2) {
    line(fx, cx - 8, hy + 11, cx + 9, hy + 14, P.SL2, 1.8);
  }

  drawSpiritWisp(fx, cx - 11, hy - 6 + (f % 2), false);
  applyOutline(body);
  return compositeLayers(fx, body);
}

function drawBackUp(state, f) {
  const body = makeBuf(FRAME_W, FRAME_H);
  const fx = makeBuf(FRAME_W, FRAME_H);
  const P = PALETTE;

  let bobY = 0, legL = 0, legR = 0, lungeY = 0, downed = false, attackSlash = 0;

  if (state === "idle") bobY = f === 1 ? 1 : 0;
  else if (state === "run") {
    bobY = [-1, -3, 0, -2][f % 4];
    legL = [2, -2, -1, 1][f % 4];
    legR = [-1, 1, 2, -2][f % 4];
  } else if (state === "attack") {
    if (f === 0) { bobY = 2; lungeY = 1; }
    else if (f === 1) { bobY = -2; lungeY = -3; attackSlash = 1; }
    else { bobY = 1; lungeY = -1; attackSlash = 2; }
  } else if (state === "downed") {
    downed = true;
    bobY = f === 1 ? 1 : 0;
  }

  ellipse(fx, 24, 41, downed ? 14 : 11, downed ? 3.5 : 3.0, P.SHD);

  if (downed) {
    ellipse(body, 24, 34 + bobY, 12.2, 5.2, P.C1, { hi: P.C2, lo: P.C0 });
    ellipse(body, 14, 39.5, 4.0, 1.8, P.C3);
    ellipse(body, 34, 39.5, 4.0, 1.8, P.C3);
    ellipse(body, 24, 33 + bobY, 7.2, 4.4, P.C0);
    tri(body, 18, 31 + bobY, 15.5, 26 + bobY, 21.5, 30 + bobY, P.C1);
    tri(body, 30, 31 + bobY, 32.5, 26 + bobY, 26.5, 30 + bobY, P.C1);
    line(body, 24, 36 + bobY, 28, 32 + bobY, P.C1, 3.0);
    drawFlameTailTip(body, 28, 32 + bobY, 0.5, true);
    drawSpiritWisp(fx, 13, 27 + bobY, true);
    applyOutline(body);
    return compositeLayers(fx, body);
  }

  const cx = 24;
  const cy = 27 + bobY + lungeY;

  line(body, cx - 5.4, cy + 4, cx - 5.8, 39.5 + legL, P.C1, 4.0);
  ellipse(body, cx - 5.8, 41 + legL, 2.5, 1.5, P.C3);
  line(body, cx + 5.4, cy + 4, cx + 5.8, 39.5 + legR, P.C1, 4.0);
  ellipse(body, cx + 5.8, 41 + legR, 2.5, 1.5, P.C3);

  // Broad muscular back torso
  ellipse(body, cx, cy + 1, 9.2, 6.8, P.C1, { hi: P.C2, lo: P.C0 });
  ellipse(body, cx, cy, 6.8, 4.8, P.C2);
  pset(body, cx, cy - 1, P.C4); pset(body, cx, cy + 1, P.C5); pset(body, cx, cy + 3, P.C4);
  pset(body, cx - 3.5, cy + 1.5, P.C0); pset(body, cx + 3.5, cy + 1.5, P.C0);

  // Head back
  const hy = cy - 6.5;
  tri(body, cx - 6.5, hy - 2, cx - 8, hy - 10.5, cx - 1, hy - 4, P.C1);
  tri(body, cx + 6.5, hy - 2, cx + 8, hy - 10.5, cx + 1, hy - 4, P.C1);
  ellipse(body, cx, hy, 7.2, 5.4, P.C1, { hi: P.C2, lo: P.C0 });
  ellipse(body, cx, hy - 1, 5.2, 3.4, P.C2);
  pset(body, cx, hy - 2.6, P.C4);

  // Spirit tail raised with flame tip
  const sway = (f % 2 === 0 ? -2 : 2);
  line(body, cx, cy + 5, cx + sway, cy - 1, P.C1, 3.2);
  line(body, cx + sway, cy - 1, cx + sway * 1.4, cy - 7, P.C2, 2.4);
  drawFlameTailTip(body, cx + sway * 1.4, cy - 7, sway > 0 ? 0.5 : -0.5, false);

  if (attackSlash === 1) {
    line(fx, cx - 11, hy - 6, cx + 11, hy - 9, P.SL2, 3.0);
    line(fx, cx - 9, hy - 7, cx + 9, hy - 9, P.SL, 1.5);
  }

  drawSpiritWisp(fx, cx + 11, hy - 6 + (f % 2), false);
  applyOutline(body);
  return compositeLayers(fx, body);
}

export function renderFrame(dir, state, frameIdx) {
  if (dir === "down") return drawFrontDown(state, frameIdx);
  if (dir === "up") return drawBackUp(state, frameIdx);
  if (dir === "right") return drawSideRight(state, frameIdx);
  if (dir === "left") return mirrorX(drawSideRight(state, frameIdx));
  throw new Error(`Unknown direction: ${dir}`);
}

export const ATTACH_GUIDE = {
  sect_nguthu_linh_tien: {
    attachTo: "both",
    casterParts: "whip swing arc & spirit tether command",
    companionParts: "3rd-beat beast bite flash & snap sparks at companion jaws",
  },
  sect_nguthu_phoc_sat: {
    attachTo: "companion",
    casterParts: "none (command cast pose only)",
    companionParts: "full pounce streak, claw rend & impact ring from companion to target point",
  },
  sect_nguthu_thua_thu: {
    attachTo: "both",
    casterParts: "dust trail & rider mount aura",
    companionParts: "run cycle carrying caster + wind streak ribbons",
  },
  sect_nguthu_ap_che: {
    attachTo: "companion",
    casterParts: "none",
    companionParts: "heavy guard-break crush ring (1 tile) centered on companion",
  },
  sect_nguthu_ho_chu: {
    attachTo: "both",
    casterParts: "protective spirit link tether back to caster",
    companionParts: "jade shield barrier wall standing between caster and attacker",
  },
  sect_nguthu_nhan_thu_hop_nhat: {
    attachTo: "caster",
    casterParts: "6s spirit-beast cloak, claws & 150° 3-tile slash arc on caster",
    companionParts: "companion merges visually into caster aura during buff",
  },
};
