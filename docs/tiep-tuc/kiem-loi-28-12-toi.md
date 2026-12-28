# Ba lỗi Khang chụp tối 28/12

Khang: "E xem phần chọn trang bị vật phẩm không thể hiện được đang chọn cái nào, map chỗ này xe bọ lỗi chắn đường (hãy kiểm tra các map khi làm tránh lỗi), và khi chuyển từ thành ra map ruộng bị lỗi xuất hiện giữa map".

1. **Túi đồ, Trang bị: ô đang chọn không sáng.** Luật `#nhan-vat .o{...}` cùng độ ưu tiên với `#nhan-vat [aria-pressed=true]`, khai sau thì đè mất nền và viền. Cần luật `#nhan-vat .o[aria-pressed=true]`.
2. **Ruộng, cầu gỗ cạnh lối sang thành: xe chở bao chắn cầu.** Ảnh chụp: người đứng sát xe, không đi qua được.
3. **Thành sang Ruộng bị đưa ra giữa map. Đã xác nhận:** điểm đến `[2330, 2030]` trong `cua` của `canh-thanh.js` đang bị vật chặn (`CANH.ruong.chan` trả về true), nên `sangCanh` trong `di.js` đặt người về `batDau`. Bảy điểm đến giữa các khu còn lại không bị chặn.

Nên thêm một bài thử chạy sau mỗi lần sửa map: mọi điểm đến của `cua` không bị chặn, và đi bộ được từ đó tới các lối ra.
