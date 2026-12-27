# CHANGELOG — `tu-tien-skills`

Tài liệu ghi nhận toàn bộ thay đổi khi nâng cấp gói kỹ năng **Tu Tiên** từ **v2.0 → v2.1 (Đợt 1)**.
Nguyên tắc: **chỉ bổ sung (additive)** — giữ nguyên 100% ID của 10 bảng màu cũ, 8 đại phái cũ, 10 vũ khí, 8 cảnh giới, 6 phẩm cấp, 10 linh căn và 118 kỹ năng v2.0.

---

## [v2.1 — Đợt 1] — 2026-12-27

### A. Hiệu ứng cho góc nhìn chéo (`floorK = 0.5`) & 8 hướng ngắm (`aim`)
- **Nâng cấp thư viện dùng chung [`src/fx-xianxia/_xianxia-lib.js`](src/fx-xianxia/_xianxia-lib.js):**
  - Thêm `KEEP_FAR`, `KEEP_NEAR`, `makeBuf`, `setPt`, `resolveObliqueParams`, `makeObliqueState`, `drawObliqueRing`, `drawObliqueInkSlash`.
  - Thêm glyph thư pháp pixel: `GLYPH_TRAM` (**斬**), `GLYPH_CAM` (**禁**), `GLYPH_LENH` (**令**), cùng `drawCalligraphyGlyph`, `drawGoldRing`, `drawStoneSeal`, `drawHuluGourd`, `drawBeastClaw`.
  - Tái cấu trúc `drawFlyingSword`, `drawTaijiBagua`, `drawLotus`, `drawTalisman`, `drawInkSlash` sang bộ đệm scratch cấp module (`getScratch4/6/8/10`) để không cấp phát mảng trong từng khung hình.
- **Nâng cấp [`src/xianxia-fx.js`](src/xianxia-fx.js):**
  - Bọc `createAct` để chuyển tiếp `floorK`, `aim`, `tx`, `ty`, `noActor` vào các module `xianxia/*`; khi `noActor: true` tự động ẩn `{ body: false, target: false }`.
  - Chuyển tiếp các tham số góc nghiêng cho hiệu ứng chuỗi (`chain`).
- **Nâng cấp toàn bộ 10 hiệu ứng `src/fx-xianxia/*.js` cũ (tổng nay có 28 module `xianxia/*`):**
  - Vẽ lại 4 hiệu ứng ưu tiên để hiển thị chuẩn ở cả 8 hướng `aim` (`0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°`): `kiem-khi-hoa-long`, `thuy-mac-kiem-vu`, `tien-am-lien-hoa`, `phap-thien-tuong-dia`.
  - 6 hiệu ứng còn lại cũng hỗ trợ đầy đủ `floorK`, `aim`, `tx`, `ty`, `noActor`, tách lớp `drawBack`/`draw`, nằm gọn trong `160 × 170` px khi `noActor: true`, `duration <= 2.5s`, và không tạo mảng mới trong hàm vẽ: `van-kiem-quy-tong`, `phi-kiem-ho-than`, `bat-quai-dao-phu`, `nhu-lai-than-chuong`, `hon-don-chung`, `quy-vuong-huyet-sat`.
  - Loại bỏ mảng tạm nội dòng trong `kiem-khi-hoa-long.js`, `tien-am-lien-hoa.js` và tối ưu `crystalOpts` trong `phap-thien-tuong-dia.js`.
  - Điều chỉnh khoảng cách & vận tốc tia lửa chế độ compact trên `hon-don-chung`, `nhu-lai-than-chuong`, `khi-ho-lo-tram-tien`, `nho-chu-tram` để không chạm biên `160 × 170` trên bất kỳ góc nào trong 8 hướng.

### B. 3 Đại Phái Mới — Đợt 1 (`+3` bảng màu, `+3` tông môn, `+18` kỹ năng, `+18` VFX riêng)
Mỗi phái có đủ 6 ô (`lmb`, `rmb`, `movement`, `artifact`, `secret`, `ultimate`), tài nguyên riêng tối đa `10`, bảng màu riêng và **6 hiệu ứng VFX `xianxia/*` vẽ mới hoàn toàn** (không tái sử dụng màu phái khác):

