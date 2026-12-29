# Tiến độ

Cập nhật lần cuối: 29/12/2026, 18:15. Giờ Việt Nam.

**Cách cập nhật:** xong một bước thì sửa đúng dòng của phần đó, đổi ngày giờ ở trên, đẩy lên cùng lúc với mã. Khang trả lời một câu ở bảng dưới thì xoá dòng đó, chuyển kết quả xuống mục của phần, và chép lời Khang vào [nhật ký](nhat-ky-quyet-dinh.md).

**Ba AI cùng làm:** Claude, Gemini, ChatGPT. Code xong phần nào thì nhắn phiên giao việc kèm commit, để ChatGPT kiểm thử. Ai làm gì, giao thế nào: [chia việc](chia-viec-ba-ai.md).

## Đang làm (Khang giao 28/12/2026)
**Khang dặn mới nhất (28/12, 15:42): làm map tới Thanh Hà thành thì dừng, làm và thử cho xong hết chức năng rồi mới làm map tiếp; tìm lý do lag ở Kiếm tông.**

**Góc nhìn, Khang chốt 29/12: thẳng, chúc 40°** cho cả game, thay góc chéo 2:1. Mẫu là góc C của Hầm mỏ (`#ham-c`); góc A, B đã gỡ khỏi nút, chỉ còn để bài thử chạy. Map cũ không đổi góc (đã bỏ, làm lại từ đầu), map mới làm theo góc này. Cài đặt, Hình ảnh có thêm **Tầm nhìn** (Gần, Vừa, Xa, Rất xa), dùng cho mọi khu.

**Nhân vật pixel 3D, 29/12, chờ Khang chơi thử:** Khang duyệt làm, lấy nét gọn, dáng mạnh của ảnh kỵ sĩ Khang gửi làm đích. Dựng xương 3D rồi vẽ sẵn ra pixel, 8 hướng, đủ đi, chạy, ba nhát thường, chiêu, né, đỡ, trúng đòn; mã ở `nhan-vat/pixel-3d/`, trong game là `choi/nguoi-3d.js`, chạy trong Hầm mỏ (Cài đặt, Trò chơi có nút đổi về nhân vật cũ). Mới có áo Kiếm tông, một kiểu tóc và mặt. **Còn phải làm sau khi Khang duyệt dáng:** nối màn Tạo nhân vật, các áo và vũ khí khác, cưỡi kiếm bay, người trong map, quái. Bài thử `bo-ve/thu_nguoi_3d.js`.

**Nhân vật pixel 3D, 29/12, chờ Khang duyệt mẫu:** dựng khối 3D rồi vẽ sẵn ra pixel, 16 khung, 8 hướng. Mẫu và clip so sánh: `nhan-vat/mau/pixel-3d/`. Chưa nối vào game.

**Đã ghép PR #44 và #42 (Khang duyệt 29/12):** 40 biểu tượng nằm ở `map/trung-chau/bo-ve/hinh-do/`, vào `icon/do.webp`; món nào có trong game thì mới hiện. Giao diện: khung hội thoại, khung tiệm, ô túi, ô khóa, nút nói chuyện và Giám Thức, cuộn ngọc giản khi xem đồ. Hiệu ứng Hỏa, Thủy chạy qua `choi/hinh-he.js`. Hình gốc ở `asset-giao-dien-v1/`, chép vào game bằng `bo-ve/gop_giao_dien.py`. Chưa dùng vì game chưa có chức năng: khung sổ tay, cuộn lớn, các nút dịch dung, múc nước, nhặt đồ, tập thở, sổ tay, ba dấu tin. **Khang quyết 15:38:** ChatGPT vẽ lại đồ cũ và vẫn kiểm thử; Gemini kiểm thử thử một phần, ổn thì chia việc.

