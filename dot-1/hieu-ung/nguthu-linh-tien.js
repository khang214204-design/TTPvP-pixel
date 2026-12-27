// xianxia/nguthu-linh-tien — Ngự Thú Tông LMB: Linh Tiên Tam Thức (3-beat vine whip on caster + beast bite mark on beat 3)
import { Particles, Lights, P, Rng, fit, sparkle, clamp, smooth, ease, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, drawBeastClaw, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.05;
const W1 = 0.08, W2 = 0.30, W3 = 0.52;

export const meta = {
  name: "Linh Tiên Tam Thức",
  desc: "Three whip cracks lash forward from the caster while a spirit-beast fang/claw snap hits on the third beat.",
  tags: ["xianxia", "ngu_thu_tong", "whip", "beast", "lmb", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "both",
  layers: {
    casterParts: "vine whip lash 1..3 cracking toward (tx, ty)",
    companionParts: "spirit-beast fang/claw snap mark at (tx, ty) on beat 3",
    drawBack: "far whip crack shadows",
    draw: "foreground snapping whip ribbons, beast fang snap & leaf sparks",
  },
  options: {
    palette: ["#102014", "#284d22", "#527d32", "#8f6a38", "#c8a248", "#f0dc8c", "#ffffff"],
    seed: 211,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 46 },
  poses: [[-0.1, READY], [W1, { ...READY, fx: 20, fy: -24, ghost: 1 }, "snap"], [W2, { ...READY, fx: 18, fy: -30 }, "snap"], [W3, { ...READY, fx: 22, fy: -22, ghost: 1 }, "snap"], [0.9, READY], [D, READY]],
  hits: [
    { t: W1 + 0.04, stop: 0.03, shake: 0.08, amp: 1, push: 1.0, straw: 6 },
    { t: W2 + 0.04, stop: 0.03, shake: 0.08, amp: 1, push: -0.9, straw: 6 },
    { t: W3 + 0.05, stop: 0.06, shake: 0.14, amp: 2, push: 2.0, straw: 12 },
  ],
};

const _whip = makeBuf(9);

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 44, 0.5, 42, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[2]] });
  const lights = new Lights();
  const beats = [
    { t0: W1, side: 1, hit: false },
    { t0: W2, side: -1, hit: false },
    { t0: W3, side: 0, hit: false },
  ];
  let t = 0;

  function drawLayer(p, far) {
    if (t >= D) return;
    for (let bi = 0; bi < 3; bi++) {
      const b = beats[bi];
      const u = t - b.t0;
      if (u < 0 || u > 0.28) continue;
      const ext = ease.outExpo(clamp(u / 0.07));
      const fade = 1 - smooth(0.1, 0.28, u);
      if (far) {
        p.line(0, 0, ob.tx * ext, ob.ty * ext, DEEP_INK, fade * 0.4);
        continue;
      }
      for (let i = 0; i <= 8; i++) {
        const f = (i / 8) * ext;
        const amp = Math.sin(f * Math.PI) * (bi === 2 ? 12 : 9) * (b.side || 1) * (1 - u * 2.5);
        setPt(_whip, i, ob.tx * f + ob.px * amp, ob.ty * f - 14 + ob.py * amp - Math.sin(f * Math.PI) * 5);
      }
      p.polyline(_whip, DEEP_INK, fade * 0.9);
      p.polyline(_whip, bi === 2 ? C[5] : C[3], fade);
      if (u >= 0.03 && u < 0.14) {
        sparkle(p, ob.tx * ext, ob.ty * ext - 14, bi === 2 ? 10 : 6, WHITE, C[4], fade);
      }
    }
    // Companion beast fang/claw bite flash on beat 3!
    if (!far && t >= W3 + 0.02 && t < W3 + 0.34) {
      const bu = (t - (W3 + 0.02)) / 0.32;
      drawBeastClaw(p, ob.tx, ob.ty - 14, ob.aim + 0.45, 22 * (0.7 + bu * 0.4), C, 1 - bu, 2.0);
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
        const b = beats[i];
        if (!b.hit && t >= b.t0 + 0.04) {
          b.hit = true;
          lights.add(ob.tx, ob.ty - 14, i === 2 ? 36 : 22, C[4], 0.7, 0.2);
          for (let k = 0; k < (i === 2 ? 10 : 5); k++) {
            const a = ob.aim + R.range(-1.1, 1.1);
            const sp = R.range(45, 110);
            ps.spawn(P.SPARK, ob.tx, ob.ty - 14, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 18, R.range(0.14, 0.32));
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
