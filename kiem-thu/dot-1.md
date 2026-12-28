# Kiểm thử đợt 1 · Trung Châu

**Bản đã kiểm** — [`443df9bcb7027f6b1d8a1872f5636a9c3e89d7ac`](https://github.com/khang214204-design/TTPvP-pixel/commit/443df9bcb7027f6b1d8a1872f5636a9c3e89d7ac) trên `claude/relaxed-mayer-8igmtb`, ngày 28/12/2026.

**Chưa kiểm được** — Điện thoại Android và iPhone thật, cảm giác điều khiển khi chơi lâu, mọi tổ hợp nhân vật và lựa chọn truyện, mọi mép vật cản và một lượt tự đánh trùm từ đầy máu đến hết máu. Chưa kiểm hai lỗi lưu của chế độ Thử trong chế độ Truyện.

**Mốc đối chiếu** — So với [`56a82f8`](https://github.com/khang214204-design/TTPvP-pixel/compare/56a82f8...443df9b), commit `443df9b` chỉ đổi ba tệp hướng dẫn và tiến độ. Mã game, dữ liệu và bài thử không đổi. Báo cáo giữ kết quả 01–04 và các lượt kiểm liên quan từ `56a82f8`, bổ sung ba mục kiểm lại, phần giao diện, chuyển tộc và lỗi 05 trên bản mới nhất.

**Kết quả** — Cả ba lỗi được yêu cầu kiểm lại đều đạt. Còn 3 lỗi vừa và 2 lỗi nhẹ. Chưa gặp lỗi khiến người chơi không thể tiếp tục trong các lượt đã chạy. Ưu tiên kiểm lại hai lỗi lưu vật phẩm sau khi sửa.

Chạy bản web cục bộ bằng Chromium 133 và Playwright. Dùng bài thử trong `map/trung-chau/bo-ve/` và các lượt kiểm tra bổ sung. Mô phỏng chạm trên màn ngang 800 × 360 và một số cỡ lân cận. Các bài thử có đặt sẵn vị trí, giờ, ví, túi, trạng thái truyện hoặc gây sát thương trực tiếp để tách riêng từng tình huống. Đường dẫn mã dưới đây tính từ `map/trung-chau/choi/` tại commit đã kiểm.

## Kiểm lại ba lỗi đã sửa ở 56a82f8

| Nội dung | Kết quả đã chạy thử |
| --- | --- |
| Ô đang chọn trong Túi đồ và Trang bị | **Đạt.** Trên màn 800 × 360, chạm lần lượt ô thứ 1 → 2 → 3 → 1 ở mỗi thẻ. Mỗi lượt chỉ có một ô sáng. Nền ô chọn là `#2b4a63`, viền `#ffe9b8`. Ô cũ trở về nền tối. Đã xem ảnh chụp cả hai thẻ. |
| Xe ở cầu gỗ Ruộng bậc thang | **Đạt trên đường đã thử.** Dùng cần điều khiển mô phỏng đi từ (2330, 2030) qua cầu tới gần (2007, 1835) rồi đi ngược lại. Mỗi lượt 56 bước ở nhịp 1/30 giây. Không bước nào bị đánh dấu chặn, không cần né xe. |
| Từ Thanh Hà thành sang Ruộng | **Đạt.** Đặt nhân vật vào cửa tại (905, 695) ở Thành để game tự chuyển khu. Kiểm tra sau khi nạp xong, nhân vật đứng đúng (2330, 2030) bên đầu cầu, đi tiếp được. |

## Kiểm bổ sung theo bản giao việc mới

- **Nút trên bản đồ.** Ở 800 × 360, sau khi gắn đủ ba đan, một phù và pháp bảo, cả 20 nút được đo đều nhận đúng tại tâm. Khi đo cả mép, 4 điểm cách tâm 21 px nhận sang nút khác. Lỗi 03 và 05 mô tả hai tình huống riêng biệt.
- **Công pháp.** Trong chế độ Thử ở Kiếm tông, đã chạm lần lượt 28/28 ô. Mỗi ô được chọn đều hiện đúng tên trong bảng bên trái. Đã thay tuyệt kỹ bằng Vô Lượng Kiếm Vực và gán Thanh Quang Kiếm Khí vào ô 1. Đóng rồi mở lại bảng vẫn đúng bộ vừa gán. Tâm pháp hiện “Chưa mở”, thẻ Chung có thông tin đánh thường. Trong Truyện sau khi nhập môn, chỉ chiêu đã học được mở.
- **Tạo nhân vật.** Chỉ hiện Nhân tộc và Ma tộc. 40 lần tạo ngẫu nhiên trong `thu_toc.js` chỉ ra hai tộc này. Chọn sừng chuyển sang Ma tộc và vào truyện được.
- **Bản lưu cũ.** Dùng hồ sơ Hồ tộc “Thanh Vân” tại bước `heo-rung` ở Ruộng. Có lời mời tạo lại. Chọn Nhân tộc giữ đạo hiệu, tóc, miệng, bước truyện và ba manh mối, bỏ tai và đuôi cũ. Thử riêng khi chọn Ma tộc rồi tải lại vẫn giữ đạo hiệu, bước truyện, khu, ba manh mối, 3 thuốc, 7 Da heo, 2 Hồi Tuyền Đan, ô đan và Thiết Kiếm đang mặc. Cả hai lượt vào lại đều không hỏi lần nữa. Chưa thử hết từng tộc cũ.
- **Bài thử trong kho.** Đã chạy lại `thu_duong.js`, `thu_menu.js`, `thu_tiem.js`, `thu_toc.js`, `thu_truyen.js` và `thu_thanh.js`. Cả sáu báo đạt ở lượt cuối. Lượt đầu của `thu_toc.js` hết thời gian vì bản chạy cục bộ thiếu dữ liệu nhân vật nữ. Đã lấy đủ các tệp cần dùng từ đúng commit và chạy lại thành công.

## 01 · Tab giữ dữ liệu cũ có thể ghi đè giao dịch mới

**Mức vừa · Thanh Hà thành · Đã chạy thử** — Chế độ Thử, hai tab cùng trình duyệt, cùng địa chỉ game và cùng dữ liệu lưu.

1. Chuẩn bị 100 linh thạch, 2 Da heo, chưa có vũ khí và chưa được giảm giá. Mở hai tab A và B ở `#thanh` trước khi mua.
2. Tại A, vào Tiệm rèn, mua Thiết Kiếm giá 100, mở Túi đồ và bấm **Mặc**. Tải lại A. Kiếm vẫn đang mặc, ví còn 0, hệ số sát thương là 1,05.
3. Giữ nguyên B từ đầu, mở Tiệm rèn tại B, chọn **Bán đồ** rồi **Bán hết, được 2**. Tải lại A.

**Thực tế** — A có 102 linh thạch, không còn da, kiếm biến mất khỏi cả túi và ô vũ khí. Hệ số sát thương trở về 1. Đã tái hiện bằng nút mua, mặc và bán trên giao diện sau khi thiết lập dữ liệu thử.

**Mong đợi** — Nếu cả hai giao dịch được chấp nhận, ví còn 2, hết da và kiếm vẫn đang mặc. Nếu B dùng dữ liệu cũ, giao dịch đó không được ghi đè lần lưu mới của A.

**Vị trí nghi ngờ** — `danh-tieng.js` dòng 6–7, 11, 15 đọc và ghi ví theo bản trong bộ nhớ từng tab. `do.js` dòng 26–27, 35, 39–40 nạp và ghi lại cả túi lẫn trang bị khi giao dịch.

## 02 · Mất hai thuốc từ rương ẩn sau khi tải lại

**Mức vừa · Hang linh thạch · Đã chạy thử** — Chế độ Thử, `#hang`, hồ sơ chưa mở rương.

1. Bắt đầu với 3 thuốc trị thương, 0 linh thạch. Tới gần vách nứt ở (2366, 520), đánh vách ba lần rồi chui qua khe.
2. Tới gần (2310, 288), bấm **Mở rương**. Xác nhận có 5 thuốc và 10 linh thạch. Không uống thuốc.
3. Tải lại trang, đọc số thuốc rồi vào khe và bấm mở rương lần nữa.

**Thực tế** — Ví vẫn có 10 linh thạch, thuốc trở về 3. Rương đã được đánh dấu mở và không trả lại hai thuốc.

**Mong đợi** — Tải lại vẫn có 5 thuốc và 10 linh thạch. Mở lại rương không cộng thêm.

**Vị trí nghi ngờ** — `canh-hang.js` dòng 9, 16 lưu cờ mở rương và cộng thuốc. `nut-map.js` dòng 14 khởi tạo 3 thuốc. `do.js` dòng 26–27 lưu túi và đồ mặc ở chế độ Thử, chưa thấy lưu biến thuốc tại đây. Truyện có đường lưu riêng ở `truyen/truyen.js` dòng 15, 53.

## 03 · Nút nói chuyện che nhiệm vụ và nhận nhầm thao tác

**Mức vừa · Làng, gần Tô Vân Nương · Đã chạy thử** — Giao diện cảm ứng ngang, chế độ Thử.

1. Mở `#lang`, để hiện nhiệm vụ **Người mua không lộ mặt**. Đứng bên trái Tô Vân Nương, nhân vật ở (1350, 713), NPC ở (1420, 705).
2. Quan sát lúc nút tên NPC hiện ra trên màn 800 × 360. Thử lại ở 667 × 375 và chạm giữa khung nhiệm vụ khi nút còn hiện.

**Thực tế** — Ở 800 × 360, nút tên che khoảng 20 px bên trái khung nhiệm vụ. Ở 667 × 375, chạm tâm khung khoảng (477, 81) thì `#noi-chuyen` nhận sự kiện, `NutMap.tuDi` vẫn là `false`. Bài `thu_giao_dien.js` cũng bắt được hiện tượng này khi Thẩm giặt áo đi gần giếng.

**Mong đợi** — Đọc được lời nhắc và bấm khung để tự đi kể cả khi có NPC đứng gần. Nút nói chuyện chỉ nhận chạm ở vùng riêng của nó.

**Vị trí nghi ngờ** — `nut-map.js` dòng 38, 41, 57–58 xử lý hai nút và đặt nút tên theo vị trí NPC. `nut-map.css` dòng 18–21, 35 quy định kích thước và vùng chạm.

## 04 · Có thể dừng ngay trong vùng được đánh dấu chặn

**Mức nhẹ · Làng, gần giếng · Đã chạy thử** — Đo theo từng bước mô phỏng, không bay.

1. Mở mới `#lang`, đặt nhân vật ở (1644, 1032), không giữ hướng, gọi `Di.buoc(0)`. Điểm đầu không bị chặn.
2. Giữ phím phải đúng 7 bước `Di.buoc(1/30)` rồi nhả phím. Chạy thêm 30 bước không nhập hướng. Để tái hiện đúng nhịp, thực hiện các bước này liên tiếp trong cùng một lần đánh giá trên trang.
3. Đọc `Di.canh().chan(Di.ng.x, Di.ng.y)` và `BayCao.chan(Di.ng.x, Di.ng.y)`. Thử đi sang trái.

**Thực tế** — Ở bước 7, nhân vật đến gần `(1689.985, 1024.480)`. Cả hai phép kiểm đều trả về `true` và vẫn vậy sau khi đứng yên. Đi sang trái thoát được. Ở Thanh Hà thành, đi từ (582, 1296) sang phải với cùng nhịp cũng ghi nhận điểm bị chặn tại bước 10 và 13. Chưa thấy đi xuyên hẳn một bức tường.

**Mong đợi** — Đi bộ hoặc trượt dọc vật cản phải kết thúc mỗi bước ở vị trí được phép đứng.

**Vị trí nghi ngờ** — `di.js` dòng 15–18, 26–28 kiểm trước theo khoảng cách `v`, sau đó cập nhật vị trí theo khoảng cách `w`. Đối chiếu với phép kiểm tại `canh.js` dòng 54. Đây là giả thuyết về nguyên nhân.

## 05 · Chạm gần mép trái nút thuốc có thể tiêu nhầm đan

**Mức nhẹ · Làng, hàng thuốc và đan trên bản đồ · Đã chạy thử** — Màn cảm ứng ngang 800 × 360, chế độ Thử.

1. Gắn Hồi Tuyền Đan vào ô đan đầu, ngay bên trái thuốc trị thương. Chuẩn bị 2 đan và 3 thuốc. Hạ khí huyết còn khoảng 40/100, để cả hai nút sẵn sàng.
2. Chạm tại (744, 151), cách tâm nút thuốc khoảng 20 px về bên trái. Điểm này nằm trong khoảng trống giữa hai hình tròn, gần tâm thuốc hơn tâm đan. Đối chiếu bằng cách chạm ở (747, 151) trong lượt mới cùng điều kiện.

**Thực tế** — Tại (744, 151), Hồi Tuyền Đan giảm từ 2 xuống 1, thuốc vẫn còn 3. Tại (747, 151), thuốc giảm từ 3 xuống 2, đan vẫn còn 2. Tâm nút thuốc khoảng (764, 151), tâm đan khoảng (722, 151). Tâm cả hai nút hoạt động đúng.

**Mong đợi** — Theo tiêu chí vùng chạm 44 px của `../bo-ve/thu_giao_dien.js`, chạm lệch 20 px về phía trái nút thuốc không nên tiêu vật phẩm ở ô bên cạnh.

**Vị trí nghi ngờ** — `nut-map.js` dòng 8 đặt nút thuốc. `do.js` dòng 78 đặt các ô nhanh. `nut-map.css` dòng 6 và 21 co khoảng cách theo màn hình và mở rộng vùng chạm. Ở cỡ này, hai tâm cách nhau khoảng 42,3 px.

## Các lượt đã chạy

| Phần | Kết quả và giới hạn |
| --- | --- |
| Đi lại | `thu_duong.js` và `thu_qua_cua.js` đã kiểm đường tới các điểm tương tác thông thường và chuyển khu hai chiều Làng ↔ Ruộng, Làng ↔ Hang, Ruộng ↔ Thành. Xác nhận đúng khu đích. Thử riêng khe ẩn bằng `thu_hang.js`. |
| Việc nhờ | Hoàn thành 19/19 việc khác nhau bằng `thu_lang.js` và lượt bổ sung. Làng 5, Ruộng 5, Hang 4, Thành 5 tính cả **Nhắn một lời** lúc 21 giờ. Bài cố định lúc 11 giờ chỉ gặp 4 việc ở Thành vì người gõ mõ chưa xuất hiện. |
| Truyện và lưu | `thu_truyen.js` từ màn chính qua Làng, Ruộng đến cổng Thành, chọn cứu Đương Khang nhỏ. Chơi tiếp đúng người và vị trí ở lượt đã kiểm. `thu_thanh.js` dùng bản lưu dựng sẵn, thử hai nhánh xử lý ở tửu quán, vào Kiếm tông và đi tới đoạn sau kho. Mở lại đúng phái, cảnh giới và linh căn. |
| Chiến đấu | `thu_nham.js`, `thu_ket.js` và `thu_menu.js` kiểm tự nhắm, kéo hủy chiêu, 7 lượt dùng chiêu không kẹt. Phím cách ở Ruộng làm nhân vật né, tiêu hao sức và đáp ở điểm hợp lệ. Đương Khang phát đủ tín hiệu vào trận, dưới nửa máu và bị hạ khi thử sát thương có kiểm soát. |
| Quái và vật phẩm | `thu_quai_roi.js` ghi nhận 8 heo rơi 11 linh thạch, ví tăng 11. Đã thử gọi quái trở lại, độc nhện, giải độc, đá rơi và rời ngách. |
| Tiệm và túi | `thu_tiem.js` kiểm mua hai đan trừ 12, bán da và nanh được 10, mặc mũ rồi mở lại, giá giảm theo danh tiếng. Thử riêng một tab với 100 linh thạch, gọi mua Thiết Kiếm 50 lần chỉ thành công 1 lần, ví dừng ở 0. Yêu cầu bán 20 khi có 2 da chỉ thu 2 linh thạch, bán tiếp không cộng. |
| Màn hình ngang | Đã xem màn chơi và Hàng rong ở 800 × 360. Các nút đang hiện ở thẻ Đan nhận đúng chạm tại tâm và cao ít nhất 44 px. Lỗi 03 phụ thuộc vị trí NPC nên có thể không xuất hiện nếu chỉ đo lúc đứng yên ở điểm xuất phát. |
