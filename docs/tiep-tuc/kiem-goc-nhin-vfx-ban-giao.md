# Bàn giao Claude và Gemini · Góc nhìn từ trên chếch xuống

Khang đã duyệt hướng hình ảnh. Bản thử cần duyệt trước khi nhân rộng. Mốc đối chiếu là bản fc70ccb của TTPvP. Giữ riêng công việc này với PR kiểm thử đợt 2.

## Mục tiêu chung

Thay đổi cảm giác nhìn khi **đang chơi**. Người chơi nhìn chếch từ trên xuống, nhìn thấy cả mặt đường, mái và mặt đứng công trình, nhận ra khoảng cách giữa các lớp cảnh. Giữ nét pixel, màu trầm và chất tiên hiệp. Không dùng lại ảnh hoặc video tham khảo làm tài sản game.

Không chốt góc 35–45°. Đó là ước lượng trước đây, chưa có phép đo. Hệ số 0,5 trong phép tính mặt đất cũng không cho biết trực tiếp góc máy của hình vẽ. Với cảnh 2D, chỉ thu nhỏ nhân vật hoặc dịch camera sẽ không làm lộ thêm mặt mái và lưng nhân vật. Hãy thử một cụm cảnh trước khi quyết định khối lượng vẽ lại.

## Claude · Bản thử có thể bật và tắt

1. Ưu tiên xử lý rủi ro tiến độ và ví ở đợt 2. Tạo bản thử góc nhìn riêng sau đó, giữ bản cũ để so sánh cùng vị trí, cùng buổi và cùng trang bị.
2. Ở giếng Vãn Hòa thôn, lấy một khung có giếng, ghế đá, NPC và lối đi. Gửi Gemini ảnh gốc cùng đường biên vật cản và điểm đặt chân. Chốt cách chiếu mặt đất trước khi sửa chuyển động. Nếu đổi phép chiếu, rà cả đổi tọa độ chạm, hướng ngắm, đường đi, bóng, thứ tự che khuất và dấu trên minimap.
3. Thử camera bám êm, giữ hướng khi đổi chiều ngắn. Tại Ruộng bậc thang, kiểm tra trùm ở cả hai mép màn hình. Khi Đương Khang khóa hướng húc, phải nhìn thấy chân người chơi, đường húc và ít nhất một hướng né. Không để camera giật theo từng lần đánh hay kéo nút điều khiển.
4. So sánh hai cú Xuyên Vân Kiếm trúng và trượt. Giữ nguyên thời gian, vùng trúng, sát thương và cửa sổ nối đòn hiện tại. Dành điểm lóe mạnh nhất cho lúc có va chạm. Kiểm tra cả chế độ Nhẹ máy và tắt rung.

## Gemini · Hình ảnh và chuyển động

1. Dựng một phương án mới cho chính cụm giếng. Cho thấy thay đổi ở độ mở miệng giếng, mặt ghế, phần đỉnh đầu và vai nhân vật. Giữ vị trí chân, hướng sáng, tỷ lệ cửa so với người và độ nét pixel nhất quán. Ghi rõ phần nào dùng lại, phần nào cần vẽ thêm.
2. Với Ruộng bậc thang, tách lúa sát máy, nền giao chiến và bờ xa bằng độ tương phản. Cây che người thì giảm độ đậm. Đất khô bật bụi, ruộng ướt bật bùn và gợn nước. Không phủ sương lên cảnh báo.
3. Kiếm tông lấy đà bằng vai và thân, mũi kiếm gom sáng, vạt áo theo sau nhịp lao. Vệt kiếm tắt trước khi che lần đâm kế. Khi trượt, bỏ chớp va chạm. Hạn chế rung và hạt bay ở đòn thường.

## Bằng chứng gửi Khang duyệt

- Hai ảnh cũ và mới cùng vị trí tại giếng. Chỉ ra điểm khác nhau về phối cảnh, không đổi tỷ lệ phóng để tạo cảm giác khác biệt.
- Một đoạn chạy qua sau cây, đổi hướng và chạm đến NPC. Một đoạn né húc, phản đòn trúng rồi đánh trượt. Quay ở tốc độ thường, có giao diện thật.
- Kiểm trên 667 × 320 và 800 × 360, cỡ nút To. Ghi máy thử, số khung hình trước và sau, các điểm chạm lệch hoặc vật thể che người. Chỉ rõ nếu dùng trình giả lập.
- Dừng ở hai cảnh trên để duyệt. Chưa thay toàn bộ bản đồ, nhân vật hoặc hệ thống vật lý.

## Mốc tham khảo

Hai clip Khang gửi (game 3D "Ash of Light"), giữ ngoài kho theo luật không đưa video game khác lên GitHub. Chỉ học cách nhìn, phân lớp và phản hồi đòn.
