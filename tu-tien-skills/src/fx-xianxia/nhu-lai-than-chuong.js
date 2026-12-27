// xianxia/nhu-lai-than-chuong — Như Lai Thần Chưởng / Đại Hoang Tù Thiên Chỉ (v2.1 oblique-ready, zero-GC)
import {
  Particles,
  Bits,
  Lights,
  P,
  B,
  Rng,
  fit,
  band,
  sparkle,
  flare,
  clamp,
  smooth,
  ease,
  TAU,
  WHITE,
  READY,
} from "../../../pixelfx/src/core/index.js";
import { drawLotus, DEEP_INK, KEEP_FAR, KEEP_NEAR, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 114;
const SLAM = 0.62;
const D = 2.5;

export const meta = {
  name: "Như Lai Thần Chưởng",
  desc: "Sacred golden mandala opens above (tx, ty) as a colossal sculpted Buddha Palm slams downward onto the lotus crater (floorK=0.5 ready, zero-GC).",
  tags: ["xianxia", "holy", "buddha", "palm", "ultimate", "oblique", "one-shot"],
  size: [280, 180],
  origin: [74, 152],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "target",
  layers: { drawBack: "sacred mandala halo, descending rays, far lotus & far shockwaves", draw: "colossal Buddha Palm, impact flare, petals & sparks" },
  options: {
    palette: ["#241604", "#5c3a0a", "#a36c14", "#e6a824", "#ffdc54", "#fff6b8", "#ffffff"],
    seed: 67,
    floorK: 0.24,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

const PRAYER = { ...READY, turn: 1.0, crouch: 2, lean: -2, fx: 5, fy: -29, bx: 7, by: -29, ffx: 4, fbx: -4 };
const RAISE = { ...READY, turn: 1.1, crouch: 0, lean: -3, fx: -10, fy: -42, bx: 12, by: -42, ffx: -2, fbx: 4 };
const PRESS = { ...READY, crouch: 6, lean: 6, fx: 20, fy: -22, bx: -6, by: -24, ffx: 12, fbx: -10, toeB: true, ghost: 1 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.45, PRAYER],
    [-0.1, RAISE],
    [SLAM - 0.08, { ...RAISE, y: -2 }],
    [SLAM, PRESS, "snap"],
    [1.45, { ...PRESS, crouch: 4, lean: 3 }],
    [2.05, READY],
    [D, READY],
  ],
  hits: [
    { t: SLAM, stop: 0.18, shake: 0.42, amp: 4, push: 3.2, straw: 32, skin: "holy" },
    { t: 0.92, stop: 0.04, shake: 0.15, amp: 2, push: -1.6, straw: 10 },
    { t: 2.1, push: 0, straw: 0, flash: 0, skin: null },
  ],
  dust: [{ t: SLAM, x: 14, n: 8, dir: 1 }],
};

// Pre-allocated finger definitions (zero-GC)
const FINGERS = [
  [-16, 4, -22, -7, 3.6],
  [-10, -6, -11, -24, 3.6],
  [-2.5, -8, -2.5, -28, 3.9],
  [5.5, -7, 6.5, -25, 3.6],
  [13, -3, 15.5, -18, 3.2],
];

function drawBuddhaPalm(p, cx, cy, sc, C, alpha) {
  if (alpha <= 0.02 || sc <= 0.1) return;
  const s = sc;
  p.glow(cx, cy - 4 * s, 30 * s, C[4], 0.44 * alpha);
  p.glow(cx, cy + 2 * s, 14 * s, WHITE, 0.22 * alpha);

  p.ellipse(cx, cy + 5 * s, 16.5 * s, 14.5 * s, DEEP_INK, alpha);
  p.rect(cx - 10 * s, cy + 16 * s, 20 * s, 7 * s, DEEP_INK, alpha);
  for (let i = 0; i < 5; i++) {
    const f = FINGERS[i];
    p.beam(cx + f[0] * s, cy + f[1] * s, cx + f[2] * s, cy + f[3] * s, (f[4] * 2 + 2.2) * s, DEEP_INK, alpha);
  }

  p.ellipse(cx, cy + 5 * s, 15 * s, 13 * s, C[3], alpha);
  p.ellipse(cx - 2 * s, cy + 3 * s, 12.5 * s, 10.5 * s, C[4], alpha);
  p.ellipse(cx - 3.5 * s, cy + 1.5 * s, 8.5 * s, 7.5 * s, C[5], alpha);

  p.rect(cx - 9 * s, cy + 16.5 * s, 18 * s, 5.5 * s, C[2], alpha);
  p.line(cx - 9 * s, cy + 17 * s, cx + 9 * s, cy + 17 * s, C[6], alpha);
  p.line(cx - 8 * s, cy + 19.5 * s, cx + 8 * s, cy + 19.5 * s, WHITE, alpha * 0.8);

  for (let i = 0; i < 5; i++) {
    const f = FINGERS[i];
    p.beam(cx + f[0] * s, cy + f[1] * s, cx + f[2] * s, cy + f[3] * s, f[4] * 2 * s, C[3], alpha);
    p.beam(cx + (f[0] - 0.8) * s, cy + (f[1] - 0.5) * s, cx + (f[2] - 0.8) * s, cy + (f[3] - 0.5) * s, f[4] * 1.25 * s, C[5], alpha);
    p.line(cx + (f[0] - 1.2) * s, cy + f[1] * s, cx + (f[2] - 1.0) * s, cy + f[3] * s, WHITE, alpha * 0.9);
    const mx = (f[0] + f[2]) * 0.52;
    const my = (f[1] + f[3]) * 0.52;
    p.line(cx + (mx - 1.8) * s, cy + my * s, cx + (mx + 1.6) * s, cy + my * s, C[2], alpha * 0.75);
  }

  p.arc(cx - 2 * s, cy + 7 * s, 10 * s, 1.4 * s, -2.5, -0.4, C[2], alpha * 0.85);
  p.ring(cx, cy + 5 * s, 6.2 * s, 1.5 * s, WHITE, alpha);
  p.ring(cx, cy + 5 * s, 3.0 * s, 1.2 * s, C[6], alpha);
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8;
    p.line(cx + Math.cos(a) * 2.8 * s, cy + 5 * s + Math.sin(a) * 2.8 * s, cx + Math.cos(a) * 6.0 * s, cy + 5 * s + Math.sin(a) * 6.0 * s, WHITE, alpha);
  }
  sparkle(p, cx, cy + 5 * s, 5 * s, WHITE, C[5], 0.85 * alpha);
}

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, TX, 0.24, 24, makeObliqueState());
  const compact = ob.noActor;
  const sc = compact ? 0.60 : 1.0;
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const bits = new Bits({ ground: floor });
  const lights = new Lights();
  const shockPal = [WHITE, C[6], C[5], C[3]];
  const shockPal2 = [C[6], C[4], C[2]];

  const petals = new Array(16);
  for (let i = 0; i < petals.length; i++) {
    const a = R.range(-Math.PI, 0);
    petals[i] = {
      x: ob.tx + R.range(-12, 12) * sc,
      y: ob.ty - 5,
      vx: Math.cos(a) * R.range(36, 110) * sc,
      vy: Math.sin(a) * R.range(48, 115) * sc - 16,
      phase: R.range(0, TAU),
      life: R.range(0.7, 1.25),
      age: -1,
    };
  }

  let t = 0;
  let slamDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;

    if (far && t < 1.75) {
      const mFade = smooth(0, 0.24, t) * (1 - smooth(1.25, 1.75, t));
      if (mFade > 0.02) {
        const mr = 30 * sc * ease.outBack(clamp(t / 0.3));
        const my = ob.ty - 88 * sc;
        p.glow(ob.tx, my, mr * 1.4, C[4], 0.42 * mFade);
        p.ring(ob.tx, my, mr, 2, C[6], mFade);
        p.ring(ob.tx, my, mr * 0.72, 1.4, WHITE, mFade * 0.85);
        for (let k = 0; k < 12; k++) {
          const a = t * 0.7 + (k * TAU) / 12;
          p.line(ob.tx + Math.cos(a) * mr * 0.72, my + Math.sin(a) * mr * 0.72, ob.tx + Math.cos(a) * mr, my + Math.sin(a) * mr, C[5], mFade);
        }
        for (let k = -2; k <= 2; k++) {
          const rx = ob.tx + k * 10 * sc;
          p.glowLine(rx, my, rx + k * 4 * sc, ob.ty, 8 * sc, C[4], 0.22 * mFade);
        }
      }
    }

    if (t >= SLAM) {
      const since = t - SLAM;
      const craterFade = 1 - smooth(1.2, D - SLAM - 0.05, since);
      if (craterFade > 0.02) {
        drawLotus(p, ob.tx, ob.ty + 1, 40 * sc, ob.floorK, ease.outBack(clamp(since / 0.28)), since * 0.5, C, far, craterFade * 0.9);
      }
      if (since < 0.65) {
        const u = since / 0.65;
        band(p, ob.tx, ob.ty, (12 + ease.outExpo(u) * 58) * sc, ob.floorK, 4.8 * sc * (1 - u), 1 - u, shockPal, keep, u < 0.25);
        if (u > 0.1) {
          const u2 = clamp((u - 0.1) / 0.82);
          band(p, ob.tx, ob.ty, (8 + ease.outQuad(u2) * 40) * sc, ob.floorK, 2.8 * sc * (1 - u2), (1 - u2) * 0.8, shockPal2, keep, false);
        }
      }
    }

    if (far) return;

    if (t >= 0.12 && t < 2.25) {
      let py = ob.ty - 88 * sc;
      let psc = 0.68 * sc;
      let alpha = clamp((t - 0.12) / 0.22);
      if (t < 0.44) {
        const u = clamp((t - 0.12) / 0.32);
        py = ob.ty - 88 * sc + u * 6 * sc;
        psc = (0.62 + ease.outBack(u) * 0.34) * sc;
      } else if (t < SLAM) {
        const u = ease.inQuad((t - 0.44) / (SLAM - 0.44));
        py = ob.ty - 82 * sc + u * 62 * sc;
        psc = (0.96 + u * 0.12) * sc;
        for (let k = -2; k <= 2; k++) p.line(ob.tx + k * 10 * sc, py - 28 * sc, ob.tx + k * 10 * sc, py - 10 * sc, WHITE, 0.7);
      } else {
        const since = t - SLAM;
        const press = Math.min(1, since / 0.14);
        py = ob.ty - 20 * sc + press * 4 * sc;
        psc = (1.08 - press * 0.06) * sc;
        alpha = 1 - smooth(1.0, 1.6, since);
      }
      drawBuddhaPalm(p, ob.tx, py, psc, C, alpha);
    }

    if (t >= SLAM && t < SLAM + 0.25) {
      const u = (t - SLAM) / 0.25;
      flare(p, ob.tx, ob.ty - 10 * sc, 48 * sc * (1 - u * 0.6), 1 - u, shockPal);
    }

    for (let i = 0; i < petals.length; i++) {
      const pt = petals[i];
      if (pt.age < 0 || pt.age >= pt.life) continue;
      const a = 1 - smooth(0.6, 1, pt.age / pt.life);
      p.px(pt.x, pt.y, WHITE);
      p.dot(pt.x + 1, pt.y + (Math.sin(pt.age * 9 + pt.phase) > 0 ? 1 : 0), C[5], a);
      p.glow(pt.x, pt.y, 4, C[5], 0.32 * a);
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
        lights.add(ob.tx, ob.ty - 8, 72 * sc, WHITE, 1.2, 0.4);
        for (let i = 0; i < petals.length; i++) petals[i].age = 0;
        for (let k = 0; k < (compact ? 16 : 30); k++) {
          const a = R.range(-Math.PI, 0);
          const sp = R.range(compact ? 28 : 50, compact ? 105 : 200) * sc;
          ps.spawn(P.SPARK, ob.tx + R.range(-10, 10) * sc, ob.ty - 4, Math.cos(a) * sp, Math.sin(a) * sp - 18, R.range(0.18, compact ? 0.36 : 0.5));
        }
        for (let k = 0; k < (compact ? 8 : 14); k++) {
          bits.add({
            kind: B.CHUNK, x: ob.tx + R.range(-14, 14) * sc, y: ob.ty - 2,
            vx: R.range(-120, 120) * sc, vy: R.range(-160, -50) * sc,
            a: R.range(0, TAU), va: R.range(-10, 10), s: R.range(1.4, 2.6), c: C[2],
            life: R.range(0.5, 0.95), bounce: 0.32,
          });
        }
      }
      for (let i = 0; i < petals.length; i++) {
        const pt = petals[i];
        if (pt.age < 0 || pt.age >= pt.life) continue;
        pt.age += dt;
        pt.vx *= 1 - 1.6 * dt;
        pt.vy += 85 * dt;
        pt.x += (pt.vx + Math.sin(pt.age * 7 + pt.phase) * 16 * sc) * dt;
        pt.y = Math.min(ob.ty - 1, pt.y + pt.vy * dt);
      }
      ps.update(dt);
      bits.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
