// Pure ES Module Tu Tiên Combat Simulator vs Straw Dummy (Mộc Nhân).
// Supports:
// - 8 Realms, 6 Tiers, 8 Sects (unique class resources & Mind Laws), 10 Weapons
// - Normalized cross-sect/weapon resource scaling
// - 10 Elements (Ngũ Hành Tương Sinh / Tương Khắc + 8 Elemental Combo Reactions)
// - Risk–Reward Secret Arts (Suy Nhược -30% ST, Tâm Ma Tribulation/Risk scaling)
// - Phong Vân Truyền Kỳ (PVTK) 3-Activation Universal Skill System:
//   * 8 Universal Active (Chủ Động Chung — usable by any sect/weapon)
//   * 4 Universal Auto-Trigger (Tự Động — max 2 equipped, fires at battle_start / on_cast / hp_below_35)
//   * 4 Universal Passive (Bị Động — max 3 equipped, Lv 1..20 scaling Max HP, Max Qi, Crit, Speed/Xuất Thủ & CDR)

const STATUS_NAMES = {
  armor_break: "Phá Giáp",
  bleeding: "Chảy Máu",
  burning: "Thiêu Đốt",
  charmed: "Mê Hoặc",
  confused: "Hỗn Loạn",
  cursed: "Nguyền Rủa",
  electrified: "Tê Liệt",
  frozen: "Đóng Băng",
  haste: "Phong Tốc",
  petrified: "Trọng Áp",
  poisoned: "Trúng Độc",
  sleep: "Trầm Miêu",
  slowed: "Làm Chậm",
  stunned: "Choáng",
  blessing: "Thánh Quang",
};

const DOT_STATUSES = new Set(["bleeding", "burning", "poisoned", "cursed"]);

export class CombatSim {
  constructor(db) {
    this.realms = db.realms;
    this.tiers = db.tiers;
    this.palettes = db.palettes;
    this.elemData = db.elements;
    this.sects = db.sects;
    this.weapons = db.weapons;
    this.skills = db.skills;

    this.realmById = Object.fromEntries(db.realms.map((r) => [r.id, r]));
    this.tierById = Object.fromEntries(db.tiers.map((t) => [t.id, t]));
    this.elemById = Object.fromEntries(db.elements.elements.map((e) => [e.id, e]));
    this.sectById = Object.fromEntries(db.sects.map((s) => [s.id, s]));
    this.weaponById = Object.fromEntries(db.weapons.map((w) => [w.id, w]));
    this.skillById = Object.fromEntries(db.skills.map((sk) => [sk.id, sk]));

    this.sandboxMode = false;
    this.sectId = "thai_huyen_kiem_tong";
    this.realmId = "kim_dan";
    this.loadout = { ...this.sectById[this.sectId].slotSkillIds };
    this.cooldowns = {};
    this.autoCooldowns = {};
    this.log = [];
    this._rngState = 1337;

    // PVTK Universal Passive (max 3, Lv 1..20) & Auto-Trigger (max 2) Loadout
    this.maxPassives = 3;
    this.maxAutos = 2;
    this.equippedPassives = ["chung_pas_cuong_the_can_cot", "chung_pas_linh_nhan_hoi_tam"].filter((id) => this.skillById[id]);
    this.equippedAutos = ["chung_auto_tien_thien_ho_nguyen", "chung_auto_linh_chau_ho_chu"].filter((id) => this.skillById[id]);
    this.passiveLevels = Object.create(null);
    for (const sk of db.skills) {
      if (sk.activationType === "passive") this.passiveLevels[sk.id] = 1;
    }

    this._initStats();
    this.resetDummy();
  }

  _rand() {
    this._rngState = (this._rngState * 1664525 + 1013904223) >>> 0;
    return this._rngState / 4294967296;
  }

  get sect() {
    return this.sectById[this.sectId];
  }

  get realm() {
    return this.realmById[this.realmId];
  }

  /** Compute aggregate PVTK Passive stat modifiers across all equipped Universal Passives (Lv 1..20). */
  getPassiveTotals() {
    const out = {
      maxHpPct: 0,
      riskResistPct: 0,
      maxQiPct: 0,
      qiRegenPct: 0,
      critRate: 0,
      critDmg: 0,
      speedPct: 0,
      cdrPct: 0,
    };
    for (const id of this.equippedPassives) {
      const sk = this.skillById[id];
      const b = sk?.passiveBonus;
      if (!b) continue;
      const lv = Math.max(1, Math.min(sk.maxLevel || 20, this.passiveLevels[id] || 1));
      const extra = (lv - 1) * (b.perLevelScale || 0.01);
      if (b.maxHpPct) out.maxHpPct += b.maxHpPct + extra;
      if (b.riskResistPct) out.riskResistPct += Math.min(0.45, b.riskResistPct + extra * 0.5);
      if (b.maxQiPct) out.maxQiPct += b.maxQiPct + extra;
      if (b.qiRegenPct) out.qiRegenPct += b.qiRegenPct + extra;
      if (b.critRate) out.critRate += b.critRate + extra;
      if (b.critDmg) out.critDmg += b.critDmg + extra;
      if (b.speedPct) out.speedPct += b.speedPct + extra;
      if (b.cdrPct) out.cdrPct += Math.min(0.35, b.cdrPct + extra * 0.4);
    }
    return out;
  }

