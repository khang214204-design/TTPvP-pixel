# Hệ Thống Kỹ Năng Game Tu Tiên — Tài Liệu Thiết Kế Tổng Thể (Master Skill Spec)

> [!NOTE]
> Tài liệu này tổng hợp tinh hoa từ các tựa game & tiểu thuyết Tu Tiên hàng đầu (**Quỷ Cốc Bát Hoang / Tale of Immortal**, **Mịch Trường Sinh**, **Amazing Cultivation Simulator**, **Thái Ngô Quyển Trục**, cùng các tác phẩm **Phàm Nhân Tu Tiên**, **Tru Tiên**, **Già Thiên**, **Tiên Nghịch**) và ánh xạ trực tiếp sang bộ công cụ VFX **pixelfx** (244 hiệu ứng procedural pixel art + hệ diễn xuất `act` & `chain`).

---

## 1. Tinh Hoa Tham Khảo & Những Điểm Thường Thiếu Khi Làm Hệ Thống Skill Tu Tiên

| Nguồn tham khảo | Cơ chế đắt giá cần học | Áp dụng vào thiết kế này |
|---|---|---|
| **Quỷ Cốc Bát Hoang** *(Tale of Immortal)* | 12 hệ (6 Vũ khí + 6 Linh căn) × 4 ô kỹ năng chủ động (**Võ/Linh Kỹ – Tuyệt Kỹ – Thân Pháp – Thần Thông**) + **Tâm Pháp** nội tại có dòng biến đổi cơ chế (từ điều/affix) & **Nghịch Thiên Cải Mệnh**. | Tách rõ 6 ô kỹ năng, mỗi hệ có **tài nguyên tích lũy riêng** (Kiếm Ý, Đao Thế, Hỏa Chủng, Độc Cổ...) để LMB nuôi RMB và mở khóa Thần Thông. |
| **Mịch Trường Sinh** *(MiChangSheng)* | Hệ thống **Ngũ Hành Tương Sinh – Tương Khắc** trực tiếp trong chiến đấu, phân rõ **Công Pháp (Nội Công)** vs **Thần Thông (Chủ Động)** và 5 đại tông môn đặc sắc (Kiếm – Hỏa/Đan – Tinh/Trận – Kim/Khí – Mộc/Độc). | Xây dựng bảng Phản Ứng Ngũ Hành + 5 Dị Linh Căn và tách biệt rõ **Tâm Pháp** (bị động định hình lối chơi) với **Chiêu Thức**. |
| **Amazing Cultivation Simulator** | Phân nhánh 3 đại đạo tu luyện: **Tiên Đạo** (Pháp bảo/Ngự kiếm/Phù/Trận), **Thể Đạo** (Luyện nhục thân/Bí thể), **Thần Đạo** (Thần thức/Tín ngưỡng/Pháp tướng) + **Độ Kiếp Thiên Lôi**. | Bổ sung đầy đủ Thể Tu, Thần Thức, Pháp Bảo Bản Mệnh, Phù-Trận và cơ chế **Kỹ năng mở khóa theo Cảnh Giới**. |
| **Phàm Nhân Tu Tiên / Tru Tiên / Già Thiên / Tiên Nghịch** | Tính **sinh tử & đánh đổi** của Tu Tiên giới: Bí thuật độn tẩu (Huyết Ảnh Độn, Lôi Độn, Súc Địa Thành Thốn), Cấm thuật đốt tinh huyết/thọ nguyên (Cửu Bí, Pháp Thiên Tượng Địa, Nguyên Anh Xuất Khiếu, Bạo Đan), Trận pháp & Phù lục cứu mạng. | Thiết kế riêng **Lưới Bí Pháp & Cấm Thuật (Risk–Reward)** không chỉ tăng sát thương mà còn bẻ gãy quy tắc trận đấu nhưng kèm cái giá thật. |

> [!IMPORTANT]
> **5 yếu tố hay bị thiếu nhất trong game Tu Tiên indie (đã bổ sung đầy đủ bên dưới):**
> 1. **Cảm giác "lên Cảnh giới = đổi chất lối chơi"**: Không chỉ nhân ×2 sát thương — Trúc Cơ mới bay ngự kiếm, Kim Đan mới có Bản Mệnh Pháp Bảo & Dị Tượng, Nguyên Anh mới có Nguyên Anh Xuất Khiếu & Thuấn Di, Hóa Thần mới mở Đạo Vực & Pháp Tướng.
> 2. **Tài nguyên riêng của từng lưu phái (Class Resource)**: Tránh việc mọi phái đều chỉ đứng spam mana (Linh Lực).
> 3. **Hợp kích / Phản ứng Linh Căn**: Cho phép người chơi phối **Vũ khí + Linh căn** (ví dụ: *Hỏa Kiếm*, *Lôi Thương*, *Băng Trận*, *Huyết Đao*).
> 4. **Thân Pháp & Độn Thuật thực dụng**: Chạy trốn, né đòn, phá vây, cướp tiên cơ — bản sắc cốt lõi của tu sĩ.
> 5. **Nhịp đánh có "trọng lượng" (Juice)**: Gắn chặt `wind-up` (tụ lực/kết ấn), `hit-stop` (đóng băng khung hình 0.03–0.20s), `shake` (rung màn hình) và 2 lớp `drawBack`/`drawFront` của `pixelfx`.

---

## 2. Kiến Trúc 6 Ô Kỹ Năng & Vòng Lặp Chiến Đấu

```mermaid
flowchart LR
    TP["Tâm Pháp & Công Pháp (Nội Tại / Affix)"] --> LMB["Ô 1: Võ Kỹ / Linh Kỹ (LMB - Đánh thường)"]
    LMB -->|"Tích tài nguyên phái (Kiếm Ý / Hỏa Chủng / Sát Khí...)"| RMB["Ô 2: Tuyệt Kỹ (RMB - Bùng nổ / Khống chế)"]
    RMB -->|"Kích hoạt điều kiện Thần Thông"| ULT["Ô 4: Thần Thông Trấn Phái (R - Ultimate)"]
    DODGE["Ô 3: Thân Pháp / Độn Thuật (Space/Shift)"] -->|"Tạo vị trí / Tàn ảnh / Phá chiêu"| LMB
    ART["Ô 5: Bản Mệnh Pháp Bảo (F - Hộ thân / Độc lập)"] -->|"Hỗ trợ / Triệu hồi / Chắn đòn"| RMB
    FORB["Ô 6: Bí Pháp & Cấm Thuật (Q - Đánh đổi sinh tử)"] -->|"Đốt Huyết / Linh Lực / Thọ Nguyên"| ULT
```

| Ô kỹ năng | Phím gợi ý | Vai trò trong Combat | Nguồn học | Mở khóa từ Cảnh giới |
|---|---|---|---|---|
| **Ô 1 — Võ Kỹ / Linh Kỹ** | `LMB` | Đòn đánh chính (combo 2–3 nhịp), tiêu hao thấp/0, **tích tầng tài nguyên riêng** của vũ khí hoặc linh căn. | Tông môn, Phường thị, Bí cảnh | **Luyện Khí** |
| **Ô 2 — Tuyệt Kỹ** | `RMB` | Chiêu tiêu hao tầng tài nguyên hoặc Linh Lực để gây bạo phát, khống chế, gọi kiếm trận nhỏ, phá giáp. | Tông môn, Tàng Kinh Các | **Luyện Khí hậu kỳ / Trúc Cơ** |
| **Ô 3 — Thân Pháp / Độn Thuật** | `Space` / `Shift` | Lướt, bay ngự kiếm, thuấn di, tàn ảnh, vô địch khung ngắn (i-frame), hóa huyết độn. | Tông môn, Di tích cổ tu | **Luyện Khí** (khinh công) → **Trúc Cơ** (độn thuật) |
| **Ô 4 — Thần Thông Trấn Phái** | `R` | Tuyệt học xoay chuyển cục diện, cần **đủ điều kiện kích hoạt** (vd: 5 tầng Kiếm Ý, 3 ấn Ngũ Hành, hoặc dưới 40% HP). | Chân truyền Tông môn, Ngộ Đạo | **Kim Đan** (sơ cấp) → **Hóa Thần** (Đạo Vực) |
| **Ô 5 — Bản Mệnh Pháp Bảo** | `F` | Pháp bảo tế luyện cùng tu sĩ (Phi Kiếm, Luyện Yêu Hồ, Hỗn Nguyên Chung, Trận Bàn...), có thể tấn công tự động hoặc kích hoạt kỹ năng chủ động. | Luyện Khí / Đấu giá / Kỳ ngộ | **Trúc Cơ** (Pháp khí) → **Kim Đan** (Bản Mệnh) |
| **Ô 6 — Công Pháp & Bí Pháp** | Bị động + `Q` | **Công Pháp (Tâm Pháp)**: định hình chỉ số, Ngũ Hành, tốc độ tu luyện, biến đổi chiêu Ô 1–4. **Bí Pháp / Cấm Thuật (`Q`)**: bộc phát vượt cấp nhưng chịu phản phệ. | Truyền thừa, Cấm địa, Ma/Thần đạo | **Luyện Khí** (Tâm Pháp) → **Trúc Cơ+** (Bí Pháp) |

