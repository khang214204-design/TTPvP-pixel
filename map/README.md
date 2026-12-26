# Map

Phần cốt truyện là một bản đồ lớn chứa nhiều khu nhỏ, đột phá thì mở vùng mới. Mọi khu nhìn chếch từ trên xuống, cùng góc và cỡ người với trận 1v1.

| Thư mục | Có gì | Tình trạng |
| --- | --- | --- |
| `the-gioi/` | Sơ đồ 9 vùng, 69 khu (`so-do-vung-5.png`), cách ra vào map lớn, bản vẽ map lớn đầu tiên | Sơ đồ vùng đã duyệt 26/12/2026. Map lớn đã duyệt kiểu vẽ, vị trí các vùng còn theo sơ đồ cũ |
| `trung-chau/` | Vùng đầu tiên: bản đồ vùng và mặt bằng 9 khu | Bố cục đã duyệt 26/12/2026 |
| `trung-chau/lang/` | Khu 1, Làng: bản đi thử có bốn buổi | Đang chờ duyệt |

## Đi thử khu Làng

```
cd map/trung-chau/lang/choi
python3 -m http.server 8000
```

Mở `http://localhost:8000`. Chạm kéo để đi, máy tính dùng mũi tên hoặc WASD. Màn luôn nằm ngang, cầm máy dọc thì khung tự xoay.

- `buoi.js`: đồng hồ trong game. Một ngày dài 24 phút thật, một canh giờ 2 phút: sáng sớm 3 phút, ban ngày 9, chiều 4, đêm 8 (đề xuất).
- `canh-anh.js`: cảnh dựng từ ba ảnh ngày, chiều, đêm trùng khít nhau, hòa dần theo giờ. Mặt nạ cho biết vật nào che người.
- `canh-ve.js`: cảnh dựng từ hình vẽ bằng mã, đèn và cửa sổ thắp riêng.
- `di.js`, `chung.js`: đi lại, máy quay, nút bấm, khói, sương, đom đóm.

Trang chỉ nạp cách làm cảnh đang xem. Ảnh trong `choi/` đã nén (mỗi ảnh khoảng 1 MB), ảnh gốc giữ ở `anh-goc/` để làm lại và không nạp vào game.

## Làm lại hình

Các lệnh chạy trong `trung-chau/lang/ma-ve/`, cần Python với `numpy`, `Pillow`, `opencv-python-headless`.

```
python3 tach_lop.py ../anh-goc/ngay.webp ../anh-goc/chieu.webp ../anh-goc/dem.webp ../choi/anh
python3 nen_lang.py && python3 lang.py && cp ra/web/* ../choi/ve/
node thu.js   # thử tự động, cần playwright và trang đang chạy ở cổng 8123
```

Ảnh gốc do chủ dự án tạo bằng Gemini. Nhân vật trong bản đi thử là hình tạm để so cỡ.
