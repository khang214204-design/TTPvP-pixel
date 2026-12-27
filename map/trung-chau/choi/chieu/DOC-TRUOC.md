# Bộ chiêu ba phái, bấm được trên map

Kiếm tông, Đan tông, Nho môn: mỗi phái 3 chiêu, 1 tuyệt kỹ, đánh thường ba nhát, cách né và phản kích riêng, cùng một kiểu đỡ chung. Bản thử, đánh hình nộm. Chưa đưa vào trận 1v1.

| File | Làm gì |
|---|---|
| `bo-chieu.js` | Luật và hiệu ứng của 12 chiêu, `taoBoChieu({ K, kiem, chan, dich, vaCham })`. `vaCham` là phần vật lý của map (`va`, `dat`): chiêu tính vùng trúng ở đâu thì tự báo vùng đó; trang không có vật lý thì bỏ trống. Không phụ thuộc trang nào. `K` là độ dẹt của sàn: 0,5 cho map góc chéo, 0,48 cho trận góc thẳng |
| `choi-chieu.js` | Gắn vào trang đi thử: người có động tác đánh, hình nộm, nút bấm, tự nhắm. Tạo ra `window.Chieu` |
| `ky-nang.js` | Cách đánh của chiêu lấy từ gói kỹ năng (Kiếm tông, Đan tông, Đạo môn) |
| `nho-mon.js` | Cách đánh 28 cuốn Nho môn. Nạp trước `ky-nang.js` |
| `chieu.css` | Nút |
| `icon/` | Hình nút Né và Đỡ, lấy từ `giao-dien/nhiem-vu/trang/icon/` |
| `ma-ve/ghep_nguoi.py` | Ghép `nhan-vat/dong-tac/` thành các tấm trong `nguoi/` |
| `nguoi/` | Người ba phái: xuong, len, ngang (quay phải), trai (vẽ riêng để vũ khí vẫn ở tay phải, không lật hình). Xuất hướng trái: `nhan-vat/ma-ve/xuat_trai.py`. Khung 208x176, chân ở (104, 144), mỗi hàng một động tác: dung, chay, danh1, danh2, danh3, dam, phep, tuyet, ne, do, trung. Đây là ba người mẫu dùng tạm |

## Trong trang đi thử

Trang ở `map/trung-chau/choi/` đã ghép sẵn và giữ một bản chép của thư mục này ở `choi/chieu/`. Sửa ở `chieu/` rồi chép đè sang, đừng sửa riêng bản chép.

Khu nào có hình nộm thì ghi `hinhNom: [[x, y], ...]` trong `canh-*.js` (toạ độ chân). Khu không ghi thì vẫn ra chiêu được, chỉ không có ai để đánh. `Chieu.tat(true)` ẩn nút khi áo đang mặc chưa có bộ chiêu; đổi phái thì trang nhận sự kiện `doiphai`.

Các lớp vẽ trong `canh.js`: `veDat` ngay sau bóng, `vatDung` xếp chung hàng với vật theo chân, `veDen` ghi vào bản đồ sáng, `veSang` sau cùng để ban đêm không làm tối chiêu.

Trang phải ghi `ng.can = [x, y]` (hướng cần hoặc phím đang đẩy) mỗi khung hình, **trước** khi xét `Chieu.khoa`, để bộ chiêu biết né về đâu và xoay mặt lúc đang đỡ:

```js
let x = ..., y = ...; ng.can = [x, y]; if (window.Chieu?.khoa) return;
```

Bảy nút đánh nằm trong `chieu/`. Trang đọc và ghi `Chieu.n.mau` (0 đến 100, nút thuốc cộng vào đây), đọc `Chieu.n.linh` (0 đến 100). Hai số này chỉ để thử: máu không xuống dưới 1, 5 giây không trúng đòn thì hồi dần; mỗi chiêu trừ 12 linh lực, tự hồi, chưa chặn ra chiêu.

Trang có `window.Tao` thì hình của phái lấy từ `Tao.hinhDanh(phai)` (bốn tấm cùng bố cục với `nguoi/`), không có hoặc lỗi thì dùng ba người mẫu. Đổi mặt, tóc mà vẫn phái cũ thì gọi `Chieu.napHinh(phai)`.

## Né, phản kích, đỡ

Né tốn 1 trong 3 vạch thể lực, mỗi vạch hồi khoảng 2,2 giây. Mọi phái không trúng đòn trong 0,15 giây. Đòn chạm đúng lúc đó là né hoàn hảo: nút Đánh sáng 0,5 giây, bấm là ra phản kích. Né cắt được đánh thường, không cắt được chiêu.