  /** Derived live stats including realm, PVTK passives, and active speed buffs (Xuất Thủ). */
  getDerivedStats() {
    const p = this.getPassiveTotals();
    const baseSpeed = 100 + this.realm.order * 18;
    const hasteSpeed = (this.player?.hasteTimer || 0) > 0 ? 0.25 : 0;
    const speed = Math.round(baseSpeed * (1 + p.speedPct + hasteSpeed));
    const critPct = Math.round((0.16 + p.critRate + ((this.player?.critBuffTimer || 0) > 0 ? 0.45 : 0)) * 100);
    const critMult = +(1.75 + p.critDmg).toFixed(2);
    const sectCdr = this.sectId === "thien_co_tran_cac" ? 0.15 : 0;
    const hasteCdr = (this.player?.hasteTimer || 0) > 0 ? 0.2 : 0;
    const totalCdr = Math.min(0.55, sectCdr + p.cdrPct + hasteCdr);
    return { speed, critPct: Math.min(95, critPct), critMult, totalCdr, passives: p };
  }

  _recalcVitals(preserveRatios = false) {
    const r = this.realm;
    const pTot = this.getPassiveTotals();
    const newMaxHp = Math.round(r.hpBase * (1 + pTot.maxHpPct));
    const newMaxQi = Math.round(r.qiBase * (1 + pTot.maxQiPct));
    if (preserveRatios && this.player) {
      const hpRatio = this.player.maxHp > 0 ? this.player.hp / this.player.maxHp : 1;
      const qiRatio = this.player.maxQi > 0 ? this.player.qi / this.player.maxQi : 1;
      this.player.maxHp = newMaxHp;
      this.player.maxQi = newMaxQi;
      this.player.hp = Math.max(1, Math.min(newMaxHp, Math.round(newMaxHp * hpRatio)));
      this.player.qi = Math.min(newMaxQi, Math.round(newMaxQi * qiRatio));
    } else if (this.player) {
      this.player.maxHp = newMaxHp;
      this.player.hp = newMaxHp;
      this.player.maxQi = newMaxQi;
      this.player.qi = newMaxQi;
    }
  }

  _initStats() {
    const r = this.realm;
    const s = this.sect;
    const pTot = this.getPassiveTotals();
    const maxHp = Math.round(r.hpBase * (1 + pTot.maxHpPct));
    const maxQi = Math.round(r.qiBase * (1 + pTot.maxQiPct));
    this.player = {
      hp: maxHp,
      maxHp,
      qi: maxQi,
      maxQi,
      shield: 0,
      resource: Math.floor(s.resource.max * 0.3),
      resourceMax: s.resource.max,
      resourceName: s.resource.name,
      critBuffTimer: 0,
      dmgBuffTimer: 0,
      weakTimer: 0,
      hasteTimer: 0,
      qiRegenBuffTimer: 0,
      tamMa: 0,
    };
    this.autoCooldowns = {};
  }

  /** Toggle a PVTK Universal Passive (up to 3 active simultaneously). */
  togglePassive(skillId) {
    const sk = this.skillById[skillId];
    if (!sk || sk.activationType !== "passive") return { ok: false, message: "Không phải kỹ năng Bị Động." };
    const idx = this.equippedPassives.indexOf(skillId);
    if (idx >= 0) {
      this.equippedPassives.splice(idx, 1);
      this._recalcVitals(true);
      this._pushLog(`Gỡ Bị Động [${sk.name}]`, "info");
      return { ok: true, equipped: false };
    }
    if (this.equippedPassives.length >= this.maxPassives) {
      const removedId = this.equippedPassives.shift();
      this._pushLog(`Đạt tối đa ${this.maxPassives} Bị Động — tự thay thế [${this.skillById[removedId]?.name}] bằng [${sk.name}]`, "info");
    }
    this.equippedPassives.push(skillId);
    this._recalcVitals(true);
    this._pushLog(`✦ Kích hoạt Bị Động [${sk.name}] (Lv.${this.passiveLevels[skillId] || 1})`, "realm");
    return { ok: true, equipped: true };
  }

  /** Upgrade a PVTK Passive level (Lv 1 -> 20). */
  upgradePassive(skillId) {
    const sk = this.skillById[skillId];
    if (!sk || sk.activationType !== "passive") return { ok: false };
    const cur = this.passiveLevels[skillId] || 1;
    const maxLv = sk.maxLevel || 20;
    const next = cur >= maxLv ? 1 : cur + 1;
    this.passiveLevels[skillId] = next;
    this._recalcVitals(true);
    this._pushLog(`⬆ Nâng cấp Bị Động [${sk.name}] lên Lv.${next}/${maxLv}`, "realm");
    return { ok: true, level: next };
  }

