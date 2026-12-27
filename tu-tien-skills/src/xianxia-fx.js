// Tu Tiên Skill VFX Engine powered by real pixelfx core & effects.
// Wraps single pixelfx effects, moves/* sequences, and custom chain() compositions
// with Xianxia palettes, 3D-rigged cultivator stances, hit-stop, shake, and target reactions.

import {
  createFrame,
  clearFrame,
  createAct as pixelfxCreateAct,
  createFx,
  chain,
  composite,
  backdrop,
  READY,
  STAND,
  PAL,
  SKINS,
  actBounds,
  actSpan,
  actTiming,
  poseAt,
  shiftKeys,
  shiftHits,
  fit,
  hex,
  WHITE,
  TAU,
} from "../../pixelfx/src/core/index.js";

export {
  createFrame,
  clearFrame,
  createFx,
  chain,
  composite,
  backdrop,
  backdrop as renderBackdrop,
  READY,
  STAND,
  PAL,
  SKINS,
  actBounds,
  actSpan,
  actTiming,
  poseAt,
  shiftKeys,
  shiftHits,
  hex,
};

/**
 * Wrap pixelfx createAct so oblique parameters (`floorK`, `aim`, `tx`, `ty`, `noActor`) forward directly
 * into bespoke xianxia/* modules, and `noActor: true` suppresses both hero and target dummy automatically.
 */
export function createAct(mod, o = {}) {
  const inst = pixelfxCreateAct(mod, o);
  if (o?.noActor) {
    const rawDraw = inst.draw.bind(inst);
    inst.draw = (frame, drawOpts) => rawDraw(frame, { body: false, target: false, ...(drawOpts || {}) });
  }
  return inst;
}

/** Weapon archetype -> pixelfx rig.js WEAPONS key */
export const WEAPON_RIG_MAP = {
  sword: "sword",
  blade: "greatsword",
  spear: "spear",
  fist: null,
  claw: "claw",
  bow: "bow",
  staff: "spear",
  instrument: "handle",
  talisman: "handle",
  vessel: "hammer",
};

/**
 * Ultra-lightweight (<0.2ms) procedural Xianxia impact flash + radial slash speed-lines.
 * Replaces synchronous 8×320×180 mask precomputation of `impacts/impact-frame` at runtime
 * so there is ZERO 200ms main-thread freeze during combat animations.
 */
const FAST_IMPACT_FLASH_FX = {
  meta: {
    name: "Xianxia Impact Flash",
    size: [140, 110],
    origin: [70, 55],
    duration: 0.34,
    loop: false,
    fps: 30,
    bg: "ground",
    options: {
      palette: ["#1a1428", "#483078", "#8860d8", "#c8a8ff", "#eef0ff", "#ffffff", "#ffffff"],
      seed: 1,
    },
  },
  draw(p, t, o) {
    const D = 0.34;
    if (t < 0 || t >= D) return;
    const u = t / D;
    const ramp = fit(o.palette || this.meta.options.palette, 7);
    const fade = 1 - u;

    // Crisp 2-frame impact core flash + expanding kinetic ring
    if (u < 0.24) {
      const rCore = 12 + u * 55;
      p.circle(0, 0, rCore * 0.55, WHITE);
      p.glow(0, 0, rCore * 2.1, ramp[5], 0.95);
    } else {
      p.glow(0, 0, 22 + u * 36, ramp[4], 0.55 * fade);
    }

    // 10 crisp radial slash/speed rays expanding outward (zero per-pixel full-screen loop!)
    const rays = 10;
    const inner = 8 + u * 26;
    const outer = 22 + u * 58;
    const col = u < 0.3 ? WHITE : ramp[5];
    const col2 = ramp[3];
    for (let i = 0; i < rays; i++) {
      const a = (i * TAU) / rays + (i & 1 ? 0.14 : -0.06);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const lenScale = i % 2 === 0 ? 1.0 : 0.72;
      p.line(ca * inner, sa * inner, ca * outer * lenScale, sa * outer * lenScale, i % 2 === 0 ? col : col2);
    }

    // Crosshair sword-glint flare
    const cross = (1 - u) * 34;
    if (cross > 2) {
      p.line(-cross, 0, cross, 0, WHITE);
      p.line(0, -cross * 0.65, 0, cross * 0.65, ramp[5]);
    }
  },
};

