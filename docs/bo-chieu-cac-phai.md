# Bộ chiêu thức cho các phái

*Cập nhật 25/12/2026. Bản đang chỉnh sửa: [Claude Docs](https://claude.ai/artifact/3sFqiZxj3HHmDw9bPoM4ts).*

Mỗi phái có **3 chiêu, 1 tuyệt kỹ và 1 cơ chế riêng**, đủ cho cả 16 phái trong tài liệu [Tộc, phái, kiểu tu](toc-phai-kieu-tu.md). Cách hoạt động của hầu hết chiêu lấy từ game và truyện đã có, ghi ở cột “Học từ”.

- **Phái cho bộ chiêu, vũ khí cho đánh thường.** Đổi vũ khí thì ba nhát đánh thường đổi, bộ chiêu giữ nguyên.
- **Tên chiêu là tên gợi ý,** đặt theo kiểu Hán Việt quen thuộc và chưa tra trùng. Vài tên còn trùng với nguồn, như Dẫn Lôi Quyết, Độc Sa Chưởng, Cốt Lao, Càn Khôn Nhất Trịch, nên cần tra và đổi trước khi phát hành.
- **Mọi con số là điểm khởi đầu để chơi thử,** trừ số có link nguồn đi kèm.

| Phái | Lối đánh | Cơ chế riêng |
| --- | --- | --- |
| Kiếm tông | Áp sát, combo nhanh | Kiếm ý: tích tầng rồi xả |
| Đạo môn | Giữ xa, gọi sét | Dấu sét: đánh dấu rồi kích nổ |
| Phật môn | Thủ rồi phản đòn | Phật quang: đỡ đúng thì mạnh lên |
| Nho môn | Viết chữ, cấm đoán | Chính khí: đủ chữ thì ra lệnh |
| Đan tông | Lửa tầm gần, hồi sức | Ba viên đan mỗi trận |
| Khí tông | Ném và thu pháp bảo | Món đã ném phải bay về mới dùng lại |
| Trận tông | Cắm cờ, chiếm sân | Tối đa ba cờ, nối thành trận |
| Ngự thú tông | Đánh hai hướng cùng thú | Thú có máu riêng |
| Âm luật môn | Sóng âm tầm xa | Bấm đúng nhịp thì chiêu mạnh hơn |
| Huyết sát tông | Liều, đổi máu lấy đòn | Khát máu: càng ít máu càng mạnh |
| Quỷ tông | Gọi hồn, khoá đường | Gom hồn để gọi âm binh |
| Hợp Hoan tông | Bóng giả, đổi chỗ | Trăng: tròn mới mở tuyệt kỹ |
| Ngũ độc môn | Bào mòn dần | Năm tầng độc rồi kích nổ |
| Khôi lỗi môn | Rối đánh trước, người vòng sau | Rối có thanh bền, cạn là gãy |
| Sát thủ lâu | Thế thân, đâm lưng | Đòn sau lưng đau hơn |
| Thương hội | Ném tiền, đổi món | Túi xu trong trận |

## Khung chung cho mọi phái

Mọi phái dùng cùng một bộ nút: **đánh thường, đỡ, né, 3 ô chiêu, 1 ô tuyệt kỹ**. Đây vẫn là thanh 4 ô trong Sổ tay ý tưởng, nên giao diện không phải đổi theo phái.

### Năm loại chiêu

Mỗi chiêu mang đúng một nhãn. Người chơi nhìn nhãn, qua màu viền, là biết phải đáp thế nào.

| Nhãn | Luật | Cách đáp |
| --- | --- | --- |
| Đánh | Đỡ được, parry được | Đỡ, parry hoặc né |
| Đạn | Bay ngang sân, đỡ được | Nhảy qua, đỡ hoặc lướt xuyên |
| Phá đỡ | Không đỡ được, chớp đỏ trước khi ra | Né, hoặc đánh ngắt lúc lấy đà |
| Vùng | Hiện dấu trên sàn trước khi nổ | Bước ra khỏi dấu |
| Thân | Khiên, dịch chuyển, uống đan | Chờ hết tác dụng rồi đánh |

[The Hidden Ones](https://thegameswiki.com/the-hidden-ones/wiki/combat-system) dùng đúng kiểu này: sáng xanh là đỡ được, chớp đỏ là phải né. Né tránh được mọi đòn nhưng tốn thể lực. Tuyệt kỹ của họ vẫn né được nếu phản ứng kịp.

### Nhịp ra đòn

Người chơi phản ứng trung bình khoảng [265 mili giây, tức 16 khung hình ở 60 khung/giây](https://ki.infil.net/reaction.html). Đòn lấy đà 19 khung đã sát giới hạn, còn 27 khung thì dễ thấy. Từ đó đề xuất:

| Loại đòn | Lấy đà | Ý đồ |
| --- | --- | --- |
| Đánh thường | 5–8 khung | Không kịp phản ứng, phải đoán |
| Chiêu nhãn Đánh, Đạn | 12–18 khung | Người quen mới đỡ kịp |
| Chiêu Phá đỡ | 26–30 khung | Ai để ý cũng né được |
| Vùng | 30 khung trở lên | Buộc di chuyển |
| Tuyệt kỹ | 30–36 khung, sân tối lại | Căng thẳng nhưng công bằng |

Bản đấu qua mạng nên cộng thêm vài khung cho Phá đỡ và Vùng để bù độ trễ.

### Luật giữ trận công bằng

- **Chặn combo vô tận.** [Naruto Mobile](https://news.17173.com/z/hyrz/content/05292016/173002970.shtml) cho người bị tung lên rơi nhanh hơn sau khi mất một lượng máu. Đề xuất: một combo lấy tối đa 35% máu.
- **Một lần khống chế mỗi combo.** Trói, choáng, mê hoặc đều không quá 1,2 giây và không nối tiếp nhau.
- **Nộ cho tuyệt kỹ.** Đầy khi đánh trúng, parry đúng và khi bị đánh. Mỗi hiệp thường đủ dùng một lần.
- **Đường thoát khi bị ép góc.** [DNF Duel](https://dd.nexon.com/en/system/strategy) cho bỏ thanh năng lượng để thoát ra lúc đang đỡ. Đề xuất: tốn nửa thanh nộ để đẩy lùi đối thủ.

## Chín phái chính đạo

Dòng cuối mỗi bảng là tuyệt kỹ. Chữ in đậm đầu ô giữa là nhãn của chiêu.

### Kiếm tông

**Kiếm ý:** mỗi chiêu trúng tích 1 tầng, tối đa 3. Tuyệt kỹ tiêu hết số tầng đang có.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Xuyên Vân Kiếm | **Đánh.** Lao thẳng nửa sân. Trúng thì bấm lần nữa để đâm tiếp | [Thái Bạch: Thương Long Xuất Thủy](https://game.xiaomi.com/viewpoint/1273179761_1602579125023_16) lao 15 m, trúng mới mở đòn sau |
| Khiêu Nguyệt Kiếm | **Đánh.** Hất đối thủ lên không để mở combo | [Thái Bạch: Phi Diêm Tiễn Tuyết](https://game.xiaomi.com/viewpoint/1273179761_1602579125023_16) |
| Hồi Phong Phi Kiếm | **Đạn.** Kiếm bay ra rồi quay về, trúng được cả hai lượt | [Thanh Vân môn: phi kiếm đánh xa](https://news.17173.com/content/07122022/060146396.shtml) |
| Vạn Kiếm Quy Tông | **Đạn.** Mưa kiếm 3, 6 hoặc 10 nhát tuỳ số tầng kiếm ý | [Thái Bạch: Phi Yến Trục Nguyệt](https://game.xiaomi.com/viewpoint/1273179761_1602579125023_16) cũng ra 3, 6 hoặc 10 nhát |

- **Combo mẫu:** Xuyên Vân, đâm tiếp, Khiêu Nguyệt, ba nhát trên không, phi kiếm quay về.
- **Cách gỡ:** đỡ được Xuyên Vân thì người dùng hở lâu. Giữ khoảng cách để không cho tích tầng.

### Đạo môn

**Dấu sét:** Chưởng Tâm Lôi để lại dấu trên người 5 giây. Chiêu sét khác trúng người có dấu thì nổ thêm.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Chưởng Tâm Lôi | **Đạn.** Quả cầu sét bay thẳng, gắn dấu sét | [Thanh Vân môn: dấu sét đánh](https://news.17173.com/content/07122022/060146396.shtml) |
| Dẫn Lôi Quyết | **Vùng.** Sét giáng xuống chỗ đối thủ vừa đứng, có điểm sáng báo trước | [Thanh Vân môn: Dẫn Lôi Quyết](https://news.17173.com/content/07122022/060146396.shtml) đánh lan sang mục tiêu có dấu |
| Định Thân Phù | **Phá đỡ.** Lá bùa bay chậm, trúng thì đứng yên 0,8 giây | [Thanh Vân môn: hai chiêu trấn, định](https://news.17173.com/content/07122022/060146396.shtml) |
| Cửu Tiêu Thần Lôi | **Vùng.** Chỉ tay lên trời, ba cột sét quét từ gần ra xa | [Thần Kiếm Ngự Lôi Chân Quyết](https://news.17173.com/content/07122022/060146396.shtml), tiên thuật nổi tiếng nhất của Thanh Vân môn |

- **Combo mẫu:** Định Thân Phù, Chưởng Tâm Lôi, Dẫn Lôi Quyết nổ dấu.
- **Cách gỡ:** áp sát, vì mọi chiêu đều phải niệm và bị đánh là ngắt.

### Phật môn

**Phật quang:** đỡ hoặc parry đúng thì sáng 1 điểm. Đủ 3 điểm thì chiêu kế tiếp mạnh hơn và không bị ngắt.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Quét La Hán | **Đánh.** Quét côn một vòng, trúng cả trước lẫn sau | [Thiếu Lâm: Hoành Tảo Lục Hợp](https://news.17173.com/z/jx/skill/sl/index.htm) |
| Kim Chung Tráo | **Thân.** Chuông vàng úp quanh mình 1 giây, chặn một đòn và dội lại sát thương | [Thiếu Lâm: La Hán Trận](https://news.17173.com/z/jx/skill/sl/index.htm) phản lại sát thương nhận vào |
| Sư Tử Hống | **Phá đỡ.** Hít sâu rồi gầm, choáng người đứng gần | [Thiếu Lâm: Sư Tử Hống](https://news.17173.com/z/jx/skill/sl/index.htm) |
| Kim Cang Đại Thủ | **Vùng.** Hai bàn tay vàng lần lượt giáng xuống | [Thiên Âm: Đại Phạn Thiên Nộ](https://game.xiaomi.com/viewpoint/1105011325_1786350794081_100) gọi hai chưởng ảnh rơi xuống |

- **Combo mẫu:** Kim Chung Tráo dội đòn, Sư Tử Hống, Quét La Hán.
- **Cách gỡ:** đứng xa ném đạn, hoặc giả vờ đánh để dụ chuông ra sớm.

### Nho môn

**Chính khí:** mỗi chữ trúng tích 1 điểm. Đủ 3 điểm thì ra được tuyệt kỹ mà không cần đầy nộ.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Chữ Trảm | **Đạn.** Viết chữ giữa không trung, nét mực bay thành lưỡi chém | [Nho Thánh Quán](https://www.taptap.cn/moment/586716454284429429) dạy bút và quạt làm vũ khí |
| Quạt Phiến Phong | **Đánh.** Quạt gió đẩy lùi, thổi ngược đạn nhỏ | [Nho Thánh Quán: nhánh quạt](https://www.taptap.cn/moment/586716454284429429) |
| Chữ Cấm | **Vùng.** Viết chữ lên sàn. Đứng trong đó thì không lướt được | [Thuần Dương: Thôn Nhật Nguyệt](https://www.bilibili.com/opus/544150078408757324) cấm khinh công trong vùng |
| Ngôn Xuất Pháp Tùy | **Phá đỡ.** Đọc một lệnh, đối thủ bị khoá một ô chiêu 4 giây. Dùng xong thì cạn thể lực | [Đại Phụng Đả Canh Nhân](https://game.xiaomi.com/viewpoint/1594160806_1782210325435_16): lời nói thành phép là năng lực cốt lõi của Nho gia |

- **Combo mẫu:** đặt Chữ Cấm sau lưng đối thủ, Quạt Phiến Phong đẩy vào, Chữ Trảm.
- **Cách gỡ:** ép sát từ đầu, vì viết chữ chậm hơn vung kiếm.

### Đan tông

**Ba viên đan mỗi trận.** Uống viên thứ ba thì nhiễm đan độc, mất máu chậm. [Mịch Trường Sinh](https://www.3dmgame.com/gl/3848513_3.html) cũng phạt người lạm dụng đan.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Đan Hỏa | **Đánh.** Thổi lửa lò ra trước mặt, để lại vết cháy | [Viêm Ma: Bạo Viêm Chú](https://game.xiaomi.com/viewpoint/1331340595_1726731570872_13) chồng tầng cháy |
| Phục Đan | **Thân.** Chọn hồi máu hoặc tăng tốc. Bị đánh lúc uống thì rơi mất viên | Đan dược trong Hệ thống tu tiên |
| Trấn Lô | **Vùng.** Lò đan rơi xuống, chắn đạn 3 giây. Thổi lửa vào thì lò nổ | Đề xuất, dựa vào hình ảnh lò luyện đan |
| Liên Hỏa | **Đạn.** Đoá sen lửa bay chậm, chạm là nổ rộng | [Đấu Phá Thương Khung](https://www.bilibili.com/opus/918447480316624896): Phật Nộ Hỏa Liên của một luyện dược sư |

- **Combo mẫu:** Trấn Lô chặn đường lùi, Đan Hỏa làm nổ lò, đánh thường.
- **Cách gỡ:** canh lúc uống đan mà lao vào. Liên Hỏa chậm nên lướt xuyên qua được.

### Khí tông

**Thu pháp bảo:** món nào ném ra thì phải bay về tay mới dùng lại được.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Phi Hoàn | **Đạn.** Vòng vàng bay ra rồi quay về | [Phong Thần: Càn Khôn Quyển](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) |
| Khổn Tiên Thằng | **Phá đỡ.** Dây vàng trói rồi kéo đối thủ lại gần | [Phong Thần: Khổn Tiên Thằng](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) tự trói kẻ địch |
| Trấn Sơn Ấn | **Vùng.** Ấn đá phóng to rồi rơi xuống đầu, bóng ấn hiện trước | [Phong Thần: Phiên Thiên Ấn](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) |
| Hồ Lô Trảm Tiên | **Phá đỡ.** Tia sáng từ hồ lô ghim đối thủ, sau đó đao bay chém xuống. Trượt tia là hụt cả chiêu | [Phong Thần: Trảm Tiên Hồ Lô](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) |

- **Combo mẫu:** Phi Hoàn, Khổn Tiên Thằng kéo vào đúng lúc vòng quay về, Trấn Sơn Ấn.
- **Cách gỡ:** đánh khi cả ba món còn ở ngoài, lúc đó Khí tông chỉ còn đánh thường.

### Trận tông

**Trận kỳ:** cắm tối đa 3 cờ, đối thủ chém gãy được. Hai cờ gần nhau thì nối thành một vùng trận.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Cắm Trận Kỳ | **Vùng.** Đối thủ đứng giữa hai cờ bị chậm 40% | [Thuần Dương: Sinh Thái Cực](https://www.bilibili.com/opus/544150078408757324) làm chậm đúng 40% |
| Bát Quái Khốn | **Vùng.** Vòng bát quái ẩn trên sàn, giẫm phải thì bị giữ chân 1 giây | [Võ Đang: Chân Võ Bát Quái Trận](https://news.17173.com/z/tlbb/content/06162023/154127652.shtml) là bẫy giữ chân |
| Di Hình Hoán Vị | **Thân.** Đổi chỗ tức thì với một lá cờ | Đề xuất, giống cách rối đổi chỗ ở Khôi lỗi môn |
| Bát Môn Sát Trận | **Vùng.** Mọi cờ cùng nổ, tia sáng nối các cờ với nhau | [Thuần Dương: Nhân Kiếm Hợp Nhất](https://www.bilibili.com/opus/544150078408757324) kích nổ các khí trường đã đặt |

- **Combo mẫu:** cắm hai cờ, Bát Quái Khốn ở giữa, đổi chỗ ra sau lưng, kích nổ.
- **Cách gỡ:** phá cờ ngay khi vừa cắm, đừng để có đủ ba lá.

### Ngự thú tông

**Linh thú có máu riêng** và tự đánh nhẹ. Thú gục thì phải niệm 5 giây mới gọi lại, bằng thời gian [Triệu Hồi Sư trong Blade & Soul](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783) hồi sinh mèo.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Phốc Sát | **Đánh.** Thú lao tới vồ, người vẫn di chuyển được | [Triệu Hồi Sư: Dash](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783) |
| Áp Chế | **Phá đỡ.** Thú đè người đang đỡ hoặc đang ngã, chủ đánh tiếp | [Triệu Hồi Sư: Press Down](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783) ghim cả người đang đỡ |
| Linh Thú Hộ Chủ | **Thân.** Thú đứng chắn trước mặt, chịu ít sát thương hơn | [Triệu Hồi Sư: Cower](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783) giảm 90% sát thương cho mèo |
| Nhân Thú Hợp Nhất | **Thân.** Khoác hình thú 6 giây, đòn dài và mạnh hơn. Hết giờ thú phải nghỉ | [Phàm Nhân Tu Tiên: Kinh Trập Thập Nhị Biến](https://www.bilibili.com/opus/1131711650448015378) hoá thành chân linh |

- **Combo mẫu:** Phốc Sát từ một phía, người áp vào phía kia, Áp Chế khi đối thủ đỡ.
- **Cách gỡ:** đòn diện rộng trúng cả hai. Hạ thú trước thì chủ mất nửa sức.

### Âm luật môn

**Nhịp:** một vòng sáng co lại quanh đàn. Bấm chiêu đúng lúc vòng khép thì sóng âm to hơn.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Cung Âm Nhận | **Đạn.** Lưỡi âm bay xa, xuyên qua đạn khác | [Trường Ca môn: Cung](https://wiki.biligame.com/jx3/%E9%95%BF%E6%AD%8C%E9%97%A8), nội lực thành âm nhận đánh xa |
| Giác Âm Chấn | **Đánh.** Gảy mạnh một dây, đẩy lùi người đứng gần | [Trường Ca môn: Giác](https://wiki.biligame.com/jx3/%E9%95%BF%E6%AD%8C%E9%97%A8), một tiếng gảy chấn nhiếp |
| Lưu Ảnh Cầm | **Thân.** Để lại bóng đang gảy đàn, bóng lặp lại chiêu kế tiếp của mình | [Trường Ca môn](https://www.taptap.cn/moment/549592583735610623) có chiêu để bóng lại đánh thay |
| Bát Âm Phá Trận | **Đạn.** Tám vòng sóng nối nhau theo nhịp. Đỡ đúng nhịp thì chặn được từng vòng | [Lục Chỉ Cầm Ma: Thiên Long Bát Âm](https://www.sohu.com/a/295833997_609772) |

- **Combo mẫu:** Lưu Ảnh Cầm, lùi lại, Cung Âm Nhận từ hai chỗ cùng lúc.
- **Cách gỡ:** áp sát làm lỡ nhịp. Bóng tan khi bị đánh một cái.

## Bảy phái ma đạo và đứng giữa

### Huyết sát tông

**Khát máu:** chiêu trả bằng máu của mình, đánh trúng thì hút lại. Càng ít máu, hút càng nhiều.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Ẩm Huyết Trảm | **Đánh.** Trả 5% máu để chém rộng, trúng thì hút lại gấp đôi | [Quỷ Vương tông: Thiên Sát Huyết Quyết](https://news.17173.com/content/07042026/155843836.shtml) |
| Huyết Thuẫn | **Thân.** Trả 10% máu hiện có để đổi lấy khiên. Khiên vỡ thì chiêu kế mạnh hơn | [Yên Vũ Giang Hồ: Huyết Ma Đao Pháp](https://wiki.biligame.com/yanyu/%E6%AD%A6%E5%AD%A6/%E8%A1%80%E9%AD%94%E5%88%80%E6%B3%95) cũng trả 10% lấy khiên |
| Huyết Ảnh Độn | **Thân.** Hoá thành vệt máu, lướt xuyên qua đối thủ | [Phàm Nhân Tu Tiên: Huyết Độn Thuật](https://www.bilibili.com/opus/1131711650448015378) |
| Ma Hóa | **Thân.** Chỉ mở khi dưới nửa máu. Trong 8 giây đòn thường thành đao lớn, hết giờ thì kiệt sức | [Quỷ Cốc Bát Hoang: Ma Sát Đao](https://www.3dmgame.com/gl/3825466_17.html) cũng chỉ dùng lúc ít máu, kéo dài 10 giây |

- **Combo mẫu:** Huyết Thuẫn chịu một đòn, Ẩm Huyết Trảm hút lại, đánh thường.
- **Cách gỡ:** đỡ Ẩm Huyết Trảm là họ mất máu không công. Khi họ ma hoá thì chạy, đừng đổi đòn.

### Quỷ tông

**Gom hồn:** mỗi lần đánh trúng rơi ra một đốm hồn, đi qua để nhặt. Tuyệt kỹ gọi thêm âm binh theo số hồn.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Quỷ Hỏa | **Đạn.** Lửa xanh bay chậm, bám theo đối thủ vài giây | [Cốt Ma: Cốt Hồn Dẫn](https://www.taptap.cn/moment/749686283067985305) gọi hồn bám vào kẻ địch |
| Cốt Lao | **Vùng.** Hai vách xương mọc trước và sau đối thủ trong 3 giây, đánh vỡ được | [Cốt Ma: Cốt Lao](https://www.taptap.cn/moment/749686283067985305) dựng vách xương 3 giây |
| Hóa Hư | **Thân.** Mờ đi 0,6 giây, đòn thường xuyên qua. Sét và Phật quang vẫn trúng | [Quỷ tu](https://pathtoimmortal.com/glossary/ghost-cultivator/) chuyển giữa có hình và vô hình |
| Bách Quỷ Dạ Hành | **Đạn.** Cắm phướn, sân tối lại, ba đợt âm binh chạy ngang | [Ma tu: Quỷ Linh Chân Kinh](https://game.xiaomi.com/viewpoint/1408334072_1680835526003_13) gọi quỷ linh đánh ba lần |

- **Combo mẫu:** Cốt Lao nhốt lại, Quỷ Hỏa thả vào, áp sát bằng Hóa Hư.
- **Cách gỡ:** chém tan Quỷ Hỏa. Đừng đánh lúc họ đang mờ, chờ hiện hình rồi ra đòn.

### Hợp Hoan tông

**Trăng:** mỗi chiêu trúng làm trăng đầy thêm một phần, bốn phần là tròn. Hình ảnh chỉ dùng múa, lụa và ảo ảnh.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Bán Nguyệt Vũ | **Đánh.** Xoay người chém hai vòng, vừa đánh vừa tiến | [Hợp Hoan phái: thích khách áp sát](https://news.17173.com/content/07042022/152327025.shtml) |
| Huyễn Ảnh | **Thân.** Gọi bóng đánh theo mình. Bấm lần nữa để đổi chỗ với bóng | [Hợp Hoan phái: bóng](https://news.17173.com/content/07042022/152327025.shtml) đánh phụ và đổi chỗ được |
| Mê Hồn Linh | **Phá đỡ.** Lắc chuông, đối thủ tự bước về phía mình 1 giây | [Hợp Hoan phái: Mị Hoặc](https://news.17173.com/content/07042022/152327025.shtml) buộc kẻ địch đi về phía mình |
| Nguyệt Mãn Thiên Ảnh | **Đánh.** Chỉ mở khi trăng tròn. Nhiều bóng lần lượt chém từ hai phía | [Hợp Hoan phái: trăng tròn mở tuyệt kỹ](https://news.17173.com/content/07042022/152327025.shtml) |

- **Combo mẫu:** Huyễn Ảnh, Mê Hồn Linh kéo vào giữa, Bán Nguyệt Vũ, đổi chỗ thoát ra.
- **Cách gỡ:** đòn diện rộng xoá bóng. Để ý mặt trăng trên đầu để biết lúc nào nên lùi.

### Ngũ độc môn

**Tầng độc:** mỗi chiêu trúng thêm 1 tầng, tối đa 5. Độc rút máu chậm và hết sau 6 giây không trúng thêm.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Độc Sa Chưởng | **Đạn.** Chưởng khí tím bay thẳng, gắn độc | [Ngũ Độc: Độc Sa Chưởng](https://news.17173.com/z/jx/skill/wudu/index.htm), chiêu nhập môn đánh xa |
| Linh Xà Cổ | **Đạn.** Rắn bò sát đất, phải nhảy qua | [Ngũ Tiên giáo: Linh Xà Dẫn](https://wiki.biligame.com/jx3/%E4%BA%94%E4%BB%99%E6%95%99) |
| Thiên Thù Võng | **Vùng.** Nhện nhả tơ xuống sàn, ai đứng trong đó bị chậm | [Ngũ Tiên giáo: Thiên Thù Dẫn](https://wiki.biligame.com/jx3/%E4%BA%94%E4%BB%99%E6%95%99) |
| Vạn Cổ Phệ Thân | **Phá đỡ.** Đàn cổ trùng ập tới, trúng thì mọi tầng độc nổ cùng lúc | [Ngũ Độc: Vạn Cổ Thực Tâm](https://news.17173.com/z/jx/skill/wudu/index.htm) làm giảm kháng độc |

- **Combo mẫu:** Thiên Thù Võng, Linh Xà Cổ, Độc Sa Chưởng, lùi lại chờ độc ngấm.
- **Cách gỡ:** đánh nhanh và dồn dập, vì phái này không có đòn nặng khi chưa đủ độc.

### Khôi lỗi môn

**Thanh bền của rối:** rối đánh hoặc bị đánh đều hao bền. Cạn thì rối gãy khoảng 8 giây.

Mẫu tốt nhất là [Carl Clover trong BlazBlue](https://www.dustloop.com/w/BBCF/Carl), một nhân vật điều khiển rối trong game đối kháng nhìn ngang. Rối của Carl hồi bền khi đứng nghỉ, và gãy thì mất khoảng 13 giây.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Thiết Quyền Lệnh | **Đánh.** Rối trượt tới đấm, người vẫn tự do di chuyển | [Carl: cú đấm trượt 6D](https://www.dustloop.com/w/BBCF/Carl), rẻ và chắc nhất |
| Khiên Ti Thủ | **Phá đỡ.** Rối chịu được một đòn, chộp và kéo đối thủ lại | [Carl: đòn 4D](https://www.dustloop.com/w/BBCF/Carl) có giáp và kéo vào |
| Hoán Vị | **Thân.** Người và rối đổi chỗ cho nhau | [Carl: La Campanella](https://www.dustloop.com/w/BBCF/Carl) dời rối về sau lưng Carl |
| Thiên Cơ Khai Tỏa | **Thân.** Trong 5 giây rối không hao bền và đánh nhanh hơn | [Carl: Overdrive](https://www.dustloop.com/w/BBCF/Carl) cho rối đánh không tốn bền |

- **Combo mẫu:** Khiên Ti Thủ kéo vào, đánh thường, Thiết Quyền Lệnh, Hoán Vị ra sau lưng.
- **Cách gỡ:** đánh thẳng vào người, hoặc dụ rối đánh tới khi cạn bền.

### Sát thủ lâu

**Đâm lưng:** đòn trúng từ phía sau đau hơn. Đối thủ quay mặt lại thì mất lợi thế.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Tẩm Độc Tiêu | **Đạn.** Ba phi tiêu, trúng thì hơi chậm lại | [Đường Môn: ám khí](https://news.17173.com/z/jx/skill/tm/index.htm) |
| Thế Thân Mộc | **Thân.** Bị đánh trong 0,4 giây thì để lại khúc gỗ và hiện ra sau lưng đối thủ | [Assassin: Decoy](https://bladeandsoul.fandom.com/wiki/Assassin) bị đánh thì tàng hình ra sau kẻ đánh |
| Địa Lôi Phù | **Vùng.** Đặt bùa nổ trên sàn, bấm lần nữa để kích | [Assassin: Landmine](https://bladeandsoul.fandom.com/wiki/Assassin) bấm lại thì nổ, làm ngã |
| Vô Thanh Nhất Kích | **Phá đỡ.** Ẩn thân 2,5 giây rồi đâm. Vẫn thấy bóng gợn mờ và dấu chân | [Assassin: Stealth](https://bladeandsoul.fandom.com/wiki/Assassin) cũng để lộ gợn mờ khi đứng gần |

- **Combo mẫu:** Địa Lôi Phù, Tẩm Độc Tiêu ép lùi vào bùa, kích nổ, đâm lưng.
- **Cách gỡ:** ngừng tay khi thấy tư thế thế thân. Lúc họ ẩn thân thì dựa lưng vào mép sân.

### Thương hội

**Túi xu:** vào trận có 10 xu, đánh trúng thì nhặt thêm. Đây là xu trong trận, không phải tiền của người chơi, nên không ai mua được chiến thắng.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Kim Tiền Tiêu | **Đạn.** Búng 1 xu, bấm liên tiếp được 3 lần | [Tiên Kiếm: Đồng Tiền Tiêu](https://www.bilibili.com/opus/782489019441217569) |
| Lạc Bảo Tiền | **Thân.** Tung xu có cánh, trúng đạn hay pháp bảo đang bay thì thu mất món đó | [Phong Thần: Lạc Bảo Kim Tiền](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) thu được mọi pháp bảo |
| Thuê Hộ Vệ | **Đánh.** Trả 3 xu, một hộ vệ nhảy ra chém rồi đi | Đề xuất, dựa trên nét thương hội nhiều tiền |
| Càn Khôn Nhất Trịch | **Vùng.** Ném hết túi xu. Càng nhiều xu càng đau, hết xu thì yếu hẳn | [Tiên Kiếm: Càn Khôn Nhất Trịch](https://game.xiaomi.com/viewpoint/1359077112_1619664399493_11) đổi tiền lấy sát thương lớn |

- **Combo mẫu:** Kim Tiền Tiêu ba lần, Thuê Hộ Vệ chặn đầu, đánh thường để nhặt xu.
- **Cách gỡ:** áp sát để họ không nhặt được xu. Sau tuyệt kỹ là lúc phản công.

## Nên làm phái nào trước

Làm trước **sáu phái đã có nhân vật vẽ xong**, vì chỉ cần thêm hiệu ứng là đánh được. Cách ghép nhân vật với phái là đề xuất.

| Đợt | Phái | Nhân vật | Cần vẽ thêm |
| --- | --- | --- | --- |
| 1 | Kiếm tông | Nữ kiếm khách | Mưa kiếm, phi kiếm quay về |
| 1 | Đạo môn | Long tộc cầm thương | Cột sét, lá bùa, dấu sét |
| 1 | Đan tông | Lão giả cầm đuốc | Lò đan, sen lửa, động tác uống đan |
| 2 | Hợp Hoan tông | Hồ ly cầm quạt | Mặt trăng, chuông. Bóng dùng lại hình nhân vật |
| 2 | Khí tông | Cự nhân cầm chùy | Vòng, dây, ấn đá, hồ lô |
| 2 | Nho môn | Thiếu niên áo ngọc | Nét chữ mực, quạt gió |
| 3 | Phật môn, Huyết sát tông, Quỷ tông, Sát thủ lâu | Chưa có | Nhân vật mới và hiệu ứng |
| 4 | Ngự thú tông, Khôi lỗi môn | Chưa có | Thêm linh thú, con rối có bộ động tác riêng |
| 4 | Trận tông, Âm luật môn, Ngũ độc môn, Thương hội | Chưa có | Nhân vật mới, cờ, đàn, cổ trùng, xu |

- **Dùng lại động tác đã có.** Chiêu Đánh dùng `danh1` đến `danh3` hoặc `dam`, chiêu Đạn và Vùng dùng `phep`, tuyệt kỹ dùng `tuyet`. Mỗi phái khác nhau chủ yếu ở hiệu ứng.
- **Đánh thường cần nhanh hơn.** `danh1` của phần lớn nhân vật chạm ở hình thứ 3, chạy 16 hình/giây, tức khoảng 11 khung ở 60 khung/giây. Muốn đạt 5–8 khung thì tăng tốc đoạn lấy đà.
- **Ngự thú tông và Khôi lỗi môn để sau cùng** vì mỗi trận có thêm một nhân vật phải điều khiển, khó cân bằng nhất.

## Nguồn

Các trang được đọc ngày 25/12/2026. Phần lớn là bài giới thiệu môn phái và trang wiki của người chơi, nên số liệu có thể thuộc phiên bản cũ. Tên Hán Việt của chiêu là phiên âm từ tên gốc.

- **Game đối kháng 1v1:** [The Hidden Ones](https://thegameswiki.com/the-hidden-ones/wiki/combat-system), [Naruto Mobile](https://news.17173.com/z/hyrz/content/05292016/173002970.shtml), [DNF Duel](https://dd.nexon.com/en/system/strategy), [BlazBlue: Carl Clover](https://www.dustloop.com/w/BBCF/Carl), [thời gian phản ứng](https://ki.infil.net/reaction.html)
- **Tru Tiên:** [Thanh Vân môn](https://news.17173.com/content/07122022/060146396.shtml), [Hợp Hoan phái](https://news.17173.com/content/07042022/152327025.shtml), [Quỷ Vương tông và Thiên Âm tự](https://news.17173.com/content/07042026/155843836.shtml)
- **Võ Lâm Truyền Kỳ:** [Thiếu Lâm](https://news.17173.com/z/jx/skill/sl/index.htm), [Đường Môn](https://news.17173.com/z/jx/skill/tm/index.htm), [Ngũ Độc](https://news.17173.com/z/jx/skill/wudu/index.htm)
- **Kiếm Võng 3:** [Thuần Dương](https://www.bilibili.com/opus/544150078408757324), [Trường Ca môn](https://wiki.biligame.com/jx3/%E9%95%BF%E6%AD%8C%E9%97%A8), [bóng của Trường Ca môn](https://www.taptap.cn/moment/549592583735610623), [Ngũ Tiên giáo](https://wiki.biligame.com/jx3/%E4%BA%94%E4%BB%99%E6%95%99)
- **Game khác:** [Thiên Nhai Minh Nguyệt Đao: Thái Bạch](https://game.xiaomi.com/viewpoint/1273179761_1602579125023_16), [Thiên Long Bát Bộ: Võ Đang](https://news.17173.com/z/tlbb/content/06162023/154127652.shtml), [Sơn Hải Tẫn Khư: Thiên Âm](https://game.xiaomi.com/viewpoint/1105011325_1786350794081_100), [Quỷ Cốc Bát Hoang: đao](https://www.3dmgame.com/gl/3825466_17.html), [Yên Vũ Giang Hồ: Huyết Ma Đao Pháp](https://wiki.biligame.com/yanyu/%E6%AD%A6%E5%AD%A6/%E8%A1%80%E9%AD%94%E5%88%80%E6%B3%95), [Đại Hiệp Lập Chí Truyện: Nho Thánh Quán](https://www.taptap.cn/moment/586716454284429429), [Tinh Thần Biến: Ma môn](https://game.xiaomi.com/viewpoint/1331340595_1726731570872_13), [Ma tu](https://game.xiaomi.com/viewpoint/1408334072_1680835526003_13), [Cốt Ma](https://www.taptap.cn/moment/749686283067985305), [Blade & Soul: Summoner](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783), [Blade & Soul: Assassin](https://bladeandsoul.fandom.com/wiki/Assassin), [Tiên Kiếm: năm thần kỹ](https://game.xiaomi.com/viewpoint/1359077112_1619664399493_11), [Tiên Kiếm: danh sách chiêu](https://www.bilibili.com/opus/782489019441217569)
- **Truyện, phim:** [Phong Thần: pháp bảo](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html), [Phàm Nhân Tu Tiên: bí thuật](https://www.bilibili.com/opus/1131711650448015378), [Đấu Phá Thương Khung](https://www.bilibili.com/opus/918447480316624896), [Đại Phụng Đả Canh Nhân](https://game.xiaomi.com/viewpoint/1594160806_1782210325435_16), [mười môn âm công võ hiệp](https://www.sohu.com/a/295833997_609772)
- **Đã trích từ tài liệu Hệ thống tu tiên:** [Mịch Trường Sinh](https://www.3dmgame.com/gl/3848513_3.html), [Quỷ tu](https://pathtoimmortal.com/glossary/ghost-cultivator/)
