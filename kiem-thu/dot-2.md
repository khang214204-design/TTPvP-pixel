# Kiểm thử đợt 2 · Bản đồ, cài đặt và lưu truyện

**Ưu tiên sửa giao dịch ở thẻ cũ.** Mua Thiết Kiếm mất 100 linh thạch nhưng bản lưu không có kiếm. Chưa nên đóng lỗi đồng bộ hai thẻ cho chế độ truyện.

Đã chạy thử trên bản `fc70ccbc912143ecb2856cd587cf6b633b1a7989` của `claude/relaxed-mayer-8igmtb`. Đối chiếu đến `e2e27f5` chỉ thay hai tài liệu tiến độ và quyết định. Chromium qua Playwright, máy chủ cục bộ, mô phỏng cảm ứng. Toàn bộ dữ liệu thử nằm trong hồ sơ trình duyệt tạm. Chưa kiểm trên điện thoại thật. Đường dẫn mã dưới đây tính từ `map/trung-chau/choi/`.

| Bài gốc đã chạy thử | Kết quả |
|---|---|
| `bo-ve/thu_dot_1.js` | 18/18 kiểm tra đạt, mã thoát 0 |
| `bo-ve/thu_ban_do.js` | 70/73 đạt, mã thoát 1. Cả ba lần trượt đều ở thẻ Trò chơi. Không ghi nhận lỗi JavaScript trong hai bộ này. |

## 01 · Cao · Mất tiền khi thẻ cũ mua đồ

**Đã chạy thử.** Tạo bản lưu ở Thanh Hà thành, bước `nguoi-mua`, vị trí (1550, 1050), ví 500, túi trống. Mở cùng truyện ở A rồi B. Sau khi A nhận cảnh báo, quay lại A. Trong môi trường thử mở tiệm bằng `NhanVat.tiem('tho-ren')`, chạm nút mua Thiết Kiếm giá 100 trên giao diện. Chưa đi hết hội thoại NPC để mở tiệm.

| Sau khi mua | Ví | Kiếm trong túi | Kiếm trong bản lưu |
|---|---:|---:|---:|
| A, thẻ cũ | 400 | 1 | 0 |
| B, thẻ đang giữ quyền lưu | 400 | 0 | 0 |
| B sau tải lại | 400 | 0 | 0 |

**Chỉ đọc mã để tìm nguyên nhân.** `do.js:25–28,40` trừ tiền qua `DanhTieng.tieu` trước khi lưu túi truyện. `truyen/truyen.js:16–17` từ chối lưu ở thẻ đã nhường quyền. Ví dùng chung vẫn thay đổi.

**Đề nghị Claude** kiểm quyền ngay trước khi thay đổi ví hoặc túi, khóa giao dịch ở thẻ cũ và báo cần tải lại. Nếu lưu không thành công, không để tiền và vật phẩm lệch nhau. Thử thêm bán, nhặt thưởng và đổi thẻ khi tiệm đang mở. Điều kiện đạt là giao dịch bị từ chối giữ nguyên 500 và túi trống, hoặc giao dịch hợp lệ có 400 và đúng một kiếm sau tải lại.

## 02 · Cao · Thẻ đã nhường vẫn xóa được truyện đang chơi

**Đã chạy thử.** A còn 4 thuốc. Mở B, dùng một thuốc và chọn Lưu, còn 3. A hiện cảnh báo thẻ khác, bấm Lưu ở A hiện “Chưa lưu được” và B vẫn có 3. Tuy nhiên, vào Cài đặt → Trò chơi ở A, bấm Xoá truyện lần đầu vẫn còn bản lưu, lần hai làm mất khóa `truyen-chuong-1` ở cả hai thẻ. Gọi lưu lại trên B khi B còn mở khôi phục được 3 thuốc. Có khoảng thời gian không có bản lưu và việc xóa có thể bị đảo ngược. Chưa kết luận mất vĩnh viễn.

**Chỉ đọc mã.** `truyen/truyen.js:103` xóa trực tiếp, khác đường lưu có kiểm tra quyền. Kiểm quyền lần nữa lúc xác nhận, chặn xóa từ thẻ cũ. Khi thẻ hợp lệ xóa, thử để thẻ còn lại qua ít nhất một chu kỳ tự lưu và tải lại cả hai. Truyện không được tự xuất hiện lại.

## 03 · Thấp · Vùng chạm nút Về thiếu chiều rộng

