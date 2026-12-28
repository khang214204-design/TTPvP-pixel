# Giao diện ngoài trận

Các màn thử, chạy bằng trình duyệt trên PC và Android, màn hình ngang. Chưa phải bản chốt: làm tới đâu hỏi lại tới đó.

| Màn | Thư mục | Tình trạng |
| --- | --- | --- |
| Màn chính: chọn Lịch Luyện (cốt truyện) hoặc Luận Kiếm (PvP) | `man-chinh/` | bản thử 6 (28/12/2026), chờ duyệt; bản 5 đã duyệt 26/12 |
| Tạo nhân vật | `tao-nhan-vat/` | cách bày đã duyệt; áo của sáu phái và hình bốn tộc vừa vẽ lại theo ảnh mẫu, chờ duyệt |
| Hội thoại: nói chuyện với NPC, chọn câu trả lời | `hoi-thoai/` | Đã duyệt 26/12 (bản thử 2). Bản thử 3, 27/12: nét mặt là hình đứng yên, đã duyệt |
| Nhiệm vụ: danh sách việc, bước kế tiếp, manh mối, mini map | `nhiem-vu/` | đã duyệt 26/12/2026 |
| Đồng hành: chân dung, tình nghĩa, tặng quà, mời trợ chiến | `dong-hanh/` | bản thử 2, chờ duyệt |
| Tông môn: bản đồ sơn môn, Tàng Kinh Các, lên bậc, chuyển phái | `tong-mon/` | bản thử 3, chờ duyệt |
| Bản đồ: khu đang đứng, Trung Châu, Thiên hạ | trang ở `nhiem-vu/trang/ban-do*`, hình và mẫu ở `ban-do/` | bản thử 1, chờ duyệt |

Mỗi màn có `trang/` (trang web), `ma-ve/` (mã vẽ hình bằng Python) và `thu/` (kiểm tra bằng Playwright).

## Mở thử

```
python3 -m http.server 8000 --directory giao-dien/man-chinh/trang
```

Rồi vào `http://localhost:8000`. Đổi thành `giao-dien/tao-nhan-vat/trang` hoặc `giao-dien/hoi-thoai/trang` để xem màn khác.

## Điều khiển màn chính

- Chạm hoặc bấm chuột vào thẻ Lịch Luyện, Luận Kiếm, vuốt ngang trên cảnh, hoặc phím mũi tên trái phải để đổi phần.
- Nút lớn (Enter) để vào: Lịch Luyện vào thẳng truyện, muốn xem bản đồ thì bấm mục Bản đồ; Luận Kiếm tới lôi đài. Sửa các mục ở `PHAN`, bảng nhỏ ở `BANG` trong `man.js`; dữ liệu thật do `choi/cong.js` gửi vào. Chạm thêm lần nữa lúc máy quay đang bay thì tới luôn. Esc để về.
- Trong bản đồ: kéo để xem, phím mũi tên trái phải để đổi vùng.
- Nền màn chính dời nhẹ theo độ nghiêng của điện thoại, theo ngón tay kéo hoặc theo chuột. Cảm biến nghiêng chỉ có khi trang chạy qua https.

## Màn Hội thoại

- Chạm hoặc bấm chuột (Enter, phím cách) để hiện hết câu, lần nữa để sang câu kế. Khi có câu trả lời: chạm thẳng, hoặc phím 1 2 3, mũi tên lên xuống rồi Enter.
- Ba nút tròn: xem lại lời đã nói (H), tự chạy (A), bỏ qua tới chỗ chọn (S).
- Đổi lời hay nét mặt thì chỉ sửa `hoi-thoai/trang/loi-thoai.js`: `net` là nét mặt người nói (một dãy thì mỗi câu đổi một nét), `kia` là nét mặt người nghe. Lời lấy từ cảnh 5 của phần cốt truyện, hai câu đầu sửa nhẹ cho hợp cảnh hai người.
- Nét mặt do `hoi-thoai/trang/net-mat.js` vẽ: mỗi nét là một hình đứng yên, đổi thì thay ngay. Khang không muốn chân dung cử động (27/12), đừng thêm lại chớp mắt, mấp máy môi, đung đưa. Thêm NPC mới: chép tranh nửa người vào `mau/npc/`, thêm một mục chỉ chỗ mắt, mày, miệng trong `ma-ve/chan_dung_npc.py` rồi chạy lại. Nét mặt người chơi lấy từ bộ chân dung bằng `ma-ve/chan_dung_nguoi_choi.js`.
- Cảnh giếng làng dùng chung mã và hình của khu Làng (`map/trung-chau/lang/choi`): `buoi.js`, `chung.js`, `canh-lang.js`, `ve/` là bản chép, sửa ở bên map rồi chép lại.
- Chân dung thôn trưởng Chu Thủ Điền lấy từ bộ nhân vật cốt truyện đã duyệt (`nhan-vat/npc`). Ảnh mẫu `mau/anh-mau.webp` chỉ còn dùng cho bố cục. Hai người pixel vẽ bằng `ma-ve/nguoi.py`. Chân dung người chơi trong game thật vẽ theo lựa chọn ở màn Tạo nhân vật.

