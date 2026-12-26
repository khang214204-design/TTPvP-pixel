// Hình nhân vật và phái tách rời nhau: hình chỉ là dáng vẽ, phái mới quyết định lối đánh và chiêu.
// cam: vũ khí có sẵn trong tay của hình. Kiếm tông mà hình không cầm kiếm thì phi kiếm bay theo đòn.
const HINH = {
  'kiem-khach': { ten: 'Hình 1', cam: 'kiem' },
  'thieu-nien': { ten: 'Hình 2', cam: null },
  'lao-gia': { ten: 'Hình 3', cam: 'duoc' },
};

// Mỗi phái có 4 chiêu: c1, c2, c3 và tuyet.
//   don: tên đòn trong DON nếu là chiêu cận chiến, bỏ trống thì là chiêu niệm (hàm nằm ở CHIEU trong dau.js)
//   nham: hình vùng đánh trên sàn; may: khoảng cách [gần, xa] mà máy đấu chịu dùng chiêu này
//   ne: kiểu né của phái, v là tốc độ lướt, bat là số giây không trúng đòn
const PHAI = {
  'kiem-tong': {
    ten: 'Kiếm tông', hanh: 'Kim', mau: '#8fc4fa', sang: '#d6eeff', nut: '#4a78d0', nhanh: 1.07, danh: 'kiem', tam: 80, no: 'no-kiem',
    ta: 'Đánh nhanh, áp sát. Hành Kim xuyên một phần thế đỡ.',
    ne: { v: 400, bat: .15 },
    noiTai: { ten: 'Kiếm ý', toiDa: 3, ta: 'mỗi chiêu trúng tích 1 tầng, tối đa 3. Tuyệt kỹ dùng hết số tầng đang có' },
    c1: { ten: 'Trảm Nguyệt', bt: 'tram-nguyet', am: 'kiem', don: 'tram', linh: 20, hoi: 2.4, may: [0, 126], nham: { h: 'quat', r: 132, cung: 1.57 }, ta: 'chém nửa vòng trước mặt' },
    c2: { ten: 'Hồi Phong Kiếm', bt: 'hoi-phong', am: 'vungNang', don: 'hoiphong', linh: 26, hoi: 5, may: [0, 108], nham: { h: 'quanh', r: 118 }, ta: 'xoay một vòng, kéo địch vào gần' },
    c3: { ten: 'Kiếm Quang', bt: 'kiem-quang', am: 'kiem', linh: 26, hoi: 5.5, vung: 1, may: [80, 330], nham: { h: 'vong', r: 54 }, ta: 'đánh dấu một điểm, 0,6 giây sau kiếm giáng xuống' },
    tuyet: { ten: 'Vạn Kiếm Quy Tông', bt: 'van-kiem', may: [0, 190], nham: { h: 'quat', r: 330, cung: .52 }, ta: 'phi kiếm toả ra trước mặt: 3, 6 hoặc 10 thanh theo kiếm ý' },
  },
};
const PHAI_SAU = ['Đan tông', 'Nho môn'];             // hiện mờ ở màn chọn, làm sau khi Kiếm tông ổn
