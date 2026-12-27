// Dữ liệu màn Bản đồ. Toạ độ x, y theo khung 542 x 372 của hinh/bd-trung-chau.webp và hinh/bd-thien-ha.webp; nhan: chỗ đặt nhãn.
// tran (truyền tống trận): 2 đã mở, 1 chưa tới, 0 không có. khoa: điều kiện mở. cong: đi từ Thanh Hà thành thì ra cổng nào.
// Tên, loại khu và cảnh giới mở vùng theo sơ đồ 9 vùng, 69 khu đã duyệt. Luật truyền tống là đề xuất.
window.BAN_DO = {
  dangO: 'thanh', bac: 'Luyện Khí',
  khu: [
    { id: 'nho', ten: 'Nho môn', loai: 'Sơn môn', bac: 'Luyện Khí', x: 64, y: 88, nhan: [64, 124], bt: 'sach', ta: 'Thư viện bên hồ, rừng trúc bao quanh.', tran: 1, cong: 'Cổng tây' },
    { id: 'kiem', ten: 'Kiếm tông', loai: 'Sơn môn', bac: 'Luyện Khí', x: 262, y: 72, nhan: [260, 112], bt: 'kiem', ta: 'Trên núi có Kiếm trủng, hàng trăm thanh kiếm cũ cắm trong đá.', tran: 1, cong: 'Cổng bắc' },
    { id: 'dao', ten: 'Đạo môn', loai: 'Sơn môn', bac: 'Luyện Khí', x: 445, y: 78, nhan: [441, 122], bt: 'dao', ta: 'Năm ngọn núi, mỗi ngọn giữ một hành.', tran: 1, cong: 'Cổng bắc' },
    { id: 'ruong', ten: 'Ruộng bậc thang', loai: 'Dã ngoại', bac: 'Luyện Khí', x: 60, y: 200, nhan: [60, 214], bt: 'lua', anh: 'ruong', ta: 'Heo rừng hay xuống phá lúa ở các bậc dưới.', nguoi: 1, quai: ['Heo rừng', 'Heo lớn'], tran: 2, cong: 'Cổng tây' },
    { id: 'thanh', ten: 'Thanh Hà thành', loai: 'Thành trì', bac: 'Luyện Khí', x: 260, y: 196, coO: [260, 142], nhan: [260, 262], bt: 'thanh', anh: 'thanh', ta: 'Nơi các phái mở đài thu đồ. Có tửu quán, phường thị, đấu giá hội.', nguoi: 9, tran: 2 },
    { id: 'hang', ten: 'Hang linh thạch', loai: 'Bí cảnh', bac: 'Luyện Khí', x: 460, y: 188, nhan: [460, 218], bt: 'hang', ta: 'Linh thạch mọc dày trong lòng núi.', khoa: 'Theo cốt truyện để mở' },
    { id: 'lang', ten: 'Vãn Hòa thôn', loai: 'Làng', bac: 'Luyện Khí', x: 72, y: 288, coO: [72, 256], nhan: [72, 334], bt: 'nha', anh: 'lang', ta: 'Nơi bạn lớn lên. Ba nhà vừa gặp nạn.', nguoi: 4, tran: 2, cong: 'Cổng tây' },
    { id: 'phuong', ten: 'Phường thị biên', loai: 'Chợ vùng biên', bac: 'Luyện Khí', x: 266, y: 332, nhan: [266, 351], bt: 'cho', ta: 'Đường xuống Nam Cương và Đào Nguyên đi qua đây.', tran: 1, cong: 'Cổng nam' },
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
  // chỗ trong Thanh Hà thành, tên khớp KHU_THANH.noi
  noi: { 'Đài thu đồ': 'Các phái chọn đệ tử ở đây.', 'Tửu quán': 'Nơi nghe được nhiều chuyện trong thành.', 'Học đường': 'Nơi học kỹ năng ai cũng học được.', 'Đấu giá hội': 'Có khách ngồi sau rèm trả giá.', 'Khách điếm': 'Chỗ nghỉ chân.', 'Kho': 'Chỗ gửi đồ.', 'Phường thị': 'Các sạp bán đồ tu luyện.', 'Chợ': 'Hàng rong, quầy linh thảo.', 'Tiệm rèn': 'Thợ rèn nhận làm vũ khí.', 'Giếng': 'Giếng nước giữa khu nhà phía đông.' },
  nhanNoi: { 'Đài thu đồ': [2048, 1010], 'Học đường': [1948, 800], 'Tửu quán': [1560, 470], 'Kho': [990, 1190], 'Khách điếm': [760, 930], 'Chợ': [2150, 1500], 'Tiệm rèn': [1500, 1700], 'Đấu giá hội': [3000, 1250], 'Phường thị': [2480, 1760], 'Giếng': [2720, 1110] }, // chỗ đặt nhãn, trên mái
  dungO: { 'Đài thu đồ': [1950, 1335] }, // chỗ đứng khi tới nơi, nếu khác giữa nơi đó
  tranh: { 'Chủ tửu quán': 'chu-tuu-quan', 'Trưởng lão': 'truong-lao' },
};
