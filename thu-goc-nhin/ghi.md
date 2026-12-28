# Thử góc nhìn chếch trên & quy ước chuyển động / VFX

Thư mục này chứa 2 cảnh thử (`Cụm giếng` và `Ruộng bậc thang 3 lớp`) cùng bản phân khung `Xuyên Vân Kiếm` để Khang duyệt hướng nhìn trước khi triển khai rộng. **Chưa sửa bất kỳ tệp nào đang có trong kho, chưa viết mã game.**

---

## 1. Danh sách tệp trong `thu-goc-nhin/`

| Tệp | Kích thước | Nội dung |
|---|---|---|
| `1-cum-gieng-goc-nhin-moi.png` | `860 × 540` | Cụm giếng vẽ lại theo góc nhìn chếch trên (~52°), ghép trực tiếp lên nền gốc `gieng-nen-khong-vat.png`, giữ nguyên vị trí chân và bầu chặn `va` từ `gieng.json`. |
| `1b-so-sanh-cu-moi.png` | `1732 × 584` | Đặt cạnh nhau 1:1 giữa `gieng-goc.png` (cũ) và `1-cum-gieng-goc-nhin-moi.png` (mới) để đối chiếu độ mở không gian, chiều cao nhân vật và hình khối. |
| `2-ruong-bac-thang-3-lop.png` | `860 × 540` | Phác cảnh Ruộng bậc thang 3 lớp độ sâu (bờ xa tương phản thấp có sương nhẹ, nền giao chiến đất khô / ruộng ướt rõ nét, lúa sát máy rìa dưới), tán cây che người mờ ~38% alpha, cảnh báo đỏ sắc nét không phủ sương. |
| `3-xuyen-van-kiem-vfx.png` | `860 × 540` | 4 khung chính của `Xuyên Vân Kiếm` (Lấy đà · Gom sáng mũi kiếm · Lao & Vệt kiếm · Trúng) kèm khung đối chiếu **Trượt** (bỏ hẳn chớp va chạm & tia lửa). |
| `ghi.md` | — | Bản ghi thông số tỷ lệ, hạng mục dùng lại / vẽ lại và ước lượng số lượng hình toàn game. |

---

## 2. Thông số góc nhìn mới & tỷ lệ nhân vật

- **Nền đất 2:1 giữ nguyên tuyệt đối:** Không đổi lưới chiếu `x = u - v`, `y = (u + v) / 2`, không đổi `gieng-nen-khong-vat.png`, giữ nguyên tọa độ chân (`người chơi: [510, 335]`, `Lục Tiểu Mãn: [95, 343]`) và toàn bộ bầu chặn `va` trong `gieng.json`.
- **Chiều cao nhân vật mới:** **`84 px`** (giảm từ `~105 px` ở bản gốc → tỷ lệ **`0.80×`**).
  - Thân gọn lại theo góc nhìn từ trên xuống (~50–55°), mở rõ đỉnh đầu/búi tóc đón nắng và bề ngang vai, lộ rõ phần nền phía sau chân.
  - **Tỷ lệ cửa nhà tương ứng:** **`~114 px`** (`1.35×` chiều cao người) để nhân vật bước qua cửa tự nhiên mà mái nhà không choán hết nền sân.
- **Vật thể tĩnh (giếng, ghế đá, bụi cây, biển chỉ đường):**
  - Miệng giếng và mặt ghế đá mở rộng theo elip 2:1, cột chống mái giếng và chân ghế rút ngắn, phần mặt trên chiếm tỷ lệ lớn hơn mặt đứng.
  - **Bóng đổ tách riêng:** Không vẽ dính vào sprite vật thể hay nền; đổ chéo xuống-trái theo hướng nắng góc trên-phải để giữ nguyên hệ thống đổ bóng theo giờ của game.

---

## 3. Hạng mục dùng lại 100% vs. Phải vẽ lại / vẽ thêm

### Dùng lại 100% (không cần sửa)
1. **Toàn bộ mặt nền 2:1** (sân lát đá, đường đất, thảm cỏ, mặt nước ruộng, bản đồ nhỏ).
2. **Dữ liệu va chạm & sắp lớp:** bầu chặn `va`, điểm gốc `chan_y`, logic đánh trúng / tầm kỹ năng, tọa độ đặt vật và NPC.
3. **Hệ thống đổ bóng động theo giờ** (chỉ tái dùng lớp bóng tách riêng dưới chân vật/người).
4. **Toàn bộ giao diện & biểu tượng:** 336 sách chiêu thức (`dot-1` đến `dot-4`), 55 biểu tượng túi đồ (`icon-tui` / `icon-tui-sua`), khung thoại, chân dung đối thoại, thanh máu/khí.

