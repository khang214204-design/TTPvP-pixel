# Lag ở Kiếm tông: đo lần đầu, chưa ra nguyên nhân (28/12/2026)

Khang: "Ok hiện tại map kiếm tông mình đi qua vẫn còn lag không biết lý do sao nhưng điện thoại mình máy mạnh chứ không yếu, tạm thời không làm tiếp map nữa làm tới thành được rồi để test chức năng hoàn chỉnh hết rồi làm tiếp, nhưng cũng phải xem lý do lag nha".

Video của Khang: đang chạy bản đi thử **trong khung xem của ứng dụng Claude**, vừa chạy vừa quay màn hình.

## Đo trên máy tính (trình duyệt không màn hình, không GPU, giả CPU chậm 4 lần)
Chỉ để so các khu với nhau, không phải tốc độ trên điện thoại.

| Khu | Lệnh vẽ ảnh mỗi khung | JS mỗi khung, giữa (ms) | Ảnh giải nén (MB, ước) |
| --- | --- | --- | --- |
| Làng | 102 | 35 | 66 |
| Ruộng | 89 | 33 (ít khung, số không tin được) | 59 |
| Hang | 108 | 49 | 46 |
| Thành | 196 | 64 | 87 |
| Kiếm tông | 73 | 49 | 85 |

Kiếm tông không vẽ nhiều hơn khu khác. Nó và Thành có bộ ảnh nặng nhất (`nen` 4096x2304, `do` 3000x2868).

## Việc nên thử
1. Trên máy Khang: mở bản đi thử bằng Chrome thay vì trong ứng dụng Claude, không quay màn hình; chụp dòng đo khung hình trong bảng Thử ở Kiếm tông, Thành, Làng.
2. Nếu chỉ Kiếm tông, Thành giật: thử chia `nen`, `do` thành mảnh nhỏ (ví dụ 1024x1024), thu ảnh `do`.
3. Đo khung hình lúc đi trên máy thật trước khi kết luận.
