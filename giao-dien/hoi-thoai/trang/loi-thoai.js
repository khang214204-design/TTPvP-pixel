// Chữ của cảnh thử. Đổi lời thì chỉ sửa file này. Nguồn: docs/cot-truyen/chuong-1-mo-dau.md, cảnh 5 (bản thử, chờ duyệt).
// Mỗi dòng là một trong ba loại: { ai, noi } một người nói; { chon: [{ noi, dap: [...] }] } người chơi chọn; { viec, buoc } nhận nhiệm vụ.
window.NGUOI = {
  'truong-lang': { ten: 'Trưởng làng', ben: 'trai' },
  'nguoi-choi': { ten: 'Bạn', ben: 'phai' },
};
window.LOI_THOAI = [
  { ai: 'truong-lang', noi: 'Ba nhà gặp nạn, cả ba đều nhận thuốc từ tay mẹ nuôi ngươi.' },
  { ai: 'nguoi-choi', noi: 'Bà ấy chỉ mang hộ thôi. Bà cũng uống thuốc ấy mà!' },
  { ai: 'truong-lang', noi: 'Chuyện này quá sức làng ta. Ta đã báo lên thành, ba ngày nữa họ xuống nhận người.' },
  { chon: [
    { noi: 'Con sẽ tìm ra kẻ làm chuyện này.', dap: [{ ai: 'truong-lang', noi: 'Ngươi có ba ngày.' }] },
    { noi: 'Bà ấy không làm, con lấy mạng ra bảo đảm!', dap: [{ ai: 'truong-lang', noi: 'Giữ mạng mà đi tìm chứng cứ.' }] },
    { noi: 'Ai trong làng cũng thấy bà ấy tốt với họ mà!', dap: [{ ai: 'truong-lang', noi: 'Ta cũng thấy. Nên ta mới cho ngươi ba ngày.' }] },
  ] },
  { viec: 'Ba ngày', buoc: 'Hỏi chuyện ba nhà gặp nạn (0/3)' },
];
