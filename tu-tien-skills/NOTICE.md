# NOTICE — Nguồn gốc & Giấy phép thương mại (`tu-tien-skills`)

Tài liệu này liệt kê toàn bộ mã nguồn, thư viện và tài nguyên hình ảnh được sử dụng trong gói `tu-tien-skills` (v2.1 — Đợt 1) để đảm bảo an toàn sử dụng thương mại trong **`TTPvP-pixel`**.

---

## 1. Tài nguyên tự tạo 100% (Original Procedural Creations)
Toàn bộ các thành phần dưới đây được viết mới hoàn toàn bằng thuật toán (procedural) cho dự án này, **không sao chép hình ảnh, âm thanh hay mã nguồn từ bất kỳ game nào khác**:

- `data/*.json` — hệ thống cảnh giới, phẩm cấp, ngũ hành, bảng màu, tông môn (11 phái), vũ khí (10 loại × 4 bậc), 136 kỹ năng kèm trường `field` & cân bằng PvP.
- `src/fx-xianxia/*.js` (28 hiệu ứng `xianxia/*` + `_xianxia-lib.js`) — hiệu ứng pixel art Tu Tiên phương Đông góc nhìn chéo (`floorK`, `aim`, `tx`, `ty`, `noActor`).
- `src/companions/linh-thu.js` & `sprites/companions/linh-thu.png` / `.json` — sprite *Thanh Mộc Linh Báo* 4 hướng × 4 trạng thái (`528 × 192`, `48 × 48`/khung).
- `icons/*.png` (136 file `48 × 48` PNG) & `tools/render-icons.mjs` — biểu tượng kỹ năng pixel art tự tạo.
- `previews/*.png`, `src/combat-sim.js`, `src/perf-config.js`, `src/xianxia-fx.js`, `src/studio-app.js`, `tools/*.mjs`, `tests/qa-suite.mjs`.

**Quyền sử dụng:** Cho phép chỉnh sửa, phân phối và sử dụng thương mại không giới hạn trong dự án game của chủ sở hữu (`TTPvP-pixel`).

---

## 2. Thư viện bên thứ ba có giấy phép thương mại (MIT License)

### `patch-gg/pixelfx`
- **Nguồn:** https://github.com/patch-gg/pixelfx
- **Commit tham chiếu:** `5294518ce7c72e48b6100a744596e0acf57f2826` (chỉ đọc, không sửa đổi mã gốc)
- **Giấy phép:** **MIT License** (cho phép sử dụng, chỉnh sửa và phân phối thương mại kèm ghi nhận bản quyền).
- **Thành phần sử dụng:**
  - Lõi vẽ khung hình pixel (`src/core/*`: `createFrame`, `clearFrame`, `createAct`, `createFx`, `chain`, `composite`, `Particles`, `Bits`, `Lights`, `band`, `flare`, `crystal`, `backdrop`, ...).
  - Các hiệu ứng procedural không thuộc sci-fi được tham chiếu trong `data/skills.json`, `data/elements.json`, `data/realms.json` (đã thay toàn bộ bảng màu sang thẩm mỹ Tu Tiên).
  - Bộ mã hóa PNG không phụ thuộc (`tools/lib/png.mjs` -> `encodePNG`) dùng trong các script xuất icon, sprite và ảnh preview.

### Tailwind CSS (chỉ dùng trong file xem thử độc lập `dist/tu-tien-skill-studio.html`)
- **Giấy phép:** **MIT License** (https://tailwindcss.com/)
- **Ghi chú:** Chỉ nạp qua URL dev CDN được cho phép trong `dist/tu-tien-skill-studio.html` để xem thử UI Studio; **engine game `TTPvP-pixel` không phụ thuộc vào Tailwind hay file HTML này**.

---

## 3. Cam kết không vi phạm bản quyền
- Không chứa sprite, texture, icon, âm thanh hay mã nguồn trích xuất từ bất kỳ trò chơi thương mại nào (Phong Vân Truyền Kỳ, Tru Tiên, v.v.). Tên gọi công pháp/tông môn theo thể loại Tu Tiên phương Đông đại chúng (Hán-Việt) và thiết kế cơ chế tự xây dựng.
