# Nhân vật pixel 3D

Khang duyệt 29/12/2026: dựng người bằng khối ba chiều có xương, rồi vẽ sẵn ra ảnh pixel. Trong game là ảnh phẳng, điện thoại không phải chạy 3D.

| Tệp | Việc |
|---|---|
| `dong_tac.py` | Tư thế ghi theo mốc thời gian: đứng, đi, chạy, ba nhát thường, đâm, thi pháp, tuyệt kỹ, né, đỡ, trúng đòn |
| `nguoi.py` | Hình dáng, màu, xương khớp, tóc và vạt áo bay theo vật lý, mặt |
| `ve3d.c` | Lõi vẽ, tự dịch bằng `gcc` |
| `ve_bo.py` | `python3 ve_bo.py thu <thư mục>` vẽ 48 khung xem thử (khoảng 15 giây); `python3 ve_bo.py ../../map/trung-chau/choi/nguoi-3d` vẽ cả bộ (vài phút) |

- 8 hướng, chân ở (128, 176) trong khung 256 x 216, mỗi hướng một tấm `<0..7>.webp`; `so.json` ghi chỗ từng khung và đường đi của kiếm để vệt chém bám theo.
- Trong game: `choi/nguoi-3d.js`, đang chạy thử ở Hầm mỏ. Mới có áo Kiếm tông, nam, tóc đuôi ngựa. Chưa nối với màn Tạo nhân vật (đổi mặt, tóc, áo).
- Mẫu đầu tiên lúc chờ duyệt ở `../mau/pixel-3d/`.
