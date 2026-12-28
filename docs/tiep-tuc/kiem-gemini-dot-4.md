# Kiểm gói đợt 4 của Gemini (PR #31): đạt

Kiểm ngày 28/12/2026: Phật môn, Trận tông, Âm luật môn, Huyết sát tông.
- Đủ 28 cuốn mỗi phái đúng số lượng từng loại; đủ 112 biểu tượng 48 x 48 nền trong, không biểu tượng nào giống hệt nhau, đều là hình vẽ, không chữ.
- Mỗi phái 8 gieo dấu, 3 ăn dấu, 4 khống chế (không quá 1,2 giây), 5 đẩy hoặc kéo. Khiên 20 đến 35, hồi máu 20 đến 28.
- Huyết sát: 14 cuốn trả máu (4 đến 10%), 18 cuốn hút máu (4 đến 15). Trận tông: 11 cuốn cần cờ. Âm luật: 12 cuốn lợi khi đúng nhịp.
- Không có tên hay luật kiểu võ hiệp. PR chỉ thêm `dot-4/`.

## Hai tên trùng (lỗi do lời nhắn của phiên giao việc, không phải Gemini)
Lời nhắn bắt dùng hai tên đã có trong `chieu/ky-nang/goi.json`:
- **Di Hình Hoán Vị** (Trận tông): cùng phái, cùng kiểu đánh. Khi ghép, bản `dot-4` thay bản cũ.
- **Huyết Ảnh Độn** (Huyết sát): tên cũ là bí kỹ ai cũng học được. Khi ghép, đổi bản `dot-4` thành **Huyết Độn Tiềm Hình**.

## Khi ghép
- Cần cơ chế mới: cờ trận (đánh gãy được, nối dải, tam giác), đúng nhịp, trả máu và hút máu (không tự làm mình gục).
- 5 cuốn Huyết sát có hút máu nhưng câu miêu tả không nhắc: Huyết Xích Nhiếp Thân, Đồ Sát Xung Phong, Huyết Vũ Giáng Lâm, Ma Hóa Chân Thân, Sát Đao Phá Không. Thêm câu khi ghép.
