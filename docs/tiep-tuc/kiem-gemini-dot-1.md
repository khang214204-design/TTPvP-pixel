# Kiểm gói đợt 1 của Gemini

Kiểm ngày 27/12/2026, thư mục `dot-1/`: Nho môn, Ngự thú tông, Khí tông.

**Kết quả: nhận, kèm một lần sửa nhỏ.** Phần số liệu ghép được ngay. Tên, vài câu miêu tả và vài biểu tượng chờ Gemini sửa theo [prompt sửa](prompt-gemini-dot-1-sua.txt). Mã `id` không đổi, nên bên code không phải chờ.

## Đạt
- Đủ 28 cuốn mỗi phái, đúng số lượng từng loại, đủ 84 biểu tượng 48 x 48, không có hai biểu tượng giống hệt nhau.
- Mỗi phái 8 cuốn gieo dấu, 3 cuốn ăn dấu, 4 cuốn khống chế, không cuốn nào quá 1,2 giây.
- Tầm không quá 7 ô. Miêu tả không quá 90 chữ cái.
- Gemini chỉ thêm thư mục mới, không sửa tệp có sẵn.

## Cần sửa
| Chỗ | Vấn đề | Ai sửa |
|---|---|---|
| Biểu tượng Chữ Phá, Chữ Định, Chữ Cấm | Chữ vẽ ra không phải 破, 定, 禁 | Gemini |
| 27 tên của Ngự thú tông và Khí tông, thêm tên dấu "Dấu Săn" | Lẫn chữ thuần Việt (Gọi Linh Thú, Kim Dây Vòng, Triệu Hồi Nhanh), nghe không ra tiên hiệp | Gemini |
| Tuyệt Mệnh Vồ, Kim Chùy Bổ, Tử Kim Tỏa | Nói "chí mạng", "phá giáp", "sát thương chuẩn", luật đã duyệt không có | Gemini |
| Ba cuốn khiên: Văn Tâm Hộ Thể, Linh Thú Hộ Chủ, Kim Thuẫn Khai; hồi máu thú: Dưỡng Thú Quyết | Không ghi đỡ hay hồi bao nhiêu máu | Gemini |
| Các cuốn đẩy, hất, kéo ngoài 4 cuốn khống chế | Không ghi đẩy xa mấy ô | Gemini |
| Ngôn Xuất Pháp Tùy | Miêu tả ghi khoá một chiêu 4 giây, số liệu ghi 1,2 giây | Gemini sửa thành 4 giây (Khang chọn, ngoại lệ riêng cuốn này) |

## Lưu ý khi ghép
- 10 tên trùng với gói `tu-tien-skills` là do chính prompt đòi giữ, không phải lỗi.
- Chưa chạy thử `dot-1/hieu-ung/`, mới xem phần chữ, số và biểu tượng.
- Ngự thú tông cần linh thú có máu riêng, Khí tông cần pháp bảo bay ra rồi về. Nho môn không cần hai thứ này, nên ghép trước.

## Bản sửa `dot-1-sua/` (PR #28): đạt

Kiểm ngày 27/12/2026.
- 3 biểu tượng 破, 定, 禁 đọc được cả khi thu 32 px.
- Đủ 27 tên mới và dấu "Liệp Ấn", không trùng nhau, không trùng tên trong gói cũ.
- Bỏ hết "chí mạng, phá giáp, sát thương chuẩn". Đã thêm số khiên, hồi máu, số ô đẩy kéo.
- Ngôn Xuất Pháp Tùy khoá 4 giây.
- PR chỉ thêm 4 tệp, không sửa tệp cũ.

**Cách ghép:** chồng `dot-1-sua/sua.json` lên `dot-1/` theo `id`, thay 3 biểu tượng cùng tên.
