// xianxia/khi-phi-khuyen — Khí Tông LMB: Phi Khuyên (3-beat small bronze artifact ring tossed out and back)
import { Particles, Lights, P, Rng, fit, sparkle, clamp, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { drawGoldRing, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.15;
const B1 = 0.04, B2 = 0.34, B3 = 0.64;

export const meta = {
  name: "Phi Khuyên",
  desc: "Three rapid tosses of a spinning small bronze artifact ring flying out to (tx, ty) and snapping back to hand.",
  tags: ["xianxia", "khi_tong", "ring", "projectile", "lmb", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far half of spinning bronze rings", draw: "near ring edge, bronze glint trail & hit sparks" },
  options: {
    palette: ["#261408", "#593216", "#a86c22", "#d9a238", "#f6d878", "#ff6842", "#ffffff"],
    seed: 221,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 46 },
  poses: [[-0.1, READY], [B1, { ...READY, fx: 20, fy: -24 }, "snap"], [B2, { ...READY, fx: 19, fy: -26 }, "snap"], [B3, { ...READY, fx: 22, fy: -22 }, "snap"], [1.0, READY], [D, READY]],
  hits: [
    { t: B1 + 0.14, stop: 0.03, shake: 0.08, amp: 1, push: 1.0, straw: 6 },
    { t: B2 + 0.14, stop: 0.03, shake: 0.08, amp: 1, push: -0.9, straw: 6 },
    { t: B3 + 0.14, stop: 0.05, shake: 0.12, amp: 1, push: 1.4, straw: 10 },
  ],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 44, 0.5, 42, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[4], C[3], C[5]] });
  const lights = new Lights();
  const rings = [
    { t0: B1, dur: 0.28, side: 1, hit: false },
    { t0: B2, dur: 0.28, side: -1, hit: false },
    { t0: B3, dur: 0.3, side: 0, hit: false },
  ];
  let t = 0;

  function drawLayer(p, far) {
    if (t >= D) return;
    for (let i = 0; i < 3; i++) {
      const r = rings[i];
      const u = (t - r.t0) / r.dur;
      if (u < 0 || u > 1) continue;
      const outF = Math.sin(u * Math.PI);
      const lat = r.side * Math.sin(u * Math.PI) * 7;
      const cx = ob.tx * outF + ob.px * lat;
      const cy = ob.ty * outF + ob.py * lat - 14;
      if (!far) p.glowLine(0, -14, cx, cy, 4, C[3], 0.32 * outF);
      drawGoldRing(p, cx, cy, i === 2 ? 9.5 : 7.5, Math.max(0.42, ob.floorK), t * 18 + i, C, far, 1);
      if (!far && u >= 0.44 && u <= 0.62) {
        sparkle(p, ob.tx, ob.ty - 14, i === 2 ? 9 : 6, WHITE, C[4], 0.9);
      }
    }
    if (!far) {
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      for (let i = 0; i < 3; i++) {
        const r = rings[i];
        if (!r.hit && t >= r.t0 + r.dur * 0.5) {
          r.hit = true;
          lights.add(ob.tx, ob.ty - 14, i === 2 ? 30 : 22, C[4], 0.72, 0.2);
          for (let k = 0; k < (i === 2 ? 9 : 5); k++) {
            const a = ob.aim + R.range(-1.2, 1.2);
            const sp = R.range(42, 105);
            ps.spawn(P.SPARK, ob.tx, ob.ty - 14, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 14, R.range(0.14, 0.3));
          }
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
