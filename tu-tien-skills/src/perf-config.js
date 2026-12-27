// PC & Mobile Performance Configuration, Adaptive Frame Budget Monitor & Sprite-Atlas Bake Advisor
// Ensures silky-smooth gameplay without lag or battery drain across desktop PC and mid/low-end phones.

export const PERF_PROFILES = {
  mobile_eco: {
    id: "mobile_eco",
    label: "Mobile Tiết Kiệm (30 FPS)",
    shortLabel: "Mobile Eco",
    targetFps: 30,
    lightK: 0.65,
    maxConcurrentFx: 2,
    width: 280,
    height: 160,
    groundY: 132,
    allowImpactFlash: false,
    allowWeatherLayer: false,
    desc: "Điện thoại cấu hình thấp · 30 FPS · Buffer 280×160 · Giảm additive glow, tắt flash toàn màn & giới hạn 2 FX đồng thời.",
  },
  mobile_balanced: {
    id: "mobile_balanced",
    label: "Mobile Cân Bằng (45 FPS)",
    shortLabel: "Mobile Mid",
    targetFps: 45,
    lightK: 0.85,
    maxConcurrentFx: 3,
    width: 300,
    height: 172,
    groundY: 142,
    allowImpactFlash: false,
    allowWeatherLayer: true,
    desc: "Điện thoại tầm trung · 45 FPS · Buffer 300×172 · Glow tối ưu, tắt impact-flash & giới hạn 3 FX đồng thời.",
  },
  pc_high: {
    id: "pc_high",
    label: "PC Cao (60 FPS)",
    shortLabel: "PC 60 FPS",
    targetFps: 60,
    lightK: 1.0,
    maxConcurrentFx: 6,
    width: 320,
    height: 180,
    groundY: 148,
    allowImpactFlash: true,
    allowWeatherLayer: true,
    desc: "PC / Laptop · 60 FPS · Buffer 320×180 · Toàn bộ additive glow, impact-flash & 6 FX đồng thời.",
  },
};

/**
 * Auto-detects the optimal profile for the current PC or Mobile device.
 * Safe in both browser and headless Node environments.
 */
export function detectDefaultProfile(env = globalThis) {
  try {
    const win = env?.window ?? env;
    const nav = env?.navigator ?? win?.navigator;
    const coarsePointer = typeof win?.matchMedia === "function" && win.matchMedia("(pointer: coarse)").matches;
    const narrowScreen = typeof win?.innerWidth === "number" && win.innerWidth > 0 && win.innerWidth < 768;
    const cores = typeof nav?.hardwareConcurrency === "number" ? nav.hardwareConcurrency : 8;
    const memGb = typeof nav?.deviceMemory === "number" ? nav.deviceMemory : 8;

    if (coarsePointer || narrowScreen) {
      return cores <= 4 || memGb <= 3 ? "mobile_eco" : "mobile_balanced";
    }
    if (cores <= 4 && memGb <= 4) {
      return "mobile_balanced";
    }
  } catch {
    // Headless / fallback
  }
  return "pc_high";
}

/** Resolve profile object for "auto" or an explicit profile ID. */
export function resolveProfile(profileId = "auto", env = globalThis) {
  const key = profileId === "auto" || !PERF_PROFILES[profileId] ? detectDefaultProfile(env) : profileId;
  return PERF_PROFILES[key] || PERF_PROFILES.pc_high;
}

/**
 * Zero-GC circular buffer frame monitor tracking rolling average render time (ms),
 * live FPS, and suggesting an automatic preset downgrade if render time > 12ms.
 */
export class FrameBudgetMonitor {
  constructor(windowSize = 40) {
    this.windowSize = windowSize;
    this.renderTimes = new Float32Array(windowSize);
    this.frameDeltas = new Float32Array(windowSize);
    this.index = 0;
    this.count = 0;
    this.lastFrameTs = 0;
    this.avgRenderMs = 0;
    this.maxRenderMs = 0;
    this.fps = 60;
    this.overBudgetStreak = 0;
    this.downgradeSuggested = false;
  }

