# TTPvP-pixel

Game đối kháng pixel tu tiên 1v1, chạy trên trình duyệt máy tính và điện thoại. Trên điện thoại game luôn nằm ngang, tắt được trong Tạm dừng.

## Có gì để chơi

- **Tạo nhân vật**: 6 tộc, mặt, tóc, dáng, y phục, phụ kiện, tên. Lưu 12 nhân vật trên máy, chép mã để mang sang máy khác.
- **Chọn đường tu trong game**: xong phần khởi đầu thì tới Ngã Bảy, xem thử chiêu rồi tự chọn 1 trong 7 kiểu tu và 5 linh căn. Đổi lại được ở Ngã Bảy hoặc trong Tạm dừng khi không ở trong cốt truyện.
- **Vũ khí và chiêu**: 6 vũ khí, mang hai cái và đổi ngay trong trận. Mỗi vũ khí có hai chiêu, mỗi kiểu tu có ba chiêu và một tuyệt kỹ, thêm bốn chiêu nhập môn ai cũng dùng được. Đổi bất cứ lúc nào trong Tạm dừng.
- **Cốt truyện**: phần khởi đầu khác nhau theo tộc, phần thí luyện khác nhau theo kiểu tu, rồi tới Chương 1.
- **Bản đồ thế giới**: Linh Khư Giới có 6 vực, 15 map nhỏ nối nhau bằng đường đi. Dạo quanh, nói chuyện, xin tỉ thí.
- **Đấu 1v1 với máy** (ba mức khó, chọn đối thủ và map) và **tập chiêu**.

```sh
npm start   # mở http://localhost:8080
npm test    # kiểm thử luật, chiêu, nhân vật, bản đồ
```

Không cần cài thư viện nào. `npm start` dùng Python 3 để mở máy chủ tệp tĩnh.

| Tệp | Nội dung |
| --- | --- |
| `src/moves.js` | Số liệu mọi đòn, chiêu, vũ khí. Chỉnh cân bằng ở đây |
| `src/chars.js` | Tộc, kiểu tu, linh căn, lựa chọn ngoại hình, mã nhân vật |
| `src/sim.js`, `src/ai.js` | Luật trận đấu và đối thủ máy. Tách khỏi hình và trình duyệt, để sau này chạy trên máy chủ đấu mạng |
| `src/origins.js`, `src/story.js` | Lời thoại, và kịch bản các chế độ |
| `src/world.js`, `src/maps.js` | Bản đồ thế giới, và dữ liệu từng map |
| `src/look.js`, `src/face.js`, `src/rig.js` | Ngoại hình, khuôn mặt, khung xương và cách tô điểm ảnh |
| `src/stage.js`, `src/props.js`, `src/fx.js`, `src/icons.js`, `src/audio.js` | Cảnh, vật thể, hiệu ứng, biểu tượng, âm thanh, đều tạo bằng mã |
| `src/create.js`, `src/store.js` | Màn hình tạo nhân vật, bảng chọn chiêu, lưu trên máy |
| `src/input.js`, `src/view.js`, `src/game.js` | Nút bấm, khung nhìn ngang dọc, vòng lặp chính và giao diện |

### Phím

`WASD` đi, `J` đánh, `K` đỡ, `L` hoặc `Space` né, `U` `I` chiêu vũ khí, `O` `P` `Y` chiêu tự chọn, `Q` đổi vũ khí, `H` tuyệt kỹ.

### Luật chính

- **Đánh thường** phá thế giữ đỡ, nhưng thua chiêu.
- **Chiêu xanh** đỡ được; đỡ trong 11 khung hình đầu là parry. Parry trúng đạn thì đánh bật nó về.
- **Chiêu đỏ** phải né.
- Né tốn 1 thể lực, thoát khỏi combo tốn 2. Đỡ không tốn.

## Tài liệu thiết kế

- [Sổ tay ý tưởng](docs/so-tay-y-tuong.md): chiêu thức, VFX, ánh sáng, âm thanh, vật lý, map, nút bấm, công cụ
- [Hệ thống tu luyện](docs/he-thong-tu-luyen.md): cảnh giới, công pháp, tâm pháp, độ thuần thục, ngũ hành, trang bị, cách đặt tên
- [Thế giới truyện](docs/the-gioi-truyen.md): các giới, tông môn, tu sĩ, yêu thú, trận pháp, kiếp nạn, mô típ truyện
- [Tộc, phái, kiểu tu](docs/toc-phai-kieu-tu.md): tộc, môn phái, kiểu tu, vũ khí, xuất thân, tương khắc
- [Ý tưởng từ các bộ truyện](docs/y-tuong-tu-truyen.md): hệ thống lạ trong truyện tu tiên và võ hiệp

Các tài liệu là ý tưởng và đề xuất, chưa phải thiết kế đã chốt.