1. **Nho Môn (`nho_mon`)** — Tài nguyên: *Chính Khí* (tối đa 10) · Bảng màu: `nho_gia_mac_ngoc` (`#0d111a → #f0ebd8`)
   - `sect_nho_but_mac` — *Bút Mặc Tam Thức* (`xianxia/nho-but-mac`)
   - `sect_nho_chu_tram` — *Chữ Trảm (斬)* (`xianxia/nho-chu-tram`)
   - `sect_nho_dap_mac` — *Đạp Mặc* (`xianxia/nho-dap-mac`)
   - `sect_nho_quat_phien_phong` — *Quạt Phiến Phong* (`xianxia/nho-quat-phien-phong`)
   - `sect_nho_chu_cam` — *Chữ Cấm (禁)* (`xianxia/nho-chu-cam`)
   - `sect_nho_ngon_xuat_phap_tuy` — *Ngôn Xuất Pháp Tùy* (`xianxia/nho-ngon-xuat-phap-tuy`)

2. **Ngự Thú Tông (`ngu_thu_tong`)** — Tài nguyên: *Thú Hồn* (tối đa 10) · Bảng màu: `lam_thu_thanh_moc` (`#102014 → #f0dc8c`)
   - Mọi module ghi rõ `meta.layers.casterParts`, `meta.layers.companionParts` và `meta.attachTo`.
   - `sect_nguthu_linh_tien` — *Linh Tiên Tam Thức* (`xianxia/nguthu-linh-tien`, `both`)
   - `sect_nguthu_phoc_sat` — *Phốc Sát* (`xianxia/nguthu-phoc-sat`, `companion`)
   - `sect_nguthu_thua_thu` — *Thừa Thú Độn* (`xianxia/nguthu-thua-thu`, `both`)
   - `sect_nguthu_ap_che` — *Áp Chế* (`xianxia/nguthu-ap-che`, `companion`)
   - `sect_nguthu_ho_chu` — *Linh Thú Hộ Chủ* (`xianxia/nguthu-ho-chu`, `both`)
   - `sect_nguthu_nhan_thu_hop_nhat` — *Nhân Thú Hợp Nhất* (`xianxia/nguthu-nhan-thu-hop-nhat`, `caster`)

3. **Khí Tông (`khi_tong`)** — Tài nguyên: *Khí Linh* (tối đa 10) · Bảng màu: `khi_linh_kim_son` (`#261408 → #ff6842`)
   - `sect_khi_phi_khuyen` — *Phi Khuyên* (`xianxia/khi-phi-khuyen`)
   - `sect_khi_phi_hoan` — *Phi Hoàn* (`xianxia/khi-phi-hoan`)
   - `sect_khi_ngu_khi_luu_quang` — *Ngự Khí Lưu Quang* (`xianxia/khi-ngu-khi-luu-quang`)
   - `sect_khi_khon_tien_thang` — *Khổn Tiên Thằng* (`xianxia/khi-khon-tien-thang`)
   - `sect_khi_tran_son_an` — *Trấn Sơn Ấn* (`xianxia/khi-tran-son-an`)
   - `sect_khi_ho_lo_tram_tien` — *Hồ Lô Trảm Tiên* (`xianxia/khi-ho-lo-tram-tien`)

- Cập nhật [`src/combat-sim.js`](src/combat-sim.js): thêm hook cơ chế nhẹ cho `sect_nho_chu_cam`, `sect_nho_ngon_xuat_phap_tuy`, `sect_nguthu_nhan_thu_hop_nhat`, `sect_khi_phi_hoan`.