  reset() {
    this.renderTimes.fill(0);
    this.frameDeltas.fill(0);
    this.index = 0;
    this.count = 0;
    this.lastFrameTs = 0;
    this.avgRenderMs = 0;
    this.maxRenderMs = 0;
    this.fps = 60;
    this.overBudgetStreak = 0;
    this.downgradeSuggested = false;
  }

  recordFrame(renderMs, nowMs, budgetWarnMs = 12) {
    const dtMs = this.lastFrameTs > 0 ? Math.max(1, nowMs - this.lastFrameTs) : 16.67;
    this.lastFrameTs = nowMs;

    this.renderTimes[this.index] = renderMs;
    this.frameDeltas[this.index] = dtMs;
    this.index = (this.index + 1) % this.windowSize;
    if (this.count < this.windowSize) this.count++;

    let sumR = 0;
    let maxR = 0;
    let sumD = 0;
    for (let i = 0; i < this.count; i++) {
      const r = this.renderTimes[i];
      sumR += r;
      if (r > maxR) maxR = r;
      sumD += this.frameDeltas[i];
    }
    this.avgRenderMs = sumR / this.count;
    this.maxRenderMs = maxR;
    this.fps = sumD > 0 ? Math.round((1000 * this.count) / sumD) : 60;

    if (this.count >= 12 && this.avgRenderMs > budgetWarnMs) {
      this.overBudgetStreak++;
      if (this.overBudgetStreak >= 10) this.downgradeSuggested = true;
    } else {
      this.overBudgetStreak = 0;
      if (this.avgRenderMs < budgetWarnMs * 0.75) this.downgradeSuggested = false;
    }

    return {
      avgRenderMs: this.avgRenderMs,
      maxRenderMs: this.maxRenderMs,
      fps: this.fps,
      downgradeSuggested: this.downgradeSuggested,
    };
  }
}

/**
 * Heavy volumetric / multi-emitter / full-screen effects that should be pre-baked
 * into GPU sprite-sheet atlases (`tools/render.mjs --sheet`) for smooth mobile play.
 */
export const HEAVY_FX_PATTERNS = [
  "weather/",
  "transitions/",
  "explosions/nuke",
  "explosions/big-explosion",
  "explosions/plasma-explosion",
  "explosions/implosion",
  "explosions/small-explosion",
  "fire/fireball",
  "fire/fire-breath",
  "fire/flame-pillar",
  "fire/fire-ring",
  "fire/fire-tornado",
  "fire/meteor",
  "ice/frost-nova",
  "ice/icicle-fall",
  "ice/blizzard-vortex",
  "lightning/thunderclap",
  "lightning/lightning-strike",
  "lightning/chain-lightning",
  "lightning/storm-cloud",
  "lightning/tesla-coil",
  "lightning/ball-lightning",
  "arcane/time-stop",
  "arcane/star-fall",
  "arcane/magic-circle-cast",
  "arcane/rune-circle",
  "arcane/arcane-missiles",
  "arcane/arcane-beam",
  "arcane/mana-burst",
  "arcane/portal",
  "shadow/black-hole",
  "shadow/soul-drain",
  "shadow/grasping-hands",
  "shadow/necro-skulls",
  "shadow/dark-explosion",
  "shadow/eclipse",
  "shadow/shadow-flames",
  "shadow/shadow-tendrils",
  "shadow/hex-sigil",
  "shadow/life-steal",
  "nature/poison-cloud",
  "nature/quake",
  "nature/earth-spike",
  "nature/toxic-puddle",
  "nature/root-snare",
  "nature/leaf-storm",
  "nature/spore-burst",
  "nature/tornado",
  "nature/healing-bloom",
  "holy/holy-pillar",
  "holy/sunburst",
  "holy/divine-shield",
  "holy/resurrection",
  "holy/heal-aoe",
  "holy/feather-burst",
  "water/wave-crash",
  "water/geyser",
  "water/whirlpool",
  "water/ripples",
  "water/splash",
  "scifi/emp-blast",
  "scifi/laser-grid",
  "moves/meteor-call",
  "moves/lightning-call",
  "moves/fireball-throw",
  "moves/ice-lance-throw",
  "moves/ground-pound",
  "moves/earth-stomp",
  "moves/holy-smite",
  "impacts/ground-slam",
  "spawn/soul-rise",
  "spawn/disintegrate",
  "spawn/summon-rise",
  "xianxia/van-kiem-quy-tong",
  "xianxia/kiem-khi-hoa-long",
  "xianxia/nhu-lai-than-chuong",
  "xianxia/hon-don-chung",
  "xianxia/phap-thien-tuong-dia",
  "xianxia/quy-vuong-huyet-sat",
  "status/bleeding",
  "status/confused",
  "status/charmed",
  "status/sleep",
  "ui/level-up",
];

