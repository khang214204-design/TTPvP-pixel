// Người có lời trong truyện: mã -> tên hiện trên khung nói. Tranh nửa người ở truyen/tranh/<mã>.webp; net: có nhiều nét mặt vẽ sẵn (net-mat.js); ve: ghép từ bộ Tạo nhân vật; anh: dùng tranh của mã khác.
window.NGUOI_TRUYEN = {
  'chu-thu-dien': { ten: 'Chu Thủ Điền', net: true }, 'to-van-nuong': { ten: 'Tô Vân Nương' }, 'khuong-bach-nien': { ten: 'Khương Bách Niên' }, 'khuong-bach-nien-1': { ten: 'Khương Bách Niên' }, 'khuong-bach-nien-2': { ten: 'Khương Bách Niên' },
  'luc-tieu-man': { ten: 'Lục Tiểu Mãn' }, 'luc-tieu-man-gia': { ten: 'Lục Tiểu Mãn', thap: true }, 'ong-lao': { ten: 'Ông lão', anh: 'luc-tieu-man-gia', thap: true }, 'vo-gac-cong': { ten: 'Vợ người gác cổng' }, 'ong-giu-ruong': { ten: 'Ông giữ ruộng' }, 'duong-khang': { ten: 'Đương Khang' },
  'dan-lang-1': { ten: 'Dân làng', ve: { gioi: 'nam', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'bui-cao', toc_mau: 'nau', rau: 'quai-non', dau: [], may: 'xuoi' } },
  'dan-lang-2': { ten: 'Dân làng', ve: { gioi: 'nu', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'bui-thap', toc_mau: 'den', dau: [], may: 'xuoi' } },
  'chau-ban-dau': { ten: 'Cháu bà bán đậu', ve: { gioi: 'nu', tuoi: 'thieu', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'hai-bui', toc_mau: 'nau', dau: [], may: 'xuoi' } },
  'tieu-man-tap': { ten: 'Lục Tiểu Mãn', tap: true, ve: { gioi: 'nam', tuoi: 'thieu', toc_nguoi: 'nhan', ao: 'tho-ngan', da: 'hong', mat: 'tron', mat_kieu: 'tron', trong: '#3a3034', may: 'kiem', mieng: 'mim', toc: 'ngua-ngan', mai: 'roi', toc_mau: 'den', dau: [], rau: '' } },
};
