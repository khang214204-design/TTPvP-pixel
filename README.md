# TTPvP-pixel

Game pixel tu tiên, đấu tay đôi 1v1 nhìn từ trên xuống hơi chếch.

## Bản chơi thử: Sinh Tử Đài

Mã nằm trong [`game/`](game), viết bằng HTML, CSS và JavaScript thuần, không cần bước dựng. Mở bằng một máy chủ tĩnh, ví dụ `python3 -m http.server -d game`.

| Phần | Ở đâu |
| --- | --- |
| Luật đấu, chiêu, máy đấu, thiên kiếp | `game/js/dau.js` |
| Tải hình, chữ pixel, vẽ map | `game/js/ve.js` |
| Màn hình, điều khiển, cắt cảnh, thanh máu | `game/js/main.js` |
| Tiếng động tổng hợp bằng Web Audio | `game/js/am-thanh.js` |
| Mã Python vẽ map và chiêu | `game/ve/` |

Vẽ lại hình: `FONT_HAN=MaShanZheng-Regular.ttf python3 loidai.py ../hinh/map` và `FONT_TUA=ProtestRevolution-Regular.ttf python3 chieu.py ../hinh/chieu` (chạy trong `game/ve`, cần numpy và Pillow). Hai font này và VT323 đều theo giấy phép OFL, lấy từ [google/fonts](https://github.com/google/fonts).

## Tài liệu thiết kế

- [Sổ tay ý tưởng](docs/so-tay-y-tuong.md): chiêu thức, VFX, ánh sáng, âm thanh, vật lý, map, nút bấm, công cụ
- [UX/UI](docs/ux-ui.md): màn hình, nút bấm lúc đấu, màu chữ, kho giao diện dùng được
- [Màn chính và màn Tạo nhân vật](giao-dien/README.md): bản thử mở được bằng trình duyệt trên PC và Android, kèm mã vẽ hình
- [Hệ thống tu luyện](docs/he-thong-tu-luyen.md): cảnh giới, công pháp, tâm pháp, độ thuần thục, ngũ hành, trang bị, cách đặt tên
- [Hệ thống ngoài trận](docs/he-thong-ngoai-tran.md): cốt truyện và PvP, kỹ năng và trang bị chung hoặc riêng theo phái, thành trì
- [Thế giới truyện](docs/the-gioi-truyen.md): các giới, tông môn, tu sĩ, yêu thú, trận pháp, kiếp nạn, mô típ truyện
- [Tộc, phái, kiểu tu](docs/toc-phai-kieu-tu.md): tộc, môn phái, kiểu tu, vũ khí, xuất thân, tương khắc
- [Bộ chiêu các phái](docs/bo-chieu-cac-phai.md): khung đấu 1v1 nhìn từ trên xuống, bộ chiêu của 16 phái, thứ tự nên làm
- [Ý tưởng từ các bộ truyện](docs/y-tuong-tu-truyen.md): hệ thống lạ trong truyện tu tiên và võ hiệp
- [Tư liệu để làm game](docs/tu-lieu-lam-game.md): hình còn cần tìm, pháp bảo, yêu thú, luyện đan, đột phá, trang phục, cỡ vũ khí, khôi lỗi
- Cốt truyện chương 1: [dàn ý](docs/cot-truyen/chuong-1-dan-y.md), [lời thoại mở đầu ở Làng](docs/cot-truyen/chuong-1-mo-dau.md), [lời thoại ở Ruộng bậc thang](docs/cot-truyen/chuong-1-ruong-bac-thang.md), [lời thoại ở Thành lớn](docs/cot-truyen/chuong-1-thanh-lon.md), [lời thoại ở Sơn môn](docs/cot-truyen/chuong-1-son-mon.md), [đoạn kết](docs/cot-truyen/chuong-1-ket.md) và [mở đầu theo tộc và tuổi](docs/cot-truyen/chuong-1-toc-va-tuoi.md) đã duyệt
- Cốt truyện toàn bộ: [ba hướng cho người đứng sau](docs/cot-truyen/toan-truyen.md), [nhánh truyện và cách chia bản đồ](docs/cot-truyen/nhanh-va-ban-do.md), [bản rẽ đường sớm để so](docs/cot-truyen/re-duong-som.md), chờ chọn
- [Cách trùm xuất hiện](docs/cot-truyen/trum-xuat-hien.md): sáu bước vào và ra trận, áp dụng cho Đương Khang và Khương Bách Niên, chờ duyệt

## Map

- [Map](map/README.md): sơ đồ 9 vùng, bố cục Trung Châu, khu Làng đi thử được

Các tài liệu là ý tưởng và đề xuất, chưa phải thiết kế đã chốt.

## Nhân vật

Bộ nhân vật tùy biến (pixel và chân dung), mã vẽ và dữ liệu cho game: [nhan-vat](nhan-vat/README.md)
