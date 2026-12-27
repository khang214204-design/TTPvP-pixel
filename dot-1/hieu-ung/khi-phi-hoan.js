// xianxia/khi-phi-hoan — Khí Tông RMB: Phi Hoàn (boomerang gold ring sweeping out 6 tiles & returning from opposite flank, 2 hits)
import { Particles, Lights, P, Rng, fit, flare, clamp, smooth, TAU, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, drawGoldRing, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.65;
const HIT1 = 0.48;
const HIT2 = 1.02;

export const meta = {
  name: "Phi Hoàn",
  desc: "A radiant golden artifact ring curves outward along one flank, pierces (tx, ty), then loops back from the opposite flank for a second hit.",
  tags: ["xianxia", "khi_tong", "ring", "boomerang", "rmb", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far trail ribbon & back edge of golden boomerang ring", draw: "front edge of golden Phi Hoàn, crimson stud trail & double hit flares" },
  options: {
    palette: ["#261408", "#593216", "#a86c22", "#d9a238", "#f6d878", "#ff6842", "#ffffff"],
    seed: 222,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 48 },
  poses: [[-0.22, READY], [0.1, { ...READY, fx: 20, fy: -24, ghost: 1 }, "snap"], [1.3, READY], [D, READY]],
  hits: [
    { t: HIT1, stop: 0.08, shake: 0.16, amp: 2, push: 1.8, straw: 12 },
    { t: HIT2, stop: 0.09, shake: 0.18, amp: 2, push: -1.8, straw: 14 },
  ],
};

const _trail = makeBuf(7);

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 48, 0.5, 44, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[4], C[3], C[5]] });
  const lights = new Lights();
  const flarePal = [WHITE, C[4], C[5], DEEP_INK];

  let t = 0;
  let hit1 = false, hit2 = false;

  function evalRing(tt, out) {
    const u = clamp(tt / 1.38);
    // Smooth figure-loop boomerang curve: out on +px side, through target twice, return on -px side!
    const a = u * TAU;
    const fwd = Math.sin(u * Math.PI);
    const lat = Math.sin(a) * 24;
    out.x = ob.tx * fwd * 1.06 + ob.px * lat;
    out.y = ob.ty * fwd * 1.06 + ob.py * lat - 14;
    return out;
  }
  const _cur = { x: 0, y: 0 };
  const _prev = { x: 0, y: 0 };

  function drawLayer(p, far) {
    if (t >= D) return;
    if (t < 1.44) {
      const fade = smooth(0, 0.08, t) * (1 - smooth(1.24, 1.44, t));
      evalRing(t, _cur);
      if (!far) {
        for (let k = 6; k >= 0; k--) {
          evalRing(Math.max(0, t - k * 0.045), _prev);
          setPt(_trail, 6 - k, _prev.x, _prev.y);
        }
        for (let i = 1; i < 7; i++) {
          const fu = i / 6;
          p.line(_trail[i - 1][0], _trail[i - 1][1], _trail[i][0], _trail[i][1], fu > 0.65 ? WHITE : C[4], fade * fu * 0.88);
        }
        p.glow(_cur.x, _cur.y, 18, C[4], 0.4 * fade);
      }
      drawGoldRing(p, _cur.x, _cur.y, 13.5, Math.max(0.45, ob.floorK), t * 14, C, far, fade);
    }

    if (!far) {
      if (t >= HIT1 && t < HIT1 + 0.2) {
        const u = (t - HIT1) / 0.2;
        flare(p, ob.tx, ob.ty - 14, 28 * (1 - u * 0.5), 1 - u, flarePal);
      }
      if (t >= HIT2 && t < HIT2 + 0.22) {
        const u = (t - HIT2) / 0.22;
        flare(p, ob.tx, ob.ty - 14, 34 * (1 - u * 0.5), 1 - u, flarePal);
      }
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      if (!hit1 && t >= HIT1) {
        hit1 = true;
        lights.add(ob.tx, ob.ty - 14, 36, C[4], 0.85, 0.24);
        for (let k = 0; k < 12; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(40, 110);
          ps.spawn(P.SPARK, ob.tx, ob.ty - 14, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 14, R.range(0.16, 0.34));
        }
      }
      if (!hit2 && t >= HIT2) {
        hit2 = true;
        lights.add(ob.tx, ob.ty - 14, 46, WHITE, 1.0, 0.28);
        for (let k = 0; k < 16; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(45, 125);
          ps.spawn(P.SPARK, ob.tx, ob.ty - 14, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 18, R.range(0.18, 0.38));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
