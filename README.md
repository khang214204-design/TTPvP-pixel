# TTPvP-pixel

Game đối kháng pixel tu tiên, đấu kiếm 1v1, chạy trên trình duyệt máy tính và điện thoại.

## Bản chơi thử

Có ba chế độ: đấu 1v1 với máy (ba mức khó), Chương 1 có Boss hai giai đoạn, và tập chiêu.

```sh
npm start   # mở http://localhost:8080
npm test    # kiểm thử luật trận đấu
```

Không cần cài thư viện nào. `npm start` dùng Python 3 để mở máy chủ tệp tĩnh.

| Tệp | Nội dung |
| --- | --- |
| `src/moves.js` | Số liệu mọi đòn đánh, máu, thể lực. Chỉnh cân bằng ở đây |
| `src/sim.js` | Luật trận đấu. Tách khỏi hình và trình duyệt, để sau này chạy trên máy chủ đấu mạng |
| `src/ai.js` | Đối thủ máy và Boss |
| `src/story.js` | Kịch bản các chế độ, cắt cảnh, lời thoại |
| `src/rig.js` | Nhân vật: khung xương, tư thế, tô điểm ảnh |
| `src/stage.js`, `src/fx.js`, `src/audio.js` | Sân đấu, hiệu ứng, âm thanh, đều tạo bằng mã |
| `src/input.js`, `src/game.js` | Nút bấm, vòng lặp chính, giao diện |

### Luật chính

- **Đánh thường** phá thế giữ đỡ, nhưng thua chiêu.
- **Chiêu xanh** đỡ được; đỡ trong 11 khung hình đầu là parry.
- **Chiêu đỏ** phải né.
- Né tốn 1 thể lực, thoát khỏi combo tốn 2. Đỡ không tốn.

## Tài liệu thiết kế

- [Sổ tay ý tưởng](docs/so-tay-y-tuong.md): chiêu thức, VFX, ánh sáng, âm thanh, vật lý, map, nút bấm, công cụ
- [Hệ thống tu luyện](docs/he-thong-tu-luyen.md): cảnh giới, công pháp, tâm pháp, độ thuần thục, ngũ hành, trang bị, cách đặt tên
- [Thế giới truyện](docs/the-gioi-truyen.md): các giới, tông môn, tu sĩ, yêu thú, trận pháp, kiếp nạn, mô típ truyện
- [Tộc, phái, kiểu tu](docs/toc-phai-kieu-tu.md): tộc, môn phái, kiểu tu, vũ khí, xuất thân, tương khắc
- [Ý tưởng từ các bộ truyện](docs/y-tuong-tu-truyen.md): hệ thống lạ trong truyện tu tiên và võ hiệp

Các tài liệu là ý tưởng và đề xuất, chưa phải thiết kế đã chốt.
