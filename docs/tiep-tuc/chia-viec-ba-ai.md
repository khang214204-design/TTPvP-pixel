# Chia việc cho ba AI

**Quy tắc chính: chỉ Claude sửa tệp đã có.** Gemini và ChatGPT đã nối với GitHub (ChatGPT: Khang nối 28/12): chỉ thêm tệp mới trên nhánh `handoff/*` và mở PR, không sửa tệp có sẵn, không merge. Claude kiểm rồi mới ghép.

| AI | Làm gì | Giao gì | Không đụng |
|---|---|---|---|
| **Claude** | Mã game, sửa lỗi, ghép đồ hai bên gửi, thử, cập nhật trang | Mã trong kho | |
| **Gemini** | Âm thanh, bản đồ khu vực và đồ vật trong map, nội dung chữ (đổi 29/12) | Thư mục mới theo từng lời giao | Tệp có sẵn |
| **ChatGPT** | Kiểm thử, tìm lỗi sau mỗi phần code xong; làm asset (ảnh, biểu tượng, giao diện, hiệu ứng) ([lời giao](prompt-chatgpt-kiem-thu.txt)) | `kiem-thu/dot-N.md`; asset trong thư mục mới | Tệp có sẵn; không tự sửa lỗi |

## Màu mỗi khu (Khang chốt 28/12, làm map nào cũng theo)
Mỗi khu có **một bảng màu riêng**. Góc nhìn thẳng chúc 40° (Khang chốt 29/12, thay góc chéo 2:1) và kiểu nét pixel giữ giống nhau ở mọi khu.

| Loại khu | Màu | Khu |
| --- | --- | --- |
| Thôn | Mộc mạc | Vãn Hòa thôn, Ruộng bậc thang |
| Thành thị | Phồn hoa | Thanh Hà thành |
| Tiên môn | Thanh thoát | Kiếm tông, Đạo môn, Nho môn |
| Cấm địa | U ám | Kiếm trủng, Hẻm Phong Ấn |

Cột "Khu" do phiên giao việc xếp. Hang linh thạch, Phường thị biên chưa xếp loại, hỏi Khang khi làm tới. Viết prompt ảnh cho khu nào thì ghi rõ màu của loại đó.

## Hai phiên Claude
Khang chia ngày 27/12/2026.

| Phiên | Làm gì | Tệp riêng của phiên đó |
|---|---|---|
| **Code**, nhánh `claude/relaxed-mayer-8igmtb` | Mã game, ghép gói, thử, cập nhật trang đi thử | Mọi tệp còn lại, kể cả `tien-do.md` và `nhat-ky-quyet-dinh.md` |
| **Giao việc**, nhánh `claude/beautiful-davinci-ycsn9u` | Viết việc cho Gemini và ChatGPT, kiểm hàng họ gửi về | Tệp này, `prompt-*.txt`, `kiem-*.md` trong `docs/tiep-tuc/` |

Phiên này cần đổi tệp của phiên kia thì nhắn, không tự sửa.

## Đang giao
Cập nhật 28/12/2026.