---

## 3. Lưới 1: Cảnh Giới × Phẩm Cấp × Quy Mô Kỹ Năng & VFX

### 3.1. Hệ Thống 6 Phẩm Cấp Công Pháp / Kỹ Năng (Từ Thấp → Cao)

| Bậc | Phẩm Cấp | Màu hiếm | Tầng tu luyện | Đặc điểm cơ chế | Quy mô VFX & `pixelfx` |
|---|---|---|---|---|---|
| **Bậc 1** | **Phàm Phẩm** *(Hạ–Thượng)* | Trắng / Xám | 1–3 tầng | Chỉ có sát thương cơ bản, không có hiệu ứng phụ. | Canvas nhỏ `64–112px`, 1 lớp màu, `hit-stop` 0.03s. |
| **Bậc 2** | **Hoàng Giai** *(Hạ–Thượng)* | Lục | 1–5 tầng | Có 1 hiệu ứng cơ bản (đẩy lùi, thiêu đốt nhẹ, làm chậm) + bắt đầu tích tài nguyên phái. | Canvas `96–160px`, thêm tia lửa/bụi (`SPARK`, `DUST`), `hit-stop` 0.05–0.08s. |
| **Bậc 3** | **Huyền Giai** *(Hạ–Thượng)* | Lam | 1–7 tầng | Có **chuỗi biến chiêu** (2–3 nhịp), bắt đầu gắn **Hành vi diễn xuất (`act`)** hoàn chỉnh và tương tác Ngũ Hành. | Canvas `136–224px`, 2 lớp `drawBack`/`draw`, ánh sáng sàn, `hit-stop` 0.08–0.12s. |
| **Bậc 4** | **Địa Giai** *(Hạ–Thượng)* | Tím | 1–9 tầng | Có **Từ Điều (Affix)** thay đổi hình thái chiêu (vd: 1 tia kiếm → 5 tia kiếm truy đuổi; nổ xong để lại vùng lửa). | Canvas `200–288px`, `chain()` ghép 2–3 hiệu ứng, rung màn hình `amp: 2`, `hit-stop` 0.12–0.15s. |
| **Bậc 5** | **Thiên Giai** *(Hạ–Thượng)* | Cam / Vàng | 1–10 tầng | Có **Dị Tượng / Trận Pháp / Đạo Ý**, ảnh hưởng diện rộng, làm tối khung cảnh khi ra chiêu. | Canvas `260–360px`, `chain()` 3–4 hiệu ứng + `impacts/impact-frame`, `amp: 3`, `hit-stop` 0.16–0.18s. |
| **Bậc 6** | **Tiên Giai / Hồng Mông** | Đỏ Huyết / Ngũ Sắc | Viên Mãn | **Pháp Tắc Thiên Địa** (ngưng đọng thời gian, cắt không gian, nghịch chuyển sinh tử, Pháp Thiên Tượng Địa). | Toàn màn `320–480px`, đổi bầu trời (`weather/*`), `arcane/time-stop`, `explosions/nuke`, `hit-stop` 0.20s. |

### 3.2. Lưới Mở Khóa Năng Lực Theo 8 Đại Cảnh Giới Tu Tiên

| Cảnh giới | Phẩm skill tương xứng | Cơ chế Đột phá & Kỹ năng Đặc hữu Mở khóa | Hậu quả / Dị tượng khi Đột phá (VFX `pixelfx`) |
|---|---|---|---|
| **0. Phàm Nhân / Luyện Thể sơ** | Phàm Phẩm | Quyền cước, binh khí phàm tục, chưa có Linh Lực (chỉ dùng Thể Lực). | `melee/sword-slash`, `impacts/hit-spark` |
| **1. Luyện Khí** *(Tầng 1–9)* | Phàm → Hoàng Giai | Khai mở Đan Điền (có **Linh Lực**), học **Ô 1 Võ/Linh Kỹ**, **Khinh công**, dùng **Phù Lục hạ phẩm**, Ngự Vật tầm gần. | `holy/heal` + `arcane/mana-burst` (dải màu Linh Khí) |
| **2. Trúc Cơ** *(Sơ–Trung–Hậu–Viên Mãn)* | Hoàng → Huyền Giai | Hóa khí thành dịch, mở **Ô 2 Tuyệt Kỹ**, **Ngự Kiếm Phi Hành**, **Hộ Thể Linh Quang** (khiên linh lực), **Bí Pháp cấp 1**, dùng **Pháp Khí/Trận Bàn**. | `ui/level-up` + `holy/divine-shield` + `arcane/rune-circle` |
| **3. Kim Đan / Kết Đan** | Huyền → Địa Giai | Ngưng tụ **Kim Đan** (tăng mạnh nội tại theo phẩm Đan Nhất–Cửu Phẩm), mở **Ô 4 Thần Thông sơ cấp**, **Ô 5 Bản Mệnh Pháp Bảo**, **Kiếm Ý / Đao Ý**, có thể dùng cấm thuật **Bạo Đan**. | `holy/sunburst` + `fire/fire-ring` + `lightning/charge-up` |
| **4. Nguyên Anh** | Địa → Thiên Giai | Phá Đan thành Anh, mở **Thuấn Di (Độn Không)**, **Thần Thức hóa thực thể**, **Nguyên Anh Xuất Khiếu** (chết vẫn giữ Nguyên Anh bỏ trốn/tái sinh 1 lần), **Sơ cấp Lĩnh Vực**. | `spawn/soul-rise` + `arcane/blink-out` + `arcane/blink-in` |
| **5. Hóa Thần** | Thiên Giai | Dung hợp Thiên Địa Linh Khí, mở **Đạo Vực (Domain)** thay đổi toàn bản đồ chiến đấu, triệu hồi **Pháp Tướng sơ hình**, miễn nhiễm khống chế cấp thấp. | `weather/aurora` / `weather/storm` + `holy/holy-pillar` |
| **6. Luyện Hư / Hợp Thể** | Thiên Giai thượng → Chuẩn Tiên | **Pháp Thiên Tượng Địa** (hóa thân khổng lồ), **Không Gian Liệt Phùng** (xé không gian), điều khiển nhiều Pháp Bảo cùng lúc như Vạn Kiếm Quy Tông thực thụ. | `shadow/black-hole` + `transitions/slash-wipe` + `arcane/portal` |
| **7. Đại Thừa / Độ Kiếp** | Tiên Giai | Nắm giữ **Pháp Tắc** (Thời Gian, Nhân Quả, Sinh Tử, Hủy Diệt). Phải vượt **Cửu Trọng Thiên Kiếp** (chuỗi `lightning/storm-cloud` + `lightning/lightning-strike` liên hoàn) để **Phi Thăng**. | `arcane/time-stop` + `moves/lightning-call` + `holy/resurrection` |

---

