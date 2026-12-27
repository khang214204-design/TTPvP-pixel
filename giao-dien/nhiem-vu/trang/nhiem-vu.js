// Dữ liệu màn Nhiệm vụ, lấy từ truyện đã duyệt (docs/cot-truyen). Lúc này: ngày thứ hai, đang ở Thanh Hà thành.
// dich: chỗ Đi tới dẫn tới, tên người trong KHU_THANH.nguoi hoặc tên cổng trong KHU_THANH.cong.
// buoc: [việc, đã xong, cần]; ma: manh mối, chưa tìm thấy thì chỉ có goi (gợi ý). Tên ảnh trỏ vào hinh/.
window.CON_NGAY = 2;
window.NHIEM_VU = {
  chinh: { ten: 'Chính', viec: [
    { id: 'nguoi-mua', ten: 'Người mua không lộ mặt', noi: 'Thanh Hà thành', nguoi: ['chu-tuu-quan', 'Cần gặp', 'Chủ tửu quán'], dich: 'Chủ tửu quán',
      ke: 'Mỗi tháng có xe từ thành tới Vãn Hòa thôn chở linh thảo, chỉ đi ban đêm. Người mua không tiện lộ mặt.',
      buoc: [['Đem gói bã thuốc đi hỏi trong thành', 2, 3], ['Dự thu đồ, vào một phái', 0, 1], ['Hỏi đủ ba người để biết việc kế tiếp', 0, 0]],
      ma: [
        { hinh: 'ban-rong', ten: 'Thuốc có Đoạn Niên thảo', loi: 'Cất đi mau! Trong bã này có Đoạn Niên thảo. Không tiệm nào dám bày.', ai: 'Người bán hàng rong', o: 'Quầy linh thảo' },
        { hinh: 'dau-gia', ten: 'Người mua ngồi sau rèm, hay ho', loi: 'Khách ngồi sau rèm. Ta chỉ nghe tiếng ho.', ai: 'Người chủ trì đấu giá', o: 'Nhà đấu giá' },
        { hinh: 'an-1', goi: 'Chủ tửu quán nghe được nhiều chuyện trong thành. Thử tới hỏi.' },
        { hinh: 'an-2', goi: 'Có đủ ba mẩu tin kia rồi sẽ rõ.' }],
      qua: [['linh-thach', 'Linh thạch'], ['cong-phap', 'Công pháp'], ['dan-duoc', 'Đan dược'], ['phu', 'Phù']] },
    { id: 'heo-rung', ten: 'Heo rừng phát cuồng', noi: 'Ruộng bậc thang', nguoi: ['ong-giu-ruong', 'Người giao', 'Ông giữ ruộng'],
      ke: 'Heo rừng phá ruộng lúa. Ngay cả Đương Khang, linh thú trăm năm chưa từng hại ai, cũng hóa điên.',
      buoc: [['Đuổi đàn heo rừng ở bậc dưới', 5, 5], ['Xem vườn thuốc cạnh guồng nước', 1, 1], ['Lên bãi đất trên cùng gặp Đương Khang', 1, 1]],
      ma: [
        { hinh: 'dau', ten: 'Thú cũng già đi', loi: 'Con này còn nhỏ mà răng đã rụng gần hết, lông bạc nửa lưng.', ai: 'Bạn xem xác heo rừng', o: 'Bậc dưới' },
        { hinh: 'binh', ten: 'Bã thuốc đổ ngoài ruộng', loi: 'Mùi giống hệt Bổ khí tán ở nhà. Khói đen mỏng bốc lên khi lại gần.', ai: 'Bạn ngửi đống bã', o: 'Vườn thuốc' },
        { hinh: 'duong-khang', ten: 'Đương Khang ăn bã thuốc nên phát điên', loi: 'Trong miệng nó toàn bã thuốc. Moi ra hết thì nó nằm yên, thở nhẹ dần.', ai: 'Bạn cứu Đương Khang', o: 'Bãi đất trên cùng' }],
      qua: [['duong-khang', 'Đương Khang']] },
    { id: 'ba-ngay', ten: 'Ba ngày', noi: 'Vãn Hòa thôn', nguoi: ['chu-thu-dien', 'Người giao', 'Chu Thủ Điền'],
      ke: 'Ba nhà có người già đi sau một đêm, nương bị giữ lại. Ba ngày nữa tiên sư trong thành tới bắt người.',
      buoc: [['Hỏi chuyện ba nhà gặp nạn', 3, 3], ['Gặp đại phu ở cổng bắc', 1, 1]],
      ma: [
        { hinh: 'tieu-man', ten: 'Tiếng thú ở Ruộng bậc thang', loi: 'Nửa đêm, ta nghe có tiếng yêu thú gầm ngoài ruộng.', ai: 'Lục Tiểu Mãn', o: 'Vãn Hòa thôn' },
        { hinh: 'ba-binh', ten: 'Ai cũng uống được nửa tháng', loi: 'Phu quân ta uống thuốc nửa tháng đều vô sự. Chỉ đêm qua mới gặp họa.', ai: 'Vợ người gác cổng', o: 'Vãn Hòa thôn' },
        { hinh: 'hoi-tho', ten: 'Có gì đó hút hơi lúc nạn nhân ngủ', loi: 'Tổ mẫu nói dưới giường có thứ gì đang thở.', ai: 'Cháu bà bán đậu', o: 'Vãn Hòa thôn' }],
      qua: [['dan-duoc', 'Túi thuốc trị thương']] }],
    khoa: [['Chưa rõ', 'Làm xong Người mua không lộ mặt'], ['Chưa rõ', 'Tới sơn môn để mở']] },
  phu: { ten: 'Phụ', viec: [
    { id: 'say', ten: 'Ba gã say phá quán', noi: 'Thanh Hà thành', nguoi: ['chu-tuu-quan', 'Người nhờ', 'Chủ tửu quán'], dich: 'Chủ tửu quán',
      ke: 'Muốn hỏi tin thì gọi rượu trước, đó là quy củ của quán. Đuổi giúp ba gã say thì khỏi tốn tiền.',
      buoc: [['Đuổi ba gã say bằng tay không', 0, 3], ['Hỏi chuyện chủ tửu quán', 0, 1]], ma: [], qua: [['linh-thach', 'Khỏi trả tiền rượu']] },
    { id: 'tham', ten: 'Về thăm Tiểu Mãn', noi: 'Vãn Hòa thôn', nguoi: ['luc-tieu-man-gia', 'Cần gặp', 'Lục Tiểu Mãn'], dich: 'Cổng tây',
      ke: 'Tiểu Mãn vẫn nằm trên giường. Khương đại phu đang ngồi cạnh, thay khăn cho cậu ấy.',
      buoc: [['Về Vãn Hòa thôn thăm Tiểu Mãn', 0, 1]], ma: [], qua: [] }], khoa: [] },
  tong: { ten: 'Tông môn', viec: [
    { id: 'thu-do', ten: 'Đài thu đồ', noi: 'Thanh Hà thành', nguoi: ['truong-lao', 'Cần gặp', 'Trưởng lão'], dich: 'Trưởng lão',
      ke: 'Hôm nay các phái mở đài thu đồ, mặt trời lặn là đóng. Phải là người của tông môn thì lời nói mới có người nghe.',
      buoc: [['Đặt tay lên bia, chọn một hành', 0, 1], ['Trả lời câu hỏi của trưởng lão', 0, 1], ['Chọn một phái', 0, 1]], ma: [], qua: [['ao', 'Áo ngoại môn'], ['cong-phap', 'Chiêu đầu của phái']] }],
    khoa: [['Việc của tông môn', 'Vào một phái để mở']] },
};