/** Exact child-cue definitions for pixelfx moves/* so palette swaps propagate cleanly. */
const MOVE_RECOLOR_SPECS = {
  "moves/sword-combo": (m, pal) => [
    { fx: m["melee/sword-slash"], t: 0, ...palOpt(m["melee/sword-slash"], pal) },
    { fx: m["melee/double-slash"], t: 0.5, x: 10, ...palOpt(m["melee/double-slash"], pal) },
    { fx: m["melee/heavy-cleave"], t: 1.04, x: 20, ...palOpt(m["melee/heavy-cleave"], pal) },
  ],
  "moves/dash-strike": (m, pal) => [
    { fx: m["melee/sword-slash"], t: 0.16, x: 116, ...palOpt(m["melee/sword-slash"], pal) },
    { fx: m["impacts/crit-hit"], t: 0.22, x: 166, height: 28, ...palOpt(m["impacts/crit-hit"], pal) },
  ],
  "moves/arrow-shot": (m, pal) => [
    { fx: m["projectiles/arrow"], t: 0.56, until: 0.8, x: (t) => 30 + (t - 0.56) * ((180 - 30) / 0.24), y: -28, ...palOpt(m["projectiles/arrow"], pal) },
    { fx: m["impacts/hit-spark"], t: 0.8, x: 170, height: 30, ...palOpt(m["impacts/hit-spark"], pal) },
  ],
  "moves/earth-stomp": (m, pal) => [
    { fx: m["nature/earth-spike"], t: 0.06, x: 112, ...palOpt(m["nature/earth-spike"], pal) },
  ],
  "moves/ground-pound": (m, pal) => [
    { fx: m["impacts/ground-slam"], t: 0.62, ...palOpt(m["impacts/ground-slam"], pal) },
  ],
  "moves/holy-smite": (m, pal) => [
    { fx: m["holy/smite"], t: 0, x: 118, ...palOpt(m["holy/smite"], pal) },
  ],
  "moves/lightning-call": (m, pal) => [
    { fx: m["lightning/lightning-strike"], t: 0, x: 130, ...palOpt(m["lightning/lightning-strike"], pal) },
  ],
  "moves/fireball-throw": (m, pal) => [
    { fx: m["arcane/spell-charge"], t: 0.08, until: 0.95, ...palOpt(m["arcane/spell-charge"], pal) },
    { fx: m["fire/fireball"], t: 0.95, until: 1.41, x: (t) => 28 + (t - 0.95) * 340, y: -22, ...palOpt(m["fire/fireball"], pal) },
    { fx: m["explosions/small-explosion"], t: 1.41, x: 190, ...palOpt(m["explosions/small-explosion"], pal) },
  ],
  "moves/ice-lance-throw": (m, pal) => [
    { fx: m["arcane/spell-charge"], t: 0.06, until: 0.8, ...palOpt(m["arcane/spell-charge"], pal) },
    { fx: m["ice/ice-lance"], t: 0.8, until: 1.14, x: (t) => 34 + (t - 0.8) * ((170 - 34) / 0.34), y: -24, ...palOpt(m["ice/ice-lance"], pal) },
    { fx: m["ice/snowflake-burst"], t: 1.14, x: 170, y: -26, ...palOpt(m["ice/snowflake-burst"], pal) },
  ],
  "moves/meteor-call": (m, pal) => [
    { fx: m["arcane/magic-circle-cast"], t: 0, ...palOpt(m["arcane/magic-circle-cast"], pal) },
    { fx: m["fire/meteor"], t: 2.05 - 0.62, x: 170, ...palOpt(m["fire/meteor"], pal) },
  ],
};

