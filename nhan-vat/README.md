# Nhân vật

Bộ nhân vật tùy biến của game: hình pixel nhìn từ trên xuống và chân dung hoạt hình, cùng dùng một bảng lựa chọn. Có 12 tộc, 2 giới tính, 4 độ tuổi, 21 kiểu tóc và 25 bộ áo (vải thô, 16 phái, 7 tộc).

![Sáu phái so với ảnh mẫu](anh/so-sanh-6-phai.png)

## Thư mục

| Thư mục | Là gì |
| --- | --- |
| `du-lieu/` | Hai file game dùng: `ghep-day-du.js` (pixel) và `chan-dung-day-du.js` (chân dung) |
| `ma-ve/` | Mã Python vẽ hình pixel. Danh sách lựa chọn chung nằm ở `bang_chon.py`, lưng và mặt ngang của áo ở `ao_huong.py`, của tóc, tai, sừng ở `toc_huong.py` |
| `chan-dung/` | Mã Python vẽ chân dung (SVG) và `chan-dung.js` để ghép lớp |
| `dong-tac/` | Động tác của Kiếm tông, Đan tông, Nho môn: ba hướng, khung 208 x 176, chân ở (104, 144) |
| `tren-map/` | Người chơi tự tạo trên trang map: `di/` là các lớp hình (mỗi tệp 20 đến 280 KB, chỉ tải tệp cần), `ghep-di.js` ghép hình đi và hình đánh, `tao.js` và `tao.css` là bảng tạo nhân vật. Trang đi thử dùng bản chép ở `map/trung-chau/choi/tao/` |
| `di-map/` | Đứng, đi, chạy tay không trên map của cả 25 bộ áo, mỗi áo một người mặc thử, cùng khung với `dong-tac/`. Số khung và tốc độ ghi ở `di-map.json`; hướng trái là lật của hướng ngang |
| `npc/` | 10 NPC tông môn và phường thị, 6 nhân vật cốt truyện chương 1 (Khương Bách Niên có thêm ba mức tóc đen dần `-1`, `-2`, `-3`): dải 6 khung đứng thở (chỉ mặt trước), `tranh/` là tranh nửa người đã bỏ nền cho màn hội thoại, danh sách ở `npc.json` |
| `duong-khang/` | Đương Khang đứng và đi ba hướng: bản `to` khung 320 x 288, chân ở (160, 240); bản `nho` đi theo người chơi khung 160 x 144, chân ở (80, 120); `tranh.webp` cho màn hội thoại. Số khung, tốc độ ở `duong-khang.json`. Bản to có đủ đòn của trùm: `lay-da`, `huc`, `choang`, `hat1`, `hat2`, `giam`, `keu`, `ho` (kèm `khoi-den.png`), `trung`, `guc`, `nam` |
| `khuong-bach-nien/` | Trùm cuối chương 1, khung 208 x 176, chân ở (104, 144), ba hướng. `khuong-gia`: `kim`, `khoi`, `uong`, `choang`, `trung`, `quy`, `ho`, `doi` (uống bình ngọc trẻ lại). `khuong-tre` và `-1`, `-2`, `-3` (tóc bạc dần): `luot`, `vong`, `hut`, `trung`, `quy`, `ho`; `-3` có `gia-lai`. `khuong-cuoi`: ngồi sau trận. Số khung, khung lặp, chỗ kim rời tay ở `khuong-bach-nien.json` |
| `phi-kiem/` | Thanh phi kiếm (`kiem-*`, `hien-*` là lúc hiện ra), bóng (`bong.png`), tư thế đứng trên kiếm của 25 áo và đệ tử chân truyền, ba hướng, 8 khung. Thứ tự vẽ và độ cao ở `phi-kiem.json` |
| `phi-hanh/` | Mã gọi vật bay, đứng bay, thu lại (`phi-hanh.js`, hiện có phi kiếm với ba kiểu gọi, bốn hướng, mọi áo). `bay.js` nối vào trang map, `ghep-vao-map.patch` là các chỗ sửa ở trang map kèm theo |
| `vat-bay/` | Vật bay riêng của các phái (đang có hồ lô Đan tông, cuộn tranh Nho môn, đài sen Phật môn): ba hướng, 8 khung, lớp `sau` vẽ trước người, `truoc` đè lên chân; thêm hình nở, trải, cuộn. Độ cao từng món ở `vat-bay.json` |
| `quai/` | Quái ở Trung Châu: heo rừng, heo lớn, nhện hang, quái đào đá. Đứng, đi, đánh (`danh`, quái đào đá thêm `huc` là đập đầu), trúng đòn, ngã, ba hướng; khung 208 x 176, chân ở (104, 144) như người; số khung, tốc độ, khung chạm đòn ở `quai.json` |
| `npc-danh/` | Động tác ba hướng của hai hộ vệ áo đen, sư huynh nội môn (thêm bản sau khi nuốt cấm đan), ba kiếm linh. Số khung, khung chạm đòn, chỗ phi tiêu rời tay ở `npc-danh.json` |
| `mau/` | Ảnh mẫu của 6 phái, 4 tộc, 10 NPC và nhân vật cốt truyện, bản thu nhỏ |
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

