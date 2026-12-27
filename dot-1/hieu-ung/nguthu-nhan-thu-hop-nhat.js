// xianxia/nguthu-nhan-thu-hop-nhat — Ngự Thú Tông Ultimate: Nhân Thú Hợp Nhất (6s beast mantle + 150° claw cone)
import { Particles, Lights, P, Rng, fit, band, flare, clamp, smooth, ease, TAU, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, drawBeastClaw, drawObliqueInkSlash, drawObliqueRing, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 2.35;
const ROAR = 0.34;
const SWEEP = 0.86;

export const meta = {
  name: "Nhân Thú Hợp Nhất",
  desc: "Merges spirit-beast essence around the caster with rising antlers/ears aura and unleashes a massive 150° claw-cone sweep along aim.",
  tags: ["xianxia", "ngu_thu_tong", "beast", "avatar", "cone", "ultimate", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: {
    casterParts: "beast spirit mantle halo, rising fangs/ears aura & 150° claw-cone slash centered on caster",
    companionParts: "companion fuses inward as spiral motes into caster during 0..0.34s",
    drawBack: "far fusion vortex ring & far 150° slash arc",
    draw: "beast mantle silhouette behind crown, near 150° claw-cone slash, triple claw marks & roar flare",
  },
  options: {
    palette: ["#102014", "#284d22", "#527d32", "#8f6a38", "#c8a248", "#f0dc8c", "#ffffff"],
    seed: 216,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 46 },
  poses: [[-0.36, READY], [ROAR, { ...READY, turn: 1.1, fx: -10, fy: -38, bx: 12, by: -38 }], [SWEEP, { ...READY, crouch: 5, lean: 6, fx: 20, fy: -24, ghost: 1 }, "snap"], [1.85, READY], [D, READY]],
  hits: [
    { t: ROAR, stop: 0.08, shake: 0.2, amp: 2, target: false },
    { t: SWEEP, stop: 0.14, shake: 0.3, amp: 3, push: 3.0, straw: 22 },
  ],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 44, 0.5, 42, makeObliqueState());
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[2]] });
  const lights = new Lights();
  const shockPal = [WHITE, C[5], C[4], DEEP_INK];

  let t = 0;
  let roarDone = false;
  let sweepDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const auraFade = smooth(0, 0.22, t) * (1 - smooth(1.85, D - 0.04, t));

    drawObliqueRing(p, 0, 0, 26 * ease.outBack(clamp(t / 0.32)), ob.floorK, 2.2, C[5], far, auraFade * 0.9);
    if (t >= ROAR && t < ROAR + 0.52) {
      const u = (t - ROAR) / 0.52;
      band(p, 0, 0, 10 + ease.outExpo(u) * 34, ob.floorK, 3.2 * (1 - u), (1 - u), shockPal, keep, u < 0.25);
    }

    // Beast spirit mantle ears/mane crest behind caster
    if (far && auraFade > 0.02) {
      const lift = 34 + Math.sin(t * 7) * 2;
      p.glow(0, -lift, 26, C[4], 0.38 * auraFade);
      for (let s = 0; s < 2; s++) {
        const sgn = s === 0 ? -1 : 1;
        p.line(sgn * 6, -lift + 8, sgn * 16, -lift - 12, DEEP_INK, auraFade);
        p.line(sgn * 6, -lift + 8, sgn * 15, -lift - 11, C[5], auraFade);
        p.line(sgn * 10, -lift + 4, sgn * 19, -lift - 3, C[4], auraFade * 0.85);
      }
      p.ring(0, -lift + 6, 17, 1.4, C[5], auraFade * 0.72);
    }

    // Massive 150° oblique claw-cone sweep (half-angle = 1.31 rad = 75°)
    if (t >= SWEEP && t < SWEEP + 0.62) {
      const su = (t - SWEEP) / 0.62;
      const head = ob.aim - 1.31 + ease.outExpo(clamp(su / 0.16)) * 2.62;
      const tail = ob.aim - 1.31 + smooth(0.18, 0.92, su) * 2.62;
      drawObliqueInkSlash(p, 0, 0, 50, ob.floorK, 14, tail, head, 15 * (1 - su * 0.45), su, C, {
        inkCol: DEEP_INK, alpha: 1 - su * 0.75, glowK: 0.6, far,
      });
      if (!far && su < 0.65) {
        drawBeastClaw(p, ob.dx * 34, ob.dy * 34 - 14, ob.aim, 28, C, (1 - su / 0.65), 2.4);
      }
    }

    if (!far) {
      if (t >= ROAR && t < ROAR + 0.22) {
        const u = (t - ROAR) / 0.22;
        flare(p, 0, -20, 32 * (1 - u * 0.55), 1 - u, shockPal);
      }
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      if (!roarDone && t >= ROAR) {
        roarDone = true;
        lights.add(0, -20, 48, C[5], 0.95, 0.34);
        for (let k = 0; k < 14; k++) {
          const a = (k * TAU) / 14;
          ps.spawn(P.MOTE, Math.cos(a) * 24, Math.sin(a) * 24 * ob.floorK - 8, -Math.cos(a) * 30, -R.range(22, 48), R.range(0.35, 0.68), k & 1 ? WHITE : C[4]);
        }
      }
      if (!sweepDone && t >= SWEEP) {
        sweepDone = true;
        lights.add(ob.dx * 30, ob.dy * 30 - 14, 52, WHITE, 1.0, 0.32);
        for (let k = 0; k < 16; k++) {
          const a = ob.aim + R.range(-1.25, 1.25);
          const sp = R.range(55, 130);
          ps.spawn(P.SPARK, ob.dx * 22, ob.dy * 22 - 14, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 18, R.range(0.16, 0.38));
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
