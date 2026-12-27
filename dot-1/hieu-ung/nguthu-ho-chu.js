// xianxia/nguthu-ho-chu — Ngự Thú Tông Secret: Linh Thú Hộ Chủ (interposing beast ward wall between caster and foe)
import { Particles, Lights, P, Rng, fit, clamp, smooth, ease, WHITE, READY } from "../../../pixelfx/src/core/index.js";
import { DEEP_INK, drawObliqueRing, makeBuf, setPt, makeObliqueState, resolveObliqueParams } from "./_xianxia-lib.js";

const D = 1.9;

export const meta = {
  name: "Linh Thú Hộ Chủ",
  desc: "Summons a verdant spirit-beast protective ward arc standing between the cultivator and incoming threats along aim.",
  tags: ["xianxia", "ngu_thu_tong", "beast", "shield", "secret", "oblique", "one-shot"],
  size: [160, 170],
  origin: [80, 105],
  duration: D,
  loop: false,
  fps: 30,
  bg: "ground",
  actor: 2,
  attachTo: "both",
  layers: {
    casterParts: "protective tether link from caster to ward",
    companionParts: "spirit-beast emerald shield wall standing in front along aim",
    drawBack: "far base anchor ring & tether glow",
    draw: "interposing curved spirit barrier, carved beast crest & drifting emerald motes",
  },
  options: {
    palette: ["#102014", "#284d22", "#527d32", "#8f6a38", "#c8a248", "#f0dc8c", "#ffffff"],
    seed: 215,
    floorK: 0.5,
    aim: 0,
    tx: undefined,
    ty: undefined,
    noActor: false,
  },
};

export const act = {
  target: { x: 34 },
  poses: [[-0.2, READY], [0.15, { ...READY, crouch: 2, fx: 14, fy: -26 }], [1.5, READY], [D, READY]],
  hits: [{ t: 0.2, stop: 0, shake: 0.08, amp: 1, target: false }],
};

const _wallPts = makeBuf(9);

export function create(o) {
  const C = fit(o.palette, 7);
  const R = new Rng(o.seed);
  const ob = resolveObliqueParams(o, 26, 0.5, 26, makeObliqueState());
  const floor = () => 0;
  const ps = new Particles({ rng: R, ground: floor, sparks: [WHITE, C[5], C[4], C[2]] });
  const lights = new Lights();

  let t = 0;
  let burstDone = false;

  function drawLayer(p, far) {
    if (t >= D) return;
    const open = ease.outBack(clamp(t / 0.28));
    const fade = smooth(0, 0.14, t) * (1 - smooth(1.45, D - 0.05, t));
    const wx = ob.dx * 22;
    const wy = ob.dy * 22;

    drawObliqueRing(p, wx, wy, 16 * open, ob.floorK, 1.8, C[4], far, fade * 0.8);
    if (far) {
      p.glowLine(0, -10, wx, wy - 10, 8, C[2], 0.3 * fade);
      p.line(0, -10, wx, wy - 10, C[4], 0.7 * fade);
      return;
    }

    // Curved standing spirit-beast shield barrier perpendicular to aim
    const halfSpan = 22 * open;
    const h = 32 * open;
    for (let i = 0; i <= 8; i++) {
      const f = (i / 8) * 2 - 1;
      const bow = (1 - f * f) * 7;
      setPt(_wallPts, i, wx + ob.px * f * halfSpan + ob.dx * bow, wy + ob.py * f * halfSpan + ob.dy * bow);
    }
    for (let i = 1; i <= 8; i++) {
      const ax = _wallPts[i - 1][0], ay = _wallPts[i - 1][1];
      const bx = _wallPts[i][0], by = _wallPts[i][1];
      p.beam(ax, ay - h * 0.5, bx, by - h * 0.5, h * 0.9, C[1], 0.36 * fade);
      p.line(ax, ay, bx, by, DEEP_INK, 0.85 * fade);
      p.line(ax, ay - h, bx, by - h, WHITE, 0.9 * fade);
    }
    // Luminous vertical shield ribs & beast fang crest in center
    p.glow(wx + ob.dx * 7, wy + ob.dy * 7 - h * 0.5, 22, C[4], 0.34 * fade);
    p.line(wx + ob.dx * 7, wy + ob.dy * 7, wx + ob.dx * 7, wy + ob.dy * 7 - h, C[5], fade);
    ps.draw(p);
    lights.draw(p);
  }

  return {
    update(dt) {
      t += dt;
      if (!burstDone && t >= 0.14) {
        burstDone = true;
        lights.add(ob.dx * 22, ob.dy * 22 - 14, 34, C[5], 0.72, 0.3);
        for (let k = 0; k < 12; k++) {
          const f = R.range(-1, 1);
          ps.spawn(P.MOTE, ob.dx * 22 + ob.px * f * 18, ob.dy * 22 - R.range(4, 24), 0, -R.range(18, 40), R.range(0.45, 0.8), k & 1 ? WHITE : C[5]);
        }
      }
      ps.update(dt);
      lights.update(dt);
    },
    drawBack(p) { drawLayer(p, true); },
    draw(p) { drawLayer(p, false); },
  };
}
