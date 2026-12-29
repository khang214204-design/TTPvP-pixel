# Mẫu nhân vật pixel 3D đầu tiên (đã duyệt, bản dùng thật ở `nhan-vat/pixel-3d/`)

Dựng người bằng khối ba chiều có xương, rồi vẽ sẵn ra ảnh pixel cùng cỡ khung đang dùng (208 x 176, chân ở 104, 144). Trong game vẫn là ảnh phẳng, không chạy 3D trên điện thoại.

- `so-sanh.mp4`: trái là người đang dùng (8 khung, 4 hướng), phải là mẫu (16 khung, 8 hướng, xoay tròn).
- Vẽ lại: `python3 nguoi_3d.py <thư mục>` (khoảng 20 giây), rồi `python3 so_sanh.py <thư mục> so-sanh.mp4`.
- Mới có đứng và chạy. Chưa có đánh, trúng đòn, thi triển, đổi áo, đổi mặt. Chưa nối vào game.
