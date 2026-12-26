// Chữ của cảnh thử. Đổi lời hay nét mặt thì chỉ sửa file này. Nguồn: tài liệu "Lời thoại mở đầu", cảnh 5 (giọng tu tiên, đã duyệt); hai câu đầu sửa nhẹ cho hợp cảnh hai người.
// Mỗi dòng là một trong ba loại: { ai, noi, net, kia } một người nói; { chon: [{ noi, net, kia, dap: [...] }] } người chơi chọn; { viec, buoc } nhận nhiệm vụ.
// net: nét mặt người nói, có thể là một dãy, mỗi câu trong lời đổi một nét. kia: nét mặt người đang nghe.
//   Chu Thủ Điền (thôn trưởng): lo, nghiem, buon, hien, ngac        người chơi: thuong, lo, buon, gian, quyet, hien, ngac
window.NGUOI = {
  'chu-thu-dien': { ten: 'Chu Thủ Điền', ben: 'trai' },
  'nguoi-choi': { ten: 'Bạn', ben: 'phai' },
};
window.LOI_THOAI = [
  { ai: 'chu-thu-dien', net: ['buon', 'nghiem'], noi: 'Ba nhà gặp nạn, thuốc đều qua tay nương ngươi. Ngươi còn gì để nói?' },
  { ai: 'nguoi-choi', net: ['lo', 'gian'], kia: 'ngac', noi: 'Nương ta chỉ đưa thuốc thay Khương đại phu. Chính người cũng uống thuốc ấy!' },
  { ai: 'chu-thu-dien', net: 'lo', noi: 'Chuyện dính tới tà tu, phàm nhân chúng ta không quản nổi.' },
  { ai: 'chu-thu-dien', net: 'nghiem', noi: 'Ba ngày nữa, tiên sư trong thành sẽ tới bắt người.' },
  { chon: [
    { noi: 'Ta nhất định tìm ra hung thủ.', net: 'quyet', kia: 'lo', dap: [{ ai: 'chu-thu-dien', net: 'nghiem', noi: 'Ngươi chỉ có ba ngày.' }] },
    { noi: 'Ta lấy tính mạng bảo đảm, nương ta vô tội!', net: 'gian', kia: 'ngac', dap: [{ ai: 'chu-thu-dien', net: 'hien', noi: 'Giữ lấy cái mạng đó mà tìm chứng cứ.' }] },
    { noi: 'Nương ta từng cứu bao người trong thôn, các người quên rồi sao?', net: 'buon', kia: 'buon', dap: [{ ai: 'chu-thu-dien', net: ['buon', 'hien'], noi: 'Ta không quên. Cho nên mới có ba ngày này.' }] },
  ] },
  { viec: 'Ba ngày', buoc: 'Hỏi chuyện ba nhà gặp nạn (0/3)' },
];
