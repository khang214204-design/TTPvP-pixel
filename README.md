# TTPvP-pixel

**Đọc trang này trước.** Nó đủ để hiểu dự án; phần nào làm tới thì mở tài liệu của phần đó. Bản sao lưu ngày 27/12/2026.

## Game là gì

Game pixel **tu tiên**, màn ngang, nhìn chếch từ trên xuống, chạy trên trình duyệt, PC và Android. Chủ dự án là Khang; mọi quyết định do Khang đưa ra. Game có hai phần, chọn ở màn chính:

- **Lịch Luyện:** cốt truyện trên bản đồ mở. Tạo nhân vật (Nhân tộc hoặc Ma tộc), làm nhiệm vụ, đánh quái, gia nhập một trong 16 phái, đột phá cảnh giới để mở vùng mới. Truyện theo kiểu mỗi chương một vụ án.
- **Luận Kiếm:** đấu 1v1 bằng những thứ đã học. Hai bên bằng máu, bằng sát thương; chơi lâu chỉ có nhiều chiêu và trang bị để chọn hơn. Chưa có đấu mạng, mới đấu với máy.

Đang làm **Lịch Luyện, chương 1, vùng Trung Châu**. Phần trong trận 1v1 tạm dừng từ 26/12.

## Mở thử

Web thuần, không cần bước dựng. Ở gốc kho chạy `python3 -m http.server 8000`, rồi mở:

| Phần | Địa chỉ sau `http://localhost:8000/` | Hướng dẫn | Tình trạng |
|---|---|---|---|
| **Đi thử trên map** (bản đầy đủ nhất: đi, bay, chiêu, quái, trùm) | `map/trung-chau/choi/` | [map](map/README.md), [chiêu và quái](chieu/DOC-TRUOC.md) | đang làm |
| Màn chính | `giao-dien/man-chinh/trang/` | [giao diện](giao-dien/README.md) | bản 6, chờ duyệt |
| Tạo nhân vật | `giao-dien/tao-nhan-vat/trang/` | như trên | cách bày đã duyệt |
| Hội thoại | `giao-dien/hoi-thoai/trang/` | như trên | đã duyệt |
| Nhiệm vụ và Bản đồ | `giao-dien/nhiem-vu/trang/` | như trên | Nhiệm vụ đã duyệt, Bản đồ chờ |
| Trận 1v1 Sinh Tử Đài | `game/` | [game](game/README.md) | tạm dừng |

Các màn này còn là **trang rời**, chưa nối thành một game. Hình nhân vật, quái và mã vẽ ở [nhan-vat](nhan-vat/README.md). Hình đều vẽ bằng mã Python (`numpy`, `Pillow`), nằm trong các thư mục `ma-ve/`, `ve/`.

## Đọc tiếp

1. [Tiến độ](docs/tiep-tuc/tien-do.md): từng phần đã duyệt, chờ duyệt, chưa làm, đã bỏ, và việc kế tiếp. **Mở trước khi bắt tay làm.**
2. [Đề xuất chưa duyệt](docs/tiep-tuc/de-xuat-cho-duyet.md): trang bị, đan, phù, tông môn và các ý khác chưa nằm trong tài liệu chính.
3. [Nhật ký lời Khang](docs/tiep-tuc/nhat-ky-quyet-dinh.md): nguyên văn, có giờ. Không chắc điều gì thì tìm từ khoá ở đây.
4. [Trang đã đăng và tệp ngoài kho](docs/tiep-tuc/trang-va-tep.md).

Tài liệu thiết kế (Khang gọi **tài liệu 1** là hệ thống tu tiên, **tài liệu 2** là sổ tay ý tưởng):

- Tài liệu 1: [hệ thống tu luyện](docs/he-thong-tu-luyen.md), [hệ thống ngoài trận](docs/he-thong-ngoai-tran.md), [thế giới truyện](docs/the-gioi-truyen.md), [tộc, phái, kiểu tu](docs/toc-phai-kieu-tu.md), [ý tưởng từ các bộ truyện](docs/y-tuong-tu-truyen.md), [tư liệu làm game](docs/tu-lieu-lam-game.md)
- Tài liệu 2: [sổ tay ý tưởng](docs/so-tay-y-tuong.md)
- [Bộ chiêu 16 phái](docs/bo-chieu-cac-phai.md), [UX/UI](docs/ux-ui.md), [chất liệu map](docs/map-chat-lieu.md), [hướng đi nhân vật](docs/huong-di-nhan-vat.md)
- Truyện chương 1, đã duyệt trọn: [dàn ý](docs/cot-truyen/chuong-1-dan-y.md), [Làng](docs/cot-truyen/chuong-1-mo-dau.md), [Ruộng](docs/cot-truyen/chuong-1-ruong-bac-thang.md), [Thành lớn](docs/cot-truyen/chuong-1-thanh-lon.md), [Sơn môn](docs/cot-truyen/chuong-1-son-mon.md), [kết](docs/cot-truyen/chuong-1-ket.md), [theo tộc và tuổi](docs/cot-truyen/chuong-1-toc-va-tuoi.md)
- Toàn truyện, chờ chọn: [người đứng sau](docs/cot-truyen/toan-truyen.md), [nhánh và bản đồ](docs/cot-truyen/nhanh-va-ban-do.md), [rẽ sớm](docs/cot-truyen/re-duong-som.md), [cách trùm xuất hiện](docs/cot-truyen/trum-xuat-hien.md)

Tài liệu có nhiều ý là đề xuất. Mục nào không ghi đã duyệt thì coi như chưa duyệt.

## Khang muốn làm việc thế nào

1. Bám tài liệu 1 và 2. Chỗ nào không rõ thì **hỏi, đừng tự nghĩ ra**.
2. Làm bản thử trước, Khang thấy ổn mới làm hoàn chỉnh. **Làm tới đâu hỏi tới đó.**
3. Trước khi làm, tìm hiểu kỹ game và truyện trên mạng cho khỏi phải làm lại.
4. Không tìm được ảnh mẫu thì **gửi prompt** để Khang tạo bằng Gemini, có ảnh rồi mới vẽ. Xin ít ảnh nhất có thể, cảnh chỉ cần bản ban ngày.
5. Game khác chỉ để tham khảo, không chép hình, tên hay câu chữ, vì bản quyền. Không lấy truyện dân gian Việt Nam. Không đưa clip, ảnh của người khác lên kho.
6. Giữ nét vẽ của ba nhân vật mẫu (`nhan-vat/mau/ba-nhan-vat-mau.png`); mặt, tóc, tuổi, giới tính tuỳ biến.
7. Mọi động tác mới theo kiểu đánh mượt đã duyệt: khoảng 30 hình mỗi giây, lúc vung 60, thân và tóc chuyển động theo.
8. Phải chạy tốt trên PC, Android và trình duyệt.
9. **Làm tới đâu lưu tới đó:** xong bước nào đẩy lên GitHub ngay và sửa [tiến độ](docs/tiep-tuc/tien-do.md).
10. Trả lời Khang bằng tiếng Việt, ngắn, dễ hiểu; Khang xem trên điện thoại Android.

## Câu dán cho AI mới

> Đọc README.md trong kho TTPvP-pixel, rồi docs/tiep-tuc/tien-do.md. Tóm tắt lại trong năm câu bạn hiểu game đang ở đâu, việc nào chờ mình duyệt, rồi hỏi mình muốn làm phần nào trước. Chưa sửa gì khi mình chưa chọn.
