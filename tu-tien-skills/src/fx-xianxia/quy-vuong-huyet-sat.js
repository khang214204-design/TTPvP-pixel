// xianxia/quy-vuong-huyet-sat — Quỷ Vương Thủy Mặc Huyết Sát / Huyết Hải Tu La
// Signature Eastern Ink-Wash + Blood-Crimson Demon artistry (Quỷ Vương Tông):
// - 3 jagged, sweeping calligraphic black-ink brush slashes (thick pitch-black ink body + blazing crimson-scarlet
//   aura + razor white leading edge + flung black/red ink droplets) cross-cutting the target in rapid succession.
// - Beneath the target (drawBack/draw): a Blooming Crimson-Black Blood Lotus unfolds with rising ink-smoke tendrils
//   and a glaring demonic vertical-slit blood eye / dark eclipse flash at peak climax!

import {
  Particles,
  Bits,
  Lights,
  P,
  B,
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
import { drawInkSlash, drawLotus, DEEP_INK } from "./_xianxia-lib.js";

const TX = 86;
const S1 = 0.04;
const S2 = 0.2;
const S3 = 0.42;
const D = 2.15;

export const meta = {
  name: "Quỷ Vương Huyết Sát",
  desc: "Three rapid calligraphic black-ink and crimson demon slashes cross-cutting the target over a blooming blood-ink lotus and a glaring vertical-slit demonic eclipse.",
  tags: ["xianxia", "demon", "ink", "blood", "slash", "one-shot"],
  size: [256, 168],
  origin: [64, 142],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#120306", "#3d0812", "#7a1020", "#c21e32", "#f24850", "#ffa6aa", "#ffffff"],
    seed: 91,
  },
};

const GUARD = { ...READY, weapon: "greatsword", fx: 12, fy: -20, sa: -0.75 };
const WIND = { ...GUARD, x: -6, crouch: 5, lean: -4, fx: -8, fy: -35, sa: -2.6, bx: 9, by: -24, armsFront: true };
const CUT1 = { ...GUARD, x: 14, crouch: 3, lean: 5, fx: 21, fy: -23, sa: 0.62, bx: -8, by: -24, ffx: 13, fbx: -10, toeB: true, ghost: 1 };
const CUT2 = { ...GUARD, x: 18, crouch: 2, lean: -2, fx: 18, fy: -36, sa: -1.4, bx: -7, by: -22, ffx: 12, fbx: -9, ghost: 1 };
const CUT3 = { ...GUARD, x: 24, crouch: 6, lean: 6, fx: 22, fy: -19, sa: 0.72, bx: -9, by: -25, two: true, ffx: 14, fbx: -11, toeB: true, ghost: 1 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.36, GUARD],
    [-0.12, WIND],
    [S1, CUT1, "snap"],
    [S2, CUT2, "snap"],
    [S3, CUT3, "snap"],
    [1.05, { ...CUT3, crouch: 4, lean: 3 }],
    [1.65, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: S1 + 0.04, stop: 0.06, shake: 0.14, amp: 2, push: 2.0, straw: 12, skin: "red" },
    { t: S2 + 0.04, stop: 0.07, shake: 0.16, amp: 2, push: -1.8, straw: 14, skin: "red" },
    { t: S3 + 0.05, stop: 0.16, shake: 0.34, amp: 3, push: 3.4, straw: 28, skin: "shadow" },
    { t: 1.8, push: 0, straw: 0, flash: 0, skin: null },
  ],
  dust: [{ t: S1, x: 12, n: 6, dir: 1 }, { t: S3, x: 24, n: 8, dir: 1 }],
};

