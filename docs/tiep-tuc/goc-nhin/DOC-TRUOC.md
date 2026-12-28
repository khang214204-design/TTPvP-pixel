# Ảnh gốc cụm giếng, cho bản thử góc nhìn

Xuất từ game đang chạy bằng `map/trung-chau/bo-ve/xuat_goc_nhin.js`, giờ Tỵ, tắt giao diện. Mọi ảnh 860 × 540, một điểm ảnh là một điểm vẽ, không phóng.

| Tệp | Là gì |
|---|---|
| `gieng-goc.png` | Cảnh đang có: giếng, ghế đá, Lục Tiểu Mãn, người chơi, lối đi |
| `gieng-bien.png` | Cảnh đó, tô đỏ chỗ không đặt chân được, dấu cộng là điểm đặt chân |
| `gieng-mat-na-chan.png` | Trắng là chỗ chặn, đen là đi được. Đã tính cả bề rộng thân người |
| `gieng-nen-khong-vat.png` | Riêng nền đất, dùng lại được |
| `gieng.json` | Toạ độ trong khung: điểm đặt chân, ô hình từng vật, `chan_y` là hàng xếp trước sau, `va` là bầu chặn [tâm x, tâm y, nửa rộng, nửa cao] |

## Cách chiếu mặt đất cho bản thử: giữ như cũ

Sàn chéo 2:1: đi u bước xuống phải, v bước xuống trái thì `x = u - v`, `y = (u + v) / 2`. Vòng tròn trên đất vẽ thành bầu dục rộng gấp đôi cao.

Giữ tỷ lệ này thì chỗ chạm, hướng ngắm, vùng trúng chiêu, đường tự đi, bóng và mini map không phải sửa. Đổi tỷ lệ thì phải làm lại hết những phần đó và vẽ lại nền năm khu, nên bản thử chưa đụng tới.

Cảm giác nhìn từ trên xuống vì vậy phải đến từ hình vẽ:

- Vật và người **thấp lại** một chút theo chiều đứng, phần **mặt trên** lộ nhiều hơn: miệng giếng, mặt ghế, sống mái, đỉnh đầu, vai.
- Mặt trên của vật tròn vẽ theo bầu dục 2:1 cho khớp nền.
- Giữ nguyên điểm đặt chân và bầu chặn trong `gieng.json`, để ghép vào là chạy được ngay.
- Người hiện cao khoảng 105 điểm. Ghi rõ chiều cao mới; cửa nhà cao theo người.
- Nắng từ trên bên phải, bóng ngả xuống trái như ảnh gốc. Đừng vẽ dính bóng dài vào vật: game để bóng ở tấm riêng, đậm nhạt theo giờ.
