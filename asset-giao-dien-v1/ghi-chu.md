# Giao diện và hiệu ứng Hỏa, Thủy · v1

Dùng chung cho các khu Lịch Luyện, gồm Hầm mỏ, Xóm mỏ và Sân tuyển. Tông ngọc, gỗ, giấy lấy theo màu dịu của Vãn Hòa thôn. Nền tối và sáng dưới đây dùng để kiểm tra độ tương phản. Tệp xem thử không dùng trong game.

![Nền tối bên trái, sáng bên phải](xem-thu.png)

## Ảnh tĩnh

Mỗi tên dưới đây có đuôi .png, một khung, không chạy thời gian. Kích thước tính bằng pixel sau khi phóng nguyên 2 lần, nền trong suốt ngoài hình. Giữ cách lấy mẫu điểm gần nhất. Trên điện thoại, dành vùng chạm ít nhất 48 × 48 theo đơn vị hiển thị cho mỗi nút.

| Thư mục | Tên theo thứ tự trên ảnh | Cỡ |
|---|---|---|
| khung | giam-thuc-nho | 160 × 104 |
| khung | giam-thuc-lon | 256 × 160 |
| dau | chac, nghe-noi, doan, khong-ro | 24 × 24 |
| khung | o-thuong, o-chon, o-khoa | 48 × 48 |
| nut | giam-thuc, so-tay, dich-dung, muc-nuoc, noi-chuyen, nhat-do, tap-tho | 48 × 48 |
| khung | so-tay, tiem | 224 × 144 |
| khung | hoi-thoai | 288 × 120 |

Dấu lần lượt là dấu kiểm, tai, đám mây suy nghĩ và dấu hỏi. Nên đặt kèm chữ. Với tin nghe nói, ghi người kể. Khung để trống cho chữ mực. Tên tệp Giám Thức theo yêu cầu giao ảnh, tên hiện cho người chơi có thể đổi. Ô chọn có viền vàng kép và góc sáng, ô khóa có ổ khóa.

## Lề 9 mảnh

| Khung | Trái | Trên | Phải | Dưới | Vùng giữa gốc |
|---|---:|---:|---:|---:|---:|
| giam-thuc-nho | 42 | 32 | 42 | 32 | 76 × 40 |
| giam-thuc-lon | 66 | 50 | 66 | 50 | 124 × 60 |

Giữ nguyên bốn góc, giãn cạnh theo chiều dài, giãn phần giữa theo cả hai chiều. Đặt chữ trong vùng giữa và mở rộng khung khi cần. Ba khung giấy và gỗ còn lại dùng nguyên hình để giữ tranh, gáy và góc.

## Dải ngang trong hieu-ung/

Mỗi ô 64 × 64 px, đọc từ trái sang phải, liền nhau, không đệm giữa các ô. Tốc độ đề xuất khi ghép vào game.

| Tệp | Cỡ dải | Số khung | Khung/giây | Phát |
|---|---:|---:|---:|---|
| lua-bat.png | 384 × 64 | 6 | 12 | Một lượt rồi chuyển sang lửa cháy |
| lua-chay.png | 512 × 64 | 8 | 12 | Lặp khi còn cháy |
| than-khoi.png | 384 × 64 | 6 | 8 | Một lượt khi cháy hết |
| nuoc-te.png | 384 × 64 | 6 | 15 | Một lượt khi nước chạm vật |
| hoi-nuoc.png | 384 × 64 | 6 | 10 | Một lượt khi dập lửa |
| uot-nhe.png | 256 × 64 | 4 | 4 | Lặp theo trạng thái ướt |
| ngung-thuy.png | 512 × 64 | 8 | 12 | Một lượt từ giọt nước tới thủy cầu |

Căn giữa theo chiều ngang. Với lửa và nước té, đặt điểm tiếp đất gần hàng 58 trong ô. Với vệt ướt, căn theo tâm ô. Thời gian ướt và giới hạn số đám cháy do game quản lý. Bộ này chỉ có hình và hướng dẫn.