  /** Toggle a PVTK Universal Auto-Trigger skill (up to 2 active simultaneously). */
  toggleAuto(skillId) {
    const sk = this.skillById[skillId];
    if (!sk || sk.activationType !== "auto") return { ok: false, message: "Không phải kỹ năng Tự Động." };
    const idx = this.equippedAutos.indexOf(skillId);
    if (idx >= 0) {
      this.equippedAutos.splice(idx, 1);
      this._pushLog(`Tắt Tự Động [${sk.name}]`, "info");
      return { ok: true, equipped: false };
    }
    if (this.equippedAutos.length >= this.maxAutos) {
      const removedId = this.equippedAutos.shift();
      this._pushLog(`Đạt tối đa ${this.maxAutos} Tự Động — thay [${this.skillById[removedId]?.name}] bằng [${sk.name}]`, "info");
    }
    this.equippedAutos.push(skillId);
    this._pushLog(`⚙ Bật Tự Động [${sk.name}] (${sk.triggerLabel})`, "realm");
    return { ok: true, equipped: true };
  }

  /** Fire any equipped PVTK `battle_start` Auto-Trigger skills (on Reset / Enter Battle). */
  triggerBattleStartAutos() {
    const fired = [];
    for (const id of this.equippedAutos) {
      const sk = this.skillById[id];
      if (!sk || sk.triggerCondition !== "battle_start") continue;
      if ((this.autoCooldowns[id] || 0) > 0.1) continue;
      this.autoCooldowns[id] = sk.cost?.cooldown || 20;
      let detail = "";
      if (sk.combat?.shieldPct > 0) {
        const sh = Math.round(this.player.maxHp * sk.combat.shieldPct);
        this.player.shield = Math.min(Math.round(this.player.maxHp * 0.65), this.player.shield + sh);
        detail += `+${sh} Khiên`;
      }
      if (sk.combat?.applyHasteSec > 0) {
        this.player.hasteTimer = Math.max(this.player.hasteTimer, sk.combat.applyHasteSec);
        detail += (detail ? " · " : "") + `+25% Xuất Thủ (${sk.combat.applyHasteSec}s)`;
      }
      if (sk.cost?.resourceGain > 0) {
        this.player.resource = Math.min(this.player.resourceMax, this.player.resource + this.getEffectiveResourceGain(sk));
      }
      const msg = `⚙ [AUTO Đầu Trận] ${sk.name}: ${detail || sk.desc}`;
      this._pushLog(msg, "realm");
      fired.push({ skill: sk, message: msg, vfxSpec: { fxId: sk.vfx.fxId, paletteId: sk.vfx.paletteId, atTarget: false } });
    }
    return fired;
  }

  /** Normalize a skill's resourceConsume to the active sect's resource scale. */
  getEffectiveResourceCost(skill) {
    const raw = skill?.cost?.resourceConsume || 0;
    if (raw <= 0) return 0;
    const curMax = this.sect.resource.max;
    if (skill.sect && skill.sect === this.sectId) {
      return Math.min(raw, curMax);
    }
    let sourceMax = 10;
    if (skill.sect && this.sectById[skill.sect]) {
      sourceMax = this.sectById[skill.sect].resource.max;
    } else if (skill.weapon && this.weaponById[skill.weapon]) {
      sourceMax = this.weaponById[skill.weapon].resource.max;
    }
    const scaled = Math.round((raw / Math.max(1, sourceMax)) * curMax);
    return Math.max(1, Math.min(curMax, scaled));
  }

  /** Normalize resourceGain proportionally for neutral weapon / universal / cross-sect skills. */
  getEffectiveResourceGain(skill) {
    const raw = skill?.cost?.resourceGain || 0;
    if (raw <= 0) return 0;
    const curMax = this.sect.resource.max;
    if (skill.sect && skill.sect === this.sectId) {
      return Math.min(raw, curMax);
    }
    let sourceMax = 10;
    if (skill.sect && this.sectById[skill.sect]) {
      sourceMax = this.sectById[skill.sect].resource.max;
    } else if (skill.weapon && this.weaponById[skill.weapon]) {
      sourceMax = this.weaponById[skill.weapon].resource.max;
    }
    const scaled = Math.round((raw / Math.max(1, sourceMax)) * curMax);
    return Math.max(1, Math.min(curMax, scaled));
  }

  resetDummy() {
    const maxHp = Math.round(this.realm.hpBase * 4.5);
    this.dummy = {
      name: "Mộc Nhân Hộ Trận",
      hp: maxHp,
      maxHp,
      elementMark: null,
      armorBreakTimer: 0,
      statuses: [],
      totalDamage: 0,
      combo: 0,
      lastHitTimer: 0,
    };
  }

  setSect(sectId) {
    if (!this.sectById[sectId]) return false;
    this.sectId = sectId;
    this.loadout = { ...this.sectById[sectId].slotSkillIds };
    this.cooldowns = {};
    this._initStats();
    this._pushLog(`Đổi tông môn → ${this.sect.name} (Tâm Pháp: ${this.sect.mindLaw.name})`, "info");
    return true;
  }

