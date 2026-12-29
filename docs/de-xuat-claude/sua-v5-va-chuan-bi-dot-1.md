# Sửa bản 5 theo PR #40 và chuẩn bị đợt 1

29/12/2026. Đề xuất chờ duyệt. **Chưa code, chưa vẽ map.** Chỗ nào khác với các tệp `*-v5.md` thì theo tệp này.

Bàn giao Khang gửi bị cắt ở mục 1; tệp này chỉ làm phần đã thấy và phần "chuẩn bị đợt 1" theo tiêu đề.

## 1. Trả lời PR #40
| Mục | Claude | Sửa thành |
| --- | --- | --- |
| K1 nhường xe khi hết tiền | Đồng ý, thêm một ý | Phút 14–24 chỉ **báo** còn thiếu tiền. Sau bài thở, bấm "Lên đường" mới giải quyết xe **một lần**. Hết tiền mà nhường: hai tiền cọc gộp thành một vé cho em, ghế kia cho bà, ta đi bộ, gặp lại ở cuối hàng. **Thêm:** em 13 tuổi không đi một mình, bà nhận trông em trên xe |
| K2 nhận kho chưa vận khí | Đồng ý | Cả hai lượt nhận kho vận một vòng ở chỗ nghỉ sau chia tay, không cần làm ca nào |
| K3 "Để ta nghĩ" | Đồng ý | Về lều thợ như người từ chối; lời mời kho còn nguyên; tải lại không tự thành từ chối |
| Tần nhận em, lý do chưa nói thành lời | Đồng ý | Thoại mục 2 |
| Thư đầu | Đồng ý | Đợt 1 **không phát thư**, chỉ có lời hẹn viết |
| Thứ tự dấu nghi | Đồng ý | Ba dấu **độc lập**, chỉ ghi dấu nào thật sự đã xảy ra. Bỏ mũi tên "tiếng huýt → chữ viết → ngày chạy" |
| Bỏ qua truyện tranh | Đồng ý | Tranh 11 chỉ là âm. **Lần gõ đáp được tính nằm trong hầm**, xem hay bỏ qua đều vào cùng lựa chọn |
| Giới hạn Giám Thức | Đồng ý | Đợt 1 chỉ những thứ có trong ba khu. Ba ca thử: linh căn trước và sau bia; sách đã thấy; lời Trần đoán vẫn ghi "Đoán" sau khi tải lại |
| Thứ tự ghép | Đồng ý | Mục 3 |
| Chữ "đợt đầu" ở đồng hành | Đồng ý | Đọc là "đợt đầu của tính năng đồng hành"; đợt 1 không có đồng hành |

**Chỗ Claude không theo:** PR #40 nói "có thể thử góc B ở hầm ngay". Chưa làm khi Khang chưa gật.

## 2. Thoại thêm trước lựa chọn xin đi cùng
> **Tần:** Ta họ Tần, ở Tuyết Lĩnh Kiếm Các. Đứa này là Băng linh căn biến dị.
> **Quản viện:** Môn ta... không có pháp môn trị hàn.
> **Tần:** Không trị thì trước tuổi hai mươi, hàn khí làm hỏng kinh mạch. *(nhìn em)* Theo ta, ta dạy.

Sau hai lựa chọn của người chơi, em tự trả lời rồi mới sang cảnh:
> **Em:** Muội đi. Muội không muốn tỷ phải nhìn muội bệnh.

## 3. Thứ tự làm đợt 1 (khi được duyệt)
| Bước | Làm | Xong khi | Ai |
| --- | --- | --- | --- |
| 1 | Thử góc B ở hầm, một người đi | Khang xem trên điện thoại, chọn A hay B; không giật hơn bản cũ | Phiên code |
| 2 | **Khung giờ đầu bằng hình tạm:** thoại, bài thở, xe, sân, vòng khí, lưu | Đi hết cả bốn lượt ở mục 4 | Phiên code |
| 3 | Kiểm khung | Báo cáo trong `kiem-thu/` | ChatGPT |
| 4 | Vẽ thật hầm, xóm, sân | Mọi cửa đi tới được; không giật | Phiên code; Gemini vẽ hình rời |
| 5 | 4 việc phụ, 1 việc ẩn | Bỏ qua hết vẫn xong giờ đầu | Phiên code |
| 6 | Giám Thức, đổi mặt Nhập môn | Ba ca thử ở mục 1 | Phiên code |
| 7 | Chương 0 bằng tranh phác | Bỏ qua và xem hết đều vào đúng chỗ | Gemini phác, phiên code ghép |
| 8 | Kiểm cả đợt | Người thử nói được vì sao em đi và mai mình làm gì | ChatGPT, Khang |

Góc nhìn ở bước 1 phải chốt trước bước 4, vì đổi sau là vẽ lại.

## 4. Bốn lượt phải đi hết
| Lượt | Sách | Tiền, xe | Sân tuyển | Vòng khí ở |
| --- | --- | --- | --- | --- |
| 1 | Lấy | Trả công, đi xe | Nhận tạp dịch | Chỗ nghỉ ở kho |
| 2 | Bỏ | Trả công, đi xe | Nhận tạp dịch | Chỗ nghỉ ở kho |
| 3 | Bỏ | Hết tiền, nhường, đi bộ | Từ chối | Lều thợ, đổi quặng vụn |
| 4 | Bỏ | Hết tiền, nhường, đi bộ | Để ta nghĩ | Lều thợ; còn quay lại nhận việc được |

Mỗi lượt tải lại hai lần: sau khi quyết xe, và sau khi em đi trước khi vận khí. Không thu tiền hai lần, không hỏi nhường lần hai.

## 5. Game phải lưu
Xem hay bỏ Chương 0 · đã gõ đáp hay im · sách (lấy, để lại, đã nhận lại) · tiền cọc và cách đi · đã nhường ghế · trả lời tạp dịch (nhận, từ chối, đang nghĩ) · lúc chia tay làm gì · các dấu nghi đã xảy ra · đã vận vòng khí.

## Cần Khang quyết
1. Đồng ý các sửa ở mục 1 và thoại mục 2?
2. Cho phiên code bắt đầu **bước 1 và 2** không?
3. Gửi nốt phần bàn giao bị cắt.
