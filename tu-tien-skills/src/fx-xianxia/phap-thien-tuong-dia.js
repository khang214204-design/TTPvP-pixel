// xianxia/phap-thien-tuong-dia — Pháp Thiên Tượng Địa / Minh Vương Pháp Tướng
// A TOWERING PHANTOM DHARMA AVATAR (~82px tall) rises behind the hero (drawBack):
// crowned/horned luminous spirit head with blazing white eyes, broad armored spectral shoulders,
// rotating radiant Halo behind the crown, and TWO COLOSSAL GLOWING SPECTRAL FISTS/ARMS that wind up
// high and SLAM DOWN onto the target, triggering ground shockwaves, jagged earth pillars & aura flames!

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
  sparkle,
  flare,
  clamp,
  smooth,
  ease,
  TAU,
  WHITE,
  READY,
} from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, drawInkSlash } from "./_xianxia-lib.js";

const TX = 114;
const SLAM = 0.68;
const D = 2.5;

export const meta = {
  name: "Pháp Thiên Tượng Địa",
  desc: "A towering 82px luminous Dharma Avatar rises behind the cultivator with a radiant crown halo and slams colossal spectral fists onto the target, erupting earth pillars and shockwaves.",
  tags: ["xianxia", "avatar", "body", "ultimate", "slam", "one-shot"],
  size: [280, 180],
  origin: [74, 152],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#240808", "#66140c", "#b82a12", "#f26018", "#ffa828", "#ffe87a", "#ffffff"],
    seed: 149,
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

/** Draw the towering ~82px ethereal Minh Vương / Cổ Thần Dharma Avatar with sacred mandala halo, spectral mist armor, winged pauldrons, celestial ribbons & sculpted deity helm! */
function drawAvatarTorso(p, cx, riseY, t, C, alpha) {
  if (alpha <= 0.02) return;
  const headY = -74 + riseY;
  const shY = -52 + riseY;

  // 1) Sacred Mandala Halo behind deity helm: crisp thin concentric rings + 8 rotating lotus-flame rays
  const haloR = 26;
  p.glow(cx, headY - 2, 38, C[3], 0.34 * alpha);
  p.ring(cx, headY - 2, haloR, 1.4, C[5], alpha * 0.92);
  p.ring(cx, headY - 2, haloR * 0.72, 1.0, WHITE, alpha * 0.85);
  for (let k = 0; k < 8; k++) {
    const a = t * 0.85 + (k * TAU) / 8;
    const ca = Math.cos(a), sa = Math.sin(a);
    const nx = -sa, ny = ca;
    const r0 = haloR * 0.74, r1 = haloR + 5.5;
    p.poly([
      [cx + ca * r0 - nx * 2.1, headY - 2 + sa * r0 - ny * 2.1],
      [cx + ca * r1, headY - 2 + sa * r1],
      [cx + ca * r0 + nx * 2.1, headY - 2 + sa * r0 + ny * 2.1],
    ], C[4], alpha * 0.85);
    p.line(cx + ca * r0, headY - 2 + sa * r0, cx + ca * r1, headY - 2 + sa * r1, WHITE, alpha * 0.9);
  }

  // 2) Two fluttering celestial silk ribbons (Tiên Đái) arcing behind the shoulders!
  for (const sgn of [-1, 1]) {
    const rPts = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      const rx = cx + sgn * (12 + Math.sin(u * 2.5) * 20 + u * 16);
      const ry = shY - 12 - Math.sin(u * Math.PI * 1.15) * 20 + u * 42 + Math.sin(t * 5.2 + u * 4 + sgn) * 3.0;
      rPts.push([rx, ry]);
    }
    p.polyline(rPts, DEEP_INK, alpha * 0.75);
    p.polyline(rPts.map(([x, y]) => [x, y - 1]), C[5], alpha * 0.88);
    p.polyline(rPts.slice(0, 7).map(([x, y]) => [x, y - 2]), C[6], alpha * 0.72);
    p.glow(rPts[4][0], rPts[4][1], 10, C[4], 0.2 * alpha);
  }

  // 3) Spectral Layered Armor Torso (deep shadowed core dissolving into rising feathered spirit mist)
  for (let i = -3; i <= 3; i++) {
    const mx = cx + i * 5.5;
    const my = shY + 34 + Math.abs(i) * 1.2 + Math.sin(t * 7 + i * 1.3) * 3;
    p.disc(mx, my, 9.5, i % 2 === 0 ? C[1] : C[2], (d) => (1 - d * d) * 0.24 * alpha);
    p.line(mx, shY + 38, mx + Math.sin(t * 8 + i) * 2, shY + 20 + (i & 1) * 4, C[4], 0.35 * alpha);
  }

  // Dark spectral body silhouette dissolving softly at waist
  const torsoOuter = [
    [cx - 24, shY],
    [cx + 24, shY],
    [cx + 16, shY + 26],
    [cx + 9, shY + 38],
    [cx, shY + 33],
    [cx - 9, shY + 38],
    [cx - 16, shY + 26],
  ];
  p.poly(torsoOuter, DEEP_INK, alpha * 0.92);
  p.poly([[cx - 21, shY + 2], [cx + 21, shY + 2], [cx + 14, shY + 24], [cx, shY + 31], [cx - 14, shY + 24]], C[0], alpha * 0.9);
  p.poly([[cx - 17, shY + 4], [cx + 17, shY + 4], [cx + 10, shY + 22], [cx, shY + 27], [cx - 10, shY + 22]], C[1], alpha * 0.85);
  // Crisp luminous rim lines & rib/collar armor etchings (lines + light, not flat fill!)
  p.polyline([[cx - 24, shY], [cx - 16, shY + 26], [cx - 9, shY + 38]], C[4], alpha * 0.85);
  p.polyline([[cx + 24, shY], [cx + 16, shY + 26], [cx + 9, shY + 38]], C[4], alpha * 0.85);
  p.line(cx - 22, shY + 1, cx - 7, shY + 5, C[5], alpha);
  p.line(cx + 22, shY + 1, cx + 7, shY + 5, C[5], alpha);
  for (const ry of [11, 17, 23]) {
    const hw = 15 - (ry - 11) * 0.35;
    p.line(cx - hw, shY + ry, cx - 6, shY + ry + 3, C[4], alpha * 0.9);
    p.line(cx + 6, shY + ry + 3, cx + hw, shY + ry, C[4], alpha * 0.9);
  }
  // Radiant Ancient Dharma Seal diamond on sternum
  p.poly([[cx, shY + 6], [cx + 5.5, shY + 14], [cx, shY + 22], [cx - 5.5, shY + 14]], DEEP_INK, alpha);
  p.polyline([[cx, shY + 6], [cx + 5.5, shY + 14], [cx, shY + 22], [cx - 5.5, shY + 14], [cx, shY + 6]], C[5], alpha);
  p.poly([[cx, shY + 10], [cx + 2.8, shY + 14], [cx, shY + 18], [cx - 2.8, shY + 14]], WHITE, alpha);
  p.glow(cx, shY + 14, 14, C[5], 0.32 * alpha);

  // 4) Winged armored pauldrons + left ethereal guard arm
  for (const sgn of [-1, 1]) {
    const sx = cx + sgn * 21;
    const plate = [
      [sx - sgn * 5, shY - 2],
      [sx + sgn * 7, shY - 12],
      [sx + sgn * 16, shY - 8],
      [sx + sgn * 11, shY + 2],
      [sx + sgn * 4, shY + 8],
      [sx - sgn * 4, shY + 5],
    ];
    p.poly(plate, DEEP_INK, alpha * 0.95);
    p.poly([
      [sx - sgn * 3, shY],
      [sx + sgn * 7, shY - 9],
      [sx + sgn * 13, shY - 6],
      [sx + sgn * 5, shY + 5],
    ], C[1], alpha * 0.9);
    // Razor bright outer rim
    p.polyline([plate[0], plate[1], plate[2], plate[3]], C[5], alpha);
    p.line(plate[1][0], plate[1][1], plate[2][0], plate[2][1], WHITE, alpha);
  }
  // Left ethereal guard sleeve & gauntleted fist raised beside shoulder
  const lElbX = cx - 32, lElbY = shY + 12;
  const lFistX = cx - 26, lFistY = shY - 4;
  p.beam(cx - 23, shY + 2, lElbX, lElbY, 7.5, DEEP_INK, alpha * 0.9);
  p.beam(cx - 23, shY + 2, lElbX, lElbY, 5.2, C[1], alpha * 0.85);
  p.line(cx - 24, shY - 1, lElbX - 2, lElbY - 2, C[5], alpha * 0.85);
  p.beam(lElbX, lElbY, lFistX, lFistY, 8.2, DEEP_INK, alpha * 0.9);
  p.beam(lElbX, lElbY, lFistX, lFistY, 5.6, C[1], alpha * 0.85);
  p.line(lElbX - 3, lElbY - 1, lFistX - 3, lFistY - 1, C[5], alpha * 0.9);
  p.poly([[lFistX - 5, lFistY - 5], [lFistX + 4, lFistY - 5], [lFistX + 5, lFistY + 2], [lFistX - 4, lFistY + 3]], DEEP_INK, alpha);
  p.line(lFistX - 5, lFistY - 5, lFistX + 4, lFistY - 5, C[6], alpha);
  p.line(lFistX - 4, lFistY - 2, lFistX + 3, lFistY - 2, C[4], alpha);

  // 5) Majestic chiselled Deity Head/Helm (angular face 9×14px + jaw guard, tall flame crown, blazing slit eyes!)
  const helmOuter = [
    [cx - 8.5, headY - 7],
    [cx, headY - 11],
    [cx + 8.5, headY - 7],
    [cx + 9.2, headY + 1],
    [cx + 5.2, headY + 9],
    [cx, headY + 12],
    [cx - 5.2, headY + 9],
    [cx - 9.2, headY + 1],
  ];
  p.poly(helmOuter, DEEP_INK, alpha);
  p.poly([
    [cx - 6.8, headY - 6],
    [cx, headY - 9],
    [cx + 6.8, headY - 6],
    [cx + 6.8, headY + 1],
    [cx + 3.8, headY + 7.5],
    [cx, headY + 9.5],
    [cx - 3.8, headY + 7.5],
    [cx - 6.8, headY + 1],
  ], C[1], alpha);
  // Crisp luminous brow guard, nose bridge & cheek armor rims
  p.polyline([[cx - 8.2, headY - 4], [cx, headY - 1.5], [cx + 8.2, headY - 4]], C[5], alpha);
  p.line(cx, headY - 8, cx, headY + 4, C[4], alpha * 0.9);
  p.polyline([[cx - 8.8, headY + 1], [cx - 5, headY + 8.8], [cx, headY + 11.4], [cx + 5, headY + 8.8], [cx + 8.8, headY + 1]], C[4], alpha * 0.9);

  // Tall tiered Daoist / Minh Vương Flame Crown & twin swept crown horns
  p.poly([[cx - 7.5, headY - 7], [cx - 14.5, headY - 20], [cx - 3.5, headY - 11]], DEEP_INK, alpha);
  p.polyline([[cx - 7.5, headY - 7], [cx - 14.5, headY - 20], [cx - 3.5, headY - 11]], C[5], alpha);
  p.poly([[cx + 7.5, headY - 7], [cx + 14.5, headY - 20], [cx + 3.5, headY - 11]], DEEP_INK, alpha);
  p.polyline([[cx + 7.5, headY - 7], [cx + 14.5, headY - 20], [cx + 3.5, headY - 11]], C[5], alpha);
  p.poly([[cx - 4.5, headY - 8.5], [cx - 1.5, headY - 17], [cx, headY - 25], [cx + 1.5, headY - 17], [cx + 4.5, headY - 8.5]], C[5], alpha);
  p.line(cx, headY - 25, cx, headY - 9, WHITE, alpha);
  p.px(cx, headY - 6, C[6]); // third-eye forehead seal

  // Fierce narrow V-slanted blazing white eyes with small trailing flame wisps
  for (const sgn of [-1, 1]) {
    const ex = cx + sgn * 3.8;
    const ey = headY - 0.5;
    p.line(ex - sgn * 2.2, ey + 0.8, ex + sgn * 2.5, ey - 1.2, WHITE, alpha);
    p.line(ex + sgn * 2.5, ey - 1.2, ex + sgn * 6.5, ey - 2.6 - Math.sin(t * 14 + sgn) * 0.8, C[5], alpha * 0.8);
    p.px(ex, ey, WHITE);
    p.glow(ex, ey, 5, WHITE, 0.45 * alpha);
  }
}

