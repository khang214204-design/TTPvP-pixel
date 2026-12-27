# AI Handoff Specification — Hệ Thống Kỹ Năng Game Tu Tiên (`tu-tien-skills` v2.1 — Đợt 1)

> **Đối tượng đọc:** AI Coding Agent / Đội ngũ lập trình đang phát triển **`TTPvP-pixel`** (web thuần Canvas 2D, Android ngang & PC).  
> **Trạng thái:** Nâng cấp cộng thêm (additive) từ v2.0 — **bảo toàn 100% 118 ID kỹ năng v2 cũ, 8 phái cũ, 10 bảng màu cũ, 10 vũ khí**, bổ sung 3 đại phái Đợt 1 (**Nho Môn**, **Ngự Thú Tông**, **Khí Tông**), trường **`field`** trên toàn bộ **136** kỹ năng, góc nhìn chéo **`floorK = 0.5`** & **8 hướng `aim`** cho toàn bộ **28** hiệu ứng `xianxia/*`, sprite **Linh Thú 4 hướng**, **136 biểu tượng `48 × 48` PNG**, `CHANGELOG.md`, `NOTICE.md`, và bộ kiểm thử QA Section 7.

---

## 1. Bản Đồ Thư Mục & Vai Trò Từng File

```text
tu-tien-skills/
├── AI_HANDOFF.md                  # Tài liệu kỹ thuật bàn giao cho AI (bắt đầu đọc từ đây)
├── CHANGELOG.md                   # Ghi chi tiết từng thay đổi từ v2.0 → v2.1 Đợt 1
├── NOTICE.md                      # Nguồn gốc tài nguyên & giấy phép thương mại (MIT / tự tạo 100%)
├── README.md                      # Tổng quan nhanh & lệnh chạy
├── PROMPT_CHO_AI_GAME.txt         # Prompt mẫu để copy giao cho AI làm game
├── HANDOFF_MANIFEST.json          # Danh mục file + SHA-256 + thông số phiên bản
├── docs/
│   └── MASTER_SPEC.md             # Tài liệu thiết kế game đầy đủ (phái, vũ khí, bí pháp, PVTK, tối ưu)
├── data/                          # ★ SINGLE SOURCE OF TRUTH (7 file JSON chuẩn hóa)
│   ├── realms.json                # 8 Cảnh Giới (order 0..7: Phàm Nhân → Đại Thừa)
│   ├── tiers.json                 # 6 Phẩm Cấp (order 1..6: Phàm → Tiên Giai)
│   ├── palettes.json              # 13 bảng màu Tu Tiên (10 v2 + 3 Đợt 1)
│   ├── elements.json              # 10 Linh Căn (5 Ngũ Hành + 5 Dị) + sheng/ke + 8 Phản Ứng Combo
│   ├── sects.json                 # 11 Đại Tông Môn × 6 ô (+nho_mon, ngu_thu_tong, khi_tong)
│   ├── weapons.json               # 10 Vũ Khí/Pháp Khí × 4 bậc tiến hóa
│   └── skills.json                # 136 kỹ năng hoàn chỉnh (100% có thêm trường "field" + "pvp")
├── icons/                         # ★ 136 biểu tượng pixel 48×48 PNG nền trong suốt, viền tối #09060f
│   └── <skill-id>.png             # Tên file khớp đúng data/skills.json[].id (rõ nét ở 44px)
├── sprites/
│   └── companions/                # ★ Sprite Linh Thú 4 hướng × 4 trạng thái (Ngự Thú Tông)
│       ├── linh-thu.png           # 528×192 RGBA (11×4 khung 48×48: down/up/right/left × idle/run/attack/downed)
│       └── linh-thu.json          # Tọa độ khung, anchor [24, 42], FPS & attachGuide cho 6 chiêu Ngự Thú
├── src/                           # ★ REFERENCE ENGINE (Zero-dependency ESM, Node 22+ / Browser)
│   ├── combat-sim.js              # Động cơ chiến đấu chuẩn (CombatSim + hook cơ chế Đợt 1)
│   ├── xianxia-fx.js              # Bộ dựng VFX + Act (bọc createAct chuyển tiếp floorK/aim/tx/ty/noActor)
│   ├── perf-config.js             # 3 cấu hình PC/Mobile + FrameBudgetMonitor + bakeBudgetAdvice
│   ├── studio-app.js              # UI Studio tương tác (6 Tab, tham khảo UX PC & Mobile)
│   ├── companions/
│   │   └── linh-thu.js            # Bộ vẽ procedural pixel art Linh Thú 4 hướng
│   └── fx-xianxia/                # ★ 28 hiệu ứng Tu Tiên pixel-art chế tác riêng (zero array alloc in draw)
│       ├── _xianxia-lib.js        # Thư viện oblique (resolveObliqueParams, glyph 斬/禁/令, ring/seal/gourd/claw)
│       ├── [10 v2 upgraded]       # Đã hỗ trợ floorK/aim/tx/ty/noActor; vẽ lại 8 hướng 4 chiêu ưu tiên
│       ├── nho-*.js (6)           # Nho Môn: but-mac, chu-tram, dap-mac, quat-phien-phong, chu-cam, ngon-xuat-phap-tuy
│       ├── nguthu-*.js (6)        # Ngự Thú: linh-tien, phoc-sat, thua-thu, ap-che, ho-chu, nhan-thu-hop-nhat
│       └── khi-*.js (6)           # Khí Tông: phi-khuyen, phi-hoan, ngu-khi-luu-quang, khon-tien-thang, tran-son-an, ho-lo-tram-tien
├── previews/                      # 28 preview PNG + oblique-8dir-check.png + icons-sheet-dot1.png
├── dist/
│   └── tu-tien-skill-studio.html  # Studio HTML độc lập 1 file (<2.5 MB, KHÔNG nhúng base64 icons)
├── tools/
│   ├── build-studio.mjs           # Đóng gói lại dist/tu-tien-skill-studio.html + kiểm tra trong Node VM
│   ├── render-companions.mjs      # Xuất sprites/companions/linh-thu.png + .json
│   ├── render-icons.mjs           # Xuất 136 icon 48×48 + previews/icons-sheet-dot1.png
│   └── render-xianxia-previews.mjs# Xuất 28 preview PNG + oblique-8dir-check.png
└── tests/
    └── qa-suite.mjs               # Bộ kiểm thử tự động Sections 1–7 (v2.1 oblique, field, icons, sprites)
```

