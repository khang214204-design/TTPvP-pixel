// Người trong Hang linh thạch: 5 người ở lán ngoài cửa hang, vì bên trong còn quái đào đá. Lời do Claude viết 28/12/2026, chờ Khang duyệt. Cách ghi như dan-thanh.js.
window.DAN = window.DAN || {};
DAN.hang = {
  vang: () => window.Truyen?.dang, // đang chạy truyện thì hang vắng người
  cho: {
    cuaHang: { o: [150, 1950, 40], ve: true }, truocLan: { o: [760, 1690, 55, 740, 1560] }, banLan: { o: [1000, 1640, 40, 900, 1590] }, ngaRe: { o: [440, 1205, 40, 540, 1100] }, venNang: { o: [400, 1760, 50] },
    dauLoiTat: { o: [1250, 1755, 32, 1320, 1720] }, benSuoi: { o: [1610, 1800, 36, 1500, 1770] }, bacDa: { o: [1870, 1790, 36, 1980, 1760] }, truocMo: { o: [960, 1440, 40, 1120, 1330] },
  },
  nguoi: [
    { ten: 'Đốc công mỏ', ve: { gioi: 'nam', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'buoc-thap', toc_mau: 'den', rau: 'quai-non', dau: [] }, lich: { sang: ['truocLan', 'truocMo'], ngay: ['truocMo', 'truocLan'], chieu: ['truocLan'], dem: ['truocLan'] }, loi: { sang: ['Kiểm đủ người rồi mới cho vào.'], ngay: ['Mỏ đang có quái, chưa ai được đào tiếp.'], chieu: ['Đếm lại đèn đi, thiếu cái nào là phải tìm.'], dem: ['Đêm trong hang cũng như ngày, chỉ có bụng là biết giờ.'] } },
    { ten: 'Thợ mỏ già', ve: { gioi: 'nam', tuoi: 'lao', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'bui-thap', toc_mau: 'bac', rau: 'quai-non', dau: [] }, lich: { sang: ['ngaRe', 'banLan'], ngay: ['ngaRe', 'banLan'], chieu: ['banLan'], dem: ['banLan'] }, loi: { sang: ['Lối cụt này sập từ hồi ta còn trẻ.'], ngay: ['Nghe trần kêu rắc là phải chạy ngay.'], chieu: ['Gõ vào vách, chỗ nào kêu rỗng là có khe.'], dem: ['Linh thạch ban đêm sáng hơn, ngươi thấy không?'] } },
    { ten: 'Thợ mỏ trẻ', ve: { gioi: 'nam', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'duoi-ngua', toc_mau: 'den', rau: '', dau: [] }, lich: { sang: ['dauLoiTat', 'benSuoi'], ngay: ['benSuoi', 'bacDa', 'dauLoiTat'], chieu: ['dauLoiTat', 'truocLan'] }, loi: { sang: ['Lối tắt này đi thẳng tới lò lửa xanh.'], ngay: ['Nước suối ngầm này uống vào tỉnh cả người.'], chieu: ['Hôm nay chẳng đào được viên nào.'] } },
    { ten: 'Cô nấu cơm', ve: { gioi: 'nu', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'bui-thap', toc_mau: 'nau', dau: [] }, lich: { sang: ['banLan', 'venNang'], ngay: ['truocLan', 'banLan'], chieu: ['banLan'] }, loi: { sang: ['Nhóm bếp ngoài này cho đỡ khói.'], ngay: ['Rửa tay đi, đừng để bụi đen dính vào cơm.'], chieu: ['Phần cơm của ai chưa lấy thì lấy đi.'] } },
    { ten: 'Người thu linh thạch', ve: { gioi: 'nu', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'nua-bui', toc_mau: 'huyen', dau: [] }, lich: { ngay: ['venNang', 'truocLan'], chieu: ['venNang'] }, loi: { ngay: ['Linh thạch hạ phẩm thì trong, nhưng hay có vân.'], chieu: ['Chuyến này về tay không mất rồi.'] } },
  ],
  thuong: [3, 5],
  nho: [
    { tu: 'Cô nấu cơm', toi: 'Cô nấu cơm', viec: 'Lấy than nhóm bếp', nhat: ['than', 'bao than', [[250, 1850], [470, 1850], [640, 1760]]], xin: 'Than để ngoài cửa hang mà xe đổ lung tung. Xách giúp ta ba bao vào đây.', xong: 'Có than rồi, lát nữa có canh nóng.' },
    { tu: 'Đốc công mỏ', toi: 'Đốc công mỏ', viec: 'Gom cọc chống hầm', nhat: ['coc', 'cọc gỗ', [[1290, 1770], [1700, 1800], [1840, 1800]]], xin: 'Lối tắt còn ba cây cọc chống bỏ quên. Mang về đây kẻo trần sập.', xong: 'Đủ cọc. Mạng người quý hơn linh thạch.' },
    { tu: 'Người thu linh thạch', toi: 'Người thu linh thạch', viec: 'Tìm túi mẫu quặng', nhat: ['tui', 'túi quặng', [[470, 1180]]], xin: 'Ta làm rơi túi mẫu quặng ở ngã rẽ cụt. Ngươi tìm giúp nhé?', xong: 'Đúng nó rồi. Cả tháng công của ta đấy.' },
    { tu: 'Thợ mỏ trẻ', toi: 'Thợ mỏ già', viec: 'Báo tin suối ngầm', xin: 'Nhờ báo với thợ già là suối ngầm trong lại rồi, uống được.', xong: 'Nước trong là mạch đá còn vững. Tin tốt.' },
  ],
  tan: [
    ['Quái đào đá sao mắt lại đỏ thế?', 'Từ hồi có bụi đen mới vậy.'], ['Ngách kia trần rung suốt.', 'Thấy bóng tròn dưới chân thì né.'], ['Bao giờ đào lại được?', 'Dọn sạch quái đã rồi tính.'],
  ],
};
