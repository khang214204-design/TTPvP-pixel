# Kế hoạch ghép gói kỹ năng v2

**Chờ Khang duyệt, chưa viết mã.** Gói ở `tu-tien-skills/`, Khang đưa lên `main` ngày 27/12/2026. Bảy file `data/*.json` là gốc: game đọc từ đó, không viết cứng danh sách và không sửa vào đó.

## Đã kiểm

- Đủ file, đủ 118 kỹ năng: 48 của 8 phái, 40 của 10 loại vũ khí, 12 bí pháp, 2 theo cảnh giới, 16 chung.
- `combat-sim.js` không cần thư viện ngoài. Bản Studio trong `dist/` mở được, không báo lỗi mã; giao diện của nó cần tải một file từ gstatic.com, mạng ở đây chặn nên chưa xem được giao diện.
- **Chưa chạy được 46 bài thử của gói:** thiếu thư viện vẽ `pixelfx` (mã mở, giấy phép MIT theo lời gói, chưa tự kiểm). Mười hiệu ứng riêng và 98 hiệu ứng khác đều gọi thư viện này.

## Chỗ lệch với game và cách xử lý đề xuất

| Chỗ lệch | Trong gói | Trong game | Đề xuất |
|---|---|---|---|
| Phái | 8 | 16, đã duyệt áo, vật bay, bộ chiêu | Giữ 16, lấy chiêu của 8 phái chia vào phái gần nhất |
| Góc nhìn | Nhìn ngang, người quay phải | Góc chéo, bốn hướng | Xem mục Hiệu ứng |
| Cách trúng đòn | Bấm là tính trúng mục tiêu | Phải nhắm, né, đỡ, đòn xanh và đỏ | Lấy số từ gói, luật trúng đòn giữ của game. Thêm file bổ sung ghi nhãn, hình vùng, tầm, lấy đà |
| Sức mạnh | Cảnh giới nhân tới 21 lần | PvP hai bên bằng nhau (duyệt 26/12) | Cốt truyện mới dùng số nhân, làm dịu lại; PvP bỏ số nhân và bị động cộng chỉ số |
| Cảnh giới | 8 bậc | Bản đầu 5 bậc | Dùng dữ liệu 8 bậc, bản đầu mở tới Hóa Thần |
| Khống chế | Có ngủ, mê hoặc, đóng băng, hoá đá | Mỗi combo một lần, không quá 1,2 giây | Theo luật của game |
| Tên | Có tên lấy từ truyện, game khác: Tru Tiên, Thần Kiếm Ngự Lôi Chân Quyết, Đại Diễn Quyết, các "Tự Bí" | Không chép tên | Giữ `id`, đổi tên hiện ra trong file bổ sung |

## Ghép ô chiêu

| Ô trong gói | Nút trong game |
|---|---|
| `lmb` | Đánh thường (theo vũ khí) |
| `movement` | Né |
| `rmb`, `artifact`, `secret` | Ba ô chiêu Q, E, R |
| `ultimate` | Tuyệt kỹ F |

Đỡ giữ nguyên. Chiêu đã duyệt của Kiếm tông, Đan tông, Nho môn vẫn là mặc định; chiêu trong gói là món để chọn thay vào ô.

## Chia 8 phái vào 16 phái

| Trong gói | Về phái |
|---|---|
| Thái Huyền Kiếm Tông | Kiếm tông |
| Cửu Tiêu Pháp Các | Đạo môn |
| Đại Lôi Âm Cổ Tự | Phật môn |
| Vạn Dược Độc Cốc | Đan tông, Ngũ độc môn |
| U Minh Huyết Ma Giáo | Huyết sát tông, Quỷ tông |
| Thiên Cơ Trận Các | Trận tông, Khôi lỗi môn |
| Tiên Âm Vạn Yêu Điện | Âm luật môn; phần yêu cho Ngự thú tông |
| Cổ Thần Thể Điện | Chưa có phái hợp: để làm chiêu vũ khí nặng ai cũng học được |

Nho môn, Khí tông, Hợp Hoan tông, Sát thủ lâu, Thương hội không có trong gói: dùng bộ chiêu ở `docs/bo-chieu-cac-phai.md`.

## Hiệu ứng

- Dùng gần như ngay, chỉ ép dẹt vòng dưới đất: chuông úp, bàn tay vàng, kiếm rơi, bát quái, đài sen.
- Phải làm lại theo hướng nhắm: rồng kiếm khí, vệt mực, sóng âm, pháp tướng vung quyền.
- Vẽ sẵn thành tấm hình lúc dựng, không tính trong máy người chơi. Một lúc nhiều nhất 2, 3 hoặc 6 hiệu ứng tuỳ máy, theo `perf-config.js`.

## Từng bước, xong bước nào Khang xem bước đó

1. **Nền dữ liệu:** mã đọc 7 file, file bổ sung, bài thử báo ngay khi sửa JSON sai. Nhìn chưa thấy gì mới.
2. **Kiếm tông làm mẫu:** 3 chiêu trong gói (Kiếm Ảnh Phân Quang, kiếm hạp, kiếm trận) đánh được trên map, đủ bốn hướng. Đo trên điện thoại của Khang. **Đạt mới đi tiếp.**
3. **16 kỹ năng chung và màn Kỹ năng:** chọn chiêu vào ô, tối đa 2 tự động và 3 bị động.
4. **Ngũ hành:** ấn trên mục tiêu, tương sinh, tương khắc, 8 phản ứng.
5. **Các phái còn lại,** mỗi lượt hai phái; rồi 40 chiêu vũ khí.
6. **Bí pháp, Tâm Ma, đột phá, thiên kiếp** trong cốt truyện.
7. **PvP:** bản cân bằng riêng, rồi mới qua mạng.

## Cần Khang quyết

1. Giữ 16 phái, chia chiêu trong gói như bảng trên?
2. Giữ chiêu đã duyệt làm mặc định, chiêu trong gói là món chọn thêm?
3. Đổi các tên trùng truyện, game khác?
4. Cho tải thư viện `patch-gg/pixelfx` về để vẽ hiệu ứng?