| Phái | Né | Phản kích |
|---|---|---|
| Kiếm tông | Yến Ảnh Bộ: lướt 2,5 ô, bấm Đánh lúc đang lướt thì đâm nhẹ, không đâm thì khựng 0,2 giây | Lướt xuyên người, đứng sau lưng, thêm 1 kiếm ý |
| Đan tông | Đan Yên Bộ: lướt 1,8 ô, bỏ lại đám khói 1,5 giây làm chậm | Búng lửa vào khói, nổ 1,5 ô, đẩy lùi và cháy 2 giây |
| Nho môn | Chữ Di: tan thành mực, hiện ra ở chữ cách 3 ô, chậm hơn 0,1 giây. Chưa cho đi xuyên tường và cột trên map | Áp lại vừa tầm bút rồi quét mực 120°, xa 2,5 ô. |

Theo mục "Cách né riêng của từng phái" trong tài liệu Bộ chiêu thức. Tên và số liệu còn chờ Khang duyệt.

**Theo cảnh giới (Khang duyệt 27/12/2026):** `Chieu.doiCanh('pham' | 'luyen' | 'truc')`, mặc định `luyen`, nhớ trong máy. Bảng số ở `CANH` trong `bo-chieu.js`.

| Cảnh giới | Né | Khiên |
|---|---|---|
| Phàm nhân | Bước tránh 1 ô, không phản kích | Chưa có; đòn đỏ của quái báo trước lâu hơn |
| Luyện Khí | Thân pháp của phái, né đúng lúc thì phản kích | Linh Khí Tráo giảm 30%, tốn linh lực, không phản đòn |
| Trúc Cơ | Độn thuật theo hành, xa gấp 1,4 | Hộ Thể Linh Quang giảm 55%, đúng nhịp thì phản đòn |

Khiên che nửa vòng phía trước, chỉ đỡ được đòn xanh. Ở Trúc Cơ, bấm Đỡ trong 0,2 giây cuối trước lúc đòn chạm (ô vàng trên thanh nhịp) là phản đòn: không mất máu, kẻ đánh choáng 1,6 giây. Bấm liên tục thì không được phản đòn.

Hình nộm cuối danh sách `hinhNom` cầm gậy và đánh lại khi có người trong 3 ô: hai đòn xanh rồi một đòn đỏ.

## Đánh thường

| Phái | Vũ khí | Tầm | Ba nhát |
|---|---|---|---|
| Kiếm tông | Kiếm | Khoảng 1,5 ô | Chém liền ba nhát, nhanh nhất |
| Đan tông | Trượng hồ lô | 5,5 ô | Hai cầu lửa; nhát ba dộng trượng, có người ở gần thì lửa quét quanh mình 2 ô, không thì cầu lửa lớn |
| Nho môn | Bút | 6 ô | Hai nét mực bay; nhát ba là hai nét chéo. Chậm nhất, mỗi nhát nhẹ hơn |

Tầm theo bảng vũ khí trong `docs/toc-phai-kieu-tu.md`.

Đánh thường, Xuyên Vân, Khiêu Nguyệt của Kiếm tông bay thêm kiếm khí ra khỏi lưỡi (`khiKiem`), chỉ trúng kẻ chưa bị lưỡi kiếm chạm.

## Bấm

- Điện thoại: chạm nút là tự nhắm kẻ có vòng vàng dưới chân (gần nhất, ưu tiên hướng cần đang đẩy); giữ để xem trước vùng trúng; kéo hẳn ra xa là nhắm tay, gần đúng thì hút vào địch, kéo về chỗ cũ thì lại tự nhắm; kéo vào ✕ là bỏ. Giữ nút Đánh là đánh liên tục.
- Máy tính: Q, E, R là ba chiêu, F là tuyệt kỹ, J là đánh, phím cách là né, giữ K là đỡ, C là đổi phái.
- Xuyên Vân Kiếm trúng rồi có 2,5 giây để bấm lần nữa đâm tiếp (nút sáng, vòng vàng cạn dần). Liên Hỏa bấm lần nữa để nổ sớm. Thổi Đan Hỏa vào lò đan thì lò nổ.

## Quái

