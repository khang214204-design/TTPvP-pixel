# Nhạc và âm thanh

Nghe thử: mở `nghe-thu.html` (chạy `python3 -m http.server 8080` ở thư mục gốc rồi vào `http://localhost:8080/nghe-thu.html`).

## Có gì

- **9 bài nhạc nền** (`assets/audio/music`): `trung`, `bac`, `dong`, `tay`, `nam`, `minh` cho sáu vực, `dau` khi giao đấu, `boss` cho Boss tà khí, `nang` cho Boss đá, rối gỗ và dung nham.
- **8 tiếng môi trường** (`assets/audio/amb`): gió, bão tuyết, lá, nước, đêm, chim, dung nham, xưởng máy. Map nào dùng tiếng nào nằm ở bảng `PLACE` trong `src/sound.js`.
- **49 tiếng động** gộp trong một tệp `sfx.mp3`, vị trí từng tiếng ở `sfx.json`.

Tổng khoảng 4,4 MB, nhưng game chỉ tải tiếng động (0,5 MB) và bài đang cần (0,4 MB mỗi bài).

## Gắn vào game

`src/sound.js` chạy độc lập, không cần thư viện. Tên vùng, map, Boss và vũ khí trong tệp này lấy theo bản chơi thử cũ, khi có bản game mới thì sửa hai bảng `PLACE` và `BOSS` cho khớp.

- `unlock()`: gọi khi người chơi bấm lần đầu, vì trình duyệt chặn tiếng trước đó.
- `setMood(0 | 1 | 2)`: đi dạo, giao đấu, Boss.

- `setPlace(mã map)`: đổi nhạc và tiếng môi trường theo map.
- `setBoss(mã Boss)`: gọi lúc nạp trận để tải sẵn nhạc Boss, rồi `setMood(2)` khi Boss xuất hiện.
- `play('swing', nặng, vũ khí)`: vũ khí là `kiem`, `dao`, `thuong`, `song`, `quyen`, `quat`.
- `play('cast', hành)`: hành là `kim`, `moc`, `thuy`, `hoa`, `tho`.
- Tiếng mới: `win`, `lose`, `dotpha`.

## Sửa nhạc

Giai điệu viết bằng ký âm số trong `tools/audio/compose.py`, ví dụ `3- 5- 6_ 5_ 3 2-`. Sửa xong chạy lại đúng bài đó:

```
sudo apt install fluidsynth fluid-soundfont-gm ffmpeg
pip install numpy scipy mido
git clone https://github.com/sgossner/VCSL && export VCSL=$PWD/VCSL
python3 tools/audio/compose.py trung     # một bài
python3 tools/audio/sfx.py               # tiếng động và tiếng môi trường
```

Nguồn và giấy phép: `assets/audio/LICENSES.md`.