### Phải vẽ lại / vẽ thêm
1. **Vật thể đứng có chiều cao trên bản đồ (Làng & Ruộng):** giếng, ghế đá, nhà cửa/mái ngói, cây lớn, biển chỉ đường, cột đá, bụi cây — cần vẽ lại theo góc chếch trên (~52°), mở mặt mái/mặt trên và rút ngắn mặt đứng.
2. **Nhân vật & quái trên sân chơi (in-world sprites):** vẽ lại theo chuẩn cao **`84 px`** (góc nhìn chếch trên thấy rõ đỉnh đầu và vai).
3. **Lớp độ sâu & hiệu ứng môi trường cho Ruộng bậc thang (vẽ thêm):**
   - Lớp 1 (`Bờ xa`): dải nền xa ít tương phản + sương nhẹ.
   - Lớp 3 (`Lúa sát máy`): cụm lúa rìa dưới đậm & nét hơn, mở trống giữa sân.
   - Tán cây che người có lớp tách riêng để hạ độ đục (~38% alpha) khi nhân vật đi phía sau.
   - Hạt tương tác mặt nền: bụi đất khô khi lướt; bùn bắn + gợn sóng elip 2:1 khi lợn rừng húc / chạy trên ruộng ướt.
4. **VFX chiêu thức (`Xuyên Vân Kiếm` làm chuẩn mẫu):**
   - Giữ khung thời gian hiện tại, không rung màn.
   - Tối ưu nhẹ máy: gom sáng gọn tại mũi kiếm (≤ 4 tia hội tụ), vệt kiếm tắt trước nhịp đâm kế, **chỉ chớp lóe mạnh nhất + 4–5 tia lửa khi TRÚNG**, **TRƯỢT bỏ hẳn chớp và tia lửa**.

---

## 4. Ước lượng số lượng hình nếu áp dụng toàn bộ

Dựa trên kiểm kê thực tế tài nguyên hiện có trong kho (`map/trung-chau/choi`: 303 tệp; `nhan-vat/dong-tac`: 48 khung/môn phái; `nhan-vat/npc-danh`: 24–36 khung/loại; `nhan-vat/khuong-bach-nien`: 27–30 khung/biến thể):

| Khu vực / Nhóm | Phạm vi chi tiết | Số lượng hình ước tính | Ghi chú tối ưu |
|---|---|---:|---|
| **1. Làng** | Giếng, ghế đá, biển chỉ đường, đèn lồng, hàng rào, bụi cây, cây to (tách thân + tán mờ), 4–6 mẫu nhà mái ngói + cổng làng | **~30 – 40 hình** | Tái dùng theo cụm (modular): 1 mẫu ghế/cây/bụi xoay lật cho cả làng; nền đất 2:1 giữ 100%. |
| **2. Ruộng bậc thang** | 3–4 dải bờ xa (Lớp 1), 6–8 cụm bờ thửa/cầu gỗ/cây ven bờ (tách tán mờ), 4–6 cụm lúa sát máy (Lớp 3), 2 bộ hạt mặt nền (bụi khô + bùn/gợn nước 2:1) | **~20 – 25 hình** | Có thể ghép lặp ngang (tileable) cho bờ xa và lúa sát máy để nhẹ bộ nhớ trên điện thoại. |
| **3. Nhân vật chính (3 môn phái)** | Kiếm Tông, Nho Môn, Đan Tông — mỗi phái 48 khung động tác (đứng, đi, lướt, đánh thường, tuyệt kỹ) ở chuẩn `84 px` | **~144 khung** (`48 × 3`) | Có thể lật ngang trái/phải tự động để giảm 35–40% số khung cần vẽ tay thực tế. |
| **4. NPC chiến đấu & Quái** | 6 nhóm hiện có (`su-huynh`, `su-huynh-bac`, `kiem-linh` 3 loại, `ho-ve-dao` — 24–36 khung/con) + lợn rừng/quái ruộng (~24 khung) | **~180 – 210 khung** | Nhiều biến thể (vd. 3 Kiếm Linh, 2 Sư Huynh) dùng chung khung dáng, chỉ đổi bảng màu & vũ khí → thực vẽ còn **~90 – 110 khung gốc**. |
| **5. NPC làng & Khương Bách Niên** | NPC đứng/đi làng (Lục Tiểu Mãn, dân làng, thương nhân: 8–12 khung/người × ~6 người) + Khương Bách Niên (30 khung gốc, đổi màu cho 4 biến thể còn lại) | **~80 – 100 khung** | Khương Bách Niên vẽ 1 bộ khung chính + đổi màu áo cho các trạng thái. |
| **Tổng cộng toàn đợt (nếu làm đủ)** | **Làng + Ruộng bậc thang + Toàn bộ Nhân vật & Quái** | **~450 – 520 hình** *(thực vẽ sau khi dùng chung dáng & lật hướng: ~300 – 350 hình)* | Nên chia làm 3 đợt nhỏ: **Đợt A (Làng + Ruộng: ~55 hình)** → **Đợt B (3 phái chính + Lợn rừng: ~170 khung)** → **Đợt C (NPC & Quái còn lại)**. |

---

*Dừng tại 2 cảnh thử này chờ Khang duyệt góc nhìn, tỷ lệ `84 px`, và quy ước VFX `Xuyên Vân Kiếm` trước khi làm tiếp.*
