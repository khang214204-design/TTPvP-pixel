// xianxia/bat-quai-dao-phu — Thái Cực Bát Quái Trận & Ngự Phù
// Pure Eastern Daoist talisman & formation artistry (ZERO sci-fi!):
// - 3D perspective rotating Yin-Yang Taiji emblem ringed by 8 authentic Bagua Trigrams on the floor.
// - 6 crisp pixel-art Daoist Paper Talismans (golden parchment + vermilion calligraphy) orbiting mid-air,
//   flaring bright sequentially and firing converging golden rune rays & sealing rings to bind the target!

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
import { drawTaijiBagua, drawTalisman } from "./_xianxia-lib.js";

const TX = 114;
const SEAL_HIT = 0.68;
const D = 2.35;

export const meta = {
  name: "Thái Cực Bát Quái Đạo Phù",
  desc: "A spinning 3D Yin-Yang Taiji and 8 Bagua Trigram formation under the target as 6 Daoist paper talismans orbit, ignite, and fire converging rune rays and sealing rings.",
  tags: ["xianxia", "talisman", "formation", "bagua", "daoist", "one-shot"],
  size: [272, 168],
  origin: [68, 142],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  options: {
    palette: ["#241604", "#5c3a0a", "#a36c14", "#e6a824", "#ffdc54", "#fff6b8", "#ffffff"],
    seed: 51,
  },
};

const GUARD = { ...READY, weapon: "handle", fx: 12, fy: -22, sa: -0.6 };
const BRUSH = { ...GUARD, crouch: 2, lean: -2, fx: 5, fy: -34, bx: 12, by: -26, sa: -1.35 };
const CAST = { ...GUARD, crouch: 4, lean: 4, fx: 20, fy: -27, bx: -6, by: -22, sa: 0.15, ffx: 11, fbx: -8 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.36, GUARD],
    [-0.1, BRUSH],
    [0.24, CAST, "snap"],
    [1.35, { ...CAST, crouch: 2, lean: 2 }],
    [1.95, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: SEAL_HIT, stop: 0.12, shake: 0.22, amp: 2, push: 1.8, straw: 14, skin: "holy" },
    { t: 1.05, stop: 0.05, shake: 0.14, amp: 2, push: -1.4, straw: 10 },
    { t: 1.95, push: 0, straw: 0, flash: 0, skin: null },
  ],
  dust: [{ t: 0.24, x: 10, n: 5, dir: 1 }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const tx = o.tx ?? TX;
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();

  // 6 floating Daoist paper talismans encircling the target
  const talismans = [];
  for (let i = 0; i < 6; i++) {
    talismans.push({
      ang0: (i * TAU) / 6,
      fireT: 0.56 + i * 0.11,
      fired: false,
      rad: 42,
      yOff: -34 + (i % 2 === 0 ? -8 : 6),
    });
  }

  let t = 0;
  let sealDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const arrayFade = smooth(0, 0.22, t) * (1 - smooth(1.82, D - 0.04, t));

    // Rotating 3D Taiji + 8 Bagua Trigrams beneath target (plus small hero cast ring)
    if (arrayFade > 0.02) {
      const rTarget = 46 * ease.outBack(clamp(t / 0.34));
      drawTaijiBagua(p, tx, 0, rTarget, 0.24, t * 1.15, C, far, arrayFade);
      if (t < 1.1) {
        const heroFade = smooth(0, 0.14, t) * (1 - smooth(0.75, 1.1, t));
        drawTaijiBagua(p, 0, 0, 20 * ease.outQuad(clamp(t / 0.22)), 0.22, -t * 1.8, C, far, heroFade * 0.7);
      }
    }

    // Vertical binding/sealing spirit rings rising up around the target!
    if (t >= SEAL_HIT && t < 1.95) {
      const sFade = smooth(SEAL_HIT, SEAL_HIT + 0.12, t) * (1 - smooth(1.55, 1.95, t));
      const keep = far ? (g) => Math.sin(g) < 0 : (g) => Math.sin(g) >= 0;
      for (let k = 0; k < 3; k++) {
        const lift = ((t - SEAL_HIT) * 32 + k * 18) % 52;
        const rSeal = 22 - lift * 0.12;
        band(p, tx, -4 - lift, rSeal, 0.26, 2.2, sFade * 0.9, [WHITE, C[6], C[5], C[3]], keep, k === 0);
      }
    }

    // 6 orbiting Daoist Paper Talismans (split 3D back/front around target!)
    for (const tal of talismans) {
      if (t < 0.12) continue;
      const appear = ease.outBack(clamp((t - 0.12) / 0.26));
      const fade = 1 - smooth(1.65, D - 0.08, t);
      if (fade <= 0.02) continue;
      const g = tal.ang0 + t * 1.7;
      const isFar = Math.sin(g) < 0;
      if (isFar !== far) continue;

      const x = tx + Math.cos(g) * tal.rad * appear;
      const y = tal.yOff + Math.sin(g) * 11 * appear + Math.sin(t * 5 + tal.ang0) * 2;
      const sinceFire = t - tal.fireT;
      const hot = sinceFire >= -0.08 && sinceFire < 0.34 ? Math.max(0, 1 - Math.abs(sinceFire - 0.06) / 0.24) : 0;

      // Converging golden rune ray fired from talisman into target core!
      if (sinceFire >= 0 && sinceFire < 0.26) {
        const ru = sinceFire / 0.26;
        const ra = (1 - ru) * fade;
        p.glowLine(x, y, tx, -26, 8, C[5], 0.75 * ra);
        p.line(x, y, tx, -26, WHITE, ra);
        p.line(x, y + 1, tx, -25, C[5], ra * 0.8);
      }

      const tilt = Math.cos(g) * 0.16;
      drawTalisman(p, x, y, tilt, 0.95 + hot * 0.22, C, fade * appear, hot);
    }

    if (!far) {
      if (t >= SEAL_HIT && t < SEAL_HIT + 0.22) {
        const u = (t - SEAL_HIT) / 0.22;
        flare(p, tx, -26, 36 * (1 - u * 0.55), (1 - u) * 0.9, [WHITE, C[6], C[5], C[3]]);
      }
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      for (const tal of talismans) {
        if (!tal.fired && t >= tal.fireT) {
          tal.fired = true;
          lights.add(tx, -26, 32, C[5], 0.72, 0.22);
          for (let k = 0; k < 7; k++) {
            const a = R.range(0, TAU);
            const sp = R.range(45, 130);
            ps.spawn(P.SPARK, tx + R.range(-4, 4), -26, Math.cos(a) * sp, Math.sin(a) * sp - 15, R.range(0.16, 0.34));
          }
          ps.spawn(P.STAR, tx + R.range(-10, 10), -26 + R.range(-10, 10), 0, -18, 0.35, WHITE);
        }
      }
      if (!sealDone && t >= SEAL_HIT) {
        sealDone = true;
        lights.add(tx, -22, 62, WHITE, 0.95, 0.34);
        for (let k = 0; k < 16; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(40, 120);
          ps.spawn(P.MOTE, tx + Math.cos(a) * 24, -6, Math.cos(a) * 20, -R.range(35, 80), R.range(0.4, 0.75), C[5]);
        }
      }
      ps.update(dt);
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
