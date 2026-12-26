"""Danh sách phần chọn khi tạo nhân vật: mỗi mục là (mã, tên). xuat_ghep.py đưa sang cho trang web."""

GIOI = [('nam', 'Nam'), ('nu', 'Nữ')]
TUOI = [('thieu', 'Thiếu niên'), ('thanh', 'Thanh niên'), ('trung', 'Trung niên'), ('lao', 'Lão niên')]
DA = [('trang', 'Trắng'), ('hong', 'Hồng'), ('ngam', 'Ngăm'), ('nau', 'Nâu'), ('sam', 'Sẫm'), ('tai', 'Tái'), ('lam', 'Lam nhạt'), ('luc', 'Lục nhạt'), ('do', 'Đỏ'), ('am', 'Trắng lam')]
TOC = [('duoi-ngua', 'Đuôi ngựa cao'), ('xoa', 'Xoã dài'), ('nua-bui', 'Búi nửa đầu'), ('bui-cao', 'Búi cao'), ('bui-thap', 'Búi thấp cài trâm'), ('hai-bui', 'Hai búi'), ('van-ke', 'Búi hai vòng'),
       ('hai-duoi', 'Hai đuôi'), ('sam', 'Bím vắt vai'), ('tet', 'Hai bím'), ('bim-nho', 'Nhiều bím nhỏ'), ('song', 'Lượn sóng'), ('cat-bang', 'Dài cắt bằng'), ('buoc-thap', 'Đuôi thấp'),
       ('ngan', 'Ngắn'), ('roi', 'Rối'), ('dung', 'Dựng ngược'), ('xoan', 'Xoăn bồng'), ('can-ben', 'Cạo hai bên'), ('dinh', 'Húi cua'), ('troc', 'Cạo trọc')]
MAI = [('', 'Không mái'), ('hai-ben', 'Hai bên'), ('chu-m', 'Rẽ giữa'), ('lech', 'Mái lệch'), ('che-mat', 'Che một mắt'), ('roi', 'Mái rối'), ('ngang', 'Mái ngang')]
KHONG_MAI = ['troc', 'dinh', 'can-ben', 'dung', 'xoan']  # kiểu tóc không ghép mái
TOC_MAU = [('den', 'Đen xanh'), ('huyen', 'Đen'), ('nau', 'Nâu'), ('do', 'Nâu đỏ'), ('vang', 'Vàng'), ('muoi', 'Muối tiêu'), ('bac', 'Bạc'), ('hong', 'Hồng'), ('tim', 'Tím'), ('lam', 'Lam'), ('reu', 'Rêu')]
MAT = [('tron', 'Tròn'), ('trai-xoan', 'Trái xoan'), ('nhon', 'Cằm nhọn'), ('vuong', 'Vuông'), ('dai', 'Dài')]
MAY = [('ngang', 'Ngang'), ('lieu', 'Lá liễu'), ('cong', 'Cong'), ('cham', 'Chấm ngắn'), ('kiem', 'Mày kiếm'), ('dut', 'Đứt đoạn'), ('ram', 'Rậm'), ('cau', 'Cau có'), ('xuoi', 'Xuôi')]
MAT_KIEU = [('tron', 'Tròn'), ('thuong', 'Thường'), ('phuong', 'Mắt phượng'), ('dao-hoa', 'Đào hoa'), ('hep', 'Hẹp'), ('sup', 'Sụp'), ('nham', 'Cười híp')]
TRONG = [('#6b4128', 'Nâu'), ('#2e2a3a', 'Đen'), ('#3f6fb0', 'Lam'), ('#3f8a5c', 'Lục'), ('#b4771e', 'Hổ phách'), ('#c23a2e', 'Đỏ'), ('#7a52a8', 'Tím'), ('#8a94a2', 'Xám bạc')]
MIENG = [('cuoi', 'Cười'), ('mim', 'Mím'), ('nhech', 'Nhếch mép'), ('son', 'Tô son'), ('xe', 'Trễ môi'), ('ranh', 'Nhe răng'), ('nanh', 'Răng nanh'), ('ha', 'Há miệng')]
RAU = [('', 'Không râu'), ('ria', 'Ria mép'), ('de', 'Râu dê'), ('ba-chom', 'Ba chòm'), ('quai-non', 'Quai nón')]
TRANG_DIEM = [('', 'Không'), ('ma-hong', 'Má hồng'), ('phan-do', 'Phấn mắt đỏ'), ('phan-tim', 'Phấn mắt tím'), ('chu-sa', 'Chấm chu sa'), ('hoa-dien', 'Hoa điền'), ('van-tran', 'Vân trán'), ('son-mat', 'Kẻ mắt dài'),
              ('vet-lua', 'Vệt lửa'), ('vay-ma', 'Vảy má'), ('xam-vu', 'Xăm mặt'), ('xam-ma', 'Vân máu'), ('van-da', 'Vân đá')]