**Đã chạy thử.** Mở Cài đặt → Trò chơi ở chế độ đi thử. Nút Về đo được 42 × 44 px CSS trên 667 × 320, 800 × 360 và 844 × 390. Bài gốc loại kích thước dưới 43,5 px. 1280 × 800 đạt. Nút vẫn đưa về sảnh. Kích thước chữ có thể thay đổi theo phông khả dụng. Đặt chiều rộng tối thiểu 44 px cho nút hành động trong `cai-dat.css`, chạy lại cả bốn cỡ.

## Phạm vi đã chạy thử thêm

| Nội dung | Quan sát |
|---|---|
| Hai thẻ đi thử | Bài gốc cho cùng ví 302, một Thiết Kiếm và một Giày Cỏ sau đồng bộ. Tải lại còn đủ. Phân biệt với lỗi 01 trong truyện. |
| Rương và thuốc | Đi thử tăng 3 → 5, tải lại còn 5. Trong truyện, đặt trạng thái thử tại Hang, chạm Mở rương nhận 2 thuốc và 10 linh thạch. Thử lại sau tải trang báo rương trống. Uống một thuốc, tải lại còn 4. |
| Chơi lại | Xóa ở thẻ đang giữ quyền, sảnh hiện Bắt đầu. Tạo nhân vật mới đến bước đầu với 0 thuốc, chưa mở rương. Chuyển thẳng đến Hang và kích hoạt rương nhận 2 thuốc. Ví giữ 410 rồi tăng lên 420. Cần chốt ví dùng chung giữa các lượt có đúng ý thiết kế. Cổng Hang đang khóa trong truyện nên đây là thử trạng thái, không phải đi xuyên cổng. |
| Nói chuyện | Bài gốc thử 19 vị trí ở thôn trên mỗi cỡ trong 5 cỡ màn hình. Thử thêm 667 × 320, cỡ To, các vị trí hiện nút gồm thôn 6, ruộng 1, hang 2, Kiếm tông 3, thành 9. Không ghi nhận chồng khung nhiệm vụ, bản đồ nhỏ, nút cài đặt hay nút đánh tại các vị trí này. |
| Nút vật phẩm | 667 × 320, gắn đủ đồ, cỡ To. Chạm lần lượt tâm thuốc, ba đan, phù, pháp bảo. Nhận đúng thứ tự 1–6. Bài gốc kiểm thêm quanh tâm, khoảng cách tâm nhỏ nhất 44,2 px. Chưa đo tỷ lệ bấm nhầm bằng ngón tay thật. |
| Vật cản và dân cư | 19.599 bước ở 5 khu, không dừng trong ô chặn. Dữ liệu người qua đường đều là Nhân tộc kể cả Thanh Hà thành. Không suy rộng sang người ở sảnh. |
| Bản đồ | Chạm mini map và phím M. Mở tầng vùng, khu, thiên hạ, trở lại chơi. 5 khu có mốc. 390 × 844 xoay giao diện, chạm đúng Kiếm tông. Trong truyện tại thôn, bước người mua có đích Đệ tử gác cổng ở thành, bản đồ chọn thôn, hiện dấu vị trí và một cờ nhiệm vụ. Chưa đo độ lệch từng pixel của cờ. |
| Tự đi xa | Đặt vị trí (3200, 340) ở thôn rồi chọn Thanh Hà thành trên bản đồ. Bước lấy thuốc dừng ở cổng bắc, bước lên ruộng qua thôn rồi dừng trước cầu gỗ. Cả hai có thông báo đúng và tắt tự đi. Bước người mua đi qua ruộng, đến thành (960, 700) rồi dừng. |
| Cài đặt | Phím O và bánh răng. Nhạc 30 rồi 0, tiếng động 50, Nhẹ máy, hiện số khung, tắt rung, cần đứng yên, nút To, độ rõ 70. Cần di chuyển được, kiểm tra lại các giá trị sau tải trang. Thử Lưu, Về, xác nhận xóa. Chưa đánh giá âm lượng bằng tai hay cảm giác rung thực tế. |

**Thứ tự kiểm lại sau sửa** — Chạy hai bài gốc, thêm ca mua đồ và xóa truyện từ thẻ cũ vào bài hồi quy. Chỉ kết luận phần truyện đạt sau khi kiểm cả ví, túi và bản lưu ở thẻ mới sau tải lại.
