# Tu Tiên Skill System & PixelFX Studio (v2.0)

Gói thiết kế, dữ liệu chuẩn hóa, động cơ chiến đấu mẫu, 10 hiệu ứng Tu Tiên pixel-art chế tác riêng và Studio kiểm thử trực quan (PC & Mobile) cho game Tu Tiên.

## Đọc gì trước?
1. **Dành cho AI / Dev làm game:** Đọc [`AI_HANDOFF.md`](./AI_HANDOFF.md) trước tiên — chứa đầy đủ bản đồ file, JSON schema thực tế, công thức chiến đấu, quy tắc tối ưu PC/Mobile và hướng dẫn tích hợp.
2. **Tài liệu thiết kế game chi tiết:** Xem [`docs/MASTER_SPEC.md`](./docs/MASTER_SPEC.md).
3. **Mở test trực quan ngay (không cần cài đặt):** Mở trực tiếp file [`dist/tu-tien-skill-studio.html`](./dist/tu-tien-skill-studio.html) trên trình duyệt PC hoặc điện thoại.
4. **Xem nhanh 10 hiệu ứng Tu Tiên mới:** Mở các ảnh PNG trong [`previews/`](./previews/).
5. **Prompt bàn giao cho AI khác:** Copy nội dung trong [`PROMPT_CHO_AI_GAME.txt`](./PROMPT_CHO_AI_GAME.txt).

## Tổng quan nội dung (v2.0)
- **118 kỹ năng chuẩn hóa (`data/skills.json`):** 8 Đại Tông Môn × 6 ô (`48`), 10 Vũ Khí × 4 bậc (`40`), 12 Bí Pháp / Cấm Thuật Risk–Reward, 2 Kỹ Năng Cảnh Giới / Độ Kiếp, **16 Kỹ Năng Chung phong cách Phong Vân Truyền Kỳ** (`8` Chủ Động · `4` Tự Động · `4` Bị Động + `Xuất Thủ`).
- **10 hiệu ứng Tu Tiên pixel-art chế tác riêng (`src/fx-xianxia/`):** Vạn Kiếm Quy Tông, Kiếm Khí Hóa Long, Phi Kiếm Hộ Thân, Bát Quái Đạo Phù, Như Lai Thần Chưởng, Hỗn Độn Chung, Quỷ Vương Huyết Sát, Tiên Âm Liên Hoa, Thủy Mặc Kiếm Vũ, Pháp Thiên Tượng Địa. **0 hiệu ứng Sci-Fi.**
- **Tối ưu PC & Mobile (`src/perf-config.js`):** 3 cấu hình tự nhận diện (`mobile_eco` 30fps, `mobile_balanced` 45fps, `pc_high` 60fps), phân loại `32 live_procedural | 86 prebake_atlas`.

## Lệnh chạy kiểm thử & build lại (Node.js >= 20, 0 npm dependencies)
Yêu cầu đặt repo MIT [`patch-gg/pixelfx`](https://github.com/patch-gg/pixelfx) ở thư mục anh em `../pixelfx`:

```bash
git clone --depth 1 https://github.com/patch-gg/pixelfx.git ../pixelfx
node tools/render-xianxia-previews.mjs   # Render lại 10 preview PNG
node tools/build-studio.mjs              # Build lại dist/tu-tien-skill-studio.html
node tests/qa-suite.mjs                  # Chạy 46 kiểm thử QA tự động
```