## 4. Lưới 2: Hệ Thống Toàn Phái (8 Đại Tông Môn × 6 Ô Bộ Skill)

Mỗi phái được thiết kế với **Bản sắc chiến đấu**, **Tài nguyên riêng**, **Linh Căn ưu thế** và đủ **6 ô kỹ năng** để không phái nào trùng lối chơi.

| Đại Phái / Tông Môn | Vai trò & Tài nguyên riêng | Ô 1: Võ/Linh Kỹ (`LMB`) | Ô 2: Tuyệt Kỹ (`RMB`) | Ô 3: Thân Pháp (`Space`) | Ô 4: Thần Thông (`R`) | Ô 5: Bản Mệnh Pháp Bảo (`F`) | Ô 6: Tâm Pháp & Bí Pháp (`Q`) |
|---|---|---|---|---|---|---|---|
| **1. Thái Huyền Kiếm Tông** *(Kiếm Tu — Kim/Phong/Lôi)* | DPS tốc độ cao, bạo kích. **Tài nguyên: Kiếm Ý** (0–10 tầng). | **Thanh Nguyên Kiếm Khí**: chém 3 nhịp phóng kiếm khí xuyên mục tiêu, tích Kiếm Ý. | **Kiếm Ảnh Phân Quang**: tiêu Kiếm Ý bắn loạt phi kiếm truy đuổi + tạo vòng kiếm xoay quanh thân. | **Ngự Kiếm Độn / Nhân Kiếm Hợp Nhất**: hóa tia kiếm quang lướt xuyên địch, để lại tàn ảnh chém nối. | **Vạn Kiếm Quy Tông / Tru Tiên Kiếm Trận**: cắm trận kiếm xuống đất, mưa kiếm từ trời giáng xuống. | **Thanh Trúc Phong Vân Kiếm Hạp**: phóng 3–9 thanh phi kiếm tự động hộ giá & tấn công. | *Tâm Pháp*: **Thanh Nguyên Kiếm Quyết** (+tốc kiếm, xuyên giáp). *Bí Pháp*: **Hiến Tế Kiếm Tâm** (đốt HP tăng 100% bạo kích). |
| **2. Cửu Tiêu Pháp Các** *(Pháp Tu — Ngũ Hành / Lôi / Băng)* | Khống chế & AoE tầm xa. **Tài nguyên: Linh Ấn Ngũ Hành** (tối đa 5 ấn). | **Linh Đạn Ngũ Hành**: phóng Hỏa Cầu / Băng Tiễn / Lôi Hồ, gắn ấn nguyên tố lên địch. | **Ngũ Hành Bạo Phá**: kích nổ ấn nguyên tố tạo phản ứng (Băng+Lôi = Giòn vỡ; Hỏa+Phong = Hỏa Long Quyển). | **Súc Địa Thành Thốn / Lôi Quang Thiểm**: dịch chuyển tức thời, để lại vòng sét hoặc sương băng. | **Thần Kiếm Ngự Lôi Chân Quyết / Thiên Vẫn Tinh Hà**: gọi Cửu Thiên Thần Lôi hoặc Mưa Thiên Thạch hủy diệt. | **Ngũ Hành Luân / Lôi Công Chùy**: tự sinh ấn nguyên tố mỗi 3s và cộng hưởng sát thương phép. | *Tâm Pháp*: **Thái Cực Huyền Thanh Đạo** (Ngũ hành tương sinh hồi Linh Lực). *Bí Pháp*: **Dẫn Lôi Nhập Thể** (nhận sát thương sét nhẹ để nhân đôi sát thương Lôi). |
| **3. Cổ Thần Thể Điện** *(Thể Tu / Bá Võ — Thổ/Hỏa/Kim)* | Đấu sĩ cận chiến, chống chịu, phá giáp. **Tài nguyên: Khí Huyết / Chiến Ý** (0–100). | **Bá Vương Khai Sơn**: chuỗi quyền/đao/thương nặng tay, mỗi đòn hồi Chiến Ý & cộng giáp tạm. | **Chấn Nhạc Băng Sơn**: đập đất tạo sóng chấn động + gai đá nhô lên hất tung & phá phòng ngự. | **Long Tượng Bôn Tập**: lao húc không thể bị cản (Unstoppable), va vào tường/địch gây choáng. | **Pháp Thiên Tượng Địa / Kim Thân Bất Hoại**: hóa thân khổng lồ, mọi đòn đánh kèm sóng xung kích & giảm 50% sát thương. | **Huyền Trọng Xích / Trấn Sơn Ấn**: đập xuống tạo vùng trọng lực làm chậm 60% kẻ địch. | *Tâm Pháp*: **Cửu Chuyển Huyền Công** (HP tối đa càng cao, sát thương càng lớn). *Bí Pháp*: **Nhiên Huyết Bá Thể** (đốt 20% HP xóa mọi khống chế & miễn tử 4s). |
| **4. U Minh Huyết Ma Giáo** *(Ma Tu / Quỷ Tu — Ám/Huyết/Quỷ Hỏa)* | Hút máu, nguyền rủa, triệu hồi vong hồn. **Tài nguyên: Sát Khí / Oán Hồn** (0–12 hồn). | **Huyết Sát Trảo / Quỷ Hỏa Tiễn**: gây Chảy Máu hoặc Hồn Độc, hút % HP theo sát thương. | **Vạn Quỷ Phệ Tâm**: thả Oán Hồn lao vào cắn xé, đánh dấu Nguyền Rủa (tăng sát thương nhận vào). | **Huyết Ảnh Độn**: tan thành sương máu lướt đi (vô địch 0.5s), nổ máu khi hiện hình. | **Huyết Hải Tu La / Hắc Động Thôn Phệ**: mở lĩnh vực hút liên tục HP & kéo mọi kẻ địch vào tâm hố đen. | **Vạn Hồn Phiên / Huyết Hồn Châu**: thu hồn quái chết để tự động bắn đầu lâu ma lửa (`necro-skulls`). | *Tâm Pháp*: **Huyết Hải Ma Kinh** (sát thương biến thành khiên máu). *Bí Pháp*: **Thiên Ma Giải Thể** (hy sinh 40% HP hiện tại, tăng 80% tốc độ & sát thương trong 8s). |
| **5. Vạn Dược Độc Cốc** *(Đan Tu / Độc Tu — Mộc/Hỏa/Độc)* | Sát thương theo thời gian (DoT), hồi phục, triệu hồi dược linh. **Tài nguyên: Độc Cổ / Dược Khí**. | **Thanh Đằng Tiên / Độc Châm**: quất roi gai hoặc phóng châm tích tầng Độc + Đan Hỏa. | **Bách Độc Bạo Phát / Khô Mộc Phùng Xuân**: kích nổ toàn bộ tầng Độc trên địch hoặc nở hoa hồi HP diện rộng. | **Hóa Điệp Tán Hương**: lùi nhanh để lại đám mây bào tử độc gây Mê Hoặc/Làm Chậm. | **Vạn Độc Phệ Thiên Trận / Cửu Chuyển Hoàn Hồn Đan**: vùng đầm lầy độc ăn mòn cực mạnh hoặc hồi sinh đồng đội. | **Thần Nông Dược Đỉnh / Kim Tằm Cổ Trùng**: luyện linh khí thành đan dược ngay trong trận hoặc phóng trùng ký sinh. | *Tâm Pháp*: **Trường Xuân Công / Ngũ Độc Chân Kinh** (tăng tuổi thọ & kháng độc tuyệt đối). *Bí Pháp*: **Lấy Đan Độc Công Tâm** (tự nhiễm độc để nhân 3 sát thương Độc). |
| **6. Thiên Cơ Trận Các** *(Trận Tu / Phù Tu — Không Gian/Quang/Kim)* | Kiểm soát bản đồ, bẫy, phù chú, khôi lỗi. **Tài nguyên: Phù Lực / Trận Nhãn** (tối đa 4 mắt trận). | **Phóng Linh Phù**: ném Hỏa/Lôi/Băng/Định Thân Phù theo chuỗi xoay vòng. | **Bát Quái Tỏa Linh Trận**: đặt Trận Nhãn; khi có ≥ 2 mắt trận sẽ nối tia laser/sét cắt mọi kẻ đi qua. | **Di Hình Hoán Vị**: đổi chỗ tức thì với 1 Trận Nhãn hoặc Khôi Lỗi của mình. | **Chu Thiên Tinh Đấu Đại Trận / Thời Không Tĩnh Chỉ**: khóa cứng thời gian vùng trận (`time-stop`) rồi giáng tinh quang. | **Thiên Cơ Trận Bàn / Thái Ất Khôi Lỗi**: triển khai trận tự động hoặc gọi Khôi Lỗi chắn đòn. | *Tâm Pháp*: **Đại Diễn Thần Quyết** (tăng cực mạnh Thần Thức & số mắt trận tối đa). *Bí Pháp*: **Ngự Phù Bạo Phá** (kích nổ toàn bộ phù đang mang tạo sát thương chuẩn). |
| **7. Đại Lôi Âm Cổ Tự** *(Phật Tu / Thánh Quang — Quang/Kim/Âm)* | Khắc chế Ma/Quỷ, khiên cực dày, phản đòn, thanh tẩy. **Tài nguyên: Phật Quang / Công Đức** (0–100). | **Kim Cang Chưởng / Hàng Ma Xử**: chưởng ấn kim quang đẩy lùi, cộng thêm +30% sát thương lên Ma/Yêu. | **Sư Tử Hống / Kim Chung Tráo**: sóng âm gây Choáng diện rộng hoặc bật chuông vàng phản 40% sát thương. | **Bạch Liên Bộ / Kim Quang Độn**: lướt trên đài sen, giải toàn bộ hiệu ứng xấu trên người. | **Như Lai Thần Chưởng / Đại Nhật Hàng Ma Trụ**: cột thánh quang từ trời giáng xuống thanh tẩy và nghiền nát. | **Tử Kim Bát / Phục Ma Kim Cang Xử**: phong ấn kỹ năng địch 3s hoặc hút đạn phép. | *Tâm Pháp*: **Đại Phạm Bát Nhã / Kim Cang Bất Hoại Kinh** (giảm sát thương bạo kích). *Bí Pháp*: **Xá Lợi Niết Bàn** (chết sẽ bùng nổ thánh quang hồi sinh 50% HP, CD 180s). |
| **8. Tiên Âm Vạn Yêu Điện** *(Âm Luật / Huyễn Tu & Yêu Tu — Phong/Thủy/Huyễn)* | Đa dụng, cấu rỉa, mê hoặc & biến thân Yêu Tộc. **Tài nguyên: Âm Luật (Cung–Thương–Giác–Chủy–Vũ) / Yêu Lực**. | **Phượng Cầu Hoàng / Yêu Trảo**: sóng âm cắt xuyên hoặc cào xé nhanh, cộng dồn nốt nhạc/Yêu lực. | **Thập Diện Mai Phục / Huyễn Ảnh Phân Thân**: gọi 2 phân thân đánh phụ + gây Mê Hoặc/Hỗn Loạn. | **Lăng Ba Huyễn Bộ / Yêu Phong Độn**: tàng hình ngắn 1.5s trong cơn gió hoa đào/sương mù. | **Tứ Hải Triều Âm / Thượng Cổ Yêu Thần Hàng Lâm**: sóng âm diện rộng gây Ngủ/Choáng hoặc hóa hình Cửu Vĩ/Thanh Long. | **Phục Hi Cổ Cầm / Sơn Hà Phiến / Yêu Linh Bài**: buff tốc đánh, thổi lốc xoáy hoặc gọi Linh Thú trợ chiến. | *Tâm Pháp*: **Thái Âm Huyễn Hải Quyết / Tổ Yêu Huyết Mạch**. *Bí Pháp*: **Đoạn Huyền Tuyệt Khúc** (hy sinh 1 lớp giáp để nhân đôi tốc độ tung chiêu 6s). |