`quai.js` nạp trước `choi-chieu.js`. Khu nào có quái thì ghi `quai: [['heo-rung', x, y, r], ...]` (tâm bãi, bán kính bãi) và truyền vào `Chieu.vaoCanh`. Hình lấy từ `nguoi/quai/` của trang, theo `quai.json`. Loài nào có trong bảng `LOAI` thì mới hiện.
- `heo-lon` (ba con chắn lối lên bậc giữa, số thử chờ Khang chơi): máu 420, hất nanh hai nhịp cách nhau 0,6 giây (xanh, đỡ được; phản đòn được nhịp đầu thì không có nhịp sau), húc xa 7 ô (đỏ, phải né), ít bị đẩy lùi, húc trúng vật cản thì choáng 2,2 giây. Bãi đề nghị ở Ruộng: `['heo-lon', 1060, 1312, 40], ['heo-lon', 1150, 1375, 40], ['heo-lon', 985, 1268, 40]`.
- `dao-da` (mỏ trong Hang linh thạch, số thử chờ Khang chơi): máu 300, chậm, ít bị đẩy lùi. Rảnh thì đập đầu xuống đất như trong truyện (`dap`). Cào gần (xanh, đỡ được); người đứng sát thì có lúc đập đầu xuống đất thành vòng tròn 2,4 ô quanh mình (đỏ, viền có gai, phải né; mục `dam`).
- `nhen-hang` (ngách tối, số thử chờ Khang chơi): máu 180, nhanh, lượn quanh người trong lúc chờ đánh (`vong`). Cắn hai nhịp cách nhau 0,36 giây (xanh), phóng tới 4,4 ô (đỏ). Trong 3 ô thì biết có người dù khuất tảng đá (`nghe`).
- Bãi trong hang: `['dao-da', 1330, 1010, 70], ['dao-da', 1560, 880, 80], ['dao-da', 1800, 800, 80], ['dao-da', 1700, 1180, 80], ['dao-da', 1420, 1150, 70], ['dao-da', 1960, 960, 70], ['nhen-hang', 2330, 560, 50], ['nhen-hang', 2640, 520, 50], ['nhen-hang', 2850, 720, 50]`.

Heo rừng: đi loanh quanh bãi, thấy người trong 4,5 ô (không bị vách che) thì đuổi. Ở gần thì hất nanh (xanh, đỡ được), ở xa thì lấy đà lao thẳng 5 ô (đỏ, phải né; húc vào vật cản thì choáng 1,6 giây). Mỗi lúc nhiều nhất hai con ra đòn. Chạy quá xa bãi thì quay về và hồi máu. Ngã thì rơi linh thạch, nanh, da; lại gần là nhặt, đếm trong `Chieu.n.tui`, trang nhận sự kiện `nhatdo`. Trở lại sau 45 giây khi người chơi đã đi xa (bản thật là một ngày trong game).

Máu người chơi xuống 1 thì kiệt sức: quái bỏ đi 6 giây. Đây là cách tạm.

Số máu, sát thương, tốc độ đều là số thử.

## Trùm

`trum.js` nạp sau `quai.js`, trước `choi-chieu.js`. Ghi chung danh sách quái của khu: `['duong-khang', x, y, r]` (chỗ đứng, bán kính sân). Hình ở `chieu/trum/duong-khang/` (ba tấm theo hướng và `trum.json`), gộp từ `nhan-vat/duong-khang/` bằng `chieu/ma-ve/ghep_trum.py`; chỉ tải khi người chơi tới gần.

Đương Khang theo Cảnh 4 của `docs/cot-truyen/chuong-1-ruong-bac-thang.md`: đứng quay lưng, người vào gần thì kêu một tiếng rồi đánh. Ba đòn: húc thẳng (đỏ, né sang bên cho nó đâm vật cản thì choáng 2,8 giây), hất nanh hai nhịp (xanh, đỡ hoặc phản đòn được), giậm chân đất trồi hình quạt (đỏ, phải né). Còn nửa máu thì ho khói đen, ra đòn nhanh hơn nhưng nhắm lệch nhiều hơn. Hết máu thì nằm thở.

Rời sân hoặc kiệt sức thì nó về chỗ cũ và hồi đầy máu. Bản thử: hạ rồi đi xa 15 ô thì đánh lại được. Trang nhận sự kiện `trum`, `detail` là `{ ma, luc }` với `luc` là `vao`, `nua`, `ha`, `ve`; đoạn chọn moi bã thuốc hay kết liễu nối vào `ha`. Máu 2400 và sát thương là số thử, chờ Khang chơi.

