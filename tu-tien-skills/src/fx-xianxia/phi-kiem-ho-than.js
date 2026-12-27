// xianxia/phi-kiem-ho-than — Thanh Trúc Phong Vân Kiếm Hạp / Ngự Kiếm Phi Thứ (v2.1 oblique-ready, zero-GC)
import {
  Particles,
  Lights,
  P,
  Rng,
  fit,
  band,
  sparkle,
  clamp,
  smooth,
  ease,
  TAU,
  WHITE,
  READY,
} from "../../../pixelfx/src/core/index.js";
import { drawFlyingSword, KEEP_FAR, KEEP_NEAR, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const TX = 114;
const D = 2.05;

export const meta = {
  name: "Phi Kiếm Hộ Thân",
  desc: "Seven flying swords orbit the caster with spirit ribbons and pierce (tx, ty) sequentially along oblique aim arcs (floorK=0.5 ready, zero-GC).",
  tags: ["xianxia", "sword", "artifact", "homing", "oblique", "one-shot"],
  size: [264, 152],
  origin: [64, 134],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "caster",
  layers: { drawBack: "far orbital swords & guard ring", draw: "near orbital swords, homing darts, impact glints & sparks" },
  options: {
    palette: ["#051a14", "#0c4a38", "#168a68", "#2fd49c", "#8efad4", "#e6fff6", "#ffffff"],
    seed: 37,
    floorK: 0.22,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

const GUARD = { ...READY, weapon: "sword", fx: 12, fy: -21, sa: -0.75 };
const SEAL = { ...GUARD, turn: 0.9, crouch: 2, lean: -2, fx: 2, fy: -34, bx: 11, by: -26, sa: -1.4 };
const COMMAND = { ...GUARD, crouch: 3, lean: 4, fx: 20, fy: -27, bx: -6, by: -22, sa: 0.08, ffx: 11, fbx: -8 };

export const act = {
  target: { x: TX },
  poses: [
    [-0.32, GUARD],
    [-0.08, SEAL],
    [0.52, SEAL],
    [0.6, COMMAND, "snap"],
    [1.45, { ...COMMAND, crouch: 2, lean: 2 }],
    [1.85, GUARD],
    [D, GUARD],
  ],
  hits: [
    { t: 0.84, stop: 0.07, shake: 0.14, amp: 2, push: 1.6, straw: 10, flash: 0.06 },
    { t: 1.06, stop: 0.05, shake: 0.12, amp: 2, push: -1.2, straw: 10, flash: 0.06 },
    { t: 1.28, stop: 0.08, shake: 0.18, amp: 2, push: 2.2, straw: 14, flash: 0.07 },
  ],
  dust: [{ t: 0.6, x: 10, n: 5, dir: 1 }],
};

const _stCur = { x: 0, y: 0, ang: 0, far: false, alpha: 0, ok: false };
const _stPrev = { x: 0, y: 0, ang: 0, far: false, alpha: 0, ok: false };
const _trailPts = makeBuf(5);
const _trailValid = new Uint8Array(5);

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, TX, 0.22, 46, makeObliqueState());
  const compact = ob.noActor;
  const sc = compact ? 0.72 : 1.0;
  const floor = () => ob.ty;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[6], C[5], C[3]] });
  const lights = new Lights();

  const orbPal = [WHITE, C[6], C[4], C[2]];
  const floorPal = [C[6], C[4], C[2]];

  const N = 7;
  const swords = new Array(N);
  for (let i = 0; i < N; i++) {
    const launchT = 0.62 + i * 0.105;
    const flight = 0.22;
    const arcLat = ((i % 3) - 1) * 26 * sc + (i % 2 === 0 ? -8 : 8) * sc;
    swords[i] = {
      phase0: (i * TAU) / N,
      orbitR: (24 + (i % 2) * 5) * sc,
      orbitZ: (22 + ((i % 3) - 1) * 5) * sc,
      launchT,
      hitT: launchT + flight,
      endT: launchT + flight + 0.22,
      arcLat,
      hitY: ob.ty - 20 * sc + R.range(-8, 6) * sc,
      len: (16 + (i % 3) * 2) * sc,
      hitDone: false,
    };
  }

  let t = 0;

  function evalSword(s, tt, out) {
    if (tt < 0.02 || tt >= s.endT) { out.ok = false; return out; }
    out.ok = true;
    if (tt < s.launchT) {
      const open = ease.outBack(clamp(tt / 0.26));
      const angOrb = s.phase0 + tt * 5.2;
      const x = Math.cos(angOrb) * s.orbitR * open;
      const y = -s.orbitZ + Math.sin(angOrb) * s.orbitR * ob.floorK * 0.72 * open;
      const far = Math.sin(angOrb) < 0;
      const tanAng = Math.atan2(Math.cos(angOrb) * ob.floorK * 0.72, -Math.sin(angOrb));
      const aimAng = Math.atan2(s.hitY - y, ob.tx - x);
      const blend = smooth(s.launchT - 0.14, s.launchT, tt);
      out.x = x; out.y = y; out.ang = tanAng + (aimAng - tanAng) * blend; out.far = far; out.alpha = clamp(tt / 0.12);
      return out;
    }
    const u = (tt - s.launchT) / (s.hitT - s.launchT);
    const ang0 = s.phase0 + s.launchT * 5.2;
    const sx = Math.cos(ang0) * s.orbitR;
    const sy = -s.orbitZ + Math.sin(ang0) * s.orbitR * ob.floorK * 0.72;
    const mx = (sx + ob.tx) * 0.5 + ob.px * s.arcLat;
    const my = (sy + s.hitY) * 0.5 + ob.py * s.arcLat - Math.abs(s.arcLat) * 0.35;
    const ex = ob.tx + ob.dx * 16 * sc;
    const ey = s.hitY + ob.dy * 16 * sc;
    const clU = Math.min(1.3, u);
    const k = clU <= 1 ? ease.inQuad(clU) : 1 + (clU - 1) * 0.85;
    const tb = clamp(k * 0.82, 0, 1);
    const inv = 1 - tb;
    out.x = inv * inv * sx + 2 * inv * tb * mx + tb * tb * ex;
    out.y = inv * inv * sy + 2 * inv * tb * my + tb * tb * ey;
    out.ang = Math.atan2(2 * inv * (my - sy) + 2 * tb * (ey - my), 2 * inv * (mx - sx) + 2 * tb * (ex - mx));
    out.far = false;
    out.alpha = u > 1 ? 1 - clamp((tt - s.hitT) / (s.endT - s.hitT)) : 1;
    return out;
  }

  function drawLayer(p, far) {
    if (t >= D) return;
    const keep = far ? KEEP_FAR : KEEP_NEAR;
    if (t < 1.25) {
      const rFade = smooth(0, 0.18, t) * (1 - smooth(0.8, 1.25, t));
      if (rFade > 0.02) {
        band(p, 0, -20 * sc, 25 * sc * ease.outQuad(clamp(t / 0.25)), ob.floorK * 0.85, 2.0, rFade * 0.72, orbPal, keep, false);
        band(p, 0, 0, 20 * sc, ob.floorK, 1.6, rFade * 0.5, floorPal, keep, false);
      }
    }

    for (let i = 0; i < N; i++) {
      const s = swords[i];
      evalSword(s, t, _stCur);
      if (!_stCur.ok || _stCur.far !== far) continue;

      let cnt = 0;
      for (let k = 4; k >= 0; k--) {
        evalSword(s, t - k * 0.026, _stPrev);
        if (_stPrev.ok) {
          setPt(_trailPts, cnt, _stPrev.x, _stPrev.y);
          _trailValid[cnt] = 1;
          cnt++;
        }
      }
      for (let j = 1; j < cnt; j++) {
        const u = j / (cnt - 1);
        p.line(_trailPts[j - 1][0], _trailPts[j - 1][1], _trailPts[j][0], _trailPts[j][1], u > 0.65 ? C[6] : C[4], _stCur.alpha * u * 0.9);
        if (j === cnt - 1) p.glowLine(_trailPts[j - 1][0], _trailPts[j - 1][1], _trailPts[j][0], _trailPts[j][1], 5, C[5], _stCur.alpha * 0.5);
      }

      drawFlyingSword(p, _stCur.x, _stCur.y, _stCur.ang, s.len, C, { alpha: _stCur.alpha, glowK: t >= s.launchT ? 0.8 : 0.45 });
    }

    if (!far) {
      for (let i = 0; i < N; i++) {
        const s = swords[i];
        if (t >= s.hitT && t < s.hitT + 0.18) {
          const u = (t - s.hitT) / 0.18;
          sparkle(p, ob.tx, s.hitY, 9 * sc * (1 - u * 0.45), WHITE, C[5], (1 - u) * 0.95);
        }
      }
      ps.draw(p);
      lights.draw(p);
    }
  }

  return {
    update(dt) {
      t += dt;
      for (let i = 0; i < N; i++) {
        const s = swords[i];
        if (!s.hitDone && t >= s.hitT) {
          s.hitDone = true;
          lights.add(ob.tx, s.hitY, 26 * sc, WHITE, 0.78, 0.22);
          for (let k = 0; k < (compact ? 6 : 9); k++) {
            const a = R.range(0, TAU);
            const sp = R.range(45, compact ? 110 : 175);
            ps.spawn(P.SPARK, ob.tx + R.range(-3, 3), s.hitY, Math.cos(a) * sp, Math.sin(a) * sp - 15, R.range(0.14, 0.3));
          }
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