---

## 5. Lưới 3: Hệ Thống Toàn Vũ Khí & Pháp Khí (10 Nhóm × 4 Bậc Từ Thấp Đến Cao)

Mỗi vũ khí có **cơ chế đánh khác hẳn nhau** và bộ chiêu nâng cấp dần từ **Bậc 1 (Phàm/Luyện Khí)** → **Bậc 2 (Hoàng–Huyền/Trúc Cơ)** → **Bậc 3 (Địa/Kim Đan)** → **Bậc 4 (Thiên–Tiên/Nguyên Anh+)**.

| Vũ Khí / Pháp Khí | Phong cách & Tài nguyên | Bậc 1 — Luyện Khí *(Phàm/Hoàng)* | Bậc 2 — Trúc Cơ *(Huyền Giai)* | Bậc 3 — Kim Đan *(Địa Giai)* | Bậc 4 — Nguyên Anh+ *(Thiên/Tiên)* |
|---|---|---|---|---|---|
| **1. Kiếm (Trường Kiếm / Phi Kiếm)** | Nhanh, chuẩn, biến hóa gần-xa. **Tích: Kiếm Ý** | **Thanh Phong Tam Thức** *(3 nhát chém nhanh)* | **Ngự Kiếm Phi Thứ** *(phóng kiếm xuyên thẳng, thu về cắt ngược)* | **Kiếm Khí Hóa Long** *(tiêu 5 Kiếm Ý chém rồng kiếm khí rộng)* | **Vạn Kiếm Quy Tông** *(mưa phi kiếm khóa toàn chiến trường)* |
| **2. Đao (Trọng Đao / Huyết Đao)** | Chậm hơn kiếm, chém vòng rộng, càng ít máu càng khỏe. **Tích: Đao Thế** | **Phá Phong Trảm** *(chém ngang gây Chảy Máu)* | **Huyết Nguyệt Liên Trảm** *(2 nhát chữ X hút máu)* | **Liệt Địa Bá Đao** *(nhảy chém bổ đôi mặt đất, sóng lửa/đất)* | **Khai Thiên Tịch Địa Trảm** *(1 nhát cắt xé không gian + impact frame)* |
| **3. Thương / Kích** | Tầm cận chiến xa nhất, đâm xuyên, áp sát mạnh. **Tích: Thương Mang** | **Hồi Mã Thương** *(đâm thẳng xuyên 2 mục tiêu)* | **Toàn Phong Tảo Diệp** *(quét 360° đẩy lùi & phá giáp)* | **Du Long Xuất Hải** *(lướt xa kéo địch theo mũi thương)* | **Bá Vương Phá Quân Kích** *(gọi thương ảnh khổng lồ giáng từ không trung)* |
| **4. Quyền / Chưởng** | Cận chiến dồn sát thương, khống chế, phá khiên. **Tích: Cương Kình** | **Thông Bối Quyền** *(đấm liên hoàn 3 hit nhanh)* | **Bát Cực Băng Sơn Chưởng** *(đẩy sóng khí nổ sau lưng địch)* | **Thiên Canh Chấn Địa Quyền** *(đập đất hất tung + giảm giáp)* | **Đại Hoang Tù Thiên Chỉ / Thần Chưởng** *(bàn tay khổng lồ áp xuống)* |
| **5. Chỉ / Trảo / Đoản Đao** | Sát thủ đơn mục tiêu, bạo kích, đốt Linh Lực địch. **Tích: Ám Ấn** | **Linh Tê Nhất Chỉ** *(bắn tia khí tầm trung đốt MP địch)* | **Toái Hồn Liên Trảo** *(3 vết cào chồng hiệu ứng Chảy Máu/Độc)* | **Đoạt Mệnh Tàn Ảnh** *(biến ra sau lưng địch đâm chí mạng)* | **Nhất Chỉ Phá Thương Khung** *(1 tia xuyên giáp tuyệt đối, nổ nội thương)* |
| **6. Cung / Nỏ Linh Lực** | Tầm cực xa, tụ lực bắn tỉa, thả diều. **Tích: Ưng Nhãn** | **Xuyên Vân Tiễn** *(bắn mũi tên linh lực đẩy lùi)* | **Liên Châu Tam Tiễn** *(bắn quạt 3–5 mũi tên nguyên tố)* | **Lưu Tinh Vũ** *(mưa tên diện rộng từ trên trời)* | **Hậu Nghệ Xạ Nhật Tiễn** *(tụ lực 1.5s bắn chùm tia hủy diệt xuyên bản đồ)* |
| **7. Pháp Trượng / Phất Trần** | Chuyên phép Ngũ Hành, phạm vi rộng, buff/debuff. **Tích: Linh Vận** | **Ngũ Hành Linh Cầu** *(phóng cầu phép cơ bản)* | **Tứ Tượng Toàn Qua** *(tạo lốc/vòng phép đẩy địch ra xa)* | **Hô Phong Hoán Vũ** *(gọi trụ lửa/bão tuyết/lôi vân duy trì 5s)* | **Thiên Địa Đồng Lực** *(triệu hồi thiên tai diện rộng toàn màn)* |
| **8. Cổ Cầm / Tiêu / Phiến** | Sóng âm xuyên vật cản, hỗ trợ, khống chế diện rộng. **Tích: Âm Vận** | **Thanh Phong Phiến Nhẫn** *(quạt ra 2 lưỡi gió hình cung)* | **Phá Trận Khúc** *(vòng sóng âm làm Giảm Công & Hỗn Loạn)* | **Huyễn Hải Triều Sinh** *(thổi sóng nước/hoa đào gây Mê Hoặc + đẩy)* | **Quảng Lăng Tuyệt Hưởng** *(hòa tấu 5 âm hủy diệt thần thức toàn địch)* |
| **9. Phù Bút / Trận Bàn** | Đặt bẫy, dựng tường, buff vùng, khóa không gian. **Tích: Trận Văn** | **Hỏa/Lôi Phù Tiễn** *(vẽ bùa bắn ngay)* | **Kim Quang Hộ Trận** *(dựng vòng trận tăng thủ & chặn đạn)* | **Cửu Cung Khốn Long Trận** *(nhốt địch trong lồng phù, tự giật sét)* | **Chu Thiên Phong Thần Trận** *(vẽ đại trận cổ ngữ xóa sạch buff & cấm chiêu)* |
| **10. Phiên / Đỉnh / Chung** | Pháp bảo trọng hình: hút, trấn áp, triệu hồi, phòng ngự. **Tích: Pháp Ấn** | **Trấn Hồn Chung Minh** *(rung chuông đánh văng địch quanh thân)* | **Luyện Yêu Đỉnh Hấp** *(hút địch & đạn về phía đỉnh rồi nổ ngược)* | **Vạn Hồn Phiên Triệu** *(thả đàn âm hồn/quỷ hỏa truy sát)* | **Hỗn Độn Chung Trấn Thiên** *(úp chuông khổng lồ giam & nghiền nát mục tiêu)* |

