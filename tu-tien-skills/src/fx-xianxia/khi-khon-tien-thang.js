// xianxia/khi-khon-tien-thang — Khí Tông Artifact: Khổn Tiên Thằng (golden immortal-binding rope whips out, coils & yanks target)
import { Particles, Lights, P, Rng, fit, sparkle, clamp, smooth, ease, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, drawGoldRing, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.95;
const BIND = 0.36;
const YANK = 0.96;

export const meta = {
  name: "Khổn Tiên Thằng",
  desc: "Lashes out the golden Immortal-Binding Rope along aim, coils 3 gleaming bands around (tx, ty), then yanks back toward caster.",
  tags: ["xianxia", "khi_tong", "rope", "bind", "pull", "artifact", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far coiling rope rings around target", draw: "whipping golden tether rope, near binding coils & yank flare" },
  options: {
    palette: ["#261408", "#593216", "#a86c22", "#d9a238", "#f6d878", "#ff6842", "#ffffff"],
    seed: 224,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 48 },
  poses: [[-0.2, READY], [0.1, { ...READY, fx: 20, fy: -24 }, "snap"], [YANK, { ...READY, x: -6, lean: -4, fx: -4, fy: -24 }, "snap"], [1.6, READY], [D, READY]],
  hits: [
    { t: BIND, stop: 0.08, shake: 0.14, amp: 2, push: 0.8, straw: 10 },
    { t: YANK, stop: 0.08, shake: 0.18, amp: 2, push: -2.8, straw: 14 },
  ],
};

const _rope = makeBuf(11);

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 48, 0.5, 44, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[4], C[5], C[3]] });
  const lights = new Lights();

  let t = 0;
  let bindDone = false;
  let yankDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const ext = t < BIND ? ease.outExpo(clamp(t / BIND)) : 1.0;
    const fade = 1 - smooth(1.45, D - 0.04, t);
    const pull = t >= YANK ? ease.outQuad(clamp((t - YANK) / 0.35)) * 0.45 : 0;
    const ex = ob.tx * (1 - pull);
    const ey = ob.ty * (1 - pull);

    // 3 golden coiling rope rings binding target
    if (t >= BIND - 0.04 && fade > 0.02) {
      const coilOpen = ease.outBack(clamp((t - (BIND - 0.04)) / 0.18));
      for (let k = 0; k < 3; k++) {
        drawGoldRing(p, ex, ey - 8 - k * 8, 13 * coilOpen, Math.max(0.38, ob.floorK), t * 9 + k * 2, C, far, fade);
      }
    }

    if (far) return;

    // Sinous golden rope connecting caster hand -> target
    if (fade > 0.02) {
      const taut = t >= YANK ? 0.15 : t >= BIND ? 0.35 : 1.0;
      for (let i = 0; i <= 10; i++) {
        const f = (i / 10) * ext;
        const w = Math.sin(f * Math.PI * 2.5 - t * 18) * 6 * taut * (1 - f * 0.3);
        setPt(_rope, i, ex * f + ob.px * w, ey * f - 14 + ob.py * w);
      }
      p.polyline(_rope, DEEP_INK, fade * 0.92);
      p.polyline(_rope, t >= YANK ? WHITE : C[4], fade);
      if (t >= YANK && t < YANK + 0.25) {
        sparkle(p, ex, ey - 14, 12 * (1 - (t - YANK) / 0.25), WHITE, C[4], 0.95);
      }
    }
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!bindDone && t >= BIND) {
        bindDone = true;
        lights.add(ob.tx, ob.ty - 14, 34, C[4], 0.85, 0.26);
        for (let k = 0; k < 10; k++) {
          const a = R.range(0, 6.283);
          const sp = R.range(38, 95);
          ps.spawn(P.SPARK, ob.tx, ob.ty - 14, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 12, R.range(0.16, 0.34));
        }
      }
      if (!yankDone && t >= YANK) {
        yankDone = true;
        lights.add(ob.tx * 0.7, ob.ty * 0.7 - 14, 36, WHITE, 0.9, 0.24);
        for (let k = 0; k < 10; k++) {
          ps.spawn(P.SPARK, ob.tx, ob.ty - 12, -ob.dx * R.range(60, 120), -ob.dy * R.range(35, 70) - 10, R.range(0.16, 0.32));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