  setRealm(realmId) {
    if (!this.realmById[realmId]) return false;
    this.realmId = realmId;
    this._initStats();
    this.resetDummy();
    this._pushLog(`Cảnh giới hiện tại: ${this.realm.name} (×${this.realm.statMult} chiến lực)`, "realm");
    return true;
  }

  setSandboxMode(enabled) {
    this.sandboxMode = !!enabled;
    this._pushLog(
      this.sandboxMode
        ? "Bật chế độ Sandbox: Mở khóa toàn bộ kỹ năng vượt cấp & miễn hồi chiêu."
        : "Chế độ Chuẩn Tu Tiên: Áp dụng giới hạn Cảnh Giới, Linh Lực, Tài Nguyên & Hồi Chiêu.",
      "info"
    );
  }

  equipSkill(slot, skillId) {
    if (!this.skillById[skillId]) return false;
    this.loadout[slot] = skillId;
    this._pushLog(`Trang bị [${this.skillById[skillId].name}] vào ô ${slot.toUpperCase()}`, "info");
    return true;
  }

  breakthrough() {
    const prevTamMa = this.player.tamMa || 0;
    const nextOrder = Math.min(this.realms.length - 1, this.realm.order + 1);
    const nextRealm = this.realms.find((r) => r.order === nextOrder);
    const atCap = nextRealm.id === this.realmId;
    this.realmId = nextRealm.id;
    this._initStats();
    this.player.shield = Math.round(this.player.maxHp * 0.2);

    let tribulationBacklash = 0;
    if (prevTamMa > 0) {
      const pct = Math.min(0.45, prevTamMa * 0.1);
      tribulationBacklash = Math.round(this.player.maxHp * pct);
      this.player.hp = Math.max(1, this.player.hp - tribulationBacklash);
      this.player.tamMa = Math.max(0, prevTamMa - 1);
      this._pushLog(
        `👁 Tâm Ma (${prevTamMa} tầng) dẫn động Lôi Kiếp cuồng bạo! Chịu ${tribulationBacklash} ST phản chấn khi đột phá (còn ${this.player.tamMa} Tâm Ma).`,
        "warn"
      );
    }

    this.resetDummy();
    const skillId = nextRealm.order >= 7 ? "canh_cuu_trong_thien_kiep" : "canh_dot_pha_linh_quang";
    const msg = atCap
      ? `⚡ Nghênh đón Cửu Trọng Thiên Kiếp tại đỉnh phong ${nextRealm.name}!`
      : `✨ Đột phá thành công lên ${nextRealm.name} (${nextRealm.english})! HP ${this.player.maxHp} · Linh Lực ${this.player.maxQi}`;
    this._pushLog(msg, "realm");
    return {
      ok: true,
      atCap,
      realm: nextRealm,
      skillId,
      tribulationBacklash,
      vfxSpec: nextRealm.breakthroughVfx,
      message: msg,
    };
  }

  findReaction(elemA, elemB) {
    if (!elemA || !elemB || elemA === elemB) return null;
    return (
      this.elemData.reactions.find(
        (rx) => (rx.elements[0] === elemA && rx.elements[1] === elemB) || (rx.elements[1] === elemA && rx.elements[0] === elemB)
      ) || null
    );
  }

  canCast(skillId) {
    const sk = this.skillById[skillId];
    if (!sk) return { ok: false, reason: "not_found", message: "Không tìm thấy kỹ năng." };
    if (this.sandboxMode) return { ok: true };
    const minR = this.realmById[sk.minRealm];
    if (this.realm.order < minR.order) {
      return {
        ok: false,
        reason: "realm_locked",
        message: `Cần cảnh giới ${minR.name} để thi triển [${sk.name}] (hiện tại: ${this.realm.name}). Bật "Mở khóa Sandbox" hoặc Đột Phá!`,
      };
    }
    const cd = this.cooldowns[skillId] || 0;
    if (cd > 0.05) {
      return {
        ok: false,
        reason: "cooldown",
        message: `[${sk.name}] đang hồi chiêu (${cd.toFixed(1)}s).`,
      };
    }
    if (this.player.qi < (sk.cost.qi || 0)) {
      return {
        ok: false,
        reason: "low_qi",
        message: `Không đủ Linh Lực cho [${sk.name}] (cần ${sk.cost.qi}, còn ${Math.round(this.player.qi)}).`,
      };
    }
    const needRes = this.getEffectiveResourceCost(sk);
    if (needRes > 0 && this.player.resource < needRes) {
      return {
        ok: false,
        reason: "low_resource",
        message: `Cần ${needRes} ${this.player.resourceName} (hiện có ${Math.floor(this.player.resource)}/${this.player.resourceMax}). Dùng LMB để tích thêm!`,
      };
    }
    return { ok: true };
  }

