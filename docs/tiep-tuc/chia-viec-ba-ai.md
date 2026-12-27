# Chia việc cho ba AI

**Quy tắc chính: chỉ Claude sửa kho.** Gemini và ChatGPT giao tệp mới cho Khang, Khang gửi cho Claude ghép. Không ai trả về một tệp có sẵn của game đã sửa, nên không thể ghi đè lẫn nhau.

| AI | Làm gì | Giao gì | Không đụng |
|---|---|---|---|
| **Claude** | Toàn bộ mã game: đánh, map, giao diện, ghép đồ hai bên gửi, thử, cập nhật trang | Mã trong kho | Không sửa `tu-tien-skills/` khi Gemini chưa giao xong |
| **Gemini** | Nội dung chiêu của các phái mới: tên, miêu tả, số liệu, biểu tượng | Một thư mục mới `dot-1/`, theo [prompt](prompt-gemini-dot-1.txt) | Mã trong `chieu/`, `map/`, `giao-dien/`; 118 kỹ năng cũ |
| **ChatGPT** | Tiếng động; ảnh mẫu cho 5 khu map còn thiếu; lời người qua đường | Tệp WAV theo [prompt âm thanh](prompt-chatgpt-am-thanh.txt); ảnh và một tệp chữ theo [prompt](prompt-chatgpt-dot-1.txt); ảnh phác ở `map/trung-chau/<khu>/phac-1.png` | Mọi mã |

## Cách giao nhận
1. Mỗi lần một đợt nhỏ. Xong đợt này, Claude ghép và Khang chơi thử rồi mới giao đợt sau.
2. Khang gửi tệp cho Claude, ghi rõ của ai, đợt mấy.
3. Claude kiểm rồi mới ghép; sai chỗ nào thì viết lại lời nhắn để Khang chuyển.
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