---

## 6. Lưới 4: Hệ Thống 10 Linh Căn & Phản Ứng Ngũ Hành

Ngoài 5 **Chính Linh Căn** (tương sinh – tương khắc chặt chẽ), game Tu Tiên nên có 5 **Dị Linh Căn** (hiếm, mạnh về 1 hướng đặc thù):

```mermaid
flowchart LR
    KIM["Kim (Xuyên giáp / Kiếm khí)"] -->|"Sinh (+20% Hồi Linh)"| THUY["Thủy (Hồi phục / Làm chậm)"]
    THUY -->|"Sinh"| MOC["Mộc (Độc / Hồi HP / Trói)"]
    MOC -->|"Sinh"| HOA["Hỏa (Thiêu đốt / Bạo phát)"]
    HOA -->|"Sinh"| THO["Thổ (Khiên / Giáp / Choáng)"]
    THO -->|"Sinh"| KIM
    KIM -.->|"Khắc (+25% Sát thương)"| MOC
    MOC -.->|"Khắc"| THO
    THO -.->|"Khắc"| THUY
    THUY -.->|"Khắc"| HOA
    HOA -.->|"Khắc"| KIM
```

| Linh Căn | Phân loại | Hiệu ứng Trạng thái (`status/*`) | Phản ứng Phối hợp (Combo Nguyên Tố) |
|---|---|---|---|
| **Kim** | Chính (Ngũ Hành) | **Phá Giáp / Xuyên Thấu** | **Kim + Lôi** → *Lôi Kiếm Chấn* (tăng +40% tỷ lệ chí mạng) |
| **Mộc** | Chính (Ngũ Hành) | **Trúng Độc (`poisoned`) / Trói (`root-snare`)** | **Mộc + Hỏa** → *Nhiên Mộc Bạo* (nổ toàn bộ tầng độc thành sát thương Hỏa) |
| **Thủy** | Chính (Ngũ Hành) | **Ẩm Ướt / Làm Chậm (`slowed`)** | **Thủy + Băng** → *Đóng Băng (`frozen`)*; **Thủy + Lôi** → *Cảm Điện Lan (`chain-lightning`)* |
| **Hỏa** | Chính (Ngũ Hành) | **Thiêu Đốt (`burning`)** | **Hỏa + Phong** → *Hỏa Long Quyển (`fire-tornado`)* (nhân đôi tầm lan) |
| **Thổ** | Chính (Ngũ Hành) | **Hóa Đá (`petrified`) / Giáp Thổ** | **Thổ + Hỏa** → *Dung Nham Vỡ* (tạo vùng nham thạch đốt sàn) |
| **Lôi** | Dị Linh Căn | **Tê Liệt (`electrified`) / Cắt Chiêu** | Khắc chế Ma Tu & Độ Kiếp, gây sát thương cao lên mục tiêu có Khiên |
| **Băng** | Dị Linh Căn | **Đóng Băng (`frozen`) / Giòn Vỡ** | Địch đang Đóng Băng nhận đòn nặng (Đao/Chùy/Thổ) sẽ **Vỡ Băng** (`ice-shatter`) gây sát thương % HP |
| **Phong** | Dị Linh Căn | **Tăng Tốc (`haste`) / Hất Tung** | Khuếch đại mọi vùng nguyên tố (Hỏa, Độc, Băng) thành lốc xoáy di động |
| **Ám / Huyết Ma** | Dị Linh Căn | **Nguyền Rủa (`cursed`) / Chảy Máu (`bleeding`)** | Khắc chế hồi máu, hút sinh lực, bỏ qua 1 phần kháng Ngũ Hành |
| **Quang / Phật** | Dị Linh Căn | **Mù Lòa / Thanh Tẩy (`blessing`)** | Gây +35% sát thương lên Ma/Quỷ/Âm Hồn, phá tan Huyễn Thuật & Nguyền Rủa |

---

## 7. Lưới 5: Hệ Thống Bí Pháp, Độn Thuật, Thần Thức & Cấm Thuật (Risk–Reward)

Bí pháp không khóa cứng theo môn phái — người chơi có thể nhặt trong **Bí Cảnh / Di Tích Cổ Tu / Đấu Giá** để tùy biến build (như Hàn Lập học *Đại Diễn Quyết*, *Huyết Ảnh Độn*, *Phạn Thánh Chân Ma Công*, hay Diệp Phàm học *Cửu Bí*).

