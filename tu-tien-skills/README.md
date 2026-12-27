# Tu Tiên Skill System & PixelFX Studio (v2.1 — Đợt 1)

Gói thiết kế, dữ liệu chuẩn hóa, động cơ chiến đấu mẫu, **28 hiệu ứng Tu Tiên pixel-art chế tác riêng góc nhìn chéo (`floorK = 0.5`)**, **136 biểu tượng `48 × 48` PNG**, sprite **Linh Thú 4 hướng**, và Studio kiểm thử trực quan (PC & Mobile) cho **`TTPvP-pixel`**.

## Đọc gì trước?
1. **Lịch sử thay đổi v2.0 → v2.1 (Đợt 1):** [`CHANGELOG.md`](./CHANGELOG.md).
2. **Nguồn gốc & giấy phép thương mại:** [`NOTICE.md`](./NOTICE.md).
3. **Dành cho AI / Dev làm game:** [`AI_HANDOFF.md`](./AI_HANDOFF.md) — bản đồ file, JSON schema (`field` + `pvp`), giao thức góc nhìn chéo (`floorK`, `aim`, `tx`, `ty`, `noActor`), gắn sprite linh thú, và tối ưu PC/Mobile.
4. **Mở test trực quan ngay (không cần cài đặt):** [`dist/tu-tien-skill-studio.html`](./dist/tu-tien-skill-studio.html).
5. **Xem nhanh preview VFX, 8 hướng & icon:**
   - 28 hiệu ứng riêng: [`previews/`](./previews/)
   - Kiểm tra 8 hướng `floorK = 0.5` (`160 × 170`): [`previews/oblique-8dir-check.png`](./previews/oblique-8dir-check.png)
   - Bảng mẫu icon Đợt 1: [`previews/icons-sheet-dot1.png`](./previews/icons-sheet-dot1.png)
   - Sprite Linh Thú 4 hướng × 4 trạng thái: [`sprites/companions/linh-thu.png`](./sprites/companions/linh-thu.png) (+ `.json`)
6. **Prompt bàn giao cho AI khác:** [`PROMPT_CHO_AI_GAME.txt`](./PROMPT_CHO_AI_GAME.txt).

## Tổng quan nội dung (v2.1 — Đợt 1)
- **136 kỹ năng chuẩn hóa (`data/skills.json`):** 11 Đại Tông Môn × 6 ô (`66`), 10 Vũ Khí × 4 bậc (`40`), 12 Bí Pháp / Cấm Thuật, 2 Kỹ Năng Cảnh Giới, **16 Kỹ Năng Chung PVTK**. Mọi kỹ năng đều có trường **`"field"`** (`label`, `shape`, `range`, `width`/`angle`/`radius`, `windup`, `hitTimes`, `statusDuration <= 1.2s` với khống chế, `pvp`).
- **3 Đại Phái mới Đợt 1 (+18 kỹ năng, +18 VFX riêng, +3 bảng màu):**
  - **Nho Môn (`nho_mon`)** — *Chính Khí* (10), bảng màu `nho_gia_mac_ngoc`.
  - **Ngự Thú Tông (`ngu_thu_tong`)** — *Thú Hồn* (10), bảng màu `lam_thu_thanh_moc`, kèm sprite *Thanh Mộc Linh Báo* 4 hướng.
  - **Khí Tông (`khi_tong`)** — *Khí Linh* (10), bảng màu `khi_linh_kim_son`.
- **28 hiệu ứng Tu Tiên pixel-art chế tác riêng (`src/fx-xianxia/`):** 10 v2 đã nâng cấp góc nghiêng + vẽ lại 8 hướng (ưu tiên `kiem-khi-hoa-long`, `thuy-mac-kiem-vu`, `tien-am-lien-hoa`, `phap-thien-tuong-dia`) + 18 VFX Đợt 1 mới. **0 Sci-Fi VFX**, nằm gọn trong `160 × 170` px khi `noActor: true`, `duration <= 2.5s`, tách lớp `drawBack`/`draw`, không cấp phát mảng mỗi khung hình.
- **136 biểu tượng `48 × 48` PNG nền trong suốt (`icons/<id>.png`)** — viền pixel tối `#09060f`, rõ nét ở `44 px` (giữ file độc lập, không nhúng base64 vào Studio HTML).

## Lệnh chạy kiểm thử & xuất lại tài nguyên (Node.js >= 20, 0 npm dependencies)
Đặt repo MIT [`patch-gg/pixelfx`](https://github.com/patch-gg/pixelfx) cạnh thư mục này tại `../pixelfx`:

```bash
git clone --depth 1 https://github.com/patch-gg/pixelfx.git ../pixelfx
node tools/render-companions.mjs         # Xuất sprites/companions/linh-thu.png + .json
node tools/render-icons.mjs              # Xuất 136 icon 48×48 + icons-sheet-dot1.png
node tools/render-xianxia-previews.mjs   # Xuất 28 preview PNG + oblique-8dir-check.png
node tools/build-studio.mjs              # Build dist/tu-tien-skill-studio.html (<2.5 MB)
node tests/qa-suite.mjs                  # Chạy toàn bộ kiểm thử QA v2.1
```
