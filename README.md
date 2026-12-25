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
- [Hệ thống tu luyện](docs/he-thong-tu-luyen.md): cảnh giới, công pháp, tâm pháp, độ thuần thục, ngũ hành, trang bị, cách đặt tên
- [Thế giới truyện](docs/the-gioi-truyen.md): các giới, tông môn, tu sĩ, yêu thú, trận pháp, kiếp nạn, mô típ truyện
- [Tộc, phái, kiểu tu](docs/toc-phai-kieu-tu.md): tộc, môn phái, kiểu tu, vũ khí, xuất thân, tương khắc
- [Ý tưởng từ các bộ truyện](docs/y-tuong-tu-truyen.md): hệ thống lạ trong truyện tu tiên và võ hiệp

Các tài liệu là ý tưởng và đề xuất, chưa phải thiết kế đã chốt.