  castSkill(skillId, { ignoreChecks = false } = {}) {
    const sk = this.skillById[skillId];
    if (!sk) return { ok: false, reason: "not_found", message: "Không tìm thấy kỹ năng.", logLines: [], autoTriggers: [] };

    if (!ignoreChecks) {
      const check = this.canCast(skillId);
      if (!check.ok) {
        this._pushLog(`⚠ ${check.message}`, "warn");
        return { ...check, logLines: [check.message], autoTriggers: [] };
      }
    }

    const tier = this.tierById[sk.tier];
    const minR = this.realmById[sk.minRealm];
    const elem = this.elemById[sk.element];
    const derived = this.getDerivedStats();
    const pTot = derived.passives;
    const logLines = [];
    const autoTriggers = [];

    const aboveRealm = this.realm.order < minR.order;
    if (aboveRealm && !ignoreChecks) {
      logLines.push(`⚡ [Sandbox Vượt Cấp] Thi triển ${sk.name} (${minR.name} · ${tier.name})`);
    }

    // Pay normalized resource & Qi costs (skip deduction on sandbox or ignoreChecks demo casts)
    const qiCost = sk.cost.qi || 0;
    const effResCost = this.getEffectiveResourceCost(sk);
    const effResGain = this.getEffectiveResourceGain(sk);

    if (!this.sandboxMode && !ignoreChecks) {
      this.player.qi = Math.max(0, this.player.qi - qiCost);
      if (effResCost > 0) {
        this.player.resource = Math.max(0, this.player.resource - effResCost);
      }
      if (sk.cost.cooldown > 0) {
        const cdMult = Math.max(0.45, 1 - derived.totalCdr);
        this.cooldowns[skillId] = +(sk.cost.cooldown * cdMult).toFixed(2);
      }
    } else if (!ignoreChecks && effResCost > 0 && this.player.resource >= effResCost) {
      this.player.resource = Math.max(0, this.player.resource - effResCost);
    }

    if (effResGain > 0) {
      this.player.resource = Math.min(this.player.resourceMax, this.player.resource + effResGain);
    }

    // Universal PVTK utility effects (Qi restore, Cleanse, Armor Break, Haste)
    let qiRestored = 0;
    if (sk.combat?.qiRestorePct > 0) {
      qiRestored = Math.round(this.player.maxQi * sk.combat.qiRestorePct);
      this.player.qi = Math.min(this.player.maxQi, this.player.qi + qiRestored);
      if (sk.id === "chung_tu_khi_quyet") this.player.qiRegenBuffTimer = 6.0;
      logLines.push(`💧 Tụ Linh: hồi +${qiRestored} Linh Lực!`);
    }
    if (sk.combat?.cleanseAll) {
      this.player.weakTimer = 0;
      if (this.player.tamMa > 0) this.player.tamMa = Math.max(0, this.player.tamMa - 1);
      logLines.push("✨ Thanh Tâm Tịnh Hóa: xóa sạch Suy Nhược & giảm 1 tầng Tâm Ma!");
    }
    if (sk.id === "chung_hoi_xuan_quyet" && this.player.weakTimer > 0) {
      this.player.weakTimer = +(this.player.weakTimer * 0.5).toFixed(1);
    }
    if (sk.combat?.applyArmorBreakSec > 0) {
      this.dummy.armorBreakTimer = Math.max(this.dummy.armorBreakTimer, sk.combat.applyArmorBreakSec);
      logLines.push(`🛡 Phá Giáp: Mộc Nhân chịu thêm +30% sát thương trong ${sk.combat.applyArmorBreakSec}s!`);
    }
    if (sk.combat?.applyHasteSec > 0) {
      this.player.hasteTimer = Math.max(this.player.hasteTimer, sk.combat.applyHasteSec);
      logLines.push(`💨 Khinh Công Xuất Thủ: +25% Xuất Thủ & giảm CD trong ${sk.combat.applyHasteSec}s!`);
    }
    // Đợt 1 new sect mechanics logs (Nho Môn, Ngự Thú Tông, Khí Tông)
    if (sk.id === "sect_nho_chu_cam") {
      logLines.push("墨 Chữ Cấm (禁): Vùng cấm ấn dưới đất — kẻ địch đứng trong không thể lướt!");
    } else if (sk.id === "sect_nho_ngon_xuat_phap_tuy") {
      logLines.push("📜 Ngôn Xuất Pháp Tùy (令): Khóa 1 kỹ năng đối thủ trong 4 giây!");
    } else if (sk.id === "sect_nguthu_nhan_thu_hop_nhat") {
      this.player.dmgBuffTimer = Math.max(this.player.dmgBuffTimer, 6.0);
      logLines.push("🐾 Nhân Thú Hợp Nhất (6s): Đòn thường quạt 150°, xa 3 ô!");
    } else if (sk.id === "sect_khi_phi_hoan") {
      logLines.push("⭕ Phi Hoàn: Lượn cung 6 ô rồi quay về từ phía sau — trúng 2 lần!");
    }

    // Secret / Risk-Reward penalty (amplified by Tâm Ma, mitigated by Cường Thể Cân Cốt passive!)
    let riskTriggered = null;
    if (!ignoreChecks && (sk.cost.hpPct > 0 || sk.risk)) {
      if (sk.cost.hpPct > 0) {
        const tamMaAmp = 1 + (this.player.tamMa || 0) * 0.1;
        const resistMult = Math.max(0.55, 1 - pTot.riskResistPct);
        const effHpPct = Math.min(0.85, sk.cost.hpPct * tamMaAmp * resistMult);
        const hpLoss = Math.round(this.player.maxHp * effHpPct);
        this.player.hp = Math.max(1, this.player.hp - hpLoss);
        logLines.push(
          `🩸 Phản phệ bí pháp: đốt ${hpLoss} HP (${Math.round(effHpPct * 100)}%${this.player.tamMa > 0 ? ` · Tâm Ma ×${tamMaAmp.toFixed(1)}` : ""})!`
        );
      }
      if (sk.risk) {
        riskTriggered = sk.risk;
        if (sk.id === "bi_suu_hon_cam_hon" || sk.id === "sect_ma_thien_ma_giai_the" || sk.id === "bi_phan_thanh_chan_ma" || sk.id === "bi_truong_sinh_nghich_menh") {
          this.player.tamMa += 1;
          logLines.push(`👁 Tâm Ma tăng lên ${this.player.tamMa} tầng (+${this.player.tamMa * 10}% phản phệ Cấm Thuật & Thiên Kiếp)!`);
        }
        if (sk.id === "bi_nhien_huyet_bi_phap" || sk.id === "sect_the_nhien_huyet_ba_the") {
          this.player.dmgBuffTimer = 8.0;
          this.player.weakTimer = 6.0;
        }
        if (sk.id === "sect_kiem_hien_te_kiem_tam" || sk.id === "sect_phap_dan_loi_nhap_the") {
          this.player.critBuffTimer = 6.0;
        }
        if (sk.id === "bi_truong_sinh_nghich_menh") {
          for (const k of Object.keys(this.cooldowns)) {
            if (k !== skillId) this.cooldowns[k] = 0;
          }
          logLines.push("⏳ Nghịch Thiên Cải Mệnh: Đặt lại toàn bộ hồi chiêu kỹ năng khác!");
        }
      }
    }

    // Elemental Interactions (only for damaging/offensive casts)
    let reaction = null;
    let shengTriggered = false;
    let keTriggered = false;
    let elemMult = 1.0;

    if ((sk.combat.dmgMult || 0) > 0) {
      const prevElemId = this.dummy.elementMark?.elementId || null;
      reaction = this.findReaction(prevElemId, sk.element);

      if (reaction) {
        elemMult += reaction.dmgBonus + (this.sectId === "cuu_tieu_phap_cac" ? 0.2 : 0);
        this.dummy.elementMark = null;
        logLines.push(
          `🔥 PHẢN ỨNG [${reaction.name}] (${this.elemById[prevElemId].name} + ${elem.name}): +${Math.round(reaction.dmgBonus * 100)}% ST — ${reaction.effect}`
        );
      } else {
        if (prevElemId && this.elemData.sheng[prevElemId] === sk.element) {
          shengTriggered = true;
          elemMult += 0.15;
          const qiGain = Math.max(18, Math.round(qiCost * 0.25 + this.player.maxQi * 0.05));
          this.player.qi = Math.min(this.player.maxQi, this.player.qi + qiGain);
          logLines.push(`☯ Ngũ Hành Tương Sinh (${this.elemById[prevElemId].name} → ${elem.name}): +15% ST & hồi +${qiGain} Linh Lực!`);
        }
        if (prevElemId && this.elemData.ke[sk.element] === prevElemId) {
          keTriggered = true;
          // Note: quang_phat + am_huyet triggers the +65% thanh_quang_phuc_ma combo reaction above.
          const keBonus = 0.25;
          elemMult += keBonus;
          logLines.push(`⚔ Ngũ Hành Tương Khắc (${elem.name} khắc ${this.elemById[prevElemId].name}): +${Math.round(keBonus * 100)}% ST!`);
        }
        this.dummy.elementMark = { elementId: sk.element, timer: 9.0 };
      }
    }

    // Damage computation (incorporating Passive Crit Rate/Dmg, Armor Break +30%, weakTimer -30%)
    const baseAtk = 68 * this.realm.statMult * (1 + (tier.order - 1) * 0.14);
    let critChance = 0.16 + pTot.critRate + (this.player.critBuffTimer > 0 ? 0.45 : 0);
    if (reaction?.id === "loi_kiem_chan") critChance += 0.4;
    if (this.sectId === "thai_huyen_kiem_tong" && this.player.resource >= 5) critChance += 0.35;
    const crit = this._rand() < Math.min(0.95, critChance);

    let dmgBuff = 1.0;
    if (this.player.dmgBuffTimer > 0) dmgBuff += 0.45;
    if (this.dummy.armorBreakTimer > 0) dmgBuff *= 1.3;
    if (this.player.weakTimer > 0) {
      dmgBuff *= 0.7;
      logLines.push(`⚠ Trạng thái Suy Nhược (${this.player.weakTimer.toFixed(1)}s): giảm 30% sát thương!`);
    }
    if (this.sectId === "u_minh_huyet_ma_giao" && this.player.hp < this.player.maxHp * 0.5) dmgBuff += 0.25;
    if (sk.id === "bi_giai_tu_bi" && this._rand() < 0.35) {
      dmgBuff *= 2.5;
      logLines.push("⚡ Giai Tự Bí kích phát Bạo Kích Thượng Cổ ×2.5!");
    }

    const hits = Math.max(1, sk.combat.hits || 1);
    const variance = 0.94 + this._rand() * 0.12;
    const rawDamage = baseAtk * (sk.combat.dmgMult || 0) * elemMult * dmgBuff * (crit ? derived.critMult : 1.0) * variance;
    let damage = Math.round(rawDamage);

    // PVTK Auto-Trigger #1: `on_cast` (Phản Chấn Cương Khí -> +20% bonus shockwave damage & +4% Shield!)
    if (!ignoreChecks && damage > 0 && this.equippedAutos.includes("chung_auto_phan_chan_cuong_khi")) {
      const autoSk = this.skillById["chung_auto_phan_chan_cuong_khi"];
      if (autoSk && (this.autoCooldowns[autoSk.id] || 0) <= 0.05) {
        this.autoCooldowns[autoSk.id] = autoSk.cost.cooldown || 4.0;
        const bonus = Math.round(damage * 0.2);
        const sh = Math.round(this.player.maxHp * (autoSk.combat.shieldPct || 0.04));
        damage += bonus;
        this.player.shield = Math.min(Math.round(this.player.maxHp * 0.65), this.player.shield + sh);
        const msg = `⚙ [AUTO] ${autoSk.name}: +${bonus} ST phản chấn & +${sh} Khiên!`;
        logLines.push(msg);
        autoTriggers.push({ skill: autoSk, message: msg, vfxSpec: { fxId: autoSk.vfx.fxId, paletteId: autoSk.vfx.paletteId, atTarget: true } });
      }
    }

    // Apply Heal & Shield
    let heal = 0;
    let shield = 0;
    if (sk.combat.healPct > 0) {
      heal = Math.round(this.player.maxHp * sk.combat.healPct);
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + heal);
    }
    if (this.sectId === "u_minh_huyet_ma_giao" && sk.element === "am_huyet" && damage > 0) {
      const leech = Math.round(damage * 0.08);
      heal += leech;
      this.player.hp = Math.min(this.player.maxHp, this.player.hp + leech);
    }
    if (sk.combat.shieldPct > 0) {
      const shieldMult = this.sectId === "dai_loi_am_co_tu" ? 1.25 : 1.0;
      shield = Math.round(this.player.maxHp * sk.combat.shieldPct * shieldMult);
      this.player.shield = Math.min(Math.round(this.player.maxHp * 0.65), this.player.shield + shield);
    }

