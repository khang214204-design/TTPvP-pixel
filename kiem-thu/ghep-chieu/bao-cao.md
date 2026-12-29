# Báo cáo kiểm thử: Ghép chiêu ("Ngộ Pháp") trong Khu thử Hầm mỏ

## 1. Môi trường chạy thật
- **Kho & nhánh kiểm thử:** `khang214204-design/TTPvP-pixel`, nhánh `claude/relaxed-mayer-8igmtb`, commit `a2bc891`.
- **Trình duyệt thật:** **Google Chrome `158.0.8127.36`** (Linux, chạy qua Playwright, phục vụ web tĩnh bằng `python3 -m http.server 8123` tại gốc kho, truy cập `http://127.0.0.1:8123/map/trung-chau/choi/`).
- **Đường vào đã kiểm:** Cả đường vào trực tiếp `#ham-c` lẫn đường vào từ màn chính (`Cài đặt > Đi thử tự do: Vào map, không theo truyện > Cài đặt > Trò chơi > Khu thử Hầm mỏ > Vào`).
- **Khung hình (FPS):** **Không báo số khung hình** vì chưa chạy trên điện thoại thật.
- **Lỗi console / trang (JS):** Không có ngoại lệ JS (`pageerror = 0`), không có lỗi tải tài nguyên game (chỉ có 404 mặc định `/favicon.ico` của trình duyệt).

---

## 2. Tóm tắt 4 hạng mục kiểm thử

| Hạng mục | Kết quả | Tóm tắt thực tế trên Chrome |
|---|---|---|
| **1. 24 kiểu (3 hình × 2 hệ × 4 trạng thái ngộ)** | **Có lỗi (2 lỗi)** | Tất cả 24 kiểu đều thi triển được, `Chỉ` trúng chuẩn ở cả 3 góc A/B/C. Tuy nhiên: (a) **`Phiến`** thường quét lửa/nước chạm hình bù nhìn hoặc lệch xuống dưới mũi kiếm nhưng không nhảy sát thương khi đứng cách một khoảng vừa (phải áp sát mới trúng); (b) **Nhóm `Thuẫn`** chưa phân biệt được trực quan giữa có `Truy` và không `Truy` lúc mới bật (chỉ biết sau khi bấm `Chịu đòn`). Xem [tổng hợp 24 kiểu](./anh/tong-hop-24-kieu.png). |
| **2. Số ngộ (0, 1, 2) & tự đặt tên chiêu** | **Đạt logic, có 1 lỗi hiển thị nhẹ** | Giới hạn 0/1/2 ngộ và tự hạ ngộ khi giảm cảnh giới (`2 → 1 → 0`) hoạt động đúng. Tên trống / toàn dấu cách tự quay về tên mặc định; có dấu tiếng Việt không lỗi font; gõ phím `V`, `C`, `T`, `Cách` trong ô nhập không bị rò phím nóng. **Lỗi nhẹ:** ô nhập khóa `maxlength="20"` nhưng tên mặc định 2 ngộ (`Tam Phân Truy Ảnh Hỏa Thuẫn`, 27 ký tự) hoặc 20 ký tự in hoa đẩy nút HUD xuống 3 dòng chật sát viền. |
| **3. Bảng ghép trên `844×390` và `640×320`** | **`844×390` Đạt · `640×320` Lỗi nặng** | Trên `844×390`, bảng `Ngộ Pháp` vừa khít (`y=17..374`), đọc rõ và bấm được đủ các nút. Trên **`640×320`**, bảng bị tràn chiều dọc xuống dưới đáy màn hình, **nút `Thi triển` bị cắt gần như mất hẳn (`y=308..352`)** và khung không cuộn dọc được. |
| **4. Thi triển liên tục & đổi góc giữa chừng** | **Có lỗi nặng (1 lỗi) + 1 lỗi UX** | Xả liên tục 24 lần kết hợp bấm `V` / nút `Góc` không bị treo, không lỗi JS, hồi chiêu không kẹt. **Lỗi nặng:** đổi góc (`A / B / C`) giữa chừng làm **biến mất hoàn toàn** đạn đang bay và hình vòng khiên `Thuẫn` trên màn hình — riêng `Thuẫn` bị mất hình nhưng **vẫn âm thầm đỡ đòn** khi bấm `Chịu đòn`. Ngoài ra bấm `Thi triển` trong bảng lúc chiêu đang hồi sẽ tự đóng bảng mà không ra chiêu và không báo gì. |