DAU = [('tan-nhang', 'Tàn nhang'), ('not-ruoi', 'Nốt ruồi'), ('le-ruoi', 'Ruồi khoé mắt'), ('seo-mat', 'Sẹo ở mắt'), ('seo-ma', 'Sẹo ở má'), ('bang-tran', 'Băng trán'), ('khan-che', 'Khăn che mặt')]
# (mã, tên, các tộc hợp với món này)
DAC_DIEM = [('', 'Không', []), ('tai-cao', 'Tai cáo', ['ho', 'ban-yeu']), ('tai-soi', 'Tai sói', ['yeu', 'ban-yeu']), ('tai-meo', 'Tai mèo', ['yeu', 'ban-yeu']), ('tai-ho', 'Tai hổ', ['yeu', 'ban-yeu']), ('tai-gau', 'Tai gấu', ['yeu', 'ban-yeu']), ('tai-tho', 'Tai thỏ', ['yeu', 'ban-yeu']),
            ('sung-cuu', 'Sừng cừu', ['yeu']), ('sung-rong', 'Gạc rồng', ['long']), ('sung-giao', 'Sừng giao long', ['long']), ('tai-nhon', 'Tai nhọn', ['linh', 'long']), ('tai-vay', 'Tai vây cá', ['giao']),
            ('la-hoa', 'Lá và hoa', ['linh']), ('hoa-sen', 'Hoa sen', ['linh']), ('cai-vu', 'Cài lông vũ', ['vu-toc']), ('tai-vu', 'Tai lông vũ', ['vu-toc']), ('sung-ma', 'Sừng ma', ['ma']), ('sung-cong', 'Sừng dài', ['ma']), ('mot-sung', 'Một sừng', ['ma', 'yeu']),
            ('long-chim', 'Lông chim', ['vu']), ('tram-xuong', 'Trâm xương', ['vu']), ('tram-da', 'Trâm đá', ['cu'])]
SAU_NGUOI = [('', 'Không', []), ('duoi-cao', 'Bốn đuôi cáo', ['ho']), ('duoi-soi', 'Đuôi sói', ['yeu', 'ban-yeu']), ('duoi-meo', 'Đuôi mèo', ['yeu', 'ban-yeu']), ('duoi-rong', 'Đuôi rồng', ['long']), ('canh-vu', 'Đôi cánh', ['vu-toc'])]
AO = [('tho-ngan', 'Vải thô ngắn'), ('tho-dai', 'Vải thô dài'), ('kiem-tong', 'Kiếm tông'), ('dao-mon', 'Đạo môn'), ('phat-mon', 'Phật môn'), ('nho-mon', 'Nho môn'), ('dan-tong', 'Đan tông'), ('khi-tong', 'Khí tông'), ('am-luat', 'Âm luật môn'), ('hop-hoan', 'Hợp Hoan tông'), ('huyet-sat', 'Huyết sát tông'), ('tran-tong', 'Trận tông'), ('ngu-thu', 'Ngự thú tông'), ('quy-tong', 'Quỷ tông'), ('ngu-doc', 'Ngũ độc môn'), ('khoi-loi', 'Khôi lỗi môn'), ('sat-thu', 'Sát thủ lâu'), ('thuong-hoi', 'Thương hội'), ('long', 'Áo Long tộc'), ('vu', 'Áo Vu tộc'), ('cu', 'Áo Cự nhân'), ('yeu', 'Áo Yêu tộc'), ('vu-toc', 'Áo Vũ tộc'), ('quy', 'Áo Quỷ tộc'), ('ban-yeu', 'Áo Bán yêu')]
# (mã, tên, món thay vào khi chọn tộc)
TOC_NGUOI = [('nhan', 'Nhân tộc', {}), ('yeu', 'Yêu tộc', dict(dac_diem='tai-soi', sau_nguoi='duoi-soi', trong='#b4771e', da='ngam', toc='roi', toc_mau='huyen', ao='yeu')), ('ho', 'Hồ tộc', dict(dac_diem='tai-cao', sau_nguoi='duoi-cao', trang_diem='hoa-dien')),
             ('long', 'Long tộc', dict(dac_diem='sung-rong', trang_diem='vay-ma', trong='#3f6fb0', ao='long')), ('ma', 'Ma tộc', dict(dac_diem='sung-ma', trang_diem='xam-ma', da='tai', trong='#c23a2e')),
             ('giao', 'Giao nhân', dict(dac_diem='tai-vay', trang_diem='vay-ma', toc_mau='lam', trong='#3f6fb0')), ('linh', 'Linh tộc', dict(dac_diem='la-hoa', trong='#3f8a5c')), ('vu-toc', 'Vũ tộc', dict(dac_diem='cai-vu', sau_nguoi='canh-vu', trong='#3f6fb0', toc='xoa', toc_mau='huyen', ao='vu-toc')),
             ('quy', 'Quỷ tộc', dict(da='am', toc='xoa', toc_mau='den', trong='#8a94a2', ao='quy')), ('vu', 'Vu tộc', dict(dac_diem='long-chim', trang_diem='xam-vu', da='ngam', toc='bim-nho', toc_mau='huyen', ao='vu')),
             ('cu', 'Cự nhân', dict(dac_diem='tram-da', trang_diem='van-da', da='ngam', toc='nua-bui', toc_mau='huyen', ao='cu')), ('ban-yeu', 'Bán yêu', dict(dac_diem='tai-meo', sau_nguoi='duoi-meo', toc='xoa', mai='ngang', toc_mau='nau', ao='ban-yeu'))]
