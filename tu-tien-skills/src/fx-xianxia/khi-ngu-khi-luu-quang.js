// xianxia/khi-ngu-khi-luu-quang — Khí Tông Movement: Ngự Khí Lưu Quang (riding hovering bronze artifact disc 3.5 tiles)
import { Particles, Lights, P, Rng, fit, clamp, smooth, ease, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { drawGoldRing, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.4;

export const meta = {
  name: "Ngự Khí Lưu Quang",
  desc: "Mounts a hovering bronze-gold artifact disc and glides smoothly along aim leaving golden slipstream ribbons.",
  tags: ["xianxia", "khi_tong", "movement", "artifact", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far half of hovering bronze disc & slipstream shadow", draw: "front disc edge, crimson tail ribbon & golden motes" },
  options: {
    palette: ["#261408", "#593216", "#a86c22", "#d9a238", "#f6d878", "#ff6842", "#ffffff"],
    seed: 223,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 44 },
  poses: [[-0.1, READY], [0.06, { ...READY, y: -4, x: 40, ghost: 1 }, "snap"], [0.9, READY], [D, READY]],
  hits: [{ t: 0.2, stop: 0, shake: 0.05, amp: 1, target: false }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 44, 0.5, 42, makeObliqueState());
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[4], C[5], C[3]] });
  const lights = new Lights();
  let t = 0;
  let burstDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const u = ease.outExpo(clamp(t / 0.34));
    const fade = smooth(0, 0.08, t) * (1 - smooth(0.85, D - 0.04, t));
    const cx = ob.dx * 38 * u;
    const cy = ob.dy * 38 * u;

    if (!far) {
      p.glowLine(0, -3, cx, cy - 3, 10, C[3], fade * 0.45);
      p.line(ob.px * 6, ob.py * 6 - 3, cx + ob.px * 6, cy + ob.py * 6 - 3, C[4], fade * 0.85);
      p.line(-ob.px * 6, -ob.py * 6 - 3, cx - ob.px * 6, cy - ob.py * 6 - 3, C[5], fade * 0.72);
    }
    drawGoldRing(p, cx, cy - 2, 16, ob.floorK, t * 12, C, far, fade);
    if (!far) {
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      if (!burstDone && t >= 0.08) {
        burstDone = true;
        lights.add(ob.dx * 20, ob.dy * 20 - 4, 28, C[4], 0.68, 0.25);
        for (let k = 0; k < 12; k++) {
          const f = k / 11;
          ps.spawn(P.MOTE, ob.dx * f * 36 + R.range(-4, 4), ob.dy * f * 36 - 4, -ob.dx * 18, -R.range(16, 36), R.range(0.3, 0.58), k & 1 ? WHITE : C[4]);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
