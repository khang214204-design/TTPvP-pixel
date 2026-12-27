# Sổ tay ý tưởng game pixel, đợt 1

*Cập nhật 25/12/2026. Bản đang chỉnh sửa: [Claude Docs](https://claude.ai/artifact/H4AqfbJSqU4n9fn95d2CLj).*

Bộ tài liệu này hợp nhất với hướng **PvP tu tiên góc nhìn từ trên xuống**: nhân vật pixel nhỏ, nền vẽ chi tiết, ánh sáng điện ảnh và chiêu kiếm để lại dấu vết trên mặt đất. Hướng này là suy ra từ tên TTPvP và từ ba tài liệu cùng chủ đề tiên hiệp, chưa phải quyết định cuối.

Nguồn gồm hai đợt: 7 ảnh và 5 video, rồi 3 ảnh và 4 video. Video được xem qua khung hình trích ra. Phần âm thanh của video chưa được nghe. Các con số thời gian, sát thương và kích thước bên dưới là đề xuất khởi điểm để chơi thử rồi chỉnh.

## Học được gì từ từng tài liệu

| Tài liệu | Điểm đáng học | Dùng vào đâu |
| --- | --- | --- |
| 3230: clip game kiếm hiệp pixel | Kiếm chém rạch lớp tuyết, lộ nền đá và giữ nguyên vết; nắng xiên, bóng đổ dài; hậu cảnh mờ | Chiêu thức, ánh sáng, map tuyết |
| 3229: Tu Tiên Pixel | Làng dưới chân núi và rừng trúc; thác, guồng nước, sen, cá, khói, lửa; trận pháp bát quái; tên vùng hiện khi vào map | Map, tài nguyên môi trường |
| 3202: Ta Làm Tông Sư Trong Tiên Môn | Vệt chém xanh, nổ vàng khi trúng, số sát thương; sàn đấu là bàn cờ vây | Phản hồi đòn đánh, đấu trường |
| 3195: game có trùm Blue Deamon | Trùm lớn hơn nhân vật nhiều lần; thanh máu trùm ở trên; 4 ô chiêu ở giữa, hai bình cầu hai bên; nước bắn khi di chuyển | Trùm, giao diện chiến đấu |
| 3221: Liminaut | Sương mù dày, đèn pin hình nón mở tầm nhìn, cây tiền cảnh che nhân vật | Tầm nhìn, map đêm |
| 3008, 3009: Stardew Valley góc nhìn 2.5D | Mờ phía trên và dưới khung hình, nước lấp lánh, cây có chiều cao | Camera, nước |
| 3197: clip của Dev thích chơi game | Sàn gạch tối, vùng sáng quanh nhân vật, vòng nét đứt báo chỗ tương tác | Hầm ngục, gợi ý thao tác |
| 3220, 3226, 3227, 3228 | Công cụ AI hỗ trợ làm game | Phần Công cụ |

## Bộ chiêu đề xuất

Mỗi nhân vật có đánh thường, lướt và 4 chiêu, vừa với thanh 4 ô kiểu 3195 và vừa ngón tay trên điện thoại.

| Chiêu | Cách hoạt động | Hình ảnh | Gợi từ |
| --- | --- | --- | --- |
| Liên Kiếm (đánh thường) | 3 nhát, nhát cuối đẩy lùi | Vệt cong ngọc bích, đổi hướng mỗi nhát | 3202, 3230 |
| Đạp Tuyết (lướt) | Lướt ngắn, né đòn 0,15 giây | Tàn ảnh mờ, bụi tuyết hoặc nước bắn theo nền | 3230, 3195 |
| Trảm Nguyệt | Chém nửa vòng trước mặt | Trăng khuyết đỏ, rạch nền theo đúng hình cung | 3230 |
| Hồi Phong Kiếm | Xoay 360 độ, kéo địch vào tâm | Vòng đỏ khép dần, để lại vết tròn | 3230 |
| Kiếm Quang | Đánh dấu một điểm, 0,6 giây sau kiếm giáng xuống | Vòng cảnh báo rồi cột sáng vàng lục | 3230 |
| Bát Quái Trận | Đặt trận 5 giây: đồng minh hồi linh lực, địch bị chậm | Vòng bát quái xoay, viền phát sáng | 3229 |
| Khai Sương | Mở tầm nhìn hình nón, lộ địch ẩn nấp | Luồng sáng xé sương | 3221 |
| Hắc Bạch Kỳ (tuyệt chiêu) | Quân đen làm chậm, quân trắng cho đồng minh lướt thêm | Quân cờ rơi, sàn đổi màu theo ô | 3202 |

**Luật công bằng cho PvP:** chiêu mạnh phải có dấu báo trước, phe ta và phe địch khác màu viền, và vùng trúng đòn phải khớp với hình vẽ.

## Cảm giác đánh và VFX

Một đòn trúng nên xảy ra theo thứ tự sau:

1. **Lấy đà** 80–150 ms: nhân vật co người, vũ khí loé nhẹ.
2. **Vệt chém** 3–5 khung hình: lõi gần trắng, viền màu hệ, đuôi mảnh dần.
3. **Chạm** 40–70 ms: dừng hình, mục tiêu chớp trắng, tia lửa bắn theo hướng chém.
4. **Phản lực** khoảng 120 ms: đẩy lùi, rung camera 2–4 px, số sát thương nảy lên.
5. **Dư âm** 0,5–8 giây: vết nứt, vết tuyết hoặc tàn lửa mờ dần.

Khi đấu mạng, chỉ dừng hình của hai nhân vật liên quan, không dừng cả trận. Nên có tuỳ chọn giảm rung và giảm chớp.

**Vết chém trên tuyết** là điểm nhận diện mạnh nhất của bộ tài liệu:

- Vẽ hai lớp nền: đá ở dưới, tuyết ở trên.
- Mỗi chiêu đóng một hình khuyết lên mặt nạ của lớp tuyết.
- Vẽ thành tuyết tối ở mép trên và viền sáng ở mép dưới để tạo độ sâu.
- Tuyết lấp lại sau khoảng 8 giây. Vết chỉ để trang trí, nên máy chủ không cần đồng bộ từng điểm ảnh.

## Ánh sáng và camera

| Hiệu ứng | Cách làm | Mức ưu tiên |
| --- | --- | --- |
| Bảng màu theo cảnh | Phủ màu ấm cho hoàng hôn, xanh lạnh cho tuyết | Làm đầu tiên |
| Bóng đổ dài | Sao chép sprite, nhuộm tối, kéo xiên theo hướng nắng | Làm đầu tiên |
| Bóng mây trôi | Một ảnh nhiễu lớn trôi chậm, trộn kiểu nhân màu | Làm đầu tiên |
| Đèn điểm | Lửa, lồng đèn và chiêu thức phát sáng, chập chờn nhẹ | Bản chơi thử |
| Sương và tầm nhìn | Lớp sương bị khoét bởi hình nón hoặc hình tròn | Map đêm |
| Mờ hậu cảnh | Mờ dải trên và dưới khung hình | Chỉ cảnh dẫn truyện và sảnh |

Trong trận PvP nên tắt mờ hậu cảnh vì nó che đối thủ ở rìa màn hình.

## Âm thanh

Phần này là đề xuất thiết kế, không phải rút ra từ âm thanh của video.

- **Mỗi chiêu có 3 lớp:** tiếng vung, tiếng chạm, tiếng ngân. Lớp chạm đổi theo mục tiêu: áo vải, giáp, đá, nước.
- **Chống lặp:** 3–4 biến thể cho mỗi tiếng, cao độ lệch ngẫu nhiên khoảng 5%.
- **Môi trường theo map:** suối và chim ở làng, gió trong trúc, gió hú và bước chân lún trên tuyết.
- **Nhạc:** sáo và đàn tranh khi khám phá, thêm trống khi vào trận.
- **Ưu tiên nghe rõ:** nhạc nhỏ lại khi có tuyệt chiêu, và âm báo chiêu địch luôn được phát.

## Nhân vật và vật lý

- **Dáng nhân vật:** đầu to, khoảng 48×64 px, viền tối. Tóc và tà áo chuyển động trễ một nhịp.
- **Hoạt ảnh tối thiểu:** đứng, chạy, lướt, 3 nhát đánh, dùng chiêu, trúng đòn, gục. Vẽ hướng xuống, lên và ngang, rồi lật ngang.
- **Va chạm:** thân là hình tròn nhỏ ở chân, vùng trúng đòn tách riêng và lớn hơn. Sắp lớp theo toạ độ chân để đi được sau cây và nhà.
- **Mặt nền:** tuyết chậm 10%, nước nông chậm 20% và lộ vị trí bằng gợn sóng, băng trượt.
- **Mạng:** máy chủ quyết định vị trí và sát thương; máy người chơi dự đoán di chuyển. VFX chạy riêng trên từng máy.

## Map đề xuất

| Map | Vai trò | Điểm riêng |
| --- | --- | --- |
| Làng chân núi | Sảnh chờ | Lò luyện đan, thác nước, trận pháp dịch chuyển vào trận |
| Tuyết Nguyên | Đấu 1v1 | Vết chém trên tuyết, nắng đổi từ ấm sang lạnh theo thời gian trận |
| Trúc Lâm | Đấu 3v3 | Bụi trúc để ẩn nấp, hồ sen ở giữa làm chậm |
| Kỳ Bàn | Đấu xếp hạng | Sàn bàn cờ vây, đối xứng và ít vật cản |
| Rừng Sương | Sinh tồn đêm | Tầm nhìn hẹp, đèn hình nón, trùm lớn ở trung tâm |

Nên làm Tuyết Nguyên trước: map ít vật thể nhưng thể hiện được điểm nhận diện của game.

## Công cụ trong tài liệu

Chưa công cụ nào được cài. Thông tin lấy từ trang giới thiệu của từng dự án, mã nguồn chưa được kiểm tra.

| Công cụ | Làm được gì | Giấy phép | Đánh giá |
| --- | --- | --- | --- |
| [PixelFX](https://explainx.ai/blog/pixelfx-244-pixel-art-effects-claude-code-skill-mit-github-trending-guide-2026) | 244 hiệu ứng pixel vẽ bằng mã, dùng được với Phaser | MIT (font đi kèm thì không) | Nên thử trước, hợp với VFX chiêu |
| [Codixel](https://raw.githubusercontent.com/mankidev/codixel/main/README.md) | Dựng nhân vật và hoạt ảnh pixel từ ảnh mẫu | MIT | Nên thử; cần ảnh mẫu và duyệt từng khung |
| [awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills) | Bộ hướng dẫn cho nhiều engine: shader, tilemap, âm thanh, vật lý | Apache-2.0 | Chỉ lấy phần đúng engine đã chọn |
| [Agent Sprite Forge](https://raw.githubusercontent.com/0x0funky/agent-sprite-forge/main/README.md) | Từ một ảnh nhân vật ra cả bộ hoạt ảnh | MIT | Để sau; bản đầy đủ cần dịch vụ tạo ảnh và video |
| [OpenGame](https://github.com/nexu-io/opengame) | 25 game mẫu, tự chơi thử | Apache-2.0 | Tham khảo cách kiểm thử |
| OC (only-cli) | Rút gọn trang web cho AI đọc | Chưa kiểm tra | Không cần cho game |

**Engine đề xuất: Phaser 4.** Game chạy ngay trên trình duyệt điện thoại, gửi link là đấu được. [Tài liệu Phaser 4.2.1](https://unpkg.com/phaser@4.2.1/skills/v4-new-features/SKILL.md) có sẵn đèn, tự đổ bóng, và các bộ lọc mờ, phát sáng, chỉnh màu. Nếu muốn ưu tiên bản cài trên máy tính thì Godot là lựa chọn thay thế.

## Ý tưởng bổ sung từ đợt 2

Đợt 2 củng cố hướng tu tiên nhìn từ trên xuống và cho thêm bốn thứ còn thiếu: nút bấm trên điện thoại, dấu báo chiêu, map ma đạo và tuyệt chiêu.

| Tài liệu | Điểm đáng học | Dùng vào đâu |
| --- | --- | --- |
| 1829: game tu tiên ở tandangvantien.com | Chạy trong trình duyệt, cầm dọc; cần điều khiển bên trái, nút Trảm lớn, Độn, Khinh và Khoá mục tiêu bên phải; đèn đá sáng trong rừng tối | Nút bấm, đột phá |
| 1825: MMORPG 2D của Nicolas Fernandez | Màn hình ngang, nhìn chéo; nút đánh lớn có các ô chiêu xếp vòng cung; NPC mở đấu trường PvP và bang hội | Nút bấm, sảnh |
| 1546: tuyệt chiêu của MoonwellGames | Chú thích ghi 90 khung vẽ tay cho một tuyệt chiêu; cảnh gần như đơn sắc, chỉ nhấn đỏ | Tuyệt chiêu, trùm |
| 1857: game của Vũ Quyền Linh | Bản đồ thế giới nhìn xa, thành và làng có nhãn tên, mây phủ rìa | Bản đồ thế giới |
| 1858: ARPG của Alex Phan | Vòng đỏ báo vùng nguy hiểm, vòng băng gai, cầu lửa bay cong, khiên cầu vàng, đạn tím toả nhiều hướng, mưa | Báo chiêu, chiêu mới |
| 1859: Tu Tiên Pixel, vùng Ma Môn | Rồng xương tím bay trên biển mây, sét tím và đỏ, vách đá nứt dung nham, cổng đầu lâu, lửa xanh | Map ma đạo, trùm |
| 1860: clip của Lê Tuấn | Chuông vàng úp lên mục tiêu; vòng khí đỏ sẫm bung ra; làng đêm đầy đèn lồng; nắng loang trên đồng hoàng hôn | Chiêu mới, ánh sáng |

### Chiêu thêm

| Chiêu | Cách hoạt động | Cách né | Gợi từ |
| --- | --- | --- | --- |
| Phật Chung Trấn | Chuông rơi xuống, nhốt mục tiêu 1,2 giây; người bị nhốt cũng không nhận sát thương | Bóng chuông hiện trước 0,5 giây | 1860 |
| Huyết Sát Hoàn | Tụ khí rồi bung vòng đỏ, đẩy lùi quanh mình | Lùi ra khi vòng dưới chân sáng lên | 1860 |
| Hàn Băng Trận | Gai băng mọc thành vòng, chặn đường 3 giây | Chạy ra trước khi vòng khép | 1858 |
| Hoả Vũ | Cầu lửa bay cong xuống vùng đã đánh dấu | Rời vòng đỏ | 1858 |
| Hộ Thể Kim Quang | Khiên cầu đỡ một đòn rồi vỡ | Dụ khiên ra bằng đòn nhẹ | 1858 |
| Thiên Lôi | Điểm sáng tụ lại, sét đánh xuống và lan một vòng | Rời điểm sáng | 1859 |

### Báo chiêu bằng hình

- **Vòng đỏ** là vùng của địch, **vòng xanh ngọc** là vùng của phe mình.
- Vòng đầy dần từ tâm ra viền; đầy là chiêu nổ.
- Dùng thêm nét viền khác nhau cho hai phe, để người khó phân biệt màu vẫn đọc được.
- Vòng báo luôn vẽ trên lớp cỏ, tuyết và vết chém, nhưng dưới chân nhân vật.

### Nút bấm trên điện thoại

- **Trái:** cần điều khiển, hiện ở chỗ ngón tay chạm.
- **Phải:** nút đánh lớn ở góc, 4 ô chiêu xếp vòng cung quanh nó, nút lướt sát ngón cái, nút khoá mục tiêu ở trên.
- **Kéo nút chiêu để ngắm,** thả để tung, kéo về ô huỷ để bỏ.
- **Giữa màn hình để trống.** Ở 1829, bảng nhiệm vụ và thông báo che gần hết phần trên, điều nên tránh trong trận PvP.
- **Đề xuất cầm ngang** cho trận đấu, vì thấy đối thủ hai bên xa hơn. Sảnh và túi đồ có thể cầm dọc.

### Map Ma Môn

Map này là đối trọng của làng chân núi, hợp với đấu 3v3 hoặc săn trùm.

- **Bố cục:** các đảo đá nối bằng cầu gỗ trên biển mây, nên bị đẩy khỏi mép là rơi.
- **Nguy hiểm:** sét đánh theo nhịp, luôn có điểm sáng báo trước.
- **Trùm Cốt Long:** thân ghép từ nhiều đốt nối theo đầu, chui xuống mây rồi trồi lên ở chỗ khác. Cách ghép đốt này nhẹ hơn vẽ từng khung cả con rồng.
- **Màu:** nền tím xám, cam dung nham cho chỗ nguy hiểm, xanh ma trơi cho lối đi an toàn.

### Ánh sáng và tuyệt chiêu

- **Làng đêm:** phủ lớp xanh lam tối lên cả map, rồi cộng quầng cam quanh đèn lồng và cửa sổ.
- **Hoàng hôn:** mảng nắng vàng loang trên đất, bóng cùng một hướng, rìa cảnh ngả tím.
- **Tuyệt chiêu:** làm tối nền khoảng 0,3 giây, giữ nhân vật và một màu nhấn. Trong PvP cảnh diễn không quá 0,8 giây và không dừng trận.
- **Khối lượng vẽ:** 90 khung cho một chiêu là quá nhiều ở bản đầu; 12–16 khung cộng VFX bằng mã là đủ để thử.

## Bản chơi thử đầu tiên

Repo TTPvP-pixel hiện chỉ có README, nên có thể bắt đầu sạch. Bản đầu nên gồm:

- [ ] Map Tuyết Nguyên với tuyết rơi, nắng xiên và bóng mây
- [ ] Một kiếm khách có đi, chạy, lướt
- [ ] Liên Kiếm, Trảm Nguyệt và Kiếm Quang, có vết chém trên tuyết
- [ ] Một đối thủ máy để thử cảm giác đánh
- [ ] Âm thanh cơ bản và nút bấm cảm ứng

Đấu mạng làm sau khi cảm giác đánh đã ổn.

## Nên tìm thêm

- Clip đấu PvP thật, thấy rõ hai người chơi và giao diện trận
- Mẫu nhân vật bạn thích, nhất là tỉ lệ đầu và thân
- Nhạc và tiếng động mẫu, kèm tên bài hoặc link
- Giao diện: sảnh, chọn nhân vật, bảng chiêu

Các game trên là tác phẩm của người khác, nên chỉ học kỹ thuật và ý tưởng. Hình, nhạc và tên gọi của game sẽ làm mới hoặc dùng nguồn có giấy phép phù hợp.