const MOVE_CHILD_IDS = {
  "moves/sword-combo": ["melee/sword-slash", "melee/double-slash", "melee/heavy-cleave"],
  "moves/dash-strike": ["melee/sword-slash", "impacts/crit-hit"],
  "moves/arrow-shot": ["projectiles/arrow", "impacts/hit-spark"],
  "moves/earth-stomp": ["nature/earth-spike"],
  "moves/ground-pound": ["impacts/ground-slam"],
  "moves/holy-smite": ["holy/smite"],
  "moves/lightning-call": ["lightning/lightning-strike"],
  "moves/fireball-throw": ["arcane/spell-charge", "fire/fireball", "explosions/small-explosion"],
  "moves/ice-lance-throw": ["arcane/spell-charge", "ice/ice-lance", "ice/snowflake-burst"],
  "moves/meteor-call": ["arcane/magic-circle-cast", "fire/meteor"],
};

function palOpt(mod, pal) {
  return pal && mod?.meta?.options?.palette ? { palette: pal } : {};
}

/**
 * Clamp an act's poses, hits, and dust timestamps to `<= maxDur` so `actSpan(mod).to <= maxDur`.
 * Preserves the final recovery pose at `maxDur` and ensures any skin-reset hit still fires before end.
 */
function clampActDuration(act, maxDur) {
  if (!act) return act;
  const out = { ...act };

  if (Array.isArray(act.poses) && act.poses.length > 0) {
    const kept = act.poses.filter((k) => k[0] <= maxDur);
    const hadLater = act.poses.length > kept.length;
    if (kept.length === 0) {
      out.poses = [[0, { ...READY }], [maxDur, { ...READY }]];
    } else if (hadLater) {
      const lastFullPose = act.poses[act.poses.length - 1][1];
      const lastKeptT = kept[kept.length - 1][0];
      if (maxDur - lastKeptT > 0.05) {
        kept.push([maxDur, { ...lastFullPose }]);
      } else {
        kept[kept.length - 1] = [maxDur, { ...lastFullPose }];
      }
      out.poses = kept;
    } else {
      out.poses = kept;
    }
  }

  if (Array.isArray(act.hits) && act.hits.length > 0) {
    const keptHits = act.hits.filter((h) => h.t <= maxDur);
    const droppedClear = act.hits.find((h) => h.t > maxDur && h.skin === null);
    if (droppedClear) {
      keptHits.push({ ...droppedClear, t: Math.max(0.1, maxDur - 0.12) });
    }
    out.hits = keptHits;
  }

  if (Array.isArray(act.dust) && act.dust.length > 0) {
    out.dust = act.dust.filter((d) => d.t <= maxDur);
  }

  return out;
}

/** Resolve palette hex array from palettes array or lookup map. */
export function resolvePaletteColors(palettes, paletteId) {
  if (!paletteId || paletteId === "pixelfx_raw") return null;
  if (Array.isArray(palettes)) {
    const found = palettes.find((p) => p.id === paletteId);
    return found ? found.colors : null;
  }
  const entry = palettes?.[paletteId];
  if (!entry) return null;
  return Array.isArray(entry) ? entry : entry.colors ?? null;
}

/** True if an effect ID is one of our bespoke Eastern pixel-art effects in src/fx-xianxia/. */
export function isXianxiaFxId(id) {
  return typeof id === "string" && id.startsWith("xianxia/");
}

/** Enumerate every effect ID (both built-in pixelfx and custom xianxia/*) referenced by skills, elements, reactions & realms. */
export function getReferencedFxIds(skills = [], elemData = null, realms = []) {
  const ids = new Set();
  const add = (id) => {
    if (!id) return;
    ids.add(id);
    if (MOVE_CHILD_IDS[id]) {
      for (const child of MOVE_CHILD_IDS[id]) ids.add(child);
    }
  };
  for (const sk of skills) {
    add(sk.vfx?.fxId);
    for (const c of sk.vfx?.chain || []) add(c.fx);
  }
  if (elemData) {
    for (const el of elemData.elements || []) add(el.statusFxId);
    for (const rx of elemData.reactions || []) add(rx.vfxFxId);
  }
  for (const r of realms || []) {
    add(r.breakthroughVfx?.fxId);
    for (const c of r.breakthroughVfx?.chain || []) add(c.fx);
  }
  return [...ids].sort();
}