---

## 3. Danh sách lỗi đã tái hiện

### Lỗi 1 (Nặng) — Màn ngang `640×320`: Bảng `Ngộ Pháp` bị tràn đáy, nút `Thi triển` bị cắt mất và không cuộn được
- **Bước làm lại:**
  1. Đặt kích thước cửa sổ trình duyệt là `640×320` (màn ngang nhỏ).
  2. Vào `Khu thử Hầm mỏ` → bấm nút `Ghép chiêu`.
  3. Quan sát hàng cuối của bảng `Ngộ Pháp` và thử cuộn dọc trong bảng.
- **Điều thấy:** Khung bảng cao `308 px` nhưng nội dung bên trong cần ~`352 px` và không bật cuộn dọc (`overflow-y: visible`). Nút `Thi triển` nằm ở `y = 308..352 px` nên bị cắt khỏi đáy màn hình `320 px`, chỉ còn ló một vệt viền vàng ~6–12 px, không đọc được chữ `"Thi triển"` và không thể cuộn xuống để bấm.
  *(Ghi chú kèm trên HUD `640×320`: cụm nút bên trái `#bang-ham` cố định `132×44 px` chiếm `280/640 px` gần nửa bề ngang và che đầu bù nhìn; góc phải nút thuốc đè lên dòng `Ban ngày, giờ Tỵ`.)*
- **Điều mong đợi:** Bảng `Ngộ Pháp` tự thu gọn khoảng cách/chiều cao hàng hoặc cho cuộn dọc mượt trong khung trên màn `640×320` để người chơi thấy đủ và bấm dễ dàng nút `Thi triển`.
- **Ảnh chụp thật:**
  - Bảng `Ngộ Pháp` bị cắt nút `Thi triển` trên `640×320`: ![Lỗi cắt nút Thi triển trên 640x320](./anh/loi-01a-640x320-cat-nut-thi-trien.png)
  - HUD trên `640×320` (nút thuốc đè dòng giờ, cụm nút trái to che bù nhìn): ![HUD trên 640x320](./anh/loi-01b-640x320-hud-de-chu.png)
  - Đối chiếu màn `844×390` (hiển thị vừa đủ, bấm tốt): ![Bảng ghép trên 844x390](./anh/ok-844x390-bang-ghep.png)

---

### Lỗi 2 (Nặng) — Đổi góc nhìn (`V` hoặc nút `Góc`) giữa chừng làm mất hình đạn đang bay và hình khiên `Thuẫn`, riêng khiên vẫn âm thầm đỡ đòn
- **Bước làm lại:**
  1. **Trường hợp đạn bay:** Chọn `Kim Đan` → `Chỉ` + `Hỏa` + `Phân` + `Truy` → bấm `Thi triển`. Khi 3 cầu lửa vừa rời nhân vật và đang bay sang bù nhìn (~110 ms), bấm phím `V` (hoặc nút `Góc`) để đổi sang góc nhìn khác.
  2. **Trường hợp khiên:** Chọn `Kim Đan` → `Thuẫn` + `Hỏa` + `Phân` + `Truy` → bấm `Thi triển` (thấy vòng lửa và 3 lá khiên lửa quay quanh người) → bấm `V` đổi góc → bấm nút `Chịu đòn`.
