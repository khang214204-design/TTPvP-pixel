# Kế hoạch bước 1: thử góc B 40° ở hầm mỏ

29/12/2026. Lập sau khi đọc mã hiện tại. **Chưa làm, chờ Khang duyệt.** Chỉ một phòng hầm, không đụng map cũ.

## 1. Làm gì
Một **khu thử** tên "Hầm mỏ", vào từ Cài đặt, không nối với map cũ. Cùng một bố cục xuất **hai bản A và B** để so công bằng, đổi qua lại trong lúc chơi. Trong phòng: đường ray, xe đẩy, ống thông, đá sập, di hài, lối ra.

## 2. Dùng lại được
| Phần | Ở đâu | Ghi chú |
| --- | --- | --- |
| Bộ dựng khối, vân, bóng | `bo-ve/cheo.py`, `nen_cheo.py` | Đổi phép chiếu; `bo-ve/mau_goc_nhin.py` đã làm thử cách đổi sang B trên ảnh tĩnh |
| Đồ trong hang, ánh sáng cố định | `hang-linh-thach/ma-ve/`, `choi/canh-hang.js` | Có sẵn ray, đá, **đá rơi có báo trước** cho đoạn sập |
| Khung khu, xếp trước sau, đèn, cắt ảnh cho đỡ lag | `choi/canh.js` | Giữ nguyên |
| Đi lại, chạm cần, tự tìm đường, né đánh | `choi/di.js`, `dan.js` | Chỗ chặn tính trên màn nên khu mới khai thẳng theo hình B |
| Người, chiêu, túi, lưu | | Thử bằng hình người hiện có trước |

## 3. Phải đổi hoặc kiểm
| Chỗ | Vì sao |
| --- | --- |
| Phép chiếu trong bộ dựng | A: cao bằng 0,5 lần; B: khoảng 0,64 lần (sin 40°), chiều đứng thấp đi |
| Bóng tròn dưới chân, vòng ngắm, vùng trúng chiêu, hiệu ứng chiêu | Đang vẽ bầu dục theo góc A; trong B có thể trông dẹt. Kiểm, chỉ sửa chỗ lệch thấy rõ |
| Tốc độ đi lên xuống (`di.js`, hệ số 0,82) | Chỉnh cho cảm giác đều |
| Hình người | Vẽ theo góc A. Nếu trông "đứng nổi" thì mới vẽ lại, đó là việc lớn |
| Mini map | Khu thử chưa cần |

Chiến đấu và Luận Kiếm: **không đổi**. Luận Kiếm giữ góc riêng.

## 4. Rủi ro hiệu năng điện thoại
- Kiếm tông từng lag **chưa rõ nguyên nhân**; phải đo trước để có mốc (mở bằng Chrome, không quay màn hình, bật dòng đo khung hình).
- Ảnh khu lớn tốn bộ nhớ: giữ phòng thử nhỏ, khoảng 1600 × 1000 điểm.
- Nhiều đèn và hiệu ứng trong hang tối: thêm từng lớp, đo sau mỗi lớp.

## 5. Giữ đường lui
Map cũ, mã cũ không sửa hình. Khu thử là tệp mới. Góc mặc định vẫn là A. Không ưng thì gỡ khu thử, game y như trước.

## 6. Tiêu chí chấm trên máy Khang
1. Nhìn khác rõ so với A (lần thử cụm giếng khác quá ít).
2. Thấy được mặt trên đồ vật; người không bị vật che khuất lối.
3. Không chậm hơn khu Hang linh thạch; mục tiêu đi lại từ 50 khung mỗi giây (số Claude đề xuất).
4. Chạm đi, né, đánh trúng đúng chỗ mắt thấy.
5. Người không trông lơ lửng.

Không đạt 1 hoặc 3 thì giữ A.

## 7. Cần ai hỗ trợ
| Ai | Việc ở bước này |
| --- | --- |
| Phiên code | Toàn bộ phần dựng |
| ChatGPT | Kiểm thử A và B theo mục 6; không cần làm hình |
| Gemini | Chưa cần. Nếu chọn B: vẽ đồ rời cho ba khu |
| Khang | Chơi trên điện thoại, chọn A hay B |
