// Người làm Ruộng bậc thang: 7 người. Lời do Claude viết 28/12/2026, chờ Khang duyệt. Cách ghi như dan-thanh.js và dan-kiem.js.
// vang(): đang chạy truyện mà heo rừng còn phá ruộng thì mọi người lánh hết. Chỗ đứng tránh bãi luyện, bãi heo và bãi trống lớn.
window.DAN = window.DAN || {};
DAN.ruong = {
  vang: () => window.Truyen?.dang && Truyen.T.truoc('nguoi-mua'),
  cho: {
    duongLang: { o: [330, 1960, 30], ve: true }, duongTay: { o: [170, 965, 26], ve: true }, duongThanh: { o: [2440, 2070, 30], ve: true }, duongNho: { o: [3440, 260, 30], ve: true },
    sanChoi: { o: [560, 1590, 60, 700, 1640] }, boTay: { o: [700, 1190, 45, 820, 1130] }, venDuong: { o: [790, 1750, 40, 860, 1640] }, bienDuong: { o: [980, 1290, 45, 1010, 1220] },
    vuonThuoc: { o: [2210, 1420, 40, 2140, 1340] }, benGuong: { o: [2400, 1405, 36, 2460, 1480] }, dauCau: { o: [2010, 1790, 40, 2100, 1860] },
    bacTren: { o: [2500, 780, 45, 2400, 760] }, chanChoi: { o: [2780, 610, 45, 2850, 500] }, nganDuong: { o: [3120, 440, 40, 3180, 500] },
  },
  nguoi: [
    { ten: 'Bác gặt lúa', ve: { gioi: 'nam', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'buoc-thap', toc_mau: 'den', rau: 'quai-non', dau: [] }, lich: { sang: ['boTay', 'venDuong'], ngay: ['boTay', 'venDuong', 'sanChoi'], chieu: ['venDuong', 'sanChoi'] }, loi: { sang: ['Gặt sớm cho mát, trưa nắng lắm.'], ngay: ['Bông nào cũng trĩu, năm nay no rồi.'], chieu: ['Còn nửa bờ nữa thôi.'] } },
    { ten: 'Thôn nữ cấy mạ', ve: { gioi: 'nu', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'hai-bui', toc_mau: 'den', dau: [] }, lich: { sang: ['bacTren', 'chanChoi'], ngay: ['bacTren', 'chanChoi'], chieu: ['chanChoi', 'nganDuong'] }, loi: { sang: ['Nước ruộng mát ghê, có cả cá con.'], ngay: ['Cấy phải thẳng hàng, sau này mới dễ gặt.'], chieu: ['Đàn vịt lại lội vào ruộng ta rồi!'] } },
    { ten: 'Bé chăn trâu', ve: { gioi: 'nam', tuoi: 'thieu', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'bui-cao', toc_mau: 'nau', dau: [] }, lich: { sang: ['bienDuong', 'sanChoi'], ngay: ['bienDuong', 'boTay'], chieu: ['sanChoi', 'bienDuong'] }, loi: { sang: ['Trâu nhà ta khỏe nhất làng đó.'], ngay: ['Suỵt, nó đang ngủ trưa.'], chieu: ['Dắt trâu về thôi, kẻo bị mắng.'] } },
    { ten: 'Cô giữ vườn thuốc', ve: { gioi: 'nu', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'van-ke', toc_mau: 'nau', dau: [] }, lich: { sang: ['vuonThuoc'], ngay: ['vuonThuoc', 'benGuong'], chieu: ['vuonThuoc'] }, loi: { sang: ['Hoa tím này chỉ nở lúc sương chưa tan.'], ngay: ['Nhìn thì được, chớ có ngắt nhé.'], chieu: ['Linh khí ở bậc này ấm hơn bậc dưới.'] } },
    { ten: 'Thợ sửa guồng', ve: { gioi: 'nam', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'duoi-ngua', toc_mau: 'den', rau: '', dau: [] }, lich: { sang: ['benGuong'], ngay: ['benGuong', 'vuonThuoc'], chieu: ['benGuong'] }, loi: { sang: ['Guồng kêu cót két, chắc lỏng chốt.'], ngay: ['Nó quay thì cả sáu bậc mới có nước.'], chieu: ['Quay êm rồi, nghe là biết.'] } },
    { ten: 'Lão canh chòi', ve: { gioi: 'nam', tuoi: 'lao', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'bui-cao', toc_mau: 'bac', rau: 'quai-non', dau: [] }, lich: { sang: ['chanChoi'], ngay: ['chanChoi', 'nganDuong'], chieu: ['chanChoi'], dem: ['chanChoi'] }, loi: { sang: ['Đêm qua yên, không con nào mò xuống.'], ngay: ['Trên chòi nhìn được tới tận sông.'], chieu: ['Bù nhìn đứng cả ngày, còn siêng hơn lão.'], dem: ['Nghe tiếng sột soạt thì gọi lão nhé.'] } },
    { ten: 'Thư sinh lên núi', ve: { gioi: 'nam', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'nho-mon', toc: 'nua-bui', toc_mau: 'den', rau: '', dau: [] }, lich: { sang: ['nganDuong'], ngay: ['nganDuong', 'chanChoi'] }, loi: { sang: ['Đường này đi thẳng là lên Nho môn.'], ngay: ['Cảnh thế này, phải đề một bài mới được.'] } },
  ],
  thuong: [3, 5],
  nho: [
    { tu: 'Bác gặt lúa', toi: 'Bác gặt lúa', viec: 'Gom bao thóc', nhat: ['tui', 'bao thóc', [[640, 1810], [430, 1900], [980, 1660]]], xin: 'Xe xóc quá, rơi mất ba bao thóc dọc đường về làng. Gom giúp ta với.', xong: 'Đủ ba bao. Bữa tối nay nhà ta mời.' },
    { tu: 'Bé chăn trâu', toi: 'Bé chăn trâu', viec: 'Tìm kiếm gỗ', nhat: ['kiem-go', 'kiếm gỗ', [[480, 1130]]], xin: 'Ta đánh rơi kiếm gỗ ở bờ ruộng phía tây. Trâu không cho ta đi!', xong: 'Kiếm của ta! Sau này ta cũng lên núi học kiếm.' },
    { tu: 'Cô giữ vườn thuốc', toi: 'Cô giữ vườn thuốc', viec: 'Dựng lại giàn thuốc', nhat: ['coc', 'cọc gỗ', [[2100, 1400], [2420, 1360], [2210, 1480]]], xin: 'Gió làm đổ giàn thuốc, ba cái cọc lăn đâu mất. Tìm giúp ta nhé.', xong: 'Giàn đứng vững rồi. Cây thuốc cảm ơn ngươi đấy.' },
    { tu: 'Thôn nữ cấy mạ', toi: 'Lão canh chòi', viec: 'Mang cơm trưa', xin: 'Mang giúp ta nắm cơm này cho lão canh chòi. Lão toàn quên ăn.', xong: 'Cơm còn nóng à? Con bé chu đáo thật.' },
    { tu: 'Thợ sửa guồng', toi: 'Cô giữ vườn thuốc', viec: 'Báo tin có nước', xin: 'Báo với cô giữ vườn là guồng quay lại rồi, tưới được rồi.', xong: 'Có nước rồi sao? May quá, luống này đang khát.' },
  ],
  tan: [
    ['Bậc trên cùng nước lạnh nhất.', 'Thế mới ra gạo thơm.'], ['Đêm qua heo rừng lại xuống.', 'Bù nhìn cũng bị húc đổ một cái.'], ['Gùi thóc này nặng quá.', 'Đợi xe về rồi chở một thể.'],
  ],
};
