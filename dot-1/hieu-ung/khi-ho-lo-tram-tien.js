// xianxia/khi-ho-lo-tram-tien — Khí Tông Ultimate: Hồ Lô Trảm Tiên (crimson gourd pinning beam + flying execution blade)
import { Particles, Lights, P, Rng, fit, band, flare, clamp, smooth, ease, TAU, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, drawFlyingSword, drawHuluGourd, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 2.4;
const PIN = 0.42;
const SLICE = 1.05;

export const meta = {
  name: "Hồ Lô Trảm Tiên",
  desc: "Floats a crimson-gold Immortal-Slaying Gourd above aim, fires a pinning golden ray onto (tx, ty), then unleashes a blinding white-gold flying execution blade.",
  tags: ["xianxia", "khi_tong", "gourd", "blade", "ultimate", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far pinning formation ring & gourd aura", draw: "floating Hulu gourd, pinning beam, flying execution blade & sparks" },
  options: {
    palette: ["#261408", "#593216", "#a86c22", "#d9a238", "#f6d878", "#ff6842", "#ffffff"],
    seed: 226,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 46 },
  poses: [[-0.4, READY], [PIN, { ...READY, fx: 8, fy: -34, bx: 12, by: -30 }], [SLICE, { ...READY, crouch: 4, lean: 5, fx: 20, fy: -24, ghost: 1 }, "snap"], [1.85, READY], [D, READY]],
  hits: [
    { t: PIN, stop: 0.06, shake: 0.14, amp: 2, push: 0.4, straw: 8 },
    { t: SLICE, stop: 0.16, shake: 0.34, amp: 4, push: 3.2, straw: 26 },
  ],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 44, 0.5, 34, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[4], C[5], C[3]] });
  const lights = new Lights();
  const shockPal = [WHITE, C[4], C[5], DEEP_INK];

  let t = 0;
  let pinDone = false;
  let sliceDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const gFade = smooth(0, 0.2, t) * (1 - smooth(1.85, D - 0.04, t));
    const gourdX = ob.dx * 10;
    const gourdY = ob.dy * 10 - 50 + Math.sin(t * 5) * 2;

    // Pinning target ring
    if (t >= PIN - 0.1 && gFade > 0.02) {
      band(p, ob.tx, ob.ty, 20 * ease.outBack(clamp((t - PIN + 0.1) / 0.25)), ob.floorK, 2.2, gFade * 0.9, shockPal, keep, false);
    }
    if (t >= SLICE && t < SLICE + 0.62) {
      const u = (t - SLICE) / 0.62;
      band(p, ob.tx, ob.ty, 8 + ease.outExpo(u) * 24, ob.floorK, 3.6 * (1 - u), (1 - u), shockPal, keep, u < 0.25);
    }

    if (far) {
      if (gFade > 0.02) p.glow(gourdX, gourdY, 24, C[5], 0.35 * gFade);
      return;
    }

    // Floating Hulu Gourd
    if (gFade > 0.02) {
      drawHuluGourd(p, gourdX, gourdY, 1.35, C, gFade);
    }

    // Pinning golden-white ray from gourd spout down onto target!
    if (t >= PIN && t < 1.55) {
      const ra = smooth(PIN, PIN + 0.08, t) * (1 - smooth(1.25, 1.55, t));
      p.glowLine(gourdX, gourdY - 4, ob.tx, ob.ty - 14, 9, C[4], 0.55 * ra);
      p.line(gourdX, gourdY - 4, ob.tx, ob.ty - 14, WHITE, ra * 0.92);
    }

    // Blinding white-gold flying execution blade slashing from gourd straight through target!
    if (t >= 0.88 && t < SLICE + 0.38) {
      const u = clamp((t - 0.88) / (SLICE - 0.88));
      const bx = gourdX + (ob.tx + ob.dx * 8 - gourdX) * ease.inQuad(u);
      const by = gourdY - 8 + (ob.ty - 8 - (gourdY - 8)) * ease.inQuad(u);
      const ang = Math.atan2(ob.ty - 8 - (gourdY - 8), ob.tx + ob.dx * 8 - gourdX);
      const bFade = t > SLICE ? 1 - clamp((t - SLICE) / 0.38) : 1;
      p.glowLine(gourdX, gourdY - 8, bx, by, 10, C[4], 0.65 * bFade);
      drawFlyingSword(p, bx, by, ang, 28, C, { alpha: bFade, glowK: 0.95, big: false, ink: DEEP_INK });
    }

    if (t >= SLICE && t < SLICE + 0.24) {
      const u = (t - SLICE) / 0.24;
      flare(p, ob.tx, ob.ty - 14, 34 * (1 - u * 0.55), 1 - u, shockPal);
    }
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!pinDone && t >= PIN) {
        pinDone = true;
        lights.add(ob.tx, ob.ty - 14, 36, C[4], 0.82, 0.28);
      }
      if (!sliceDone && t >= SLICE) {
        sliceDone = true;
        lights.add(ob.tx, ob.ty - 14, 54, WHITE, 1.2, 0.36);
        for (let k = 0; k < 20; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(24, 64);
          ps.spawn(P.SPARK, ob.tx, ob.ty - 14, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 14, R.range(0.18, 0.38));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
