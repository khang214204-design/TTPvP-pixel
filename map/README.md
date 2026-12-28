# Map

Phần cốt truyện là một bản đồ lớn chứa nhiều khu nhỏ, đột phá thì mở vùng mới. Mọi khu nhìn chếch từ trên xuống, cùng cỡ người với trận 1v1. 26/12/2026 đã chốt cả map dùng góc chéo, trận 1v1 giữ góc thẳng.

| Thư mục | Có gì | Tình trạng |
| --- | --- | --- |
| `the-gioi/` | Sơ đồ 9 vùng, 69 khu (`so-do-vung-5.png`), cách ra vào map lớn, bản vẽ map lớn đầu tiên | Sơ đồ vùng đã duyệt 26/12/2026. Map lớn đã duyệt kiểu vẽ, vị trí các vùng còn theo sơ đồ cũ |
| `trung-chau/` | Vùng đầu tiên: bản đồ vùng và mặt bằng 9 khu | Bố cục đã duyệt 26/12/2026 |
| `trung-chau/choi/` | Bản đi thử chạy trên trình duyệt, nối các khu đã vẽ | Làng, Ruộng bậc thang, Thành lớn, Hang linh thạch và Kiếm tông, đều góc chéo |
| `trung-chau/lang/` | Khu 1, Làng (Vãn Hòa thôn): mã vẽ góc chéo, ảnh mẫu | Góc chéo đã duyệt 26/12/2026 |
| `trung-chau/ruong-bac-thang/` | Khu 2, Ruộng bậc thang: mã vẽ, ảnh mẫu, bản phác và prompt | Vẽ lại góc chéo, chờ duyệt |
| `trung-chau/thanh-lon/` | Khu 3, Thành lớn (Thanh Hà thành): ảnh mẫu, bản phác, mã vẽ góc chéo | Đã duyệt 26/12/2026 |
| `trung-chau/hang-linh-thach/` | Hang linh thạch: ảnh mẫu, bản phác và prompt, mã vẽ góc chéo | Vẽ xong 27/12/2026, chờ duyệt |
| `trung-chau/kiem-tong/` | Kiếm tông: ảnh mẫu, mã vẽ góc chéo | Vẽ xong 28/12/2026, chờ duyệt |
| `trung-chau/bo-ve/` | Bộ vẽ dùng chung: nhà, cây, đồ vật, đóng gói khu, thử tự động | |

## Đi thử

```
cd map/trung-chau/choi
python3 -m http.server 8000
```

Mở `http://localhost:8000`. Chạm kéo để đi, máy tính dùng mũi tên hoặc WASD. Màn luôn nằm ngang, cầm máy dọc thì khung tự xoay. Đi hết đường dưới của Ruộng bậc thang thì về Làng, đi hết đường sau cổng làng thì lên lại.

- `buoi.js`: đồng hồ trong game. Một ngày dài 24 phút thật, một canh giờ 2 phút: sáng sớm 3 phút, ban ngày 9, chiều 4, đêm 8 (đề xuất).
- `canh.js`: khung cảnh dùng chung, xếp trước sau, đèn và cửa sổ thắp riêng, lội ruộng. Mỗi khu khai báo trong một file nhỏ: `canh-lang.js`, `canh-ruong.js`, `canh-thanh.js`, `canh-hang.js`, `canh-kiem.js`. Khu có `troi` thì ánh sáng cố định, không theo ngày đêm; đèn màu của khu ghi ở `denMau` trong `khu.json`.
- `chieu/`: bộ chiêu Kiếm tông, Đan tông, Nho môn, chép từ thư mục `chieu/` của luồng bộ chiêu (đọc `DOC-TRUOC.md` trong đó); ở đây có thêm hàm `tat` và sự kiện `doiphai` để áo với bộ chiêu luôn khớp. Nút Sân tập đưa thẳng tới hình nộm ở Làng.
- `di.js`, `chung.js`: đi lại, máy quay, nút bấm, chuyển khu, khói, sương, đom đóm.

Trang chỉ nạp khu nào khi vào khu đó, mỗi khu nặng khoảng 1 MB. Ảnh mẫu giữ ở `anh-goc/` của từng khu, không nạp vào game.

## Làm lại hình

Cần Python với `numpy`, `Pillow`.

```
cd trung-chau/lang/ma-ve && python3 nen_lang.py && python3 lang.py && cp ra/web/* ../../choi/ve/lang/
cd trung-chau/ruong-bac-thang/ma-ve && python3 nen_ruong.py && python3 ruong.py && cp ra/web/* ../../choi/ve/ruong/
cd trung-chau/thanh-lon/ma-ve && python3 nen_thanh.py && python3 thanh.py && cp ra/web/* ../../choi/ve/thanh/
cd trung-chau/hang-linh-thach/ma-ve && python3 nen_hang.py && python3 hang.py && cp ra/web/* ../../choi/ve/hang/
cd trung-chau/kiem-tong/ma-ve && python3 nen_kiem.py && python3 kiem.py && cp ra/web/* ../../choi/ve/kiem/
cd trung-chau/bo-ve && node thu.js   # thử tự động, cần playwright và trang đang chạy ở cổng 8123
cd trung-chau/bo-ve && node thu_cot.js   # đi thẳng vào từng cột đèn, cột cờ, biển, phải lách qua được
```

