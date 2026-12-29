# Kiểm thử Hầm mỏ A và B · 29/12/2026

**Cần sửa khi bật thử lửa và nước.** Đổi góc bằng V xóa trạng thái môi trường. Người chơi có thể dập đám cháy bằng cách đổi góc, làm sai kết quả so sánh A và B.

Bản chạy là `4d6df35` tại `map/trung-chau/choi/`. Nhánh nhận báo cáo đã đến `900a66b`, mặc định tắt cháy và dập. Chưa chạy lại trên bản đó. Khi đối chiếu cần bật chức năng tương ứng.

## HM-01 · Đổi góc xóa lửa, vũng nước và độ ướt

**Góc A → B và B → A.** Thử từ điểm vào bằng bàn phím và nút cảm ứng. Cũng tái hiện hai chiều khi đặt nhân vật ở vị trí thử của `bo-ve/thu_ham.js`.

1. Mở `#ham-a`, đi thẳng lên phía bao và tấm vải đỏ, dừng bên trái bàn. Trong lượt chụp, tọa độ chân là (1000, 525) ở A.
2. Chạm Hỏa Đạn. Khi lửa đang cháy, bấm V một lần. Không chạm Dựng lại.
3. Tại B, chạm Ngưng Thủy, đợi vũng nước hiện rõ rồi bấm V ngay, trước khi hết 10 giây.

| Thao tác | Trước | Sau | Mong đợi |
|---|---|---|---|
| A → B | 2 đám lúc đọc bộ đếm, lửa tiếp tục lan | 0 đám, đồ hết cháy | Lửa vẫn cháy trên cùng đồ vật và tiếp tục lan theo thời gian còn lại |
| B → A | 2 vũng, 2 món ướt | 0 vũng, 0 món ướt | Vũng và độ ướt tồn tại đến khi hết hạn |

| Trước V | Sau V |
|---|---|
| ![A đang cháy](lit.jpg) | ![B vừa đổi, lửa biến mất](gone.jpg) |
| ![B có vũng nước](water.jpg) | ![A vừa đổi, nền đã khô](lost.jpg) |

Tọa độ sau đổi là (1000, 584,8) ở B rồi về đúng điểm cũ ở A. Lỗi vẫn xảy ra khi người đứng yên và không bị đẩy.

**Gợi ý cho Claude.** Xem `Ham.doi` trong `canh-ham.js`, `Di.sangCanh` trong `di.js` và `Chay.vaoCanh` trong `chay.js`. Đổi góc đi qua thao tác vào cảnh, nơi xóa các tập cháy, ướt, ám đen và danh sách vũng. Kiểm tra hồi quy bằng cách đổi hai chiều trong lúc cháy, sau khi dập và sau khi bấm Dựng lại. Kiểm tra đồ ướt vẫn từ chối bén lửa trong thời gian còn lại.

## Các mục đã thử

Bài tự động đạt 29/29 kiểm tra. HM-01 xuất hiện ở lượt thử bổ sung vì bài có sẵn đổi góc sau khi đã dọn lửa.

| Mục | Kết quả trên hai góc |
|---|---|
| Ngắm và đánh | Kéo Xuyên Vân Kiếm sang trái hơi chếch xuống. Vệt đi qua chân hình nộm đầu, thả ra hình nộm này ghi nhận trúng đòn. Chưa thấy lệch ở mẫu ngắm này. |
| Nhận đòn và né | Đặt chân cách hình nộm cầm gậy 62 đơn vị về bên phải, cùng độ cao. Đứng yên chờ quét giảm từ 100 xuống 82 máu. Chạm Né khi vòng báo đang đầy dần, nhân vật ra khỏi vùng và còn 100 máu. |
| Di chuyển và lớp hình | Kéo cần cảm ứng, quan sát quanh hình nộm, xe quặng, bàn, bao và khung gỗ. Chưa thấy lơ lửng hoặc sai lớp rõ ràng ở các vị trí đã xem. Phép dò đường theo lưới tới được các điểm và nhóm đồ trong bài thử. |
| Đổi góc | Đổi qua lại ở bốn vị trí của bài thử không báo kẹt. Bài có dung sai 60 đơn vị, không chứng minh mọi điểm đứng trùng tuyệt đối. Xem HM-01 khi có hiệu ứng. |
| Lửa và nước | Lửa bén và lan, giới hạn 8 đám. Nước giảm số đám và để lại vũng. Đồ ướt không bén trong phép thử. Vỡ chum dập lửa gần đó. Có mất máu sát lửa, hóa than và tự phục hồi. Chạm Dựng lại đưa số đám, vũng và món ướt về 0. Trong các cảnh đã xem vẫn thấy nhân vật và nút. |
| Truyện và túi | Dùng bản lưu thử ở Thanh Hà thành. Vào hầm từ truyện, dùng phép rồi ra. Cả lượt ở A và lượt đổi sang B đều về đúng thành, giữ bước `nguoi-mua`, một Thiết Kiếm và xóa cờ quay về truyện. Không kiểm kê toàn bộ loại vật phẩm. |
| Cảm ứng ngang | 844×390 và 640×320. Bốn nút hầm cao tối thiểu 44 px CSS, chạm được ở khung chính. Khung nhỏ có bảng nút chiếm một phần góc trái, chưa thấy che lối giữa màn. |

## Phạm vi

Chromium 133, Playwright giả lập cảm ứng, chạy từ tài nguyên lấy theo commit. Dùng bài thử có sẵn với cấu hình trình duyệt cục bộ, thêm lượt đổi sang B trong truyện và thao tác chạm riêng. Dùng phông thay thế cho phông web ngoài, không kiểm âm thanh. Chưa thử điện thoại thật, không báo số khung hình hoặc kết luận hiệu năng.
