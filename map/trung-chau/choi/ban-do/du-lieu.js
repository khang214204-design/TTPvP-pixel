// Dữ liệu màn Bản đồ trong game. Gốc: giao-dien/nhiem-vu/trang/ban-do-du-lieu.js. Toạ độ x, y theo khung 542 x 372 của bd-trung-chau.webp và bd-thien-ha.webp; nhan: chỗ đặt nhãn; khoa: vì sao chưa vào được.
// Khu nào có tên trong co là khu đã vẽ, đi tới được. Truyền tống trận chưa duyệt luật nên chưa đưa vào.
window.BAN_DO = {
  // cỡ khu theo điểm vẽ, lấy từ ve/<khu>/khu.json (bo-ve/thu_ban_do.js kiểm giùm)
  co: { lang: [3600, 2200], ruong: [3600, 2200], thanh: [4096, 2400], hang: [3840, 2160], kiem: [4096, 2304] },
  khu: [
    { id: 'nho', ten: 'Nho môn', loai: 'Sơn môn', bac: 'Luyện Khí', x: 64, y: 88, nhan: [64, 124], bt: 'sach', ta: 'Thư viện bên hồ, rừng trúc bao quanh.', khoa: 'Chưa mở' },
    { id: 'kiem', ten: 'Kiếm tông', loai: 'Sơn môn', bac: 'Luyện Khí', x: 262, y: 72, nhan: [260, 112], bt: 'kiem', ta: 'Trên núi có Kiếm trủng, hàng trăm thanh kiếm cũ cắm trong đá.' },
    { id: 'dao', ten: 'Đạo môn', loai: 'Sơn môn', bac: 'Luyện Khí', x: 445, y: 78, nhan: [441, 122], bt: 'dao', ta: 'Năm ngọn núi, mỗi ngọn giữ một hành.', khoa: 'Chưa mở' },
    { id: 'ruong', ten: 'Ruộng bậc thang', loai: 'Dã ngoại', bac: 'Luyện Khí', x: 60, y: 200, nhan: [60, 214], bt: 'lua', anh: 'ruong', ta: 'Heo rừng hay xuống phá lúa ở các bậc dưới.', quai: ['Heo rừng', 'Heo lớn'] },
    { id: 'thanh', ten: 'Thanh Hà thành', loai: 'Thành trì', bac: 'Luyện Khí', x: 260, y: 196, coO: [260, 142], nhan: [260, 262], bt: 'thanh', anh: 'thanh', ta: 'Nơi các phái mở đài thu đồ. Có tửu quán, phường thị, đấu giá hội.' },
    { id: 'hang', ten: 'Hang linh thạch', loai: 'Bí cảnh', bac: 'Luyện Khí', x: 460, y: 188, nhan: [460, 218], bt: 'hang', ta: 'Linh thạch mọc dày trong lòng núi.', quai: ['Quái đào đá', 'Nhện hang'] },
    { id: 'lang', ten: 'Vãn Hòa thôn', loai: 'Làng', bac: 'Luyện Khí', x: 72, y: 288, coO: [72, 256], nhan: [72, 334], bt: 'nha', anh: 'lang', ta: 'Nơi bạn lớn lên. Ba nhà vừa gặp nạn.' },
    { id: 'phuong', ten: 'Phường thị biên', loai: 'Chợ vùng biên', bac: 'Luyện Khí', x: 266, y: 332, nhan: [266, 351], bt: 'cho', ta: 'Đường xuống Nam Cương và Đào Nguyên đi qua đây.', khoa: 'Chưa mở' },
    { id: 'hem', ten: 'Hẻm Phong Ấn', loai: 'Cấm địa', bac: 'Trúc Cơ', x: 490, y: 318, nhan: [470, 338], bt: 'khoa', cam: true, ta: 'Quái ở đây mạnh hơn cả vùng một bậc.', khoa: 'Mở ở Trúc Cơ' }],
  vung: [
    { id: 'minh', ten: 'U Minh', loai: 'Quỷ', bac: 'Hóa Thần', x: 88, y: 58, nhan: [88, 100], ta: 'Bến sông trong đêm, ma trơi trên mặt nước.', phai: 'Quỷ tông' },
    { id: 'bac', ten: 'Bắc Nguyên', loai: 'Ngoài ba phe', bac: 'Kim Đan', x: 271, y: 70, nhan: [271, 104], ta: 'Núi tuyết, thảo nguyên và tượng cổ.', phai: 'Khôi lỗi môn' },
    { id: 'van', ten: 'Vân Đảo', loai: 'Ngoài ba phe', bac: 'Hóa Thần', x: 450, y: 56, nhan: [450, 104], ta: 'Đảo đá treo trên biển mây.', phai: 'Trận tông' },
    { id: 'tay', ten: 'Tây Mạc', loai: 'Ngoài ba phe', bac: 'Nguyên Anh', x: 84, y: 184, nhan: [84, 222], ta: 'Sa mạc và thành ốc đảo.', phai: 'Phật môn, Khí tông, Sát thủ lâu' },
    { id: 'trung', ten: 'Trung Châu', loai: 'Chính đạo', bac: 'Luyện Khí', x: 271, y: 188, nhan: [271, 226], ta: 'Đồng bằng giữa thiên hạ, tông môn san sát.', phai: 'Kiếm tông, Đạo môn, Nho môn' },
    { id: 'dong', ten: 'Đông Hải', loai: 'Ngoài ba phe', bac: 'Kim Đan', x: 450, y: 188, nhan: [450, 222], ta: 'Biển san hô, làng trên nước và long cung.', phai: 'Âm luật môn, Thương hội' },
    { id: 'ma', ten: 'Ma Vực', loai: 'Ma đạo', bac: 'Nguyên Anh', x: 92, y: 300, nhan: [92, 336], ta: 'Đất nứt, sông dung nham.', phai: 'Huyết sát tông' },
    { id: 'nam', ten: 'Nam Cương', loai: 'Yêu tộc', bac: 'Trúc Cơ', x: 271, y: 298, nhan: [271, 336], ta: 'Rừng trúc dày, suối và sương.', phai: 'Ngự thú tông, Ngũ độc môn' },
    { id: 'hoa', ten: 'Đào Nguyên', loai: 'Yêu tộc', bac: 'Trúc Cơ', x: 446, y: 298, nhan: [446, 340], ta: 'Đồi hoa đào và miếu cũ.', phai: 'Đan tông, Hợp Hoan tông' }],
  // lời tả nơi chốn trong khu, theo tên trong noi của canh-<khu>.js; nơi chưa có lời thì bỏ trống
  noi: { 'Đài thu đồ': 'Các phái chọn đệ tử ở đây.', 'Tửu quán': 'Nơi nghe được nhiều chuyện trong thành.', 'Học đường': 'Nơi học kỹ năng ai cũng học được.', 'Đấu giá hội': 'Có khách ngồi sau rèm trả giá.', 'Khách điếm': 'Chỗ nghỉ chân.', 'Kho': 'Chỗ gửi đồ.', 'Phường thị': 'Các sạp bán đồ tu luyện.', 'Chợ': 'Hàng rong, quầy linh thảo.', 'Tiệm rèn': 'Thợ rèn nhận làm vũ khí.', 'Giếng': 'Giếng nước giữa khu nhà phía đông.',
    'Giếng làng': 'Cả thôn lấy nước ở đây.', 'Nhà mình': 'Mái nhà bạn lớn lên.', 'Nhà trưởng làng': 'Việc trong thôn đều bàn ở đây.', 'Nhà thuốc': 'Dược đường của Khương Bách Niên.', 'Sân tập': 'Có hình nộm để thử chiêu.', 'Cổng làng': 'Cổng bắc của thôn.', 'Vườn rau': 'Rau trồng cho cả thôn.', 'Miếu thổ địa': 'Ngôi miếu nhỏ bên bờ suối.', 'Cầu qua suối': 'Đường ra miếu thổ địa.', 'Nhà kho': 'Nơi cất lúa và linh thảo.', 'Chuồng gà': 'Gà hay chạy ra tận giếng.', 'Lều trâu': 'Chỗ buộc trâu cày.',
    'Chòi nghỉ': 'Ông giữ ruộng ở đây.', 'Bãi luyện dưới': 'Heo rừng hay tụ ở bãi này.', 'Bãi luyện giữa': 'Bãi trống giữa các bậc ruộng.', 'Bãi trống lớn': 'Bãi đất trên cùng.', 'Vườn thuốc': 'Luống linh thảo cạnh guồng nước.', 'Guồng nước': 'Đưa nước suối lên ruộng.', 'Cầu gỗ': 'Đường sang Thanh Hà thành.', 'Chòi canh': 'Chòi đuổi chim, canh heo rừng.',
    'Cửa hang': 'Lối vào từ Vãn Hòa thôn.', 'Ngã rẽ cụt': 'Đường này không đi tiếp được.', 'Mỏ linh thạch': 'Linh thạch mọc thành cụm.', 'Ngách tối': 'Trần hang hay rơi đá. Coi chừng trên đầu.', 'Lò luyện đan': 'Lò cũ bỏ lại trong hang.', 'Hồ linh nhũ': 'Linh khí ở đây đậm nhất hang.', 'Lối tắt': 'Đường đi tránh ngách tối.', 'Lán thợ mỏ': 'Chỗ nghỉ của thợ mỏ.',
    'Cổng sơn môn': 'Qua cổng này là đất Kiếm tông.', 'Kiếm đá': 'Thanh kiếm đá dựng bên đường lên núi.', 'Lò rèn': 'Nơi rèn phi kiếm cho đệ tử.', 'Sân luyện kiếm': 'Đệ tử tập kiếm mỗi sáng.', 'Khu đệ tử': 'Chỗ ở của đệ tử.', 'Chính điện': 'Nơi chưởng môn nghị sự.', 'Kiếm trủng': 'Hàng trăm thanh kiếm cũ cắm trong đá.' },
  nhanNoi: { hang: { 'Cửa hang': [620, 1700], 'Lán thợ mỏ': [790, 1510] }, thanh: { 'Đài thu đồ': [2048, 1010], 'Học đường': [1948, 800], 'Tửu quán': [1560, 470], 'Kho': [990, 1190], 'Khách điếm': [760, 930], 'Chợ': [2150, 1500], 'Tiệm rèn': [1500, 1700], 'Đấu giá hội': [3000, 1250], 'Phường thị': [2480, 1760], 'Giếng': [2720, 1110] } }, // chỗ đặt nhãn, trên mái; khu khác để ngay chỗ đó
};
