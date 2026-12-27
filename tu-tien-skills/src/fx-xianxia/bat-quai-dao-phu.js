// xianxia/bat-quai-dao-phu — Thái Cực Bát Quái Trận & Ngự Phù (v2.1 oblique-ready, zero-GC)
import {
  Particles,
  Lights,
  P,
  Rng,
  fit,
  band,
  flare,
  clamp,
  smooth,
  ease,
  TAU,
  WHITE,
  READY,
} from "../../../pixelfx/src/core/index.js";
import { drawTaijiBagua, drawTalisman, KEEP_FAR, KEEP_NEAR, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 114;
const SEAL_HIT = 0.68;
const D = 2.35;

export const meta = {
  name: "Thái Cực Bát Quái Đạo Phù",
  desc: "Spinning Yin-Yang Taiji & 8 Bagua formation at (tx, ty) with 6 orbiting Daoist paper talismans firing converging rune rays (floorK=0.5 ready, zero-GC).",
  tags: ["xianxia", "talisman", "formation", "bagua", "daoist", "oblique", "one-shot"],
  size: [272, 168],
  origin: [68, 142],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "target",
  layers: { drawBack: "far Taiji-Bagua ring, far sealing bands & rear talismans", draw: "near ring, near talismans, rune rays & sparks" },
  options: {
    palette: ["#241604", "#5c3a0a", "#a36c14", "#e6a824", "#ffdc54", "#fff6b8", "#ffffff"],
    seed: 51,
    floorK: 0.24,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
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
  const ob = resolveObliqueParams(o, TX, 0.24, 34, makeObliqueState());
  const compact = ob.noActor;
  const sc = compact ? 0.66 : 1.0;
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();
  const sealPal = [WHITE, C[6], C[5], C[3]];

  const talismans = new Array(6);
  for (let i = 0; i < 6; i++) {
    talismans[i] = {
      ang0: (i * TAU) / 6,
      fireT: 0.56 + i * 0.11,
      fired: false,
      rad: 40 * sc,
      yOff: (-32 + (i % 2 === 0 ? -7 : 5)) * sc,
    };
  }

  let t = 0;
  let sealDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const arrayFade = smooth(0, 0.22, t) * (1 - smooth(1.82, D - 0.04, t));

    if (arrayFade > 0.02) {
      drawTaijiBagua(p, ob.tx, ob.ty, 44 * sc * ease.outBack(clamp(t / 0.34)), ob.floorK, t * 1.15, C, far, arrayFade);
      if (t < 1.1) {
        const heroFade = smooth(0, 0.14, t) * (1 - smooth(0.75, 1.1, t));
        drawTaijiBagua(p, 0, 0, 18 * sc * ease.outQuad(clamp(t / 0.22)), ob.floorK, -t * 1.8, C, far, heroFade * 0.7);
      }
    }

    if (t >= SEAL_HIT && t < 1.95) {
      const sFade = smooth(SEAL_HIT, SEAL_HIT + 0.12, t) * (1 - smooth(1.55, 1.95, t));
      for (let k = 0; k < 3; k++) {
        const lift = ((t - SEAL_HIT) * 28 * sc + k * 14 * sc) % (44 * sc);
        const rSeal = (22 * sc) - lift * 0.12;
        band(p, ob.tx, ob.ty - 4 * sc - lift, rSeal, ob.floorK, 2.0, sFade * 0.9, sealPal, keep, k === 0);
      }
    }

    for (let i = 0; i < 6; i++) {
      const tal = talismans[i];
      if (t < 0.12) continue;
      const appear = ease.outBack(clamp((t - 0.12) / 0.26));
      const fade = 1 - smooth(1.65, D - 0.08, t);
      if (fade <= 0.02) continue;
      const g = tal.ang0 + t * 1.7;
      if ((Math.sin(g) < 0) !== far) continue;

      const x = ob.tx + Math.cos(g) * tal.rad * appear;
      const y = ob.ty + tal.yOff + Math.sin(g) * tal.rad * ob.floorK * 0.65 * appear + Math.sin(t * 5 + tal.ang0) * 2;
      const sinceFire = t - tal.fireT;
      const hot = sinceFire >= -0.08 && sinceFire < 0.34 ? Math.max(0, 1 - Math.abs(sinceFire - 0.06) / 0.24) : 0;

      if (sinceFire >= 0 && sinceFire < 0.26) {
        const ru = sinceFire / 0.26;
        const ra = (1 - ru) * fade;
        p.glowLine(x, y, ob.tx, ob.ty - 20 * sc, 7, C[5], 0.72 * ra);
        p.line(x, y, ob.tx, ob.ty - 20 * sc, WHITE, ra);
      }
      drawTalisman(p, x, y, Math.cos(g) * 0.16, (0.9 + hot * 0.2) * sc, C, fade * appear, hot);
    }

    if (!far) {
      if (t >= SEAL_HIT && t < SEAL_HIT + 0.22) {
        const u = (t - SEAL_HIT) / 0.22;
        flare(p, ob.tx, ob.ty - 20 * sc, 34 * sc * (1 - u * 0.55), (1 - u) * 0.9, sealPal);
      }
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      for (let i = 0; i < 6; i++) {
        const tal = talismans[i];
        if (!tal.fired && t >= tal.fireT) {
          tal.fired = true;
          lights.add(ob.tx, ob.ty - 20 * sc, 28 * sc, C[5], 0.7, 0.22);
          for (let k = 0; k < 6; k++) {
            const a = R.range(0, TAU);
            const sp = R.range(38, compact ? 90 : 130);
            ps.spawn(P.SPARK, ob.tx + R.range(-4, 4), ob.ty - 20 * sc, Math.cos(a) * sp, Math.sin(a) * sp - 12, R.range(0.16, 0.3));
          }
          ps.spawn(P.STAR, ob.tx + R.range(-8, 8), ob.ty - 20 * sc + R.range(-8, 8), 0, -16, 0.32, WHITE);
        }
      }
      if (!sealDone && t >= SEAL_HIT) {
        sealDone = true;
        lights.add(ob.tx, ob.ty - 18 * sc, 54 * sc, WHITE, 0.92, 0.34);
        for (let k = 0; k < 12; k++) {
          const a = R.range(0, TAU);
          ps.spawn(P.MOTE, ob.tx + Math.cos(a) * 18 * sc, ob.ty - 4, Math.cos(a) * 16, -R.range(28, 65) * sc, R.range(0.35, 0.68), C[5]);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
