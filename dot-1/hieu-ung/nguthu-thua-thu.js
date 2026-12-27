// xianxia/nguthu-thua-thu — Ngự Thú Tông Movement: Thừa Thú Độn (spirit beast scoops and carries caster forward)
import { Particles, Lights, P, Rng, fit, band, clamp, smooth, ease, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.4;

export const meta = {
  name: "Thừa Thú Độn",
  desc: "The spirit beast dashes in to scoop and carry the cultivator along aim, kicking up forest leaves and earth dust.",
  tags: ["xianxia", "ngu_thu_tong", "movement", "beast", "mount", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "both",
  layers: {
    casterParts: "wind-cloak speed trail wrapping the mounted caster",
    companionParts: "paw-step ground rings & leaf/earth sprint dust under beast",
    drawBack: "far departure/arrival paw rings",
    draw: "mounted dash wind ribbons, spirit leaves & dust sparks",
  },
  options: {
    palette: ["#102014", "#284d22", "#527d32", "#8f6a38", "#c8a248", "#f0dc8c", "#ffffff"],
    seed: 213,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 44 },
  poses: [[-0.1, READY], [0.06, { ...READY, y: -6, x: 40, crouch: 4, lean: 6, ghost: 1 }, "snap"], [0.8, READY], [D, READY]],
  hits: [{ t: 0.16, stop: 0, shake: 0.06, amp: 1, target: false }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 44, 0.5, 42, makeObliqueState());
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[2]] });
  const lights = new Lights();
  const ringPal = [WHITE, C[5], C[2], DEEP_INK];

  let t = 0;
  let burstDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const u = ease.outExpo(clamp(t / 0.34));
    const fade = smooth(0, 0.1, t) * (1 - smooth(0.75, D - 0.05, t));

    band(p, 0, 0, 10 + u * 16, ob.floorK, 2.2 * fade, fade * 0.85, ringPal, keep, false);
    if (t > 0.18) {
      band(p, ob.dx * 38, ob.dy * 38, 8 + ease.outQuad(clamp((t - 0.18) / 0.35)) * 18, ob.floorK, 2.0 * fade, fade * 0.8, ringPal, keep, false);
    }
    if (far) return;

    if (t < 0.65) {
      const sf = 1 - clamp(t / 0.65);
      for (let k = -1; k <= 1; k++) {
        p.line(ob.px * k * 7, ob.py * k * 7 - 10, ob.dx * 40 * u + ob.px * k * 7, ob.dy * 40 * u + ob.py * k * 7 - 12, k === 0 ? WHITE : C[4], sf * 0.85);
      }
      // Subtle amber-green spirit paw imprints along trail
      for (let i = 0; i < 3; i++) {
        const pf = (i + 0.5) / 3 * u;
        p.circle(ob.dx * 36 * pf, ob.dy * 36 * pf - 1, 2.4, C[5], sf * 0.7);
      }
    }
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!burstDone && t >= 0.08) {
        burstDone = true;
        lights.add(ob.dx * 20, ob.dy * 20 - 8, 30, C[4], 0.65, 0.26);
        for (let k = 0; k < 12; k++) {
          const f = k / 11;
          ps.spawn(P.MOTE, ob.dx * f * 36 + R.range(-4, 4), ob.dy * f * 36 - 4, -ob.dx * 25 + R.range(-15, 15), -R.range(18, 42), R.range(0.3, 0.6), k & 1 ? C[4] : C[5]);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