- **Điều thấy:**
  - Ở trường hợp 1: Cả 3 cầu lửa đang bay lập tức biến mất khỏi màn hình ngay sau khi đổi góc (`Góc C → Góc A`), không thấy bay tiếp hay nổ trên bù nhìn.
  - Ở trường hợp 2: Toàn bộ vòng lửa và 3 lá khiên lửa biến mất hoàn toàn sau khi đổi góc (`Góc A → Góc B`), nhưng khi bấm `Chịu đòn` vẫn nhảy chữ `"Khiên -9"` và `"0"` trên đầu nhân vật — tức khiên trong logic vẫn đang bật dù trên màn hình hoàn toàn tàng hình.
- **Điều mong đợi:** Khi đổi góc `A / B / C` giữa chừng, đạn đang bay và vòng khiên đang hoạt động phải được giữ lại và vẽ đúng tọa độ theo góc nhìn mới (nhất quán với việc giữ lửa/vũng nước ở HM-01), không để lệch giữa trạng thái logic và hình hiển thị.
- **Ảnh chụp thật:**
  - Đạn đang bay ngay trước khi bấm `V`: ![Trước khi bấm V](./anh/loi-02a-doi-goc-mat-dan-truoc.png)
  - Ngay sau khi bấm `V` (cả 3 cầu lửa biến mất): ![Sau khi bấm V mất đạn](./anh/loi-02b-doi-goc-mat-dan-sau.png)
  - Khiên `Thuẫn` 3 lá lửa đang bật trước khi bấm `V`: ![Khiên trước khi bấm V](./anh/loi-02c-doi-goc-mat-khien-truoc.png)
  - Sau khi bấm `V` mất hẳn hình khiên nhưng bấm `Chịu đòn` vẫn hiện `"Khiên -9"`: ![Sau bấm V mất hình khiên nhưng vẫn đỡ đòn](./anh/loi-02d-doi-goc-mat-khien-sau-van-do-don.png)

---

### Lỗi 3 (Trung bình) — Nhóm `Thuẫn`: không phân biệt được bằng mắt giữa kiểu có `Truy` và không có `Truy` lúc mới bật
- **Bước làm lại:**
  1. Chờ hết hồi chiêu giữa mỗi lần thi triển.
  2. Bật lần lượt 8 kiểu `Thuẫn`: `Hỏa` (`0 ngộ`, `Phân`, `Truy`, `Phân + Truy`) và `Thủy` (`0 ngộ`, `Phân`, `Truy`, `Phân + Truy`).
  3. So sánh hình dáng vòng khiên trước khi bấm `Chịu đòn`.
- **Điều thấy:**
  - Kiểu có `Phân` tách thành **3 lá khiên lớn** quay rộng, phân biệt rất rõ với kiểu không `Phân` (5 ngọn nhỏ quay sát người).
  - Tuy nhiên, cặp **`0 ngộ` vs `Truy`** và cặp **`Phân` vs `Phân + Truy`** trông **gần như giống hệt nhau** về hình dáng, màu sắc và quỹ đạo quay lúc mới bật. Người chơi chỉ nhận ra có `Truy` sau khi chịu đòn và thấy đạn phản đòn bắn ra.
- **Điều mong đợi:** Khiên có `Truy` nên có dấu hiệu thị giác dễ nhận ra ngay lúc bật (ví dụ vòng khóa mục tiêu mờ, tia/mũi nhọn hướng ra ngoài hoặc sắc viền khác nhẹ) để đủ 24 kiểu phân biệt rõ bằng mắt.
- **Ảnh chụp thật:**
  - Đối chiếu 8 kiểu `Thuẫn` (mỗi kiểu bật khi đã hết hồi chiêu): ![So sánh 8 kiểu Thuẫn](./anh/loi-03-8-kieu-thuan-so-sanh.png)
  - Tổng hợp đủ 24 kiểu (`3 hình × 2 hệ × 4 trạng thái ngộ`): ![Tổng hợp 24 kiểu](./anh/tong-hop-24-kieu.png)

---