    // PVTK Auto-Trigger #2: `hp_below_35` (Linh Châu Hộ Chủ rescues player immediately after heavy HP burn!)
    if (!ignoreChecks && this.player.hp < this.player.maxHp * 0.35 && this.equippedAutos.includes("chung_auto_linh_chau_ho_chu")) {
      const autoSk = this.skillById["chung_auto_linh_chau_ho_chu"];
      if (autoSk && (this.autoCooldowns[autoSk.id] || 0) <= 0.05) {
        this.autoCooldowns[autoSk.id] = autoSk.cost.cooldown || 30.0;
        const rescueHp = Math.round(this.player.maxHp * (autoSk.combat.healPct || 0.25));
        const rescueSh = Math.round(this.player.maxHp * (autoSk.combat.shieldPct || 0.15));
        this.player.hp = Math.min(this.player.maxHp, this.player.hp + rescueHp);
        this.player.shield = Math.min(Math.round(this.player.maxHp * 0.65), this.player.shield + rescueSh);
        heal += rescueHp;
        shield += rescueSh;
        const msg = `⚙ [AUTO Cứu Mạng HP<35%] ${autoSk.name}: hồi +${rescueHp} HP & +${rescueSh} Khiên!`;
        logLines.push(msg);
        autoTriggers.push({ skill: autoSk, message: msg, vfxSpec: { fxId: autoSk.vfx.fxId, paletteId: autoSk.vfx.paletteId, atTarget: false } });
      }
    }

