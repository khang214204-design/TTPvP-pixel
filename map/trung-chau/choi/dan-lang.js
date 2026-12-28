// Dân Làng (Vãn Hòa thôn): 8 người. Lời chào, lời nhờ, mẩu trò chuyện do Claude viết 28/12/2026, chờ Khang duyệt. Cách ghi như dan-thanh.js và dan-kiem.js.
// Tránh sân tập và trước nhà thuốc lúc truyện diễn; lời không nhắc chuyện trong truyện để lúc nào nghe cũng hợp.
window.DAN = window.DAN || {};
DAN.lang = {
  cho: {
    duongBac: { o: [3300, 290, 30], ve: true }, duongDong: { o: [3370, 1920, 30], ve: true }, cuaKho: { o: [3130, 1745, 26], ve: true }, cuaNha: { o: [2720, 1290, 40], ve: true },
    gieng: { o: [1900, 1130, 90, 1750, 1040] }, giengTay: { o: [1530, 1100, 70, 1750, 1040] }, ngoaiCong: { o: [2640, 640, 70] }, trongCong: { o: [2170, 850, 80] }, vuonRau: { o: [935, 720, 45, 780, 680] }, luongDong: { o: [2540, 1500, 45, 2560, 1390] },
    benSuoi: { o: [500, 1560, 50, 520, 1680] }, dauCau: { o: [960, 1660, 40, 800, 1780] }, mieu: { o: [570, 1965, 40, 460, 1930] }, dongRom: { o: [2850, 1590, 60, 2920, 1540] }, kho: { o: [3060, 1730, 50, 3200, 1650] }, vuonThuoc: { o: [1080, 1440, 40, 1200, 1470] }, bangTin: { o: [2520, 1080, 50, 2600, 990] },
  },
  nguoi: [
    { ten: 'Bác trồng rau', ve: { gioi: 'nam', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'bui-thap', toc_mau: 'den', rau: 'quai-non', dau: [] }, lich: { sang: ['vuonRau', 'luongDong'], ngay: ['luongDong', 'dongRom', 'vuonRau'], chieu: ['luongDong', 'gieng'] }, loi: { sang: ['Đất còn ẩm, gieo hạt lúc này là vừa.'], ngay: ['Cải năm nay lên tốt lắm.'], chieu: ['Tưới nốt luống này rồi về.'] } },
    { ten: 'Thẩm giặt áo', ve: { gioi: 'nu', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'bui-thap', toc_mau: 'nau', dau: [] }, lich: { sang: ['benSuoi', 'dauCau'], ngay: ['benSuoi', 'gieng'], chieu: ['gieng', 'giengTay'] }, loi: { sang: ['Nước suối sáng nay lạnh buốt tay.'], ngay: ['Nắng đẹp, áo mau khô lắm.'], chieu: ['Nhà ai thổi cơm thơm thế nhỉ?'] } },
    { ten: 'Bé Đậu', ve: { gioi: 'nam', tuoi: 'thieu', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'bui-cao', toc_mau: 'den', dau: [] }, lich: { sang: ['gieng', 'trongCong'], ngay: ['trongCong', 'dongRom', 'gieng'], chieu: ['giengTay', 'dauCau'] }, loi: { sang: ['Hôm qua ta thấy có người bay qua núi đó!'], ngay: ['Chơi trốn tìm không? Ta trốn sau đống rơm nhé.'], chieu: ['Lớn lên ta cũng sẽ ngự kiếm.'] } },
    { ten: 'Bé Mận', ve: { gioi: 'nu', tuoi: 'thieu', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'hai-bui', toc_mau: 'nau', dau: [] }, lich: { sang: ['giengTay', 'gieng'], ngay: ['gieng', 'dongRom', 'trongCong'], chieu: ['giengTay', 'gieng'] }, loi: { sang: ['Con mèo nhà trưởng làng lại ngủ rồi.'], ngay: ['Bé Đậu trốn dở lắm, lần nào ta cũng tìm ra.'], chieu: ['Đom đóm sắp ra rồi đó.'] } },
    { ten: 'Lão giữ miếu', ve: { gioi: 'nam', tuoi: 'lao', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'bui-cao', toc_mau: 'bac', rau: 'quai-non', dau: [] }, lich: { sang: ['mieu'], ngay: ['mieu', 'dauCau'], chieu: ['mieu', 'giengTay'], dem: ['mieu'] }, loi: { sang: ['Thắp nén hương, cầu một ngày yên ổn.'], ngay: ['Suối này chảy từ trên hang xuống đấy.'], chieu: ['Qua cầu nhớ vịn tay, ván cũ rồi.'], dem: ['Đêm ở miếu yên lắm. Chỉ nghe tiếng nước.'] } },
    { ten: 'Tiều phu', ve: { gioi: 'nam', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'duoi-ngua', toc_mau: 'huyen', rau: '', dau: [] }, lich: { sang: ['ngoaiCong', 'kho'], ngay: ['kho', 'ngoaiCong'], chieu: ['kho', 'bangTin'] }, loi: { sang: ['Vào rừng sớm, về kịp bữa trưa.'], ngay: ['Càng gần hang, cây càng lạ.'], chieu: ['Bó củi này đủ đun ba ngày.'] } },
    { ten: 'Cô hái thuốc', ve: { gioi: 'nu', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'nua-bui', toc_mau: 'den', dau: [] }, lich: { sang: ['vuonThuoc', 'dauCau'], ngay: ['vuonThuoc', 'benSuoi'], chieu: ['vuonThuoc', 'giengTay'] }, loi: { sang: ['Hái thuốc phải trước khi sương tan.'], ngay: ['Cỏ này đắng, nhưng hạ sốt rất tốt.'], chieu: ['Phơi thêm một nắng nữa là cất được.'] } },
    { ten: 'Người bán rong', ve: { gioi: 'nam', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'buoc-thap', toc_mau: 'nau', rau: '', dau: [] }, lich: { ngay: ['bangTin', 'gieng', 'trongCong'], chieu: ['ngoaiCong', 'bangTin'] }, loi: { ngay: ['Kim chỉ, lược gỗ, kẹo mạch nha đây!'], chieu: ['Ta còn phải kịp về thành trước giờ đóng cổng.'] } },
  ],
  thuong: [3, 5],
  nho: [
    { tu: 'Thẩm giặt áo', toi: 'Thẩm giặt áo', viec: 'Vớt áo trôi', nhat: ['ao', 'áo trôi', [[690, 1660], [880, 1725], [450, 1590]]], xin: 'Áo trôi mất ba cái rồi! Ngươi tìm dọc bờ suối giúp ta với.', xong: 'Đủ cả ba. May mà chưa trôi vào rừng.' },
    { tu: 'Lão giữ miếu', toi: 'Lão giữ miếu', viec: 'Quét sân miếu', nhat: ['la', 'đống lá', [[620, 1900], [480, 2045], [420, 2060], [330, 2010]]], xin: 'Lưng lão đau, lá thì rụng đầy sân miếu. Quét giúp lão bốn đống nhé.', xong: 'Sân sạch, thổ địa cũng vui. Cảm ơn ngươi.' },
    { tu: 'Tiều phu', toi: 'Tiều phu', viec: 'Gom cọc rào', nhat: ['coc', 'cọc gỗ', [[2700, 420], [2830, 640], [2600, 270]]], xin: 'Ta làm rơi ba cọc rào trên lối lên hang. Nhặt giúp ta với.', xong: 'Cọc còn nguyên. Mai ta dựng lại rào.' },
    { tu: 'Người bán rong', toi: 'Người bán rong', viec: 'Tìm túi hàng', nhat: ['tui', 'túi hàng', [[3050, 440]]], xin: 'Ta bỏ quên túi hàng ở đường ngoài cổng bắc rồi!', xong: 'Đúng túi của ta. Lần sau ta bớt giá cho.' },
    { tu: 'Cô hái thuốc', toi: 'Lão giữ miếu', viec: 'Mang thuốc đau lưng', xin: 'Gói này cho lão giữ miếu xoa lưng. Miếu ở bên kia cầu.', xong: 'Thuốc tới rồi à? Cái lưng này nhờ cả vào nó.' },
  ],
  tan: [
    ['Năm nay lúa bậc trên chín sớm.', 'Vậy phải mượn thêm người gặt.'], ['Đêm qua trên hang có ánh xanh.', 'Chắc linh thạch gặp trăng thôi.'], ['Hôm nào lên thành không?', 'Bán hết rau đã rồi tính.'], ['Nước giếng dạo này ngọt hơn.', 'Mạch chảy từ núi xuống mà.'],
  ],
};