/** Synthesize crisp martial/cultivation act poses & hit timings for chained or act-less effects. */
function buildSyntheticAct(skill, tx, duration) {
  const actCfg = skill.vfx?.act || {};
  const windup = Math.max(0.15, Math.min(0.65, actCfg.windup ?? 0.32));
  const hitStop = Math.max(0.03, Math.min(0.22, actCfg.hitStop ?? 0.1));
  const shakeAmp = Math.max(1, Math.min(4, actCfg.shakeAmp ?? 2));
  const targetSkin = actCfg.targetSkin && SKINS[actCfg.targetSkin] ? actCfg.targetSkin : "flash";
  const rigWeapon = skill.weapon ? (WEAPON_RIG_MAP[skill.weapon] ?? null) : null;
  const wPose = rigWeapon ? { weapon: rigWeapon, sa: -0.6 } : {};
  const guard = { ...READY, ...wPose };
  const isMelee = ["sword", "blade", "spear", "fist", "claw"].includes(skill.weapon);
  const isMove = skill.slot === "movement";
  const isUlt = skill.slot === "ultimate";
  const isSelfOnly = (skill.combat?.dmgMult ?? 0) <= 0;

  let poses;
  let impactT = 0.25;

  if (isMove) {
    const dashX = Math.max(40, tx - 38);
    const low = { ...guard, crouch: 6, lean: 6, fx: -3, fy: -18, bx: 10, by: -22, ffx: 11, fbx: -10 };
    const slash = { ...guard, x: dashX, crouch: 3, lean: 5, fx: 19, fy: -26, bx: -8, by: -23, sa: 0.45, ffx: 12, fbx: -10, ghost: 1 };
    const hop = { ...guard, y: -12, crouch: 0, lean: -2, fx: 10, fy: -30, bx: -6, by: -26, ghost: 1 };
    impactT = 0.24;
    poses = [
      [-windup, guard],
      [-0.04, low],
      [0.0, { ...low, x: 10, ghost: 1 }, "snap"],
      [0.16, { ...low, x: dashX - 6, ghost: 1 }, "line"],
      [impactT, slash, "snap"],
      [0.75, { ...guard, x: dashX }],
      [1.05, { ...hop, x: Math.round(dashX * 0.45) }, "line"],
      [Math.min(duration, 1.45), { ...guard, x: 0, y: 0 }],
      [duration, { ...guard, x: 0, y: 0 }],
    ];
  } else if (isUlt) {
    const chant = { ...guard, turn: 1.15, crouch: 1, lean: -3, fx: -12, fy: -41, bx: 13, by: -41, sa: -1.65, ffx: -3, fbx: 4 };
    const unleash = { ...guard, crouch: 5, lean: 6, fx: 20, fy: -27, bx: -8, by: -24, sa: 0.35, ffx: 12, fbx: -10, toeB: true, ghost: 1 };
    impactT = 0.55;
    poses = [
      [-windup, guard],
      [-windup * 0.35, chant],
      [impactT - 0.04, { ...chant, y: -2, crouch: -1 }],
      [impactT, unleash, "snap"],
      [Math.min(duration - 0.4, impactT + 0.85), { ...unleash, crouch: 3, lean: 3 }],
      [duration, guard],
    ];
  } else if (isMelee) {
    const cock = { ...guard, x: -6, crouch: 4, lean: -4, fx: -7, fy: -35, bx: 9, by: -25, sa: -2.55, armsFront: true, ffx: 9, fbx: -8 };
    const strike = { ...guard, x: 12, crouch: 3, lean: 5, fx: 20, fy: -23, bx: -8, by: -24, sa: 0.55, ffx: 13, fbx: -10, toeB: true, ghost: 1 };
    impactT = 0.16;
    poses = [
      [-windup, guard],
      [-0.06, cock],
      [0.0, { ...strike, fx: 16, fy: -34, sa: -1.1 }, "snap"],
      [impactT, strike, "snap"],
      [Math.min(duration - 0.3, 0.72), { ...strike, crouch: 5, x: 10 }],
      [duration, guard],
    ];
  } else {
    const gather = { ...guard, crouch: 3, lean: -2, fx: 2, fy: -34, bx: 10, by: -25, sa: -1.1, ffx: 7, fbx: -6 };
    const cast = { ...guard, crouch: 4, lean: 4, fx: 19, fy: -28, bx: -6, by: -23, sa: 0.15, ffx: 11, fbx: -9, toeB: true };
    const hasFly = (skill.vfx?.chain || []).some((c) => c.flyToTarget);
    impactT = hasFly ? 0.65 : 0.32;
    poses = [
      [-windup, guard],
      [-0.05, gather],
      [0.12, cast, "snap"],
      [Math.min(duration - 0.35, impactT + 0.55), { ...cast, crouch: 2, lean: 2 }],
      [duration, guard],
    ];
  }

  const hits = [];
  if (!isSelfOnly) {
    const nBeats = Math.max(1, Math.min(4, skill.combat?.hits ?? 1));
    const spread = nBeats > 1 ? Math.min(0.85, (duration - impactT) * 0.45) : 0;
    for (let i = 0; i < nBeats; i++) {
      const t = impactT + (nBeats > 1 ? (spread * i) / (nBeats - 1) : 0);
      const isMain = i === 0 || i === nBeats - 1;
      hits.push({
        t,
        stop: i === 0 ? hitStop : Math.max(0.03, hitStop * 0.4),
        shake: isMain ? 0.16 + shakeAmp * 0.07 : 0.08,
        amp: isMain ? shakeAmp : Math.max(1, shakeAmp - 1),
        push: (i % 2 === 0 ? 1 : -0.6) * (1.5 + shakeAmp * 0.55),
        straw: isMain ? 14 + shakeAmp * 5 : 7,
        skin: targetSkin,
        shiver: targetSkin === "ice" || targetSkin === "shock" ? 1.1 : 0,
      });
    }
    hits.push({ t: Math.max(impactT + spread + 0.5, duration - 0.15), push: 0, straw: 0, flash: 0, skin: null });
  } else {
    hits.push({ t: impactT, stop: hitStop * 0.5, shake: 0.14, amp: 1, target: false });
  }

  return clampActDuration(
    {
      target: { x: tx },
      poses,
      hits,
      dust: [{ t: impactT, x: 10, n: 6, dir: 1 }],
    },
    duration
  );
}

