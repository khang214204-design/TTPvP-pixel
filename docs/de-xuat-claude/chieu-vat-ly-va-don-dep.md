# Chiêu, vật lý, hiệu ứng và dọn dự án (đề xuất, chờ duyệt)

29/12/2026. **Chưa sửa mã, chưa xóa gì.**

## 1. Đang có gì
- Chiêu trên bản đi thử: bộ của vài phái (Kiếm tông, Đan tông, Nho môn, Đạo môn), gói kỹ năng hơn 200 mục. Các phái còn lại mới ở tài liệu.
- Vật lý (`vat-ly.js`): đồ vỡ, cây đổ, mảnh văng, vết cháy trên đất, rồi tự liền. **Chưa có:** đồ bắt lửa, lửa lan, nước dập.

## 2. Vật lý cháy và dập
| Chất | Ví dụ | Gặp lửa | Gặp nước |
| --- | --- | --- | --- |
| Rất khô | rơm, vải, giấy | Bắt ngay, cháy nhanh | Tắt, ướt 10 giây |
| Khô | gỗ, nhà gỗ, hàng rào, xe quặng | Bắt sau đòn lửa vừa trở lên | Tắt, ướt 10 giây |
| Tươi | cây xanh, cỏ xanh | Chỉ cháy khi trúng tuyệt kỹ | Không cháy |
| Không cháy | đá, sắt, đất | Ám đen | Đọng nước |

- **Lan:** cháy 2 giây thì bén sang đồ khô sát bên. Tối đa **8 đám cùng lúc** để điện thoại không đuối.
- **Cháy xong:** thành than, lát sau liền lại như đồ vỡ bây giờ.
- **Người:** đứng trong lửa mất máu nhẹ.
- **Lôi** đánh đồ khô cũng bén; **gió** đẩy lửa lan.
- **Không cho cháy mất:** người trong truyện, đồ nhiệm vụ, lối ra. Đốt nhà dân thành chuyện bị ghét là phần để sau.
- **Nguồn nước:** đánh vỡ chum, múc giếng, một phép Ngưng Thủy sơ cấp. Người chơi ngũ hành tạp linh căn học được cả Hỏa lẫn Thủy, đúng chất nhân vật.
- **Luận Kiếm:** hiệu ứng môi trường không đổi sát thương.

## 3. Hiệu ứng chiêu
Không vẽ riêng hơn 200 chiêu. Làm **một bộ hiệu ứng cho mỗi hệ** (Hỏa, Thủy, Băng, Lôi, Mộc, Kim, Thổ, mực Nho), mỗi bộ: lúc phát, đường bay, lúc trúng, vết để lại. Tuyệt kỹ mới có thêm cảnh riêng. Làm trước **Hỏa và Thủy** vì đi cùng cháy, dập.

## 4. Lọc chiêu
| Nhóm | Đề xuất |
| --- | --- |
| Đánh thường, né, đỡ | Giữ |
| Chiêu Kiếm, Đan, Đạo, Nho đang chơi được | Giữ, cắt chiêu trùng cách đánh (cùng hình vùng, cùng tác dụng, chỉ khác tên) |
| Sách của phái chưa làm | Cất nguyên trong tài liệu, không nạp vào game |
| Tên kiểu võ hiệp (ví dụ chiêu né tên "…Bộ") | Đổi tên tiên hiệp |
Trước khi cắt, Claude lập **danh sách từng chiêu: giữ, gộp, bỏ** cho Khang xem.

## 5. Dọn dự án
| Thư mục | Nặng | Đề xuất |
| --- | --- | --- |
| `sao-luu/` | 245 MB | Đáng dọn nhất, game không chạy bằng nó. **Phải giữ** ảnh gốc NPC (`nhan-vat-tuy-bien/mau/`) còn dùng để cắt tranh |
| `dot-1/`, `dot-1-sua/`, `icon-tui/`, `icon-tui-sua/` | 1 MB | Hình đã ghép vào game thì bỏ được |
| `tu-tien-skills/` | 5 MB | Bỏ sau khi chắc game không cần gói gốc |
| Đề xuất truyện v1–v4, bản 1–2 nhiệm vụ | dưới 1 MB | Gộp còn một bộ mới nhất |
| Tài liệu truyện cũ (`docs/cot-truyen/`) | | Bỏ khi truyện mới được chốt |
| Map cũ (`map/trung-chau/lang`, `ruong-bac-thang`, `thanh-lon`…) | hơn 30 MB | **Chỉ xóa khi ba khu mới chơi được**, vì game đang chạy trên chúng |
| `game/` (trận 1v1) | 4 MB | Giữ, là nền Luận Kiếm |

**Cần biết trước:**
- Xóa tệp làm thư mục gọn hơn nhưng **không làm kho GitHub nhẹ đi**: lịch sử cũ (khoảng 450 MB) vẫn còn. Muốn nhẹ hẳn phải viết lại lịch sử, rủi ro cao, Claude không khuyên.
- `sao-luu/` **không làm game nặng trên điện thoại**. Muốn game nhẹ phải giảm trong `map/trung-chau/choi/` (85 MB, riêng hình tạo nhân vật 55 MB); đó là việc đo và nén, không phải xóa.
- `AGENTS.md` đang ghi không sửa `sao-luu/`; xóa thì sửa luôn dòng đó.

## 6. Thứ tự
1. Danh sách chiêu giữ, gộp, bỏ và danh sách tệp xóa để Khang duyệt.
2. Thử cháy, dập, hiệu ứng Hỏa và Thủy **ngay trong phòng hầm thử** (cọc gỗ, xe quặng, chum nước), đo lag.
3. Ổn mới làm các hệ còn lại.
4. Dọn tệp; map cũ xóa sau cùng.