---

## 2. Phụ Thuộc Upstream (`patch-gg/pixelfx` — MIT License)

Toàn bộ `src/xianxia-fx.js`, `src/fx-xianxia/*`, `tools/*`, và `tests/qa-suite.mjs` import thư viện lõi không phụ thuộc ngoài **`pixelfx`** theo đường dẫn tương đối `../pixelfx`:

- **Repo gốc:** `https://github.com/patch-gg/pixelfx` (Giấy phép **MIT**)
- **Commit đã kiểm chứng:** `5294518ce7c72e48b6100a744596e0acf57f2826`
- **Cài đặt đặt cạnh thư mục `tu-tien-skills/`:**
  ```bash
  git clone --depth 1 https://github.com/patch-gg/pixelfx.git ../pixelfx
  ```
- **Chạy kiểm tra ngay sau khi clone (yêu cầu Node.js >= 20, không cần `npm install`):**
  ```bash
  node tools/render-companions.mjs
  node tools/render-icons.mjs
  node tools/render-xianxia-previews.mjs
  node tools/build-studio.mjs
  node tests/qa-suite.mjs
  ```
- **Lưu ý quan trọng:** Giữ nguyên quy tắc **0 Sci-Fi VFX** (tuyệt đối không dùng `scifi/*`, `projectiles/laser-bolt`, `lightning/tesla-coil`). Mọi chiêu biểu tượng & toàn bộ 18 chiêu Đợt 1 đều có VFX riêng trong `src/fx-xianxia/`.

---

## 3. Cấu Trúc Dữ Liệu Thực Tế (`data/*.json`)

> **Quy tắc tích hợp:** Hãy coi 7 file trong `data/` là **Single Source of Truth**. Không hard-code danh sách kỹ năng trong code game; hãy đọc JSON (hoặc convert trực tiếp sang TypeScript types).

