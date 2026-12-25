// Lời thoại và sắp xếp của phần khởi đầu theo tộc, và phần thí luyện theo kiểu tu.
// Người nói: 'me' là người chơi, '' là lời kể, còn lại là khoá trong bảng NPC.
const BOSS = (id, name, special, pal) => ({ id, name, hp: 1170, r: 22, speed: 1.15, heavy: true, pal, mod: { skill: .8 }, moves: ['b1', 'b2', 'b3', 'b4', special] });

export const ORIGINS = {
  nhan: {
    boss: BOSS('traiChu', 'Trại chủ Hắc Phong', 'bAxe', 'tho'), start: [-150, 110], about: 'Một ngôi làng nhỏ, một món nợ cũ và một thanh rìu to bằng cánh cửa.',
    intro: ['Vân Khê Thôn, mùa hoa rụng. Sáng nay chó trong làng không sủa.'],
    goal: 'Hỏi chuyện dân làng',
    npcs: [
      { key: 'truongThon', x: 30, y: -120, lines: [['truongThon', 'Người trẻ tuổi, đi được thì đi ngay đi. Trại Hắc Phong đòi nộp lương lần thứ ba trong tháng này rồi.'], ['me', 'Nộp rồi thì họ có thôi không?'], ['truongThon', 'Lần nào họ cũng bảo là lần cuối.']] },
      { key: 'aNiem', x: -110, y: -40, lines: [['aNiem', 'Hôm qua ông mình giấu một thứ dưới giếng. Mình không nói cho ai đâu nha.'], ['me', 'Vừa nói cho ta rồi đó.'], ['aNiem', 'Ừ ha.']] },
    ],
    thing: { x: 60, y: -178, h: 44, name: 'giếng', lines: [['', 'Dưới dây gàu buộc một túi vải. Trong túi là viên Tụ Khí Đan đã ngả màu.'], ['me', 'Đan dược của tu sĩ... Ông lão này từng là ai?']], gain: 'Nhặt được Tụ Khí Đan' },
    choice: { by: 'truongThon', ask: 'Bọn chúng tới đầu làng rồi! Kho lương chỉ còn chừng này. Giữ lại hay giao ra?', opts: ['Đưa dân làng trốn vào núi trước', 'Lấy lương thực làm mồi nhử'], reply: [[['truongThon', 'Được. Có người dẫn đường, đám trẻ con sẽ kịp chạy.']], [['truongThon', 'Cậy vào ngươi vậy. Mất kho này thì mùa đông khó sống.']]] },
    foe: { key: 'sonTac', lines: [['sonTac', 'Ồ, có đứa dám đứng lại. Bỏ vũ khí xuống, ta cho ngươi chạy trước mười bước.'], ['me', 'Ngươi giữ mười bước đó mà dùng.']] },
    bossIn: [['sonTac', 'Đại ca! Nó đánh đệ!'], ['boss', 'Một đứa oắt mà cũng làm rơi rìu của các ngươi?']], roar: ['boss', 'Tốt. Lâu rồi ta chưa dùng tới tay phải!'],
    end: [['truongThon', 'Đường kiếm đó không phải của người thường. Ta từng thấy một lần, trên núi, hồi còn trẻ.'], ['aNiem', 'Vậy là đi luôn hả? Có về không?'], ['me', 'Có. Khi nào đủ sức để không ai phải nộp lương nữa.']],
  },
  yeu: {
    boss: BOSS('khoiLoi', 'Khôi lỗi săn yêu', 'bBolt', 'go'), start: [-50, 130], about: 'Rừng trúc có người đặt bẫy. Trong bẫy là đồng loại của bạn.',
    intro: ['Rừng trúc đêm nay có mùi sắt. Đom đóm bay thấp, không con nào dám kêu.'],
    goal: 'Hỏi chuyện yêu trong rừng',
    npcs: [
      { key: 'lao', x: 70, y: -110, lines: [['lao', 'Ba đứa mất tích trong hai đêm. Thợ săn lấy yêu đan rồi bỏ lại cái xác cho kiến.'], ['me', 'Lão còn ngồi đây uống trà?'], ['lao', 'Chân lão gãy rồi, nhóc. Lão ngồi đây để ngửi xem chúng đi đường nào.']] },
      { key: 'tieuTho', x: -90, y: -70, lines: [['tieuTho', 'Đừng đạp chỗ đó! Có dây thép. Em mất cả buổi mới tìm ra bảy cái.'], ['me', 'Ngươi gỡ được không?'], ['tieuTho', 'Gỡ được. Nhưng tay em run quá.']] },
    ],
    thing: { x: 200, y: -112, h: 48, name: 'bia đá', lines: [['', 'Bia khắc: "Nơi đây yêu và người từng uống chung một dòng suối". Nửa sau bị ai đó đục mất.'], ['', 'Trong khe bia còn một giọt linh lộ chưa khô.']], gain: 'Uống linh lộ' },
    choice: { by: 'tieuTho', ask: 'Có tiếng bước chân. Mình gỡ hết bẫy cho mọi người chạy, hay để nguyên cho bọn họ tự dẫm?', opts: ['Gỡ bẫy, đưa mọi người đi', 'Xoay bẫy lại, đợi bọn họ'], reply: [[['tieuTho', 'Dạ. Em dẫn lão Miêu đi đường suối.']], [['tieuTho', 'Mắt người lúc nói câu đó... giống bọn họ lắm.']]] },
    foe: { key: 'thoSan', lines: [['thoSan', 'Yêu hoá hình tròn trịa thế này, yêu đan chắc đáng giá cả một toà nhà.'], ['me', 'Lại gần mà lấy.']] },
    bossIn: [['thoSan', 'Khụ... May mà ta có mang theo đồ chơi.'], ['', 'Dây cót kêu răng rắc sau rặng trúc. Một thứ cao hơn cả ngọn trúc non đứng dậy.']], roar: ['boss', 'MỤC TIÊU... CÒN... SỐNG.'],
    end: [['lao', 'Trong lõi con rối có dấu ấn của người đặt hàng. Không phải thợ săn thường đâu.'], ['tieuTho', 'Người đi tìm họ hả?'], ['me', 'Ta đi học cách để lần sau họ không dám vào rừng.']],
  },
  ma: {
    boss: BOSS('nguc', 'Dung Ngục Vệ', 'bLava', 'boss'), start: [-140, 120], about: 'Bạn tỉnh dậy trong ngục dung nham, không nhớ mình phạm tội gì.',
    intro: ['Xích Uyên. Ở đây người ta đếm ngày bằng số lần dung nham trào lên.', 'Hôm nay là lần thứ chín trăm. Xiềng trên tay bạn vừa đứt.'],
    goal: 'Tìm đường ra khỏi Xích Uyên',
    npcs: [
      { key: 'aCot', x: -60, y: -100, lines: [['aCot', 'Xiềng của ngươi tự đứt à? Của ta thì phải gặm.'], ['me', 'Ngươi bị giam vì tội gì?'], ['aCot', 'Vì hỏi câu đó. Hỏi ít thôi, ra tới cổng rồi tính.']] },
    ],
    thing: { x: 170, y: -140, h: 40, name: 'xác giáp', lines: [['', 'Bộ giáp rỗng, bên trong chỉ còn một viên huyết tinh đang đập như tim.'], ['me', 'Còn ấm.']], gain: 'Hấp thụ huyết tinh' },
    choice: { by: 'aCot', ask: 'Cổng chỉ mở đủ cho vài người. Dưới kia còn mười mấy đứa bị xích. Ngươi tính sao?', opts: ['Chặt xích cho tất cả', 'Lặng lẽ đi, bớt người bớt ồn'], reply: [[['aCot', 'Điên thật. Nhưng ta thích. Đi, chặt!']], [['aCot', 'Đúng kiểu người lớn lên ở đây.']]] },
    foe: { key: 'giamNguc', lines: [['giamNguc', 'Số chín trăm. Ai cho ngươi đứng thẳng lưng?'], ['me', 'Ta có tên. Đánh xong ta nói cho mà nhớ.']] },
    bossIn: [['giamNguc', 'Mở... mở cửa đáy! Thả nó ra!'], ['', 'Mặt đất phồng lên. Dung nham tự nặn thành hình người.']], roar: ['boss', 'TÙ... NHÂN... VỀ... CHỖ.'],
    end: [['aCot', 'Ngoài kia trời màu xanh thật à? Ta cứ tưởng họ nói xạo.'], ['me', 'Đi xem là biết.'], ['aCot', 'Mà rốt cuộc tên ngươi là gì?'], ['me', '{name}. Nhớ cho kỹ.']],
  },
  linh: {
    boss: BOSS('thach', 'Thạch Trấn Linh', 'bLine', 'linh'), start: [-140, 110], about: 'Linh trì đang cạn. Có kẻ đào mạch nước dưới chân bạn.',
    intro: ['Liên Hoa Linh Trì. Sen nở quanh năm, trừ năm nay.', 'Mực nước rút xuống một gang tay, và bạn thấy khó thở.'],
    goal: 'Hỏi vì sao linh trì cạn',
    npcs: [
      { key: 'coLien', x: 20, y: -130, lines: [['coLien', 'Linh mạch bị ai đó khoan một lỗ. Nước đi về đâu thì ta nghe không ra.'], ['me', 'Bịt lại được không?'], ['coLien', 'Được, nếu người đang khoan chịu dừng tay.']] },
      { key: 'tieuThach', x: -110, y: -50, lines: [['tieuThach', 'Bụng mình réo. Mình là đá mà, đá sao lại đói được.'], ['me', 'Vì đất dưới chân ngươi đang đói.']] },
    ],
    thing: { x: 185, y: -130, h: 48, name: 'tinh thể', lines: [['', 'Tinh thể ngân khẽ khi bạn chạm vào, rồi nhả ra chút linh khí nó đang giữ.'], ['', 'Ánh sáng bên trong nó tối đi một nửa.']], gain: 'Nhận linh khí tinh thể' },
    choice: { by: 'coLien', ask: 'Ta có thể nhường linh khí của mình cho ngươi, nhưng sen năm nay sẽ không nở nữa. Hoặc ngươi tự đi, còn ta giữ hồ.', opts: ['Người cứ giữ lấy hồ sen', 'Cho ta mượn, ta sẽ trả'], reply: [[['coLien', 'Vậy sen sẽ che lưng cho ngươi.']], [['coLien', 'Lời hứa của linh tộc nặng hơn đá. Nhớ đấy.']]] },
    foe: { key: 'thamLam', lines: [['thamLam', 'Hồ này không ai đứng tên, vậy là của ta. Linh thạch cũng vậy. Ngươi cũng vậy.'], ['me', 'Ngươi đứng lên lá sen của ta rồi.']] },
    bossIn: [['thamLam', 'Trấn Linh! Ta bỏ cả gia sản mua ngươi, làm việc đi chứ!'], ['', 'Khối đá trấn mạch nứt ra. Nó không nghe lệnh ai cả, nó chỉ đang đau.']], roar: ['boss', 'TRẢ... NƯỚC... CHO TA...'],
    end: [['coLien', 'Nước về rồi. Khối đá đó cũng từng là linh tộc, bị đục mất trí nhớ.'], ['tieuThach', 'Mình hết đói rồi!'], ['me', 'Còn bao nhiêu linh mạch bị khoan như vậy?'], ['coLien', 'Đi rồi sẽ đếm được. Mà đừng đi tay không.']],
  },
  quy: {
    boss: BOSS('dauTrau', 'Ngưu Diện Quỷ Sai', 'bWave', 'minh'), start: [-150, 90], about: 'Bạn đã chết, có tên trong sổ, và không muốn qua sông.',
    intro: ['Bờ Vong Xuyên. Ai cũng xếp hàng, không ai hỏi vì sao.', 'Tới lượt bạn thì đò đã đầy.'],
    goal: 'Hỏi chuyện bên bờ sông',
    npcs: [
      { key: 'baLai', x: 50, y: -150, lines: [['baLai', 'Lên đò phải trả một ký ức. Ngươi thì chẳng còn cái nào mà trả.'], ['me', 'Vậy ta ở lại.'], ['baLai', 'Người ở lại thì không có tên. Không có tên thì ai cũng bắt được.']] },
      { key: 'hon', x: -100, y: -60, lines: [['hon', 'Anh ơi, đường về nhà đi lối nào? Em đi mãi mà cứ thấy lại cái đèn này.'], ['me', 'Nhà em có gì?'], ['hon', 'Có tiếng mẹ gọi. Mà em quên mất mẹ gọi tên gì rồi.']] },
    ],
    thing: { x: 172, y: -148, h: 48, name: 'bia tên', lines: [['', 'Hàng ngàn cái tên khắc chồng lên nhau. Có một chỗ bị cạo đi, vừa bằng tên của bạn.'], ['me', '{name}... Ta nhớ ra rồi.']], gain: 'Nhớ lại tên mình' },
    choice: { by: 'hon', ask: 'Có người áo đen tới kìa. Anh giấu em được không? Hay mình đi trước đi, em chạy chậm lắm.', opts: ['Đứng sau lưng ta', 'Em chạy đi, ta đi đường khác'], reply: [[['hon', 'Dạ. Em nắm áo anh nha.']], [['hon', '...Dạ. Em quen rồi.']]] },
    foe: { key: 'cauHon', lines: [['cauHon', 'Hồn vô danh, trễ giờ qua sông ba canh. Theo ta về.'], ['me', 'Ta có tên. Sổ của các ngươi ghi thiếu thôi.']] },
    bossIn: [['cauHon', 'Chống lệnh. Mời quỷ sai.'], ['', 'Chuông đồng ngân lên. Mặt sông dạt ra hai bên cho một cái bóng có sừng bước tới.']], roar: ['boss', 'Sổ sinh tử không ghi sai bao giờ!'],
    end: [['baLai', 'Ba trăm năm ta mới thấy quỷ sai quỳ. Chèo ngược dòng thì ta không lấy tiền.'], ['hon', 'Mình về dương gian hả anh?'], ['me', 'Về. Ta tìm xem ai đã cạo tên ta khỏi bia.']],
  },
  long: {
    boss: BOSS('bangTuong', 'Băng Quan Tướng', 'bRing', 'bang'), start: [-150, 100], about: 'Ngủ ngàn năm dưới băng, tỉnh dậy vì có người đang cạy nắp quan tài.',
    intro: ['Hàn Long Tuyết Nguyên. Tuyết rơi trên xương của những con rồng cuối cùng.', 'Dưới lớp băng, có một nhịp tim đập lại.'],
    goal: 'Tìm hiểu vì sao mình tỉnh dậy',
    npcs: [
      { key: 'baoBang', x: 60, y: -130, lines: [['baoBang', 'Ngươi dậy sớm ba trăm năm. Ta chỉ còn là một tàn hồn, đừng bắt ta đỡ dậy.'], ['me', 'Những người khác đâu?'], ['baoBang', 'Ngươi đang đứng trên họ.']] },
      { key: 'thoTuyet', x: -100, y: -60, lines: [['thoTuyet', 'Có sừng... Trời đất, ông nội ta nói thật.'], ['me', 'Ai đục băng ở phía bắc?'], ['thoTuyet', 'Bọn trộm mộ. Ta bán cho chúng hai con lừa, giờ hối hận quá.']] },
    ],
    thing: { x: 196, y: -96, h: 48, name: 'băng tinh', lines: [['', 'Trong băng tinh có một chiếc vảy còn sáng. Nó tan vào lòng bàn tay bạn.'], ['me', 'Lạnh. Nhưng quen lắm.']], gain: 'Hoà vào long lân' },
    choice: { by: 'thoTuyet', ask: 'Bọn trộm còn một đứa nhỏ bị kẹt dưới hố băng. Nó cũng là trộm, mà nó mới mười tuổi. Cứu không?', opts: ['Kéo nó lên trước đã', 'Trộm mộ thì tự chịu'], reply: [[['thoTuyet', 'Tốt quá. Để ta giữ dây, ngươi phá băng.']], [['thoTuyet', 'Ừ... Băng ở đây lạnh thật, cả người lẫn đất.']]] },
    foe: { key: 'daoMo', lines: [['daoMo', 'Xác rồng biết đi. Bán nguyên con được giá hơn nhiều.'], ['me', 'Ngươi vừa giẫm lên mộ của bà ta.']] },
    bossIn: [['daoMo', 'Ta... ta không đục trúng ngươi, ta đục trúng cái quan tài bên cạnh!'], ['', 'Nắp quan tài băng trượt ra. Vị tướng canh mộ không còn phân biệt được trộm với chủ.']], roar: ['boss', 'KẺ NÀO... QUẤY GIẤC NGỦ CỦA CHÚA THƯỢNG...'],
    end: [['baoBang', 'Hắn canh cho ngươi ngàn năm. Để hắn nghỉ đi.'], ['me', 'Còn ngươi?'], ['baoBang', 'Ta đủ sức nói thêm một câu thôi: xuống núi đi, học lại cách đi bằng hai chân.']],
  },
};

