// xianxia/nho-chu-cam — Nho Môn Secret: Chữ Cấm (禁) ground anti-dash seal circle
import { Particles, Lights, P, Rng, fit, band, clamp, smooth, ease, TAU, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, GLYPH_CAM, KEEP_FAR, KEEP_NEAR, VERMILION, drawCalligraphyGlyph, drawObliqueRing, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 2.15;
const LOCK = 0.42;

export const meta = {
  name: "Chữ Cấm (禁)",
  desc: "Inscribes a glowing oblique 禁 seal circle onto the ground at (tx, ty), sealing dashes for enemies standing inside.",
  tags: ["xianxia", "nho_mon", "glyph", "seal", "secret", "area", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "target",
  layers: { drawBack: "far seal ring, inscribed 禁 glyph & ink ground wash", draw: "near seal ring, corner lock pillars & rising jade runes" },
  options: {
    palette: ["#0d111a", "#1c2638", "#2d6b58", "#48b08e", "#a2e8c8", "#f0ebd8", "#ffffff"],
    seed: 205,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 40 },
  poses: [[-0.28, READY], [LOCK, { ...READY, crouch: 4, lean: 4, fx: 16, fy: -18 }, "snap"], [1.4, READY], [D, READY]],
  hits: [{ t: LOCK, stop: 0.08, shake: 0.16, amp: 2, push: 0, straw: 8, skin: "holy" }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 36, 0.5, 22, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], VERMILION] });
  const lights = new Lights();
  const ringPal = [WHITE, C[5], C[3], DEEP_INK];

  let t = 0;
  let lockDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const fade = smooth(0, 0.18, t) * (1 - smooth(1.65, D - 0.04, t));
    const r = 38 * ease.outBack(clamp(t / 0.35));

    if (far && fade > 0.02) {
      p.ellipse(ob.tx, ob.ty, r * 0.96, r * 0.96 * ob.floorK, DEEP_INK, 0.55 * fade);
      drawCalligraphyGlyph(p, ob.tx, ob.ty, r * 1.15, GLYPH_CAM, clamp(t / 0.4), C, fade * 0.95, { floorK: ob.floorK, core: t >= LOCK && t < LOCK + 0.3 ? WHITE : VERMILION, ink: DEEP_INK });
    }
    drawObliqueRing(p, ob.tx, ob.ty, r, ob.floorK, 2.2, C[5], far, fade * 0.95);
    drawObliqueRing(p, ob.tx, ob.ty, r * 0.82, ob.floorK, 1.0, C[3], far, fade * 0.8, true);

    if (t >= LOCK && t < LOCK + 0.5) {
      const u = (t - LOCK) / 0.5;
      band(p, ob.tx, ob.ty, r * (0.4 + u * 0.72), ob.floorK, 2.8 * (1 - u), (1 - u) * 0.85, ringPal, keep, u < 0.2);
    }

    // 4 subtle vertical jade sealing rods around perimeter
    for (let i = 0; i < 4; i++) {
      const g = t * 0.35 + (i * TAU) / 4 + Math.PI * 0.25;
      if ((Math.sin(g) < 0) !== far) continue;
      const px = ob.tx + Math.cos(g) * r;
      const py = ob.ty + Math.sin(g) * r * ob.floorK;
      const h = (t >= LOCK ? 18 : 8) * fade;
      p.line(px, py, px, py - h, C[4], fade * 0.85);
      p.dot(px, py - h, WHITE, fade);
    }

    if (!far) {
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      if (!lockDone && t >= LOCK) {
        lockDone = true;
        lights.add(ob.tx, ob.ty, 46, C[4], 0.85, 0.32);
        for (let k = 0; k < 12; k++) {
          const a = (k * TAU) / 12;
          ps.spawn(P.MOTE, ob.tx + Math.cos(a) * 32, ob.ty + Math.sin(a) * 32 * ob.floorK, 0, -R.range(24, 52), R.range(0.45, 0.85), k & 1 ? WHITE : C[5]);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
