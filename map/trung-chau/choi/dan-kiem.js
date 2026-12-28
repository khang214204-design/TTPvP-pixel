// Người trong Kiếm tông: 8 người, lời chào Khang đã duyệt 28/12/2026 (bản giao của ChatGPT). Lời nhờ việc (xin, xong) do Claude viết, chờ Khang duyệt.
// Cách ghi như dan-thanh.js. Riêng ở sơn môn: ngay: true là mỗi việc một lần một ngày; congHien: true thì phần thưởng thứ hai là cống hiến; nhat: đồ phải đi nhặt trước khi về báo [loại hình, tên, các chỗ], hình ở ve/do-nhat.webp.
window.DAN = window.DAN || {};
DAN.kiem = {
  ngay: true, congHien: true,
  cho: {
    cuaDeTu: { o: [1050, 830, 24], ve: true }, cuaDien: { o: [3120, 770, 30], ve: true }, cuaKho: { o: [2340, 1800, 24], ve: true }, duongXuong: { o: [230, 2130, 30], ve: true },
    cong: { o: [1010, 1690, 70, 700, 1900] }, ngoaiCong: { o: [640, 1880, 80, 330, 1600] }, kiemDa: { o: [500, 1830, 60, 330, 1700] }, gieng: { o: [970, 845, 50, 940, 740] }, phoi: { o: [440, 630, 45, 380, 560] },
    ren: { o: [600, 1310, 50, 640, 1250] }, san: { o: [1700, 1360, 110, 1816, 1200] }, sanBac: { o: [1816, 1230, 80, 1816, 1130] }, sanDong: { o: [2020, 1330, 80, 2162, 1330] }, chinhDien: { o: [2960, 790, 80, 3100, 700] }, dinh: { o: [2830, 765, 45, 2930, 690] },
    trung: { o: [3120, 1680, 90, 3127, 1540] }, trungTay: { o: [2930, 1700, 60, 2908, 1560] }, cauTrung: { o: [2560, 1700, 50, 2900, 1650] },
  },
  nguoi: [
    { ten: 'Đệ tử giữ cửa', ve: { gioi: 'nam', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'kiem-tong', toc: 'bui-cao', toc_mau: 'den', rau: '', dau: [] }, lich: { sang: ['cong', 'ngoaiCong'], ngay: ['cong', 'ngoaiCong'], chieu: ['cong', 'ngoaiCong'], dem: ['cong'] }, loi: { sang: ['Sương còn đọng trên kiếm đá kìa.'], ngay: ['Khách đến xin báo danh.'], chieu: ['Sắp đổi phiên rồi.'], dem: ['Đêm lạnh, ngươi còn lên núi sao?'] } },
    { ten: 'Tiểu sư muội', ve: { gioi: 'nu', tuoi: 'thieu', toc_nguoi: 'nhan', ao: 'kiem-tong', toc: 'hai-bui', toc_mau: 'den', dau: [] }, lich: { sang: ['sanBac', 'san'], ngay: ['san', 'sanDong', 'gieng'], chieu: ['sanBac', 'sanDong'] }, loi: { sang: ['Hôm nay ta sẽ luyện đủ trăm kiếm!'], ngay: ['Ngươi đếm giúp ta được không?'], chieu: ['Lại hụt mất ba kiếm rồi.'] } },
    { ten: 'Sư huynh luyện kiếm', ve: { gioi: 'nam', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'kiem-tong', toc: 'duoi-ngua', toc_mau: 'huyen', rau: '', dau: [] }, lich: { sang: ['sanDong', 'san'], ngay: ['san', 'sanDong'], chieu: ['san', 'cauTrung'], dem: ['san', 'sanBac'] }, loi: { sang: ['Rút kiếm chậm thôi, đừng vội.'], ngay: ['Chân chưa vững, kiếm đã loạn.'], chieu: ['Thử đỡ một kiếm của ta chăng?'], dem: ['Trăng sáng vừa hay luyện kiếm.'] } },
    { ten: 'Chấp sự', ve: { gioi: 'nu', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'kiem-tong', toc: 'van-ke', toc_mau: 'den', dau: [] }, lich: { sang: ['chinhDien', 'sanBac'], ngay: ['chinhDien', 'dinh'], chieu: ['dinh', 'chinhDien'] }, loi: { sang: ['Ai chưa điểm danh thì mau tới.'], ngay: ['Mượn kiếm phải ghi vào sổ.'], chieu: ['Lại thiếu một thanh kiếm gỗ.'] } },
    { ten: 'Trưởng lão giữ kiếm', ve: { gioi: 'nam', tuoi: 'lao', toc_nguoi: 'nhan', ao: 'kiem-tong', toc: 'bui-cao', toc_mau: 'bac', rau: 'quai-non', dau: [] }, lich: { sang: ['trung', 'trungTay'], ngay: ['trungTay', 'trung'], chieu: ['trung', 'cauTrung'], dem: ['trung'] }, loi: { sang: ['Nghe kỹ, gió đang lùa qua kiếm.'], ngay: ['Kiếm chọn chủ, ngươi cứ thong thả.'], chieu: ['Thanh kia đã lâu chẳng chịu rung.'], dem: ['Đêm xuống, kiếm cũng nhớ người xưa.'] } },
    { ten: 'Thợ rèn', ve: { gioi: 'nam', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'buoc-thap', toc_mau: 'den', rau: 'quai-non', dau: [] }, lich: { sang: ['ren'], ngay: ['ren'], chieu: ['ren', 'cong'] }, loi: { sang: ['Than khô đâu cả rồi?'], ngay: ['Lửa chưa đủ, thép còn non.'], chieu: ['Mài giúp ta vài lượt nào.'] } },
    { ten: 'Đệ tử tạp dịch', ve: { gioi: 'nu', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'bui-thap', toc_mau: 'nau', dau: [] }, lich: { sang: ['phoi', 'gieng'], ngay: ['gieng', 'phoi'], chieu: ['phoi', 'gieng'] }, loi: { sang: ['Áo vừa giặt, chớ làm vấy bùn.'], ngay: ['Cơm chín rồi, gọi các sư huynh đi.'], chieu: ['Còn ai chưa nhận áo không?'] } },
    { ten: 'Kiếm tu phương xa', ve: { gioi: 'nu', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'ban-yeu', toc: 'xoa', toc_mau: 'huyen', dau: [] }, lich: { sang: ['kiemDa'], ngay: ['kiemDa', 'ngoaiCong'], chieu: ['kiemDa'] }, loi: { sang: ['Thanh kiếm này cao thật.'], ngay: ['Ta từng gặp bao nhiêu kỳ kiếm rồi nhỉ?'], chieu: ['Chuyến này quả chẳng uổng công.'] } },
  ],
  thuong: [3, 5], // Khang duyệt 28/12: 3 linh thạch, 5 cống hiến
  nho: [
    { tu: 'Đệ tử giữ cửa', toi: 'Đệ tử giữ cửa', viec: 'Mang trà nóng', nhat: ['tra', 'ấm trà', [[1055, 560]]], xin: 'Gió cổng núi lạnh quá. Bên giếng khu đệ tử có ấm trà, mang giúp ta với.', xong: 'Ấm cả người rồi. Đa tạ!' },
    { tu: 'Tiểu sư muội', toi: 'Tiểu sư muội', viec: 'Nhặt kiếm gỗ', nhat: ['kiem-go', 'kiếm gỗ', [[1560, 1250], [2060, 1230], [1900, 1480], [1690, 1470]]], xin: 'Kiếm gỗ văng khắp sân rồi. Ngươi nhặt giúp ta bốn thanh nhé?', xong: 'Đủ cả bốn thanh! Ta luyện tiếp đây.' },
    { tu: 'Sư huynh luyện kiếm', toi: 'Sư huynh luyện kiếm', viec: 'Thay cọc gỗ', nhat: ['coc', 'cọc gỗ', [[720, 1345], [900, 1330], [960, 1365]]], xin: 'Cọc gỗ bị chém nát cả. Lò rèn còn ba cọc mới, lấy giúp ta.', xong: 'Cọc chắc lắm. Ngươi thử trước một kiếm chứ?' },
    { tu: 'Chấp sự', toi: 'Chấp sự', viec: 'Thu hồi kiếm mượn', nhat: ['kiem', 'kiếm mượn', [[2330, 1130], [1816, 1290], [930, 860]]], xin: 'Sổ ghi ba thanh kiếm mượn chưa trả. Ngươi tìm về giúp ta.', xong: 'Ba thanh, đủ sổ. Làm việc gọn gàng lắm.' },
    { tu: 'Trưởng lão giữ kiếm', toi: 'Trưởng lão giữ kiếm', viec: 'Quét lá quanh kiếm', nhat: ['la', 'đống lá', [[2880, 1680], [3000, 1800], [3180, 1830], [3370, 1760], [3260, 1660]]], xin: 'Lá rụng phủ mất gốc kiếm rồi. Ngươi quét giúp lão năm đống lá.', xong: 'Sạch rồi. Nghe không, kiếm đang rung nhẹ đấy.' },
    { tu: 'Thợ rèn', toi: 'Thợ rèn', viec: 'Chuyển than', nhat: ['than', 'bao than', [[2040, 1940], [2180, 1915], [2310, 1860]]], xin: 'Lò sắp tắt rồi! Kho phía nam còn ba bao than, chuyển qua giúp ta.', xong: 'Than khô lắm. Lửa này mới ra thép tốt.' },
    { tu: 'Đệ tử tạp dịch', toi: 'Đệ tử tạp dịch', viec: 'Thu áo phơi', nhat: ['ao', 'áo phơi', [[400, 640], [470, 560], [560, 742], [720, 835]]], xin: 'Gió thổi áo phơi bay hết xuống sân rồi. Thu giúp ta bốn cái nhé?', xong: 'May quá, chưa cái nào lấm bùn.' },
    { tu: 'Kiếm tu phương xa', toi: 'Kiếm tu phương xa', viec: 'Tìm túi hành lý', nhat: ['tui', 'túi hành lý', [[1330, 1590]]], xin: 'Mải ngắm kiếm đá, ta bỏ quên túi hành lý đâu đó sau cổng núi.', xong: 'Đúng túi của ta. Bản đồ các vùng còn nằm trong này.' },
  ],
  tan: [ // chờ Khang duyệt
    ['Hôm nay lại phải luyện nghìn lần vung kiếm.', 'Ta mới tới lần thứ ba trăm.'], ['Đêm qua Kiếm trủng có tiếng rung.', 'Chắc có thanh vừa nhận chủ.'], ['Thác hôm nay chảy mạnh quá.', 'Ngồi thiền ở đó mới tĩnh được tâm.'], ['Bao giờ ngươi đột phá?', 'Kiếm vững đã, cảnh giới tới sau.'], ['Ngươi ngự kiếm được chưa?', 'Bay thì được. Hạ xuống thì chưa.'],
  ],
};