## Thêm loại mục tiêu khác

Mục tiêu chỉ cần `{ x, y, trung(t) }`. `t` có `st` (sát thương), `goc`, `day` (đẩy lùi, đơn vị mặt đất), `nga`; hoặc `{ chay: giây }`, `{ khoa: giây }`. Chữ Cấm ghi `cam > 0` lên mục tiêu đang đứng trong vùng, khói Đan Yên Bộ ghi `cham > 0`.

Quái đánh người chơi thì gọi `Chieu.BC.danhNguoi(Chieu.n, { tu, st, pha, day, trung })` đúng lúc đòn chạm. `pha: true` là đòn đỏ, không đỡ được; `trung(x, y)` cho biết điểm đó có nằm trong vùng đòn không. Hàm trả về `hoan`, `phan`, `do`, `trung` hoặc rỗng.

Số sát thương, thời gian hồi chiêu đang là số tạm.

## Đòn đánh thường mượt (Khang duyệt 27/12)

Ba nhát đánh thường của Kiếm tông, Đan tông, Nho môn, đủ bốn hướng, 30 hình mỗi giây, lúc vung 60 hình. Nhát sau nối chỗ nhát trước dừng, vệt chém bám theo vũ khí. Luôn bật; `Chieu.batMuot(false)` quay về hình cũ để so. Thiếu file thì tự đánh bằng hình cũ.

- `python3 ma-ve/danh_muot.py <nhan-vat/ma-ve> nguoi` vẽ ba người mẫu: `nguoi/<phái>-muot.webp` và `nguoi/muot.json`. Mã vẽ người lấy ở `nhan-vat/ma-ve` (PR 19).
- `python3 ma-ve/danh_muot.py <nhan-vat/ma-ve> <nhan-vat/tren-map/di> tao` vẽ thân người tự tạo: 48 file `muot-<vóc>-<áo>.json` và `chung-muot.json`. Trang lấy qua `Tao.hinhMuot(phái)` (`ghep-di.js`: `tamMuot`).
- Sửa động tác: bảng `_N` là quay ngang, `_D` nhìn từ trước, `_L3` là nhát ba nhìn từ lưng. Các bảng của một phái phải cùng mốc giây. Sửa xong chạy cả hai lệnh.
- `muot.json`, mỗi phái: `dai` (chiều dài vũ khí), `o[hướng][hình] = [x, y, rộng, cao, lệch x, lệch y]` trong tấm webp, và ba nhát. Mỗi nhát có `dau` (hình đầu), `gio` (giây của từng hình), `cham` (giây trúng đòn hoặc đạn rời vũ khí), `vet` (các đoạn có vệt chém), `tien` và `moc` (bước tới bao nhiêu px, từ giây nào tới giây nào), `luoi[hướng]` (bốn số mỗi mốc 1/120 giây: chỗ nắm x, y tính từ chân, hướng vũ khí x, y).
- Lúc kiếm trúng đòn thì cả người lẫn vệt cùng đứng lại 0,04 tới 0,075 giây (`khungThat`). Sát thương, tầm đánh, thời gian ra đòn giữ như cũ.

## Chiêu lấy từ gói kỹ năng

- `ky-nang/goi.json` và hình trong `ky-nang/` do `ma-ve/xuat_ky_nang.mjs` làm ra từ `tu-tien-skills/`, đừng sửa tay. Số cân bằng sửa ở `tu-tien-skills/data/*.json`; kiểu đánh, nhãn, tầm sửa ở `ky-nang/bo-sung.json`. Lệnh này cũng chép `chieu/` sang map.
- Chiêu làm thêm ngoài gói: số liệu ở mục `sach`, kiểu đánh ở `chieu`, loại (một mục tiêu, vùng...) ở `loai`, đều trong `bo-sung.json`. Phái có `sach` thì tự phối được: `Chieu.sach(ô)`, `Chieu.doiO(ô, mã)`, nhớ trong máy người chơi.
- Dấu độc nằm ở `docAn` của mục tiêu; `gieo`, `soDau` trong `ky-nang.js`.
- Các kiểu đánh trong `ky-nang.js` liệt kê ở đầu tệp. Thêm chiêu cùng kiểu thì chỉ thêm dòng trong `bo-sung.json`.
- `BC.datBo(phái, bộ)` thay ô chiêu, `Chieu.doiBo(true hoặc false)` đổi giữa bộ mới và bộ cũ. Không nạp được `goi.json` thì tự dùng bộ cũ.
