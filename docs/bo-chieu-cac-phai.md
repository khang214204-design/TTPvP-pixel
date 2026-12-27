# Bộ chiêu thức cho các phái

*Cập nhật 25/12/2026. Bản đang chỉnh sửa: [Claude Docs](https://claude.ai/artifact/3sFqiZxj3HHmDw9bPoM4ts).*

Mỗi phái có **3 chiêu, 1 tuyệt kỹ và 1 cơ chế riêng**, dành cho đấu 1v1 **nhìn từ trên xuống**, đủ cho cả 16 phái trong tài liệu [Tộc, phái, kiểu tu](toc-phai-kieu-tu.md). Cách hoạt động của hầu hết chiêu lấy từ game và truyện đã có, ghi ở cột “Học từ”.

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
| Sát thủ lâu | Ẩn thân thuật, độn thuật | Đòn từ sau lưng đau hơn |
| Thương hội | Ném tiền, đổi món | Túi xu trong trận |

## Khung chung cho mọi phái

Mọi phái dùng cùng một bộ nút: **đánh thường, đỡ, né, 3 ô chiêu, 1 ô tuyệt kỹ**. Đây vẫn là thanh 4 ô trong Sổ tay ý tưởng, nên giao diện không phải đổi theo phái.

### Đánh trên mặt đất

Game nhìn **chéo từ trên xuống**, nên mọi chiêu là một hình vẽ trên đất và không có nhảy hay đánh trên không. Khoảng cách tính bằng ô, 1 ô bằng khoảng bề ngang một nhân vật.

| Hình | Dùng cho | Cách tránh |
| --- | --- | --- |
| Đường thẳng | Lao, đâm, đạn, dây kéo | Bước ngang |
| Quạt | Chém, thổi lửa, gầm | Vòng ra sau lưng người đánh |
| Tròn quanh mình | Xoay chém, sóng âm | Lùi ra ngoài vòng |
| Tròn tại điểm ngắm | Sét, ấn, lưới | Rời vòng trước khi đầy |
| Vành tròn | Vây, khoá đường | Tìm lối hở hoặc phá vách |

[Final Fantasy XIV](https://ffxiv.consolegameswiki.com/wiki/Circle_AoE) cũng dùng bộ hình này: tròn, quạt, đường thẳng, vành tròn. Mỗi chiêu chỉ nên có [một hình chính](https://gamineai.com/blog/enemy-telegraph-shape-language-top-down-boss-fights-fast-visual-consistency-audit-2026) để nhìn là hiểu.

- **Ngắm:** kéo nút chiêu để chọn hướng hoặc điểm rơi. Chạm nhanh thì tự nhắm đối thủ.
- **Nhử:** kéo về ô huỷ trước khi ra đòn. [Battlerite](https://segmentnext.com/battlerite-combat-guide/), game đấu trường nhìn từ trên xuống, cũng cho huỷ chiêu để lừa đối thủ.
- **Đỡ chỉ che 180° phía trước.** Vòng ra sau lưng là cách phá thế đỡ mà không cần chiêu Phá đỡ.
- **Né theo hướng cần điều khiển,** xa khoảng 2,5 ô, xuyên được đạn.
- **Cột đá và vách chặn đạn,** nhưng không chặn chiêu Vùng.
- **Vẽ vòng tròn thành hình bầu dục dẹt** cho khớp góc nhìn chéo. Vùng trúng tính theo chân nhân vật.

### Năm loại chiêu

Mỗi chiêu mang đúng một nhãn. Người chơi nhìn nhãn, qua màu viền, là biết phải đáp thế nào.

| Nhãn | Luật | Cách đáp |
| --- | --- | --- |
| Đánh | Đỡ được, parry được | Đỡ, parry hoặc né |
| Đạn | Bay trên mặt đất, đỡ được, bị cột chặn | Bước ngang, đỡ hoặc lướt xuyên |
| Phá đỡ | Không đỡ được, chớp đỏ trước khi ra | Né, hoặc đánh ngắt lúc lấy đà |
| Vùng | Hiện hình trên đất trước khi nổ, không đỡ được | Bước hoặc lướt ra khỏi hình |
| Thân | Khiên, dịch chuyển, uống đan | Chờ hết tác dụng rồi đánh |

[The Hidden Ones](https://thegameswiki.com/the-hidden-ones/wiki/combat-system) dùng đúng kiểu này: sáng xanh là đỡ được, chớp đỏ là phải né. Né tránh được mọi đòn nhưng tốn thể lực. Tuyệt kỹ của họ vẫn né được nếu phản ứng kịp.

### Nhịp ra đòn

Người chơi phản ứng trung bình khoảng [265 mili giây, tức 16 khung hình ở 60 khung/giây](https://ki.infil.net/reaction.html). Đòn lấy đà 19 khung đã sát giới hạn, còn 27 khung thì dễ thấy. Từ đó đề xuất:

| Loại đòn | Lấy đà | Ý đồ |
| --- | --- | --- |
| Đánh thường | 5–8 khung | Không kịp phản ứng, phải đoán |
| Chiêu nhãn Đánh, Đạn | 12–18 khung | Người quen mới đỡ kịp |
| Chiêu Phá đỡ | 26–30 khung | Ai để ý cũng né được |
| Vùng | 36–45 khung | Đủ để đi bộ ra khỏi vòng 1,5 ô |
| Tuyệt kỹ | 45–55 khung, sân tối lại | Căng thẳng nhưng công bằng |

Vòng càng rộng thì báo càng lâu: lấy bán kính chia tốc độ đi, cộng 16 khung phản ứng. Với tốc độ 4 ô/giây, vòng 1,5 ô cần khoảng 39 khung. Vòng rộng hơn 2 ô thì phải lướt mới thoát. Bản đấu qua mạng nên cộng thêm vài khung cho Phá đỡ và Vùng để bù độ trễ.

### Luật giữ trận công bằng

- **Chặn combo vô tận.** [Naruto Mobile](https://news.17173.com/z/hyrz/content/05292016/173002970.shtml) cho người bị đánh thoát combo sau khi mất một lượng máu. Đề xuất: mất 35% máu trong một combo thì văng ra 2 ô và không trúng đòn 1 giây.
- **Một lần khống chế mỗi combo.** Trói, choáng, mê hoặc đều không quá 1,2 giây và không nối tiếp nhau.
- **Nộ cho tuyệt kỹ.** Đầy khi đánh trúng, parry đúng và khi bị đánh. Mỗi hiệp thường đủ dùng một lần.
- **Đường thoát khi bị ép góc.** [DNF Duel](https://dd.nexon.com/en/system/strategy) cho bỏ thanh năng lượng để thoát ra lúc đang đỡ. Đề xuất: tốn nửa thanh nộ để đẩy lùi đối thủ ra mọi phía.

## Chín phái chính đạo

Dòng cuối mỗi bảng là tuyệt kỹ. Chữ in đậm đầu ô giữa là nhãn của chiêu và hình vùng đánh trên đất.

### Kiếm tông

**Kiếm ý:** mỗi chiêu trúng tích 1 tầng, tối đa 3. Tuyệt kỹ tiêu hết số tầng đang có.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Xuyên Vân Kiếm | **Đánh, đường thẳng dài 5 ô.** Lao theo hướng ngắm. Trúng thì bấm lần nữa để đâm tiếp | [Thái Bạch: Thương Long Xuất Thủy](https://game.xiaomi.com/viewpoint/1273179761_1602579125023_16) lao 15 m, trúng mới mở đòn sau |
| Khiêu Nguyệt Kiếm | **Đánh, quạt 120°, xa 2 ô.** Chém vòng rộng, đối thủ khựng 0,5 giây để nối đòn | [Thái Bạch: Phi Diêm Tiễn Tuyết](https://game.xiaomi.com/viewpoint/1273179761_1602579125023_16) |
| Hồi Phong Phi Kiếm | **Đạn, đường thẳng dài 7 ô.** Kiếm bay ra rồi quay về chỗ mình đang đứng. Di chuyển để đổi đường về, trúng được cả hai lượt | [Thanh Vân môn: phi kiếm đánh xa](https://news.17173.com/content/07122022/060146396.shtml) |
| Vạn Kiếm Quy Tông | **Đạn, quạt 60°, xa 8 ô.** Toả ra 3, 6 hoặc 10 phi kiếm tuỳ số tầng kiếm ý | [Thái Bạch: Phi Yến Trục Nguyệt](https://game.xiaomi.com/viewpoint/1273179761_1602579125023_16) cũng ra 3, 6 hoặc 10 nhát |

- **Combo mẫu:** Xuyên Vân, đâm tiếp, Khiêu Nguyệt, ba nhát đánh thường, phi kiếm quay về.
- **Cách gỡ:** bước ngang tránh Xuyên Vân rồi đánh vào hông. Giữ khoảng cách để không cho tích tầng.

### Đạo môn

**Dấu sét:** Chưởng Tâm Lôi để lại dấu trên người 5 giây. Chiêu sét khác trúng người có dấu thì nổ thêm.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Chưởng Tâm Lôi | **Đạn, đường thẳng dài 7 ô.** Quả cầu sét bay theo hướng ngắm, gắn dấu sét | [Thanh Vân môn: dấu sét đánh](https://news.17173.com/content/07122022/060146396.shtml) |
| Dẫn Lôi Quyết | **Vùng, tròn bán kính 1 ô.** Sét giáng xuống chỗ đối thủ đứng lúc bấm, có vòng sáng báo trước | [Thanh Vân môn: Dẫn Lôi Quyết](https://news.17173.com/content/07122022/060146396.shtml) đánh lan sang mục tiêu có dấu |
| Định Thân Phù | **Phá đỡ, đường thẳng dài 6 ô.** Lá bùa bay chậm, trúng thì đứng yên 0,8 giây | [Thanh Vân môn: hai chiêu trấn, định](https://news.17173.com/content/07122022/060146396.shtml) |
| Cửu Tiêu Thần Lôi | **Vùng, ba vòng tròn nối nhau.** Chỉ tay lên trời, sét giáng lần lượt từ gần ra xa theo hướng ngắm, vòng sau rộng hơn vòng trước | [Thần Kiếm Ngự Lôi Chân Quyết](https://news.17173.com/content/07122022/060146396.shtml), tiên thuật nổi tiếng nhất của Thanh Vân môn |

- **Combo mẫu:** Định Thân Phù, Chưởng Tâm Lôi, Dẫn Lôi Quyết nổ dấu.
- **Cách gỡ:** chạy vòng để sét giáng hụt, rồi áp sát, vì mọi chiêu đều phải niệm và bị đánh là ngắt.

### Phật môn

**Phật quang:** đỡ hoặc parry đúng thì sáng 1 điểm. Đủ 3 điểm thì chiêu kế tiếp mạnh hơn và không bị ngắt.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Phật Quang Phổ Chiếu | **Đánh, tròn quanh mình 2 ô.** Vòng phật quang toả ra từ người, trúng mọi phía | Thay chiêu võ hiệp Quét La Hán (27/12/2026) |
| Bất Động Pháp Tướng | **Thân, che mọi hướng.** Pháp tướng vàng ngồi bao quanh mình 1 giây, chặn một đòn kể cả từ sau lưng và dội lại sát thương | Thay chiêu võ hiệp Kim Chung Tráo (27/12/2026) |
| Chân Ngôn Chú Ấn | **Phá đỡ, quạt 150°, xa 2,5 ô.** Niệm chân ngôn, chữ Phạn vàng bay ra thành quạt, choáng người đứng trong đó | Thay chiêu võ hiệp Sư Tử Hống (27/12/2026) |
| Kim Cang Đại Thủ | **Vùng, hai vòng tròn bán kính 2 ô.** Bàn tay vàng giáng xuống điểm ngắm, bàn thứ hai giáng vào chỗ đối thủ vừa chạy tới | [Thiên Âm: Đại Phạn Thiên Nộ](https://game.xiaomi.com/viewpoint/1105011325_1786350794081_100) gọi hai chưởng ảnh rơi xuống |

- **Combo mẫu:** Bất Động Pháp Tướng dội đòn, Chân Ngôn Chú Ấn, Phật Quang Phổ Chiếu.
- **Cách gỡ:** đứng xa ném đạn, hoặc giả vờ đánh để dụ chuông ra sớm.

### Nho môn

**Chính khí:** mỗi chữ trúng tích 1 điểm. Đủ 3 điểm thì ra được tuyệt kỹ mà không cần đầy nộ.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Chữ Trảm | **Đạn, vệt rộng 3 ô, bay 6 ô.** Viết chữ trước mặt, nét mực nằm ngang quét tới | [Nho Thánh Quán](https://www.taptap.cn/moment/586716454284429429) dạy bút và quạt làm vũ khí |
| Quạt Phiến Phong | **Đánh, quạt 90°, xa 3 ô.** Quạt gió đẩy lùi 2 ô, thổi ngược đạn nhỏ | [Nho Thánh Quán: nhánh quạt](https://www.taptap.cn/moment/586716454284429429) |
| Chữ Cấm | **Vùng, ô vuông 3×3.** Viết chữ lên đất, giữ 5 giây. Đứng trong đó thì không lướt được | [Thuần Dương: Thôn Nhật Nguyệt](https://www.bilibili.com/opus/544150078408757324) cấm lướt trong vùng |
| Ngôn Xuất Pháp Tùy | **Phá đỡ, tròn quanh mình 5 ô.** Đọc một lệnh, đối thủ còn trong vòng thì bị khoá một ô chiêu 4 giây. Dùng xong thì cạn thể lực | [Đại Phụng Đả Canh Nhân](https://game.xiaomi.com/viewpoint/1594160806_1782210325435_16): lời nói thành phép là năng lực cốt lõi của Nho gia |

- **Combo mẫu:** đặt Chữ Cấm sau lưng đối thủ, Quạt Phiến Phong đẩy vào, Chữ Trảm.
- **Cách gỡ:** ép sát từ đầu, vì viết chữ chậm hơn vung kiếm.

### Đan tông

**Ba viên đan mỗi trận.** Uống viên thứ ba thì nhiễm đan độc, mất máu chậm. [Mịch Trường Sinh](https://www.3dmgame.com/gl/3848513_3.html) cũng phạt người lạm dụng đan.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Đan Hỏa | **Đánh, quạt 60°, xa 3 ô.** Thổi lửa lò theo hướng ngắm, để lại vệt cháy trên đất 2 giây | [Viêm Ma: Bạo Viêm Chú](https://game.xiaomi.com/viewpoint/1331340595_1726731570872_13) chồng tầng cháy |
| Phục Đan | **Thân.** Chọn hồi máu hoặc tăng tốc. Bị đánh lúc uống thì rơi mất viên | Đan dược trong Hệ thống tu tiên |
| Trấn Lô | **Vùng, tròn bán kính 1 ô.** Lò đan rơi xuống, đứng đó 3 giây như cột đá: chắn đạn và chặn đường. Thổi lửa vào thì nổ rộng 2 ô | Đề xuất, dựa vào hình ảnh lò luyện đan |
| Liên Hỏa | **Đạn, đường thẳng, nổ tròn 2,5 ô.** Đoá sen lửa bay chậm, chạm là nổ. Bấm lần nữa để nổ sớm | [Đấu Phá Thương Khung](https://www.bilibili.com/opus/918447480316624896): Phật Nộ Hỏa Liên của một luyện dược sư |

- **Combo mẫu:** Trấn Lô chặn đường lùi, Đan Hỏa làm nổ lò, đánh thường.
- **Cách gỡ:** canh lúc uống đan mà lao vào. Liên Hỏa chậm nên lướt xuyên qua được.

### Khí tông

**Thu pháp bảo:** món nào ném ra thì phải bay về tay mới dùng lại được.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Phi Hoàn | **Đạn, đường cong xa 5 ô.** Vòng vàng lượn ra một bên rồi về từ bên kia | [Phong Thần: Càn Khôn Quyển](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) |
| Khổn Tiên Thằng | **Phá đỡ, đường thẳng dài 5 ô.** Dây vàng trói rồi kéo đối thủ lại gần | [Phong Thần: Khổn Tiên Thằng](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) tự trói kẻ địch |
| Trấn Sơn Ấn | **Vùng, ô vuông 2×2.** Ấn đá phóng to rồi rơi xuống điểm ngắm, bóng ấn hiện trước và đậm dần | [Phong Thần: Phiên Thiên Ấn](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) |
| Hồ Lô Trảm Tiên | **Phá đỡ, đường mảnh dài 8 ô.** Tia sáng từ hồ lô ghim đối thủ, sau đó đao bay chém xuống. Trượt tia là hụt cả chiêu | [Phong Thần: Trảm Tiên Hồ Lô](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) |

- **Combo mẫu:** Phi Hoàn, Khổn Tiên Thằng kéo vào đúng lúc vòng quay về, Trấn Sơn Ấn.
- **Cách gỡ:** đánh khi cả ba món còn ở ngoài, lúc đó Khí tông chỉ còn đánh thường.

### Trận tông

**Trận kỳ:** cắm tối đa 3 cờ, đối thủ chém gãy được. Hai cờ nối thành một dải trên đất, ba cờ khép thành tam giác.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Cắm Trận Kỳ | **Vùng, dải rộng 1 ô nối hai cờ.** Đối thủ đứng trên dải bị chậm 40% | [Thuần Dương: Sinh Thái Cực](https://www.bilibili.com/opus/544150078408757324) làm chậm đúng 40% |
| Bát Quái Khốn | **Vùng, tròn bán kính 1 ô.** Vòng bát quái mờ trên đất, giẫm phải thì bị giữ chân 1 giây | [Võ Đang: Chân Võ Bát Quái Trận](https://news.17173.com/z/tlbb/content/06162023/154127652.shtml) là bẫy giữ chân |
| Di Hình Hoán Vị | **Thân.** Đổi chỗ tức thì với một lá cờ | Đề xuất, giống cách rối đổi chỗ ở Khôi lỗi môn |
| Bát Môn Sát Trận | **Vùng, tam giác giữa ba cờ.** Mọi cờ cùng nổ, cả khoảng giữa sáng lên. Chỉ có hai cờ thì nổ dọc dải nối | [Thuần Dương: Nhân Kiếm Hợp Nhất](https://www.bilibili.com/opus/544150078408757324) kích nổ các khí trường đã đặt |

- **Combo mẫu:** cắm hai cờ hai bên đối thủ, Bát Quái Khốn ở giữa, đổi chỗ sang cờ phía sau lưng họ, kích nổ.
- **Cách gỡ:** phá cờ ngay khi vừa cắm, đừng để có đủ ba lá.

### Ngự thú tông

**Linh thú có máu riêng** và tự đánh nhẹ. Thú gục thì phải niệm 5 giây mới gọi lại, bằng thời gian [Triệu Hồi Sư trong Blade & Soul](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783) hồi sinh mèo.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Phốc Sát | **Đánh, đường thẳng từ chỗ thú đứng.** Thú lao tới điểm ngắm mà vồ, người vẫn di chuyển được | [Triệu Hồi Sư: Dash](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783) |
| Áp Chế | **Phá đỡ, tròn quanh thú 1 ô.** Thú đè người đang đỡ hoặc đang choáng, chủ đánh tiếp | [Triệu Hồi Sư: Press Down](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783) ghim cả người đang đỡ |
| Linh Thú Hộ Chủ | **Thân.** Thú chạy về đứng chắn giữa chủ và đối thủ, chịu ít sát thương hơn | [Triệu Hồi Sư: Cower](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783) giảm 90% sát thương cho mèo |
| Nhân Thú Hợp Nhất | **Thân.** Khoác hình thú 6 giây, đòn thường thành quạt 150°, xa 3 ô. Hết giờ thú phải nghỉ | [Phàm Nhân Tu Tiên: Kinh Trập Thập Nhị Biến](https://www.bilibili.com/opus/1131711650448015378) hoá thành chân linh |

- **Combo mẫu:** Phốc Sát từ một phía, người áp vào phía kia, Áp Chế khi đối thủ đỡ.
- **Cách gỡ:** đòn diện rộng trúng cả hai. Hạ thú trước thì chủ mất nửa sức.

### Âm luật môn

**Nhịp:** một vòng sáng co lại quanh đàn. Bấm chiêu đúng lúc vòng khép thì sóng âm to hơn.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Cung Âm Nhận | **Đạn, lưỡi cong rộng 2 ô, bay 8 ô.** Xuyên qua đạn khác | [Trường Ca môn: Cung](https://wiki.biligame.com/jx3/%E9%95%BF%E6%AD%8C%E9%97%A8), nội lực thành âm nhận đánh xa |
| Giác Âm Chấn | **Đánh, tròn quanh mình 1,5 ô.** Gảy mạnh một dây, đẩy lùi người đứng gần từ mọi phía | [Trường Ca môn: Giác](https://wiki.biligame.com/jx3/%E9%95%BF%E6%AD%8C%E9%97%A8), một tiếng gảy chấn nhiếp |
| Lưu Ảnh Cầm | **Thân.** Để lại bóng đang gảy đàn. Bóng lặp lại chiêu kế tiếp, nhắm vào cùng một điểm từ góc khác | [Trường Ca môn](https://www.taptap.cn/moment/549592583735610623) có chiêu để bóng lại đánh thay |
| Bát Âm Phá Trận | **Đạn, tám vòng lan ra 6 ô.** Sóng âm toả tròn quanh mình theo nhịp. Đỡ đúng nhịp hoặc lướt xuyên từng vòng | [Lục Chỉ Cầm Ma: Thiên Long Bát Âm](https://www.sohu.com/a/295833997_609772) |

- **Combo mẫu:** Lưu Ảnh Cầm, lùi lại, Cung Âm Nhận từ hai chỗ cùng lúc.
- **Cách gỡ:** áp sát làm lỡ nhịp. Bóng tan khi bị đánh một cái.

## Bảy phái ma đạo và đứng giữa

### Huyết sát tông

**Khát máu:** chiêu trả bằng máu của mình, đánh trúng thì hút lại. Càng ít máu, hút càng nhiều.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Ẩm Huyết Trảm | **Đánh, quạt 180°, xa 2,5 ô.** Trả 5% máu để chém rộng, trúng thì hút lại gấp đôi | [Quỷ Vương tông: Thiên Sát Huyết Quyết](https://news.17173.com/content/07042026/155843836.shtml) |
| Huyết Thuẫn | **Thân.** Trả 10% máu hiện có để đổi lấy khiên. Khiên vỡ thì chiêu kế mạnh hơn | [Yên Vũ Giang Hồ: Huyết Ma Đao Pháp](https://wiki.biligame.com/yanyu/%E6%AD%A6%E5%AD%A6/%E8%A1%80%E9%AD%94%E5%88%80%E6%B3%95) cũng trả 10% lấy khiên |
| Huyết Ảnh Độn | **Thân, đường thẳng dài 4 ô.** Hoá thành vệt máu trên đất, lướt xuyên qua đối thủ và hiện ra sau lưng | [Phàm Nhân Tu Tiên: Huyết Độn Thuật](https://www.bilibili.com/opus/1131711650448015378) |
| Ma Hóa | **Thân.** Chỉ mở khi dưới nửa máu. Trong 8 giây đòn thường thành đao lớn, quạt 150°, xa 3 ô. Hết giờ thì kiệt sức | [Quỷ Cốc Bát Hoang: Ma Sát Đao](https://www.3dmgame.com/gl/3825466_17.html) cũng chỉ dùng lúc ít máu, kéo dài 10 giây |

- **Combo mẫu:** Huyết Thuẫn chịu một đòn, Ẩm Huyết Trảm hút lại, đánh thường.
- **Cách gỡ:** đỡ Ẩm Huyết Trảm là họ mất máu không công. Khi họ ma hoá thì chạy, đừng đổi đòn.

### Quỷ tông

**Gom hồn:** mỗi lần đánh trúng rơi ra một đốm hồn, đi qua để nhặt. Tuyệt kỹ gọi thêm âm binh theo số hồn.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Quỷ Hỏa | **Đạn, bám theo đối thủ.** Lửa xanh bay chậm, đuổi vài giây rồi tắt. Đánh một cái là tan | [Cốt Ma: Cốt Hồn Dẫn](https://www.taptap.cn/moment/749686283067985305) gọi hồn bám vào kẻ địch |
| Cốt Lao | **Vùng, vành tròn bán kính 2 ô.** Vách xương mọc quanh đối thủ trong 3 giây, chừa một lối hở. Đánh vỡ được | [Cốt Ma: Cốt Lao](https://www.taptap.cn/moment/749686283067985305) dựng vách xương 3 giây |
| Hóa Hư | **Thân.** Mờ đi 0,6 giây, đòn thường xuyên qua. Sét và Phật quang vẫn trúng | [Quỷ tu](https://pathtoimmortal.com/glossary/ghost-cultivator/) chuyển giữa có hình và vô hình |
| Bách Quỷ Dạ Hành | **Đạn, ba hàng rộng 5 ô.** Cắm phướn, sân tối lại, ba hàng âm binh lần lượt chạy theo hướng ngắm. Mỗi hàng có một khe hở để lách | [Ma tu: Quỷ Linh Chân Kinh](https://game.xiaomi.com/viewpoint/1408334072_1680835526003_13) gọi quỷ linh đánh ba lần |

- **Combo mẫu:** Cốt Lao vây lại, Quỷ Hỏa thả vào, đứng chặn lối hở, dùng Hóa Hư khi họ đánh ra.
- **Cách gỡ:** chém tan Quỷ Hỏa. Đừng đánh lúc họ đang mờ, chờ hiện hình rồi ra đòn.

### Hợp Hoan tông

**Trăng:** mỗi chiêu trúng làm trăng đầy thêm một phần, bốn phần là tròn. Hình ảnh chỉ dùng múa, lụa và ảo ảnh.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Bán Nguyệt Vũ | **Đánh, tròn quanh mình 1,5 ô.** Xoay người chém hai vòng, vẫn di chuyển được bằng cần điều khiển | [Hợp Hoan phái: thích khách áp sát](https://news.17173.com/content/07042022/152327025.shtml) |
| Huyễn Ảnh | **Thân.** Gọi bóng ở phía bên kia đối thủ, đánh theo mình. Bấm lần nữa để đổi chỗ với bóng | [Hợp Hoan phái: bóng](https://news.17173.com/content/07042022/152327025.shtml) đánh phụ và đổi chỗ được |
| Mê Hồn Linh | **Phá đỡ, quạt 60°, xa 4 ô.** Lắc chuông, đối thủ tự bước về phía mình 1 giây | [Hợp Hoan phái: Mị Hoặc](https://news.17173.com/content/07042022/152327025.shtml) buộc kẻ địch đi về phía mình |
| Nguyệt Mãn Thiên Ảnh | **Đánh, tròn bán kính 3 ô quanh đối thủ.** Chỉ mở khi trăng tròn. Bóng hiện trên viền vòng tròn, lần lượt lao vào giữa | [Hợp Hoan phái: trăng tròn mở tuyệt kỹ](https://news.17173.com/content/07042022/152327025.shtml) |

- **Combo mẫu:** Huyễn Ảnh, Mê Hồn Linh kéo vào giữa, Bán Nguyệt Vũ, đổi chỗ thoát ra.
- **Cách gỡ:** đòn diện rộng xoá bóng. Để ý mặt trăng trên đầu để biết lúc nào nên lùi.

### Ngũ độc môn

**Tầng độc:** mỗi chiêu trúng thêm 1 tầng, tối đa 5. Độc rút máu chậm và hết sau 6 giây không trúng thêm.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Độc Sa Chưởng | **Đạn, đường thẳng dài 6 ô.** Chưởng khí tím, gắn độc | [Ngũ Độc: Độc Sa Chưởng](https://news.17173.com/z/jx/skill/wudu/index.htm), chiêu nhập môn đánh xa |
| Linh Xà Cổ | **Đạn, đường uốn lượn dài 7 ô.** Rắn trườn ngoằn ngoèo trên đất, bước ngang để tránh hoặc đánh một cái là chết | [Ngũ Tiên giáo: Linh Xà Dẫn](https://wiki.biligame.com/jx3/%E4%BA%94%E4%BB%99%E6%95%99) |
| Thiên Thù Võng | **Vùng, tròn bán kính 2 ô.** Mạng nhện phủ xuống đất 4 giây, ai đứng trong đó bị chậm | [Ngũ Tiên giáo: Thiên Thù Dẫn](https://wiki.biligame.com/jx3/%E4%BA%94%E4%BB%99%E6%95%99) |
| Vạn Cổ Phệ Thân | **Phá đỡ, quạt 90°, xa 4 ô.** Đàn cổ trùng ập tới, trúng thì mọi tầng độc nổ cùng lúc | [Ngũ Độc: Vạn Cổ Thực Tâm](https://news.17173.com/z/jx/skill/wudu/index.htm) làm giảm kháng độc |

- **Combo mẫu:** Thiên Thù Võng, Linh Xà Cổ, Độc Sa Chưởng, lùi lại chờ độc ngấm.
- **Cách gỡ:** đánh nhanh và dồn dập, vì phái này không có đòn nặng khi chưa đủ độc.

### Khôi lỗi môn

**Thanh bền của rối:** rối đánh hoặc bị đánh đều hao bền. Cạn thì rối gãy khoảng 8 giây.

Mẫu tốt nhất là [Carl Clover trong BlazBlue](https://www.dustloop.com/w/BBCF/Carl), một nhân vật điều khiển rối. Game đó nhìn ngang, nhưng cách quản lý thanh bền dùng được nguyên vẹn khi nhìn từ trên xuống. Rối của Carl hồi bền khi đứng nghỉ, và gãy thì mất khoảng 13 giây.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Thiết Quyền Lệnh | **Đánh, đường thẳng dài 4 ô từ chỗ rối.** Rối trượt tới đấm, người vẫn tự do di chuyển | [Carl: cú đấm trượt 6D](https://www.dustloop.com/w/BBCF/Carl), rẻ và chắc nhất |
| Khiên Ti Thủ | **Phá đỡ, quạt 90°, xa 2 ô trước mặt rối.** Rối chịu được một đòn, chộp và kéo đối thủ lại | [Carl: đòn 4D](https://www.dustloop.com/w/BBCF/Carl) có giáp và kéo vào |
| Hoán Vị | **Thân.** Người và rối đổi chỗ cho nhau | [Carl: La Campanella](https://www.dustloop.com/w/BBCF/Carl) dời rối về sau lưng Carl |
| Thiên Cơ Khai Tỏa | **Thân.** Trong 5 giây rối không hao bền và đánh nhanh hơn | [Carl: Overdrive](https://www.dustloop.com/w/BBCF/Carl) cho rối đánh không tốn bền |

- **Combo mẫu:** Khiên Ti Thủ kéo vào, đánh thường, Thiết Quyền Lệnh, Hoán Vị ra sau lưng.
- **Cách gỡ:** đánh thẳng vào người, hoặc dụ rối đánh tới khi cạn bền.

### Sát thủ lâu

**Ám Ấn:** đòn trúng từ cung 120° sau lưng đau hơn. Đối thủ xoay mặt lại thì mất lợi thế.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Tẩm Độc Phi Châm | **Đạn, quạt 30°, xa 6 ô.** Ba phi châm, pháp khí tẩm độc, toả ra, trúng thì hơi chậm lại | [Đường Môn: ám khí](https://news.17173.com/z/jx/skill/tm/index.htm), đổi thành pháp khí |
| Mộc Độn Phân Ảnh | **Thân.** Bị đánh trong 0,4 giây thì để lại bóng gỗ và độn ra sau lưng đối thủ | [Assassin: Decoy](https://bladeandsoul.fandom.com/wiki/Assassin) bị đánh thì tàng hình ra sau kẻ đánh |
| Địa Lôi Phù | **Vùng, tròn bán kính 1,5 ô.** Đặt bùa nổ dưới chân, bấm lần nữa để kích | [Assassin: Landmine](https://bladeandsoul.fandom.com/wiki/Assassin) bấm lại thì nổ, làm ngã |
| Vô Thanh Nhất Kích | **Phá đỡ, đường thẳng dài 2 ô.** Ẩn thân thuật 2,5 giây, đi vòng rồi phóng ám ảnh nhận. Vẫn thấy bóng gợn mờ và dấu chân trên đất | [Assassin: Stealth](https://bladeandsoul.fandom.com/wiki/Assassin) cũng để lộ gợn mờ khi đứng gần |

- **Combo mẫu:** Địa Lôi Phù, Tẩm Độc Phi Châm ép lùi vào bùa, kích nổ, Vô Thanh Nhất Kích từ sau lưng.
- **Cách gỡ:** ngừng tay khi thấy thế bắt ấn mộc độn. Lúc họ ẩn thân thì dựa lưng vào cột hoặc mép đài, và nhìn dấu chân trên đất.

### Thương hội

**Túi xu:** vào trận có 10 xu, đánh trúng thì nhặt thêm. Đây là xu trong trận, không phải tiền của người chơi, nên không ai mua được chiến thắng.

| Chiêu | Cách hoạt động | Học từ |
| --- | --- | --- |
| Kim Tiền Tiêu | **Đạn, đường thẳng dài 6 ô.** Búng 1 xu, bấm liên tiếp được 3 lần | [Tiên Kiếm: Đồng Tiền Tiêu](https://www.bilibili.com/opus/782489019441217569) |
| Lạc Bảo Tiền | **Thân, tròn quanh mình 2 ô.** Tung xu có cánh, đạn hay pháp bảo bay vào vòng thì bị thu mất | [Phong Thần: Lạc Bảo Kim Tiền](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html) thu được mọi pháp bảo |
| Thuê Hộ Vệ | **Đánh, đường thẳng dài 4 ô.** Trả 3 xu, một hộ vệ lao ra theo hướng ngắm, chém rồi đi | Đề xuất, dựa trên nét thương hội nhiều tiền |
| Càn Khôn Nhất Trịch | **Vùng, tròn bán kính 1 đến 3 ô.** Ném hết túi xu. Càng nhiều xu thì vòng càng rộng và càng đau, hết xu thì yếu hẳn | [Tiên Kiếm: Càn Khôn Nhất Trịch](https://game.xiaomi.com/viewpoint/1359077112_1619664399493_11) đổi tiền lấy sát thương lớn |

- **Combo mẫu:** Kim Tiền Tiêu ba lần, Thuê Hộ Vệ chặn đầu, đánh thường để nhặt xu.
- **Cách gỡ:** áp sát để họ không nhặt được xu. Sau tuyệt kỹ là lúc phản công.

## Cách né riêng của từng phái

**Bản đề xuất ngày 26/12/2026, chờ Khang duyệt, chưa đưa vào game.** Khang đã chọn hướng này và muốn né hoàn hảo thì được phản kích. Kiếm tông, Đan tông và Nho môn viết kỹ trước vì đang được làm thử. 13 phái còn lại mới ở mức ý tưởng.

### Phần giống nhau

- **Vẫn một nút Né,** đi theo hướng cần điều khiển, dùng chung 3 vạch thể lực như bản chơi thử hiện tại.
- **Thời gian không trúng đòn bằng nhau: 0,15 giây,** đúng như chiêu Đạp Tuyết trong Sổ tay ý tưởng. Các phái khác nhau ở đường đi, dấu vết để lại, đòn phản kích và điểm yếu.
- **Né hoàn hảo thì phản kích.** Né đúng lúc đòn sắp chạm thì nút Đánh sáng lên 0,5 giây. Bấm Đánh trong lúc đó là ra đòn phản kích riêng của phái, trúng thì cơ chế riêng được cộng thêm.
- **Né thường không có phản kích,** nên bấm né liên tục không có lợi.
- **Phản kích đau bằng nhát đánh thường cuối chuỗi,** mỗi lần né chỉ ra một lần. Đối thủ vẫn né được nếu còn thể lực.
- **Cách chống:** ra chiêu lấy đà dài để đối thủ né sớm. Không có đòn thật chạm tới thì không tính là né hoàn hảo.

Hai game Khang chọn làm mẫu cũng đi hướng này. [Where Winds Meet](https://news.17173.com/z/yy16s/content/12262024/145610967.shtml) để lại tàn ảnh và cho một khoảng không trúng đòn khi né sát lúc bị đánh. [The Hidden Ones](https://thegameswiki.com/the-hidden-ones/wiki/combat-system) xem lúc vừa né hoàn hảo là thời điểm để đánh trả.

Giữ 0,15 giây cho mọi phái là để tránh lỗi của Elden Ring. Bước lướt [Bloodhound’s Step](https://eldenring.wiki.gg/wiki/Bloodhound's_Step) ở đó né quá lâu, sau phải giảm hai lần, lần sau giảm riêng cho đấu người với người.

### Ba phái làm trước

|  | Kiếm tông: Yến Ảnh Bộ | Đan tông: Đan Yên Bộ | Nho môn: Chữ Di |
| --- | --- | --- | --- |
| Cách né | Lướt thẳng, rất nhanh | Lùi ngắn, bỏ lại một đám khói đan | Viết một chữ lên đất, tan thành mực rồi hiện ra ở chữ đó |
| Quãng đường | 2,5 ô | 1,8 ô | 3 ô |
| Nét riêng | Bấm Đánh khi đang lướt thì đâm tới một nhát nhẹ | Khói rộng 1 ô, còn 1,5 giây, ai bước vào thì chậm | Đi xuyên qua đối thủ và cột đá |
| **Phản kích** | Lướt xuyên người đối thủ, chém một nhát rồi đứng sau lưng họ | Búng lửa vào khói, khói nổ rộng 1,5 ô, đẩy lùi 1,5 ô và gây cháy | Vung bút từ chỗ vừa hiện ra, nét mực quét quạt 120°, xa 2,5 ô |
| Trúng thì được | Thêm 1 tầng kiếm ý | Đối thủ cháy 2 giây, có khoảng trống để uống đan | Thêm 1 điểm chính khí |
| Điểm yếu | Lướt xong mà không đâm thì khựng 0,2 giây | Phản kích chỉ trúng người đứng gần khói, đòn bắn từ xa thì không trả được | Chậm hơn 0,1 giây, chữ hiện trước nên đối thủ biết điểm đến |
| Hợp với | Người thích áp sát | Người thích giữ khoảng cách, đặt bẫy | Người đoán trước được đòn |
| Học từ | [For Honor](https://twinfinite.net/guides/for-honor-how-to-deflect-attacks/): né vào đúng đòn thì được phản công ngay | [V Rising: Veil of Chaos](https://primagames.com/tips/v-rising-secrets-of-gloomrot-all-spells-listed): lướt đi, bóng để lại phát nổ | [Đại Phụng Đả Canh Nhân](https://game.xiaomi.com/viewpoint/1594160806_1782210325435_16): lời nói thành phép. [Battlerite: Ruh Kaan](https://www.tvtropes.org/pmwiki/pmwiki.php/Characters/Battlerite) né bằng dịch chuyển |

Tên Yến Ảnh Bộ có sẵn trong tài liệu Hệ thống tu tiên. Đan Yên Bộ và Chữ Di là tên mình tự đặt.

### Mười ba phái còn lại

| Phái | Cách né | Phản kích khi né hoàn hảo | Điểm yếu | Học từ |
| --- | --- | --- | --- | --- |
| Đạo môn | Hoá tia sét, lướt xuyên người đối thủ | Sét giáng ngược xuống đối thủ, gắn dấu sét | Vệt sét chỉ rõ hướng đi | [V Rising: Veil of Storm](https://primagames.com/tips/v-rising-secrets-of-gloomrot-all-spells-listed) |
| Phật môn | Gần như đứng yên, thân hoá vàng | Tung một chưởng vàng đẩy lùi 2 ô, thêm 1 điểm Phật quang | Không thoát được chiêu Vùng | [Nioh 2: Phantom](https://www.gamesradar.com/nioh-2-anima-soul-cores-yokai-burst-counters) dựng khiên thay vì tránh |
| Khí tông | Đạp pháp bảo trượt dài 3,5 ô | Một món đang ở ngoài bay về, đập vào lưng đối thủ | Trượt quá đà, khó dừng | Đề xuất, dựa trên Phong Hỏa Luân của Na Tra |
| Trận tông | Lướt ngắn, chỗ cũ hiện vòng trận cản đường | Chỗ cũ mọc một lá cờ, giữ chân đối thủ 0,5 giây | Ngắn, đi ít | [Kiếm Võng 3 mobile: Ngũ Phương Hành Tận](https://news.17173.com/z/jx3m/content/12232019/224300213.shtml) |
| Ngự thú tông | Thú chạy tới cõng đi | Thú quay lại vồ một cái, hồi ít máu cho thú | Thú gục thì chỉ còn bước ngắn | Đề xuất |
| Âm luật môn | Hai bước ngắn liền nhau, bước hai bấm đúng nhịp thì không tốn sức | Gảy một vòng sóng âm quanh mình, chiêu kế tiếp tính là đúng nhịp | Lỡ nhịp thì khựng | [V Rising: Veil of Chaos](https://primagames.com/tips/v-rising-secrets-of-gloomrot-all-spells-listed) lướt được hai lần |
| Huyết sát tông | Hết thể lực vẫn né được, trả bằng 3% máu | Chém một nhát hút lại 3% máu | Né nhiều thì tự cạn máu | [Thục Sơn: Huyết Quang Độn](https://www.sohu.com/a/256916111_648199) đổi máu lấy đường thoát |
| Quỷ tông | Không lướt, tan thành sương và đi nhanh hơn | Tay quỷ thò ra từ sương túm lấy đối thủ, rơi một đốm hồn | Không rời xa được ngay | [Guild Wars 2: Mirage Cloak](https://wiki.guildwars2.com/wiki/Mirage_Cloak) thay cú lăn bằng tăng tốc |
| Hợp Hoan tông | Để bóng lại chỗ cũ, bấm lần nữa để quay về | Bóng ở chỗ cũ chém thay, trăng đầy thêm một phần | Đối thủ có thể đứng chờ ở bóng | [V Rising: Veil of Illusion](https://primagames.com/tips/v-rising-secrets-of-gloomrot-all-spells-listed) |
| Ngũ độc môn | Lướt và rải vệt độc phía sau trong 1 giây | Rắn chui lên từ vệt độc cắn đối thủ, gắn 1 tầng độc | Chỉ phạt người đuổi theo | [Guild Wars 2: Lotus Training](https://guildwars2.com/en/news/meet-the-daredevil-thiefs-elite-specialization) vừa né vừa ném dao gây chảy máu |
| Khôi lỗi môn | Dây tơ kéo người về phía con rối, tối đa 3 ô | Rối lao tới đấm một cú, hồi ít bền | Đối thủ chờ sẵn cạnh rối | [Thiên Đao: Đường Môn](https://m.18183.com/tymyd/201903/1877047.html) đổi chỗ với con rối |
| Sát thủ lâu | Ở gần thì lướt vòng cung ra sau lưng đối thủ | Đâm lưng một nhát | Ở xa thì chỉ lướt ngắn | [Blade & Soul: Shadow Dance](https://bladeandsoul.fandom.com/wiki/Assassin) |
| Thương hội | Ném lại 1 xu để lướt 3 ô | Búng ngược một xu trúng đối thủ rồi thu về 2 xu | Hết xu thì chỉ còn 2 ô | Đề xuất |

## Học từ clip: vật lý và cách làm chiêu

**Bản đề xuất ngày 26/12/2026, chờ Khang duyệt, chưa đưa vào trận.** Mình xem từng khung hình phần chiến đấu trong các clip Khang gửi tối 26/12, chủ yếu là 1962, 1964 và 1965. Mình chỉ xem được hình, không nghe được tiếng. Thời gian bên dưới đếm theo khung hình nên là số gần đúng. Chỉ học cách làm, hình thì tự vẽ.

### Vì sao chiêu của họ nhìn đã mắt

Mỗi chiêu mạnh đều đi đủ bốn bước, và **bước đánh xuống rất ngắn so với bước gom lực và bước dư âm**.

| Bước | Kiếm vàng khổng lồ (1962, giây 4 đến 6) | Loạt chém tụ một điểm (1962, giây 9 đến 10) | Lửa nổ (1965, giây 2 và giây 7) |
| --- | --- | --- | --- |
| Gom lực | Lưỡi kiếm sáng dài dần trên đầu, chân có khí đỏ, ngả ra sau khoảng 0,5 giây | Các nét chém xanh trắng hiện từng nét, chồng lên một điểm trong 0,3 giây | Quả cầu lửa bay tới, có đuôi |
| Đánh xuống | Quét xuống trong khoảng 0,1 giây, để lại vệt hình quạt | Tất cả nét vỡ cùng lúc | Chớp vàng tròn, chỉ vài khung hình |
| Va chạm | Chớp vàng hình sao, đất nứt, đá văng | Mảnh vỡ như kính bắn ra | Vòng lửa lan ra trên đất, hình dẹt theo mặt sàn |
| Dư âm | Khói tối bốc lên rồi tan trong 0,5 giây, vết nứt còn lại | Mảnh rơi xuống, nằm lại khoảng 0,4 giây | Khói cuộn lên, vòng lửa tàn thành đốm nhỏ |

### Vật lý học được

| Họ làm gì | Xem ở đâu | Đưa vào game mình thế nào |
| --- | --- | --- |
| Đòn nặng đẩy người đi xa, máy quay đuổi theo chậm một nhịp | 1965, giây 24 đến 26 | Lực đẩy có ba mức: nhẹ 0,3 ô, nặng 1 ô, hất 2 ô. Văng nhanh lúc đầu rồi trượt chậm dần, chân kéo theo bụi |
| Búa đập đất tạo vòng sóng dẹt, sau đó bụi bò sát mặt đất | 1965, giây 30 đến 31 | Đòn nặng có hai lớp: vòng sóng lan nhanh 0,2 giây, rồi lớp bụi thấp tan trong 0,4 giây |
| Đá, mảnh vỡ văng lên, rơi xuống và nằm lại | 1962, giây 5 và giây 10 | Mảnh có trọng lượng: đá rơi nhanh và nảy một lần, tro và cánh hoa rơi chậm |
| Cây, khúc gỗ, vách đá che được người đứng sau | 1965, cả clip | Người, cột đá và hiệu ứng xếp trước sau theo vị trí chân. Bị che thì hiện viền mờ để không mất dấu nhân vật |
| Xoáy nước có nửa sau nằm sau lưng, nửa trước nằm trước người | 1964, cả clip | Chiêu bao quanh người vẽ thành hai nửa, nửa sau tối hơn, nửa trước sáng hơn |
| Kẻ gục hoá trắng cả người, bay lên rồi tan | 1965, giây 27 và giây 40 | Dùng cho lúc kết liễu, tan thành hạt màu của phái |

Bản chơi thử đã có sẵn đẩy lùi, dội lại ở kết giới, mảnh văng và vết trên sàn. Phần thêm mới là **lớp bụi sát đất, mảnh nặng nhẹ khác nhau, hiệu ứng hai nửa trước sau và viền khi bị che**.

### Áp dụng cho từng chiêu

| Chiêu | Gom lực | Đánh xuống và va chạm | Dư âm |
| --- | --- | --- | --- |
| **Kiếm tông:** Khiêu Nguyệt Kiếm (bản chơi thử là Trảm Nguyệt) | Lưỡi kiếm sáng dài dần, ánh sáng chạy lên mũi | Quét 2 đến 3 khung hình, lõi trắng, viền màu hệ | Vết rạch cong trên sàn, bụi bay theo hướng chém |
| **Kiếm tông:** Vạn Kiếm Quy Tông | Phi kiếm hiện từng thanh một, đếm được 3, 6 hay 10 | Bay ra cùng lúc, thanh cuối chạm mạnh nhất | Kiếm cắm xuống đất rồi vỡ thành mảnh sáng |
| **Đan tông:** Đan Hỏa | Lửa tụ ở miệng lò, sáng dần | Luồng lửa quét theo hình quạt | Vệt cháy trên đất 2 giây, viền rõ vì còn gây sát thương |
| **Đan tông:** Liên Hỏa | Sen lửa mở từng cánh | Chớp tròn, vòng lửa dẹt lan ra đúng 2,5 ô | Khói cuộn lên, cánh sen thành tro rơi chậm |
| **Đan tông:** Trấn Lô | Bóng lò hiện dưới đất, đậm dần | Lò rơi xuống, đất nứt, vòng sóng và bụi thấp | Lò đứng lại 3 giây, che được người đứng sau |
| **Nho môn:** Chữ Trảm | Từng nét bút hiện ra theo thứ tự viết | Nét cuối xong thì cả chữ phóng đi | Mực bắn thành giọt, thấm xuống sàn rồi nhạt |
| **Nho môn:** Chữ Cấm | Chữ viết dần trên đất | Viền ô vuông sáng lên khi có hiệu lực | Mực khô dần để biết sắp hết 5 giây |
| **Đạo môn:** chiêu sét | Vài đốm sét nhỏ trên đất, vẫn thấy sàn | Tia sét giáng, người trúng có viền sáng xanh | Tia nhỏ chạy quanh người đúng bằng thời gian dính dấu sét |

Thời gian gom lực vẫn theo bảng ở mục Nhịp ra đòn. Đánh thường chỉ lấy đà 5 đến 8 khung hình nên không có bước gom lực dài.

### Chỗ không nên học theo

- **Số và chữ chồng lên nhau.** Trong 1962 và 1963, nhiều số sát thương và câu thoại che mất nhân vật. Đề xuất: mỗi người tối đa 3 số cùng lúc, các nhát liên tiếp thì cộng dồn vào một số.
- **Đòn nhỏ nào cũng nổ to.** Trong 1965, quả cầu lửa thường cũng ra chớp, vòng lửa và khói che cả người. Đề xuất: đánh thường chỉ có vệt và tia lửa nhỏ, đủ bốn bước chỉ dành cho chiêu và tuyệt kỹ.
- **Khó biết chỗ nào còn nguy hiểm.** Đề xuất: vùng còn gây sát thương thì sáng và có viền. Vết nứt, khói, mực chỉ để trang trí thì tối, không viền.
- **Hiệu ứng che chân.** Trận 1v1 phải nhìn được chân để né, nên khói bốc lên trên và bụi giữ thật thấp.

## Nên làm phái nào trước

Làm trước **sáu phái đã có mẫu nhân vật**, vì chỉ phải vẽ thêm hướng nhìn và hiệu ứng. Cách ghép nhân vật với phái là đề xuất.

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

- **Cần vẽ thêm hướng.** Sáu nhân vật hiện chỉ có dáng quay ngang. Nhìn từ trên xuống cần thêm hướng xuống và hướng lên; hướng trái lật từ hướng phải.
- **Hiệu ứng xoay tự do, thân người thì không.** Chiêu ngắm được mọi góc, nhân vật quay về hướng vẽ gần nhất. Nhờ vậy không phải vẽ từng chiêu cho từng góc.
- **Mỗi hướng dùng chung vài động tác.** Chiêu Đánh dùng `danh1` đến `danh3` hoặc `dam`, chiêu Đạn và Vùng dùng `phep`, tuyệt kỹ dùng `tuyet`. Động tác `nhay` không cần vẽ lại.
- **Đánh thường cần nhanh hơn.** `danh1` của phần lớn nhân vật chạm ở hình thứ 3, chạy 16 hình/giây, tức khoảng 11 khung ở 60 khung/giây. Muốn đạt 5–8 khung thì tăng tốc đoạn lấy đà.
- **Ngự thú tông và Khôi lỗi môn để sau cùng** vì mỗi trận có thêm một nhân vật phải điều khiển, khó cân bằng nhất.

## Nguồn

Các trang được đọc ngày 25/12/2026. Phần lớn là bài giới thiệu môn phái và trang wiki của người chơi, nên số liệu có thể thuộc phiên bản cũ. Tên Hán Việt của chiêu là phiên âm từ tên gốc.

- **Game đối kháng 1v1:** [The Hidden Ones](https://thegameswiki.com/the-hidden-ones/wiki/combat-system), [Naruto Mobile](https://news.17173.com/z/hyrz/content/05292016/173002970.shtml), [DNF Duel](https://dd.nexon.com/en/system/strategy), [BlazBlue: Carl Clover](https://www.dustloop.com/w/BBCF/Carl), [thời gian phản ứng](https://ki.infil.net/reaction.html)
- **Đánh nhìn từ trên xuống:** [Final Fantasy XIV: hình vùng đánh](https://ffxiv.consolegameswiki.com/wiki/Circle_AoE), [Battlerite](https://segmentnext.com/battlerite-combat-guide/), [cách báo trước đòn của trùm](https://gamineai.com/blog/enemy-telegraph-shape-language-top-down-boss-fights-fast-visual-consistency-audit-2026)
- **Tru Tiên:** [Thanh Vân môn](https://news.17173.com/content/07122022/060146396.shtml), [Hợp Hoan phái](https://news.17173.com/content/07042022/152327025.shtml), [Quỷ Vương tông và Thiên Âm tự](https://news.17173.com/content/07042026/155843836.shtml)
- **Võ Lâm Truyền Kỳ:** [Thiếu Lâm](https://news.17173.com/z/jx/skill/sl/index.htm), [Đường Môn](https://news.17173.com/z/jx/skill/tm/index.htm), [Ngũ Độc](https://news.17173.com/z/jx/skill/wudu/index.htm)
- **Kiếm Võng 3:** [Thuần Dương](https://www.bilibili.com/opus/544150078408757324), [Trường Ca môn](https://wiki.biligame.com/jx3/%E9%95%BF%E6%AD%8C%E9%97%A8), [bóng của Trường Ca môn](https://www.taptap.cn/moment/549592583735610623), [Ngũ Tiên giáo](https://wiki.biligame.com/jx3/%E4%BA%94%E4%BB%99%E6%95%99)
- **Game khác:** [Thiên Nhai Minh Nguyệt Đao: Thái Bạch](https://game.xiaomi.com/viewpoint/1273179761_1602579125023_16), [Thiên Long Bát Bộ: Võ Đang](https://news.17173.com/z/tlbb/content/06162023/154127652.shtml), [Sơn Hải Tẫn Khư: Thiên Âm](https://game.xiaomi.com/viewpoint/1105011325_1786350794081_100), [Quỷ Cốc Bát Hoang: đao](https://www.3dmgame.com/gl/3825466_17.html), [Yên Vũ Giang Hồ: Huyết Ma Đao Pháp](https://wiki.biligame.com/yanyu/%E6%AD%A6%E5%AD%A6/%E8%A1%80%E9%AD%94%E5%88%80%E6%B3%95), [Đại Hiệp Lập Chí Truyện: Nho Thánh Quán](https://www.taptap.cn/moment/586716454284429429), [Tinh Thần Biến: Ma môn](https://game.xiaomi.com/viewpoint/1331340595_1726731570872_13), [Ma tu](https://game.xiaomi.com/viewpoint/1408334072_1680835526003_13), [Cốt Ma](https://www.taptap.cn/moment/749686283067985305), [Blade & Soul: Summoner](https://bladeandsoul.gamepedia.com/Summoner?oldid=2783), [Blade & Soul: Assassin](https://bladeandsoul.fandom.com/wiki/Assassin), [Tiên Kiếm: năm thần kỹ](https://game.xiaomi.com/viewpoint/1359077112_1619664399493_11), [Tiên Kiếm: danh sách chiêu](https://www.bilibili.com/opus/782489019441217569)
- **Truyện, phim:** [Phong Thần: pháp bảo](https://m.163.com/dy/article/DSSA9OOO0526FCKU.html), [Phàm Nhân Tu Tiên: bí thuật](https://www.bilibili.com/opus/1131711650448015378), [Đấu Phá Thương Khung](https://www.bilibili.com/opus/918447480316624896), [Đại Phụng Đả Canh Nhân](https://game.xiaomi.com/viewpoint/1594160806_1782210325435_16), [mười môn âm công võ hiệp](https://www.sohu.com/a/295833997_609772)
- **Đã trích từ tài liệu Hệ thống tu tiên:** [Mịch Trường Sinh](https://www.3dmgame.com/gl/3848513_3.html), [Quỷ tu](https://pathtoimmortal.com/glossary/ghost-cultivator/)