### 3.1. Tổng quan số lượng (`data/skills.json` = **136 kỹ năng**)
| `source` | Số lượng | Mô tả |
|---|---:|---|
| `sect` | 66 | 11 Đại Tông Môn × 6 ô (`48` v2 + `18` Đợt 1: Nho Môn, Ngự Thú Tông, Khí Tông) |
| `weapon` | 40 | 10 nhóm Vũ Khí/Pháp Khí × 4 bậc (`weaponRank`: `1..4`) |
| `secret` | 12 | Bí Pháp / Độn Thuật / Thần Thức / Luyện Thể / Cấm Thuật (có `risk` đánh đổi) |
| `realm` | 2 | Kỹ năng đặc thù Cảnh Giới (`canh_dot_pha_linh_quang`, `canh_cuu_trong_thien_kiep`) |
| `universal` | 16 | **Kỹ Năng Chung phong cách PVTK** (`8` Chủ Động · `4` Tự Động · `4` Bị Động) |

### 3.2. Schema chuẩn của 1 bản ghi trong `data/skills.json`
```ts
interface SkillRecord {
  id: string; // Duy nhất (vd: "sect_nho_chu_tram", "sect_nguthu_phoc_sat", "sect_khi_phi_hoan")
  name: string;
  source: "sect" | "weapon" | "secret" | "realm" | "universal";
  activationType: "active" | "auto" | "passive"; // 128 active | 4 auto | 4 passive
  sect: string | null;       // FK -> sects[].id
  weapon: string | null;     // FK -> weapons[].id
  weaponRank: 1 | 2 | 3 | 4 | null;
  secretGroup: string | null;
  slot: "lmb" | "rmb" | "movement" | "ultimate" | "artifact" | "secret";
  tier: "pham" | "hoang" | "huyen" | "dia" | "thien" | "tien"; // FK -> tiers[].id
  minRealm: "pham_nhan" | "luyen_khi" | "truc_co" | "kim_dan" | "nguyen_anh" | "hoa_than" | "luyen_hu" | "dai_thua";
  element: "kim" | "moc" | "thuy" | "hoa" | "tho" | "loi" | "bang" | "phong" | "am_huyet" | "quang_phat";
  desc: string;
  cost: {
    qi: number;
    hpPct: number;           // % Max HP bị đốt khi thi triển Bí Pháp/Cấm Thuật (0..1)
    resourceGain: number;    // Tài nguyên phái tích thêm
    resourceConsume: number; // Tài nguyên phái tiêu hao (tự quy đổi khi dùng chéo phái)
    cooldown: number;        // Giây
  };
  risk: string;              // Chuỗi mô tả phản phệ (rỗng nếu không phải Bí Pháp/Cấm Thuật)
  combat: {
    dmgMult: number;         // Hệ số sát thương gốc (0 với chiêu hỗ trợ thuần)
    hits: number;
    aoeRadius: number;
    status: string | null;   // armor_break | bleeding | burning | charmed | confused | cursed | electrified | frozen | haste | petrified | poisoned | sleep | slowed | stunned | blessing
    statusChance: number;    // 0..1
    healPct: number;         // % Max HP hồi
    shieldPct: number;       // % Max HP tạo khiên (cap tổng khiên = 65% Max HP)
    qiRestorePct?: number;   // (PVTK) % Max Qi hồi tức thì
    cleanseAll?: boolean;    // (PVTK) Xóa Suy Nhược & -1 tầng Tâm Ma
    applyArmorBreakSec?: number; // (PVTK) Gắn Phá Giáp (+30% ST nhận vào)
    applyHasteSec?: number;  // (PVTK) Gắn Phong Tốc (+25% Xuất Thủ & +20% CDR)
  };
  affixes: string[];
  // Chỉ có khi activationType === "auto"
  triggerCondition?: "battle_start" | "on_cast" | "hp_below_35";
  triggerLabel?: string;
  // Chỉ có khi activationType === "passive"
  maxLevel?: number; // 20
  passiveBonus?: {
    maxHpPct?: number;
    riskResistPct?: number;
    maxQiPct?: number;
    qiRegenPct?: number;
    critRate?: number;
    critDmg?: number;
    speedPct?: number;
    cdrPct?: number;
    perLevelScale: number; // Công thức tăng theo (lv - 1) * perLevelScale
  };
  vfx: {
    fxId: string;            // "xianxia/<name>" hoặc "<pixelfx-category>/<name>"
    paletteId: string;       // FK -> palettes[].id
    chain?: Array<{ fx: string; t?: number; until?: number; x?: number; y?: number; atTarget?: boolean; flyToTarget?: boolean; flip?: boolean }>;
    act: { windup: number; hitStop: number; shakeAmp: number; targetSkin: string };
  };
  perf: {
    strategy: "live_procedural" | "prebake_atlas"; // 42 live_procedural | 94 prebake_atlas
    badge: "Live OK" | "Nên Bake Atlas";
    pcBudgetMs: 4;
    mobileBudgetMs: 8;
    pcBenchmarkMs: number;
    mobileEcoMs: number;
    maxFrameMs: number;
  };
  // ★ MỚI v2.1: Thông số thực chiến góc nhìn chéo & cân bằng PvP (có trên 136/136 kỹ năng)
  field: {
    label: "strike" | "projectile" | "guard_break" | "area" | "self";
    shape: "line" | "cone" | "circle_self" | "circle_point" | "ring" | "none";
    range: number;          // số ô tối đa tới mục tiêu (1 ô = 52 px)
    width?: number;         // với shape="line"
    angle?: number;         // độ, với shape="cone"
    radius?: number;        // số ô, với shape="circle_*" / "ring"
    windup: number;         // giây lấy đà trước khi trúng
    hitTimes: number[];     // độ dài CHÍNH XÁC === combat.hits, đơn điệu >= windup, <= 2.5s
    statusDuration: number; // giây, TỐI ĐA 1.2s với khống chế (stunned/frozen/petrified/slowed/charmed/confused/sleep/armor_break)
    pvp: { dmgMult: number; cooldown: number }; // cân bằng PvP công bằng (không nhân theo cảnh giới)
  };
}
```

