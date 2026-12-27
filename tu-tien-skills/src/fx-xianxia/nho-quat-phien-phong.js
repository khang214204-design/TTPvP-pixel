// xianxia/nho-quat-phien-phong — Nho Môn Artifact: Quạt Phiến Phong (folding fan wind cone that knocks back & deflects projectiles)
import { Particles, Lights, P, Rng, fit, band, clamp, smooth, ease, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, KEEP_FAR, KEEP_NEAR, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.5;
const GUST = 0.2;

export const meta = {
  name: "Quạt Phiến Phong",
  desc: "Opens an ornate scholarly folding fan and unleashes layered jade-ivory wind arcs along aim to knock back foes and deflect projectiles.",
  tags: ["xianxia", "nho_mon", "fan", "wind", "artifact", "deflect", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far wind floor bands", draw: "folding scholar fan, swirling gale crescents & reflected spark barrier" },
  options: {
    palette: ["#0d111a", "#1c2638", "#2d6b58", "#48b08e", "#a2e8c8", "#f0ebd8", "#ffffff"],
    seed: 204,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 48 },
  poses: [[-0.2, READY], [GUST, { ...READY, crouch: 2, lean: 4, fx: 18, fy: -24, ghost: 1 }, "snap"], [1.1, READY], [D, READY]],
  hits: [{ t: GUST + 0.08, stop: 0.06, shake: 0.14, amp: 2, push: 3.2, straw: 12 }],
};

const _fanPts = makeBuf(7);
const _arcPts = makeBuf(9);

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 48, 0.5, 44, makeObliqueState());
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[2]] });
  const lights = new Lights();
  const windPal = [WHITE, C[5], C[4], C[2]];

  let t = 0;
  let burstDone = false;

  function drawFan(p, cx, cy, open, C, alpha) {
    const r = 13 * open;
    setPt(_fanPts, 0, cx, cy);
    for (let i = 0; i < 6; i++) {
      const a = ob.aim - 0.95 + (i / 5) * 1.9;
      setPt(_fanPts, i + 1, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8);
    }
    p.poly(_fanPts, DEEP_INK, alpha);
    p.poly(_fanPts, C[5], alpha * 0.95);
    for (let i = 1; i <= 5; i++) {
      p.line(cx, cy, _fanPts[i][0], _fanPts[i][1], C[1], alpha * 0.85);
    }
    p.line(_fanPts[1][0], _fanPts[1][1], _fanPts[6][0], _fanPts[6][1], C[3], alpha * 0.7);
  }

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    if (t >= GUST && t < GUST + 0.72) {
      const u = (t - GUST) / 0.72;
      band(p, ob.dx * (12 + u * 26), ob.dy * (12 + u * 26), 12 + u * 28, ob.floorK, 2.2 * (1 - u), (1 - u) * 0.85, windPal, keep, false);
    }
    if (far) return;

    const fanFade = smooth(0, 0.14, t) * (1 - smooth(0.85, D - 0.1, t));
    if (fanFade > 0.02) {
      drawFan(p, ob.dx * 12, ob.dy * 12 - 14, ease.outBack(clamp(t / 0.2)), C, fanFade);
    }

    // 3 curved deflecting gale crescents surging forward along aim
    if (t >= GUST) {
      const since = t - GUST;
      for (let wi = 0; wi < 3; wi++) {
        const wu = (since - wi * 0.1) / 0.52;
        if (wu < 0 || wu > 1) continue;
        const d = 14 + ease.outQuad(wu) * 44;
        const rad = 14 + wu * 18;
        const wa = (1 - wu) * 0.92;
        for (let k = 0; k <= 8; k++) {
          const ang = ob.aim - 0.82 + (k / 8) * 1.64;
          setPt(_arcPts, k, ob.dx * d * 0.45 + Math.cos(ang) * rad, ob.dy * d * 0.45 - 14 + Math.sin(ang) * rad * ob.floorK);
        }
        p.polyline(_arcPts, wi === 0 ? WHITE : C[5], wa);
        p.glowLine(_arcPts[2][0], _arcPts[2][1], _arcPts[6][0], _arcPts[6][1], 5, C[4], wa * 0.55);
      }
    }
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!burstDone && t >= GUST) {
        burstDone = true;
        lights.add(ob.dx * 18, ob.dy * 18 - 14, 34, C[5], 0.72, 0.24);
        for (let k = 0; k < 14; k++) {
          const a = ob.aim + R.range(-0.7, 0.7);
          const sp = R.range(55, 130);
          ps.spawn(P.MOTE, ob.dx * 12, ob.dy * 12 - 14, Math.cos(a) * sp, Math.sin(a) * sp * ob.floorK - 8, R.range(0.24, 0.48), k & 1 ? WHITE : C[4]);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
