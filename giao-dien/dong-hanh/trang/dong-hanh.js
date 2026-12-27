// Dữ liệu màn Đồng hành. Thêm người mới: thêm một mục vào DONG_HANH và một tranh hinh/ng-<id>.webp, không phải sửa man.js.
// Lời, số điểm, quà hợp ý, cách trợ chiến là chữ thử, chờ Khang duyệt.
//   mo: false là chưa gặp, chỉ hiện bóng, nơi gặp (o, không có thì vai) và câu gợi ý;  an: mở bằng nhiệm vụ ẩn;  thich: món quà hợp ý;  loi: lời theo mức tình nghĩa, mức sau cộng thêm vào mức trước
//   viec: việc riêng, nỗi lòng của người đó: [tên, phải làm gì, lời khi xong];  nho: đang cần giúp, hiện dấu hỏi: [lời nhờ, lời cảm ơn];  dap: quà gửi lại mỗi tuần từ mức Bằng hữu: [món, số lượng, lời kèm]
window.MUC = [ // từ mấy điểm, tên mức, mở được gì. Lên Tri kỷ phải làm xong việc riêng, tặng quà không thay được
  { tu: 0, ten: 'Sơ giao' },
  { tu: 20, ten: 'Quen biết', mo: 'Lời riêng khi trò chuyện' },
  { tu: 40, ten: 'Bằng hữu', mo: 'Việc riêng' },
  { tu: 60, ten: 'Tri kỷ', mo: 'Mời trợ chiến' },
  { tu: 100, ten: 'Sinh tử chi giao', mo: 'Trợ chiến nhanh hồi hơn' },
];
window.QUA = [['dan-duoc', 'Đan dược', 5], ['linh-thach', 'Linh thạch', 9], ['phu', 'Phù', 4], ['cong-phap', 'Công pháp', 2]]; // hình, tên, đang có
window.LUAT = { hop: 10, thuong: 4, luot: 3, giup: 15, dap: 2, viec: 3 }; // điểm khi tặng món hợp ý, món thường; số lượt tặng mỗi ngày; điểm khi giúp lúc họ cần; dap: từ mức nào có quà đáp lễ; viec: mức phải làm xong việc riêng mới lên
window.DONG_HANH = [
  { id: 'luc-tieu-man', ten: 'Lục Tiểu Mãn', vai: 'Bạn thân, Vãn Hòa thôn', mo: true, diem: 52, thich: 'dan-duoc',
    viec: ['Tái đấu', 'Thắng Thạch Đầu một trận cho đàng hoàng', 'Ta thắng rồi! Lần đầu tiên trong đời! Ngươi thấy không?'], dap: ['dan-duoc', 2, 'Nhà ta sắc dư, ngươi cầm lấy.'], tro: ['Gánh nước tới', 'Đưa gáo nước giếng, hồi khí huyết cho bạn'],
    loi: [['Tới đây! Hôm nay ta quyết không nương tay.'], ['Ta đánh không lại ai. Nhưng ta biết hỏi.'], ['Tháng này nước ta vẫn gánh. Tháng sau tới lượt ngươi!'], ['Cần thì gọi. Ta chạy nhanh lắm.'], ['Từ nhỏ tới giờ, ta chưa từng hối hận vì theo ngươi.']],
    cam: ['Cho ta thật sao? Đúng thứ ta đang cần!', 'Ta nhận. Lần sau ta trả lại ngươi.'] },
  { id: 'su-huynh-bac', ten: 'Sư huynh nội môn', vai: 'Từng thua bạn ở tỉ thí', mo: true, diem: 14, thich: 'cong-phap',
    viec: ['Món nợ cấm đan', 'Tìm kẻ đã bán đan cho sư huynh', 'Hắn bị bắt rồi. Đêm nay ta ngủ được.'], dap: ['phu', 2, 'Vẽ dư vài lá.'], nho: ['Tay ta run, không bày nổi trận luyện kiếm. Ngươi giúp một tay?', 'Đa tạ. Ta tưởng chẳng ai chịu giúp ta nữa.'], tro: ['Một loạt kiếm', 'Lao vào chém ba nhát rồi rút lui'],
    loi: [['Ngươi đỡ ta dậy, ta chưa quên.'], ['Phàm nhân cũng đáng để cứu. Giờ ta hiểu rồi.'], ['Thứ ta từng nuốt, ta phải biết ai làm ra nó.'], ['Trận sau, để ta đi trước.'], ['Kiếm của ta, từ nay đứng cùng phía với ngươi.']],
    cam: ['Quyển này... ngươi tìm ở đâu ra?', 'Đa tạ. Ta không quen nhận quà.'] },
  { id: 'duong-khang', ten: 'Đương Khang', vai: 'Linh thú giữ ruộng', o: 'Ruộng bậc thang', mo: false, an: true, diem: 40, thich: 'linh-thach', thu: true,
    goi: 'Trong ruộng có tiếng kêu như tiếng khóc. Đừng vội xuống tay.', cach: 'Moi bã thuốc trong miệng nó ra, sau khi thắng ở bãi đất trên cùng',
    viec: ['Tiếng kêu báo mùa', 'Tìm chỗ còn bã thuốc trong ruộng, dọn cho sạch', '*Nó kêu vang cả sườn núi. Năm nay sẽ được mùa.*'], dap: ['linh-thach', 1, '*Nó đặt viên đá sáng xuống rồi chạy mất.*'], nho: ['*Nó cứ kéo áo bạn về phía bụi cỏ. Có con non mắc trong đó.*', '*Nó liếm con non, rồi liếm tay bạn.*'], tro: ['Húc thẳng', 'Húc văng quái trước mặt, quái choáng một lúc'],
    loi: [['*Nó dụi đầu vào tay bạn.*'], ['*Nó nhặt một viên đá sáng, thả xuống chân bạn.*'], ['*Nó kêu một tiếng dài. Lúa quanh đó khẽ rung.*'], ['*Nó cào đất hai cái, sẵn sàng húc.*'], ['*Nó nằm xuống cạnh bạn, ngủ ngon lành.*']],
    cam: ['*Nó nhai rôm rốp, đuôi vẫy liên tục.*', '*Nó ngửi một lúc rồi cũng nhận.*'] },
  { id: 'kiem-linh-gi', vai: 'Kiếm trủng, Kiếm tông', mo: false, an: true, goi: 'Có một thanh kiếm gỉ đã chờ rất lâu. Ngươi có vội không?' },
  { id: 'chan-truyen', vai: 'Cổng sơn môn', mo: false, goi: 'Người gác cổng lúc nào cũng ngáp.' },
  { id: 'tho-ren', vai: 'Thanh Hà thành', mo: false, goi: 'Hồi bé, người này từng nghe Đương Khang kêu.' },
  { id: 'chu-tuu-quan', vai: 'Thanh Hà thành', mo: false, goi: 'Chuyện gì trong thành cũng qua tai người này.' },
  { id: 'ban-rong', vai: 'Phường thị', mo: false, goi: 'Gánh hàng đi khắp nơi, biết đường không có trên bản đồ.' },
  { id: 'tan-tu', vai: 'Phường thị', mo: false, an: true, goi: 'Không phái nào nhận, cũng không cần phái nào.' },
];