    // Apply Status
    let appliedStatus = null;
    const statusId = reaction?.status || (this._rand() <= (sk.combat.statusChance || 0) ? sk.combat.status : null);
    if (statusId && (sk.combat.dmgMult > 0 || statusId === "armor_break")) {
      const statusName = STATUS_NAMES[statusId] || statusId;
      appliedStatus = { id: statusId, name: statusName };
      const existing = this.dummy.statuses.find((s) => s.id === statusId);
      const dur = this.sectId === "van_duoc_doc_coc" && statusId === "poisoned" ? 7.5 : 5.0;
      if (existing) {
        existing.timer = dur;
        existing.stacks = Math.min(5, existing.stacks + 1);
      } else {
        this.dummy.statuses.push({ id: statusId, name: statusName, timer: dur, stacks: 1 });
      }
    }

    // Apply Damage to Straw Dummy
    let targetDefeated = false;
    if (damage > 0) {
      this.dummy.hp = Math.max(0, this.dummy.hp - damage);
      this.dummy.totalDamage += damage;
      this.dummy.combo += hits;
      this.dummy.lastHitTimer = 4.5;
      if (this.dummy.hp <= 0) {
        targetDefeated = true;
        this.dummy.hp = this.dummy.maxHp;
        logLines.push("💥 Mộc Nhân vỡ nát! Trận pháp tự động dựng lại Mộc Nhân mới.");
      }
    }