### C. Trường `"field"` cho TOÀN BỘ 136 kỹ năng (`data/skills.json`)
- Bổ sung trường `"field"` (`label`, `shape`, `range`, `width`/`angle`/`radius`, `windup`, `hitTimes`, `statusDuration`, `pvp: { dmgMult, cooldown }`) cho cả **118 kỹ năng v2 cũ** và **18 kỹ năng Đợt 1 mới**.
- `hitTimes.length === combat.hits`, tăng đơn điệu, `hitTimes[0] >= windup`, `<= 2.5s`.
- Mọi trạng thái khống chế (`stunned`, `frozen`, `petrified`, `slowed`, `charmed`, `confused`, `sleep`, `armor_break`) giới hạn **`statusDuration <= 1.2s`**.
- Cân bằng `pvp.dmgMult` và `pvp.cooldown` cho chế độ PvP công bằng (máu & sát thương cơ bản ngang nhau, không nhân theo cảnh giới).
- Đo lại benchmark 2 lượt tách biệt (`pc_high` & `mobile_eco`) cho cả **136** kỹ năng.

### D. Sprite Linh Thú 4 hướng (`sprites/companions/`)
- Thêm [`src/companions/linh-thu.js`](src/companions/linh-thu.js) & [`tools/render-companions.mjs`](tools/render-companions.mjs).
- Xuất [`sprites/companions/linh-thu.png`](sprites/companions/linh-thu.png) (`528 × 192`, nền trong suốt, ô `48 × 48`, 4 hướng `down`, `up`, `right`, `left` × 4 trạng thái `idle` 2f, `run` 4f, `attack` 3f, `downed` 2f, viền pixel tối `#09060f`) và [`sprites/companions/linh-thu.json`](sprites/companions/linh-thu.json) kèm `anchor: [24, 42]` & `attachGuide`.

### E. Biểu tượng pixel `48 × 48` cho toàn bộ 136 kỹ năng (`icons/`)
- Thêm [`tools/render-icons.mjs`](tools/render-icons.mjs) tạo **136 file `icons/<id>.png`** (`48 × 48`, nền trong suốt, viền tối `#09060f`, góc trong suốt, rõ nét ở `44 px`, hơn 30 biểu tượng Tu Tiên riêng biệt).
- Tạo bảng tổng hợp kiểm tra [`previews/icons-sheet-dot1.png`](previews/icons-sheet-dot1.png) (36/36 ô).
- Icon được giữ dạng file PNG độc lập (không nhúng base64 vào HTML Studio) để giữ `dist/tu-tien-skill-studio.html < 2.5 MB`.

### F. Kiểm thử tự động & Bàn giao
- Nâng cấp [`tools/render-xianxia-previews.mjs`](tools/render-xianxia-previews.mjs): xuất đủ 28 ảnh preview + bảng 8 hướng [`previews/oblique-8dir-check.png`](previews/oblique-8dir-check.png).
- Nâng cấp [`tests/qa-suite.mjs`](tests/qa-suite.mjs): cập nhật mốc `13 / 11 / 136 / 28`, bổ sung **Section 7** kiểm chứng bảo toàn ID v2, schema `field`, `hitTimes`, trần CC `<= 1.2s`, 136 icon `48×48`, 28 hiệu ứng ở `floorK = 0.5` × 8 góc trong `160 × 170` + `duration <= 2.5s` + không cấp phát mảng mỗi khung hình + sprite Linh Thú.
- Thêm [`NOTICE.md`](NOTICE.md) ghi rõ nguồn gốc & giấy phép thương mại.
- Cập nhật `AI_HANDOFF.md`, `README.md`, `PROMPT_CHO_AI_GAME.txt`, `HANDOFF_MANIFEST.json`, `dist/tu-tien-skill-studio.html`.

---

## Lộ trình tiếp theo (chờ xác nhận)
- **Đợt 2:** Ngũ Độc Môn (`ngu_doc_mon`), Quỷ Tông (`quy_tong`), Hợp Hoan Tông (`hop_hoan_tong`) + sprite rắn Linh Xà & âm binh 4 hướng.
- **Đợt 3:** Khôi Lỗi Môn (`khoi_loi_mon`), Sát Thủ Lâu (`sat_thu_lau`) + sprite rối gỗ 4 hướng.
