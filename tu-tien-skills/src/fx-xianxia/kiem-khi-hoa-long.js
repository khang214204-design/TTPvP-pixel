// xianxia/kiem-khi-hoa-long — Thanh Long Kiếm Khí / Viêm Long Giáng Thế / Lôi Long
// An unmistakable, sinuous Eastern Celestial Dragon sweeping from the hero along a cresting S-curve
// through the target (horned dragon head, glowing eyes, swept antlers, flowing whiskers, scaly articulated body
// with dark ink contour + luminous dorsal spine ridge + translucent cloud-mist puffs), then coiling upward around target!

import {
  Particles,
  Lights,
  P,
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
import { DEEP_INK } from "./_xianxia-lib.js";

const TX = 112;
const HIT = 0.52;
const D = 2.15;

export const meta = {
  name: "Kiếm Khí Hóa Long",
  desc: "A sinuous Eastern Celestial Dragon with horned head, antlers, flowing whiskers, scaly spine and spirit-cloud puffs sweeps from the caster through the target and coils skyward.",
  tags: ["xianxia", "dragon", "sword", "elemental", "one-shot"],
  size: [272, 176],
  origin: [64, 148],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#051a14", "#0c4a38", "#168a68", "#2fd49c", "#8efad4", "#e6fff6", "#ffffff"],
    seed: 23,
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

/** Path of the Eastern Dragon: sweeps forward in an S-wave from hero (18,-26) through target (tx,-26), then coils skyward! */
function dragonPos(s, tx) {
  if (s <= 1.0) {
    // Sweeping horizontal S-curve cresting upward then diving into target
    const x = 16 + s * (tx - 10);
    const y = -28 - Math.sin(s * Math.PI * 1.65) * 26 - s * 4;
    return [x, y];
  }
  // Vertical ascending spiral coiling around the target!
  const u = s - 1.0; // 0 .. 1.6
  const ang = u * TAU * 1.15;
  const rad = 24 * Math.max(0.25, 1 - u * 0.42);
  const x = tx + Math.cos(ang) * rad;
  const y = -26 - u * 66 + Math.sin(ang) * 7;
  return [x, y];
}

function drawDragonHead(p, x, y, ang, C, alpha) {
  const ca = Math.cos(ang);
  const sa = Math.sin(ang);
  const nx = -sa;
  const ny = ca;
  const pt = (a, b) => [x + ca * a + nx * b, y + sa * a + ny * b];

  // Sweeping flame/spirit mane tendrils curving backward (-155° to -180°)
  for (const [my, ml, col] of [[-5.2, 17, C[5]], [-2.4, 21, C[6]], [0.5, 19, C[4]], [3.4, 15, C[3]]]) {
    const mPts = [
      pt(-4, my * 0.7),
      pt(-4 - ml * 0.48, my * 1.15 - 1.2),
      pt(-4 - ml, my * 1.38 + (my < 0 ? -0.8 : 0.8)),
    ];
    p.polyline(mPts, DEEP_INK, alpha * 0.85);
    p.polyline(mPts.map(([px, py]) => [px - nx * 0.6, py - ny * 0.6]), col, alpha * 0.95);
  }

  // Swept-back majestic branching stag antlers curving gracefully behind the crown
  const antlerTop = [pt(-3, -4.5), pt(-9, -8.5), pt(-17, -10.5), pt(-23, -10)];
  const antlerTopFork = [pt(-10, -8.8), pt(-14, -14.5)];
  const antlerBot = [pt(-4, 2.5), pt(-10, 6.2), pt(-17, 7.8)];
  const antlerBotFork = [pt(-11, 6.6), pt(-15, 11.2)];
  p.polyline(antlerBot, C[4], alpha * 0.88);
  p.polyline(antlerBotFork, C[5], alpha * 0.85);
  p.polyline(antlerTop, C[6], alpha);
  p.polyline(antlerTopFork, WHITE, alpha);
  p.line(antlerTop[1][0], antlerTop[1][1], antlerTop[2][0], antlerTop[2][1], WHITE, alpha);

  // Dark DEEP_INK outer silhouette: elongated upturned snout, sculpted brow ridge, shorter fierce jaw
  const skullOuter = [
    pt(18, -3.5),
    pt(15, -5.8),
    pt(10, -4.5),
    pt(5, -7.8),
    pt(-2, -7.4),
    pt(-7.5, -5.5),
    pt(-8.5, 0),
    pt(-6.5, 5.5),
    pt(2, 6.2),
    pt(11.5, 4.6),
    pt(12.2, 2.6),
    pt(6.5, 1.4),
    pt(13.5, 0.2),
    pt(17.2, -1.2),
  ];
  p.poly(skullOuter, DEEP_INK, alpha);

  // Upper snout: rich C[2]/C[3] midtones, bright C[5] brow crest, restrained 1px WHITE nose ridge
  p.poly([pt(16.8, -2.8), pt(14.5, -4.8), pt(9.5, -3.6), pt(4.6, -6.5), pt(-1.8, -6.2), pt(-6.2, -4.5), pt(-6.5, -0.5), pt(12.5, -0.6)], C[2], alpha);
  p.poly([pt(15.6, -2.5), pt(13.6, -4.1), pt(9, -3.1), pt(4.5, -5.6), pt(-1.5, -5.2), pt(-4, -2.2), pt(12, -1.2)], C[3], alpha);
  // Bright brow crest
  p.polyline([pt(7.2, -3.6), pt(4.4, -6.2), pt(-1.2, -5.8), pt(-5, -4.2)], C[5], alpha);
  // 1px WHITE highlight ONLY on upper nose ridge & upturned snout tip
  p.line(pt(16.8, -3.2)[0], pt(16.8, -3.2)[1], pt(14.4, -5.1)[0], pt(14.4, -5.1)[1], WHITE, alpha);
  p.line(pt(14.4, -5.1)[0], pt(14.4, -5.1)[1], pt(10, -4.0)[0], pt(10, -4.0)[1], WHITE, alpha);

  // Shorter darker lower jaw (C[1]/C[2])
  p.poly([pt(10.6, 3.8), pt(2.2, 5.1), pt(-5.4, 4.4), pt(-5.8, 1.4), pt(5.8, 1.8), pt(10.4, 2.8)], C[1], alpha);
  p.line(pt(10.4, 3.9)[0], pt(10.4, 3.9)[1], pt(1.5, 4.9)[0], pt(1.5, 4.9)[1], C[2], alpha);

  // Crisp 1px WHITE fangs & small glowing energy pearl/flame at mouth
  p.px(pt(12.6, 0.2)[0], pt(12.6, 0.2)[1], WHITE);
  p.px(pt(12.2, 1.0)[0], pt(12.2, 1.0)[1], WHITE);
  p.px(pt(9.6, 2.6)[0], pt(9.6, 2.6)[1], WHITE);
  p.px(pt(9.8, 1.8)[0], pt(9.8, 1.8)[1], WHITE);
  const [px0, py0] = pt(10, 1);
  p.circle(px0, py0, 1.4, C[6], alpha * 0.92);
  p.px(px0, py0, WHITE);
  p.glow(px0, py0, 7, C[5], 0.35 * alpha);

  // Single fierce slanted almond eye (DEEP_INK socket, 2px WHITE/C[6] iris, subtle glow)
  const [ex, ey] = pt(3.5, -3);
  p.poly([pt(6, -2.5), pt(3.5, -4.1), pt(1, -3.2), pt(3.6, -1.9)], DEEP_INK, alpha);
  p.px(ex, ey, WHITE);
  p.px(pt(4.5, -2.9)[0], pt(4.5, -2.9)[1], C[6]);
  p.glow(ex, ey, 6, WHITE, 0.42 * alpha);

  // Two long sinuous S-curve Eastern whiskers flowing smoothly backward from snout sides
  for (const sgn of [-1, 1]) {
    const wPts = [];
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      const along = 13 - u * 28;
      const wave = sgn * (2.4 + u * 6.8 + Math.sin(u * 6.2 + (sgn > 0 ? 0.8 : 0)) * 2.6);
      wPts.push(pt(along, wave));
    }
    p.polyline(wPts, sgn < 0 ? WHITE : C[6], alpha * 0.9);
  }

  // Restrained overall head glow so facial details stay crisp
  p.glow(x, y, 16, C[4], 0.28 * alpha);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();

  let t = 0;
  let hitDone = false;
  let burst2Done = false;
  let trailAccum = 0;

  function drawDragon(p, far) {
    if (t >= D) return;
    const headS = ease.outQuad(clamp(t / 1.55)) * 2.35;
    const bodyLenS = 0.88;
    const fade = 1 - smooth(1.58, D - 0.04, t);
    if (fade <= 0.02) return;

    // Ground shock rings at impact
    if (t >= HIT && t < HIT + 0.65) {
      const u = (t - HIT) / 0.65;
      const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
      band(p, tx, 0, 12 + ease.outExpo(u) * 52, 0.22, 4 * (1 - u), (1 - u) * 0.9, [WHITE, C[6], C[4], C[2]], keep, u < 0.25);
    }

    // Build sleek continuous tapering Eastern dragon body (24 segments)
    const SEGS = 24;
    const nodes = [];
    for (let i = 0; i <= SEGS; i++) {
      const frac = i / SEGS;
      const s = headS - (1 - frac) * bodyLenS;
      if (s < 0 || s > 2.45) continue;
      const isFar = s > 1.0 && Math.sin((s - 1.0) * TAU * 1.15) < 0;
      const [x, y] = dragonPos(s, tx);
      const [x2, y2] = dragonPos(s + 0.03, tx);
      const ang = Math.atan2(y2 - y, x2 - x);
      const txv = Math.cos(ang), tyv = Math.sin(ang);
      const r = (1.0 + Math.pow(frac, 0.72) * 4.4) * (0.55 + 0.45 * fade);
      nodes.push({ x, y, tx: txv, ty: tyv, nx: -tyv, ny: txv, r, frac, isFar, i });
    }

    // Pass 1: Continuous DEEP_INK outer contour + feathered soft spirit cloud wisps
    for (let k = 1; k < nodes.length; k++) {
      const a = nodes[k - 1], b = nodes[k];
      if (b.isFar !== far) continue;
      if (k % 5 === 1) {
        p.disc(b.x + b.nx * (b.r + 3.2), b.y + b.ny * (b.r + 3.2), b.r * 1.5 + 2.5, C[4], (d) => (1 - d * d) * 0.2 * fade);
      }
      p.beam(a.x, a.y, b.x, b.y, b.r * 2 + 2.2, DEEP_INK, fade);
    }
    // Pass 2: Shaded belly (C[1]/C[2]) -> main body (C[3]/C[4]) -> upper dorsal sheen (C[5]/C[6])
    for (let k = 1; k < nodes.length; k++) {
      const a = nodes[k - 1], b = nodes[k];
      if (b.isFar !== far) continue;
      // Shaded lower belly base
      p.beam(a.x, a.y, b.x, b.y, b.r * 2.0, b.isFar ? C[1] : C[2], fade);
      // Main body shifted slightly toward dorsal side
      p.beam(
        a.x - a.nx * a.r * 0.14,
        a.y - a.ny * a.r * 0.14,
        b.x - b.nx * b.r * 0.14,
        b.y - b.ny * b.r * 0.14,
        b.r * 1.55,
        b.isFar ? C[3] : C[4],
        fade
      );
      // Upper dorsal scale sheen
      p.beam(
        a.x - a.nx * a.r * 0.42,
        a.y - a.ny * a.r * 0.42,
        b.x - b.nx * b.r * 0.42,
        b.y - b.ny * b.r * 0.42,
        b.r * 0.72,
        b.isFar ? C[5] : C[6],
        fade
      );
      // Swept-back serrated dorsal fin blades (~45° backward along body tangent) every 3rd segment
      if (k % 3 === 0 && b.frac > 0.12 && b.frac < 0.94) {
        const bx = b.x - b.nx * b.r * 0.55;
        const by = b.y - b.ny * b.r * 0.55;
        const finTipX = b.x - b.tx * 4.5 - b.nx * (b.r + 3.2);
        const finTipY = b.y - b.ty * 4.5 - b.ny * (b.r + 3.2);
        const finBase2X = b.x - b.tx * 2.6 - b.nx * b.r * 0.4;
        const finBase2Y = b.y - b.ty * 2.6 - b.ny * b.r * 0.4;
        p.poly([[bx, by], [finTipX, finTipY], [finBase2X, finBase2Y]], b.isFar ? C[4] : C[5], fade * 0.95);
        p.line(bx, by, finTipX, finTipY, WHITE, fade * 0.9);
      }
      // Continuous 1px glowing dorsal spine ridge
      p.line(
        a.x - a.nx * a.r * 0.55,
        a.y - a.ny * a.r * 0.55,
        b.x - b.nx * b.r * 0.55,
        b.y - b.ny * b.r * 0.55,
        b.isFar ? C[6] : WHITE,
        fade * 0.92
      );
      if (k % 6 === 0) p.glow(b.x, b.y, b.r * 2.2, C[4], 0.18 * fade);
    }

    // Draw majestic dragon head on the right layer
    if (headS >= 0.02 && headS <= 2.38) {
      const headFar = headS > 1.0 && Math.sin((headS - 1.0) * TAU * 1.15) < 0;
      if (headFar === far) {
        const [hx, hy] = dragonPos(headS, tx);
        const [hx2, hy2] = dragonPos(headS + 0.03, tx);
        drawDragonHead(p, hx, hy, Math.atan2(hy2 - hy, hx2 - hx), C, fade);
      }
    }

    if (!far) {
      if (t >= HIT && t < HIT + 0.24) {
        const u = (t - HIT) / 0.24;
        flare(p, tx, -26, 38 * (1 - u * 0.6), (1 - u) * 0.9, [WHITE, C[6], C[5], C[3]]);
      }
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      const headS = ease.outQuad(clamp(t / 1.55)) * 2.35;
      trailAccum += dt;
      if (t < 1.55 && trailAccum >= 0.035) {
        trailAccum = 0;
        const [hx, hy] = dragonPos(headS, tx);
        ps.spawn(P.MOTE, hx + R.range(-5, 5), hy + R.range(-5, 5), R.range(-30, 15), R.range(-30, 10), R.range(0.25, 0.5), C[5]);
        if (R.chance(0.55)) ps.spawn(P.STAR, hx + R.range(-8, 8), hy + R.range(-8, 8), R.range(-10, 10), R.range(-20, -5), 0.3, WHITE);
      }
      if (!hitDone && t >= HIT) {
        hitDone = true;
        lights.add(tx, -24, 64, WHITE, 1.05, 0.34);
        for (let k = 0; k < 22; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(60, 195);
          ps.spawn(P.SPARK, tx, -26, Math.cos(a) * sp, Math.sin(a) * sp - 25, R.range(0.2, 0.5));
        }
      }
      if (!burst2Done && t >= 0.88) {
        burst2Done = true;
        lights.add(tx, -46, 52, C[5], 0.85, 0.32);
        for (let k = 0; k < 14; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(45, 145);
          ps.spawn(P.SPARK, tx + R.range(-8, 8), -44, Math.cos(a) * sp, Math.sin(a) * sp - 35, R.range(0.2, 0.45));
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