### Lỗi 4 (Trung bình) — `Phiến`: vùng lửa/nước hiển thị chạm hình bù nhìn hoặc lệch xuống dưới hướng mũi kiếm nhưng không trúng
- **Bước làm lại:**
  1. Đứng lệch phải bù nhìn rơm khoảng 1,5–2 thân người (như vị trí mặc định đi sang phải vài bước), có vòng mục tiêu vàng dưới bù nhìn bên trái.
  2. Chọn `Phiến` + `Hỏa` (`0 ngộ`), bấm `Thi triển` ở Góc C, sau đó bấm `V` đổi sang Góc A và Góc B rồi bấm `Thi triển` lại.
- **Điều thấy:**
  - Ở Góc C: quạt lửa quét sát ngay thân bù nhìn bên trái và phủ qua bù nhìn phía dưới nhưng **không nhảy sát thương** (chỉ khi áp sát thêm 1 bước mới nhảy `24`).
  - Ở Góc A và Góc B: nhân vật chĩa mũi kiếm sang trái về phía bù nhìn trên, nhưng cả dải quạt lửa và viền quạt xanh lại quét lệch xuống phía dưới-trái, đè qua đầu bù nhìn dưới và không hiển thị trúng rõ ràng trên mục tiêu đang khóa.
- **Điều mong đợi:** Quạt hiệu ứng `Phiến` khớp trục với hướng mặt/mục tiêu đang khóa và phạm vi sát thương trùng khít phần lửa/nước mắt thấy chạm vào bù nhìn trên cả 3 góc A, B, C.
- **Ảnh chụp thật:**
  - Góc C — quạt lửa chạm sát/phủ bù nhìn nhưng không trúng: ![Phiến Góc C chạm hình không trúng](./anh/loi-04a-phien-goc-C-cham-hinh-khong-trung.png)
  - Góc B — mũi kiếm chỉ sang bù nhìn trên nhưng quạt lửa lệch xuống bù nhìn dưới: ![Phiến Góc B lệch dưới](./anh/loi-04b-phien-goc-B-lech-duoi-bu-nhin.png)

---

### Lỗi 5 (Trung bình) — Bấm `Thi triển` trong bảng `Ngộ Pháp` lúc chiêu đang hồi sẽ tự đóng bảng và im lặng không ra chiêu
- **Bước làm lại:**
  1. Mở `Ghép chiêu` → chọn `Hỏa Thuẫn` → bấm `Thi triển`.
  2. Ngay sau đó (~200 ms, lúc nút HUD đang mờ hồi chiêu), mở lại `Ghép chiêu` → đổi sang `Tam Phân Thủy Thuẫn` → bấm `Thi triển`.
- **Điều thấy:** Bảng `Ngộ Pháp` đóng ngay lập tức, nút bên trái đổi nhãn thành `Tam Phân Thủy Thuẫn` (vẫn đang mờ `opacity: 0.5`), nhưng chiêu mới **không được thi triển** (trên sân vẫn là vòng `Hỏa Thuẫn` cũ) và không có bất kỳ thông báo đang hồi chiêu nào.
- **Điều mong đợi:** Trong Khu thử Hầm mỏ, khi bấm `Thi triển` từ bảng `Ngộ Pháp` nên tự xóa hồi chiêu để thử ngay kiểu vừa ghép — hoặc khóa nút `Thi triển` kèm hiển thị đang hồi chiêu để người chơi không tưởng bấm bị lỗi.
- **Ảnh chụp thật:** ![Bấm Thi triển lúc đang hồi chiêu](./anh/loi-05-thi-trien-luc-dang-hoi-chieu.png)

---

### Lỗi 6 (Nhẹ) — Chữ nổi `"Khiên -9"` đè lên số `"0"` khi bấm `Chịu đòn`, và tên dài đẩy nút HUD xuống 3 dòng chật sát viền
- **Bước làm lại:**
  1. Bật `Thuẫn` (có hoặc không có `Phân`/`Truy`) → bấm `Chịu đòn`.
  2. Mở `Ghép chiêu` → chọn `Kim Đan` + `Thuẫn` + `Hỏa` + `Phân` + `Truy` (tên mặc định 27 ký tự: `Tam Phân Truy Ảnh Hỏa Thuẫn`) hoặc tự nhập 20 ký tự in hoa (`ĐẠI HỎA PHỤNG HOÀNG!`) → bấm `Thi triển`.
