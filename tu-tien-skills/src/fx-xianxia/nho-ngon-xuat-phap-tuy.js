// xianxia/nho-ngon-xuat-phap-tuy — Nho Môn Ultimate: Ngôn Xuất Pháp Tùy (imperial decree scroll & 令 lock ring)
import { Particles, Lights, P, Rng, fit, band, flare, clamp, smooth, ease, TAU, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, GLYPH_LENH, GOLD_PAPER, KEEP_FAR, KEEP_NEAR, drawCalligraphyGlyph, drawObliqueRing, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 2.4;
const DECREE = 0.78;

export const meta = {
  name: "Ngôn Xuất Pháp Tùy",
  desc: "Unfurls a radiant scholar decree ring and inscribes a soaring golden-jade 令 command above (tx, ty), locking one enemy skill for 4s.",
  tags: ["xianxia", "nho_mon", "decree", "glyph", "ultimate", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "target",
  layers: { drawBack: "far decree formation, orbiting parchment halo & far shockwaves", draw: "giant hovering 令 glyph, golden seal beams, flare & ink-gold sparks" },
  options: {
    palette: ["#0d111a", "#1c2638", "#2d6b58", "#48b08e", "#a2e8c8", "#f0ebd8", "#ffffff"],
    seed: 206,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 40 },
  poses: [[-0.4, READY], [0.25, { ...READY, turn: 1.0, fx: -8, fy: -38, bx: 10, by: -38 }], [DECREE, { ...READY, crouch: 4, lean: 4, fx: 20, fy: -24, ghost: 1 }, "snap"], [1.8, READY], [D, READY]],
  hits: [{ t: DECREE, stop: 0.14, shake: 0.28, amp: 3, push: 1.6, straw: 18, skin: "holy" }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 36, 0.5, 22, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, GOLD_PAPER, C[5], C[3]] });
  const lights = new Lights();
  const shockPal = [WHITE, GOLD_PAPER, C[4], DEEP_INK];

  let t = 0;
  let decreeDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const fade = smooth(0, 0.2, t) * (1 - smooth(1.85, D - 0.04, t));
    const r = 42 * ease.outBack(clamp(t / 0.45));

    if (far && fade > 0.02) {
      p.ellipse(ob.tx, ob.ty, r * 0.96, r * 0.96 * ob.floorK, DEEP_INK, 0.52 * fade);
      // Overhead sacred halo ring behind floating 令
      const hY = ob.ty - 46;
      const hr = 24 * ease.outQuad(clamp(t / 0.5));
      p.glow(ob.tx, hY, 34, C[4], 0.35 * fade);
      p.ring(ob.tx, hY, hr, 1.8, GOLD_PAPER, fade * 0.9);
      p.ring(ob.tx, hY, hr * 0.78, 1.0, C[5], fade * 0.8);
      for (let k = 0; k < 8; k++) {
        const a = t * 0.9 + (k * TAU) / 8;
        p.dot(ob.tx + Math.cos(a) * hr, hY + Math.sin(a) * hr, WHITE, fade);
      }
    }

    drawObliqueRing(p, ob.tx, ob.ty, r, ob.floorK, 2.4, GOLD_PAPER, far, fade);
    drawObliqueRing(p, ob.tx, ob.ty, r * 0.7, ob.floorK, 1.2, C[5], far, fade * 0.85, true);

    if (t >= DECREE && t < DECREE + 0.65) {
      const u = (t - DECREE) / 0.65;
      band(p, ob.tx, ob.ty, 10 + ease.outExpo(u) * 38, ob.floorK, 3.6 * (1 - u), (1 - u), shockPal, keep, u < 0.25);
    }

    if (far) return;

    // Towering golden-jade 令 decree glyph slamming down visually on DECREE!
    const gFade = smooth(0.08, 0.28, t) * (1 - smooth(1.75, D - 0.05, t));
    if (gFade > 0.02) {
      const gProg = clamp((t - 0.06) / 0.62);
      const lift = t < DECREE ? 48 : 48 - ease.inQuad(clamp((t - DECREE) / 0.12)) * 22;
      drawCalligraphyGlyph(p, ob.tx, ob.ty - lift, 40, GLYPH_LENH, gProg, C, gFade, { core: t >= DECREE ? GOLD_PAPER : C[5], ink: DEEP_INK });
      if (t >= DECREE && t < DECREE + 0.55) {
        const su = (t - DECREE) / 0.55;
        p.glowLine(ob.tx, ob.ty - 62, ob.tx, ob.ty, 16 * (1 - su * 0.5), GOLD_PAPER, (1 - su) * 0.55);
        p.line(ob.tx, ob.ty - 62, ob.tx, ob.ty, WHITE, (1 - su) * 0.9);
      }
    }

    if (t >= DECREE && t < DECREE + 0.24) {
      const u = (t - DECREE) / 0.24;
      flare(p, ob.tx, ob.ty - 20, 38 * (1 - u * 0.55), 1 - u, shockPal);
    }
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!decreeDone && t >= DECREE) {
        decreeDone = true;
        lights.add(ob.tx, ob.ty - 18, 56, GOLD_PAPER, 1.05, 0.36);
        for (let k = 0; k < 20; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(45, 130);
          ps.spawn(P.SPARK, ob.tx, ob.ty - 18, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 18, R.range(0.2, 0.45));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
