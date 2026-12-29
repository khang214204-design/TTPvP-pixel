# Khu thử Hầm mỏ

Một căn hầm nhỏ dựng ở ba góc nhìn để Khang chọn. Không nối vào map hay truyện nào.

- **Vào:** Cài đặt, Trò chơi, Khu thử Hầm mỏ. Thẳng bằng địa chỉ: `#ham-a`, `#ham-b`, `#ham-c`. Vào từ Cài đặt thì ra góc C. Ra: Cài đặt, Trò chơi, Rời Hầm mỏ. Đang chơi truyện thì truyện được lưu trước, ra là về đúng chỗ.
- **Góc A:** chéo 30 độ như các khu cũ. **Góc B:** chéo, chúc xuống 40 độ. **Góc C:** nhìn thẳng, chúc 40 độ (Khang bảo lấy thử 29/12). Cùng bố cục, đổi lúc nào cũng được, người đứng nguyên chỗ. Ảnh: `anh/so-a-b.webp`.
- **Nút:** Góc (V), Ghép chiêu (C), Thi triển (T). Bật Cháy và dập trong Cài đặt thì thêm Hỏa Đạn (Z), Ngưng Thủy (X), Dựng lại.

## Ghép chiêu "Ngộ Pháp", bản thử (`choi/ghep-chieu.js`)

Khang duyệt cách làm 29/12/2026. Một chiêu = hình (Chỉ, Phiến, Thuẫn) + hệ (Hỏa, Thủy) + ngộ (Phân, Truy); số ngộ theo cảnh giới 0, 1, 2; người chơi tự đặt tên. 24 kiểu từ 6 bộ hiệu ứng.

- **Phân:** tách ba, sức chia cho ba nhánh. **Truy:** đuổi mục tiêu, bay chậm hơn. Ngộ không làm tổng sức lên một người tăng.
- Khiên có Truy thì bắn trả kẻ ở gần. Có cả Phân thì mỗi lần bắn mất một lá khiên. Nút Chịu đòn (hiện khi chọn Thuẫn) để thử khiên.
- Sức, tầm, hồi chiêu là số thử. Chưa tính linh lực. Thử: `node bo-ve/thu_ghep.js` (`SO=1` để in bảng sát thương).

## Luật cháy, bản nháp, tắt sẵn (`choi/chay.js`, chỉ chạy trong khu thử)

- Rơm, vải, bao rất khô: chiêu Hỏa nhẹ cũng bén. Thùng, bàn, cọc gỗ, rào: chiêu vừa trở lên. Đá: chỉ ám đen. Xe gỗ cháy như thùng.
- Cháy 2 giây thì lan sang đồ khô gần đó, nhiều nhất 8 đám một lúc. Cháy hết thì thành than, sau đó tự liền lại.
- Nước dập lửa, làm ướt đồ 10 giây (ướt không bén), để lại vũng nước. Chum nước vỡ cũng dập lửa quanh nó.
- Đứng sát lửa mất 2 khí huyết mỗi nửa giây.
- Khung chống hầm, ống thông gió chỉ cháy đen, không sập.

Các con số trên do Claude tự chọn, chờ Khang duyệt đề xuất vật lý. **Khang 29/12: chưa cần làm vội**, đừng làm thêm.

## Đồ theo tiên hiệp (Khang 29/12/2026)

Khang nhắc bỏ chi tiết không phải tiên hiệp. Đã thay: đường ray thành lối ván gỗ; xe goòng sắt thành xe gỗ bánh gỗ; ống nẹp sắt thành ba thân linh trúc bó dây mây, van đá khắc trận văn; thùng đai sắt thành sọt tre đựng quặng và lu gốm; hòm gỗ ghép mộng; cột chống buộc dây mây, dán phù; trên bàn là hồ lô, bát gốm, đèn dầu. Thêm trận văn mòn khắc trên sàn. Chỗ đặt, tên loại và luật vỡ giữ nguyên. Mã ở `ma-ve/do_ham.py`.

## Sửa

- Vẽ lại: `cd ma-ve; python3 ham.py a; python3 ham.py b; python3 ham.py c`, rồi mở trang ở cổng 8123 và chạy `bo-ve/chup_mini.js ham-a ham-b ham-c`, `bo-ve/chup_xa.js ham-a ham-b ham-c`.
- Thử: `node bo-ve/thu_ham.js`, khoảng 15 giây.
- **Chưa làm:** đá rơi ở đoạn sập, múc nước giếng.
