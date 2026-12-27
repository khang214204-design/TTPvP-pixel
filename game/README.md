# Sinh Tử Đài, trận 1v1 chơi thử

Mã nằm trong [`game/`](.), viết bằng HTML, CSS và JavaScript thuần, không cần bước dựng. Mở bằng một máy chủ tĩnh, ví dụ `python3 -m http.server -d game`.

| Phần | Ở đâu |
| --- | --- |
| Luật đấu, chiêu, máy đấu, thiên kiếp | `js/dau.js` |
| Tải hình, chữ pixel, vẽ map | `js/ve.js` |
| Màn hình, điều khiển, cắt cảnh, thanh máu | `js/main.js` |
| Tiếng động tổng hợp bằng Web Audio | `js/am-thanh.js` |
| Mã Python vẽ map và chiêu | `ve/` |

Vẽ lại hình: `FONT_HAN=MaShanZheng-Regular.ttf python3 loidai.py ../hinh/map` và `FONT_TUA=ProtestRevolution-Regular.ttf python3 chieu.py ../hinh/chieu` (chạy trong `game/ve`, cần numpy và Pillow). Hai font này và VT323 đều theo giấy phép OFL, lấy từ [google/fonts](https://github.com/google/fonts).

## Tình trạng

Tạm dừng từ 10:13 ngày 26/12 theo ý Khang, để làm phần ngoài trận trước. Khi quay lại:

- Khang chưa nói Kiếm tông chơi ổn chưa. Hỏi lại trước khi làm phái sau.
- Trong trận mới có chiêu Kiếm tông. Chiêu Đan tông, Nho môn đã có bản bấm được ở `chieu/` (dùng trên map), chưa đưa vào trận. Né riêng từng phái cũng vậy: ở đây còn né chung, chỗ gắn là mục `ne` trong `js/phai.js`.
- Linh căn do người chơi tự chọn, nên hành phải theo người. Mã hiện gắn cứng Kiếm tông với Kim.
- Hình nhân vật là bản cũ. Lấy hình mới: `python3 ve/lay-nhan-vat.py ../nhan-vat/dong-tac/` (chạy trong `game/`).
- Mặt sàn dẹt K = 0,48, người cao 105 px. Đổi K thì sửa `js/ve.js` và `ve/loidai.py` rồi vẽ lại nền.
- Khu an toàn của thiên kiếp: sét đánh bên ngoài vòng là cách hiểu của Claude, Khang chưa trả lời.
- Đóng gói để đăng: `python3 ve/dong-goi.py <thư mục>`.
