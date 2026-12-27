// xianxia/khi-tran-son-an — Khí Tông Secret: Trấn Sơn Ấn (magnifying carved stone-bronze mountain seal slamming down)
import { Particles, Bits, Lights, P, B, Rng, fit, band, flare, clamp, smooth, ease, TAU, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, drawStoneSeal, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 2.05;
const SLAM = 0.56;

export const meta = {
  name: "Trấn Sơn Ấn",
  desc: "A bronze-stone Mountain Seal magnifies above (tx, ty) and slams onto a 2-tile oblique seismic ring with flying rock debris.",
  tags: ["xianxia", "khi_tong", "seal", "secret", "area", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "target",
  layers: { drawBack: "warning ground seal circle & far seismic shockwaves", draw: "magnifying descending Trấn Sơn Ấn, impact flare & flying rocks" },
  options: {
    palette: ["#261408", "#593216", "#a86c22", "#d9a238", "#f6d878", "#ff6842", "#ffffff"],
    seed: 225,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 40 },
  poses: [[-0.3, READY], [SLAM, { ...READY, crouch: 6, lean: 5, fx: 18, fy: -18 }, "snap"], [1.45, READY], [D, READY]],
  hits: [{ t: SLAM, stop: 0.16, shake: 0.34, amp: 4, push: 3.0, straw: 24 }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 36, 0.5, 22, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[4], C[5], C[2]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();
  const shockPal = [WHITE, C[4], C[5], DEEP_INK];

  let t = 0;
  let slamDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const fade = 1 - smooth(1.5, D - 0.04, t);

    // Oblique ground target telegraph / seismic ring
    if (t < SLAM) {
      band(p, ob.tx, ob.ty, 36 * ease.outQuad(clamp(t / 0.25)), ob.floorK, 1.8, clamp(t / 0.18) * 0.85, shockPal, keep, false);
      if (far) p.ellipse(ob.tx, ob.ty, 26 * (t / SLAM), 26 * (t / SLAM) * ob.floorK, DEEP_INK, 0.45);
    } else {
      const u = clamp((t - SLAM) / 0.62);
      band(p, ob.tx, ob.ty, 12 + ease.outExpo(u) * 34, ob.floorK, 4.5 * (1 - u), (1 - u), shockPal, keep, u < 0.25);
    }
    if (far) return;

    if (fade > 0.02) {
      let y = ob.ty - 58;
      let sc = 0.55;
      let hot = 0;
      if (t < 0.34) {
        const u = clamp(t / 0.34);
        sc = 0.5 + ease.outBack(u) * 0.55;
        y = ob.ty - 58;
      } else if (t < SLAM) {
        const u = ease.inQuad((t - 0.34) / (SLAM - 0.34));
        sc = 1.05 + u * 0.15;
        y = ob.ty - 58 + u * 46;
        hot = u * 0.6;
      } else {
        sc = 1.2;
        y = ob.ty - 12;
        hot = Math.max(0, 1 - (t - SLAM) / 0.3);
      }
      drawStoneSeal(p, ob.tx, y, 32 * sc, 24 * sc, C, fade, hot);
    }

    if (t >= SLAM && t < SLAM + 0.24) {
      const u = (t - SLAM) / 0.24;
      flare(p, ob.tx, ob.ty - 10, 38 * (1 - u * 0.55), 1 - u, shockPal);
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
        lights.add(ob.tx, ob.ty - 10, 56, C[4], 1.15, 0.38);
        for (let k = 0; k < 18; k++) {
          const a = R.range(-Math.PI, 0);
          const sp = R.range(48, 125);
          ps.spawn(P.SPARK, ob.tx + R.range(-12, 12), ob.ty - 4, Math.cos(a) * sp, Math.sin(a) * sp - 22, R.range(0.18, 0.42));
        }
        for (let k = 0; k < 10; k++) {
          bits.add({ kind: B.CHUNK, x: ob.tx + R.range(-14, 14), y: ob.ty - 2, vx: R.range(-100, 100), vy: R.range(-140, -50), a: R.range(0, TAU), va: R.range(-9, 9), s: 2.0, c: C[2], life: R.range(0.45, 0.85), bounce: 0.32 });
        }
      }
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