/** Draw a sweeping colossal spectral arm & sculpted angular armored gauntlet slamming down! */
function drawColossalFist(p, shX, shY, fx, fy, t, tx, C, alpha) {
  if (alpha <= 0.02) return;

  // Dramatic sweeping calligraphic motion arc hugging the gauntlet downswing path!
  if (t >= 0.46 && t <= SLAM + 0.16) {
    const swingU = ease.inQuad(clamp((t - 0.46) / (SLAM - 0.46)));
    const arcAge = t > SLAM ? clamp((t - SLAM) / 0.18) : 0;
    const aStart = -1.62;
    const aEnd = aStart + swingU * 1.88;
    drawInkSlash(p, tx - 56, -34, 62, 68, -0.06, aStart + arcAge * 1.15, aEnd, 18 * (1 - arcAge * 0.5), arcAge * 0.65, C, {
      inkCol: DEEP_INK,
      alpha: alpha * (1 - arcAge * 0.85),
      glowK: 0.55,
    });
  }

  // Natural arched elbow joint
  const midX = (shX + fx) * 0.5;
  const midY = Math.min(shY, fy) - 18;

  // Tapered ethereal armored sleeve/forearm (dark spectral core + glowing edge rims, angular bracer fins!)
  p.glowLine(shX, shY, midX, midY, 10, C[3], 0.22 * alpha);
  p.glowLine(midX, midY, fx, fy, 12, C[4], 0.28 * alpha);

  const drawSeg = (ax, ay, bx, by, w0, w1) => {
    const ang = Math.atan2(by - ay, bx - ax);
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const pts = [
      [ax - nx * w0, ay - ny * w0],
      [bx - nx * w1, by - ny * w1],
      [bx + nx * w1, by + ny * w1],
      [ax + nx * w0, ay + ny * w0],
    ];
    p.poly(pts, DEEP_INK, alpha * 0.94);
    const inPts = [
      [ax - nx * (w0 - 1.4), ay - ny * (w0 - 1.4)],
      [bx - nx * (w1 - 1.4), by - ny * (w1 - 1.4)],
      [bx + nx * (w1 - 1.4), by + ny * (w1 - 1.4)],
      [ax + nx * (w0 - 1.4), ay + ny * (w0 - 1.4)],
    ];
    p.poly(inPts, C[1], alpha * 0.9);
    // Glowing outer rims & dorsal highlight ridge
    p.line(pts[0][0], pts[0][1], pts[1][0], pts[1][1], C[5], alpha);
    p.line(pts[2][0], pts[2][1], pts[3][0], pts[3][1], C[4], alpha * 0.85);
    p.line(ax - nx * (w0 * 0.35), ay - ny * (w0 * 0.35), bx - nx * (w1 * 0.35), by - ny * (w1 * 0.35), WHITE, alpha * 0.72);
    return { nx, ny };
  };

  drawSeg(shX, shY, midX, midY, 6.0, 5.4);
  const fore = drawSeg(midX, midY, fx, fy, 5.6, 7.2);

  // Angular elbow & wrist bracer fins
  p.poly([
    [midX - 4, midY - 4],
    [midX + 2, midY - 10],
    [midX + 6, midY - 1],
    [midX - 2, midY + 4],
  ], DEEP_INK, alpha);
  p.polyline([[midX - 4, midY - 4], [midX + 2, midY - 10], [midX + 6, midY - 1]], C[5], alpha);
  const wx = fx - (fx - midX) * 0.28, wy = fy - (fy - midY) * 0.28;
  p.line(wx - fore.nx * 7.5, wy - fore.ny * 7.5, wx + fore.nx * 7.5, wy + fore.ny * 7.5, C[6], alpha);

  // Sculpted angular giant armored gauntlet fist (NOT a round lightbulb circle!)
  const gaunt = [
    [fx - 10.5, fy - 7.5],
    [fx + 10.5, fy - 7.5],
    [fx + 12.5, fy + 1.5],
    [fx + 9.5, fy + 9.5],
    [fx - 8.5, fy + 9.5],
    [fx - 12.5, fy + 2.5],
  ];
  p.poly(gaunt, DEEP_INK, alpha);
  p.poly([
    [fx - 9, fy - 6],
    [fx + 9, fy - 6],
    [fx + 10.8, fy + 1.2],
    [fx + 8, fy + 7.5],
    [fx - 7.2, fy + 7.5],
    [fx - 10.2, fy + 1.8],
  ], C[2], alpha);
  // Top armor cuff bevel + tucked thumb plate on left side
  p.poly([[fx - 9.5, fy - 6.5], [fx + 9.5, fy - 6.5], [fx + 8, fy - 1.5], [fx - 8, fy - 1.5]], C[4], alpha);
  p.poly([[fx - 12.8, fy + 1.2], [fx - 6.5, fy - 0.5], [fx - 5.2, fy + 5.8], [fx - 10.8, fy + 6.4]], C[3], alpha);
  p.line(fx - 12.8, fy + 1.2, fx - 6.5, fy - 0.5, C[6], alpha);

  // 4 crisp faceted knuckle/finger ridges facing downward
  for (let k = 0; k < 4; k++) {
    const kx = fx - 5.4 + k * 4.2;
    p.poly([
      [kx - 1.5, fy + 0.5],
      [kx + 1.5, fy + 0.5],
      [kx + 1.8, fy + 7.8],
      [kx - 1.2, fy + 7.8],
    ], k === 1 || k === 2 ? C[5] : C[4], alpha);
    p.line(kx - 1.2, fy + 7.6, kx + 1.6, fy + 7.6, WHITE, alpha);
    p.px(kx, fy + 1.6, C[6]);
  }
  // Restrained glowing aura framing the gauntlet
  p.polyline([[fx - 10.5, fy - 7.5], [fx + 10.5, fy - 7.5], [fx + 12.5, fy + 1.5], [fx + 9.5, fy + 9.5]], C[5], alpha * 0.9);
  p.glow(fx, fy + 2, 18, C[4], 0.42 * alpha);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  // 5 jagged earth/spirit pillars erupting around the target on slam!
  const pillars = [
    { x: tx - 34, h: 28, w: 7, lean: -5, far: true },
    { x: tx - 14, h: 42, w: 9, lean: -2, far: true },
    { x: tx + 18, h: 38, w: 8, lean: 3, far: true },
    { x: tx + 36, h: 24, w: 6, lean: 6, far: false },
    { x: tx - 4, h: 34, w: 8, lean: 1, far: false },
  ];

  let t = 0;
  let slamDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const avatarAlpha = smooth(0, 0.24, t) * (1 - smooth(1.65, D - 0.05, t));
    const riseY = (1 - ease.outBack(clamp(t / 0.34))) * 24;

    // Towering Dharma Avatar rises behind hero on drawBack!
    if (far && avatarAlpha > 0.02) {
      drawAvatarTorso(p, 8, riseY, t, C, avatarAlpha);
      // Soft rising golden-crimson flame aura wisps around hero base (feathered alpha, no flat brown circles!)
      for (let k = -2; k <= 2; k++) {
        const fx = 8 + k * 10;
        const fh = 18 + Math.sin(t * 14 + k * 2.1) * 6;
        p.disc(fx, -fh * 0.45, 9, C[4], (d) => (1 - d * d) * 0.24 * avatarAlpha);
        p.line(fx, -2, fx + Math.sin(t * 12 + k) * 2, -fh, C[5], 0.45 * avatarAlpha);
      }
    }

    // Erupting jagged earth/spirit pillars around target on SLAM!
    if (t >= SLAM) {
      const since = t - SLAM;
      const pFade = 1 - smooth(1.05, D - SLAM - 0.05, since);
      const grow = ease.outBack(clamp(since / 0.16));
      if (pFade > 0.02) {
        for (const pl of pillars) {
          if (pl.far !== far) continue;
          crystal(p, pl.x, 1, pl.h * grow, pl.w, pl.lean, [C[0], C[1], C[2], C[4], C[5], C[6], WHITE], {
            a: pFade,
            white: since < 0.2 ? 1 - since / 0.2 : 0,
            glint: since < 0.35,
          });
        }
      }
      // Expanding earth shockwaves
      if (since < 0.72) {
        const u = since / 0.72;
        const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
        band(p, tx, 0, 14 + ease.outExpo(u) * 72, 0.22, 5.5 * (1 - u), (1 - u), [WHITE, C[6], C[5], C[3]], keep, u < 0.25);
        if (u > 0.12) {
          const u2 = clamp((u - 0.12) / 0.8);
          band(p, tx, 0, 10 + ease.outQuad(u2) * 50, 0.22, 3.2 * (1 - u2), (1 - u2) * 0.8, [C[6], C[4], C[2]], keep, false);
        }
      }
    }

    if (far) return;

    // ---- FRONT LAYER: Colossal Spectral Avatar Fist winding up & SLAMMING onto target! ----
    if (avatarAlpha > 0.02) {
      let fx = 36;
      let fy = -82;
      if (t < 0.46) {
        const u = ease.outQuad(clamp(t / 0.46));
        fx = 32 + u * 26;
        fy = -58 - u * 44;
      } else if (t < SLAM) {
        const u = ease.inQuad((t - 0.46) / (SLAM - 0.46));
        fx = 58 + u * (tx - 58);
        fy = -102 + u * 88;
      } else {
        const since = t - SLAM;
        const recoil = Math.min(1, since / 0.22);
        fx = tx;
        fy = -14 + Math.sin(recoil * Math.PI) * 3;
      }
      drawColossalFist(p, 30, -46 + riseY, fx, fy, t, tx, C, avatarAlpha);
    }

    if (t >= SLAM && t < SLAM + 0.26) {
      const u = (t - SLAM) / 0.26;
      flare(p, tx, -14, 54 * (1 - u * 0.6), (1 - u), [WHITE, C[6], C[5], C[3]]);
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
        lights.add(tx, -12, 88, WHITE, 1.3, 0.42);
        for (let k = 0; k < 30; k++) {
          const a = R.range(-Math.PI, 0);
          const sp = R.range(70, 235);
          ps.spawn(P.SPARK, tx + R.range(-16, 16), -4, Math.cos(a) * sp, Math.sin(a) * sp - 35, R.range(0.22, 0.56));
        }
        for (let k = 0; k < 14; k++) {
          bits.add({
            kind: B.CHUNK,
            x: tx + R.range(-20, 20),
            y: -2,
            vx: R.range(-150, 150),
            vy: R.range(-190, -60),
            a: R.range(0, TAU),
            va: R.range(-10, 10),
            s: R.range(1.8, 3.2),
            c: C[2],
            life: R.range(0.55, 1.05),
            bounce: 0.35,
          });
        }
        for (let k = 0; k < 12; k++) {
          ps.spawn(P.DUST, tx + R.range(-22, 22), -2, R.range(-110, 110), R.range(-38, -8), R.range(0.4, 0.78), C[3], R.range(5, 9));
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