- **Điều thấy:**
  - Khi bấm `Chịu đòn`, chữ `"Khiên -9"` và số sát thương `"0"` hiện chồng lên nhau (`Khiê[0] -9`), khó đọc.
  - Trên nút HUD rộng `132 px`, tên dài (20 ký tự in hoa hoặc tên mặc định 27 ký tự vượt cả mức `maxlength="20"` của ô nhập) làm nút phình cao từ `44 px` lên `49 px` và ép chữ xuống 3 dòng sát mép trên-dưới.
- **Điều mong đợi:** Tách vị trí dọc giữa `"Khiên -9"` và `"0"` (hoặc bỏ số `"0"` khi khiên đỡ trọn đòn); giới hạn hiển thị tên trên nút HUD gọn tối đa 2 dòng hoặc cắt gọn có dấu `...`.
- **Ảnh chụp thật:**
  - Chữ `"Khiên -9"` đè lên số `"0"`: ![Chữ Khiên -9 đè số 0](./anh/loi-06a-chu-khien-de-so-0.png)
  - Tên dài 20 ký tự in hoa ép 3 dòng sát mép nút HUD: ![Tên dài 3 dòng trên nút HUD](./anh/loi-06b-ten-dai-3-dong-nut-hud.png)

---

## 4. Các mục đã kiểm và chạy tốt
- **Giới hạn ngộ theo cảnh giới (`0, 1, 2`):**
  - `Luyện Khí (0 ngộ)`: khóa đúng cả `Phân` và `Truy`, hiện chữ `Trúc Cơ mới mở`.
  - `Trúc Cơ (1 ngộ)`: chọn `Phân` rồi bấm `Truy` tự đổi sang `Truy` (không bị chọn quá 1 ngộ).
  - `Kim Đan (2 ngộ)`: bật/tắt tự do cả 2 ngộ; khi hạ từ `Kim Đan → Trúc Cơ → Luyện Khí` tự cắt bớt ngộ về đúng 1 rồi 0.
- **Tự đặt tên chiêu & nhập liệu:**
  - Để trống (`""`) hoặc chỉ nhập khoảng trắng (`"     "`) đều tự quay về tên mặc định theo hình/hệ/ngộ hiện tại, không sinh nút trống.
  - Tiếng Việt đầy đủ dấu (`Hỏa Phụng Phần Thiên`, `Lửa & Nước <Thử>`) hiển thị đúng, không vỡ chữ, không chạy mã HTML.
  - Gõ các chữ trùng phím nóng (`V`, `C`, `T`, `K`, `Cách`) trong ô `Tên chiêu` không làm đóng bảng hay đổi góc/ra chiêu ngoài ý muốn.
  - Đổi hình/hệ giữ nguyên tên riêng đã nhập; xóa trống tên riêng thì gợi ý (`placeholder`) tự cập nhật theo tổ hợp mới.
- **Màn ngang `844×390`:** Toàn bộ bảng `Ngộ Pháp` hiển thị đủ, đọc rõ, bấm được mọi nút (`Cảnh giới`, `Hình`, `Hệ`, `Ngộ`, `Tên chiêu`, `Thi triển`, `Đóng`).
- **`Chỉ` (8 kiểu) & `Thuẫn + Phân + Truy` (khi không đổi góc):** Đạn `Chỉ` trúng đúng chỗ mắt thấy trên cả 3 góc `A, B, C`; `Thuẫn + Phân + Truy` khi bấm `Chịu đòn` bắn phản đòn trúng bù nhìn (9 sát thương) và trừ dần từng lá khiên đúng mô tả.
- **Thi triển liên tục:** Xả nhanh 24 lượt xen kẽ phím `T`, bấm nút HUD và đổi góc `V` không phát sinh lỗi JS hay kẹt nút.
