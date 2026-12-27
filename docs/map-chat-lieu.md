# Tài liệu map tu tiên cho game pixel

25 thg 12, 2026 · @Khang

Cả game nhìn **từ trên xuống**. Map làm như clip 1857: một map lớn nhìn chếch từ trên cao, phóng to dần tới thành, rồi vào cảnh nhỏ cũng nhìn từ trên xuống để đi lại và đánh nhau.

Tài liệu này chỉ gom chất liệu và cách làm. Tên vùng, thành và cốt truyện chưa được đặt. Chỗ ghi “đề xuất” là ý chưa duyệt.

## Cách thể hiện map theo clip 1857

Clip được xem qua khung hình trích ra. Đó là map chiến lược kiểu châu Âu, nên chỉ học cách quay và cách bày, còn hình thì đổi sang núi mây, cổng đá, mái cong.

*Diagram: Một map lớn, ba mức nhìn (Ba mức nhìn đề xuất. Mức 1 và 2 học từ clip 1857, mức 3 từ ảnh 1888.)*

1\. Nhìn xa: máy quay trên cao, chỉ có tên vùng\
Rừng trúc\
Băng nguyên\
phóng to, máy quay hạ thấp dần\
2\. Nhìn gần: hiện thành, làng, bí cảnh\
Thành chính\
Làng\
Bí cảnh\
chạm vào thành để đi vào\
3\. Cảnh nhỏ: từ trên xuống, đi mọi hướng\
thấy cả mái và cửa\
lối ra ghi tên nơi tới\
Tên nơi trong hình chỉ là ví dụ kiểu đất.

| Thấy trong clip | Vì sao đẹp | Mang vào game |
| --- | --- | --- |
| Đất cong dần về chân trời, trên có trời và mây | Vừa thấy đường đi vừa thấy thế giới rộng | Giữ nguyên, chân trời là núi mây |
| Càng tới gần thành, máy quay càng hạ thấp | Thành từ chấm nhỏ thành bức tường lớn | Dùng làm đoạn chuyển vào thành |
| Nơi ở xa nhạt và ngả xanh | Mắt tự nhìn vào chỗ gần | Phủ sương theo khoảng cách |
| Rừng rậm bao quanh các khoảng đất trống | Đường đi lộ ra mà không cần vẽ vạch | Rừng, sông, vách núi làm ranh giới vùng |
| Bảng tên có cờ phe, thủ phủ có vương miện | Nhìn là biết của ai, nơi nào quan trọng | Cờ tông môn, dấu riêng cho thành chính |

