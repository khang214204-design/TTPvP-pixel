// xianxia/nguthu-phoc-sat — Ngự Thú Tông RMB: Phốc Sát (spirit beast lunge streak & savage claw rend — follows companion)
import { Particles, Lights, P, Rng, fit, band, flare, clamp, smooth, ease, TAU, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, drawBeastClaw, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.45;
const POUNCE = 0.28;

export const meta = {
  name: "Phốc Sát",
  desc: "Spirit-beast lunge streak leaping straight from the companion's position to the aimed point, ending in a savage claw rend and earth ring.",
  tags: ["xianxia", "ngu_thu_tong", "beast", "lunge", "claw", "rmb", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "companion",
  layers: {
    casterParts: "none (command cast handled by caster pose)",
    companionParts: "pounce streak, dust trail, claw rend & impact ring centered on companion path",
    drawBack: "far ground dust & shockwave band",
    draw: "beast lunge speed ribbons, triple claw slash, jaw bite & earth sparks",
  },
  options: {
    palette: ["#102014", "#284d22", "#527d32", "#8f6a38", "#c8a248", "#f0dc8c", "#ffffff"],
    seed: 212,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 48 },
  poses: [[-0.2, READY], [0.1, { ...READY, crouch: 4, lean: 4 }], [POUNCE, { ...READY, fx: 18, fy: -24 }, "snap"], [1.0, READY], [D, READY]],
  hits: [{ t: POUNCE, stop: 0.1, shake: 0.2, amp: 2, push: 2.8, straw: 16 }],
};

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 48, 0.5, 44, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[2]] });
  const lights = new Lights();
  const shockPal = [WHITE, C[5], C[3], DEEP_INK];

  let t = 0;
  let hitDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const uLunge = ease.outExpo(clamp(t / POUNCE));

    if (far && t < 0.72) {
      const df = 1 - smooth(0.32, 0.72, t);
      p.glowLine(0, 0, ob.tx * uLunge, ob.ty * uLunge, 10, C[3], 0.35 * df);
      p.line(ob.px * 5, ob.py * 5, ob.tx * uLunge + ob.px * 5, ob.ty * uLunge + ob.py * 5, C[4], 0.65 * df);
      p.line(-ob.px * 5, -ob.py * 5, ob.tx * uLunge - ob.px * 5, ob.ty * uLunge - ob.py * 5, C[4], 0.65 * df);
    }

    if (t >= POUNCE && t < POUNCE + 0.5) {
      const u = (t - POUNCE) / 0.5;
      band(p, ob.tx, ob.ty, 8 + ease.outExpo(u) * 26, ob.floorK, 3.0 * (1 - u), (1 - u) * 0.9, shockPal, keep, u < 0.25);
    }

    if (far) return;

    // Pouncing spirit-beast energy silhouette head streak
    if (t < POUNCE + 0.14) {
      const bx = ob.tx * uLunge;
      const by = ob.ty * uLunge - 14 - Math.sin(uLunge * Math.PI) * 14;
      const aFade = t > POUNCE ? 1 - (t - POUNCE) / 0.14 : 1;
      p.glowLine(bx - ob.dx * 18, by - ob.dy * 18 + 6, bx, by, 10, C[4], 0.5 * aFade);
      p.line(bx - ob.dx * 22, by - ob.dy * 22 + 5, bx, by, WHITE, 0.85 * aFade);
    }

    // Savage triple claw rend at impact!
    if (t >= POUNCE && t < POUNCE + 0.45) {
      const cu = (t - POUNCE) / 0.45;
      drawBeastClaw(p, ob.tx, ob.ty - 14, ob.aim + 0.5, 28 * ease.outQuad(clamp(cu * 3)), C, 1 - cu, 2.5);
      drawBeastClaw(p, ob.tx, ob.ty - 12, ob.aim - 0.45, 24 * ease.outQuad(clamp(cu * 3)), C, (1 - cu) * 0.8, 2.0);
    }
    if (t >= POUNCE && t < POUNCE + 0.2) {
      const u = (t - POUNCE) / 0.2;
      flare(p, ob.tx, ob.ty - 14, 28 * (1 - u * 0.5), 1 - u, shockPal);
    }
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!hitDone && t >= POUNCE) {
        hitDone = true;
        lights.add(ob.tx, ob.ty - 12, 46, C[5], 0.92, 0.28);
        for (let k = 0; k < 16; k++) {
          const a = R.range(0, TAU);
          const sp = R.range(45, 120);
          ps.spawn(P.SPARK, ob.tx, ob.ty - 12, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 18, R.range(0.16, 0.36));
        }
        for (let k = 0; k < 6; k++) {
          ps.spawn(P.DUST, ob.tx + R.range(-8, 8), ob.ty - 2, R.range(-48, 48), -R.range(14, 34), R.range(0.32, 0.58), C[3], 5);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