### 3.3. Quan hệ giữa 7 file JSON
- `realms.json` (8 mục): `id`, `order` (`0..7`), `statMult` (`1 → 21`), `hpBase` (`420 → 21500`), `qiBase` (`100 → 7500`), `unlocks[]`, `breakthroughVfx`.
- `tiers.json` (6 mục): `id`, `order` (`1..6`), `colorHex`, `maxLevel` (`3..12`), `hitStopRange`, `canvasScale`.
- `palettes.json` (13 mục): `id`, `colors` (7 hex từ tối → sáng; thêm `nho_gia_mac_ngoc`, `lam_thu_thanh_moc`, `khi_linh_kim_son`).
- `elements.json`: `elements[10]`, `sheng` (`kim→thuy→moc→hoa→tho→kim`), `ke` (5 ngũ hành + `loi→am_huyet`, `quang_phat→am_huyet`), `reactions[8]`.
- `sects.json` (11 mục): `resource { id, name, max }`, `mindLaw { name, desc, affixes[] }`, `slotSkillIds { lmb, rmb, movement, ultimate, artifact, secret }`.
- `weapons.json` (10 mục): `rigWeapon`, `resource`, `tierSkillIds[4]` (tăng dần Bậc 1 → 4).

### 3.4. Giao thức VFX Góc Nhìn Chéo (`src/fx-xianxia/*.js`), Biểu Tượng & Linh Thú (v2.1)
- **Tham số mới cho mọi module `xianxia/*` (truyền qua `createAct(mod, opts)`):**
  - `floorK` (`0.5` trên `TTPvP-pixel`, mặc định cũ giữ nguyên cho preview side-view).
  - `aim` (radian trên mặt đất: `0` sang phải, `PI/2` xuống dưới).
  - `tx`, `ty` (vị trí mục tiêu tương đối so với người đánh).
  - `noActor: true` (ẩn người đánh & hình nộm, thu gọn hiệu ứng nằm gọn trong `160 × 170` px, gốc `[80, 105]`, `duration <= 2.5s`, tách lớp `drawBack` sau nhân vật và `draw` trước nhân vật).
- **Biểu tượng:** `icons/<id>.png` — 136 file PNG `48 × 48` nền trong suốt, viền tối `#09060f` (đọc thẳng từ disk/atlas, KHÔNG nhúng base64 vào HTML).
- **Linh Thú 4 hướng (`Ngự Thú Tông`):** `sprites/companions/linh-thu.png` (`528 × 192`, `48 × 48`/khung, 4 hướng `down/up/right/left` × `idle:2, run:4, attack:3, downed:2`) và `sprites/companions/linh-thu.json` (có `anchor: [24, 42]` & `attachGuide` ghi rõ `casterParts` / `companionParts`).