| Nhóm Bí Pháp | Tên Kỹ Năng (Cảm hứng) | Cảnh giới yêu cầu | Tác dụng chiến đấu | Cái giá / Hạn chế (Risk–Reward) | `pixelfx` VFX gợi ý |
|---|---|---|---|---|---|
| **Độn Thuật** | **Huyết Ảnh Độn** *(Phàm Nhân)* | Trúc Cơ | Biến thành tia máu bay siêu tốc, xuyên mọi trận pháp cấp thấp, vô địch 0.8s. | Mất **15% HP hiện tại** + giảm 10% công trong 5s. | `arcane/blink-out` (palette Huyết) + `status/bleeding` |
| **Độn Thuật** | **Súc Địa Thành Thốn / Hành Tự Bí** *(Già Thiên)* | Nguyên Anh | Thuấn di lập tức tới vị trí con trỏ, xóa mọi hiệu ứng trói/làm chậm. | Tiêu hao 25% Linh Lực tối đa, CD 15s. | `arcane/blink-out` → `arcane/blink-in` + `status/haste` |
| **Độn Thuật** | **Phong Lôi Sí Độn** *(Phàm Nhân)* | Kim Đan | Mọc đôi cánh Phong-Lôi sau lưng, tăng 60% tốc chạy + lướt để lại vệt sét. | Hút Linh Lực liên tục mỗi giây khi bật. | `lightning/spark-arc` + `holy/feather-burst` (palette Lôi) |
| **Thần Thức** | **Đại Diễn Quyết / Thần Thức Hóa Châm** *(Phàm Nhân)* | Trúc Cơ → Kim Đan | Bắn kim vô hình đánh thẳng vào Thần Hồn gây **Choáng 1.5s** & cắt phép địch đang niệm. | Nếu Thần Thức địch cao hơn mình → bản thân bị phản chấn Choáng 1s. | `impacts/crit-hit` + `status/stunned` + `arcane/mana-burst` |
| **Thần Thức** | **Sưu Hồn Thuật / Cấm Hồn** *(Tiên Nghịch)* | Kim Đan | Khi hạ gục NPC/Boss, trích xuất ký ức để học trộm 1 mảnh công pháp hoặc vị trí bí cảnh. | Tăng **Tâm Ma / Nghiệp Lực** (tăng độ khó Thiên Kiếp sau này). | `shadow/soul-drain` + `shadow/hex-sigil` |
| **Luyện Thể** | **Giai Tự Bí / Đấu Tự Bí** *(Già Thiên)* | Kim Đan | Kích hoạt tỷ lệ 20% **nhân ×3–×5 sát thương** cho đòn đánh tiếp theo. | Nếu kích hoạt trượt hoặc hết thời gian, toàn bộ chiêu vào hồi chiêu +2s. | `impacts/impact-frame` + `status/rage` + `holy/sunburst` |
| **Luyện Thể** | **Giả Tự Bí / Bất Diệt Kinh** *(Già Thiên)* | Nguyên Anh | Hồi phục tức thì **50% HP** và nối lại trọng thương trong 2 giây. | Chỉ dùng được 1 lần/trận; tiêu sạch thanh Linh Lực. | `holy/heal` + `nature/healing-bloom` + `holy/resurrection` |
| **Cấm Thuật** | **Nhiên Huyết Bí Pháp** *(Kinh điển)* | Trúc Cơ | Đốt tinh huyết tăng **+50% Công kích & +30% Tốc đánh** trong 10 giây (vượt cấp đánh Boss). | Sau 10s rơi vào **Suy Nhược** (-30% mọi chỉ số trong 15s) & giảm 1 năm Thọ Nguyên. | `status/rage` + `fire/fire-ring` (palette Huyết) |
| **Cấm Thuật** | **Bạo Đan Đồng Quy Vu Tận** *(Kinh điển)* | Kim Đan | Chủ động kích nổ Kim Đan gây sát thương chuẩn khổng lồ hủy diệt toàn màn. | Rớt 1 đại cảnh giới (về Trúc Cơ) nếu không có bảo vật hộ thể! | `explosions/implosion` → `explosions/nuke` |
| **Cấm Thuật** | **Nguyên Anh Xuất Khiếu / Đoạt Xá** | Nguyên Anh | Khi HP về 0, Nguyên Anh bay ra bất tử 4s; nếu thoát khỏi vòng chiến sẽ sống sót. | Mất nhục thân (giảm mạnh HP tối đa cho tới khi luyện lại thân xác/đan dược). | `spawn/soul-rise` + `spawn/disintegrate` |

---

## 8. Lưới 6: Ánh Xạ Bộ Skill Tu Tiên → `pixelfx` (Sẵn Sàng Xuất Asset / Chạy Live)

Tất cả mã hiệu ứng dưới đây đều **đã kiểm chứng tồn tại 100%** trong `/home/antigravity/pixelfx/src/fx/` và có thể đổi màu không cần sửa code bằng tham số `--opts '{"palette":[...]}'`.

### 8.1. 10 Bảng Màu (Palette) Chuẩn Thẩm Mỹ Tu Tiên Cho `pixelfx`

| Chủ đề Tu Tiên | Dải màu Hex (Tối → Sáng) dùng cho `options.palette` |
|---|---|
| **Thanh Nguyên Kiếm Khí (Ngọc Bích)** | `["#051a14","#0c4a38","#168a68","#2fd49c","#8efad4","#e6fff6","#ffffff"]` |
| **Tử Tiêu Thần Lôi (Sét Tím Trời)** | `["#120724","#2e125c","#5b24a8","#9448f0","#ce8cff","#f2d8ff","#ffffff"]` |
| **Thanh Liên Địa Tâm Hỏa (Lửa Xanh)** | `["#04181a","#0a444a","#107c7e","#1ec2b4","#70f2d8","#d8fff6","#ffffff"]` |
| **Tam Muội Chân Hỏa (Vàng Kim–Đỏ)** | `["#240808","#66140c","#b82a12","#f26018","#ffa828","#ffe87a","#ffffff"]` |
| **Hàn Băng Huyền Âm (Băng Cổ)** | `["#0a122e","#162c66","#245ca8","#4aa0e8","#96dcff","#e0f7ff","#ffffff"]` |
| **Huyết Ma Sát Khí (Đỏ Tối–Huyết)** | `["#120306","#3d0812","#7a1020","#c21e32","#f24850","#ffa6aa","#ffffff"]` |
| **U Minh Quỷ Hỏa (Tím Đen–Lục Ma)** | `["#080612","#1b1030","#3a1e60","#66349e","#36c488","#a8ffd8","#ffffff"]` |
| **Phật Quang Kim Thân (Hoàng Kim)** | `["#241604","#5c3a0a","#a36c14","#e6a824","#ffdc54","#fff6b8","#ffffff"]` |
| **Vạn Độc Cổ Trùng (Lục Độc–Tím)** | `["#0d140a","#1c3a14","#346e1c","#64b428","#a8eb46","#e4ff9a","#ffffff"]` |
| **Thái Cực Âm Dương / Đạo Vực** | `["#0a0a10","#222230","#4a4a62","#8686a4","#c8cce0","#eef0fa","#ffffff"]` |

### 8.2. Bảng Lưới Ánh Xạ Skill → `pixelfx` ID & Công Thức Ghép Chiêu (`chain`)

