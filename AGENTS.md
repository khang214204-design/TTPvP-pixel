# Dành cho AI làm việc trong kho này

- Đọc `README.md` trước, rồi `docs/tiep-tuc/tien-do.md`. Chỉ mở tài liệu của phần đang làm, đừng đọc cả kho.
- Trả lời bằng tiếng Việt. Chỗ chưa rõ thì hỏi Khang, đừng tự nghĩ ra.
- Xong mỗi bước: đẩy lên GitHub, sửa dòng của phần đó trong `docs/tiep-tuc/tien-do.md`, và ghi lời Khang vừa quyết vào cuối `docs/tiep-tuc/nhat-ky-quyet-dinh.md`.
- **Game thuần tiên hiệp** (Khang chốt 27/12/2026): không thêm cơ chế, tên chiêu, lời thoại kiểu võ hiệp (nội công, khinh công, điểm huyệt, giang hồ). Khang nói gì lệch kiểu tiên hiệp thì nhắc Khang ngay, kèm cách làm theo tiên hiệp.
- **Mỗi khu một bảng màu riêng** (Khang chốt 28/12/2026): thôn mộc mạc, thành thị phồn hoa, tiên môn thanh thoát, cấm địa u ám. Kiểu nét pixel giữ giống nhau. **Góc nhìn: thẳng, chúc xuống 40°** cho mọi map làm mới (Khang chốt 29/12/2026, thay góc chéo 2:1; mẫu là góc C của Hầm mỏ, `dodac.GOC` với `ky=.6428, kz=.8846, thang=True`). Bảng màu nằm ở `BANG_MAU` trong `map/trung-chau/bo-ve/khu.py`.
- `chieu/` là bản gốc của bộ chiêu, `map/trung-chau/choi/chieu/` là bản chép: sửa bản gốc rồi chép đè.
- `sao-luu/` (còn ảnh mẫu Gemini của Khang) chỉ để tra cứu, không sửa, không nạp vào game.
- Ba AI cùng làm dự án. Chỉ Claude sửa tệp đã có; AI khác chỉ thêm tệp mới trên nhánh `handoff/*` và mở PR, không tự gộp. Claude code xong thì ChatGPT kiểm thử, ghi lỗi vào `kiem-thu/`, Claude sửa (Khang chốt 28/12/2026). Xem `docs/tiep-tuc/chia-viec-ba-ai.md`.