Góc chéo (ô thoi 2:1): `bo-ve/cheo.py` dựng khối 3D bằng toạ độ sàn (u xuống phải, v xuống trái, z lên cao) rồi vẽ ra pixel (`bo-ve/nen_cheo.py` lo nền: gạch, đá, cỏ, nước), tự có viền, vân gỗ, ngói, bóng đổ. Nhà cửa, đồ vật dùng chung ở `bo-ve/nha_cheo.py`, đồ riêng của Làng ở `lang/ma-ve/nha_lang.py`; `bo-ve/dat_cheo.py` đặt khối lên khu và ghi ô chặn. Nhà to được cắt thành dải dọc để người đi quanh nhà che trước sau đúng.

Khu mới: đo vị trí từng mảng trên ảnh mẫu, viết mã nền và mã đặt đồ như hai khu trên, thêm một file `canh-*.js`.

Cách làm cảnh đã chốt 26/12/2026: vẽ lại từng món bằng mã theo ảnh mẫu. Từ khu 3 chỉ cần một ảnh mẫu ban ngày, chiều và đêm do game đổi ánh sáng.

Ảnh mẫu do chủ dự án tạo bằng Gemini. Nhân vật và NPC lấy từ `nhan-vat/di-map` và `nhan-vat/npc`, đổi bằng `bo-ve/xuat_nguoi.py`.

## Mini map và nút lúc đi map

`trung-chau/choi/nut-map.js`, `nut-map.css`, `mini-map.js` ghép từ mẫu đã duyệt ở `giao-dien/nhiem-vu/` (PR 21): ảnh, máu, linh lực, việc đang theo dõi (chạm để tự đi, qua được nhiều khu), ba nút bảng, mini map (chạm để xem cả khu), thuốc, nói chuyện. Các nút đánh nằm trong `chieu/`. Nút Thử chỉ dành cho bản thử. Hình mini map là `ve/<khu>/mini.webp`; vẽ lại khu nào thì chạy `node bo-ve/chup_mini.js`.

## Quái

Hình ở `trung-chau/choi/nguoi/quai/` (xuất từ `nhan-vat/quai/` bằng `bo-ve/xuat_nguoi.py`). Bãi quái ghi trong `canh-*.js`: `quai: [['heo-rung', x, y, r], ...]`, mỗi mục một con. Cách đuổi, đánh, ngã, rơi đồ nằm ở `chieu/quai.js`.

## Người tự tạo trên trang đi thử

`choi/tao/` chép từ `nhan-vat/tren-map/` và `nhan-vat/du-lieu/ghep-day-du.js`; riêng `nguon.js` là của trang này, và `tao.js` gọi `taoDi(window.nguonDi)`. Khi cập nhật trang, chạy `cd bo-ve && python3 dong_goi.py <thư mục ra>`: ra trọn trang khoảng 100 file, thử lại bằng `thu.js`, `thu_dan.js` rồi đưa lên thành ba lượt (một lượt quá nặng thì bị từ chối).

`choi/phi-hanh/` (cưỡi phi kiếm) chép từ `nhan-vat/phi-hanh/` và `nhan-vat/phi-kiem/`, `bay.js` nối vào trang; hình tư thế bay là các file `bay-*.json` trong `tao/di/`, chỉ tải khi bấm Bay lần đầu. Khu không cho bay thì ghi `camBay: true` ở file `canh-*.js` (đang có ở thành và hang). Lúc đang bay `ng.bay` là true, nút chiêu ẩn.

`choi/bay-cao.js` (của trang này) giữ luật bay ba mức: linh lực mất 1, 2, 4 mỗi giây (`HAO`); mức thấp qua ruộng và suối, mức vừa qua cây, mái nhà, bờ đá; mức cao nhìn xa hơn, mở bằng nút trong bảng Thử. Đáp xuống luôn chọn ô gần nhất mà đi bộ tới được. Trong ba khu ngoài trời chưa có núi, khi có thì thêm loại ô chặn riêng cho mức vừa.

## Người qua đường

`choi/dan.js` lo việc đi lại, `choi/dan-<khu>.js` là dữ liệu từng khu: chỗ đứng, người, lịch theo buổi, lời, việc nhờ. Khu nào có `DAN.<khu>` thì có người. Hình vẽ sẵn bằng `bo-ve/xuat_dan.js <khu>` ra `choi/nguoi/dan/`. Người qua đường không chặn đường ai. Người đang nhờ hiện dấu ?, nhận lời thì người cần gặp hiện dấu ! và chấm vàng trên mini map. Sửa xong chạy `node bo-ve/thu_dan.js <thư mục ảnh>`: mục `sai` phải trống, `hong` phải bằng 0.