## Màn Nhiệm vụ và nút lúc đi map

Trang ở `nhiem-vu/trang/`, màn Nhiệm vụ, mini map và bộ nút đã duyệt ngày 26/12/2026.

- Đổi việc, bước, manh mối, phần thưởng thì chỉ sửa `nhiem-vu.js`. Chữ lấy từ truyện đã duyệt (`docs/cot-truyen`). Phần thưởng của "Người mua không lộ mặt" là tạm, truyện chưa ghi.
- Phím: 1 2 3 đổi loại việc, mũi tên lên xuống đổi việc, Esc đóng bảng. Trên map: WASD đi, J đánh, Cách né, K đỡ, Q E R chiêu, F tuyệt chiêu, 1 uống thuốc, T nói chuyện, L mở Nhiệm vụ.
- `mini-map.js` dùng được cho mọi khu: đưa ảnh thu nhỏ cả khu, cỡ khu, chỗ người chơi, người trong khu, cổng, đích và đường đi. Cách gọi ghi ở đầu tệp.
- `di-map.css` và phần nút trong `di-map.js` để ghép vào trang đi thử của phần map. Cảnh trong `di-map.js` là một tấm phẳng của Thanh Hà thành, chỉ để thử; nút đánh và chiêu mới hiện tên. Lưới trong `khu-thanh.js` chỉ ghi chỗ chân bị chặn, còn `hinh/sau-thanh.webp` ghi hàng chân của vật đứng trước ở từng điểm để cột, mái nhà che người đúng chỗ.
- Vẽ lại hình, chạy trong `nhiem-vu/ma-ve/`: `python3 cat_mau.py` (cắt từ ảnh mẫu, ghép tranh nhân vật), `node chup_khu.js <map/trung-chau/choi> <mã khu>` (ảnh thu nhỏ và dữ liệu một khu; `sau-thanh` ra PNG, đổi sang WebP không mất nét rồi xoá PNG), `python3 lay_hinh_di.py <map/trung-chau/choi>` (người đi, ảnh đại diện, icon). Tranh nhân vật lấy từ thư mục chung của dự án, bản trong repo ở `nhan-vat/`.
- Kiểm tra: `node thu/thu.js` (sáu cỡ màn, bấm đủ đường), `node thu/di.js` (đi dọc đường lớn, ra sau từng cột), `node thu/do.js` (máy chậm).

## Màn Đồng hành

Bản thử 2. Khung, nút, nền chép từ `nhiem-vu/trang/hinh/`; chân dung chép từ `nhan-vat/npc/tranh/` và `nhan-vat/duong-khang/tranh.webp`, đổi tên thành `ng-<id>.webp`.

- Thêm người: thêm một mục trong `dong-hanh/trang/dong-hanh.js` và một tranh, không phải sửa `man.js`. Mức tình nghĩa, điểm tặng quà, số lượt cũng ở file đó, đều là số thử.
- Trang chưa nối với game: tải lại là về như đầu, nút quay lại chưa làm gì, trợ chiến mới là chọn người, chưa đánh. Nút viền đứt "Thử" ở Đương Khang, nút Giúp và Làm xong tính là đã làm xong việc ngay, chỉ có ở bản thử.
- Quà chỉ đưa tình nghĩa lên sát dưới Tri kỷ; phải xong việc riêng (`viec`) mới lên. `nho` là lúc họ cần giúp (dấu hỏi), `dap` là quà đáp lễ mỗi tuần từ mức Bằng hữu.
- Kiểm tra: `node dong-hanh/thu/thu.js <thư mục ảnh>`.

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

## Sửa màn Bản đồ

Bản thử 1, chưa duyệt. Trang mở ra ở màn Bản đồ; thêm `#viec` vào địa chỉ thì mở ở màn Nhiệm vụ.

- Tên, vị trí, nhãn, điều kiện mở, truyền tống trận của 9 khu và 9 vùng: `nhiem-vu/trang/ban-do-du-lieu.js`. Sương và ổ khoá là lớp riêng nằm trên hình, xoá `khoa` là hết sương.
- Vẽ lại hai tấm Trung Châu và Thiên hạ: `python3 ban-do/ma-ve/ve_map.py`. Cắt lại khung, thẻ, nút vàng, ô đồ từ ảnh mẫu: `python3 ban-do/ma-ve/cat_mau.py`.
- Thử tự động: `node nhiem-vu/thu/ban-do.js 0` và `1` (sáu cỡ máy), `node nhiem-vu/thu/ban-do.js di 0`, `1`, `2` (đi tới từng nơi, từng người, từng cổng trong thành).

## Tông môn

- Dữ liệu phái, chỗ trên bản đồ, luật (số thử): `tong-mon/trang/tong-mon.js`. Chiêu của phái có trong gói kỹ năng: `goi-chieu.js`, và sách của phái đủ 28 cuốn: `goi-sach.js`; cả hai do `python3 tong-mon/xuat.py` làm ra, đừng sửa tay.
- Kiểm tra: `node tong-mon/thu/thu.js <thư mục ảnh>`.