/** Resolve effect module for a cue, replacing slow `impacts/impact-frame` with zero-freeze FAST_IMPACT_FLASH_FX. */
function resolveCueModule(fxId, fxModules) {
  if (fxId === "impacts/impact-frame") return FAST_IMPACT_FLASH_FX;
  return fxModules[fxId];
}

/**
 * Build a playable pixelfx module `{ meta, act, create/draw, _palette }` for a skill.
 * Works with single effects, moves/*, and multi-stage vfx.chain definitions.
 * Preserves underlying `meta.options.palette` untouched so `resolveOptions()` ramp resampling always works!
 */
export function buildSkillModule(skill, fxModules, palettes, opts = {}) {
  const overrideId = opts.paletteId;
  const effectivePalId = overrideId && overrideId !== "default" ? overrideId : skill.vfx?.paletteId;
  const paletteColors = resolvePaletteColors(palettes, effectivePalId);
  const profile = opts.profile || null;
  const vfx = skill.vfx || {};
  const rawChain = Array.isArray(vfx.chain) && vfx.chain.length > 0 ? vfx.chain : null;
  const chainSpec = rawChain
    ? rawChain.filter((c, idx) => {
        if (idx === 0) return true; // always keep primary cue
        if (profile && profile.allowImpactFlash === false && c.fx === "impacts/impact-frame") return false;
        if (profile && profile.allowWeatherLayer === false && c.fx.startsWith("weather/")) return false;
        return true;
      })
    : null;

  // Case 1: Custom multi-stage Xianxia chain()
  if (chainSpec && chainSpec.length > 0) {
    const firstXianxiaMod = isXianxiaFxId(chainSpec[0].fx) ? fxModules[chainSpec[0].fx] : null;
    const isCloseMelee = ["sword", "blade", "spear", "fist", "claw"].includes(skill.weapon) && !chainSpec.some((c) => c.flyToTarget);
    const tx = firstXianxiaMod?.act?.target?.x ?? (isCloseMelee ? 92 : 114);
    const maxLayers = profile?.maxConcurrentFx ? Math.max(2, profile.maxConcurrentFx) : chainSpec.length;
    const activeChain = chainSpec.slice(0, maxLayers);
    let maxEnd = 1.6;
    const cues = [];
    for (const c of activeChain) {
      const mod = resolveCueModule(c.fx, fxModules);
      if (!mod) continue;
      const startT = c.t ?? 0;
      const endT = c.until ?? startT + (mod.meta?.duration ?? 1.4);
      if (endT > maxEnd) maxEnd = endT;
      let cueX = c.x ?? 0;
      if (c.flyToTarget) {
        const flyDur = Math.max(0.18, endT - startT);
        const startX = 24;
        const dist = tx - startX - 8;
        cueX = (t) => startX + Math.min(1, Math.max(0, (t - startT) / flyDur)) * dist;
      } else if (c.atTarget) {
        cueX = tx + (c.x ?? 0);
      }
      cues.push({
        fx: mod,
        t: startT,
        until: endT,
        x: cueX,
        y: c.y ?? 0,
        ...(isXianxiaFxId(c.fx)
          ? {
              tx: opts.tx ?? tx,
              ...(opts.ty !== undefined ? { ty: opts.ty } : {}),
              ...(opts.floorK !== undefined ? { floorK: opts.floorK } : {}),
              ...(opts.aim !== undefined ? { aim: opts.aim } : {}),
              ...(opts.noActor !== undefined ? { noActor: opts.noActor } : {}),
            }
          : {}),
        ...(c.flip ? { flip: true } : {}),
        ...palOpt(mod, paletteColors),
      });
    }
    const duration = Math.min(4.0, Math.max(1.5, maxEnd + 0.15));
    const act = firstXianxiaMod?.act ? clampActDuration(firstXianxiaMod.act, duration) : buildSyntheticAct(skill, tx, duration);
    return {
      meta: {
        name: skill.name,
        size: [profile?.width ?? 320, profile?.height ?? 180],
        origin: [88, profile?.groundY ?? 148],
        duration,
        loop: false,
        fps: profile?.targetFps ?? 30,
        bg: "ground",
        actor: 2,
        options: { seed: 7 },
      },
      act,
      create: chain(cues),
      _tx: tx,
      _palette: paletteColors,
    };
  }

  // Case 2: Direct pixelfx moves/* module (with live palette recoloring & properly clamped act poses/hits!)
  const baseMod = resolveCueModule(vfx.fxId, fxModules);
  if (!baseMod) {
    throw new Error(`pixelfx module not found: ${vfx.fxId}`);
  }
  const moveBuilder = MOVE_RECOLOR_SPECS[vfx.fxId];
  if (moveBuilder) {
    const cues = moveBuilder(fxModules, paletteColors);
    const baseAct = baseMod.act || {};
    const tx = baseAct.target?.x ?? 118;
    const maxMoveDur = skill.slot === "lmb" ? 3.0 : 3.8;
    const clampedDur = Math.min(maxMoveDur, baseMod.meta.duration);
    const tunedHits = (baseAct.hits || []).map((h, i) =>
      i === 0 && vfx.act
        ? {
            ...h,
            stop: vfx.act.hitStop ?? h.stop,
            amp: vfx.act.shakeAmp ?? h.amp,
            skin: vfx.act.targetSkin && vfx.act.targetSkin !== "flash" && SKINS[vfx.act.targetSkin] ? vfx.act.targetSkin : h.skin,
          }
        : h
    );
    const trimmedAct = clampActDuration({ ...baseAct, hits: tunedHits }, clampedDur);
    return {
      meta: {
        ...baseMod.meta,
        duration: clampedDur,
        options: { ...(baseMod.meta.options || {}) },
      },
      act: trimmedAct,
      create: chain(cues),
      _tx: tx,
      _palette: paletteColors,
    };
  }

  // Case 3: Direct single pixelfx or bespoke xianxia/* module (preserves meta.options.palette untouched so resolveOptions resamples!)
  const hasNativeAct = !!baseMod.act;
  const nativeTx = baseMod.act?.target?.x ?? baseMod.act?.targets?.[0]?.x ?? null;
  const tx = nativeTx ?? 108;
  const duration = baseMod.meta?.loop ? 2.2 : Math.min(3.6, Math.max(1.0, baseMod.meta?.duration ?? 1.4));
  let finalAct;
  if (hasNativeAct) {
    const a = baseMod.act;
    const isBespoke = isXianxiaFxId(vfx.fxId);
    finalAct = clampActDuration(
      {
        ...a,
        target: a.target ?? (a.targets ? undefined : { x: tx }),
        hits: (a.hits || []).map((h, i) =>
          i === 0 && vfx.act
            ? {
                ...h,
                stop: vfx.act.hitStop ?? h.stop,
                amp: vfx.act.shakeAmp ?? h.amp,
                // Preserve bespoke xianxia/* crisp brief flash instead of locking persistent white skin: "flash"
                ...(isBespoke
                  ? {}
                  : { skin: vfx.act.targetSkin && vfx.act.targetSkin !== "flash" && SKINS[vfx.act.targetSkin] ? vfx.act.targetSkin : h.skin }),
              }
            : h
        ),
      },
      duration
    );
  } else {
    finalAct = buildSyntheticAct(skill, tx, duration);
  }

  return {
    meta: {
      ...baseMod.meta,
      duration,
      loop: false,
      options: { ...(baseMod.meta?.options || {}) },
    },
    act: finalAct,
    create: baseMod.create,
    draw: baseMod.draw,
    drawBack: baseMod.drawBack,
    _tx: tx,
    _palette: paletteColors,
  };
}