export const TRIALS = {
  kiemTu: { by: 'kiemSu', greet: ['Mỗi thanh kiếm cắm ở đây từng có một người chủ. Đừng đá trúng.', 'Muốn vào Tùng Tuyết Kiếm Tông thì chỉ cần làm một việc: khiến ta phải rút kiếm.'],
    skills: ['Gọi kiếm từ trời xuống. Nhìn chỗ họ sắp đứng, đừng nhìn chỗ họ đang đứng.', 'Ngự kiếm. Ba thanh bay trước, người theo sau.', 'Tĩnh tâm. Trong sáu giây, kiếm và ngươi là một.'], ult: 'Kiếm ý đầy rồi thì đừng giữ. Một nhát thôi.', pass: ['Ta rút kiếm rồi. Ngươi đỗ.', 'Từ nay đi đâu cũng có người hỏi: kiếm của ngươi để làm gì? Nghĩ sẵn câu trả lời đi.'] },
  phapTu: { by: 'phapSu', greet: ['Năm cây trụ, năm hành. Ngươi vừa bước vào thì có một cây sáng lên, ta thấy rồi.', 'Pháp tu không khoẻ hơn ai. Chúng ta chỉ đứng xa hơn.'],
    skills: ['Linh cầu bay chậm, nhưng đuổi dai. Ném xong thì đi vòng.', 'Dẫn sét. Ba tia, mỗi tia một nhịp thở.', 'Linh thuẫn. Dựng trước khi đau, đừng đợi đau rồi mới dựng.'], ult: 'Khoá một vùng trời rồi trút hết xuống. Lãng phí một chút cũng được.', pass: ['Áo ta cháy mất một góc. Đỗ.', 'Đạo Viện không giữ người. Sách thì mượn được, nhớ trả.'] },
  theTu: { by: 'theSu', greet: ['Ha! Gầy quá. Không sao, đá ở đây cũng từng là đất.', 'Luật của Bàn Thạch Môn dễ nhớ lắm: đứng được thì ăn cơm.'],
    skills: ['Kim cang. Hít vào, gồng lên, ai đánh kệ họ.', 'Giậm chân! Đất cũng là vũ khí.', 'Vươn tay mà bắt. Họ đang đỡ? Kệ, cứ kéo.'], ult: 'Dồn hết sức vào một quyền cuối. Đừng nghĩ gì cả.', pass: ['Đau thật! Lâu rồi mới đau. Đỗ, đi ăn cơm!', 'Lần sau tới nhớ mang rượu. Đá thì ở đây đủ rồi.'] },
  tranTu: { by: 'tranSu', greet: ['Đứng yên. Ngươi vừa bước lên một quân cờ của ta.', 'Người khác đánh người. Chúng ta đánh chỗ đứng của người.'],
    skills: ['Khốn trận. Giữ chân họ một nhịp là đủ.', 'Bát quái. Đây là nhà của ngươi, mời khách vào rồi đóng cửa.', 'Sát trận. Năm góc nổ trước, giữa nổ sau. Ai né hay thì chạy vào giữa.'], ult: 'Xếp sao thành trận. Từ lúc họ thấy sao thì đã muộn.', pass: ['Ta tính trước hai mươi nước, ngươi đi nước thứ hai mươi mốt. Đỗ.', 'Bàn cờ này còn một ván dở với người dưới Vấn Kiếm Đài. Ngươi đi thay ta.'] },
  amTu: { by: 'amSu', greet: ['Khẽ thôi. Hồ đang ngủ.', 'Người ta nhớ một khúc nhạc lâu hơn nhớ một vết thương. Ta dạy ngươi cả hai.'],
    skills: ['Phá âm. Hai vòng sóng, vòng sau đón người vừa né vòng trước.', 'Nhiếp hồn. Nốt nhạc đi chậm, chân họ sẽ chậm theo.', 'Thanh tâm. Khúc này thổi cho mình nghe.'], ult: 'Hết hơi thì cũng phải ngân cho trọn. Cả hồ sẽ hát cùng.', pass: ['Tiếng cuối hơi run, nhưng thật. Đỗ.', 'Sáo của ngươi có chuyện muốn kể. Đi tìm người nghe đi.'] },
  khoiTu: { by: 'khoiSu', greet: ['Đừng chào con đó, nó là rối. Ta ở đây. Không, ở đây.', 'Tay yếu à? Tốt. Người tay yếu mới chịu khó làm rối cho khéo.'],
    skills: ['Thả nó ra đi. Nó sẽ tự tìm người mà gõ.', 'Rối hỏng thì đừng khóc, cho nổ. Làm con khác.', 'Thế thân. Họ chém trúng ngươi, rồi nhận ra là gỗ. Ta mê nhất lúc đó.'], ult: 'Gọi hết đồ đạc trong nhà ra. Đông vui.', pass: ['Hỏng của ta ba con rối. Đỗ, mà phải đền.', 'Dây tơ này cho ngươi. Buộc được gỗ, buộc được người, đừng buộc nhầm mình.'] },
  maTu: { by: 'maSu', greet: ['Người tới đây đều vì vội. Ngươi vội chuyện gì?', 'Huyết Nguyệt Giáo không hỏi chính tà. Chỉ hỏi ngươi trả nổi giá không.'],
    skills: ['Huyết ảnh trảm. Mất chút máu, đổi một nhát không ai đỡ nổi.', 'Phệ hồn. Lấy lại phần máu vừa mất, lấy từ người khác.', 'Cuồng huyết. Năm giây thôi. Quá năm giây thì ta không cứu.'], ult: 'Biến thành biển máu. Nhớ đường mà quay lại.', pass: ['Ngươi dừng tay đúng lúc. Đỗ, vì điều đó chứ không vì sức mạnh.', 'Nhiều người vào được đây. Ít người bước ra mà còn nhớ tên mình.'] },
};
// Ngã Bảy: câu trên từng tấm biển, hiện trong bảng chọn kiểu tu
export const SIGNS = {
  kiemTu: 'Lên núi tuyết. Mang theo một câu hỏi, đừng mang theo câu trả lời.', phapTu: 'Qua năm cây trụ. Tóc cháy thì tự chịu.', theTu: 'Xuống cốc đá. Có cơm.', tranTu: 'Đi ba bước, rẽ trái, lùi một. Đúng rồi đó.',
  amTu: 'Ra hồ. Đi nhẹ thôi.', khoiTu: 'Theo tiếng bánh răng. Người chào ngươi chưa chắc là người.', maTu: 'Đường này ngắn nhất. Hỏi giá trước khi đi.',
};
export const CROSS = {
  before: [['hangRong', 'Đi học nghề hả? Bảy đường, bảy ông thầy. Đường nào cũng nói đường mình đúng.'], ['me', 'Vậy đường nào đúng?'], ['hangRong', 'Đường ngươi đi tới cuối. Lại đây, xem biển đi, rồi chạm thử viên đá này.']],
  after: [['hangRong', 'Màu đẹp. Người ta cứ bảo đá chọn người, ta bán đá ba mươi năm, toàn thấy người chọn đá.'], ['me', 'Bao nhiêu tiền?'], ['hangRong', 'Khi nào nổi tiếng thì nhớ nói mua ở sạp ta. Muốn đổi thì cứ quay lại.']],
};
export const RACE_WORD = { nhan: 'Nhân tộc. Yếu nhất, và chịu học nhất.', yeu: 'Yêu tộc, tai còn động đậy kìa. Ở đây không ai cướp yêu đan của ngươi.', ma: 'Ma tộc từ Xích Uyên mà đứng thẳng lưng được. Hiếm.', linh: 'Linh tộc rời hồ là chuyện lớn. Chắc nước ở nhà có chuyện.', quy: 'Ngươi không có bóng. Không sao, ngồi xa đèn ra một chút.', long: 'Sừng rồng! Ta tưởng chỉ còn trong tranh.' };
export const WEAPON_WORD = { kiem: 'Kiếm thì ai cũng cầm, ít người cầm cho ra.', dao: 'Đại đao, vung chậm thôi, nhưng vung là phải trúng.', thuong: 'Trường thương, giữ khoảng cách cho tốt. Để người ta lọt vào trong là xong.', song: 'Song nhận à? Chân phải nhanh hơn tay.', quyen: 'Đánh tay không. Ta thích người không biết sợ gãy ngón.', quat: 'Quạt sắt. Trông nhã nhặn, tới lúc trúng gió mới biết.' };
export const KARMA_WORD = ['Trên áo ngươi có mùi của người được cứu. Giữ lấy, sau này cần.', 'Mắt ngươi tính toán rất nhanh. Dùng được, nhưng đừng để nó tính luôn cả bạn mình.'];