**Biểu tượng vẽ lại (ChatGPT, PR #45, Khang duyệt ghép 29/12), đã vào game, chờ Khang xem:** 55 món đồ ở `bo-ve/hinh-do/`, 5 chỉ số ở `bo-ve/hinh-chi-so/`, 6 nút menu ở `choi/icon/`. Thay hình đồ xong chạy `bo-ve/ve_icon_do.py`. Thuốc trị thương đã thay bằng gói thuốc uống (ChatGPT sửa lại).

**Ghép chiêu, 6 lỗi Gemini báo (PR #46), đã sửa, chờ kiểm lại:** màn 640x320 thấy đủ nút Thi triển; Phiến trúng đúng chỗ lửa chạm; bấm Thi triển trong bảng thì ra chiêu ngay, khỏi chờ hồi; khiên có Truy thêm bốn mũi nhọn dưới chân; khiên đỡ trọn đòn thì không hiện số 0; tên dài gọn hai dòng. Lỗi đổi góc mất hình: nút đổi góc đã bỏ, còn sửa thêm khiên thử theo người ra khỏi hầm. Kiểm bằng `bo-ve/thu_ghep.js`.

**Đồ Hầm mỏ theo tiên hiệp, 29/12, đã vẽ lại trong mã, CHƯA cập nhật trang chơi thử:** ray thành lối ván, xe sắt thành xe gỗ, ống thành linh trúc, thùng đai sắt thành sọt tre và lu gốm, thêm phù và trận văn. Chi tiết ở `map/trung-chau/ham-mo/README.md`. **Đang dừng mọi việc:** Khang nói dừng và muốn tạo repo mới, chờ Khang.

**Âm thanh (Khang 29/12: nhạc đè tiếng đánh):** `choi/am-thanh.js` đã cho nhạc lùi 5 dB khi đang đánh, mỗi tiếng đòn lùi tới 11 dB trong chốc lát, hết đánh thì trở lại; mức kéo trong Cài đặt giữ nguyên. Tệp âm thanh mới và bản đồ khu vực giao Gemini làm, có tệp thì ghép. Chưa nghe bằng tai trên điện thoại.

**HM-01 (ChatGPT kiểm, PR #43) đã sửa:** đổi góc giữ nguyên lửa, vũng nước, độ ướt, vết cháy, tro.

**Khu thử Hầm mỏ, 29/12, đã vào game, chờ Khang chơi thử và chọn góc A hay B:** vào từ Cài đặt, Trò chơi, Khu thử Hầm mỏ. Một căn hầm hai góc nhìn đổi qua lại lúc đang chơi; đã nháp sẵn cháy, lan, dập nhưng **tắt**, vì Khang bảo "chưa cần làm vội" (bật trong Cài đặt để xem). Không nối map cũ, map cũ giữ nguyên. Luật và cách vẽ lại: `map/trung-chau/ham-mo/README.md`. Thử: `bo-ve/thu_ham.js`. Đo bằng GPU giả lập: 7,3 lần đẩy mỗi hình, lúc cháy 8 đám 8,0; Hang 8,3, Kiếm tông 7,2. Thời gian mỗi hình ngang Hang, hơi lâu hơn Kiếm tông. **Chưa đo trên điện thoại thật.** Chưa làm: đá rơi, múc nước giếng. Danh sách chiêu, tệp cũ sẽ bỏ do phiên giao việc lập; chưa xoá gì.

**Ghép chiêu "Ngộ Pháp", bản thử, 29/12, đã vào khu Hầm mỏ, chờ Khang chơi thử:** ba hình, hai hệ, hai ngộ, ra 24 kiểu; bảng ghép có chọn cảnh giới và đặt tên chiêu. Mã `choi/ghep-chieu.js`, thử `bo-ve/thu_ghep.js`, luật ở `map/trung-chau/ham-mo/README.md`. **Tiếp:** Khang thấy ổn thì làm đủ hình, hệ; gộp 6 chiêu trùng (phải xem từng cặp trước); thêm 7 chiêu mới; động tác cầm cuốc chim cho đầu truyện.

**Dọn tệp cũ, 29/12, Khang duyệt danh sách, đã xoá đợt A** (`docs/de-xuat-claude/danh-sach-xoa.md`, nhánh phiên giao việc). Lấy lại được từ commit `4d6df35`. Giữ lại khác danh sách: `dot-1/`, `dot-1-sua/` (Khí tông, Ngự thú tông chưa ghép); clip Khương Bách Niên đánh và hồ lô (chờ Khang xem); ảnh gốc Gemini và mã trong `sao-luu/nhan-vat-tuy-bien/chan-dung/`. Đợt B, C chưa tới điều kiện, chưa xoá.

**Lag ở Kiếm tông, đã tìm ra một nguyên nhân và sửa, chờ Khang thử:** Chrome chỉ giữ sẵn 64 MB ảnh cho một tấm vẽ, Kiếm tông và Thành cần 81 MB nên cứ vẽ một món là phải đẩy lệnh sang GPU một lần: 83 lần mỗi hình, Làng chỉ 6. `choi/canh.js` giờ cắt ảnh thành mảnh nhỏ lúc vào khu, Kiếm tông còn 7 lần. Đo bằng `bo-ve/do_gpu.js` (GPU giả lập, chưa đo trên điện thoại thật). Khu mới nào cũng phải đo số này trước khi đưa Khang.

**Đứng hình khi đổi map (Khang báo 28/12), đã sửa, chờ Khang thử:** ảnh giải nén ở luồng phụ, khu kế bên nạp trước khi người chơi tới gần cửa, tấm toàn cảnh vẽ sẵn thành `ve/<khu>/xa.webp`. **Vẽ lại khu nào thì chạy thêm `node bo-ve/chup_xa.js <khu>`.** Trên máy giả chậm 4 lần, màn đứng lâu nhất từ 4,8 giây còn khoảng 0,3 giây. Thử: `bo-ve/thu_qua_cua.js`, `bo-ve/do_doi_khu.js`.

**Sảnh (Màn chính) bản thử 6, 28/12, chờ Khang duyệt:** giữ cảnh sơn môn và cảnh bay của bản 5, bày lại hết phần nút. Bảng bên phải gồm hai thẻ Lịch Luyện, Luận Kiếm, đang tới đâu, nút lớn; Chơi tiếp vào thẳng truyện. Có bảng Nhân vật, Sổ manh mối, Cài đặt; Công pháp, Tông môn, Xếp hạng đang khoá, bấm thì nói khi nào mở. Đã bỏ lực chiến, tiên ngọc, thư, luyện đan vì chưa có thật. Thử: `bo-ve/thu_sanh.js`.

**Menu bốn thẻ, 28/12, đã vào game, chờ Khang xem:** `choi/nhan-vat.js`, hình món đồ là 55 hình Gemini giao (PR #32, kiểm đạt; hình ở `bo-ve/hinh-do/`), ghép bằng `bo-ve/ve_icon_do.py`. 37 hình đã thay bằng bản Gemini vẽ lại kiểu tiên hiệp (PR #33), chờ Khang xem trong menu. Túi đồ (xem, uống thuốc), Trang bị (7 ô và ô phù, mới có áo), Chỉ số, Công pháp (đổi chiêu như cũ). **Nút huỷ chiêu** Khang báo kéo là huỷ: đã dời cách mọi nút chiêu trên 100 điểm, kéo ngắm 40 đến 95 điểm mọi hướng đều ra chiêu. Thử cả hai: `bo-ve/thu_menu.js`. 

**Sửa map xong phải chạy `node bo-ve/thu_duong.js`** (Khang dặn 28/12 kiểm tra các map khi làm): kiểm chỗ tới sau khi qua cửa, đường tới mọi cửa, người, điểm bấm, và lối hẹp mới, cho cả năm khu, khoảng 20 giây.

**Ba lỗi Khang báo tối 28/12, đã sửa, chờ Khang thử:** ô đang chọn trong Túi đồ, Trang bị giờ sáng viền; xe chở bao ở Ruộng dời lên bãi cỏ; từ Thành sang Ruộng ra đúng đầu cầu (trước đó xe đè lên chỗ tới nên bị đưa về giữa map).

**Màn Bản đồ trong game, 28/12, đã vào game, chờ Khang chơi thử:** chạm mini map (phím M) mở bản đồ ba tầng: khu, Trung Châu, thiên hạ. Chọn nơi hoặc người rồi bấm Đi tới thì tự đi, qua cả khu khác. Mã ở `choi/ban-do/`, gốc ở `giao-dien/nhiem-vu`. Truyền tống trận chưa duyệt luật nên chưa đưa vào; lời tả các nơi là bản thử. Vẽ lại khu mà đổi cỡ thì sửa `co` trong `choi/ban-do/du-lieu.js`.

**Cài đặt trong game, 28/12, đã vào game, chờ Khang chơi thử:** nút bánh răng cạnh Công pháp (phím O), `choi/cai-dat.js`: âm lượng nhạc và tiếng, nhẹ máy 30 khung hình, rung màn, số khung hình, cần theo ngón hoặc đứng yên, cỡ nút, độ rõ nút, lưu ngay, về Màn chính, chơi lại từ đầu. **Chưa có** như bản vẽ: kéo nút đổi chỗ, đổi bên tay trái, giảm chớp, tắt tự nhắm. Khang bảo không cần tài khoản, mã lưu. Thử cả hai: `bo-ve/thu_ban_do.js`.

**Ba lỗi ChatGPT báo ở đợt kiểm 2, 28/12, đã sửa, chờ ChatGPT kiểm lại** (`kiem-thu/dot-2.md`, PR #35): mở truyện ở hai thẻ thì thẻ cũ khoá hẳn màn, có nút Chơi tiếp ở đây; mọi chỗ đổi ví, túi, bản lưu đều hỏi `Truyen.giu()` trước; ví ghi được mà túi không ghi được thì hoàn lại cả hai; thẻ cũ không xoá được truyện; nút trong Cài đặt rộng ít nhất 64 px. Sửa thêm hai chỗ cùng loại: sảnh mở sẵn không ghi đè truyện vừa tạo ở thẻ khác; mua rượu rồi thoát giữa chừng không phải trả lần hai. Thử: `bo-ve/thu_dot_2.js`. Chơi lại từ đầu thì xoá luôn linh thạch, danh tiếng, cống hiến (Khang chốt 29/12).

**Bản thử góc nhìn, 29/12, chờ Khang chơi thử:** Khang duyệt hướng đổi góc nhìn, thử ở Vãn Hòa thôn và Ruộng bậc thang trước, giữ bản cũ để so. Bật ở Cài đặt, Hình ảnh, Góc nhìn: Thử mới (mặc định vẫn là Cũ). Đã có: máy quay nhìn trước theo hướng đi, gặp trùm thì nhìn vào giữa người và trùm; Xuyên Vân Kiếm dồn chớp mạnh nhất vào lúc trúng, giờ và sát thương giữ nguyên. **Cụm giếng đã vẽ lại** (Khang giao 29/12, không dùng hình PR #36): giếng thấp, mái nhỏ, miệng rộng thấy nước, bốn ghế đá thấp và rộng mặt, vẫn có chân; chỗ chặn chân, nền, nhân vật giữ y cũ; bật tắt là đổi ngay. Ảnh so sánh `docs/tiep-tuc/goc-nhin/gieng-cu-moi.png`, vẽ bằng `lang/ma-ve/gieng_moi.py`, thử `bo-ve/thu_gieng_moi.js`. Mini map và màn Bản đồ còn in giếng cũ. Khang thấy thay đổi còn quá nhẹ nên có thêm hai ảnh mẫu tĩnh, chưa vào game: `docs/tiep-tuc/goc-nhin/mau-goc-nhin-abc.png` (A đang dùng, B vẫn chéo chúc 40 độ, C nhìn thẳng chúc 45 độ), vẽ bằng `bo-ve/mau_goc_nhin.py`. **Chờ Khang chọn A, B hay C** rồi mới vẽ tiếp. Chốt cho bản thử: giữ cách chiếu mặt đất 2:1. Còn vướng: đứng sát mép phải bãi đất của Đương Khang thì nút tuyệt kỹ che chân người, bản cũ cũng vậy. Thử: `bo-ve/thu_goc_nhin.js`.

**Năm lỗi ChatGPT báo ở đợt kiểm 1 (PR #34), đã sửa 28/12, chờ ChatGPT kiểm lại:** hai thẻ ghi đè ví và túi; mất 2 thuốc từ rương ẩn; nút nói chuyện che khung nhiệm vụ; dừng được trong chỗ chặn; chạm lệch thì uống nhầm đan. Mở truyện ở thẻ thứ hai thì thẻ cũ thôi lưu và báo ra. Thử: `bo-ve/thu_dot_1.js`, khoảng 30 giây.

**Map Trung Châu chỉ còn Nhân tộc, 28/12, Khang chốt, đã vào game:** năm người tộc khác ở Thanh Hà thành đổi thành người Nhân tộc (`choi/dan-thanh.js`, lời là bản thử). Sáu NPC tộc khác chờ tới khi có vùng của họ. Đám khách đi lại ở sảnh (còn hồ ly, long tộc, cự nhân) sẽ đổi, nhưng **Khang bảo khoan làm**: đợi tài liệu đề xuất mới về cách các tộc đối xử, qua lại với nhau, tham khảo từ truyện, rồi mới làm sảnh, map và cốt truyện theo đó. Khang định cho **Ma tộc một map cốt truyện riêng**, chưa chốt chi tiết. Hiện người chơi Ma tộc vẫn bắt đầu ở Vãn Hòa thôn. Quái tinh anh cũng đợi Khang báo.

**Người chơi chỉ còn Nhân tộc, Ma tộc, 28/12, Khang chốt, đã vào game:** danh sách ở `TOC_CHOI` trong `giao-dien/tao-nhan-vat/trang/cau.js` và `map/trung-chau/choi/tao/tao.js`. Ai đang chơi dở bằng tộc khác thì được mời tạo lại người, giữ nguyên truyện. Hình tộc khác vẫn trong kho cho NPC; lời theo 12 tộc vẫn trong kịch bản, chờ sửa thành lời NPC. Thử: `bo-ve/thu_toc.js`. **Tiếp:** NPC các tộc ở vùng của tộc mình, có việc hằng ngày và truyện ẩn, [bản thử chờ Khang duyệt](../cot-truyen/npc-cac-toc.md). Vùng Yêu tộc, Long tộc: để sau.

**Xếp lại nút và thẻ Công pháp, bản thử 1, 28/12, chờ Khang xem:** theo hai ảnh Khang gửi, chỉ học cách xếp ([bảng tả ảnh ở nhánh phiên giao việc](https://github.com/khang214204-design/TTPvP-pixel/blob/claude/beautiful-davinci-ycsn9u/docs/tiep-tuc/kiem-bo-cuc-nut-va-cong-phap.md)). Ngoài map: hàng menu bốn nút có chữ ở phải trên, việc đang theo ngay dưới; nút đánh ở góc, vòng trong ba chiêu và tuyệt kỹ, vòng ngoài né, khiên, pháp bảo, phù, hàng trên là thuốc và đan. Thẻ Công pháp: ba thẻ con Công pháp, Tâm pháp (khoá, chưa có nội dung duyệt), Chung; mô tả bên trái, cây chiêu theo tầng bên phải, bấm Ô 1, 2, 3 để mang; trong truyện chiêu chưa học thì khoá. Tầng của từng cuốn lấy từ màn Tông môn (`bo-ve/xuat_tang_sach.js`). **Chưa có:** hai nhánh ở Tiểu thành.

**Tiệm ở Thanh Hà thành, 28/12, đã vào game, chờ Khang chơi thử:** `choi/do.js` (bảng món, giá, công dụng, nút đan, phù, pháp bảo). Người bán hàng rong bán đan, phù, đồ mặc; Thợ rèn bán vũ khí, nhẫn, Càn Khôn Quyển; cả hai mua da, nanh. Thử: `bo-ve/thu_tiem.js`. **Số Claude tự đặt, chờ Khang chơi rồi chỉnh:** mức tăng từng món, sức phù, phần bớt giá theo danh tiếng (3, 6, 10, 15%), tên phù và tên món, đan độc mất 2 khí huyết mỗi giây trong 15 giây. **Chưa có:** mặc mũ, quần, giày, vũ khí thì hình người chưa đổi (chưa vẽ đồ rời). Nhện hang cắn trúng thì trúng độc 6 giây, mỗi giây mất 2 khí huyết, độc không giết người; Thanh Lộ Tán giải được. **Tiếp theo:** tinh anh rơi yêu đan.

**Đài thu đồ và truyện Thanh Hà thành, 28/12, đã vào game, chờ Khang chơi thử:** từ cổng thành, hỏi ba người, chạm bia chọn linh căn, xem múa thử chiêu, vào một trong bốn phái đã có bộ chiêu, xem sổ kho nửa đêm, đánh hai hộ vệ, trình hộp gỗ cho Trưởng lão. Lời ở `choi/truyen/kich-ban-thanh.js`, hiệu ứng năm hành ở `LINH_CAN` trong `chieu/bo-chieu.js`. Thử: `bo-ve/thu_thanh.js [địa chỉ] [tộc] [tuổi] [giới] [phái] [hành 0-4] [ruou | say] [0 | 1]`. **Claude tự chọn, chờ Khang chỉnh:** chiêu đầu mỗi phái (Xuyên Vân Kiếm, Đan Hỏa, Chữ Trảm, Ngũ Hành Bạo Phá), số của hiệu ứng năm hành, giá vò rượu 5 linh thạch, máu và đòn của gã say, hộ vệ. **Còn thiếu:** Vu tộc chạm tổ linh (tài liệu chưa có cảnh, giờ chạm bia như các tộc khác); lời riêng của người bốn phái; vũ khí đúc nanh, chuông Đương Khang mới là vật giữ, chưa có tác dụng; gã say chưa có bộ hình đấm tay không.

**Khang dặn trước đó: "Các map khoan hãy thêm vô, đợi làm từng map hoàn chỉnh trước rồi làm tiếp".** Không vẽ map mới, kể cả map nhỏ tách riêng (Kiếm trủng, Chính điện), tới khi năm map đang có đều xong. Làm từng map một.

Một map gọi là xong khi: cảnh đủ chi tiết và có nét riêng; chỗ nào nhìn như đi được thì đi được; có người, lời thoại, việc để làm; đoạn truyện của khu đó chạy được; nhẹ máy; Khang chơi thử nói ổn.

Khang 28/12: gác Kiếm tông, làm ba map đầu trước. Claude hiểu ba map đầu là Làng, Ruộng, Hang. Thứ tự:

| Map | Đã có | Còn thiếu |
|---|---|---|
| 1. Làng | Cảnh (28/12 thêm suối, cầu, miếu thổ địa, nhà kho, ruộng rau, đống rơm), lối đi bộ lên hang, truyện chương 1, 8 người dân, 5 việc nhờ. Thử: `bo-ve/thu_lang.js` | Khang chơi thử; Khang duyệt lời dân làng ở `choi/dan-lang.js` |
| 2. Ruộng bậc thang | Cảnh (28/12 thêm hai chòi canh, bù nhìn, đống rơm, xe, nông cụ, trâu, vịt), truyện chương 1, 7 người làm ruộng, 5 việc nhờ. Trong truyện, mọi người lánh đi tới khi hết heo rừng | Khang chơi thử; Khang duyệt lời ở `choi/dan-ruong.js` |
| 3. Hang linh thạch | Cảnh (28/12 lấp hết mảng đen: tảng đá, mạch linh thạch, sông ngầm, thạch nhũ, lán thợ mỏ, đèn), quái, 5 người, 4 việc nhờ, đá rơi ở ngách tối, vách nứt đánh ba lần thì chui vào chỗ có rương ẩn. Thử: `bo-ve/thu_hang.js` | Khang chơi thử; Khang duyệt lời ở `choi/dan-hang.js`, thưởng rương ẩn (10 linh thạch, 2 thuốc), sát thương đá rơi (8 máu) |
| 4. Thanh Hà thành | Cảnh dày nhất, 16 người, 5 việc | Bảng màu phồn hoa; Khang chơi thử truyện, đài thu đồ, tiệm |
| 5. Kiếm tông (tạm gác) | Cảnh bản 3, 8 người, 8 việc mỗi ngày, ba thanh kiếm chạm được | Khang chơi thử; đấu kiếm linh (đoạn Sơn môn của truyện) |

Xong năm map mới làm: Đạo môn, Nho môn, Phường thị biên, Hẻm Phong Ấn (đủ ảnh mẫu; lời 16 người đã có ở `docs/tiep-tuc/kiem-chatgpt-loi-nguoi.md`, nhánh `claude/beautiful-davinci-ycsn9u`), rồi map nhỏ Kiếm trủng.

**Giao diện (Khang duyệt 28/12):** đã thu nhỏ nút, mini map, thanh máu, khung việc theo số đo trong `kiem-tai-lieu-41-trang.md` (nhánh phiên giao việc); vùng chạm vẫn từ 44 px, chữ từ 12 px, thử bằng `bo-ve/thu_giao_dien.js`. Tiếp theo: mỗi khu thêm một tinh anh rơi yêu đan; bỏ rèn gia cố, chỉ giữ đúc nanh Đương Khang theo truyện. Linh thạch quái rơi đã vào ví; quái trở lại sau một ngày trong game (24 phút), lúc chạy truyện vẫn 45 giây; thử bằng `bo-ve/thu_quai_roi.js`.

Việc không thuộc map, làm xen khi map cần tới: thuần thục năm mức, đột phá Trúc Cơ; Túi đồ và tiệm theo [số tài nguyên đã duyệt](../he-thong-ngoai-tran.md#tài-nguyên); chiêu Khí tông, Ngự thú tông, `dot-2/`, `dot-3/`, `dot-4/` (PR #29, #30, #31; ghi chú ghép ở các tệp `kiem-gemini-dot-*.md`, nhánh phiên giao việc); Đạo môn đủ 28 cuốn. Danh sách gốc: [việc còn thiếu](kiem-viec-con-thieu.md).

## Đang chờ Khang trả lời

| Câu hỏi | Xem ở đâu |
|---|---|
| Chơi truyện từ Màn chính tới hết Thanh Hà thành: thấy sao; vài câu Claude tự đổi cách xưng hô theo tuổi (xem mục Cốt truyện) | trang đi thử, mở ra là Màn chính |
| Đánh thử quái đào đá, nhện hang | trang đi thử, trong hang |
| Đánh thử trùm Đương Khang | trang đi thử, bãi trên cùng của Ruộng |
| Đòn đánh hai chặng của Khương Bách Niên | `nhan-vat/khuong-bach-nien/`, clip `sao-luu/nhan-vat-tuy-bien/khuong-bach-nien-danh.mp4` |
| Cảm giác đánh thường kiểu mới trên trang đi thử | sân tập ở Làng |
| Né và Đỡ: Khang nói "Đúng hướng, sửa vài chỗ", chưa nói chỗ nào | sân tập ở Làng |
| Hồ lô bản người ngồi; đài sen có ngồi luôn không | clip `sao-luu/nhan-vat-tuy-bien/ho-lo-ngoi.mp4` |
| Đan tông đủ 28 cuốn: đánh thấy sao (6 cuốn đầu Khang nói tạm chưa cần chỉnh) | trang đi thử, sân tập ở Làng; bảng Công pháp, nút Đổi chiêu |
| Làng bản đầy đủ: cảnh rìa làng, 8 người dân và lời của họ, lối lên hang; xem toàn cảnh còn lag không | trang đi thử, khu Làng |
| Ruộng bậc thang bản đầy đủ: cảnh, 7 người làm ruộng và lời của họ | trang đi thử, khu Ruộng |
| Hang linh thạch bản đầy đủ: cảnh, 5 người và lời của họ, đá rơi, rương ẩn; còn lag không | trang đi thử, khu Hang |
| Làng và Ruộng đổi sang màu trầm mộc mạc theo ảnh mẫu mới: đúng ý chưa | trang đi thử |
| Giao diện thu nhỏ: vừa tay, dễ đọc chưa | trang đi thử |
| Map Kiếm tông bản 3, nét màu của Làng, cảnh riêng của núi kiếm: đúng ý chưa, còn lag không | trang đi thử, bảng Thử có nút sang khu; hoặc đi qua cổng bắc Thanh Hà thành |
| Kiếm tông: 16 câu nhờ việc, cảm ơn và 5 mẩu trò chuyện Claude tự viết, được chưa | trang đi thử, `map/trung-chau/choi/dan-kiem.js` |
| Kiếm tông đủ 28 cuốn: đánh thấy sao | trang đi thử, sân tập ở Làng; bảng Công pháp, nút Đổi chiêu |
| Khiên và né theo cảnh giới: đánh thấy sao | trang đi thử, nút Thử, ba nút Phàm nhân, Luyện Khí, Trúc Cơ |
| Nho môn đủ 28 cuốn: đánh thấy sao | trang đi thử, sân tập ở Làng; bảng Công pháp, nút Đổi chiêu |
| 7 tiếng động và 8 bài nhạc của ChatGPT: nghe được không, bài nào đổi | trang đi thử, nút Thử, Nghe từng bài |
| Tự nhắm khi ở gần: đúng ý chưa | trang đi thử, sân tập ở Làng |
| Màn Tông môn bản thử 3, theo luật lần 3 | [trang thử](https://claude.ai/artifact/BXQk9BXaYtT2Sa4bNYNGYH) |
| Màn Đồng hành bản thử 2: ba ý vừa thêm đúng ý chưa | [trang thử](https://claude.ai/artifact/AVB83UH8NX136DCUxEc52h) |
| Màn Bản đồ bản thử 1, kèm luật truyền tống | `giao-dien/nhiem-vu/trang/` |
| Truyện rẽ đường sớm, ở giữa hay muộn; ai là người đứng sau | [rẽ sớm](../cot-truyen/re-duong-som.md), [toàn truyện](../cot-truyen/toan-truyen.md) |
| Cách trùm xuất hiện | [tài liệu](../cot-truyen/trum-xuat-hien.md) |

Bay ba mức đã duyệt luật, đã lên trang 12:18, Khang chưa nói chơi thử thấy sao.


## Từng phần

### Map (`map/`)
- **Đã duyệt:** sơ đồ 9 vùng, 69 khu; bố cục 9 khu Trung Châu; cả map cốt truyện góc chéo (ô thoi 2:1), trận 1v1 góc thẳng; cảnh vẽ bằng mã theo ảnh mẫu; bốn buổi trong ngày; khu Làng (Vãn Hòa thôn); Thành lớn (Thanh Hà thành); mini map và nút.
- **Chờ:** Ruộng bậc thang, Hang linh thạch.
- **Chưa làm:** 4 khu còn lại của Trung Châu là Đạo môn, Nho môn, Phường thị biên, Hẻm Phong Ấn (mặt bằng ở `map/trung-chau/mat-bang-9-khu-1.png`); 8 vùng khác; thêm nhiều NPC cho map sống như thế giới mở (Khang dặn làm về sau, xem [đề xuất](de-xuat-cho-duyet.md#map-đông-npc-như-thế-giới-mở)); núi để bay qua.
- **Khang nói "tạm ổn" 27/12:** người qua đường ở Thanh Hà thành: 16 người đi lại theo buổi, trò chuyện, chào, nhờ việc (dấu ? rồi dấu !). Mã `choi/dan.js`, dữ liệu `choi/dan-thanh.js`, vẽ hình `bo-ve/xuat_dan.js`, thử `bo-ve/thu_dan.js`. Chưa thử trên điện thoại thật; giúp xong được 3 linh thạch, 5 danh tiếng (`choi/danh-tieng.js`, nhớ trong máy). Số điểm, tên năm mức danh tiếng chờ duyệt; giảm giá theo mức làm khi có cửa hàng.
- **Luật nét chung (Khang dặn 28/12):** mọi map giữ cùng kiểu nét pixel và góc chéo, nhưng **mỗi khu một bảng màu riêng** (thôn mộc mạc, thành thị phồn hoa, tiên môn thanh thoát, cấm địa u ám; Làng, Ruộng đã đổi theo ảnh `anh-goc/ngay-them.webp`; Hang giữ màu tối, linh thạch và đèn soi sáng) và **mỗi nơi có nét riêng** về cây, đá, công trình, địa hình; không bê nguyên cảnh của Làng sang. Ví dụ Kiếm tông: rừng tùng, vách núi đá, kiếm cắm, dải mây. Quanh lối đi để cỏ trống, cây gom ở rìa cho khỏi rối. Không phủ sương mờ lớn trôi động, vì nặng máy.
- **Kiếm tông bản 3, chờ Khang duyệt:** góc chéo, lên từ cổng bắc Thanh Hà thành; mã ở `map/trung-chau/kiem-tong/ma-ve/`, thử `bo-ve/thu_kiem.js`. 8 người đi lại theo buổi, lời chào Khang đã duyệt; mỗi người nhờ một việc mỗi ngày, được 3 linh thạch, 5 cống hiến; chạm ba thanh kiếm thì kiếm nói. Dữ liệu `choi/dan-kiem.js`, hình đồ nhặt `bo-ve/xuat_do_nhat.py`, thử `bo-ve/thu_viec_ngay.js` và `bo-ve/thu_dan.js <thư mục ảnh> kiem`. Chưa vào được trong nhà.
- **Đạo môn, Nho môn, Phường thị biên:** đã có ảnh mẫu ChatGPT (hai phái là bản vẽ lại), ở `map/trung-chau/<khu>/anh-goc/ngay.webp`, chưa vẽ map. Gác lại tới khi năm map đang có đều xong (Khang đổi thứ tự 28/12).

### Nhân vật, NPC, quái (`nhan-vat/`)
- **Đã duyệt:** ba nhân vật mẫu; 12 tộc, 21 kiểu tóc, 25 áo, chân dung vẽ bằng mã; NPC dùng tranh Gemini của Khang; người tự tạo đi trên map; 10 NPC, nhân vật chương 1; bốn quái; đòn đánh của hộ vệ, sư huynh, kiếm linh, Đương Khang; phi kiếm với ba kiểu gọi; danh sách vật bay 16 phái.
- **Chờ:** đòn đánh Khương Bách Niên; hồ lô ngồi. Khang chưa nói riêng về cuộn tranh và đài sen.
- **Chưa làm:** 12 vật bay còn lại; động tác đánh của 12 phái; bản huyễn ảnh của trùm; mũ, quần, giày rời; trâm xương lơ lửng khi tóc không búi.

### Chiêu, quái tự đánh, trùm (`chieu/`)
- **Vật lý bản thử 1** (`map/trung-chau/choi/vat-ly.js`): chiêu càng mạnh thì đất, đồ, cây hư càng nặng rồi tự liền. Đánh thường 1, chiêu 2, chiêu hồi từ 7 giây 3, tuyệt kỹ 5; trùm và heo húc cũng làm vỡ đồ. Vết đất sống 10, 20, 45 giây; bụi cây, đồ nhỏ khoảng 20 đến 35; cây, đá lớn khoảng 45. Nhà, giếng, đèn chỉ rung. Có người đứng lên thì chờ. Số giây là số thử, **chờ Khang chơi rồi chốt**. Bài thử: `bo-ve/thu_vat_ly.js`. Lúc online, đồ vỡ phải do máy chủ giữ.
- **Gói đợt 1 của Gemini** (`dot-1/`): đã ghép Nho môn đủ 28 cuốn (`chieu/nho-mon.js`). Còn Khí tông, Ngự thú tông chưa ghép (cần linh thú có máu, pháp bảo bay về); lúc ghép chồng `dot-1-sua/sua.json` lên `dot-1/` theo id. Xem [bản kiểm](kiem-gemini-dot-1.md).
- **Gói đợt 2 của Gemini** (`dot-2/`): đã giao ở PR #29, [kiểm đạt](kiem-gemini-dot-2.md), chưa ghép.
- **Gói kỹ năng v2, xong bước 1 và 2 của [kế hoạch](ke-hoach-ky-nang-v2.md):** số liệu đọc từ `tu-tien-skills/data/`; ba chiêu Kiếm tông đánh được. Sửa gói xong chạy `node chieu/ma-ve/xuat_ky_nang.mjs`, thử bằng `map/trung-chau/bo-ve/thu_ky_nang.js`. Khang nói "Đúng ý" 27/12 và báo lỗi không ra chiêu được nữa: do bấm tiếp Xuyên Vân Kiếm hơi trễ, đã sửa, thử bấm ngẫu nhiên bằng `bo-ve/thu_ket.js` không còn kẹt. Đạo môn, Đan tông đã ghép (mỗi phái bốn chiêu, thử bằng `bo-ve/thu_phai_moi.js`; hình người đánh Đạo môn làm bằng `nhan-vat/ma-ve/xuat_phai_moi.py`, chưa có bản đánh thường mượt). Việc kế: [bộ sách](bo-sach-moi-phai.md) đã duyệt; Đan tông đủ 28 cuốn, tự phối được (thử `bo-ve/thu_tu_phoi.js`). Kế tiếp: Kiếm tông, Đạo môn đủ sách. Gemini làm 3 phái đợt 1 theo prompt mới.
- **Đã duyệt:** kiểu hiệu ứng; đánh thường mượt; bộ nút; heo rừng, heo lớn.
- **Bấm lần hai (Xuyên Vân Kiếm, Liên Hỏa):** nút sáng kèm vòng vàng cạn dần; Xuyên Vân chờ 2,5 giây (trước 0,65), trong lúc chờ vẫn đánh, né được. Thử `bo-ve/thu_bam_tiep.js`.
- **Chống màn đen** (Khang báo hết lỗi 28/12)**:** hình vỡ và vết đất vẽ bằng bộ nhớ thường; máy hết bộ nhớ hình thì trang tự mở lại đúng chỗ đang đứng; một khung lỗi không làm đứng game. Vật che người tắt hẳn, không làm mờ. Thử `bo-ve/thu_mat_hinh.js`.
- **Tự nhắm:** chạm là chiêu bay tới kẻ có vòng vàng dưới chân; có địch trong 4 ô thì ngón tay trượt tới 34 px vẫn tính là chạm; kéo gần đúng thì hút vào địch. Thử `bo-ve/thu_nham.js`.
- **Âm thanh** (`map/trung-chau/choi/am-thanh.js`, tệp gốc ở `am-thanh/`): nhạc theo khu, nhạc đánh quái, đánh trùm; 5 loại tiếng động. Còn thiếu tiếng né, vung hụt, bước chân, chiêu các phái khác, tiếng nền: chờ Khang nghe đợt đầu rồi ChatGPT làm tiếp. Thử `bo-ve/thu_am.js`.
- **Đủ 28 cuốn:** Đan tông, Kiếm tông, Nho môn ([danh sách](bo-sach-moi-phai.md)); thử `bo-ve/thu_tu_phoi.js`, `bo-ve/thu_kiem_tong.js`, `bo-ve/thu_nho_mon.js`.
- **Cảnh giới khoá né và khiên:** Phàm nhân bước tránh, Luyện Khí thân pháp và Linh Khí Tráo, Trúc Cơ độn thuật và Hộ Thể Linh Quang. Kiếm tông có kiếm khí bay khỏi lưỡi. Đã gỡ hư chiêu và các tên võ hiệp trên giấy.
- **Có bản chạy, chờ chơi thử:** 12 chiêu của Kiếm tông, Đan tông, Nho môn; né, phản kích, đỡ; quái đào đá, nhện hang; Đương Khang. Số sát thương và hồi chiêu là số tạm. Bản chiêu đầu Khang nói "còn skill sẽ sửa sau", chưa nói sửa gì.
- **Chưa làm:** 12 phái còn lại; hai nhánh cho mỗi chiêu; chín đạo sét, vòng khí đột phá; Đốt Mạch dùng được trong Lịch Luyện; trận Khương Bách Niên; 12 chiêu, né, đỡ theo kiểu mượt.

### Cốt truyện (`docs/cot-truyen/`)
- **Đã duyệt:** chương 1 trọn vẹn, kể cả lời theo 12 tộc và 4 tuổi; tên Khương Bách Niên, Lục Tiểu Mãn, Tô Vân Nương, Chu Thủ Điền; giọng tu tiên, câu ngắn; trùm truyện hồi sinh thành huyễn ảnh để đánh lại.
- **Chờ:** hướng toàn truyện, cách rẽ nhánh, cách trùm xuất hiện.
- **Chạy trên map, chờ Khang chơi thử:** đoạn Làng, Ruộng, Thanh Hà thành, đủ lời theo 12 tộc, 4 tuổi. Máy chạy `map/trung-chau/choi/truyen/truyen.js`, lời ở `kich-ban-lang.js`, `kich-ban-ruong.js`, `kich-ban-thanh.js`, bảng việc `nhiem-vu.js`, vào game `choi/cong.js`. Thử: `bo-ve/thu_truyen.js [địa chỉ] [tộc] [tuổi] [giới] [doc] [lang | ruong]`.
- **Claude tự đổi, chờ Khang duyệt:** trung niên và lão niên thì Lục Tiểu Mãn, Tô Vân Nương đổi "ta, ngươi, nương" cho khớp bảng bốn tuổi ở cả những câu bảng không ghi; heo lớn đánh trước vườn thuốc vì chúng chắn lối lên.
- **Chưa làm:** đoạn Sơn môn, Kết; dàn ý chương 2.

### Giao diện (`giao-dien/`)
- **Đã nối thành một game:** Màn chính, Tạo nhân vật, map, Hội thoại, Nhiệm vụ. Sửa màn gốc ở `giao-dien/` rồi chạy `map/trung-chau/bo-ve/chep_man.sh`. Địa chỉ thêm `#lang` thì vào thẳng bản đi thử.
- **Đã duyệt:** Màn chính bản 5 (đang thay bằng bản 6), Tạo nhân vật (cách bày), Hội thoại, Nhiệm vụ, mini map, nút.
- **Đã duyệt 27/12:** Hội thoại với nét mặt đứng yên.
- **Chờ:** Đồng hành bản thử 2 (thêm việc riêng, dấu hỏi nhờ giúp, quà đáp lễ); Bản đồ. Người chơi hiện dùng chung một hình cho nét lo và nét buồn.
- **Có bản thử:** Tông môn bản 3 (`tong-mon/`) theo [luật lần 3](phai-choi-va-phai-npc.md): chức việc, luyện chiêu, ba tầng sách, bốn bậc, bổng lộc; chưa nối với map và bộ chiêu thật, chờ Khang xem; Thông tin nhân vật mục Công pháp, đã nằm trên map (`map/trung-chau/choi/nhan-vat.js`, thử `bo-ve/thu_nhan_vat.js`).
- **Chưa làm:** đồng hành vào trận thật trên map; Túi đồ. Khung 11 màn đầu tiên chỉ là bản vẽ.

### Hệ thống tu luyện (`docs/he-thong-*.md`)
- **Đã duyệt 28/12:** trang bị bảy ô, không nâng phẩm, sáu loại đan, ô phù riêng. Đã vào game ở `choi/do.js`.
- **Đã duyệt trên giấy:** PvP bằng chỉ số; ba loại kỹ năng; trang bị chung và trấn phái; linh căn tự chọn một hành ở đài thu đồ; học chiêu và thuần thục năm mức; quái và đồ rơi; đột phá Trúc Cơ ba mức; bí pháp, thiên kiếp có ở cả hai phần; bay ba mức tốn linh lực.
- **Đã vào game:** bay ba mức, một phần quái và đồ rơi, trang bị, đan, phù, linh căn chọn ở đài thu đồ (mới có trong truyện). Còn lại **chưa vào game**: thuần thục, đột phá, tâm pháp, luyện đan, trận pháp, thể chất, xuất thân, ngồi thiền.

### Trận 1v1 (`game/`)
Tạm dừng. Xem [game/README.md](../../game/README.md).

## Lag trên điện thoại
Clip Khang quay 28/12 ở Kiếm tông: đi bộ khoảng 30 hình mỗi giây; chạm map nhỏ xem cả khu còn 3 đến 5. Đã sửa ở `choi/canh.js` (`dungXa`): cả khu vẽ sẵn thành một tấm cỡ nửa lúc vào khu, nhanh hơn khoảng 5 lần khi đo trên máy tính, mọi map đều được hưởng. Chờ Khang thử lại trên điện thoại. Khi thêm đồ vào map, đo cả lúc đi, lúc đánh, lúc xem toàn cảnh.

## Chưa kiểm được
Chưa trang nào thử trên điện thoại thật, mới giả lập trong trình duyệt máy tính. Khang từng báo giật hình khi đi (27/12 07:45), đã sửa; trong bảng Thử có dòng đo khung hình để chụp lại nếu còn giật.

## Đã bỏ, đừng làm lại
- Bản 1v1 đầu tiên, trận nhìn ngang, thiết kế thế giới bản 1, kịch bản đầu gồm hướng "Tỉnh dậy thành phản diện" (25/12).
- Toàn bộ nhạc cũ (25/12). Nhạc nền mới giao ChatGPT làm (Khang đổi ý 27/12, 22:58). Đã gắn vào trang đi thử; trận 1v1 cũ vẫn dùng tiếng tổng hợp.
- Kiểu vẽ nhân vật đầu to hơn. Lấy sẵn ba nhân vật mẫu làm nhân vật chơi.
- Trùm gấu Hắc Ngao: vẽ khi Khang chưa yêu cầu, gác lại.
- Dán ảnh Gemini thẳng vào map. Cảnh Làng và Ruộng góc thẳng.