**Chỗ rối mắt:** lúc nhìn xa, hơn mười bảng tên hiện cùng lúc và chen nhau ở phía trên. Bản đồ Mapbox xử lý bằng hai luật: [bảng tên không bao giờ đè nhau, và mỗi tên chỉ hiện từ mức phóng to đủ chỗ cho nó](https://medium.com/mapbox/map-label-placement-in-mapbox-gl-c6f843a7caaa). Đề xuất cho màn điện thoại:

- Nhìn xa chỉ hiện tên vùng, tối đa khoảng 6 tên.
- Nhìn gần mới hiện thành, làng, bí cảnh.
- Nơi đang có nhiệm vụ luôn được giữ tên.

**Ảnh 1888 (Trạm Đá Cửa Rừng)** cho thêm ba ý về cảnh nhỏ: đường đá sáng dẫn thẳng qua cổng, đèn vàng nổi trên nền đêm xanh, và lối ra ghi sẵn tên nơi sẽ tới. Phần rối là chữ và nút che gần hết một phần ba màn hình phía trên, không phải do cảnh vẽ.

### Cách làm trên web

| Cách | Làm thế nào | Được | Mất |
| --- | --- | --- | --- |
| Giả phối cảnh bằng Phaser | Vật ở xa vẽ nhỏ lại, xếp sát chân trời, phủ sương | Nhẹ, giữ nét pixel, chung một bộ mã | Máy quay chỉ tới lui, không xoay tự do |
| Map 3D bằng three.js | Mặt đất 3D, cây và thành là hình pixel dựng đứng, uốn cong khi vẽ | Giống clip nhất | Nặng hơn, phải nối hai bộ mã |

Đề xuất thử cách đầu trước vì phần lớn người chơi dùng điện thoại. Cả hai chưa được chạy thử.

Nếu làm 3D, game Blightbound đã [uốn cong thế giới ngay lúc vẽ](https://gamedeveloper.com/business/bending-blightbound-s-world-to-lower-the-horizon): càng xa máy quay càng hạ thấp, còn luật chơi vẫn tính trên mặt phẳng. Họ dặn mặt đất phải chia đủ nhỏ, nếu không thì vật nhỏ sẽ nổi lên khỏi đất.

## Truyện và game chia thế giới thế nào

Mẫu chung là **mỗi cảnh giới một vùng**, vùng sau khắc nghiệt hơn và nhiều cơ duyên hơn.

**Quỷ Cốc Bát Hoang (鬼谷八荒)** là ví dụ rõ nhất. Phải [mở được vùng mới thì mới đột phá tiếp](https://gl.ali213.net/html/2021-2/563561.html).

| Cảnh giới | [Vùng cần tới](https://steamcommunity.com/sharedfiles/filedetails/?id=2451328055) | Kiểu đất, đoán theo tên |
| --- | --- | --- |
| Luyện Khí, Trúc Cơ | Vĩnh Ninh Châu, Lôi Trạch | Đồng bằng yên ổn, đầm lầy sét |
| Kết Tinh, Kim Đan | Hoa Phong Châu, Thập Vạn Đại Sơn | Núi non trùng điệp |
| Cụ Linh, Nguyên Anh | Vân Mạch Châu, Vĩnh Hằng Băng Nguyên | Mây núi, băng tuyết |
| Hoá Thần, Ngộ Đạo | Mộ Tiên Châu | Tiên cảnh lúc chiều tà |
| Đăng Tiên | Xích U Châu, Thiên Nguyên Sơn | Đất đỏ, núi trời |

[Một nguồn khác](https://shouyou.3dmgame.com/gl/548790.html) xếp vài vùng cuối hơi khác. Tên vùng là của game đó nên không dùng lại.

**Phàm Nhân Tu Tiên** chia theo thế lực: vùng Thiên Nam có [nhiều nước nhỏ, chính đạo, ma đạo và liên minh mỗi bên giữ một nước](https://www.bilibili.com/opus/1109413516027101201). Trên cùng dãy Vân Mộng Sơn có ba phái, mỗi phái một nhánh núi. Nhờ vậy ranh giới vùng cũng là ranh giới xung đột.

Bài học từ các game khác:

- **Map lớn phải có việc để làm.** IGN Trung Quốc chê map của Wandering Sword [đi chậm, ít trạm dịch, không có sự kiện, không có bản đồ thu nhỏ](https://k.sina.com.cn/article_7494874950_1bebab746027019s73.html), trong khi thị trấn thì được khen.
- **Thời tiết gọi quái.** Ở Quỷ Cốc Bát Hoang, [nắng gọi yêu thú hệ hoả, mưa hệ thuỷ, mưa to hệ lôi, âm u hệ phong](https://www.taptap.cn/moment/625710246504958283).
- **Khu nhỏ, có thưởng, rồi đi tiếp.** Sea of Stars [chia màn thành từng khu vừa miếng, và mở lại đường cũ khi có món đồ di chuyển mới](https://mobilesyrup.com/2023/09/11/sea-of-stars-level-design-sabotage-studio-thierry-boulanger-interview/). Với tu tiên, món đồ đó là khinh công, phi kiếm, tị thuỷ châu.

## Kho vùng đất từ sách cổ

[Hải Nội Thập Châu Ký (海内十洲记)](https://m.guwendao.net/guwen/bookv_502edfeea40c.aspx) là sách cổ Trung Hoa tả mười châu và các đảo tiên. Sách đã hết bản quyền từ lâu nên tên và chi tiết đều dùng được. Mỗi nơi có sẵn một điểm lạ để làm luật chơi.

| Nơi | Sách tả gì | Gợi ý cho map |
| --- | --- | --- |
| Viêm Châu, biển Nam | Núi rừng lửa; Phong Sinh Thú đốt không cháy, giết rồi sống lại | Trùm chỉ chết khi tìm đúng cây xương bồ |
| Phượng Lân Châu, biển Tây | Nhược Thuỷ bao quanh, lông hồng cũng chìm | Không bơi, không bay thấp được; phải tìm lối khác |
| Tụ Quật Châu, biển Tây | Cây phản hồn thơm mấy trăm dặm, kêu như bầy trâu rống | Mùi hương dẫn đường, tiếng cây làm choáng |
| Lưu Châu, biển Tây | Đá Côn Ngô luyện kiếm chém ngọc như bùn | Mỏ quặng, nơi rèn vũ khí |
| Huyền Châu, biển Bắc | Nhiều gò núi, gió lớn, tiếng như sấm | Gió đẩy nhân vật, sét đánh theo nhịp |
| Trường Châu, biển Nam | Cây to hai nghìn vòng ôm, còn gọi là Thanh Khâu | Rừng khổng lồ, hợp với Hồ tộc |
| Doanh Châu, Đông Hải | Núi ngọc cao nghìn trượng, suối ngọc như rượu | Vùng hồi phục, thành thị tiên |
| Sinh Châu, Đông Hải | Không nóng không lạnh, cỏ linh chi mọc quanh năm | Vùng khởi đầu, linh điền |
| Thương Hải Đảo, biển Bắc | Không có gió mà sóng cao trăm trượng | Đường biển nguy hiểm, cần thuyền tốt |
| Phù Tang, biển Đông | Cây cao mấy nghìn trượng, chín nghìn năm mới có quả | Leo lên theo chiều dọc, sự kiện hiếm |
| Côn Lôn, phía Tây Bắc | Nhược Thuỷ vây quanh, đài vàng lầu ngọc | Vùng cuối game |

Nguồn thứ hai là **động thiên phúc địa** của Đạo giáo: [10 động thiên lớn, 36 động thiên nhỏ và 72 phúc địa](https://en.wikipedia.org/wiki/Grotto-heavens), thường là hang núi nơi tiên ở. Danh sách này rất hợp để làm bí cảnh nhỏ rải khắp map.

## Cảnh nhỏ: tông môn và bí cảnh

### Tông môn

Quần thể Võ Đang có sẵn [một tuyến leo núi](https://temples.org/zh/temples/china/wudang-mountains) làm khung cho map tông môn:

1. Cổng đá dưới chân núi.
2. Bậc đá xuyên rừng rậm.
3. Cung lớn giữa núi, cột gỗ to, mái ngói lục, vàng, lam.
4. Điện đục thẳng vào vách đá.
5. Kim Điện bằng đồng mạ vàng trên đỉnh cao nhất.

Đạo quán trên đất bằng thì xếp theo trục giữa: [bài phường, sơn môn, Linh Quan điện, Ngọc Hoàng điện rồi các điện sau](https://www.maigoo.com/top/442828.html).

Các nơi có chức năng, theo [danh sách của Quỷ Cốc Bát Hoang](https://wiki.biligame.com/ggbh/%E5%AE%97%E9%97%A8):

- **Học và luyện:** tàng kinh các, diễn võ đường, võ đài.
- **Nhận việc và mua đồ:** nghị sự đại sảnh, sảnh nhiệm vụ, tụ bảo lâu.
- **Chăm sóc:** viện chữa thương, đỉnh nuôi thần thú.
- **Đi lại và chiến tranh:** truyền tống trận, phong hoả đài.

### Bí cảnh

Bí cảnh hay nhờ **luật vào**. Huyết Sắc Cấm Địa trong Phàm Nhân Tu Tiên [chỉ cho Luyện Khí kỳ vào, năm năm cấm chế mới yếu đi một lần, mỗi lần năm ngày, và phải có nhiều người Kết Đan cùng phá mới mở](https://news.qq.com/rain/a/20250803A05R0L00?app=news&id=20250803A05R0L00&path=a&redirect_pc=1). Luật này giữ người mạnh ở ngoài nên trận bên trong mới cân.

Các kiểu bí cảnh thường gặp, gom theo hiểu biết chung về thể loại:

| Kiểu | Bối cảnh | Luật chơi gợi ý |
| --- | --- | --- |
| Vườn thuốc cổ | Ruộng thuốc hoang, yêu thú canh | Hái càng lâu càng nhiều kẻ địch |
| Động phủ di lưu | Hang đá, thư phòng, trận pháp giữ cửa | Phá trận nhãn mới vào phòng sau |
| Cổ chiến trường | Cờ gãy, giáp rỉ, oán hồn | Đêm quái mạnh, ngày nhặt đồ |
| Kiếm trủng | Nghìn thanh kiếm cắm trên đất | Thắng kiếm linh thì được kiếm |
| Thí luyện tháp | Mỗi tầng một cảnh | Càng lên càng khó, có bảng xếp hạng |
| Huyễn cảnh | Cảnh quen nhưng sai chi tiết | Tìm chỗ sai để thoát |

## Góc nhìn trong cảnh nhỏ

Cảnh nhỏ dùng góc **từ trên xuống, hơi chếch**: thấy mái nhà lẫn mặt trước, thấy cả người nhân vật. Hầu hết tài liệu đã gom dùng góc này, như ảnh 1888, clip 3230 và clip 1858. Ảnh 1888 là mẫu gần nhất.

- **Đi được mọi hướng.** Nhân vật cần hình nhìn xuống, nhìn lên và nhìn ngang; hướng ngang lật lại được cho trái và phải.
- **Đấu 1v1 trên cả mặt sân.** Né và vòng ra sau lưng có ích hơn, nên sân cần khoảng trống ở giữa và vật cản ở rìa.
- **Thấy trước đòn dưới đất.** Vòng báo chiêu, vết chém và trận pháp hiện rõ hơn so với nhìn ngang.
- **Lối ra có tên.** Mỗi cổng ghi sẵn nơi sẽ tới, như Lối về Đa Khẩu Trấn trong ảnh 1888.

## Cách vẽ map pixel

### Mặt đất và vật thể

Xếp từ dưới lên: đất, đường đá và nước, bóng đổ, vết chém và vòng báo chiêu, nhân vật cùng cây và nhà, mái che và tán cây, rồi sương và ánh sáng.

- **Một góc chếch cho mọi thứ.** [Nhà, rương, đèn mà lệch góc nhau thì lộ ngay](https://www.slynyrd.com/blog/2019/9/18/pixelblog-21-top-down-objects).
- **Nền đất ít màu.** [Nhiều màu hoặc tương phản mạnh làm đất bị nhiễu](https://slynyrd.com/blog/2019/8/27/pixelblog-20-top-down-tiles) và nuốt mất nhân vật. Chỗ nối cỏ với đường cần bộ ô chuyển tiếp riêng.
- **Vách núi tạo độ cao.** [Vẽ mặt trước của vách trước, rồi mới tới mặt xéo 45 độ; bóng vách ngắn và dài bằng nhau](https://www.slynyrd.com/blog/2023/3/26/pixelblog-43-top-down-tiles-part-2). Nước chỉ cần hai khung hình là chuyển động được.
- **Rừng từ cây tròn.** [Cây dáng tròn, đối xứng, xếp so le chồng lên nhau](https://www.slynyrd.com/blog/2019/9/18/pixelblog-21-top-down-objects) thành tán rừng; đổi màu để bớt lặp.
- **Đi được ra sau nhà.** Ai có chân ở thấp hơn trên màn hình thì vẽ đè lên trước. Khi nhân vật khuất sau mái hoặc tán cây thì làm mờ phần che.
- **Map lớn nhìn xa thì phủ sương.** [Càng xa càng giảm đậm, sáng lên và ngả về màu trời](https://www.slynyrd.com/blog/2026/5/27/pixelblog-62-landscape-backgrounds).
- **Màu theo mùa.** Hoạ sĩ Quách Hy thời Tống tả [núi xuân nhẹ như cười, hè xanh lam, thu sáng sạch, đông buồn lặng](https://en.wikipedia.org/wiki/Guo_Xi). Mỗi mùa là một bảng màu.

### Ánh sáng và không khí

| Hiệu ứng | Cách làm | Nguồn học |
| --- | --- | --- |
| Một cảnh, nhiều giờ | Bảng đổi màu theo giờ và theo vùng, không vẽ lại cảnh | [Graveyard Keeper](https://www.gamedeveloper.com/programming/graveyard-keeper-how-the-graphics-effects-are-made) dùng 10 bảng |
| Sương lưng chừng | Dải mây ngang che phần trên của nhà và cây | [Graveyard Keeper](https://www.gamedeveloper.com/programming/graveyard-keeper-how-the-graphics-effects-are-made) |
| Cỏ cây đung đưa | Ngọn lệch nhiều, gốc đứng yên, mỗi bụi lệch nhịp | [Graveyard Keeper](https://www.gamedeveloper.com/programming/graveyard-keeper-how-the-graphics-effects-are-made) |
| Đèn lồng, đuốc | Đèn động kèm hình chỉ hướng bề mặt | [Phaser 4](https://phaser.io/news/2026/05/phaser-4-dynamic-lighting); chỉ bật cho vật cần vì tốn máy |

### Ghép map

- **Phần mềm:** [Tiled](https://github.com/mapeditor/tiled/wiki/Phaser) xuất JSON là Phaser đọc được. LDtk miễn phí, mã mở theo giấy phép MIT, nhưng [đường xuất sang Tiled chỉ là cách tạm](https://ldtk.io/docs/game-dev/exporting-tiled-tmx/).
- **Map rộng:** Phaser 4 có [lớp ô chạy trên GPU, tới 4096 × 4096 ô](https://docs.phaser.io/api-documentation/class/tilemaps-tilemapgpulayer), hợp cho mặt đất nhìn từ trên xuống nhưng chỉ dùng được một bộ ô mỗi lớp.

## Bộ hình lấy về được

Nhân vật của game cao khoảng 105 px, nên ô 16 px đặt cạnh sẽ lệch cỡ điểm ảnh. Đề xuất chỉ dùng các bộ này để dựng thử, còn map chính thì vẽ mới cho khớp nét. Chưa bộ nào được tải về.

| Bộ | Có gì hợp với góc từ trên xuống | Giá và quyền dùng | Dùng AI |
| --- | --- | --- | --- |
| [Chinese Wuxia Tileset](https://comshadow.itch.io/chinese-wuxia-tileset) | Trấn cổ, đền, quán trọ, tông môn, rừng trúc; đúng góc nhìn | 3,99 USD, bán game được, không bán lại bộ hình | Có hỗ trợ |
| [Oriental Roof Tiles](https://opengameart.org/content/oriental-roof-tiles) | Ô mái ngói Á Đông, khoảng 32 px | CC0, dùng tự do | Không ghi |
| [Xianxia Pixel Pack](https://willyee.itch.io/xianxia-pixel-pack) | Hiệu ứng phép và vũ khí; phần đất vẽ nhìn ngang nên không hợp | CC0, dùng tự do | Có, Gemini |

Ba bộ khác đúng chủ đề nhưng trang không mở được để kiểm quyền dùng: Ancient Chinese Town của kaymue (có bản miễn phí), Jiangnan Water Town và Jingcheng City của Cute SCKR. Tìm theo tên trên itch.io là ra.

**Tranh cổ để học bố cục:** bảo tàng Met cho [tải và dùng tự do các ảnh có dấu Open Access](https://www.metmuseum.org/zh/policies/image-resources). Bức cuộn [Buddhist Temples amid Autumn Mountains](https://metmuseum.org/art/collection/search/40106) dài hơn 3 mét, vẽ sông núi, làng và chùa nối nhau theo chiều ngang, hợp để học cách đặt làng, chùa và đường đi giữa núi.

## Còn cần tìm

- Clip map thế giới của một game tu tiên có cách quay giống clip 1857
- Hình thành trì, tông môn, bí cảnh mà bạn thích, mỗi loại một hai hình
- Cách đi lại trên map lớn: đi bộ, cưỡi phi kiếm hay chạm là tới
