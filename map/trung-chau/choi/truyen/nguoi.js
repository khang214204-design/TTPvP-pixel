// Người có lời trong truyện: mã -> tên hiện trên khung nói. Tranh nửa người ở truyen/tranh/<mã>.webp; net: có nhiều nét mặt vẽ sẵn (net-mat.js); ve: ghép từ bộ Tạo nhân vật; tap: tên bộ hình đánh ở nguoi/tap; hinh: dùng hình đứng của mã khác; anh: dùng tranh của mã khác.
window.NGUOI_TRUYEN = {
  'chu-thu-dien': { ten: 'Chu Thủ Điền', net: true }, 'to-van-nuong': { ten: 'Tô Vân Nương' }, 'khuong-bach-nien': { ten: 'Khương Bách Niên' }, 'khuong-bach-nien-1': { ten: 'Khương Bách Niên' }, 'khuong-bach-nien-2': { ten: 'Khương Bách Niên' },
  'luc-tieu-man': { ten: 'Lục Tiểu Mãn' }, 'luc-tieu-man-gia': { ten: 'Lục Tiểu Mãn', thap: true }, 'ong-lao': { ten: 'Ông lão', anh: 'luc-tieu-man-gia', thap: true }, 'vo-gac-cong': { ten: 'Vợ người gác cổng' }, 'ong-giu-ruong': { ten: 'Ông giữ ruộng' }, 'duong-khang': { ten: 'Đương Khang' },
  'dan-lang-1': { ten: 'Dân làng', ve: { gioi: 'nam', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'bui-cao', toc_mau: 'nau', rau: 'quai-non', dau: [], may: 'xuoi' } },
  'dan-lang-2': { ten: 'Dân làng', ve: { gioi: 'nu', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-dai', toc: 'bui-thap', toc_mau: 'den', dau: [], may: 'xuoi' } },
  'chau-ban-dau': { ten: 'Cháu bà bán đậu', ve: { gioi: 'nu', tuoi: 'thieu', toc_nguoi: 'nhan', ao: 'tho-ngan', toc: 'hai-bui', toc_mau: 'nau', dau: [], may: 'xuoi' } },
  'tieu-man-tap': { ten: 'Lục Tiểu Mãn', tap: 'tieu-man', ve: { gioi: 'nam', tuoi: 'thieu', toc_nguoi: 'nhan', ao: 'tho-ngan', da: 'hong', mat: 'tron', mat_kieu: 'tron', trong: '#3a3034', may: 'kiem', mieng: 'mim', toc: 'ngua-ngan', mai: 'roi', toc_mau: 'den', dau: [], rau: '' } },
  // Thanh Hà thành
  'gac-cong': { ten: 'Đệ tử gác cổng', anh: 'ngoai-mon', hinh: 'ngoai-mon' }, 'truong-lao': { ten: 'Trưởng lão' }, 'ban-rong': { ten: 'Người bán hàng rong' }, 'chu-tuu-quan': { ten: 'Chủ tửu quán' }, 'dau-gia': { ten: 'Người chủ trì đấu giá' }, 'tho-ren': { ten: 'Thợ rèn' }, 'quan-kho': { ten: 'Quản kho' }, 'ho-ve': { ten: 'Hộ vệ áo đen', anh: 'ho-ve-phi-tieu' }, 'khuong-bach-nien-3': { ten: 'Khương Bách Niên' },
  'phai-kiem-tong': { ten: 'Đệ tử Kiếm tông', ve: { gioi: 'nam', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'kiem-tong', toc: 'ngua-ngan', toc_mau: 'den', dau: [], may: 'kiem' } },
  'phai-dan-tong': { ten: 'Đệ tử Đan tông', ve: { gioi: 'nu', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'dan-tong', toc: 'hai-bui', toc_mau: 'nau', dau: [], may: 'xuoi' } },
  'phai-nho-mon': { ten: 'Đệ tử Nho môn', ve: { gioi: 'nam', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'nho-mon', toc: 'bui-cao', toc_mau: 'den', dau: [], may: 'ngang' } },
  'phai-dao-mon': { ten: 'Đệ tử Đạo môn', ve: { gioi: 'nu', tuoi: 'thanh', toc_nguoi: 'nhan', ao: 'dao-mon', toc: 'bui-thap', toc_mau: 'den', dau: [], may: 'xuoi' } },
  'ga-say-1': { ten: 'Gã say', tap: 'ga-say-1', tayKhong: true, ve: { gioi: 'nam', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-ngan', da: 'hong', toc: 'bui-cao', toc_mau: 'den', rau: 'quai-non', dau: [], may: 'xuoi' } },
  'ga-say-2': { ten: 'Gã say', tap: 'ga-say-2', tayKhong: true, ve: { gioi: 'nam', tuoi: 'trung', toc_nguoi: 'nhan', ao: 'tho-dai', da: 'hong', toc: 'bui-thap', toc_mau: 'nau', rau: 'quai-non', dau: [], may: 'ngang' } },
};
