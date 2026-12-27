// xianxia/nho-dap-mac — Nho Môn Movement: Đạp Mặc (ink slipstream dash leaving a slowing ink puddle)
import { Particles, Lights, P, Rng, fit, band, clamp, smooth, ease, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.6;

export const meta = {
  name: "Đạp Mặc",
  desc: "Glides rapidly along an ink-brush slipstream in 8 oblique directions, leaving a shimmering slowing ink puddle behind.",
  tags: ["xianxia", "nho_mon", "movement", "ink", "slow", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "spreading slowing ink puddle & ripples", draw: "brush dash slipstream ribbons & floating ink motes" },
  options: {
    palette: ["#0d111a", "#1c2638", "#2d6b58", "#48b08e", "#a2e8c8", "#f0ebd8", "#ffffff"],
    seed: 203,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 46 },
  poses: [[-0.12, READY], [0.06, { ...READY, crouch: 6, lean: 6, x: 42, ghost: 1 }, "snap"], [0.9, READY], [D, READY]],
  hits: [{ t: 0.2, stop: 0, shake: 0.06, amp: 1, target: false }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 46, 0.5, 44, makeObliqueState());
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [C[5], C[4], C[2], DEEP_INK] });
  const lights = new Lights();
  const ringPal = [C[5], C[4], C[2], DEEP_INK];

  let t = 0;
  let burstDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const pFade = smooth(0.02, 0.16, t) * (1 - smooth(1.0, D - 0.04, t));
    const dashU = ease.outExpo(clamp(t / 0.24));
    const ex = ob.dx * 42 * dashU;
    const ey = ob.dy * 42 * dashU;

    if (far && pFade > 0.02) {
      // Spreading slowing ink pool along dash trail
      for (let i = 0; i < 4; i++) {
        const f = i / 3;
        const px = ex * f * 0.85;
        const py = ey * f * 0.85;
        const rx = (11 + i * 2) * pFade;
        p.ellipse(px, py, rx, rx * ob.floorK, DEEP_INK, 0.78 * pFade);
        p.ellipse(px, py, rx * 0.65, rx * 0.65 * ob.floorK, C[1], 0.55 * pFade);
      }
      band(p, 0, 0, 12 + dashU * 14, ob.floorK, 1.8, pFade * 0.75, ringPal, keep, false);
    }

    if (!far) {
      if (t < 0.55) {
        const sFade = 1 - clamp(t / 0.55);
        for (let k = -1; k <= 1; k++) {
          const off = k * 6;
          p.line(ob.px * off, ob.py * off - 8, ex + ob.px * off, ey + ob.py * off - 8, k === 0 ? WHITE : C[4], sFade * 0.85);
        }
        p.glowLine(0, -8, ex, ey - 8, 9, C[4], sFade * 0.45);
      }
      band(p, ex, ey, 8 + dashU * 12, ob.floorK, 1.8, pFade * 0.65, ringPal, keep, false);
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      if (!burstDone && t >= 0.06) {
        burstDone = true;
        lights.add(ob.dx * 16, ob.dy * 16 - 6, 30, C[4], 0.6, 0.25);
        for (let k = 0; k < 10; k++) {
          const u = k / 9;
          ps.spawn(P.MOTE, ob.dx * u * 36 + R.range(-4, 4), ob.dy * u * 36 - 4, R.range(-12, 12), -R.range(18, 42), R.range(0.35, 0.75), k & 1 ? C[5] : C[3]);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
