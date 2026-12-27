// xianxia/nguthu-ap-che — Ngự Thú Tông Artifact: Áp Chế (guard-breaking heavy paw pin ring around beast)
import { Particles, Bits, Lights, P, B, Rng, fit, band, flare, clamp, smooth, ease, TAU, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.75;
const SLAM = 0.45;

export const meta = {
  name: "Áp Chế",
  desc: "Spirit beast drops a crushing golden-earth paw stamp breaking guards in a 1-tile circle around the beast.",
  tags: ["xianxia", "ngu_thu_tong", "beast", "guard_break", "artifact", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "companion",
  layers: {
    casterParts: "none",
    companionParts: "descending spectral beast paw seal, cracking earth chunks & guard-break shock ring around beast",
    drawBack: "far ground crack ring & warning circle",
    draw: "descending golden beast paw print, flare, stone chunks & dust",
  },
  options: {
    palette: ["#102014", "#284d22", "#527d32", "#8f6a38", "#c8a248", "#f0dc8c", "#ffffff"],
    seed: 214,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 40 },
  poses: [[-0.25, READY], [SLAM, { ...READY, crouch: 4, lean: 4 }, "snap"], [1.2, READY], [D, READY]],
  hits: [{ t: SLAM, stop: 0.14, shake: 0.28, amp: 3, push: 2.0, straw: 20 }],
};

function drawPawSeal(p, cx, cy, sc, C, alpha) {
  p.glow(cx, cy, 24 * sc, C[4], 0.42 * alpha);
  p.ellipse(cx, cy + 4 * sc, 9.5 * sc, 6.8 * sc, DEEP_INK, alpha);
  p.ellipse(cx, cy + 4 * sc, 8 * sc, 5.5 * sc, C[4], alpha);
  p.ellipse(cx, cy + 3 * sc, 4.5 * sc, 3 * sc, C[5], alpha);
  for (let i = 0; i < 4; i++) {
    const a = -2.45 + i * 0.6;
    const tx = cx + Math.cos(a) * 11 * sc;
    const ty = cy + Math.sin(a) * 8 * sc;
    p.circle(tx, ty, 3.6 * sc, DEEP_INK, alpha);
    p.circle(tx, ty, 2.5 * sc, C[5], alpha);
    p.px(tx - 0.5, ty - 1, WHITE);
  }
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 24, 0.5, 16, makeObliqueState());
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();
  const shockPal = [WHITE, C[5], C[3], DEEP_INK];

  let t = 0;
  let slamDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    const fade = 1 - smooth(1.25, D - 0.04, t);

    // Telegraph warning ring (0..SLAM) then crushing shockwave (SLAM+)
    if (t < SLAM) {
      const wr = 26 + (t / SLAM) * 4;
      band(p, ob.tx, ob.ty, wr, ob.floorK, 1.8, clamp(t / 0.16) * 0.85, shockPal, keep, false);
    } else {
      const u = clamp((t - SLAM) / 0.58);
      band(p, ob.tx, ob.ty, 10 + ease.outExpo(u) * 32, ob.floorK, 4.0 * (1 - u), (1 - u), shockPal, keep, u < 0.25);
      // Cracked ground claw rays
      if (far) {
        for (let k = 0; k < 6; k++) {
          const a = (k * TAU) / 6 + 0.3;
          p.line(ob.tx, ob.ty, ob.tx + Math.cos(a) * 28, ob.ty + Math.sin(a) * 28 * ob.floorK, DEEP_INK, fade * 0.72);
        }
      }
    }

    if (far) return;

    const py = t < SLAM ? ob.ty - 52 + ease.inQuad(t / SLAM) * 48 : ob.ty - 4;
    if (fade > 0.02) {
      drawPawSeal(p, ob.tx, py, t < SLAM ? 0.9 + (t / SLAM) * 0.25 : 1.15, C, fade);
    }
    if (t >= SLAM && t < SLAM + 0.22) {
      const u = (t - SLAM) / 0.22;
      flare(p, ob.tx, ob.ty - 6, 30 * (1 - u * 0.5), 1 - u, shockPal);
    }
    bits.draw(p);
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!slamDone && t >= SLAM) {
        slamDone = true;
        lights.add(ob.tx, ob.ty - 6, 48, C[5], 1.0, 0.3);
        for (let k = 0; k < 14; k++) {
          const a = R.range(-Math.PI, 0);
          const sp = R.range(45, 115);
          ps.spawn(P.SPARK, ob.tx, ob.ty - 4, Math.cos(a) * sp, Math.sin(a) * sp - 20, R.range(0.16, 0.36));
        }
        for (let k = 0; k < 8; k++) {
          bits.add({ kind: B.CHUNK, x: ob.tx + R.range(-10, 10), y: ob.ty - 2, vx: R.range(-85, 85), vy: R.range(-120, -45), a: R.range(0, TAU), va: R.range(-8, 8), s: 1.8, c: C[3], life: R.range(0.4, 0.78), bounce: 0.3 });
        }
      }
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