/** Mobile active-window threshold above which a skill MUST recommend pre-baked sprite atlases. */
export const MOBILE_PREBAKE_THRESHOLD_MS = 5.5;

/**
 * Classifies each skill's optimal mobile rendering strategy:
 * - "live_procedural": genuinely cheap (<= 5.5ms active avg on mobile_eco) to run live procedural canvas on mobile.
 * - "prebake_atlas": heavy AoE / multi-layer / shader-heavy skills -> export transparent PNG + Aseprite JSON
 *   sprite sheet via pixelfx tools/render.mjs --sheet (or tools/render-xianxia-previews.mjs) and draw via GPU batching.
 */
export function bakeBudgetAdvice(skill, palettes = []) {
  const chainLen = skill?.vfx?.chain?.length || 1;
  const fxList = [skill?.vfx?.fxId, ...(skill?.vfx?.chain || []).map((c) => c.fx)].filter(Boolean);
  const hasHeavyFx = fxList.some((id) => HEAVY_FX_PATTERNS.some((pat) => id.includes(pat)));
  const isHighTier = skill?.tier === "thien" || skill?.tier === "tien";
  const isHeavySlot = skill?.slot === "ultimate" || (skill?.combat?.aoeRadius ?? 0) >= 145;
  const measuredMobMs = typeof skill?.perf?.mobileEcoMs === "number" ? skill.perf.mobileEcoMs : null;
  const exceedsMobileThreshold = measuredMobMs !== null && measuredMobMs > MOBILE_PREBAKE_THRESHOLD_MS;

  const shouldBake = exceedsMobileThreshold || hasHeavyFx || chainLen >= 3 || (isHighTier && isHeavySlot);
  const strategy = shouldBake ? "prebake_atlas" : "live_procedural";

  const estimatedMobileMs =
    measuredMobMs !== null
      ? +measuredMobMs.toFixed(2)
      : shouldBake
      ? +(7.2 + chainLen * 1.1).toFixed(1)
      : +(2.1 + chainLen * 0.9).toFixed(1);

  const palObj = Array.isArray(palettes)
    ? palettes.find((p) => p.id === skill?.vfx?.paletteId)
    : palettes?.[skill?.vfx?.paletteId];
  const palArg = palObj?.colors ? ` --opts '${JSON.stringify({ palette: palObj.colors })}'` : "";
  const primaryFx = skill?.vfx?.fxId || "melee/sword-slash";
  const exportCmd = primaryFx.startsWith("xianxia/")
    ? `node /home/antigravity/tu-tien-skills/tools/render-xianxia-previews.mjs # ${primaryFx}`
    : `node /home/antigravity/pixelfx/tools/render.mjs ${primaryFx} --sheet${palArg} --out ./atlas/${skill?.id || "fx"}`;

  return {
    strategy,
    badge: shouldBake ? "Nên Bake Atlas" : "Live OK",
    shortReason: shouldBake
      ? `Hiệu ứng nặng (${chainLen} lớp VFX${measuredMobMs ? `, ~${measuredMobMs}ms/f trên Mobile Eco` : ""}) — trên điện thoại nên xuất sprite-sheet atlas & GPU batching.`
      : `Gọn nhẹ (${chainLen} lớp VFX${measuredMobMs ? `, ~${measuredMobMs}ms/f` : ""}) — chạy procedural live mượt mà dưới ngưỡng 8ms trên cả PC & Mobile.`,
    estimatedMobileMs,
    pcBudgetMs: 4.0,
    mobileBudgetMs: 8.0,
    exportCmd,
  };
}