---

## 4. Đặc Tả Cơ Chế Chiến Đấu & Công Thức Chuẩn (`src/combat-sim.js`)

Khi port sang engine game (Unity C#, Godot GDScript, Phaser/TypeScript, hoặc dùng thẳng JS), giữ đúng các công thức và hằng số đã kiểm thử sau:

### 4.1. Chỉ số nhân vật, Xuất Thủ & Bị Động PVTK (`maxPassives = 3`, `Lv 1..20`)
- Với mỗi Bị Động trang bị ở cấp `lv` (`1..20`), phần tăng thêm: `extra = (lv - 1) * passiveBonus.perLevelScale`.
  - `maxHp = round(realm.hpBase * (1 + sum(maxHpPct + extra)))`
  - `maxQi = round(realm.qiBase * (1 + sum(maxQiPct + extra)))`
  - `riskResistPct = min(0.45, riskResistPct + extra * 0.5)` (giảm % HP bị đốt của Cấm Thuật)
  - `cdrPct` từ Bị Động mỗi chiêu kẹp tối đa `0.35`.
- **Xuất Thủ (Speed / Thứ tự ra đòn — chuẩn PVTK):**
  - `baseSpeed = 100 + realm.order * 18`
  - `speed = round(baseSpeed * (1 + passive.speedPct + (hasteTimer > 0 ? 0.25 : 0)))`
- **Tỷ lệ & Sát thương Chí Mạng:**
  - `critChance = min(0.95, 0.16 + passive.critRate + (critBuffTimer > 0 ? 0.45 : 0) + (reaction === "loi_kiem_chan" ? 0.40 : 0) + (sect === "thai_huyen_kiem_tong" && resource >= 5 ? 0.35 : 0))`
  - `critMult = 1.75 + passive.critDmg`
- **Tổng Giảm Hồi Chiêu (`totalCdr`):**
  - `totalCdr = min(0.55, (sect === "thien_co_tran_cac" ? 0.15 : 0) + passive.cdrPct + (hasteTimer > 0 ? 0.20 : 0))`
  - `effectiveCd = skill.cost.cooldown * max(0.45, 1 - totalCdr)`

### 4.2. Công thức Sát Thương & Ngũ Hành
```text
baseAtk   = 68 * realm.statMult * (1 + (tier.order - 1) * 0.14)
elemMult  = 1.0
  + nếu kích hoạt 1 trong 8 Phản Ứng Combo: +reaction.dmgBonus (+0.20 nếu là Cửu Tiêu Pháp Các), xóa Ấn cũ trên mục tiêu
  + ngược lại nếu Tương Sinh (sheng[prev] === curr): +0.15 ST & hồi max(18, round(qiCost*0.25 + maxQi*0.05)) Linh Lực
  + ngược lại nếu Tương Khắc (ke[curr] === prev):    +0.25 ST
dmgBuff   = (1.0 + (dmgBuffTimer > 0 ? 0.45 : 0) + (sect === "u_minh_huyet_ma_giao" && hp < 50% ? 0.25 : 0))
            * (armorBreakTimer > 0 ? 1.30 : 1.0)
            * (weakTimer > 0 ? 0.70 : 1.0)
            * (skill === "bi_giai_tu_bi" && rand < 0.35 ? 2.5 : 1.0)
damage    = round(baseAtk * skill.combat.dmgMult * elemMult * dmgBuff * (crit ? critMult : 1.0) * (0.94..1.06))
```
- **DoT (`bleeding`, `burning`, `poisoned`, `cursed`):** `realm.statMult * 12 * stacks * dt` (tối đa 5 tầng, `5.0s`, riêng Vạn Dược Độc Cốc độc kéo dài `7.5s`).
- **Hồi tự nhiên trong `tick(dt)`:** Qi hồi `maxQi * 0.045 * (1 + passive.qiRegenPct + (qiRegenBuffTimer > 0 ? 0.40 : 0)) * dt`; HP hồi `maxHp * 0.012 * dt`.

### 4.3. Quy đổi Tài Nguyên Chéo Phái (`getEffectiveResourceCost` / `Gain`)
- Vì mỗi tông môn có thang tài nguyên khác nhau (từ `4` Mắt Trận ở Thiên Cơ Trận Các đến `100` Chiến Ý ở Cổ Thần Thể Điện), khi nhân vật dùng kỹ năng Vũ Khí hoặc phái khác:
  - `scaled = clamp(1, curMax, round((raw / sourceMax) * curMax))`
  - Đảm bảo **118/118 kỹ năng** đều thi triển được ở mọi tông môn trong chế độ Chuẩn Tu Tiên.

### 4.4. Hệ Thống Risk–Reward (Bí Pháp / Cấm Thuật & Độ Kiếp)
- Đốt HP: `effHpPct = min(0.85, cost.hpPct * (1 + tamMa * 0.10) * max(0.55, 1 - riskResistPct))`, luôn giữ sàn `hp >= 1`.
- **Suy Nhược (`weakTimer`):** giảm `-30%` sát thương đầu ra; có thể giải bằng `chung_thanh_tam_tinh_hoa` (xóa sạch) hoặc `chung_hoi_xuan_quyet` (giảm một nửa thời gian).
- **Tâm Ma (`tamMa`):** tăng `+10%/tầng` lượng HP bị đốt và gây phản chấn `min(45%, tamMa * 10%) * maxHp` khi **Đột Phá** (`breakthrough()`), đồng thời giảm 1 tầng Tâm Ma sau khi vượt kiếp.

### 4.5. Cơ Chế 16 Kỹ Năng Chung PVTK (`source === "universal"`)
- **8 Chủ Động Chung:** Thi triển trực tiếp hoặc gắn vào bất kỳ ô nào trong 6 ô (`equipSkill(slot, skillId)`).
- **4 Tự Động (`maxAutos = 2`, bật thêm tự thay ô cũ nhất):**
  - `battle_start`: `chung_auto_tien_thien_ho_nguyen` (+18% Max HP Khiên, CD 20s) & `chung_auto_than_hanh_xuat_thu` (+25% Xuất Thủ & +20% CDR trong 8s, CD 20s).
  - `on_cast`: `chung_auto_phan_chan_cuong_khi` (+20% ST phản chấn + 4% Khiên, CD 4s).
  - `hp_below_35`: `chung_auto_linh_chau_ho_chu` (tự cứu khi HP `< 35%`: +25% HP & +15% Khiên, CD 30s).
- **4 Bị Động (`maxPassives = 3`, nâng cấp `Lv 1..20`, bật thêm tự thay ô cũ nhất):**
  - `chung_pas_cuong_the_can_cot` (Max HP + kháng phản phệ), `chung_pas_thong_huyen_tu_linh` (Max Qi + hồi Qi), `chung_pas_linh_nhan_hoi_tam` (Crit Rate + Crit Dmg), `chung_pas_than_toc_bo_phap` (Xuất Thủ + CDR).

---

## 5. Tích Hợp VFX & Chiến Lược Tối Ưu PC / Mobile (Chống Giật Lag)

### 5.1. Hai hướng tích hợp theo Engine Game
| Engine của bạn | Cách tích hợp tối ưu nhất |
|---|---|
| **Web / HTML5 Canvas / Phaser / PixiJS** | Dùng trực tiếp `data/*.json` + `src/combat-sim.js` + `src/perf-config.js`. Các chiêu `live_procedural` (`42` chiêu) chạy trực tiếp qua `src/xianxia-fx.js`; các chiêu `prebake_atlas` (`94` chiêu) nên pre-bake ra PNG Sprite Sheet + Aseprite JSON lúc build để GPU vẽ bằng 1 draw call. |
| **Unity / Godot / Cocos / Defold** | Đọc thẳng `data/*.json` làm database kỹ năng. Port logic `src/combat-sim.js` (không phụ thuộc DOM). Xuất PNG Sprite Sheet + JSON từ `pixelfx` & `src/fx-xianxia/*`, kết hợp **1D Palette LUT Shader (7–8px)** để 1 atlas duy nhất đổi màu được cho cả **10 Linh Căn** mà không nhân bản texture RAM. |

### 5.2. Lệnh Xuất Asset Sprite Sheet / Preview
- **Hiệu ứng từ `pixelfx` gốc:**
  ```bash
  node ../pixelfx/tools/render.mjs <fxId> --sheet --opts '{"palette":["#051a14","#0c4a38","#168a68","#2fd49c","#8efad4","#e6fff6","#ffffff"]}' --out ./atlas/<skillId>
  ```
- **28 hiệu ứng Tu Tiên chế tác riêng (`src/fx-xianxia/*.js`):**
  - Xem ngay ảnh đã render sẵn tại `previews/*.png` và bảng 8 hướng `previews/oblique-8dir-check.png`.
  - Render lại toàn bộ hoặc gọi `createAct(mod, { x, y, seed, palette, floorK: 0.5, aim, tx, ty, noActor: true })` (đặt `bg = null` trong `composite(frame, rgba, null, lightK)` để xuất nền alpha trong suốt cho game engine!).

### 5.3. 3 Cấu Hình Hiệu Năng Bắt Buộc Giữ Khi Làm Game (`src/perf-config.js`)
- **`mobile_eco` (ĐT yếu / tiết kiệm pin):** `30 FPS`, buffer `280×160`, `maxConcurrentFx: 2`, `lightK: 0.65`, tắt impact-flash & weather layer.
- **`mobile_balanced` (ĐT tầm trung):** `45 FPS`, buffer `300×172`, `maxConcurrentFx: 3`, `lightK: 0.85`, tự động cảnh báo hạ mức khi `FrameBudgetMonitor` đo `avgRenderMs > 12ms` liên tục.
- **`pc_high` (PC / Web Desktop):** `60 FPS`, buffer `320×180`, `maxConcurrentFx: 6`, `lightK: 1.0`, dùng `FAST_IMPACT_FLASH_FX` (<0.2ms, không bao giờ gọi `impacts/impact-frame` full-screen để tránh khựng 200ms).
- **Quy tắc chống giật lag bắt buộc:** Zero-GC buffers trong game loop (tất cả 28 VFX đã bỏ cấp phát mảng trong hàm vẽ), cache `bgCache`, render pixel-art độ phân giải thấp rồi upscale GPU (`image-rendering: pixelated` / Point Filter), kẹp `dt = Math.min(rawDt, 0.05)`, tạm dừng loop khi `document.hidden`, vùng chạm nút Mobile `>= 44×44px` với `touch-action: manipulation`.

---

## 6. Kết Quả Kiểm Chứng Hiện Tại (Baseline v2.1 — Đợt 1)

- **`node tests/qa-suite.mjs`:** **51/51 assertions PASS, 0 FAILED, 0 lỗi HIGH/MEDIUM** (2 ghi chú LOW).
  - `136/136` kỹ năng render không lỗi, không đóng băng `≥100ms`, tất định byte-for-byte, `field` đầy đủ (`max CC = 1.2s`).
  - `28/28` hiệu ứng `xianxia/*` × 8 góc `aim` (`floorK = 0.5`, `noActor: true`) nằm gọn trong **`160 × 170`** (`maxBox = 117×116`, `0` chạm biên, `0` leftover, `0` cấp phát mảng trong draw); `0` hiệu ứng Sci-Fi.
  - `136/136` icon `icons/<id>.png` (`48 × 48` RGBA trong suốt, viền tối `#09060f`).
  - `sprites/companions/linh-thu.png` (`528 × 192`, 4 hướng × 4 trạng thái) + `.json` (`attachGuide` đủ 6 chiêu Ngự Thú Tông).
  - Benchmark độc lập 2 lượt: `pc_high avg=4.58ms` (`p95=8.69ms`), `mobile_eco avg=4.58ms` (`p95=9.50ms`); trong suite liên tục: `pc_high avg=6.68ms`, `mobile_eco avg=5.81ms` (42 `live_procedural` max avg `7.58ms <= 8ms` | 94 `prebake_atlas`).
- **`dist/tu-tien-skill-studio.html`:** `1609.5 KB` (`< 2.5 MB`), `176` ESM modules, `139` FX modules, không nhúng base64 icons.

> **Lưu ý khi chỉnh sửa sau này:** Bất kỳ thay đổi nào trên `data/*.json`, `src/combat-sim.js`, `src/fx-xianxia/*`, `icons/`, `sprites/`, hay `src/perf-config.js` đều nên chạy lại `node tools/build-studio.mjs && node tests/qa-suite.mjs`.
