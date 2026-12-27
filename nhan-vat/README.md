# Nhân vật

Bộ nhân vật tùy biến của game: hình pixel nhìn từ trên xuống và chân dung hoạt hình, cùng dùng một bảng lựa chọn. Có 12 tộc, 2 giới tính, 4 độ tuổi, 21 kiểu tóc và 25 bộ áo (vải thô, 16 phái, 7 tộc).

![Sáu phái so với ảnh mẫu](anh/so-sanh-6-phai.png)

## Thư mục

| Thư mục | Là gì |
| --- | --- |
| `du-lieu/` | Hai file game dùng: `ghep-day-du.js` (pixel) và `chan-dung-day-du.js` (chân dung) |
| `ma-ve/` | Mã Python vẽ hình pixel. Danh sách lựa chọn chung nằm ở `bang_chon.py` |
| `chan-dung/` | Mã Python vẽ chân dung (SVG) và `chan-dung.js` để ghép lớp |
| `dong-tac/` | Động tác của Kiếm tông, Đan tông, Nho môn: ba hướng, khung 208 x 176, chân ở (104, 144) |
| `mau/` | Ảnh mẫu của 6 phái và 4 tộc, bản thu nhỏ |
| `anh/` | Bảng xem nhanh |
| `kiem-tra/` | Kịch bản kiểm tra bằng Playwright |

## Dùng trong trang

```html
<script src="ghep-day-du.js"></script>
<script src="chan-dung-day-du.js"></script>
<script>
  (async () => {
    const G = await taoGhep(KHO), C = await taoChanDung(KHO_CD);
    const n = G.doiToc(G.sua({ gioi: 'nu' }), 'vu-toc');
    document.body.append(G.ghep(n));                       // canvas pixel, một điểm vẽ là một điểm ảnh
    document.body.insertAdjacentHTML('beforeend', C.svg(n)); // chân dung SVG
  })();
</script>
```

Các hàm khác ghi ở đầu `ma-ve/ghep.js` và `chan-dung/chan-dung.js`.

## Xuất lại

Cần Python 3 với numpy và Pillow; riêng video xem thử cần thêm ffmpeg.

```sh
cd ma-ve
python3 xuat_ghep.py <thư mục>                  # kho.json, ghep-day-du.js
python3 ../chan-dung/xuat_cd.py <thư mục>       # kho-chan-dung.json, chan-dung-day-du.js
python3 xuat_tuy_bien.py <thư mục>              # dong-tac/ và video xem thử
node ../kiem-tra/moi-to-hop.js                  # ghép thử 2400 tổ hợp trong du-lieu/
```

## Chạy trên PC, Android, trình duyệt

- Hai file dữ liệu nặng 1,5 MB, máy chủ nén gzip thì còn khoảng 0,8 MB.
- Đo bằng Chromium trên máy tính, giả lập máy chậm hơn 6 lần: mở dữ liệu khoảng 0,8 giây, ghép một nhân vật pixel khoảng 5 ms, đưa một chân dung lên trang khoảng 35 đến 70 ms. Chưa đo trên điện thoại thật.
- Khi nhân vật chớp mắt, nên vẽ sẵn hai bản mắt mở và nhắm rồi đổi qua lại, đừng dựng lại SVG mỗi lần.
- Trình duyệt cần có `DecompressionStream`: Chrome 80, Firefox 113, Safari 16.4 trở lên.

## Tình trạng

- Đã duyệt: nét vẽ, các phần chọn, ba phái Kiếm tông, Đan tông, Nho môn, và ba tộc Long, Vu, Cự nhân.
- Chờ xem: áo 6 phái (Trận tông, Ngự thú tông, Quỷ tông, Ngũ độc môn, Khôi lỗi môn, Thương hội) và 4 tộc (Yêu, Vũ, Quỷ, Bán yêu), vẽ lại theo ảnh trong `mau/`.
- Áo mới chỉ có mặt trước. Lưng, ngang và động tác làm sau khi chốt mẫu.
- `gau.py`, `xem_gau.py`, `xuat_gau.py` là mã vẽ gấu, đang gác lại, chưa dùng trong game.

## Hướng quay trái khi cầm vũ khí

Lật hình `ngang` thì vũ khí nhảy sang tay trái. Ba phái có động tác đánh dùng thêm `dong-tac/<phái>/<động tác>-trai.png`, đã quay trái sẵn, vũ khí ở tay phải nằm sau thân. Xuất lại: `python3 ma-ve/xuat_trai.py dong-tac`. Phái khác làm động tác đánh thì gọi `ve_ngang(d, q, True)` rồi lật hình.