/** Glaring demonic eclipse + vertical slit crimson eye behind/above target on climax slash! */
function drawDemonEye(p, cx, cy, open, C, alpha) {
  if (open <= 0.02 || alpha <= 0.02) return;
  const rx = 20 * open;
  const ry = 10 * open;
  // Dark ink eclipse halo + crimson corona
  p.glow(cx, cy, 28 * open, C[3], 0.75 * alpha);
  p.circle(cx, cy, 15 * open, DEEP_INK, alpha * 0.92);
  p.ring(cx, cy, 16 * open, 2.0, C[4], alpha);
  p.ring(cx, cy, 17.5 * open, 1.0, C[5], alpha * 0.7);
  // Almond-shaped fiery crimson eye sclera
  p.ellipse(cx, cy, rx * 0.72, ry * 0.56, C[4], alpha);
  p.ellipse(cx, cy, rx * 0.52, ry * 0.4, C[5], alpha);
  // Razor vertical black slit pupil with blinding white glint
  p.ellipse(cx, cy, Math.max(1.2, 2.2 * open), ry * 0.52, DEEP_INK, alpha);
  p.line(cx, cy - ry * 0.45, cx, cy + ry * 0.45, DEEP_INK, alpha);
  p.px(cx - 2 * open, cy - 1.5 * open, WHITE);
  sparkle(p, cx, cy, 6 * open, WHITE, C[4], 0.7 * alpha);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[2]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();

  const slashes = [
    { t0: S1, cx: tx - 8, cy: -26, rx: 38, ry: 22, rot: -0.45, a0: -2.4, a1: 0.7, w: 12, hitDone: false },
    { t0: S2, cx: tx - 4, cy: -28, rx: 40, ry: 24, rot: 0.52, a0: 2.35, a1: -0.8, w: 13, hitDone: false },
    { t0: S3, cx: tx, cy: -26, rx: 48, ry: 28, rot: -0.18, a0: -2.6, a1: 0.95, w: 16, hitDone: false },
  ];

  // Rising ink-smoke wisps from the Blood Lotus
  const wisps = [];
  for (let i = 0; i < 8; i++) {
    wisps.push({ xOff: R.range(-26, 26), phase: R.range(0, TAU), speed: R.range(18, 34), rad: R.range(5, 9) });
  }

  let t = 0;

  function drawLayer(p, far) {
    if (t >= D) return;

    // Blooming Crimson-Black Blood Lotus beneath the target!
    const lotusFade = smooth(0.06, 0.25, t) * (1 - smooth(1.55, D - 0.05, t));
    if (lotusFade > 0.02) {
      const open = ease.outBack(clamp((t - 0.06) / 0.42));
      drawLotus(p, tx, 2, 42, 0.25, open, t * 0.65, C, far, lotusFade, { darkInk: true });
    }

    // Demonic Eclipse Eye opening behind/above target on climax slash S3!
    if (far && t >= S3 && t < 1.85) {
      const u = t - S3;
      const open = ease.outBack(clamp(u / 0.22)) * (1 - smooth(0.95, 1.4, u));
      drawDemonEye(p, tx, -68, open, C, 1 - smooth(1.0, 1.4, u));
      // Rising translucent black-ink smoke tendrils
      for (const w of wisps) {
        const lift = (u * w.speed) % 48;
        const wx = tx + w.xOff + Math.sin(t * 4 + w.phase) * 5;
        const wy = -4 - lift;
        const wa = (1 - lift / 48) * (1 - smooth(0.95, 1.4, u)) * 0.42;
        p.disc(wx, wy, w.rad * (1 - lift / 70), DEEP_INK, wa);
        p.disc(wx, wy - 2, w.rad * 0.5, C[3], wa * 0.65);
      }
    }

    // Shock ring on climax 3rd slash
    if (t >= S3 + 0.04 && t < S3 + 0.65) {
      const u = (t - S3 - 0.04) / 0.61;
      const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
      band(p, tx, 0, 14 + ease.outExpo(u) * 58, 0.22, 4.5 * (1 - u), (1 - u), [WHITE, C[5], C[3], DEEP_INK], keep, u < 0.25);
    }

    if (far) return;

    // ---- FRONT LAYER: 3 Rapid Calligraphic Black-Ink + Crimson Demon Slashes ----
    for (const s of slashes) {
      const u = t - s.t0;
      if (u < 0 || u > 0.68) continue;
      const sweep = ease.outExpo(clamp(u / 0.12));
      const tail = smooth(0.14, 0.65, u);
      const age = clamp(u / 0.66);
      const span = s.a1 - s.a0;
      const curA0 = s.a0 + span * tail;
      const curA1 = s.a0 + span * sweep;
      drawInkSlash(p, s.cx, s.cy, s.rx, s.ry, s.rot, curA0, curA1, s.w * (1 - tail * 0.4), age, C, {
        inkCol: DEEP_INK,
        alpha: 1 - tail * 0.7,
        glowK: 0.7,
      });
    }

    if (t >= S3 + 0.04 && t < S3 + 0.26) {
      const u = (t - S3 - 0.04) / 0.22;
      flare(p, tx, -26, 46 * (1 - u * 0.6), (1 - u) * 0.95, [WHITE, C[5], C[4], C[2]]);
    }

    bits.draw(p);
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      for (let i = 0; i < slashes.length; i++) {
        const s = slashes[i];
        if (!s.hitDone && t >= s.t0 + 0.04) {
          s.hitDone = true;
          const big = i === 2;
          lights.add(tx, -26, big ? 68 : 36, big ? WHITE : C[4], big ? 1.1 : 0.7, big ? 0.34 : 0.2);
          // Flung black-ink & crimson blood droplets!
          const nDrops = big ? 18 : 8;
          for (let k = 0; k < nDrops; k++) {
            bits.add({
              kind: B.DRIP,
              x: tx + R.range(-8, 8),
              y: -26 + R.range(-10, 10),
              vx: R.range(-110, 175),
              vy: R.range(-155, -25),
              s: R.range(1.2, 2.5),
              c: R.chance(0.5) ? DEEP_INK : C[3],
              life: R.range(0.35, 0.75),
              bounce: 0.2,
            });
          }
          for (let k = 0; k < (big ? 22 : 10); k++) {
            const a = R.range(0, TAU);
            const sp = R.range(60, big ? 210 : 140);
            ps.spawn(P.SPARK, tx, -26, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.18, 0.45));
          }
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
