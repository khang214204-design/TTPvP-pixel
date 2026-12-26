# Giao diện ngoài trận

Các màn thử, chạy bằng trình duyệt trên PC và Android, màn hình ngang. Chưa phải bản chốt: làm tới đâu hỏi lại tới đó.

| Màn | Thư mục | Tình trạng |
| --- | --- | --- |
| Màn chính: chọn Lịch Luyện (cốt truyện) hoặc Luận Kiếm (PvP) | `man-chinh/` | đã duyệt 26/12/2026 (bản thử 5) |
| Tạo nhân vật | `tao-nhan-vat/` | cách bày đã duyệt; áo của sáu phái và hình bốn tộc vừa vẽ lại theo ảnh mẫu, chờ duyệt |
| Hội thoại | `hoi-thoai/` | mới có prompt, chờ ảnh mẫu |

Hai màn đã làm có `trang/` (trang web), `ma-ve/` (mã vẽ hình bằng Python) và `thu/` (kiểm tra bằng Playwright).

## Mở thử

```
python3 -m http.server 8000 --directory giao-dien/man-chinh/trang
```

Rồi vào `http://localhost:8000`. Đổi thành `giao-dien/tao-nhan-vat/trang` để xem màn kia.

## Điều khiển màn chính

- Chạm hoặc bấm chuột vào ô phần chơi, vuốt ngang trên cảnh, hoặc phím mũi tên trái phải để đổi phần.
- Nút lớn (Enter) để vào. Chạm thêm lần nữa lúc máy quay đang bay thì tới luôn. Esc để về.
- Trong bản đồ: kéo để xem, phím mũi tên trái phải để đổi vùng.
- Nền màn chính dời nhẹ theo độ nghiêng của điện thoại, theo ngón tay kéo hoặc theo chuột. Cảm biến nghiêng chỉ có khi trang chạy qua https.

## Khung màn ngang dùng chung

`ngang.js` giữ cho khung luôn nằm ngang; cầm máy dọc thì cả khung xoay 90 độ. Màn mới chép file này vào trang và làm theo:

- Đặt mọi thứ trong `<div id="khung">`.
- Lấy cỡ khung ở `ngang.w`, `ngang.h`; toạ độ chạm qua `ngang.diem(e)`; việc cần làm khi đổi cỡ đặt vào `ngang.khi`.
- Đo phần tử bằng `offsetWidth`, `offsetHeight`, không dùng `getBoundingClientRect` vì khung có thể đang xoay.
- CSS theo cỡ thì dùng `@container khung (...)`, không dùng `@media`.

## Giữ cho nhẹ máy

- Hình là WebP không mất nét, đổi bằng `ma-ve/gon.py`.
- Màn chính chỉ chờ ba hình đầu rồi hiện ra, phần còn lại tải sau.
- Cảnh vẽ ở cỡ điểm ảnh gốc rồi phóng nguyên lần. Lúc máy quay bay, cảnh chụp một lần rồi chỉ phóng to thu nhỏ.

## Vẽ lại hình màn chính

Chạy trong `man-chinh/ma-ve/`, `ra` là thư mục trống:

```
python3 nen_sonmon.py ra   # đường lên sơn môn, ngày và đêm
python3 nen_cao.py ra      # sơn môn nhìn từ trên cao, dùng khi máy quay bay
python3 nen_may.py ra      # mây
python3 khung_icon.py ra   # khung và icon
python3 gon.py ra          # đổi sang WebP
```

Các hình khác lấy từ phần khác của dự án: `map.webp` từ phần map, `san.webp` và `lua.webp` từ trận 1v1, các nhân vật cùng `ghep.js`, `kho.json`, `chan-dung.js` từ phần nhân vật.