Cần Python 3 với numpy và Pillow (`npc.py` cần thêm scipy); riêng video xem thử cần thêm ffmpeg.

```sh
cd ma-ve
python3 xuat_ghep.py <thư mục>                  # kho.json, ghep-day-du.js
python3 ../chan-dung/xuat_cd.py <thư mục>       # kho-chan-dung.json, chan-dung-day-du.js
python3 xuat_tuy_bien.py <thư mục>              # dong-tac/ và video xem thử
python3 di_map.py <thư mục>                     # di-map/
python3 npc.py <thư mục>                        # npc/, phần tranh/ cắt từ ảnh mẫu nên không xuất lại ở đây
python3 npc_truyen.py <thư mục>                 # thêm nhân vật cốt truyện vào npc/
python3 duong_khang.py <thư mục>                # duong-khang/
python3 npc_danh.py <thư mục>                   # npc-danh/
python3 khuong_danh.py <thư mục>                # khuong-bach-nien/
python3 phi_kiem.py <thư mục>                   # phi-kiem/
python3 vat_bay.py <thư mục>                    # vat-bay/
python3 quai.py <thư mục>                       # quai/ (heo vẽ ở heo_rung.py)
python3 xuat_di.py <thư mục>                    # tren-map/di/, chạy khoảng 9 phút
node ../kiem-tra/moi-to-hop.js                  # ghép thử 2400 tổ hợp trong du-lieu/
```

## Chạy trên PC, Android, trình duyệt

- Hai file dữ liệu nặng 1,5 MB, máy chủ nén gzip thì còn khoảng 0,8 MB.
- Đo bằng Chromium trên máy tính, giả lập máy chậm hơn 6 lần: mở dữ liệu khoảng 0,8 giây, ghép một nhân vật pixel khoảng 5 ms, đưa một chân dung lên trang khoảng 35 đến 70 ms. Chưa đo trên điện thoại thật.
- Khi nhân vật chớp mắt, nên vẽ sẵn hai bản mắt mở và nhắm rồi đổi qua lại, đừng dựng lại SVG mỗi lần.
- Trình duyệt cần có `DecompressionStream`: Chrome 80, Firefox 113, Safari 16.4 trở lên.

## Tình trạng

