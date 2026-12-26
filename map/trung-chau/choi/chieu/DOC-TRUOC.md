# Bộ chiêu ba phái, bấm được trên map

Kiếm tông, Đan tông, Nho môn: mỗi phái 3 chiêu, 1 tuyệt kỹ và đánh thường ba nhát. Bản thử, đánh hình nộm. Chưa đưa vào trận 1v1.

| File | Làm gì |
|---|---|
| `bo-chieu.js` | Luật và hiệu ứng của 12 chiêu, `taoBoChieu({ K, kiem, chan, dich })`. Không phụ thuộc trang nào. `K` là độ dẹt của sàn: 0,5 cho map góc chéo, 0,48 cho trận góc thẳng |
| `choi-chieu.js` | Gắn vào trang đi thử: người có động tác đánh, hình nộm, nút bấm, tự nhắm. Tạo ra `window.Chieu` |
| `chieu.css` | Nút |
| `nguoi/` | Người ba phái: xuong, len, ngang (quay phải), trai (vẽ riêng để vũ khí vẫn ở tay phải, không lật hình). Xuất hướng trái: `nhan-vat/ma-ve/xuat_trai.py`. Khung 208x176, chân ở (104, 144), mỗi hàng một động tác: dung, chay, danh1, danh2, danh3, dam, phep, tuyet. Đây là ba người mẫu dùng tạm |

## Trong trang đi thử

Trang ở `map/trung-chau/choi/` đã ghép sẵn và giữ một bản chép của thư mục này ở `choi/chieu/`. Sửa ở `chieu/` rồi chép đè sang, đừng sửa riêng bản chép.

Khu nào có hình nộm thì ghi `hinhNom: [[x, y], ...]` trong `canh-*.js` (toạ độ chân). Khu không ghi thì vẫn ra chiêu được, chỉ không có ai để đánh. `Chieu.tat(true)` ẩn nút khi áo đang mặc chưa có bộ chiêu; đổi phái thì trang nhận sự kiện `doiphai`.

Các lớp vẽ trong `canh.js`: `veDat` ngay sau bóng, `vatDung` xếp chung hàng với vật theo chân, `veDen` ghi vào bản đồ sáng, `veSang` sau cùng để ban đêm không làm tối chiêu.

## Đánh thường

| Phái | Vũ khí | Tầm | Ba nhát |
|---|---|---|---|
| Kiếm tông | Kiếm | Khoảng 1,5 ô | Chém liền ba nhát, nhanh nhất |
| Đan tông | Trượng hồ lô | 3,5 ô | Hai cầu lửa; nhát ba dộng trượng, có người ở gần thì lửa quét quanh mình 2 ô, không thì cầu lửa lớn |
| Nho môn | Bút | 6 ô | Hai nét mực bay; nhát ba là hai nét chéo. Chậm nhất, mỗi nhát nhẹ hơn |

Tầm theo bảng vũ khí trong `docs/toc-phai-kieu-tu.md`.

## Bấm

- Điện thoại: chạm nút là tự nhắm mục tiêu gần nhất; giữ rồi kéo là nhắm tay; kéo vào ✕ là bỏ. Giữ nút Đánh là đánh liên tục.
- Máy tính: Q, E, R là ba chiêu, F là tuyệt kỹ, J hoặc phím cách là đánh, C là đổi phái.
- Xuyên Vân Kiếm trúng rồi bấm lần nữa để đâm tiếp. Liên Hỏa bấm lần nữa để nổ sớm. Thổi Đan Hỏa vào lò đan thì lò nổ.

## Thêm quái sau này

Mục tiêu chỉ cần `{ x, y, trung(t) }`. `t` có `st` (sát thương), `goc`, `day` (đẩy lùi, đơn vị mặt đất), `nga`; hoặc `{ chay: giây }`, `{ khoa: giây }`. Chữ Cấm ghi `cam > 0` lên mục tiêu đang đứng trong vùng.

Số sát thương, thời gian hồi chiêu đang là số tạm.