| Bộ Skill / Chiêu Thức | `pixelfx` có sẵn dùng ngay | Công thức ghép `chain()` / Nâng cấp cho game | Gợi ý `act` (Wind-up / Hit-stop / Shake) |
|---|---|---|---|
| **Thanh Nguyên Kiếm Khí (LMB 3 hit)** | `moves/sword-combo`, `melee/sword-slash`, `melee/double-slash` | Dùng `moves/sword-combo` đổi palette **Thanh Nguyên Ngọc Bích**. | Wind-up `-0.30s`, Hit-stop `0.06 / 0.08 / 0.14s`, Shake `amp: 2`. |
| **Ngự Kiếm Độn / Nhân Kiếm Hợp Nhất** | `moves/dash-strike`, `status/haste` | `chain`: `status/haste` (tàn ảnh) + `melee/thrust` + `impacts/crit-hit`. | Wind-up `-0.22s`, `"snap"` lao tới, Hit-stop `0.12s`. |
| **Vạn Kiếm Quy Tông / Kiếm Trận (Ult)** | `arcane/rune-circle`, `arcane/star-fall`, `melee/spin-slash` | `chain`: `arcane/rune-circle` (dưới chân) → `arcane/star-fall` (đổi palette Kiếm Quang thành mưa kiếm) → `impacts/impact-frame`. | Wind-up `-0.50s` (giơ 2 tay kết ấn `turn: 1.15`), Hit-stop `0.18s`, `amp: 3`. |
| **Thần Kiếm Ngự Lôi Chân Quyết (Ult)** | `moves/lightning-call`, `lightning/lightning-strike`, `lightning/thunderclap` | `chain`: `lightning/charge-up` → `lightning/storm-cloud` → `lightning/lightning-strike` (palette **Tử Tiêu**). | Wind-up `-0.60s`, tối nền `NIGHT`, Hit-stop `0.18s`, target skin `"shock"`. |
| **Băng Phong Thiên Lý / Vỡ Băng** | `moves/ice-lance-throw`, `ice/frost-nova`, `ice/ice-spikes`, `ice/ice-shatter` | `chain`: `ice/frost-nova` (đóng băng + skin `"ice"`) → kích nổ bằng `ice/ice-shatter`. | Wind-up `-0.42s`, Hit-stop `0.12s`, target `shiver: 1.7`. |
| **Tam Muội Hỏa Cầu / Phần Thiên Hỏa Trụ** | `moves/fireball-throw`, `fire/flame-pillar`, `fire/fire-tornado`, `moves/meteor-call` | Dùng trực tiếp `moves/fireball-throw` (Trúc Cơ) → nâng cấp `moves/meteor-call` (Kim Đan+). | Wind-up `-0.45s`, Hit-stop `0.18s`, target skin `"char"`. |
| **Bá Vương Khai Sơn / Chấn Địa (Thể Tu)** | `moves/ground-pound`, `moves/earth-stomp`, `melee/heavy-cleave`, `impacts/ground-slam` | `chain`: `status/rage` + `melee/heavy-cleave` + `nature/earth-spike` + `nature/quake`. | Wind-up `-0.55s` (giơ cao 2 tay `two: true`), Hit-stop `0.20s`, `amp: 3`. |
| **Huyết Hải Tu La / Vạn Hồn Phiên (Ma Tu)** | `shadow/life-steal`, `shadow/soul-drain`, `shadow/necro-skulls`, `shadow/black-hole` | `chain`: `shadow/grasping-hands` (khống chế) → `shadow/necro-skulls` → `shadow/dark-explosion` (palette **Huyết Ma**). | Wind-up `-0.40s`, Hit-stop `0.14s`, target skin `"shadow"` / `"red"`. |
| **Vạn Độc Phệ Thiên / Dược Đỉnh (Đan-Độc)** | `nature/poison-cloud`, `nature/toxic-puddle`, `nature/root-snare`, `nature/healing-bloom` | `chain`: `nature/root-snare` → `nature/poison-cloud` → `nature/spore-burst`; Hồi máu dùng `nature/healing-bloom` + `holy/heal-aoe`. | Wind-up `-0.35s`, Hit-stop `0.08s`, target skin `"poison"`. |
| **Chu Thiên Đại Trận / Thời Không Tĩnh Chỉ** | `arcane/magic-circle-cast`, `arcane/time-stop`, `shadow/hex-sigil`, `arcane/portal` | `chain`: `arcane/magic-circle-cast` → `arcane/time-stop` → `arcane/arcane-beam`. | Wind-up `-0.65s` (tụ ấn), Hit-stop `0.16s`. |
| **Như Lai Thần Chưởng / Kim Chung Tráo (Phật)** | `moves/holy-smite`, `holy/holy-pillar`, `holy/divine-shield`, `holy/halo` | `chain`: `holy/halo` (aura) + `holy/divine-shield` (khiên) + `moves/holy-smite` (palette **Phật Quang**). | Wind-up `-0.50s`, Hit-stop `0.18s`, target skin `"holy"`. |
| **Đột Phá Cảnh Giới & Độ Kiếp** | `ui/level-up`, `lightning/storm-cloud`, `lightning/lightning-strike`, `holy/resurrection` | `chain`: `lightning/storm-cloud` → 3–9 lần `lightning/lightning-strike` → `holy/resurrection` + `ui/level-up`. | Toàn cảnh tối dần, rung màn liên tục, bùng sáng vàng kim khi thành công. |

---

### 8.3. Cấu Trúc Dữ Liệu Chuẩn (JSON Schema) Cho Bộ Skill Trong Game

Cấu trúc này cho phép bạn tách hoàn toàn **dữ liệu cân bằng game** khỏi code hiển thị, đồng thời nối thẳng vào `pixelfx` (`vfx.fxId`, `vfx.palette`, `vfx.act`):

```json
{
  "id": "kiem_van_kiem_quy_tong",
  "name": "Vạn Kiếm Quy Tông",
  "sect": "thai_huyen_kiem_tong",
  "weapon": "sword",
  "element": "metal",
  "slot": "ultimate",
  "tier": "thien_giai",
  "minRealm": "kim_dan",
  "cost": {
    "qi": 120,
    "resourceType": "kiem_y",
    "resourceConsume": 5,
    "cooldown": 18.0
  },
  "combat": {
    "damageMultiplier": 4.2,
    "hits": 9,
    "aoeRadius": 120,
    "statusApplied": { "id": "bleeding", "chance": 0.6, "duration": 4.0 }
  },
  "affixes": [
    "Mỗi tầng Kiếm Ý dư cộng thêm +1 thanh phi kiếm",
    "Nếu đang đứng trong Kiếm Trận, giảm 30% hồi chiêu"
  ],
  "vfx": {
    "chain": [
      { "fx": "arcane/rune-circle", "t": 0.0, "until": 2.4 },
      { "fx": "arcane/star-fall", "t": 0.45, "until": 2.8 }
    ],
    "palette": ["#051a14", "#0c4a38", "#168a68", "#2fd49c", "#8efad4", "#e6fff6", "#ffffff"],
    "act": {
      "windup": 0.5,
      "hitStop": 0.16,
      "shakeAmp": 3,
      "targetSkin": "flash"
    }
  }
}
```

---

## 9. Kiến Trúc Tối Ưu Hiệu Năng Đa Nền Tảng (PC & Điện Thoại — Chống Giật Lag)

Game Tu Tiên rất dễ bị tụt FPS trên điện thoại khi vào cảnh **đánh Boss, Vạn Kiếm Quy Tông, Độ Kiếp Thiên Lôi** hoặc nhiều NPC tung phép cùng lúc. Hệ thống được thiết kế sẵn 5 lớp tối ưu sau:

### 9.1. Chiến lược Hybrid VFX: Live Procedural vs Pre-baked Sprite Sheet Atlas

| Loại hiệu ứng | Nên chạy Live Code (`pixelfx`) hay Bake Sprite Sheet? | Lý do kỹ thuật cho Mobile |
|---|---|---|
| **Hiệu ứng 1–3 lớp đơn giản** *(Chém kiếm, Hit spark, Độn thuật, Hồi máu)* | **Live Procedural** hoặc **Atlas nhỏ** | Chi phí CPU rất nhẹ (< 1.5 ms/frame), linh hoạt xoay góc & đổi màu tức thì. |
| **Đại Chiêu / AoE / Mưa Kiếm / Thiên Kiếp / Vụ Nổ Lớn** *(> 40 hạt, nhiều lớp `glow` + `p.shade`)* | **BẮT BUỘC Pre-bake Sprite Sheet Atlas + GPU Batching** (`node tools/render.mjs <id> --sheet`) | Trên CPU điện thoại, chạy 10 vụ nổ `p.shade()` đồng thời sẽ tốn > 20 ms/frame. Khi bake sẵn ra **PNG Atlas + Aseprite JSON**, GPU vẽ 100 chiêu chỉ tốn **1 Draw Call (< 0.5 ms)**! |
| **Đổi màu Linh Căn trên Mobile không cần nhân bản ảnh** | **1 Atlas gốc (grayscale/ramp index) + 1 Shader Palette LUT 1D (8px)** | 1 sprite sheet Kiếm Khí duy nhất dùng chung cho cả 10 Linh Căn (Ngọc Bích, Tử Lôi, Huyết Ma, Phật Quang...) mà không tốn RAM texture! |

### 9.2. 3 Mức Cấu Hình Tự Động (Auto-Detect PC / Mobile)