/** Build a lightweight pixelfx module for an Elemental Reaction or Realm Breakthrough burst. */
export function buildVfxOverlayModule(spec, fxModules, palettes) {
  const paletteColors = resolvePaletteColors(palettes, spec.paletteId);
  const tx = spec.atTarget === false ? 0 : (spec.tx ?? 114);
  if (Array.isArray(spec.chain) && spec.chain.length > 0) {
    let maxEnd = 1.6;
    const cues = [];
    for (const c of spec.chain) {
      const mod = resolveCueModule(c.fx, fxModules);
      if (!mod) continue;
      const st = c.t ?? 0;
      const en = c.until ?? st + (mod.meta?.duration ?? 1.5);
      if (en > maxEnd) maxEnd = en;
      cues.push({
        fx: mod,
        t: st,
        until: en,
        x: c.atTarget ? tx + (c.x ?? 0) : (c.x ?? 0),
        y: c.y ?? 0,
        ...palOpt(mod, paletteColors),
      });
    }
    return {
      meta: { name: spec.name || "Overlay", size: [320, 180], origin: [88, 148], duration: Math.min(3.8, maxEnd), loop: false, fps: 30, bg: "ground", options: { seed: 19 } },
      create: chain(cues),
      _palette: paletteColors,
    };
  }
  const mod = resolveCueModule(spec.fxId, fxModules);
  if (!mod) return null;
  const dur = mod.meta?.loop ? 1.8 : Math.min(2.6, mod.meta?.duration ?? 1.4);
  return {
    meta: { ...mod.meta, duration: dur, loop: false, options: { ...(mod.meta?.options || {}) } },
    create: mod.create,
    draw: mod.draw,
    drawBack: mod.drawBack,
    _palette: paletteColors,
  };
}
