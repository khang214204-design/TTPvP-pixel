// xianxia/nho-chu-tram — Nho Môn RMB: Chữ Trảm (斬) flying forward across 3-tile wide ink-parchment corridor
import { Particles, Lights, P, Rng, fit, band, flare, clamp, smooth, ease, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, GLYPH_TRAM, KEEP_FAR, KEEP_NEAR, drawCalligraphyGlyph, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.65;
const FIRE = 0.24;
const HIT = 0.68;

export const meta = {
  name: "Chữ Trảm (斬)",
  desc: "A bold ink-and-jade calligraphy character 斬 surges forward along aim leaving a sweeping ink wake and parchment flash.",
  tags: ["xianxia", "nho_mon", "glyph", "projectile", "rmb", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "ground ink wake & far shock ring", draw: "flying calligraphy 斬 glyph, jade crescent edge & ink sparks" },
  options: {
    palette: ["#0d111a", "#1c2638", "#2d6b58", "#48b08e", "#a2e8c8", "#f0ebd8", "#ffffff"],
    seed: 202,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

const GUARD = { ...READY, weapon: "handle", fx: 12, fy: -22, sa: -0.7 };
const WRITE = { ...GUARD, crouch: 2, lean: -2, fx: 8, fy: -34, sa: -1.4 };
const LAUNCH = { ...GUARD, crouch: 4, lean: 5, fx: 20, fy: -25, sa: 0.25, ghost: 1 };

export const act = {
  target: { x: 52 },
  poses: [[-0.24, GUARD], [0.04, WRITE], [FIRE, LAUNCH, "snap"], [1.2, GUARD], [D, GUARD]],
  hits: [{ t: HIT, stop: 0.09, shake: 0.18, amp: 2, push: 2.4, straw: 16 }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 50, 0.5, 32, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], DEEP_INK] });
  const lights = new Lights();
  const shockPal = [WHITE, C[5], C[3], DEEP_INK];

  let t = 0;
  let hitDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const progress = clamp((t - FIRE) / (HIT - FIRE));
    const travel = ease.outQuad(progress);
    const gx = ob.dx * 10 + (ob.tx - ob.dx * 10) * travel;
    const gy = ob.dy * 10 + (ob.ty - ob.dy * 10) * travel;

    // Ground ink slipstream wake under flying glyph
    if (far && t >= 0.08 && t < 1.35) {
      const wakeFade = smooth(0.08, 0.24, t) * (1 - smooth(0.85, 1.35, t));
      const ex = t < FIRE ? ob.dx * 12 : gx;
      const ey = t < FIRE ? ob.dy * 12 : gy;
      p.glowLine(ob.dx * 6, ob.dy * 6, ex, ey, 16, C[2], 0.35 * wakeFade);
      p.beam(ob.dx * 6, ob.dy * 6, ex, ey, 12, DEEP_INK, 0.42 * wakeFade);
      p.line(ob.dx * 6 + ob.px * 8, ob.dy * 6 + ob.py * 8, ex + ob.px * 8, ey + ob.py * 8, C[4], 0.6 * wakeFade);
      p.line(ob.dx * 6 - ob.px * 8, ob.dy * 6 - ob.py * 8, ex - ob.px * 8, ey - ob.py * 8, C[4], 0.6 * wakeFade);
    }

    if (t >= HIT && t < HIT + 0.52) {
      const u = (t - HIT) / 0.52;
      band(p, ob.tx, ob.ty, 6 + ease.outExpo(u) * 22, ob.floorK, 3.0 * (1 - u), (1 - u) * 0.9, shockPal, keep, u < 0.25);
    }

    if (far) return;

    // Flying calligraphic 斬 glyph (draws stroke-by-stroke at caster 0..FIRE, then rushes along aim!)
    if (t < 1.25) {
      const drawProg = t < FIRE ? clamp(t / (FIRE * 0.9)) : 1.0;
      const gFade = t > 0.78 ? 1 - clamp((t - 0.78) / 0.45) : 1.0;
      const sz = t < FIRE ? 24 + drawProg * 6 : 30 + (t > HIT ? (t - HIT) * 12 : 0);
      const lift = 18;
      p.glow(gx, gy - lift, 20, C[4], 0.34 * gFade);
      // Ivory parchment flash frame behind the surging glyph
      if (t >= FIRE) {
        p.line(gx + ob.px * 16, gy - lift + ob.py * 16, gx - ob.px * 16, gy - lift - ob.py * 16, C[5], gFade * 0.6);
      }
      drawCalligraphyGlyph(p, gx, gy - lift, sz, GLYPH_TRAM, drawProg, C, gFade, { core: C[5], ink: DEEP_INK });
      // Razor jade leading slash wave in front of 斬
      if (t >= FIRE && t < HIT + 0.14) {
        p.beam(gx + ob.dx * 8 + ob.px * 14, gy - lift + ob.dy * 8 + ob.py * 14, gx + ob.dx * 8 - ob.px * 14, gy - lift + ob.dy * 8 - ob.py * 14, 2.2, WHITE, gFade * 0.85);
      }
    }

    if (t >= HIT && t < HIT + 0.22) {
      const u = (t - HIT) / 0.22;
      flare(p, ob.tx, ob.ty - 16, 26 * (1 - u * 0.55), 1 - u, shockPal);
    }
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!hitDone && t >= HIT) {
        hitDone = true;
        lights.add(ob.tx, ob.ty - 16, 40, WHITE, 0.9, 0.28);
        for (let k = 0; k < 14; k++) {
          const a = ob.aim + R.range(-1.4, 1.4);
          const sp = R.range(22, 58);
          ps.spawn(P.SPARK, ob.tx, ob.ty - 16, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 14, R.range(0.16, 0.34));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