    const summary = `${sk.name} [${elem.name}] → ${damage > 0 ? `${damage.toLocaleString("vi-VN")} ST${crit ? " (CHÍ MẠNG!)" : ""} (${hits} hit)` : "Hỗ trợ"}${heal > 0 ? ` · +${heal} HP` : ""}${shield > 0 ? ` · +${shield} Khiên` : ""}${qiRestored > 0 ? ` · +${qiRestored} Linh` : ""}${appliedStatus ? ` · ${appliedStatus.name}` : ""}`;
    logLines.unshift(summary);
    for (const line of logLines) this._pushLog(line, reaction ? "reaction" : crit ? "crit" : "cast");

    return {
      ok: true,
      skill: sk,
      damage,
      crit,
      hits,
      effectiveResourceCost: effResCost,
      reaction,
      shengTriggered,
      keTriggered,
      status: appliedStatus,
      heal,
      shield,
      qiRestored,
      riskTriggered,
      autoTriggers,
      hitStop: sk.vfx?.act?.hitStop ?? 0.1,
      shakeAmp: sk.vfx?.act?.shakeAmp ?? 2,
      targetDefeated,
      logLines,
    };
  }

  tick(dt) {
    for (const k of Object.keys(this.cooldowns)) {
      if (this.cooldowns[k] > 0) this.cooldowns[k] = Math.max(0, this.cooldowns[k] - dt);
    }
    for (const k of Object.keys(this.autoCooldowns)) {
      if (this.autoCooldowns[k] > 0) this.autoCooldowns[k] = Math.max(0, this.autoCooldowns[k] - dt);
    }
    const pTot = this.getPassiveTotals();
    const qiRegenRate = 0.045 * (1 + pTot.qiRegenPct + (this.player.qiRegenBuffTimer > 0 ? 0.4 : 0));
    this.player.qi = Math.min(this.player.maxQi, this.player.qi + this.player.maxQi * qiRegenRate * dt);
    this.player.hp = Math.min(this.player.maxHp, this.player.hp + this.player.maxHp * 0.012 * dt);

    if (this.player.critBuffTimer > 0) this.player.critBuffTimer = Math.max(0, this.player.critBuffTimer - dt);
    if (this.player.dmgBuffTimer > 0) this.player.dmgBuffTimer = Math.max(0, this.player.dmgBuffTimer - dt);
    if (this.player.weakTimer > 0) this.player.weakTimer = Math.max(0, this.player.weakTimer - dt);
    if (this.player.hasteTimer > 0) this.player.hasteTimer = Math.max(0, this.player.hasteTimer - dt);
    if (this.player.qiRegenBuffTimer > 0) this.player.qiRegenBuffTimer = Math.max(0, this.player.qiRegenBuffTimer - dt);

    if (this.dummy.armorBreakTimer > 0) this.dummy.armorBreakTimer = Math.max(0, this.dummy.armorBreakTimer - dt);
    if (this.dummy.lastHitTimer > 0) {
      this.dummy.lastHitTimer -= dt;
      if (this.dummy.lastHitTimer <= 0) this.dummy.combo = 0;
    }
    if (this.dummy.elementMark) {
      this.dummy.elementMark.timer -= dt;
      if (this.dummy.elementMark.timer <= 0) this.dummy.elementMark = null;
    }
    for (let i = this.dummy.statuses.length - 1; i >= 0; i--) {
      const st = this.dummy.statuses[i];
      st.timer -= dt;
      if (DOT_STATUSES.has(st.id)) {
        const dotDmg = this.realm.statMult * 12 * st.stacks * dt;
        this.dummy.hp = Math.max(1, this.dummy.hp - dotDmg);
        this.dummy.totalDamage += dotDmg;
      }
      if (st.timer <= 0) this.dummy.statuses.splice(i, 1);
    }
  }

  _pushLog(text, kind = "cast") {
    this.log.unshift({ text, kind, time: Date.now() });
    if (this.log.length > 40) this.log.length = 40;
  }
}