- Đã duyệt: nét vẽ, các phần chọn, cả 25 bộ áo và 12 tộc nhìn từ mặt trước.
- Đã duyệt: lưng, mặt ngang và dáng đi trên map của cả 25 bộ áo (`di-map/`, `anh/di-map-25-ao.png`). Ảnh mẫu chỉ có mặt trước, phần khuất được suy ra từ đó.
- Đã duyệt: lưng và mặt ngang của 12 kiểu tóc cùng các tai, sừng còn lại (`ma-ve/toc_huong.py`, `anh/toc-tai-sung-ba-huong.jpg`). Giờ đủ 21 kiểu tóc và mọi tai, sừng. Trâm xương hợp với tóc có búi, cài lên tóc xoã thì màn Tạo nhân vật đã hạ thấp xuống, còn mã Python chưa.
- Đã duyệt: hai hộ vệ áo đen, quản kho, sư huynh nội môn (thêm bản bạc tóc mai) và ba kiếm linh (`ma-ve/npc_thanh_son.py`, `anh/thanh-son-so-sanh.jpg`, `anh/thanh-son-ban-khac.jpg`). Động tác đánh ở `npc-danh/` (`anh/npc-danh.jpg`), đã duyệt.
- Đã duyệt: Khương Bách Niên trẻ lại, người canh kho, vợ người gác cổng và bản bị già đi (`ma-ve/npc_ket.py`, `anh/ket-chuong-1-so-sanh.jpg`); bốn con quái (`anh/quai-trung-chau.jpg`; đòn đánh của quái Khang chưa góp ý riêng). Lưng quái suy ra từ ảnh mẫu.
- Đã duyệt: nhân vật tự tạo đi trên map (`tren-map/`). Áo Kiếm tông, Đan tông, Nho môn có thêm đủ động tác đánh, bốn hướng, đúng cách xếp của `chieu/nguoi/`. Đã ghép vào trang đi thử (PR 23). `tao.js` nhận nguồn đọc hình qua `window.nguonDi`, không có thì đọc từng tệp ở `tao/di/`.
- Đã duyệt: 10 NPC trong `npc/`. Mới có đứng thở mặt trước, chưa có lưng, ngang và dáng đi.
- Đã duyệt: 6 nhân vật cốt truyện chương 1 và Đương Khang (`anh/cot-truyen-so-sanh.jpg`, `anh/khuong-bach-nien-toc.jpg`, `anh/duong-khang-so-sanh.jpg`). Lưng Đương Khang suy ra từ ảnh mẫu mặt trước và mặt ngang; chưa có động tác đánh.
- `gau.py`, `xem_gau.py`, `xuat_gau.py` là mã vẽ gấu, đang gác lại, chưa dùng trong game.
- Đã duyệt: đòn đánh của Đương Khang bản to (`anh/duong-khang-danh.jpg`).
- Chờ duyệt: Khương Bách Niên đánh hai chặng (`anh/khuong-bach-nien-danh.jpg`). Khói thuốc, luồng hút thọ nguyên là hiệu ứng, chưa vẽ.
- Đứng trên phi kiếm lúc đang bay: Khang duyệt 27/12 10:24 (`anh/phi-kiem.jpg`). Lúc gọi và thu: Khang chọn dùng cả ba kiểu, mã chạy ở `phi-hanh/`.
- Danh sách vật bay 16 phái đã duyệt 27/12. Ba món đầu (`ma-ve/vat_bay.py`, clip `ma-ve/goi_vat.py`) chờ duyệt. Người chơi tự tạo có tư thế bay ở `tren-map/di/bay-*.json`, ghép bằng `D.tamBay(n)`.
- Ba nhát đánh thường mượt của Kiếm tông, Đan tông, Nho môn cho người tự tạo ở `tren-map/di/muot-*.json`, ghép bằng `D.tamMuot(n)`. Mã vẽ là `chieu/ma-ve/danh_muot.py` (PR 22). Khang duyệt kiểu đánh này 27/12.

## Hướng quay trái khi cầm vũ khí

Lật hình `ngang` thì vũ khí nhảy sang tay trái. Ba phái có động tác đánh dùng thêm `dong-tac/<phái>/<động tác>-trai.png`, đã quay trái sẵn, vũ khí ở tay phải nằm sau thân. Xuất lại: `python3 ma-ve/xuat_trai.py dong-tac`. Phái khác làm động tác đánh thì gọi `ve_ngang(d, q, True)` rồi lật hình.
