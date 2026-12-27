// Interactive Tu Tiên Skill & PixelFX Studio Frontend Controller
// Optimized for both PC (60 FPS) and Mobile (30–45 FPS, Zero-GC buffers, in-place Action Bar updates,
// touch-friendly 44px targets, visibilitychange + pause battery saving, concurrent FX cap, and Sprite-Atlas advice).

import {
  buildSkillModule,
  buildVfxOverlayModule,
  createAct,
  createFx,
  createFrame,
  clearFrame,
  composite,
  backdrop,
  READY,
} from "./xianxia-fx.js";
import { CombatSim } from "./combat-sim.js";
import {
  PERF_PROFILES,
  detectDefaultProfile,
  resolveProfile,
  FrameBudgetMonitor,
  bakeBudgetAdvice,
} from "./perf-config.js";

const SLOT_META = [
  { id: "lmb", key: "1", keyTitle: "Phím 1 (LMB)", label: "LMB", title: "Võ / Linh Kỹ" },
  { id: "rmb", key: "2", keyTitle: "Phím 2 (RMB)", label: "RMB", title: "Tuyệt Kỹ" },
  { id: "movement", key: "Spc", keyTitle: "Phím Space", label: "Space", title: "Thân Pháp" },
  { id: "ultimate", key: "R", keyTitle: "Phím R", label: "R", title: "Thần Thông" },
  { id: "artifact", key: "F", keyTitle: "Phím F", label: "F", title: "Pháp Bảo" },
  { id: "secret", key: "Q", keyTitle: "Phím Q", label: "Q", title: "Bí Pháp" },
];

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export function mountTuTienStudio({ db, fxModules }) {
  const sim = new CombatSim(db);
  const palById = Object.fromEntries(db.palettes.map((p) => [p.id, p]));
  const tierById = sim.tierById;
  const realmById = sim.realmById;
  const elemById = sim.elemById;
  const sectById = sim.sectById;
  const weaponById = sim.weaponById;
  const skillById = sim.skillById;

  const detectedDefault = detectDefaultProfile(globalThis);
  const perfMonitor = new FrameBudgetMonitor(40);

  // Studio UI State
  const state = {
    selectedSkillId: sim.loadout.lmb,
    paletteOverride: "default",
    perfPresetId: "auto",
    profile: resolveProfile("auto", globalThis),
    speed: 1.0,
    paused: false,
    activeTab: "sects",
    search: "",
    filterSect: "",
    filterWeapon: "",
    filterRealm: "",
    filterTier: "",
    filterElement: "",
    reactionTimerId: null,
  };

  // Pre-allocated Zero-GC Arena Buffers (rebuilt ONLY when resolution changes!)
  let arenaW = state.profile.width;
  let arenaH = state.profile.height;
  let groundY = state.profile.groundY;
  let frame = null;
  let rgba = null;
  let bgGround = null;
  let bgStorm = null;
  let imgData = null;
  let canvasEl = null;
  let ctx2d = null;
  let stageEl = null;

  // Cached DOM references for Zero-GC in-place Action Bar updates (never wiped on 160ms tick!)
  const slotRefs = Object.create(null);

  function allocateArenaBuffers(prof) {
    arenaW = prof.width;
    arenaH = prof.height;
    groundY = prof.groundY;
    frame = createFrame(arenaW, arenaH, 0, 0);
    rgba = new Uint8ClampedArray(arenaW * arenaH * 4);
    bgGround = backdrop("ground", arenaW, arenaH, groundY);
    const bgSky = backdrop("sky", arenaW, arenaH, groundY);
    bgStorm = new Uint32Array(arenaW * arenaH);
    for (let y = 0; y < arenaH; y++) {
      const row = y * arenaW;
      const src = y >= groundY ? bgGround : bgSky;
      bgStorm.set(src.subarray(row, row + arenaW), row);
    }
    if (stageEl) {
      stageEl.style.aspectRatio = `${arenaW} / ${arenaH}`;
    }
    if (canvasEl && ctx2d) {
      canvasEl.width = arenaW;
      canvasEl.height = arenaH;
      ctx2d.imageSmoothingEnabled = false;
      imgData = ctx2d.createImageData(arenaW, arenaH);
    }
  }

  let currentAct = null;
  let activeOverlays = []; // Capped by profile.maxConcurrentFx - 1 (evicting oldest first!)
  let currentBgKind = "ground";
  let currentHeroX = 96;
  let currentTargetX = 210;
  let floaters = [];

  function pushOverlay(fxInst) {
    if (!fxInst) return;
    const cap = Math.max(1, (state.profile.maxConcurrentFx || 2) - 1);
    while (activeOverlays.length >= cap) {
      activeOverlays.shift();
    }
    activeOverlays.push(fxInst);
  }

  function makeIdleAct({ bgKind = "ground" } = {}) {
    const sect = sim.sect;
    const primaryW = sect.weapons?.[0];
    const rigW = primaryW ? weaponById[primaryW]?.rigWeapon ?? null : null;
    const wPose = rigW ? { weapon: rigW, sa: -0.7 } : {};
    const tx = Math.min(116, Math.round(arenaW * 0.36));
    const mod = {
      meta: { name: "Idle", size: [arenaW, arenaH], origin: [Math.round(arenaW * 0.3), groundY], duration: 2.0, loop: true, fps: state.profile.targetFps, bg: "ground", options: { seed: 1 } },
      act: {
        target: { x: tx },
        poses: [
          [0, { ...READY, ...wPose }],
          [1.0, { ...READY, ...wPose, crouch: 4, fy: -20 }],
          [2.0, { ...READY, ...wPose }],
        ],
        hits: [],
      },
      draw() {},
    };
    currentHeroX = Math.max(46, Math.round(arenaW * 0.5 - tx * 0.5));
    currentTargetX = currentHeroX + tx;
    currentBgKind = bgKind;
    return createAct(mod, { x: currentHeroX, y: groundY });
  }

  function spawnFloater(text, x, y, colorHex, big = false) {
    floaters.push({ text, x, y, vy: big ? -22 : -18, age: 0, life: big ? 1.45 : 1.1, colorHex, big });
    const maxFloaters = state.profile.id === "mobile_eco" ? 6 : 12;
    while (floaters.length > maxFloaters) floaters.shift();
  }

  function playSkillAnimation(skill, castResult = null) {
    const mod = buildSkillModule(skill, fxModules, db.palettes, {
      paletteId: state.paletteOverride,
      profile: state.profile,
    });
    const rawTx = mod._tx ?? mod.act?.target?.x ?? 114;
    const tx = Math.min(rawTx, arenaW - 96);
    currentHeroX = Math.max(44, Math.min(Math.round(arenaW * 0.34), Math.round(arenaW * 0.5 - tx * 0.5)));
    currentTargetX = currentHeroX + tx;
    currentBgKind =
      state.profile.allowWeatherLayer && (skill.tier === "tien" || skill.tier === "thien" || skill.slot === "ultimate")
        ? "storm"
        : "ground";
    currentAct = createAct(mod, {
      x: currentHeroX,
      y: groundY,
      ...(mod._palette ? { palette: mod._palette } : {}),
    });

    if (castResult?.reaction) {
      const rx = castResult.reaction;
      const ovMod = buildVfxOverlayModule({ fxId: rx.vfxFxId, paletteId: rx.paletteId, tx, name: rx.name }, fxModules, db.palettes);
      if (ovMod) {
        pushOverlay(
          createFx(ovMod, {
            x: currentTargetX,
            y: groundY,
            ...(ovMod._palette ? { palette: ovMod._palette } : {}),
          })
        );
      }
      spawnFloater(`★ ${rx.name}!`, currentTargetX, groundY - 60, "#fbbf24", true);
    }
    if (castResult?.shengTriggered) {
      spawnFloater("☯ Tương Sinh +Linh", currentHeroX, groundY - 52, "#34d399", false);
    }
    if (castResult?.keTriggered) {
      spawnFloater("⚔ Tương Khắc!", currentTargetX, groundY - 52, "#fb923c", false);
    }
    if (castResult?.damage > 0) {
      const col = castResult.crit ? "#facc15" : elemById[skill.element]?.colorHex || "#f8fafc";
      spawnFloater(
        `${castResult.crit ? "💥 " : "-"}${castResult.damage.toLocaleString("vi-VN")}`,
        currentTargetX + (Math.random() * 14 - 7),
        groundY - 42,
        col,
        castResult.crit
      );
    }
    if (castResult?.heal > 0) {
      spawnFloater(`+${castResult.heal} HP`, currentHeroX, groundY - 44, "#4ade80", false);
    }
    if (castResult?.shield > 0) {
      spawnFloater(`+${castResult.shield} Khiên`, currentHeroX, groundY - 32, "#60a5fa", false);
    }
    if (castResult?.qiRestored > 0) {
      spawnFloater(`+${castResult.qiRestored} Linh`, currentHeroX, groundY - 22, "#38bdf8", false);
    }
    if (castResult?.autoTriggers?.length) {
      playAutoTriggers(castResult.autoTriggers);
    }
    renderFrameToCanvas(false);
  }

  function playAutoTriggers(triggers) {
    if (!Array.isArray(triggers) || !triggers.length) return;
    for (const tr of triggers) {
      const sp = tr.vfxSpec;
      if (sp) {
        const ovMod = buildVfxOverlayModule(sp, fxModules, db.palettes);
        if (ovMod) {
          pushOverlay(
            createFx(ovMod, {
              x: sp.atTarget ? currentTargetX : currentHeroX,
              y: groundY,
              ...(ovMod._palette ? { palette: ovMod._palette } : {}),
            })
          );
        }
      }
      spawnFloater(`⚙ AUTO: ${tr.skill.name}`, currentHeroX + 10, groundY - 62, "#fde047", false);
    }
  }

  function applyPerfProfile(presetId) {
    state.perfPresetId = presetId;
    const nextProf = resolveProfile(presetId, globalThis);
    const resChanged = nextProf.width !== arenaW || nextProf.height !== arenaH;
    state.profile = nextProf;
    perfMonitor.reset();
    if (resChanged) {
      allocateArenaBuffers(nextProf);
      activeOverlays = [];
      currentAct = makeIdleAct({ bgKind: "ground" });
    } else {
      const cap = Math.max(1, nextProf.maxConcurrentFx - 1);
      while (activeOverlays.length > cap) activeOverlays.shift();
    }
    renderTopControls();
    renderInspector();
    renderFrameToCanvas(false);
  }

  function triggerCast(skillId, { scrollToArena = false } = {}) {
    const sk = skillById[skillId];
    if (!sk) return;
    state.selectedSkillId = skillId;
    const res = sim.castSkill(skillId);
    if (res.ok) {
      playSkillAnimation(sk, res);
    } else {
      spawnFloater(res.reason === "realm_locked" ? "🔒 Chưa đủ Cảnh Giới" : "⏳ Chưa sẵn sàng", currentHeroX, groundY - 46, "#f87171", false);
      renderFrameToCanvas(false);
    }
    if (scrollToArena) {
      document.getElementById("arena-anchor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    renderHUD();
    updateActionBarState();
    renderInspector();
    renderLog();
  }

  function triggerPreviewOnly(skillId) {
    const sk = skillById[skillId];
    if (!sk) return;
    state.selectedSkillId = skillId;
    playSkillAnimation(sk, null);
    renderHUD();
    updateActionBarState();
    renderInspector();
  }

  function triggerBreakthrough() {
    const res = sim.breakthrough();
    const btSkill = skillById[res.skillId];
    if (btSkill) state.selectedSkillId = btSkill.id;
    const stormBg = state.profile.allowWeatherLayer ? "storm" : "ground";
    const ovMod = buildVfxOverlayModule({ ...res.vfxSpec, name: res.realm.name, tx: Math.min(112, arenaW - 100) }, fxModules, db.palettes);
    if (ovMod) {
      // Preserve storm sky AFTER creating idle act!
      currentAct = makeIdleAct({ bgKind: stormBg });
      currentHeroX = Math.round(arenaW * 0.34);
      currentTargetX = Math.min(arenaW - 44, currentHeroX + 108);
      currentBgKind = stormBg;
      pushOverlay(
        createFx(ovMod, {
          x: currentHeroX,
          y: groundY,
          ...(ovMod._palette ? { palette: ovMod._palette } : {}),
        })
      );
    } else if (btSkill) {
      playSkillAnimation(btSkill, null);
    }
    spawnFloater(`✨ ${res.realm.name}!`, currentHeroX + 14, groundY - 58, "#fde047", true);
    renderFrameToCanvas(false);
    renderAll();
  }

  function triggerReactionDemo(reactionId) {
    const rx = db.elements.reactions.find((r) => r.id === reactionId);
    if (!rx) return;
    if (state.reactionTimerId) {
      clearTimeout(state.reactionTimerId);
      state.reactionTimerId = null;
    }
    const findByElem = (elId) =>
      db.skills.find((s) => s.element === elId && s.combat.dmgMult > 0 && s.slot !== "secret") ||
      db.skills.find((s) => s.element === elId);
    const skA = findByElem(rx.elements[0]);
    const skB = findByElem(rx.elements[1]);
    if (!skA || !skB) return;

    // Never mutate sim.sandboxMode — use { ignoreChecks: true } so rapid clicks can never leak state!
    sim.dummy.elementMark = null;
    state.selectedSkillId = skA.id;
    const resA = sim.castSkill(skA.id, { ignoreChecks: true });
    playSkillAnimation(skA, resA);
    document.getElementById("arena-anchor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    renderHUD();
    updateActionBarState();
    renderInspector();
    renderLog();

    state.reactionTimerId = setTimeout(() => {
      state.selectedSkillId = skB.id;
      const resB = sim.castSkill(skB.id, { ignoreChecks: true });
      playSkillAnimation(skB, resB);
      renderHUD();
      updateActionBarState();
      renderInspector();
      renderLog();
      state.reactionTimerId = null;
    }, 950);
  }

  function renderFrameToCanvas(recordPerf = false) {
    if (!ctx2d || !imgData || !frame) return;
    const t0 = performance.now();
    const act = currentAct || (currentAct = makeIdleAct());
    clearFrame(frame);
    act.draw(frame);
    for (let i = 0; i < activeOverlays.length; i++) {
      const ov = activeOverlays[i];
      if (!ov.done()) ov.draw(frame);
    }
    const bgBuf = currentBgKind === "storm" ? bgStorm : bgGround;
    composite(frame, rgba, bgBuf, state.profile.lightK);
    imgData.data.set(rgba);

    const [sx, sy] = act.shake || [0, 0];
    ctx2d.fillStyle = "#15131d";
    ctx2d.fillRect(0, 0, arenaW, arenaH);
    ctx2d.putImageData(imgData, sx, sy);

    if (floaters.length > 0) {
      ctx2d.save();
      ctx2d.textAlign = "center";
      ctx2d.textBaseline = "middle";
      for (let i = 0; i < floaters.length; i++) {
        const f = floaters[i];
        const alpha = Math.max(0, Math.min(1, 1 - Math.max(0, f.age - f.life * 0.55) / (f.life * 0.45)));
        ctx2d.globalAlpha = alpha;
        ctx2d.font = f.big ? "bold 10px monospace" : "bold 8px monospace";
        const fx = Math.round(f.x + sx);
        const fy = Math.round(f.y + sy);
        ctx2d.fillStyle = "#0b0a14";
        ctx2d.fillText(f.text, fx + 1, fy + 1);
        ctx2d.fillText(f.text, fx - 1, fy);
        ctx2d.fillStyle = f.colorHex || "#ffffff";
        ctx2d.fillText(f.text, fx, fy);
      }
      ctx2d.restore();
    }

    const renderMs = performance.now() - t0;
    if (recordPerf) {
      perfMonitor.recordFrame(renderMs, performance.now(), 12);
    }

    const freezeBadge = document.getElementById("hitstop-badge");
    if (freezeBadge) {
      freezeBadge.style.opacity = act.frozen ? "1" : "0";
    }
    const timeEl = document.getElementById("arena-time");
    if (timeEl) {
      timeEl.textContent = `t=${Math.max(0, act.t).toFixed(2)}s`;
    }
  }

  function updatePerfMeterUI() {
    const meterEl = document.getElementById("perf-meter");
    if (meterEl) {
      const ms = perfMonitor.avgRenderMs.toFixed(1);
      const isHeavy = perfMonitor.avgRenderMs > 8;
      meterEl.innerHTML = `
        <span class="font-mono ${isHeavy ? "text-[var(--warning)]" : "text-[var(--success)]"}">${perfMonitor.fps} FPS</span>
        <span class="text-[var(--muted-foreground)]">·</span>
        <span class="font-mono text-[var(--foreground)]">${ms}ms</span>
        <span class="hidden sm:inline text-[var(--muted-foreground)] font-mono">(${arenaW}×${arenaH})</span>
      `;
    }
    const warnEl = document.getElementById("perf-downgrade-banner");
    if (warnEl) {
      const showWarn = perfMonitor.downgradeSuggested && state.profile.id !== "mobile_eco";
      warnEl.classList.toggle("hidden", !showWarn);
      warnEl.classList.toggle("flex", showWarn);
    }
  }

  function stepSimulation(dt) {
    const clampedDt = Math.min(0.05, Math.max(0.001, dt));
    const scaledDt = clampedDt * state.speed;
    sim.tick(clampedDt);
    if (currentAct) {
      currentAct.update(scaledDt);
      if (currentAct.done()) {
        currentAct = makeIdleAct({ bgKind: activeOverlays.length > 0 ? currentBgKind : "ground" });
      }
    }
    for (let i = activeOverlays.length - 1; i >= 0; i--) {
      activeOverlays[i].update(scaledDt);
      if (activeOverlays[i].done()) activeOverlays.splice(i, 1);
    }
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.age += clampedDt;
      f.y += f.vy * clampedDt;
      f.vy *= 0.96;
      if (f.age >= f.life) floaters.splice(i, 1);
    }
  }

  function skillMatchesFilter(sk) {
    if (state.filterSect && sk.sect !== state.filterSect) return false;
    if (state.filterWeapon && sk.weapon !== state.filterWeapon) return false;
    if (state.filterRealm && sk.minRealm !== state.filterRealm) return false;
    if (state.filterTier && sk.tier !== state.filterTier) return false;
    if (state.filterElement && sk.element !== state.filterElement) return false;
    if (state.search.trim()) {
      const q = state.search.trim().toLowerCase();
      const hay = `${sk.name} ${sk.desc} ${sk.id} ${sk.vfx?.fxId || ""} ${(sk.vfx?.chain || []).map((c) => c.fx).join(" ")} ${(sk.affixes || []).join(" ")}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  // ---- UI Rendering Functions ----
  function renderTopControls() {
    const sectSel = document.getElementById("sel-sect");
    if (sectSel) sectSel.value = sim.sectId;
    const realmSel = document.getElementById("sel-realm");
    if (realmSel) realmSel.value = sim.realmId;
    const palSel = document.getElementById("sel-palette");
    if (palSel) palSel.value = state.paletteOverride;
    const perfSel = document.getElementById("sel-perf");
    if (perfSel) perfSel.value = state.perfPresetId;

    const sbBtn = document.getElementById("btn-sandbox");
    if (sbBtn) {
      sbBtn.className = sim.sandboxMode
        ? "min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--border)] transition cursor-pointer touch-manipulation"
        : "min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] hover:opacity-90 transition cursor-pointer touch-manipulation";
      sbBtn.textContent = sim.sandboxMode ? "Sandbox: MỞ KHÓA" : "Chế độ: Theo Cảnh Giới";
    }

    const pauseBtn = document.getElementById("btn-pause");
    if (pauseBtn) pauseBtn.textContent = state.paused ? "▶ Tiếp" : "⏸ Dừng";

    for (const sp of [0.25, 0.5, 1]) {
      const b = document.getElementById(`btn-speed-${String(sp).replace(".", "_")}`);
      if (b) {
        b.className =
          state.speed === sp
            ? "min-h-[44px] sm:min-h-[34px] px-2 py-1.5 rounded text-xs font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation"
            : "min-h-[44px] sm:min-h-[34px] px-2 py-1.5 rounded text-xs font-medium bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation";
      }
    }
  }

  function renderHUD() {
    const p = sim.player;
    const d = sim.dummy;
    const sk = skillById[state.selectedSkillId];
    const tier = sk ? tierById[sk.tier] : null;
    const elem = sk ? elemById[sk.element] : null;
    const palId = state.paletteOverride !== "default" ? state.paletteOverride : sk?.vfx?.paletteId;
    const pal = palById[palId];

    const topSkillEl = document.getElementById("arena-active-skill");
    if (topSkillEl && sk) {
      topSkillEl.innerHTML = `
        <span class="inline-block w-2.5 h-2.5 rounded-full shrink-0" style="background:${tier?.colorHex || "#94a3b8"}"></span>
        <span class="font-semibold truncate text-[var(--foreground)]">${esc(sk.name)}</span>
        <span class="text-xs px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] shrink-0">${esc(tier?.shortName)}</span>
        <span class="inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] shrink-0"><span class="w-2 h-2 rounded-full" style="background:${elem?.colorHex}"></span>${esc(elem?.name)}</span>
        ${pal ? `<span class="hidden md:inline-flex items-center gap-0.5 ml-1">${pal.colors.slice(1, 6).map((c) => `<span class="w-2 h-2 rounded-sm" style="background:${c}"></span>`).join("")}</span>` : ""}
      `;
    }

    const hudEl = document.getElementById("combat-hud");
    if (!hudEl) return;
    const hpPct = Math.round((p.hp / p.maxHp) * 100);
    const qiPct = Math.round((p.qi / p.maxQi) * 100);
    const resPct = Math.round((p.resource / p.resourceMax) * 100);
    const dHpPct = Math.round((d.hp / d.maxHp) * 100);
    const markElem = d.elementMark ? elemById[d.elementMark.elementId] : null;

    const derived = sim.getDerivedStats();
    // Player status/debuff badges (Suy Nhược, Tâm Ma, Cuồng Nộ, Bạo Kích, Haste, Auto/Passive)
    const playerTags = [];
    if (p.weakTimer > 0) {
      playerTags.push(
        `<span title="Giảm 30% sát thương gây ra do phản phệ Bí Pháp" class="px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--error)] text-[var(--error)] font-semibold">⚠ Suy Nhược (${p.weakTimer.toFixed(1)}s · -30% ST)</span>`
      );
    }
    if (p.tamMa > 0) {
      playerTags.push(
        `<span title="Mỗi tầng Tâm Ma tăng +10% phản phệ Cấm Thuật & Lôi Kiếp khi Đột Phá" class="px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--warning)] text-[var(--warning)] font-semibold">👁 Tâm Ma: ${p.tamMa} (+${p.tamMa * 10}% Kiếp)</span>`
      );
    }
    if (p.hasteTimer > 0) {
      playerTags.push(
        `<span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-[var(--success)] font-medium">💨 Xuất Thủ +25% (${p.hasteTimer.toFixed(0)}s)</span>`
      );
    }
    if (p.dmgBuffTimer > 0) {
      playerTags.push(
        `<span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-[var(--success)] font-medium">🔥 Cuồng Nộ +45% (${p.dmgBuffTimer.toFixed(0)}s)</span>`
      );
    }
    if (p.critBuffTimer > 0) {
      playerTags.push(
        `<span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-[var(--primary)] font-medium">⚡ Bạo Kích +45% (${p.critBuffTimer.toFixed(0)}s)</span>`
      );
    }
    if (sim.equippedAutos.length > 0) {
      playerTags.push(
        `<span title="${esc(sim.equippedAutos.map((id) => skillById[id]?.name).join(" · "))}" class="px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-[var(--foreground)]">⚙ Auto ${sim.equippedAutos.length}/${sim.maxAutos}</span>`
      );
    }
    if (sim.equippedPassives.length > 0) {
      playerTags.push(
        `<span title="${esc(sim.equippedPassives.map((id) => `${skillById[id]?.name} Lv.${sim.passiveLevels[id] || 1}`).join(" · "))}" class="px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-[var(--foreground)]">✦ Bị Động ${sim.equippedPassives.length}/${sim.maxPassives}</span>`
      );
    }

    hudEl.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div class="space-y-1.5 p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)]">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold text-[var(--foreground)] truncate">${esc(sim.sect.shortName)} · ${esc(sim.realm.name)}</span>
            <span class="text-[var(--muted-foreground)] font-mono shrink-0">⚡${derived.speed} · 💥${derived.critPct}%</span>
          </div>
          <div>
            <div class="flex justify-between text-[var(--muted-foreground)]">
              <span>Sinh Lực (HP)${p.shield > 0 ? ` + ${Math.round(p.shield)} Khiên` : ""}</span>
              <span class="font-mono text-[var(--foreground)]">${Math.round(p.hp)}/${p.maxHp}</span>
            </div>
            <div class="h-2 rounded-full bg-[var(--secondary)] overflow-hidden mt-0.5">
              <div class="h-full transition-all duration-150" style="width:${hpPct}%;background:#ef4444"></div>
            </div>
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div>
              <div class="flex justify-between text-[var(--muted-foreground)]">
                <span>Linh Lực</span>
                <span class="font-mono text-[var(--foreground)]">${Math.round(p.qi)}/${p.maxQi}</span>
              </div>
              <div class="h-1.5 rounded-full bg-[var(--secondary)] overflow-hidden mt-0.5">
                <div class="h-full transition-all duration-150" style="width:${qiPct}%;background:#3b82f6"></div>
              </div>
            </div>
            <div>
              <div class="flex justify-between text-[var(--muted-foreground)]">
                <span class="truncate">${esc(p.resourceName)}</span>
                <span class="font-mono text-[var(--foreground)]">${Math.floor(p.resource)}/${p.resourceMax}</span>
              </div>
              <div class="h-1.5 rounded-full bg-[var(--secondary)] overflow-hidden mt-0.5">
                <div class="h-full transition-all duration-150" style="width:${resPct}%;background:#f59e0b"></div>
              </div>
            </div>
          </div>
          ${playerTags.length ? `<div class="flex flex-wrap gap-1 pt-0.5">${playerTags.join("")}</div>` : ""}
        </div>

        <div class="space-y-1.5 p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)]">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold text-[var(--foreground)]">${esc(d.name)}</span>
            <span class="font-mono text-[var(--muted-foreground)]">Tổng ST: <strong class="text-[var(--foreground)]">${Math.round(d.totalDamage).toLocaleString("vi-VN")}</strong>${d.combo > 1 ? ` · ${d.combo} HIT` : ""}</span>
          </div>
          <div>
            <div class="flex justify-between text-[var(--muted-foreground)]">
              <span>Độ bền Mộc Nhân</span>
              <span class="font-mono text-[var(--foreground)]">${Math.round(d.hp).toLocaleString("vi-VN")}/${d.maxHp.toLocaleString("vi-VN")}</span>
            </div>
            <div class="h-2 rounded-full bg-[var(--secondary)] overflow-hidden mt-0.5">
              <div class="h-full transition-all duration-150" style="width:${dHpPct}%;background:#22c55e"></div>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-1.5 min-h-[22px]">
            ${
              markElem
                ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-xs font-medium"><span class="w-2 h-2 rounded-full" style="background:${markElem.colorHex}"></span>Ấn ${esc(markElem.name)} (${d.elementMark.timer.toFixed(0)}s)</span>`
                : `<span class="text-[var(--muted-foreground)]">Chưa có Ấn Nguyên Tố</span>`
            }
            ${
              d.armorBreakTimer > 0
                ? `<span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--warning)] text-[var(--warning)] font-semibold">🛡 Phá Giáp +30% (${d.armorBreakTimer.toFixed(1)}s)</span>`
                : ""
            }
            ${d.statuses
              .map(
                (st) =>
                  `<span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] border border-[var(--border)] text-[var(--foreground)]">${esc(st.name)}${st.stacks > 1 ? ` ×${st.stacks}` : ""}</span>`
              )
              .join("")}
          </div>
        </div>
      </div>
    `;
  }

  /**
   * Build the 6 Action Bar <button> DOM nodes ONCE (and only rebuild when sect or loadout changes).
   * Prevents mobile tap drops, keyboard focus loss, and GC churn on the 160ms HUD tick!
   */
  function buildActionBarDOM() {
    const barEl = document.getElementById("action-bar");
    if (!barEl) return;
    barEl.innerHTML = SLOT_META.map((sm) => {
      const skId = sim.loadout[sm.id];
      const sk = skillById[skId];
      if (!sk) return "";
      const elem = elemById[sk.element];
      const effRes = sim.getEffectiveResourceCost(sk);
      const tip = `${sk.name} · ${sk.cost.qi}Q${effRes > 0 ? ` · ${effRes} ${sim.sect.resource.name}` : ""} · CD ${sk.cost.cooldown}s`;
      return `
        <button id="slot-btn-${sm.id}" data-cast-slot="${sm.id}" data-skill-id="${sk.id}" title="${esc(tip)}"
          class="relative min-h-[44px] text-left p-2 rounded-lg border transition cursor-pointer touch-manipulation flex flex-col justify-between gap-1 min-w-0 bg-[var(--card)] border-[var(--border)] hover:border-[var(--primary)]">
          <div class="flex items-center justify-between gap-1 w-full min-w-0">
            <span title="${esc(sm.keyTitle)}" class="px-1 py-0.5 rounded text-xs font-mono font-semibold bg-[var(--background)] border border-[var(--border)] text-[var(--foreground)] shrink-0">${sm.key}</span>
            <span class="text-xs text-[var(--muted-foreground)] truncate">${sm.title}</span>
          </div>
          <div class="font-semibold text-xs text-[var(--foreground)] leading-snug line-clamp-2">${esc(sk.name)}</div>
          <div class="flex items-center justify-between gap-1 text-xs text-[var(--muted-foreground)] pt-0.5">
            <span class="inline-flex items-center gap-1 truncate text-[var(--foreground)]">
              <span class="w-2 h-2 rounded-full shrink-0" style="background:${elem.colorHex}"></span>
              <span class="truncate">${esc(elem.name)}</span>
            </span>
            <span id="slot-cost-${sm.id}" class="font-mono shrink-0"></span>
          </div>
          <div id="slot-cdbar-${sm.id}" class="absolute inset-x-0 bottom-0 h-1 bg-[var(--primary)] rounded-b-lg transition-all duration-100" style="width:0%;opacity:0"></div>
        </button>
      `;
    }).join("");

    for (const sm of SLOT_META) {
      slotRefs[sm.id] = {
        btn: document.getElementById(`slot-btn-${sm.id}`),
        costEl: document.getElementById(`slot-cost-${sm.id}`),
        cdBarEl: document.getElementById(`slot-cdbar-${sm.id}`),
      };
    }
    updateActionBarState();
  }

  /** Zero-GC in-place update of Action Bar cooldowns, resource/lock state, and selected highlight. */
  function updateActionBarState() {
    for (const sm of SLOT_META) {
      const ref = slotRefs[sm.id];
      const skId = sim.loadout[sm.id];
      const sk = skillById[skId];
      if (!ref?.btn || !sk) continue;

      const minR = realmById[sk.minRealm];
      const cd = sim.cooldowns[skId] || 0;
      const locked = !sim.sandboxMode && sim.realm.order < minR.order;
      const effRes = sim.getEffectiveResourceCost(sk);
      const lowRes = !sim.sandboxMode && effRes > 0 && sim.player.resource < effRes;
      const isSelected = state.selectedSkillId === skId;

      if (ref.costEl) {
        let label;
        if (locked) label = `🔒${minR.shortName}`;
        else if (cd > 0.05) label = `${cd.toFixed(1)}s`;
        else if (effRes > 0) label = `${sk.cost.qi}Q·${effRes}R`;
        else label = `${sk.cost.qi}Q`;
        if (ref.costEl.textContent !== label) ref.costEl.textContent = label;
      }

      if (ref.cdBarEl) {
        if (cd > 0.05) {
          const pct = Math.min(100, Math.round((cd / Math.max(0.5, sk.cost.cooldown)) * 100));
          ref.cdBarEl.style.width = `${pct}%`;
          ref.cdBarEl.style.opacity = "1";
        } else if (ref.cdBarEl.style.opacity !== "0") {
          ref.cdBarEl.style.width = "0%";
          ref.cdBarEl.style.opacity = "0";
        }
      }

      ref.btn.classList.toggle("bg-[var(--secondary)]", isSelected);
      ref.btn.classList.toggle("bg-[var(--card)]", !isSelected);
      ref.btn.classList.toggle("border-[var(--primary)]", isSelected);
      ref.btn.classList.toggle("border-[var(--border)]", !isSelected);
      ref.btn.classList.toggle("ring-1", isSelected);
      ref.btn.classList.toggle("ring-[var(--primary)]", isSelected);
      ref.btn.classList.toggle("opacity-65", locked || lowRes);
    }
  }

  function renderInspector() {
    const el = document.getElementById("skill-inspector");
    if (!el) return;
    const sk = skillById[state.selectedSkillId];
    if (!sk) return;
    const tier = tierById[sk.tier];
    const minR = realmById[sk.minRealm];
    const elem = elemById[sk.element];
    const sect = sk.sect ? sectById[sk.sect] : null;
    const wpn = sk.weapon ? weaponById[sk.weapon] : null;
    const palId = state.paletteOverride !== "default" ? state.paletteOverride : sk.vfx.paletteId;
    const pal = palById[palId] || palById[sk.vfx.paletteId];
    const chainIds = sk.vfx.chain?.length ? sk.vfx.chain.map((c) => `${c.fx} (${c.t}s)`) : [sk.vfx.fxId];
    const advice = bakeBudgetAdvice(sk, db.palettes);
    const isLiveOk = advice.strategy === "live_procedural";
    const effResCost = sim.getEffectiveResourceCost(sk);
    const resLine = effResCost > 0 ? ` · ${effResCost} ${sim.sect.resource.name}` : "";
    const benchInfo = sk.perf?.pcBenchmarkMs != null
      ? `PC ${sk.perf.pcBenchmarkMs}ms · Mobile Eco ${sk.perf.mobileEcoMs}ms`
      : `~${advice.estimatedMobileMs}ms/frame`;

    el.innerHTML = `
      <div class="space-y-3 text-xs">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-1.5 mb-1">
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)]"><span class="w-2 h-2 rounded-full" style="background:${tier.colorHex}"></span>${esc(tier.name)}</span>
            <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)]">${esc(minR.name)}+</span>
            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)]"><span class="w-2 h-2 rounded-full" style="background:${elem.colorHex}"></span>${esc(elem.name)}</span>
            <span class="px-2 py-0.5 rounded font-semibold border border-[var(--border)] ${isLiveOk ? "text-[var(--success)]" : "text-[var(--warning)]"}">${isLiveOk ? "⚡ Live OK" : "📦 Nên Bake Atlas"}</span>
          </div>
          <h3 class="text-sm font-bold text-[var(--foreground)] leading-snug">${esc(sk.name)}</h3>
          <p class="text-[var(--muted-foreground)] mt-0.5">${sect ? esc(sect.name) : wpn ? esc(wpn.name) : esc(sk.secretGroup || "Cảnh Giới")} · Ô ${sk.slot.toUpperCase()}${sk.weaponRank ? ` · Bậc ${sk.weaponRank}` : ""}</p>
        </div>

        <p class="text-[var(--foreground)] leading-relaxed">${esc(sk.desc)}</p>

        ${
          sk.risk
            ? `<div class="p-2.5 rounded-lg bg-[var(--background)] border border-[var(--error)] text-[var(--foreground)] space-y-0.5">
                <div class="font-semibold text-[var(--error)]">⚠ Cái giá / Phản phệ (Risk–Reward)</div>
                <p class="leading-relaxed">${esc(sk.risk)}</p>
              </div>`
            : ""
        }

        <div class="grid grid-cols-3 gap-1.5">
          <div class="p-2 rounded bg-[var(--background)] border border-[var(--border)]">
            <div class="text-[var(--muted-foreground)]">Hệ số ST</div>
            <div class="font-mono font-semibold text-[var(--foreground)]">×${sk.combat.dmgMult} (${sk.combat.hits} hit)</div>
          </div>
          <div class="p-2 rounded bg-[var(--background)] border border-[var(--border)]">
            <div class="text-[var(--muted-foreground)]">Tiêu hao / CD</div>
            <div class="font-mono font-semibold text-[var(--foreground)]">${sk.cost.qi}Q${esc(resLine)} · ${sk.cost.cooldown}s</div>
          </div>
          <div class="p-2 rounded bg-[var(--background)] border border-[var(--border)]">
            <div class="text-[var(--muted-foreground)]">Hit-Stop / Rung</div>
            <div class="font-mono font-semibold text-[var(--foreground)]">${sk.vfx.act?.hitStop ?? 0.1}s · amp ${sk.vfx.act?.shakeAmp ?? 2}</div>
          </div>
        </div>

        <!-- Mobile & PC Performance Optimization Card -->
        <div class="p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold ${isLiveOk ? "text-[var(--success)]" : "text-[var(--warning)]"}">📱 Tối Ưu PC &amp; Mobile: ${esc(advice.badge)}</span>
            <span class="font-mono text-[var(--muted-foreground)]">${esc(benchInfo)}</span>
          </div>
          <p class="text-[var(--muted-foreground)] leading-snug">${esc(advice.shortReason)}</p>
          ${
            !isLiveOk
              ? `<div class="flex items-center gap-1.5 pt-0.5">
                  <code class="flex-1 truncate px-1.5 py-1 rounded bg-[var(--secondary)] text-[var(--code-foreground)] border border-[var(--border)] font-mono text-xs">${esc(advice.exportCmd)}</code>
                  <button id="btn-copy-bake-cmd" class="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] font-medium cursor-pointer touch-manipulation shrink-0">Chép lệnh</button>
                </div>`
              : ""
          }
        </div>

        ${
          sk.affixes?.length
            ? `<div class="space-y-1">
                <div class="font-semibold text-[var(--muted-foreground)]">Từ Điều (Affix) &amp; Hiệu Ứng</div>
                <ul class="space-y-1">
                  ${sk.affixes.map((a) => `<li class="flex items-start gap-1.5 text-[var(--foreground)]"><span class="text-[var(--primary)]">✦</span><span>${esc(a)}</span></li>`).join("")}
                </ul>
              </div>`
            : ""
        }

        <div class="p-2.5 rounded-lg bg-[var(--background)] border border-[var(--border)] space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-semibold text-[var(--muted-foreground)]">PixelFX Pipeline</span>
            <span class="text-[var(--muted-foreground)]">${pal ? esc(pal.shortName) : "Gốc"}</span>
          </div>
          <div class="flex flex-wrap gap-1">
            ${chainIds.map((c) => `<code class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--code-foreground)] border border-[var(--border)] font-mono text-xs">${esc(c)}</code>`).join("")}
          </div>
          ${
            pal
              ? `<div class="flex items-center gap-1 pt-1">
                  ${pal.colors.map((hex) => `<span title="${hex}" class="h-3 flex-1 rounded-sm border border-[var(--border)]" style="background:${hex}"></span>`).join("")}
                </div>`
              : ""
          }
        </div>

        <div class="flex flex-wrap gap-2 pt-1">
          <button id="btn-inspect-cast" class="min-h-[44px] sm:min-h-[38px] flex-1 px-3 py-1.5 rounded-lg font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:opacity-90 transition">⚡ Thi Triển (Enter)</button>
          <button id="btn-inspect-equip" class="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg font-medium bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:opacity-90 transition">Gắn Ô ${sk.slot.toUpperCase()}</button>
          <button id="btn-inspect-copy" class="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg font-medium bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:opacity-90 transition">Copy JSON</button>
        </div>
      </div>
    `;

    document.getElementById("btn-inspect-cast")?.addEventListener("click", () => triggerCast(sk.id));
    document.getElementById("btn-inspect-equip")?.addEventListener("click", () => {
      sim.equipSkill(sk.slot, sk.id);
      buildActionBarDOM();
      renderLog();
    });
    document.getElementById("btn-inspect-copy")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const json = JSON.stringify(sk, null, 2);
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(json).catch(() => {});
      btn.textContent = "Đã chép ✓";
      setTimeout(() => (btn.textContent = "Copy JSON"), 1400);
    });
    document.getElementById("btn-copy-bake-cmd")?.addEventListener("click", (e) => {
      const btn = e.currentTarget;
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(advice.exportCmd).catch(() => {});
      btn.textContent = "Đã chép ✓";
      setTimeout(() => (btn.textContent = "Chép lệnh"), 1400);
    });
  }

  function renderLog() {
    const el = document.getElementById("combat-log");
    if (!el) return;
    if (!sim.log.length) {
      el.innerHTML = `<div class="text-xs text-[var(--muted-foreground)]">Nhấn phím 1 / 2 / Space / R / F / Q hoặc chọn kỹ năng bất kỳ trong 5 lưới bên dưới để thử chiêu trực tiếp.</div>`;
      return;
    }
    el.innerHTML = sim.log
      .slice(0, 14)
      .map((entry) => {
        const cls =
          entry.kind === "warn"
            ? "text-[var(--warning)]"
            : entry.kind === "reaction"
            ? "text-[var(--primary)] font-semibold"
            : entry.kind === "realm"
            ? "text-[var(--success)] font-semibold"
            : "text-[var(--foreground)]";
        return `<div class="py-1 border-b border-[var(--card-border)] last:border-0 text-xs leading-snug ${cls}">${esc(entry.text)}</div>`;
      })
      .join("");
  }

  // ---- 6 Interactive Skill Grids (including PVTK Universal Active/Auto/Passive!) ----
  function renderTabButtons() {
    const tabs = [
      { id: "sects", label: "1. 8 Tông Môn × 6 Ô" },
      { id: "weapons", label: "2. 10 Vũ Khí × 4 Bậc" },
      { id: "realms", label: "3. Cảnh Giới × Phẩm" },
      { id: "secrets", label: "4. Bí Pháp & Cấm Thuật" },
      { id: "elements", label: "5. 10 Linh Căn & Hợp Kích" },
      { id: "universal", label: "6. Kỹ Năng Chung (PVTK)" },
    ];
    const bar = document.getElementById("grid-tabs");
    if (!bar) return;
    bar.innerHTML = tabs
      .map(
        (t) => `
      <button data-tab="${t.id}"
        class="min-h-[44px] sm:min-h-[36px] px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition cursor-pointer touch-manipulation border
        ${state.activeTab === t.id ? "bg-[var(--primary)] text-[var(--primary-foreground)] border-[var(--border)]" : "bg-[var(--secondary)] text-[var(--secondary-foreground)] border-[var(--border)] hover:border-[var(--primary)]"}">
        ${t.label}
      </button>`
      )
      .join("");
  }

  function skillCellHtml(sk, compact = false) {
    if (!sk) return `<div class="p-2 text-xs text-[var(--muted-foreground)]">—</div>`;
    const matches = skillMatchesFilter(sk);
    const tier = tierById[sk.tier];
    const elem = elemById[sk.element];
    const minR = realmById[sk.minRealm];
    const active = state.selectedSkillId === sk.id;
    const isBake = sk.perf?.strategy === "prebake_atlas";
    return `
      <button data-grid-skill="${sk.id}"
        class="w-full min-h-[44px] text-left p-2 rounded-lg border transition cursor-pointer touch-manipulation flex flex-col gap-1 min-w-0
        ${active ? "bg-[var(--secondary)] border-[var(--primary)] ring-1 ring-[var(--primary)]" : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"}
        ${matches ? "" : "opacity-25"}">
        <div class="flex items-center justify-between gap-1">
          <span class="inline-flex items-center gap-1 text-xs font-semibold text-[var(--foreground)]">
            <span class="w-2 h-2 rounded-full shrink-0" style="background:${tier.colorHex}"></span>${esc(tier.shortName)}
          </span>
          <span class="text-xs font-mono text-[var(--muted-foreground)]">${isBake ? "📦" : "⚡"} ×${sk.combat.dmgMult}</span>
        </div>
        <div class="font-semibold text-xs text-[var(--foreground)] leading-snug">${esc(sk.name)}</div>
        ${
          compact
            ? ""
            : `<div class="flex items-center justify-between gap-1 text-xs text-[var(--muted-foreground)]">
                <span class="inline-flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full" style="background:${elem.colorHex}"></span>${esc(elem.name)}</span>
                <span>${esc(minR.shortName)}</span>
              </div>`
        }
      </button>
    `;
  }

  function renderActiveGrid() {
    const container = document.getElementById("grid-content");
    if (!container) return;
    const countEl = document.getElementById("filter-count");
    const matchedTotal = db.skills.filter(skillMatchesFilter).length;
    if (countEl) countEl.textContent = `${matchedTotal}/${db.skills.length} kỹ năng`;

    if (state.activeTab === "sects") {
      const rows = db.sects
        .filter((s) => !state.filterSect || s.id === state.filterSect)
        .map((s) => {
          const isCur = s.id === sim.sectId;
          const cells = SLOT_META.map((sm) => `<td class="p-1.5 align-top min-w-[148px]">${skillCellHtml(skillById[s.slotSkillIds[sm.id]])}</td>`).join("");
          return `
            <tr class="border-b border-[var(--card-border)] ${isCur ? "bg-[var(--secondary)]/30" : ""}">
              <td class="p-2 align-top min-w-[185px]">
                <button data-select-sect="${s.id}" class="text-left group cursor-pointer touch-manipulation w-full">
                  <div class="font-bold text-xs text-[var(--foreground)] group-hover:text-[var(--primary)] flex items-center gap-1.5">
                    ${isCur ? `<span class="w-2 h-2 rounded-full bg-[var(--primary)] shrink-0"></span>` : ""}
                    <span>${esc(s.name)}</span>
                  </div>
                  <div class="text-xs text-[var(--muted-foreground)] mt-0.5">Tài nguyên: <strong class="text-[var(--foreground)]">${esc(s.resource.name)}</strong> (0–${s.resource.max})</div>
                  <div class="text-xs text-[var(--muted-foreground)]">Tâm pháp: ${esc(s.mindLaw.name)}</div>
                </button>
              </td>
              ${cells}
            </tr>
          `;
        })
        .join("");
      container.innerHTML = `
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-left">
            <thead>
              <tr class="border-b border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                <th class="p-2 font-semibold">Đại Phái / Tài Nguyên</th>
                ${SLOT_META.map((sm) => `<th class="p-2 font-semibold">${sm.label} · ${sm.title}</th>`).join("")}
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
      return;
    }

    if (state.activeTab === "weapons") {
      const rows = db.weapons
        .filter((w) => !state.filterWeapon || w.id === state.filterWeapon)
        .map((w) => {
          const cells = w.tierSkillIds.map((id) => `<td class="p-1.5 align-top min-w-[165px]">${skillCellHtml(skillById[id])}</td>`).join("");
          return `
            <tr class="border-b border-[var(--card-border)]">
              <td class="p-2 align-top min-w-[190px]">
                <div class="font-bold text-xs text-[var(--foreground)]">${esc(w.name)}</div>
                <div class="text-xs text-[var(--muted-foreground)] mt-0.5">${esc(w.style)}</div>
                <div class="text-xs text-[var(--muted-foreground)] mt-0.5">Tích: <strong class="text-[var(--foreground)]">${esc(w.resource.name)}</strong></div>
              </td>
              ${cells}
            </tr>
          `;
        })
        .join("");
      container.innerHTML = `
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-left">
            <thead>
              <tr class="border-b border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                <th class="p-2 font-semibold">Vũ Khí / Pháp Khí</th>
                <th class="p-2 font-semibold">Bậc 1 · Luyện Khí</th>
                <th class="p-2 font-semibold">Bậc 2 · Trúc Cơ</th>
                <th class="p-2 font-semibold">Bậc 3 · Kim Đan</th>
                <th class="p-2 font-semibold">Bậc 4 · Nguyên Anh+</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
      return;
    }

    if (state.activeTab === "realms") {
      const rows = db.realms
        .filter((r) => !state.filterRealm || r.id === state.filterRealm)
        .map((r) => {
          const isCur = r.id === sim.realmId;
          const cells = db.tiers
            .map((t) => {
              const list = db.skills.filter((sk) => sk.minRealm === r.id && sk.tier === t.id && skillMatchesFilter(sk));
              if (!list.length) {
                const allowed = t.order <= r.maxTier;
                return `<td class="p-1.5 align-top min-w-[125px] text-xs text-[var(--muted-foreground)]">${allowed ? "·" : ""}</td>`;
              }
              return `<td class="p-1.5 align-top min-w-[138px]"><div class="flex flex-col gap-1">${list
                .map(
                  (sk) => `
                  <button data-grid-skill="${sk.id}"
                    class="text-left px-2 py-1.5 rounded border text-xs transition cursor-pointer touch-manipulation truncate
                    ${state.selectedSkillId === sk.id ? "bg-[var(--secondary)] border-[var(--primary)] font-semibold" : "bg-[var(--background)] border-[var(--border)] hover:border-[var(--primary)]"}">
                    <span class="inline-block w-1.5 h-1.5 rounded-full mr-1" style="background:${t.colorHex}"></span>${esc(sk.name)}
                  </button>`
                )
                .join("")}</div></td>`;
            })
            .join("");
          return `
            <tr class="border-b border-[var(--card-border)] ${isCur ? "bg-[var(--secondary)]/30" : ""}">
              <td class="p-2 align-top min-w-[205px]">
                <div class="flex items-center justify-between gap-1">
                  <span class="font-bold text-xs text-[var(--foreground)]">${r.order}. ${esc(r.name)}</span>
                  <button data-set-realm="${r.id}" class="px-2 py-1 rounded text-xs bg-[var(--secondary)] border border-[var(--border)] hover:border-[var(--primary)] cursor-pointer touch-manipulation">${isCur ? "Đang ở" : "Chọn"}</button>
                </div>
                <div class="text-xs text-[var(--muted-foreground)] mt-0.5">HP ${r.hpBase} · Linh ${r.qiBase} · ×${r.statMult}</div>
                <div class="text-xs text-[var(--muted-foreground)] mt-0.5">${esc(r.unlocks[0])}</div>
              </td>
              ${cells}
            </tr>
          `;
        })
        .join("");
      container.innerHTML = `
        <div class="overflow-x-auto">
          <table class="w-full border-collapse text-left">
            <thead>
              <tr class="border-b border-[var(--border)] text-xs text-[var(--muted-foreground)]">
                <th class="p-2 font-semibold">8 Đại Cảnh Giới</th>
                ${db.tiers.map((t) => `<th class="p-2 font-semibold text-[var(--foreground)]"><span class="inline-block w-2 h-2 rounded-full mr-1" style="background:${t.colorHex}"></span>${esc(t.name)}</th>`).join("")}
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      `;
      return;
    }

    if (state.activeTab === "secrets") {
      const secretList = db.skills.filter((sk) => (sk.source === "secret" || (sk.source === "sect" && sk.slot === "secret")) && skillMatchesFilter(sk));
      container.innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          ${secretList
            .map((sk) => {
              const tier = tierById[sk.tier];
              const minR = realmById[sk.minRealm];
              const elem = elemById[sk.element];
              const active = state.selectedSkillId === sk.id;
              return `
                <div class="p-3 rounded-xl border bg-[var(--background)] flex flex-col justify-between gap-2.5 ${active ? "border-[var(--primary)] ring-1 ring-[var(--primary)]" : "border-[var(--border)]"}">
                  <div class="space-y-1.5">
                    <div class="flex flex-wrap items-center justify-between gap-1 text-xs">
                      <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] font-medium">${esc(sk.secretGroup || "Bí Pháp")}</span>
                      <div class="flex items-center gap-1.5 text-[var(--foreground)]">
                        <span class="inline-flex items-center gap-1 font-semibold"><span class="w-2 h-2 rounded-full" style="background:${tier.colorHex}"></span>${esc(tier.name)}</span>
                        <span class="text-[var(--muted-foreground)]">${esc(minR.shortName)}+</span>
                      </div>
                    </div>
                    <div class="font-bold text-sm text-[var(--foreground)]">${esc(sk.name)}</div>
                    <div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--card-border)] text-xs text-[var(--foreground)]">
                      <span class="font-semibold text-[var(--success)]">✦ Lợi ích: </span>${esc(sk.desc)}
                    </div>
                    <div class="p-2 rounded-lg bg-[var(--card)] border border-[var(--error)]/60 text-xs text-[var(--foreground)]">
                      <span class="font-semibold text-[var(--error)]">⚠ Cái giá: </span>${esc(sk.risk)}
                    </div>
                  </div>
                  <div class="flex items-center justify-between gap-2 pt-1 text-xs">
                    <span class="inline-flex items-center gap-1 font-medium text-[var(--foreground)]"><span class="w-2 h-2 rounded-full" style="background:${elem.colorHex}"></span>${esc(elem.name)} · ×${sk.combat.dmgMult} ST</span>
                    <button data-grid-skill="${sk.id}" class="min-h-[44px] px-3 py-1.5 rounded-lg font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:opacity-90">⚡ Thi Triển Thử</button>
                  </div>
                </div>
              `;
            })
            .join("")}
        </div>
      `;
      return;
    }

    if (state.activeTab === "elements") {
      const elemCards = db.elements.elements
        .map((el) => {
          const shengTarget = db.elements.sheng[el.id] ? elemById[db.elements.sheng[el.id]]?.name : null;
          const keTarget = db.elements.ke[el.id] ? elemById[db.elements.ke[el.id]]?.name : null;
          const sampleSk = db.skills.find((s) => s.element === el.id && s.combat.dmgMult > 0);
          return `
            <div class="p-3 rounded-xl border border-[var(--border)] bg-[var(--background)] space-y-1.5 text-xs">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-1.5 font-bold text-sm text-[var(--foreground)]">
                  <span class="w-2.5 h-2.5 rounded-full" style="background:${el.colorHex}"></span>${esc(el.name)}
                </div>
                <span class="px-1.5 py-0.5 rounded bg-[var(--secondary)] text-[var(--muted-foreground)] border border-[var(--border)]">${el.category === "ngu_hanh" ? "Ngũ Hành" : "Dị Linh Căn"}</span>
              </div>
              <p class="text-[var(--foreground)]">${esc(el.desc)}</p>
              <div class="text-[var(--muted-foreground)]">Trạng thái: <strong class="text-[var(--foreground)]">${esc(el.statusName)}</strong></div>
              <div class="flex flex-wrap gap-2 text-[var(--muted-foreground)]">
                ${shengTarget ? `<span>☯ Sinh: <strong class="text-[var(--success)]">${esc(shengTarget)}</strong></span>` : ""}
                ${keTarget ? `<span>⚔ Khắc: <strong class="text-[var(--warning)]">${esc(keTarget)}</strong></span>` : ""}
              </div>
              ${
                sampleSk
                  ? `<button data-grid-skill="${sampleSk.id}" class="mt-1 min-h-[44px] w-full px-2.5 py-1.5 rounded-lg bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] hover:border-[var(--primary)] font-medium cursor-pointer touch-manipulation">Thử chiêu: ${esc(sampleSk.name)}</button>`
                  : ""
              }
            </div>
          `;
        })
        .join("");

      const rxCards = db.elements.reactions
        .map((rx) => {
          const eA = elemById[rx.elements[0]];
          const eB = elemById[rx.elements[1]];
          return `
            <div class="p-3 rounded-xl border border-[var(--border)] bg-[var(--background)] flex flex-col justify-between gap-2 text-xs">
              <div class="space-y-1">
                <div class="flex items-center justify-between gap-2">
                  <span class="font-bold text-sm text-[var(--foreground)]">${esc(rx.name)}</span>
                  <span class="px-1.5 py-0.5 rounded font-mono font-semibold bg-[var(--secondary)] text-[var(--primary)] border border-[var(--border)]">+${Math.round(rx.dmgBonus * 100)}% ST</span>
                </div>
                <div class="flex items-center gap-1.5 font-semibold text-[var(--foreground)]">
                  <span class="inline-flex items-center gap-1"><span class="w-2 h-2 rounded-full" style="background:${eA.colorHex}"></span>${esc(eA.name)}</span>
                  <span class="text-[var(--muted-foreground)]">+</span>
                  <span class="inline-flex items-center gap-1"><span class="w-2 h-2 rounded-full" style="background:${eB.colorHex}"></span>${esc(eB.name)}</span>
                </div>
                <p class="text-[var(--muted-foreground)] leading-relaxed">${esc(rx.effect)}</p>
                <div class="font-mono text-[var(--code-foreground)]">VFX: ${esc(rx.vfxFxId)}</div>
              </div>
              <button data-test-reaction="${rx.id}" class="min-h-[44px] w-full px-3 py-1.5 rounded-lg font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:opacity-90">⚡ Test Phản Ứng (2 Chiêu)</button>
            </div>
          `;
        })
        .join("");

      container.innerHTML = `
        <div class="space-y-5">
          <div>
            <h3 class="text-sm font-bold text-[var(--foreground)] mb-2">8 Phản Ứng Hợp Kích Nguyên Tố (Bấm để tự động đánh 2 chiêu kích hoạt trực tiếp)</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">${rxCards}</div>
          </div>
          <div>
            <h3 class="text-sm font-bold text-[var(--foreground)] mb-2">10 Linh Căn (5 Chính Ngũ Hành + 5 Dị Linh Căn)</h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">${elemCards}</div>
          </div>
        </div>
      `;
      return;
    }

    if (state.activeTab === "universal") {
      const uniAll = db.skills.filter((sk) => sk.source === "universal" && skillMatchesFilter(sk));
      const uniActive = uniAll.filter((sk) => sk.activationType === "active");
      const uniAuto = uniAll.filter((sk) => sk.activationType === "auto");
      const uniPassive = uniAll.filter((sk) => sk.activationType === "passive");

      const activeCards = uniActive
        .map((sk) => {
          const tier = tierById[sk.tier];
          const elem = elemById[sk.element];
          const minR = realmById[sk.minRealm];
          const isSel = state.selectedSkillId === sk.id;
          return `
            <div class="p-3 rounded-xl border bg-[var(--background)] flex flex-col justify-between gap-2 text-xs ${isSel ? "border-[var(--primary)] ring-1 ring-[var(--primary)]" : "border-[var(--border)]"}">
              <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-1">
                  <span class="inline-flex items-center gap-1 font-semibold text-[var(--foreground)]"><span class="w-2 h-2 rounded-full" style="background:${tier.colorHex}"></span>${esc(tier.name)}</span>
                  <span class="text-[var(--muted-foreground)]">${esc(minR.shortName)}+ · ${sk.cost.qi}Q</span>
                </div>
                <div class="font-bold text-sm text-[var(--foreground)]">${esc(sk.name)}</div>
                <p class="text-[var(--muted-foreground)] leading-snug">${esc(sk.desc)}</p>
                <div class="inline-flex items-center gap-1 text-[var(--foreground)]"><span class="w-2 h-2 rounded-full" style="background:${elem.colorHex}"></span>${esc(elem.name)} · Ô ${sk.slot.toUpperCase()}</div>
              </div>
              <div class="flex items-center gap-1.5 pt-1">
                <button data-grid-skill="${sk.id}" class="min-h-[44px] sm:min-h-[36px] flex-1 px-2.5 py-1.5 rounded-lg font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:opacity-90">⚡ Thi Triển</button>
                <button data-equip-universal="${sk.id}" class="min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-lg font-medium bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:border-[var(--primary)]">📌 Ô ${sk.slot.toUpperCase()}</button>
              </div>
            </div>
          `;
        })
        .join("");

      const autoCards = uniAuto
        .map((sk) => {
          const on = sim.equippedAutos.includes(sk.id);
          const tier = tierById[sk.tier];
          return `
            <div class="p-3 rounded-xl border bg-[var(--background)] flex flex-col justify-between gap-2 text-xs ${on ? "border-[var(--primary)] ring-1 ring-[var(--primary)]" : "border-[var(--border)]"}">
              <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-1">
                  <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] font-semibold">⚙ ${esc(sk.triggerLabel || "Tự Động")}</span>
                  <span class="inline-flex items-center gap-1 text-[var(--foreground)]"><span class="w-2 h-2 rounded-full" style="background:${tier.colorHex}"></span>${esc(tier.shortName)}</span>
                </div>
                <div class="font-bold text-sm text-[var(--foreground)]">${esc(sk.name)}</div>
                <p class="text-[var(--muted-foreground)] leading-snug">${esc(sk.desc)}</p>
              </div>
              <div class="flex items-center gap-1.5 pt-1">
                <button data-toggle-auto="${sk.id}" class="min-h-[44px] sm:min-h-[36px] flex-1 px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer touch-manipulation border border-[var(--border)] ${on ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--secondary)] text-[var(--secondary-foreground)]"}">${on ? "✓ Đang Bật Auto" : "+ Bật Tự Động"}</button>
                <button data-preview-skill="${sk.id}" class="min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-lg font-medium bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation">Xem VFX</button>
              </div>
            </div>
          `;
        })
        .join("");

      const passiveCards = uniPassive
        .map((sk) => {
          const on = sim.equippedPassives.includes(sk.id);
          const lv = sim.passiveLevels[sk.id] || 1;
          const maxLv = sk.maxLevel || 20;
          const tier = tierById[sk.tier];
          return `
            <div class="p-3 rounded-xl border bg-[var(--background)] flex flex-col justify-between gap-2 text-xs ${on ? "border-[var(--primary)] ring-1 ring-[var(--primary)]" : "border-[var(--border)]"}">
              <div class="space-y-1.5">
                <div class="flex items-center justify-between gap-1">
                  <span class="px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)] border border-[var(--border)] font-mono font-semibold">✦ Bị Động · Lv.${lv}/${maxLv}</span>
                  <span class="inline-flex items-center gap-1 text-[var(--foreground)]"><span class="w-2 h-2 rounded-full" style="background:${tier.colorHex}"></span>${esc(tier.shortName)}</span>
                </div>
                <div class="font-bold text-sm text-[var(--foreground)]">${esc(sk.name)}</div>
                <p class="text-[var(--muted-foreground)] leading-snug">${esc(sk.desc)}</p>
              </div>
              <div class="flex items-center gap-1.5 pt-1">
                <button data-toggle-passive="${sk.id}" class="min-h-[44px] sm:min-h-[36px] flex-1 px-2.5 py-1.5 rounded-lg font-semibold cursor-pointer touch-manipulation border border-[var(--border)] ${on ? "bg-[var(--primary)] text-[var(--primary-foreground)]" : "bg-[var(--secondary)] text-[var(--secondary-foreground)]"}">${on ? "✓ Đang Trang Bị" : "+ Kích Hoạt"}</button>
                <button data-upgrade-passive="${sk.id}" class="min-h-[44px] sm:min-h-[36px] px-2.5 py-1.5 rounded-lg font-semibold bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:border-[var(--primary)]">⬆ +1 Cấp</button>
              </div>
            </div>
          `;
        })
        .join("");

      container.innerHTML = `
        <div class="space-y-5">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">1. Kỹ Năng Chủ Động Chung (PVTK · ${uniActive.length} chiêu — Mọi Tông Môn &amp; Vũ Khí đều dùng được)</h3>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">${activeCards}</div>
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">2. Kỹ Năng Tự Động Kích Hoạt (Auto · Đang bật ${sim.equippedAutos.length}/${sim.maxAutos} — Tối ưu thao tác Mobile)</h3>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">${autoCards}</div>
          </div>
          <div>
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 class="text-sm font-bold text-[var(--foreground)]">3. Kỹ Năng Bị Động Chung (Passive · Đang trang bị ${sim.equippedPassives.length}/${sim.maxPassives} · Nâng cấp Lv 1–20)</h3>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">${passiveCards}</div>
          </div>
        </div>
      `;
    }
  }

  function renderAll({ rebuildActionBar = false } = {}) {
    renderTopControls();
    renderHUD();
    if (rebuildActionBar) buildActionBarDOM();
    else updateActionBarState();
    renderInspector();
    renderLog();
    renderTabButtons();
    renderActiveGrid();
  }

  // ---- Build Initial Static Shell & Bind Events ----
  const fxCount = Object.keys(fxModules).length;
  const root = document.getElementById("app");
  root.innerHTML = `
    <div class="max-w-[1440px] mx-auto px-3 sm:px-5 py-3 sm:py-4 space-y-4 min-w-0">
      <!-- Header -->
      <header class="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div class="min-w-0">
          <h1 class="text-base sm:text-lg font-bold text-[var(--foreground)] tracking-tight">Tu Tiên Skill &amp; PixelFX Studio</h1>
          <p class="text-xs text-[var(--muted-foreground)]">PC &amp; Mobile Optimized · ${db.sects.length} Đại Phái · ${db.weapons.length} Vũ Khí × 4 Bậc · ${db.skills.length} Kỹ Năng · ${fxCount} Real PixelFX</p>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <button id="btn-sandbox" class="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation"></button>
          <button id="btn-breakthrough" class="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:opacity-90">✨ Đột Phá / Độ Kiếp</button>
          <button id="btn-reset-dummy" class="min-h-[44px] sm:min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] cursor-pointer touch-manipulation hover:opacity-90">Reset Mộc Nhân</button>
        </div>
      </header>

      <!-- Hero Combat Arena + Inspector -->
      <section id="arena-anchor" class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <!-- Left 8 cols: Controls + Canvas + HUD + 6-Slot Action Bar -->
        <div class="lg:col-span-8 space-y-3 min-w-0">
          <!-- Controls card (compact collapsible on narrow mobile) -->
          <div class="p-3 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-2">
            <div class="flex items-center justify-between sm:hidden">
              <span class="text-xs font-semibold text-[var(--foreground)]">Tông Môn · Cảnh Giới · Hiệu Năng PC/Mobile</span>
              <button id="btn-toggle-mobile-ctrl" class="min-h-[44px] px-3 py-1.5 rounded bg-[var(--secondary)] text-xs border border-[var(--border)] touch-manipulation">Mở / Đóng</button>
            </div>
            <div id="arena-controls-body" class="hidden sm:grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-12 gap-2 items-end text-xs">
              <label class="xl:col-span-3 flex flex-col gap-1 min-w-0">
                <span class="text-[var(--muted-foreground)] truncate">Đại Phái (${db.sects.length} Phái)</span>
                <select id="sel-sect" class="min-h-[44px] sm:min-h-[36px] w-full min-w-0 max-w-full truncate px-2 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)] text-xs">
                  ${db.sects.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}
                </select>
              </label>
              <label class="xl:col-span-2 flex flex-col gap-1 min-w-0">
                <span class="text-[var(--muted-foreground)] truncate">Cảnh Giới</span>
                <select id="sel-realm" class="min-h-[44px] sm:min-h-[36px] w-full min-w-0 max-w-full truncate px-2 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)] text-xs">
                  ${db.realms.map((r) => `<option value="${r.id}">${r.order}. ${esc(r.name)}</option>`).join("")}
                </select>
              </label>
              <label class="xl:col-span-2 flex flex-col gap-1 min-w-0">
                <span class="text-[var(--muted-foreground)] truncate">Palette</span>
                <select id="sel-palette" class="min-h-[44px] sm:min-h-[36px] w-full min-w-0 max-w-full truncate px-2 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)] text-xs">
                  <option value="default">Mặc định</option>
                  ${db.palettes.map((p) => `<option value="${p.id}">${esc(p.shortName)}</option>`).join("")}
                  <option value="pixelfx_raw">PixelFX Gốc</option>
                </select>
              </label>
              <label class="xl:col-span-2 flex flex-col gap-1 min-w-0">
                <span class="text-[var(--muted-foreground)] truncate">Hiệu Năng</span>
                <select id="sel-perf" class="min-h-[44px] sm:min-h-[36px] w-full min-w-0 max-w-full truncate px-2 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)] text-xs">
                  <option value="auto">Tự động (${esc(PERF_PROFILES[detectedDefault].shortLabel)})</option>
                  <option value="mobile_eco">${esc(PERF_PROFILES.mobile_eco.label)}</option>
                  <option value="mobile_balanced">${esc(PERF_PROFILES.mobile_balanced.label)}</option>
                  <option value="pc_high">${esc(PERF_PROFILES.pc_high.label)}</option>
                </select>
              </label>
              <div class="sm:col-span-2 xl:col-span-3 flex flex-wrap items-center justify-start xl:justify-end gap-1 min-w-0">
                <button id="btn-speed-0_25" data-speed="0.25" class="px-2 py-1.5 rounded text-xs border border-[var(--border)]">0.25x</button>
                <button id="btn-speed-0_5" data-speed="0.5" class="px-2 py-1.5 rounded text-xs border border-[var(--border)]">0.5x</button>
                <button id="btn-speed-1" data-speed="1" class="px-2 py-1.5 rounded text-xs border border-[var(--border)]">1x</button>
              </div>
            </div>
          </div>

          <!-- Auto-downgrade mobile lag prevention banner -->
          <div id="perf-downgrade-banner" class="hidden items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--card)] border border-[var(--warning)] text-xs">
            <span class="text-[var(--warning)] font-medium">⚠ Phát hiện khung hình vượt ngưỡng 12ms — nên chuyển sang Mobile Tiết Kiệm (30 FPS) để chống giật lag!</span>
            <button id="btn-quick-eco" class="min-h-[44px] sm:min-h-[36px] px-2.5 py-1 rounded bg-[var(--primary)] text-[var(--primary-foreground)] border border-[var(--border)] font-semibold cursor-pointer touch-manipulation shrink-0">Bật Mobile Eco</button>
          </div>

          <!-- PixelFX Live Arena -->
          <div class="rounded-xl bg-[var(--card)] border border-[var(--border)] overflow-hidden">
            <div class="flex flex-wrap items-center justify-between gap-2 px-3 py-2 border-b border-[var(--card-border)] text-xs">
              <div id="arena-active-skill" class="flex items-center gap-1.5 min-w-0"></div>
              <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                <span id="perf-meter" class="inline-flex items-center gap-1 px-2 py-1 rounded bg-[var(--background)] border border-[var(--border)] text-xs"></span>
                <span id="hitstop-badge" style="opacity:0" class="px-1.5 py-0.5 rounded bg-[var(--primary)] text-[var(--primary-foreground)] font-mono font-bold text-xs transition-opacity">HIT-STOP</span>
                <span id="arena-time" class="hidden sm:inline font-mono text-[var(--muted-foreground)]">t=0.00s</span>
                <button id="btn-pause" class="min-h-[44px] sm:min-h-[32px] px-2.5 py-1 rounded bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] text-xs cursor-pointer touch-manipulation">⏸ Dừng</button>
                <button id="btn-step" class="min-h-[44px] sm:min-h-[32px] px-2.5 py-1 rounded bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] text-xs cursor-pointer touch-manipulation">+1f</button>
              </div>
            </div>
            <div id="arena-stage" class="relative w-full flex items-center justify-center" style="background:#15131d;aspect-ratio:${arenaW} / ${arenaH}">
              <canvas id="fx-canvas" width="${arenaW}" height="${arenaH}" class="w-full h-full block" style="image-rendering:pixelated;image-rendering:crisp-edges"></canvas>
            </div>
            <div id="combat-hud" class="p-3 border-t border-[var(--card-border)]"></div>
          </div>

          <!-- 6-Slot Interactive Action Bar (Zero-GC in-place DOM updates + min-h-[44px] touch targets) -->
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs text-[var(--muted-foreground)] px-0.5">
              <span>Thanh 6 Ô Kỹ Năng (PC: <code class="font-mono text-[var(--foreground)]">1 2 Space R F Q</code> · <code class="font-mono text-[var(--foreground)]">Enter</code> | Mobile: chạm trực tiếp)</span>
            </div>
            <div id="action-bar" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"></div>
          </div>
        </div>

        <!-- Right 4 cols: Skill Inspector + Combat Log -->
        <div class="lg:col-span-4 space-y-3 min-w-0">
          <div class="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <div class="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide mb-2">Chi Tiết Kỹ Năng &amp; Tối Ưu Mobile</div>
            <div id="skill-inspector"></div>
          </div>

          <div class="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)]">
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs font-semibold text-[var(--muted-foreground)] uppercase tracking-wide">Chiến Báo Thực Chiến</span>
              <button id="btn-clear-log" class="min-h-[44px] sm:min-h-[32px] px-2 text-xs text-[var(--muted-foreground)] hover:text-[var(--foreground)] cursor-pointer touch-manipulation">Xóa log</button>
            </div>
            <div id="combat-log" class="max-h-56 overflow-y-auto pr-1"></div>
          </div>
        </div>
      </section>

      <!-- 5 Interactive Skill Grids Section -->
      <section class="p-3.5 rounded-xl bg-[var(--card)] border border-[var(--border)] space-y-3 min-w-0">
        <div class="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--card-border)]">
          <div id="grid-tabs" class="flex items-center gap-2 overflow-x-auto pb-1 min-w-0"></div>
          <span id="filter-count" class="text-xs text-[var(--muted-foreground)] font-mono shrink-0"></span>
        </div>

        <!-- Search & Filter Bar (collapsible on mobile) -->
        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <input id="inp-search" type="search" placeholder="Tìm kỹ năng, hiệu ứng, pixelfx ID (vd: Vạn Kiếm, lightning, Bạo Đan)..."
              class="min-h-[44px] sm:min-h-[38px] flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] placeholder-[var(--placeholder)] border border-[var(--border)] text-xs" />
            <button id="btn-toggle-filters" class="sm:hidden min-h-[44px] px-3 py-1.5 rounded-lg bg-[var(--secondary)] text-xs border border-[var(--border)] touch-manipulation shrink-0">Lọc</button>
            <button id="btn-clear-filters" class="min-h-[44px] sm:min-h-[38px] px-3 py-1.5 rounded-lg bg-[var(--secondary)] text-[var(--secondary-foreground)] border border-[var(--border)] text-xs cursor-pointer touch-manipulation shrink-0">Xóa lọc</button>
          </div>
          <div id="filter-dropdowns" class="hidden sm:grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
            <select id="flt-sect" class="min-h-[44px] sm:min-h-[36px] px-2 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)]">
              <option value="">Tất cả Phái</option>
              ${db.sects.map((s) => `<option value="${s.id}">${esc(s.shortName)}</option>`).join("")}
            </select>
            <select id="flt-weapon" class="min-h-[44px] sm:min-h-[36px] px-2 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)]">
              <option value="">Tất cả Vũ Khí</option>
              ${db.weapons.map((w) => `<option value="${w.id}">${esc(w.shortName)}</option>`).join("")}
            </select>
            <select id="flt-realm" class="min-h-[44px] sm:min-h-[36px] px-2 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)]">
              <option value="">Tất cả Cảnh Giới</option>
              ${db.realms.map((r) => `<option value="${r.id}">${esc(r.name)}</option>`).join("")}
            </select>
            <select id="flt-tier" class="min-h-[44px] sm:min-h-[36px] px-2 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)]">
              <option value="">Tất cả Phẩm Cấp</option>
              ${db.tiers.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join("")}
            </select>
            <select id="flt-element" class="min-h-[44px] sm:min-h-[36px] px-2 py-1.5 rounded-lg bg-[var(--background)] text-[var(--foreground)] border border-[var(--border)]">
              <option value="">Tất cả Linh Căn</option>
              ${db.elements.elements.map((e) => `<option value="${e.id}">${esc(e.name)}</option>`).join("")}
            </select>
          </div>
        </div>

        <div id="grid-content" class="min-w-0"></div>
      </section>
    </div>
  `;

  stageEl = document.getElementById("arena-stage");
  canvasEl = document.getElementById("fx-canvas");
  ctx2d = canvasEl.getContext("2d");
  allocateArenaBuffers(state.profile);

  // ---- Wire Events ----
  document.getElementById("sel-sect").addEventListener("change", (e) => {
    sim.setSect(e.target.value);
    state.selectedSkillId = sim.loadout.lmb;
    currentAct = makeIdleAct({ bgKind: "ground" });
    renderAll({ rebuildActionBar: true });
    renderFrameToCanvas(false);
  });

  document.getElementById("sel-realm").addEventListener("change", (e) => {
    sim.setRealm(e.target.value);
    renderAll({ rebuildActionBar: false });
  });

  document.getElementById("sel-palette").addEventListener("change", (e) => {
    state.paletteOverride = e.target.value;
    triggerPreviewOnly(state.selectedSkillId);
  });

  document.getElementById("sel-perf").addEventListener("change", (e) => {
    applyPerfProfile(e.target.value);
  });

  document.getElementById("btn-quick-eco").addEventListener("click", () => {
    applyPerfProfile("mobile_eco");
  });

  document.getElementById("btn-sandbox").addEventListener("click", () => {
    sim.setSandboxMode(!sim.sandboxMode);
    renderTopControls();
    updateActionBarState();
    renderLog();
  });

  document.getElementById("btn-breakthrough").addEventListener("click", triggerBreakthrough);

  document.getElementById("btn-reset-dummy").addEventListener("click", () => {
    sim.resetDummy();
    sim._initStats();
    const autoFired = sim.triggerBattleStartAutos();
    spawnFloater("♻ Mộc Nhân Mới", currentTargetX, groundY - 48, "#4ade80", false);
    playAutoTriggers(autoFired);
    renderHUD();
    updateActionBarState();
    renderLog();
    renderFrameToCanvas(false);
  });

  document.getElementById("btn-pause").addEventListener("click", () => {
    state.paused = !state.paused;
    renderTopControls();
    if (!state.paused) renderFrameToCanvas(false);
  });

  document.getElementById("btn-step").addEventListener("click", () => {
    state.paused = true;
    stepSimulation(1 / state.profile.targetFps);
    renderFrameToCanvas(false);
    renderTopControls();
    renderHUD();
    updateActionBarState();
  });

  document.getElementById("btn-clear-log").addEventListener("click", () => {
    sim.log = [];
    renderLog();
  });

  document.getElementById("btn-toggle-mobile-ctrl").addEventListener("click", () => {
    const body = document.getElementById("arena-controls-body");
    body.classList.toggle("hidden");
    body.classList.toggle("grid");
  });

  document.getElementById("btn-toggle-filters").addEventListener("click", () => {
    const body = document.getElementById("filter-dropdowns");
    body.classList.toggle("hidden");
    body.classList.toggle("grid");
  });

  for (const sp of [0.25, 0.5, 1]) {
    document.getElementById(`btn-speed-${String(sp).replace(".", "_")}`)?.addEventListener("click", () => {
      state.speed = sp;
      renderTopControls();
    });
  }

  document.getElementById("action-bar").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-skill-id]");
    if (btn) triggerCast(btn.getAttribute("data-skill-id"));
  });

  document.getElementById("grid-tabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tab]");
    if (!btn) return;
    state.activeTab = btn.getAttribute("data-tab");
    renderTabButtons();
    renderActiveGrid();
  });

  document.getElementById("grid-content").addEventListener("click", (e) => {
    const rxBtn = e.target.closest("[data-test-reaction]");
    if (rxBtn) {
      triggerReactionDemo(rxBtn.getAttribute("data-test-reaction"));
      return;
    }
    const equipUniBtn = e.target.closest("[data-equip-universal]");
    if (equipUniBtn) {
      const skId = equipUniBtn.getAttribute("data-equip-universal");
      const sk = skillById[skId];
      if (sk) {
        sim.equipSkill(sk.slot, sk.id);
        state.selectedSkillId = sk.id;
        buildActionBarDOM();
        renderInspector();
        renderLog();
        document.getElementById("arena-anchor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    const togAutoBtn = e.target.closest("[data-toggle-auto]");
    if (togAutoBtn) {
      sim.toggleAuto(togAutoBtn.getAttribute("data-toggle-auto"));
      renderHUD();
      renderLog();
      renderActiveGrid();
      return;
    }
    const togPasBtn = e.target.closest("[data-toggle-passive]");
    if (togPasBtn) {
      sim.togglePassive(togPasBtn.getAttribute("data-toggle-passive"));
      renderHUD();
      renderLog();
      renderActiveGrid();
      return;
    }
    const upgPasBtn = e.target.closest("[data-upgrade-passive]");
    if (upgPasBtn) {
      sim.upgradePassive(upgPasBtn.getAttribute("data-upgrade-passive"));
      renderHUD();
      renderLog();
      renderActiveGrid();
      return;
    }
    const prevBtn = e.target.closest("[data-preview-skill]");
    if (prevBtn) {
      triggerPreviewOnly(prevBtn.getAttribute("data-preview-skill"));
      document.getElementById("arena-anchor")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    const sectBtn = e.target.closest("[data-select-sect]");
    if (sectBtn) {
      sim.setSect(sectBtn.getAttribute("data-select-sect"));
      state.selectedSkillId = sim.loadout.lmb;
      currentAct = makeIdleAct({ bgKind: "ground" });
      renderAll({ rebuildActionBar: true });
      renderFrameToCanvas(false);
      return;
    }
    const realmBtn = e.target.closest("[data-set-realm]");
    if (realmBtn) {
      sim.setRealm(realmBtn.getAttribute("data-set-realm"));
      renderAll({ rebuildActionBar: false });
      return;
    }
    const skBtn = e.target.closest("[data-grid-skill]");
    if (skBtn) {
      triggerCast(skBtn.getAttribute("data-grid-skill"), { scrollToArena: true });
      renderActiveGrid();
    }
  });

  const bindFilter = (id, key) => {
    document.getElementById(id)?.addEventListener(id === "inp-search" ? "input" : "change", (e) => {
      state[key] = e.target.value;
      renderActiveGrid();
    });
  };
  bindFilter("inp-search", "search");
  bindFilter("flt-sect", "filterSect");
  bindFilter("flt-weapon", "filterWeapon");
  bindFilter("flt-realm", "filterRealm");
  bindFilter("flt-tier", "filterTier");
  bindFilter("flt-element", "filterElement");

  document.getElementById("btn-clear-filters").addEventListener("click", () => {
    state.search = "";
    state.filterSect = "";
    state.filterWeapon = "";
    state.filterRealm = "";
    state.filterTier = "";
    state.filterElement = "";
    for (const id of ["inp-search", "flt-sect", "flt-weapon", "flt-realm", "flt-tier", "flt-element"]) {
      const el = document.getElementById(id);
      if (el) el.value = "";
    }
    renderActiveGrid();
  });

  // Keyboard shortcuts (PC: 1/2/Space/R/F/Q + Enter) — never hijacks browser Ctrl/Cmd/Alt shortcuts or focused buttons!
  window.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    const isInteractive = tag === "BUTTON" || tag === "A";
    if (isInteractive && (e.code === "Space" || e.key === "Enter")) return;

    const k = e.key.toLowerCase();
    if (k === "1") { e.preventDefault(); triggerCast(sim.loadout.lmb); }
    else if (k === "2") { e.preventDefault(); triggerCast(sim.loadout.rmb); }
    else if (e.code === "Space") { e.preventDefault(); triggerCast(sim.loadout.movement); }
    else if (k === "r") { e.preventDefault(); triggerCast(sim.loadout.ultimate); }
    else if (k === "f") { e.preventDefault(); triggerCast(sim.loadout.artifact); }
    else if (k === "q") { e.preventDefault(); triggerCast(sim.loadout.secret); }
    else if (k === "enter") { e.preventDefault(); triggerCast(state.selectedSkillId); }
  });

  // Live theme sync without resetting state
  window.addEventListener("themechange", () => {
    renderFrameToCanvas(false);
  });

  // Auto-pause rAF when browser tab / mobile app is hidden OR paused (zero idle battery drain!)
  let rafId = 0;
  let lastTs = performance.now();
  let renderAccumMs = 0;
  let hudAccum = 0;

  function loop(ts) {
    if (document.hidden) {
      rafId = 0;
      return;
    }
    const rawDtMs = Math.max(0, ts - lastTs);
    lastTs = ts;
    if (!state.paused) {
      const targetIntervalMs = 1000 / state.profile.targetFps;
      renderAccumMs += Math.min(rawDtMs, 100);
      if (renderAccumMs >= targetIntervalMs - 1) {
        const stepSec = Math.min(0.05, renderAccumMs / 1000);
        renderAccumMs = renderAccumMs % targetIntervalMs;
        stepSimulation(stepSec);
        renderFrameToCanvas(true);
        hudAccum += stepSec;
        if (hudAccum >= 0.16) {
          hudAccum = 0;
          renderHUD();
          updateActionBarState();
          updatePerfMeterUI();
        }
      }
    }
    rafId = requestAnimationFrame(loop);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    } else if (!rafId) {
      lastTs = performance.now();
      renderAccumMs = 0;
      rafId = requestAnimationFrame(loop);
    }
  });

  // Initial mount: fire battle-start PVTK autos, build Action Bar DOM once, render initial state + opening preview
  currentAct = makeIdleAct({ bgKind: "ground" });
  const initAutos = sim.triggerBattleStartAutos();
  renderAll({ rebuildActionBar: true });
  updatePerfMeterUI();
  triggerPreviewOnly(sim.loadout.lmb);
  playAutoTriggers(initAutos);
  rafId = requestAnimationFrame(loop);

  return { sim, state, perfMonitor, applyPerfProfile, triggerCast, triggerBreakthrough, triggerReactionDemo };
}