| Profile | Nền tảng áp dụng | FPS mục tiêu | Buffer Pixel Art | Giới hạn FX đồng thời (`maxConcurrentFx`) | Ánh sáng cộng (`lightK`) | Tối ưu bổ sung |
|---|---|---|---|---|---|---|
| **`mobile_eco`** | ĐT yếu (`<= 4` nhân / màn nhỏ / tiết kiệm pin) | **30 FPS** | `280 × 160` | Tối đa **2** lớp | `0.65` | Tắt hạt nền phụ (`weather/*`), rút ngắn thời gian khói tan, gom số sát thương. |
| **`mobile_balanced`** | ĐT tầm trung & cao cấp | **45–60 FPS** | `300 × 172` | Tối đa **3** lớp | `0.85` | Auto-downgrade xuống `mobile_eco` nếu thời gian vẽ trung bình > 12 ms. |
| **`pc_high`** | Máy tính (Desktop / Web PC) | **60 FPS** | `320 × 180` | Tối đa **6** lớp | `1.0` | Đầy đủ `impact-frame`, hạt phản xạ sàn, rung màn & glow toàn phần. |

### 9.3. 6 Nguyên Tắc Vàng Chống Giật / Khựng Khung Hình (Stutter-Free)
1. **Zero-GC trong Game Loop**: Cấp phát sẵn 1 lần duy nhất `frame` (`Uint32Array`), `ImageData`, và **Object Pool** cho đạn phi kiếm, hạt, số sát thương bay — tuyệt đối không `new Array` / `new ImageData` mỗi frame (tránh GC spike gây khựng 30–80ms trên mobile).
2. **Cache nền (`bgCache`)**: Vẽ nền sàn/bầu trời 1 lần ra `Uint32Array`, chỉ vẽ lại khi đổi cảnh/đổi theme; mỗi frame chỉ copy `composite(frame, imgData, bgCache)`.
3. **Render độ phân giải pixel thấp + Upscale bằng GPU**: Luôn giữ canvas nội bộ ở độ phân giải pixel art thật (`~300×172`, chỉ ~51k pixel) rồi phóng to bằng CSS `image-rendering: pixelated` (không nhân `devicePixelRatio` 3× vào vòng lặp phần mềm — tiết kiệm **9× CPU** trên màn Retina/iPhone/Android!).
4. **Kẹp `dt` & Tự ngủ khi ẩn tab**: `dt = Math.min(rawDt, 0.05)` chống vỡ vật lý khi giật mạng/chuyển app; tạm dừng vòng `requestAnimationFrame` khi `document.hidden === true` để không nóng máy, hao pin.
5. **Culling & Capping**: Cắt bỏ (cull) mọi VFX/quái ngoài camera + giới hạn `maxConcurrentFx` theo mức ưu tiên (`Ultimate > Player Skill > Boss Skill > Ambient`).
6. **Thao tác cảm ứng chuẩn Mobile**: Dùng `touch-action: manipulation` (bỏ độ trễ tap 300ms & chặn double-tap zoom), nút kỹ năng tối thiểu `44 × 44px` vùng ngón cái, gom bộ lọc vào thanh gọn trên màn hình `< 640px`.

---

## 10. Cơ Chế Học Chéo & Kỹ Năng Chung Toàn Phái (Tham Khảo Phong Vân Truyền Kỳ — PVTK)

Học hỏi tinh hoa tự do build của **Phong Vân Truyền Kỳ (PVTK)**, hệ thống mở rộng thêm **3 tầng kích hoạt (`Chủ Động · Tự Động · Bị Động`)** và **16 Kỹ Năng Chung** không khóa môn phái hay vũ khí — bất kỳ tu sĩ nào cũng học và phối ghép được:

| Loại kích hoạt | Cơ chế kiểu PVTK | Danh sách Kỹ Năng Chung (Ai cũng dùng được) |
|---|---|---|
| **Chủ Động Chung** *(8 chiêu — bấm dùng trực tiếp hoặc gắn vào ô)* | Bù đắp điểm yếu của phái (Cận chiến vẫn có đánh xa/hồi máu; Pháp sư vẫn có hộ thể/giải khống). | **Tụ Khí Quyết** (hồi 30% Linh Lực) · **Linh Quang Hộ Thể** (khiên) · **Hồi Xuân Quyết** (hồi HP) · **Thanh Tâm Tịnh Hóa** (giải khống chế/độc/suy nhược) · **Phá Giáp Trùng Kích** (-30% thủ địch) · **Thiên Lý Khinh Công** (+Xuất Thủ/né) · **Ngự Vật Phi Khí** (đánh xa cơ bản) · **Hấp Tinh Hóa Công** (hút HP & Linh Lực). |
| **Tự Động (Auto-Trigger)** *(4 chiêu — trang bị tối đa 2)* | Tự kích hoạt **đầu trận** hoặc **theo điều kiện** (không tốn thao tác tay — cực tối ưu cho Mobile & Turn-based). | **Tiên Thiên Hộ Nguyên** *(Đầu trận: bật khiên 18% HP)* · **Thần Hành Xuất Thủ** *(Đầu trận: +25% Xuất Thủ & -15% CD)* · **Phản Chấn Cương Khí** *(Phản sóng khí khi giao tranh)* · **Linh Châu Hộ Chủ** *(Khi HP < 35%: tự hồi 25% HP + khiên cứu tử)*. |
| **Bị Động (Passive)** *(4 chiêu — trang bị tối đa 3, nâng cấp tầng)* | Cộng trực tiếp vào chỉ số gốc & định hình phong cách build (Tốc đánh / Trâu bò / Bạo kích / Vô hạn Linh Lực). | **Cường Thể Cân Cốt** (+HP & giảm phản phệ) · **Thông Huyền Tụ Linh** (+Max & hồi Linh Lực) · **Linh Nhãn Hội Tâm** (+Bạo kích & ST Chí mạng) · **Thần Tốc Bộ Pháp** (+Xuất Thủ & -CD toàn bộ chiêu). |

### 10.1. 10 Hiệu Ứng Tu Tiên Pixel Art Chế Tác Riêng (Cảm hứng Tru Tiên Thế Giới & Thủy Mặc)
Toàn bộ hiệu ứng Sci-Fi (`scifi/laser-grid`, `scifi/emp-blast`, `projectiles/laser-bolt`, `lightning/tesla-coil`) đã được **gỡ bỏ hoàn toàn** và thay bằng **10 module pixel art Tu Tiên chế tác riêng (`src/fx-xianxia/`)**:
1. `xianxia/van-kiem-quy-tong` — Vạn Kiếm Quy Tông & Tru Tiên Cổ Kiếm cắm sàn.
2. `xianxia/kiem-khi-hoa-long` — Thanh Long / Viêm Long / Lôi Long uốn lượn bay xuyên mục tiêu.
3. `xianxia/phi-kiem-ho-than` — Đàn Phi Kiếm xoay 3D sau/trước lưng rồi phóng hội tụ.
4. `xianxia/bat-quai-dao-phu` — Thái Cực Âm Dương + 8 quẻ Bát Quái 3D + Đạo Phù vàng chữ đỏ.
5. `xianxia/nhu-lai-than-chuong` — Bàn tay Phật vàng khổng lồ giáng từ bầu trời kèm đài sen.
6. `xianxia/hon-don-chung` — Hỗn Độn Chung / Thần Nông Đỉnh cổ úp xuống rung sóng âm vàng.
7. `xianxia/quy-vuong-huyet-sat` — Quỷ Vương Thủy Mặc Huyết Sát (viền mực đen + đỏ huyết + Huyết Liên Hoa).
8. `xianxia/tien-am-lien-hoa` — Tiên Âm Cửu Phẩm Liên Hoa, sóng âm lụa & cánh đào bay.
9. `xianxia/thuy-mac-kiem-vu` — Thủy Mặc Kiếm Khí / Đao Mang thư pháp văng giọt mực.
10. `xianxia/phap-thien-tuong-dia` — Pháp Tướng Minh Vương / Kim Thân khổng lồ hiện sau lưng vung quyền đập đất.