| AI | Việc | Tình trạng |
|---|---|---|
| Gemini | Đợt 1: Nho môn, Ngự thú tông, Khí tông | Đã nhận, [kiểm xong](kiem-gemini-dot-1.md) |
| Gemini | [Sửa nhỏ đợt 1](prompt-gemini-dot-1-sua.txt) | Đã nhận (PR #28), kiểm đạt. Nho môn đã ghép, chờ Khang chơi thử |
| Gemini | [Đợt 2](prompt-gemini-dot-2.txt): Ngũ độc môn, Quỷ tông, Hợp Hoan tông | Đã nhận (PR #29), [kiểm đạt](kiem-gemini-dot-2.md), chờ ghép |
| Gemini | [Đợt 3](prompt-gemini-dot-3.txt): Khôi lỗi môn, Sát thủ lâu | Đã nhận (PR #30), [kiểm đạt](kiem-gemini-dot-3.md), chờ ghép |
| Gemini | [Đợt 4](prompt-gemini-dot-4.txt): Phật môn, Trận tông, Âm luật môn, Huyết sát tông (đợt phái cuối) | PR #31, [kiểm đạt](kiem-gemini-dot-4.md), chờ phiên code ghép |
| ChatGPT | Ảnh mẫu Kiếm tông | Đã nhận |
| ChatGPT | Ảnh Đạo môn | Đã nhận, [kiểm đạt](kiem-chatgpt-anh.md) |
| ChatGPT | [Tiếng động nghe thử và 8 bài nhạc](prompt-chatgpt-am-thanh.txt) | Đã nhận, [đo đạt](kiem-chatgpt-am-thanh.md), chờ Khang nghe |
| ChatGPT | Ảnh Nho môn | Đã nhận, [kiểm đạt](kiem-chatgpt-anh.md) |
| ChatGPT | Ảnh Phường thị biên | Đã nhận, [kiểm đạt](kiem-chatgpt-anh.md) |
| ChatGPT | [Vẽ lại Kiếm tông, Đạo môn, Nho môn](prompt-chatgpt-anh-sua.txt) | Đã nhận, [kiểm đạt](kiem-chatgpt-anh.md). Làng, Ruộng, Thành lớn, Hang để sau khu mới |
| ChatGPT | Ảnh Hẻm Phong Ấn | Đã nhận, [kiểm đạt](kiem-chatgpt-anh.md). Đủ ảnh năm khu mới |
| ChatGPT | Lời người ở ba sơn môn | Đã nhận, [kiểm đạt](kiem-chatgpt-loi-nguoi.md); [tài nguyên đã duyệt](kiem-tai-nguyen.md), chờ phiên code gắn |
| ChatGPT | [Thêm chi tiết Làng, Ruộng, Hang](prompt-chatgpt-map-cu.txt) | Đã nhận đủ Làng, Ruộng, Hang ([đạt](kiem-anh-lang-kiem-trung.md)), chờ phiên code dựng lại |
| ChatGPT | [Ảnh map nhỏ Kiếm trủng](prompt-chatgpt-kiem-trung.txt), Khang duyệt làm thử trước | Đã nhận, [kiểm đạt](kiem-anh-lang-kiem-trung.md), chờ phiên code dựng |
| Gemini | [Biểu tượng cho màn Túi đồ](prompt-gemini-icon.txt) | Đã nhận (PR #32), [kiểm đạt](kiem-gemini-icon.md); vẽ lại 37 hình (PR #33) đạt, chờ phiên code ghép |
| ChatGPT | [Kiểm thử đợt 1: Làng tới Thành](prompt-chatgpt-kiem-thu.txt) | Đã nhận (PR #34), [nhận](kiem-chatgpt-kiem-thu-1.md), 5 lỗi đã sửa ở 0998bf7 |
| ChatGPT | [Kiểm thử đợt 2](prompt-chatgpt-kiem-thu-2.txt) | Đã viết, chờ Khang gửi |
| ChatGPT | [Kiểm thử đợt 3](prompt-chatgpt-kiem-thu-3.txt) | Đã viết, chờ Khang gửi |
| ChatGPT | [Đề xuất quan hệ các tộc](prompt-chatgpt-cac-toc.txt) | Đã viết; Khang chờ tài liệu rồi mới cho phiên code làm |

Ngày 29/12/2026 Khang chuyển biểu tượng và asset sang ChatGPT, Gemini làm việc khác.

| AI | Việc | Tình trạng |
|---|---|---|
| Gemini | 40 biểu tượng đồ mới | PR #41, thay bằng #44, không ghép |
| ChatGPT | 40 biểu tượng đồ mới | PR #44, kiểm đạt, Khang duyệt ghép 29/12, chờ phiên code |
| ChatGPT | Giao diện Giám Thức, hiệu ứng lửa nước | PR #42, kiểm đạt, Khang duyệt ghép 29/12, chờ phiên code |
| ChatGPT | Kiểm khu thử Hầm mỏ | PR #43, lỗi đã sửa ở 3ef0b8b |
| Gemini | [Nội dung chữ cho ghép chiêu và đồ](prompt-gemini-noi-dung.txt) | Đã viết, chờ Khang gửi |

| ChatGPT | [Vẽ lại 55 biểu tượng đồ, 6 menu, 5 chỉ số](prompt-chatgpt-ve-lai-icon.txt) | PR #45, kiểm đạt, Khang duyệt ghép 29/12 |
| Gemini | [Thử việc kiểm thử: ghép chiêu](prompt-gemini-kiem-thu.txt) | PR #46, đạt (lỗi 1 đã tái hiện lại). Từ nay chia việc kiểm thử: không bên nào tự kiểm đồ mình làm |

| Gemini | [Làm lại âm thanh](prompt-gemini-am-thanh.txt) | Đã viết; Gemini gửi tệp cho Khang, Khang đưa phiên giao việc kiểm (không qua GitHub, không qua ChatGPT) |
| Gemini | [Mặt bằng, đồ vật ba khu đầu](prompt-gemini-mat-bang.txt) | Đã viết, chờ Khang gửi; góc đã chốt: thẳng 40°. Thêm ảnh map; gửi qua Khang, không qua GitHub |

**Việc nhớ cho lần viết prompt sau:** gói `tu-tien-skills` còn tên kiểu võ hiệp (Sư Tử Hống, Kim Chung Tráo, Thiên Lý Khinh Công). Khi giao Gemini phần đó, nhờ đổi sang phật quang, pháp tướng, chú ấn, độn thuật.

## Cách giao nhận
1. Mỗi lần một đợt nhỏ. Xong đợt này, Claude ghép và Khang chơi thử rồi mới giao đợt sau.
2. Khang gửi tệp cho phiên giao việc, ghi rõ của ai, đợt mấy. Gemini tự đẩy lên GitHub thì chỉ được thêm thư mục mới.
3. Phiên giao việc kiểm, đạt thì báo phiên code ghép; sai chỗ nào thì viết lại lời nhắn để Khang chuyển.
4. Muốn đổi thiết kế thì Khang quyết, Claude ghi vào nhật ký, rồi mới báo hai bên kia.

## Thứ tự
| Đợt | Claude | Gemini | ChatGPT |
|---|---|---|---|
| 1 | Đan tông đủ 28 cuốn (xong), gắn tiếng động, sửa màn Tông môn theo luật lần 3 | Nho môn, Ngự thú tông, Khí tông (đã giao, đạt) | Ảnh Kiếm tông (xong), ảnh Đạo môn và 5 tiếng động nghe thử (đang giao), rồi 3 khu kia; lời người ở ba sơn môn |
| 2 | Kiếm tông và Đạo môn đủ sách; dựng map Kiếm tông | Ngũ độc môn, Quỷ tông, Hợp Hoan tông | Viết prompt sau khi xem đợt 1 |
| 3 | Ghép phái của đợt 1 | Khôi lỗi môn, Sát thủ lâu | Như trên |

## Về sau sửa có dễ không
| Muốn đổi | Mức | Vì sao |
|---|---|---|
| Sát thương, hồi chiêu, tầm, tên, miêu tả của chiêu bộ mới | Dễ | Nằm trong tệp số liệu riêng |
| Lời người qua đường, chỗ đứng, giờ đi lại | Dễ | Nằm trong tệp dữ liệu riêng |
| Cách đánh, hình của một chiêu | Vừa | Viết lại đúng chiêu đó, chiêu khác không ảnh hưởng |
| Bố cục một khu map, cách bày một màn | Vừa đến khó | Phải vẽ và thử lại cả khu hoặc màn |
| Góc nhìn, kiểu vẽ chung, chuyển sang online | Khó | Đụng gần hết. Nên chốt sớm |

Mọi bản cũ đều còn trong GitHub, sửa hỏng thì quay lại được. Chỗ còn yếu: mã chiêu đời đầu (`chieu/bo-chieu.js`) để số liệu lẫn trong mã và viết rất nén, nên sửa chậm hơn bộ mới.

## Cốt truyện mới (29/12/2026)
- Đề bài bản 3: PR #38 (ChatGPT). Đề xuất của Claude: `docs/de-xuat-claude/the-gioi-v3.md` và `nhiem-vu-vung-dau-v2.md`, chờ Khang duyệt.
- Khang đang nghĩ bỏ map cũ, làm lại từ đầu. Chưa xóa gì, chưa vẽ gì cho tới khi duyệt.
- Bản 4 (mới nhất): `the-gioi-v4.md`, `nhiem-vu-vung-dau-v3.md`, `dich-dung-va-than-phan.md`, `quan-he-tin-don-truy-na.md`, `lo-trinh-phat-trien.md`.
- Bản 5 (mới nhất, phản hồi PR #39): các tệp `*-v5.md`, `he-thong-thong-tin.md`, `tuyen-chinh-hai-anh-em.md`, `dong-hanh-va-nhan-duyen.md`. Chờ Khang duyệt, ChatGPT phản biện.
