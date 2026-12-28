# UX/UI cho game tu tiên pixel

*Cập nhật 26/12/2026. Bản đang chỉnh sửa: [Claude Docs](https://claude.ai/artifact/55czexpvEUa24yVKr93Jfg).*

Game nhìn chếch từ trên xuống, nhân vật đi được mọi hướng. Lúc đánh chỉ có cụm nút và thanh máu, còn mọi bảng tu luyện nằm ngoài trận. Tài liệu này bổ sung phần giao diện mà [Hệ thống tu luyện](he-thong-tu-luyen.md) và [Sổ tay ý tưởng](so-tay-y-tuong.md) chưa có.

- **Di chuyển:** cần bên trái đẩy được 360 độ, né lướt theo hướng đang đẩy.
- **Nhắm chiêu:** chạm nút thì tự nhắm vào địch, giữ rồi kéo thì tự chọn hướng.
- **Báo đòn trên mặt đất:** vùng xanh thì đỡ được, vùng đỏ thì phải né, theo luật màu của The Hidden Ones.
- **Ngoài trận:** mỗi màn chỉ có một nút đỏ là việc chính.
- **Bản vẽ:** 11 màn hình bấm qua lại được ở [Bản vẽ giao diện game tu tiên](https://claude.ai/artifact/VdRMHWM4RNkiZnMBqpDAUk).

Góc nhìn từ trên xuống đã chốt ngày 25/12/2026. Phần còn lại là đề xuất, chưa chốt. Tên chiêu, số liệu và nhân vật trong hình chỉ để minh hoạ.

## Hai game tu tiên làm mẫu

Tàn Đăng Vấn Tiên là mẫu gần nhất: cũng nhìn chếch từ trên xuống, cần bên trái, chiêu xếp vòng cung quanh nút Trảm, có nút Khoá để giữ mục tiêu. Bảng nhân vật, màn vào game và cài đặt cũng rõ ràng. Riêng màn chơi thì rối, vì nhãn sự kiện và thông báo đè lên cảnh.

| Game | Nên học | Nên tránh |
| --- | --- | --- |
| Tàn Đăng Vấn Tiên (4 ảnh chụp màn hình cầm dọc) | Nhân vật đứng giữa, 6 ô trang bị mỗi bên. Tên, cảnh giới, chiến lực ở trên cùng. Chấm nhỏ báo chỗ nâng cấp được. Màn vào game chỉ có một nút lớn. | Hàng biểu tượng sự kiện, nhãn đột phá và thông báo giữa màn hình trong lúc điều khiển nhân vật. |
| [Vô Định Tiên Đồ](https://play.voidpathgrown.workers.dev) (chơi thử bằng tài khoản khách) | 4 mục chính, mục phụ gom vào “Khác”. Màn trang bị: ô đồ bên trái, nhân vật giữa, chi tiết bên phải. Nút tự mặc đồ tốt hơn. Phái ghi rõ điều kiện đã đạt hay chưa. | Nhiều chữ, hợp với game đọc hơn là game đánh nhau. |

Cài đặt của Tàn Đăng Vấn Tiên có đủ thứ game web cần: đồ hoạ, giới hạn FPS, tắt chớp và rung, ba thanh âm lượng, toàn màn hình, cài ra màn hình chính.

## Mẫu chung của các game cùng loại

Game tu tiên giống nhau ở cách bày ngoài trận, còn game đấu tay đôi giống nhau ở cách bày trong trận. Mình ghép hai phần đó lại.

| Mẫu | Thấy ở đâu | Đưa vào game mình |
| --- | --- | --- |
| Đánh, chiêu, đỡ, né là bốn việc chính. Xanh thì đỡ được, đỏ thì phải né, thanh vàng dưới giữa màn hình báo nhịp phản đòn. | The Hidden Ones ([hệ thống đánh](https://thegameswiki.com/the-hidden-ones/wiki/combat-system), [bản chơi thử](https://parallaxstella.squarespace.com/news/2024/12/19/the-hidden-ones-hands-on-preview)) | Giữ nguyên luật màu và thanh nhịp. |
| Nút né và đỡ phải to, không đặt nút ở chỗ ngón cái hay lướt qua. | The Hidden Ones ([cài đặt điều khiển](https://thehiddenonesgame.wiki/guides/controls-and-settings/)) | Né và Đỡ 60 px, có khoảng trống ở giữa. |
| Thứ tự gần ngón cái: né, phản đòn, chiêu chính, chiêu phụ, menu. Có rung khi phản đòn trúng. | Where Winds Meet ([đặt nút](https://boostroom.com/blog/mobile-launch-guide-best-settings-ui), [bản điện thoại](https://www.windcrossings.com/where-winds-meet-mobile)) | Chiêu ở vòng ngoài, menu ở mép trên. |
| Quá nhiều nút ở nửa dưới làm bấm trượt, giao diện bị chê rối. | Where Winds Meet ([bản điện thoại](https://www.windcrossings.com/where-winds-meet-mobile), [bài đánh giá](https://gamingonphone.com/reviews/where-winds-meet-game-review/)) | Tối đa 7 nút trong trận. |
| Máu, chân dung, đồng hồ, số hiệp và combo luôn ở chỗ cố định, liếc là thấy. | DNF Duel ([HUD](https://www.dustloop.com/w/DNFD/HUD)), Guilty Gear ([phân tích](https://uxdesign.cc/can-an-interface-condemn-a-title-guilty-gear-a-practical-approach-to-how-ui-impacts-gameplay-845895b7c70d)) | Hai thanh máu ở trên, đồng hồ ở giữa. |
| Người chơi tự kéo nút, có vài bố cục dựng sẵn. | DNF Mobile ([hướng dẫn](https://game.xiaomi.com/viewpoint/1267481814_1594279855369_13)) | Cho chỉnh vị trí, cỡ và độ mờ trong Cài đặt. |
| Việc chính ở dưới, việc phụ ở trên hoặc gom lại. | Tầm Đạo Đại Thiên ([phân tích](https://www.gcores.com/articles/173969)) | Sảnh có 5 mục ở mép dưới, nút vào lôi đài ở góc phải. |
| Chạm vào ảnh nhân vật để xem tu vi. Tính năng mở dần theo cảnh giới. | Nhất Niệm Tiêu Dao ([màn chính](https://game.xiaomi.com/viewpoint/1267481814_1586488737390_13)), Phàm Nhân Tu Tiên ([hướng dẫn](https://www.bluestacks.com/vi/blog/game-guides/pham-nhan-tu-tien-duyen-khoi/pnttdk-beginners-guide-vi.html)) | Người mới chỉ thấy Đấu và Nhân vật, phần khác mở sau. |

Hai game The Hidden Ones và Where Winds Meet ở đây được tìm hiểu qua bài hướng dẫn và đánh giá bằng chữ. Vị trí nút trên hình là đề xuất dựa theo các bài đó, không phải chép từ ảnh chụp trận đấu.

### Mẫu cho góc nhìn từ trên xuống

Khi địch có thể ở mọi hướng, cách nhắm chiêu quan trọng hơn số nút.

| Mẫu | Thấy ở đâu | Đưa vào game mình |
| --- | --- | --- |
| Có hai cách ra chiêu: thả nhanh vào mục tiêu đang khoá, hoặc kéo để thấy tầm và chọn chỗ. Kéo tới vùng huỷ thì bỏ chiêu. | Vương Giả Vinh Diệu ([cài đặt thao tác](https://www.18183.com/yxzjol/201704/835827.html)) | Chạm là tự nhắm, giữ rồi kéo là nhắm tay, có nút Huỷ. |
| Ở gần thì tự nhắm, ở xa thì tự kéo. Cần di chuyển nên cố định, chiêu lớn đặt gần nút đánh. | Brawl Stars ([hướng dẫn cài đặt](https://ar-pay.com/blog/en/articles/brawl-stars/)) | Đánh thường luôn tự quay về phía địch. |
| WASD để đi, hai nút chuột cho đòn chính, Space, Q, E, R, F cho phần còn lại. | Battlerite, đấu trường nhìn từ trên ([bảng phím](https://www.magicgameworld.com/controls-for-battlerite/)) | Bố cục phím PC mới, nhắm bằng chuột. |
| Mỗi hình trên đất mang một nghĩa: đường thẳng là đòn lao, quạt là đòn quét, vòng tròn là đòn nổ. | [Bài về hình báo đòn](https://gamineai.com/blog/enemy-telegraph-shape-language-top-down-boss-fights-fast-visual-consistency-audit-2026) | Dùng đúng ba hình này cho mọi phái. |
| Ngón tay không cảm được tâm của cần ảo, nên cần dễ bị lệch. | [Bài về hai cần ảo](https://gamedeveloper.com/design/virtual-dual-stick-controls-usability) | Tâm cần tính từ chỗ ngón cái chạm xuống. |

## Các màn hình và đường đi

Bản đầu cần 8 màn. Người chơi luôn về được sảnh, và thua xong thì đấu lại ngay bằng một chạm.

```mermaid
flowchart TD
  A[Vào game] --> B[Sảnh]
  B --> C[Trận đấu]
  C --> D[Kết quả]
  D -- đấu lại --> C
  D -- về sảnh --> B
  D -- đổi chiêu --> H
  B <-- mở và đóng --> P
  subgraph P [Các bảng]
    E[Nhân vật]
    F[Đột phá]
    G[Cài đặt]
    H[Công pháp]
  end
```

Túi đồ, Bản đồ và Tông môn đã có nút ở sảnh nhưng chưa vẽ, vì còn chờ phần map và phái. Ba màn còn lại trong bản vẽ là trận đấu lúc nhắm chiêu, lúc đỡ và lúc né.

## Màn đấu 1v1

Trận đấu nhìn chếch từ trên xuống, thấy trọn mặt lôi đài, hai người đi được mọi hướng. Khung vẽ là 844 x 390 px, cỡ điện thoại cầm ngang.

![Màn đấu 1v1 nhìn từ trên xuống: máu ở mép trên, cần bên trái, cụm nút bên phải](anh/ux-ui/3-tran-dau.png)

**Đổi 28/12/2026 (Khang bảo thu nhỏ như các game khác):** cỡ nhìn thấy trên màn 844 x 390 giờ là Đánh 66, Né và Đỡ 48, tuyệt chiêu 46, chiêu 42, thuốc 40, mini map 82, ba nút trên 32 px. Vùng chạm của mọi nút vẫn từ 44 px. Bảng dưới là cỡ cũ, giữ để xem cách bấm.

| Nút | Cỡ | Điện thoại | PC |
| --- | --- | --- | --- |
| Di chuyển | 116 px | Cần bên trái, đẩy 360 độ, đẩy nhẹ là đi chậm | W, A, S, D |
| Đánh | 88 px | Chạm liên tục ra combo, giữ ra đòn nặng | Chuột trái |
| Né | 60 px | Lướt theo hướng cần, tốn 1 trong 3 vạch thể lực | Space |
| Đỡ | 60 px | Giữ để đỡ, bấm đúng nhịp để phản đòn | Chuột phải |
| Ba chiêu | 52 px | Chạm để tự nhắm, giữ rồi kéo để chọn hướng | Q, E, R |
| Tuyệt chiêu | 56 px | Như chiêu, sáng viền khi đủ linh lực | F |

Nhìn từ trên thì không cần nút Nhảy. Phím trên PC là đề xuất, cho đổi trong Cài đặt.

### Nhắm chiêu

![Giữ nút chiêu rồi kéo: hình quạt màu ngọc hiện trên đất, nút Huỷ ở mép phải](anh/ux-ui/4-nham-chieu.png)

- **Chạm nhanh:** chiêu tự bay về phía địch. Đấu 1v1 chỉ có một mục tiêu nên cách này đủ dùng cho người mới.
- **Giữ rồi kéo:** tầm và hình chiêu hiện trên đất, thả tay là ra chiêu. Dùng để đón đầu lúc địch đang chạy.
- **Đổi ý:** kéo vào nút Huỷ màu đỏ, không mất linh lực.
- **PC:** chiêu bay theo con trỏ chuột.

### Báo đòn

![Đòn xanh: vùng quạt xanh trên đất, thanh vàng trên đầu báo nhịp phản đòn](anh/ux-ui/5-don-xanh.png)

![Đòn đỏ: vòng tròn đỏ dưới chân, phải lướt ra ngoài](anh/ux-ui/6-don-do.png)

- **Vùng xanh:** đỡ được. Bấm Đỡ lúc vạch trắng vào ô vàng trên đầu nhân vật là phản đòn.
- **Vùng đỏ:** không đỡ được, phải ra khỏi vùng.
- **Màu đầy dần:** vùng trên đất đầy hẳn là lúc đòn trúng.
- **Người địch loé cùng màu:** nhìn người hay nhìn đất đều hiểu.
- **Địch đỡ mãi:** khiên tốn linh lực nên không giữ mãi được, và chiêu loại Phá đỡ đánh vỡ khiên.
- **Không chỉ dựa vào màu:** thêm hình dấu và tiếng khác nhau, để người khó phân biệt xanh đỏ vẫn chơi được.

### Thanh trên màn hình và camera

- Máu rút dần về giữa màn hình, phần vừa mất đổi màu nhạt một nhịp rồi mới biến mất.
- Linh lực là thanh mảnh ngay dưới máu.
- Đồng hồ ở chính giữa. Nếu đấu nhiều hiệp thì đếm bằng hình thoi cạnh đồng hồ.
- Vòng dưới chân màu ngọc là mình, màu cam là địch.
- Camera giữ cả hai người trong nửa trái và giữa màn hình, vì cụm nút che góc phải. Hai người ra xa nhau thì camera lùi lại một chút.

## Các màn ngoài trận

Mỗi màn trả lời một câu hỏi của người chơi và chỉ có một nút chính.

### Vào game

![Màn vào game](anh/ux-ui/1-vao-game.png)

Nhân vật đang chơi đứng bên trái, nút Vào game màu đỏ bên phải. Tắt âm nằm ngay ngoài vì nhiều người mở web ở chỗ đông.

### Tạo nhân vật

![Ba thẻ của màn tạo nhân vật trên điện thoại cầm dọc: Tổng, Tóc, Đặc điểm](anh/ux-ui/12-tao-nhan-vat.png)

Cách bày này đã được duyệt ngày 26/12/2026, theo ảnh mẫu của game Sword of Staff. Bấm thử được ở [Tạo nhân vật](https://claude.ai/artifact/HGTUKCPT4KeTZeyzu5z8qw). Kiểu tu, môn phái và vũ khí không nằm ở đây vì đã chốt là chọn trong lúc chơi.

| Phần | Cách làm |
| --- | --- |
| Cảnh trên | Nhân vật đứng lớn giữa cảnh sáng. Thẻ Tóc, Mặt và Tai sừng tự phóng gần, chạm vào nhân vật để đổi. |
| Hàng Mặc thử | Mười bộ áo để xem thử trên người mình. Lúc vào game vẫn mặc áo vải thô. |
| Nút tròn | Xem gần, Hoàn tác, Ngẫu nhiên, Làm lại từ đầu. |
| Bốn thẻ | Tổng (tộc, giới tính, tuổi, màu da), Tóc, Mặt, Đặc điểm (tai và sừng, đuôi và cánh). |
| Ô chọn | Năm ô một hàng, chỉ có hình của đúng món đó. Tên món hiện ở dải dưới tiêu đề. |
| Màu | Chấm tròn có sẵn, ô đầu tiên là màu tự chọn với ba thanh kéo. |
| Tiếp theo | Sang bước đặt đạo hiệu, 2 đến 14 chữ, có nút Gợi ý. |

Tai, sừng, đuôi, cánh là dấu hiệu của tộc. Chọn dấu hiệu của tộc khác thì tộc của nhân vật đổi theo. Ngoại hình không cộng sức mạnh, để đấu 1v1 công bằng. Đủ hình nhìn thẳng cho 12 tộc, chưa xoay được vì thiếu mặt lưng và mặt ngang.

### Màn chính

![Bốn hình màn ngang: màn chính chọn Lịch Luyện, màn chính chọn Luận Kiếm, bản đồ lớn và màn chuẩn bị đấu](anh/ux-ui/13-man-chinh.png)

Màn này đã được duyệt ngày 26/12/2026 và thay sảnh làm nơi vào game đầu tiên. Bấm thử được ở [Màn chính](https://claude.ai/artifact/EsFdFdR6pqxNgMbSYbD7LU). Cả game là màn ngang. Mã nằm ở [giao-dien/man-chinh](../giao-dien/man-chinh).

| Phần | Cách làm |
| --- | --- |
| Hai lựa chọn | Lịch Luyện là cốt truyện, Luận Kiếm là đấu PvP. Chọn phần nào thì cảnh nền đổi theo phần đó. |
| Nút lớn | Chọn xong mới bấm nút lớn để vào: Lên đường hoặc Vào lôi đài. |
| Chuyển cảnh | Nút tắt dần, máy quay bay lên nhìn xuống, sáng mờ rồi hòa sang bản đồ lớn. Vào lôi đài thì máy quay hạ xuống. Chạm lần nữa để bỏ qua. |
| Nền nghiêng nhẹ | Nền dịch theo độ nghiêng điện thoại, ngón tay hoặc chuột. |
| Góc trên | Bên trái là chân dung, tên, cảnh giới, lực chiến. Bên phải là linh thạch, tiên ngọc, thư, cài đặt. |

Các con số, tiên ngọc và Luyện đan mới giữ chỗ. Vùng nào mở và chiêu nào học ở cảnh giới nào cũng chưa chốt.

### Hội thoại

![Bốn hình màn hội thoại: thôn trưởng nghiêm mặt, người chơi giận, lúc chọn câu trả lời, thôn trưởng dịu lại](anh/ux-ui/14-hoi-thoai.png)

Màn này đã được duyệt ngày 26/12/2026. Bấm thử được ở [Hội thoại](https://claude.ai/artifact/AhXCbebbDdaQB3N8vh8ZM4). Mã nằm ở [giao-dien/hoi-thoai](../giao-dien/hoi-thoai).

| Phần | Cách làm |
| --- | --- |
| Chân dung | Người đang nói sáng và nhích lớn hơn, người nghe tối đi. NPC đứng bên trái, người chơi hiện bên phải khi nói. |
| Nét mặt | Đổi theo từng câu, người nghe cũng đổi nét. Có chớp mắt, miệng cử động khi nói, đầu và vai động nhẹ. |
| Khung lời | Chữ hiện dần, ngắt ở dấu phẩy và dấu chấm. Chạm một lần để hiện hết câu, lần nữa để sang câu kế. |
| Câu trả lời | Hai đến ba câu, xếp dọc bên phải, mỗi câu dẫn tới một lời đáp và một nét mặt khác. |
| Ba nút tròn | Xem lại lời cũ, tự chạy, bỏ qua tới chỗ phải chọn. |
| Nhận việc | Nói xong thì tên nhiệm vụ và bước đầu tiên hiện ở góc trên trái. |

NPC dùng tranh có sẵn, người chơi dùng chân dung ghép theo lựa chọn ở màn Tạo nhân vật. Hiện mới có thôn trưởng cử động được, NPC khác làm thêm khi có lời thoại.

### Nhiệm vụ

![Màn nhiệm vụ: danh sách bên trái, bên phải là các bước, thẻ manh mối, phần thưởng và nút Đi tới](anh/ux-ui/15-nhiem-vu.png)

Màn này đã được duyệt ngày 26/12/2026. Bấm thử được ở [Nhiệm vụ và đi map](https://claude.ai/artifact/DZwKmJMYxG3bXdQZnBUvdd). Mã nằm ở [giao-dien/nhiem-vu](../giao-dien/nhiem-vu).

| Phần | Cách làm |
| --- | --- |
| Danh sách | Ba thẻ Chính, Phụ, Tông môn. Việc chưa mở nằm dưới, có khoá và ghi cách mở, giấu tên để không lộ truyện. |
| Các bước | Mỗi bước một dòng, có số đếm. Bước chưa biết để nét đứt. |
| Manh mối | Thẻ giấy nằm ngay trong nhiệm vụ, chạm để đọc lời kể và người kể. Thẻ chưa tìm thấy là mảng mực, chạm vào có gợi ý. |
| Hạn ngày | Ba đèn lồng, hết một ngày thì tắt một đèn. |
| Đi tới | Đóng bảng, nhân vật tự đi tới chỗ cần gặp. |

Phần thưởng của việc chính đang để tạm, vì truyện chưa ghi.

### Lúc đi map

![Lúc đi trong Thanh Hà thành: máu và việc đang theo dõi ở góc trái, mini map ở góc phải, cụm nút ở góc phải dưới](anh/ux-ui/16-di-map.png)

Bộ nút và mini map cũng đã được duyệt ngày 26/12/2026.

| Phần | Cách làm |
| --- | --- |
| Góc trái trên | Ảnh, cảnh giới, máu, linh lực. Dưới là một việc đang theo dõi, chạm để tự đi, đẩy cần thì dừng. |
| Góc phải trên | Mini map tròn, chạm để mở Bản đồ. Cạnh đó là ba nút Nhiệm vụ, Túi đồ, Nhân vật. |
| Mini map | Mũi tên vàng là mình, chấm xanh là người nói chuyện được, ô xanh dương là cổng, ô đỏ là chỗ của nhiệm vụ. Chỗ ở xa thì ô đỏ nằm ở mép và chỉ hướng. |
| Cụm nút | Như trong trận: Đánh, Né, Đỡ, ba chiêu, tuyệt chiêu. Thêm nút uống thuốc có số còn lại. |
| Nói chuyện | Nút chỉ hiện khi lại gần một người. |

### Sảnh

![Màn sảnh: sân tông môn nhìn từ trên xuống](anh/ux-ui/2-sanh.png)

Sảnh là sân tông môn đi lại được, cùng góc nhìn và cùng cần với trận đấu. Góc trên trái có ảnh, cảnh giới, thanh tu vi và một việc cần làm tiếp. Nút Đột phá chỉ hiện khi đủ tu vi. Lại gần nhân vật nào thì mới hiện nút Nói chuyện.

### Kết quả

![Màn kết quả](anh/ux-ui/7-ket-qua.png)

So sánh hai bên bằng bốn con số, để người thua biết mình thiếu gì. Đấu lại là nút lớn nhất.

### Nhân vật

![Màn nhân vật](anh/ux-ui/8-nhan-vat.png)

Sáu ô trang bị quanh nhân vật, ô trống thì mờ đi. Tu vi, khí huyết, linh lực và thế thủ (sức đỡ đòn) nằm bên phải.

### Công pháp

![Màn công pháp](anh/ux-ui/9-cong-phap.png)

Chiêu mang theo được xếp đúng vị trí nút trong trận, nên chọn xong là biết bấm ở đâu. Bên phải là năm bậc thuần thục, từ Nhập môn tới Viên mãn, và nút Thử chiêu.

### Đột phá

![Màn đột phá](anh/ux-ui/10-dot-pha.png)

Nói trước bốn điều: cần gì, cơ hội bao nhiêu, lên cảnh giới thì mở gì, thất bại thì mất gì. Phần thưởng là lựa chọn mới, không phải sát thương, để đấu 1v1 vẫn công bằng.

### Cài đặt

![Màn cài đặt](anh/ux-ui/11-cai-dat.png)

Kéo nút để đổi chỗ, bật hoặc tắt tự nhắm, đổi bên cho người thuận tay trái, giảm chớp sáng, tắt rung.

## Quy tắc hình thức

Nền xanh đêm, chữ kem, mỗi màu nhấn chỉ mang một nghĩa.

| Dùng cho | Mã màu |
| --- | --- |
| Nền bảng, viền bảng | #10162a, #56658c |
| Việc chính, mỗi màn một nút đỏ | #8c2f28, viền #f0b060 |
| Việc phụ đồng ý được, đang chọn | #1f5a55, viền #5cc4a4 |
| Tiêu đề, thứ quý | #f0c766 |
| Chữ chính, chữ phụ | #f2ead2, #b9c3d8 |
| Khí huyết, linh lực, thế thủ | #d24a3c, #3a78d0, #3aa088 |

- **Cỡ nút:** ít nhất 44 px cho nút hay bấm, theo [hướng dẫn của Apple](https://developer.apple.com/design/human-interface-guidelines/game-controls.md).
- **Cỡ chữ:** ít nhất 12 px, chỉ dùng chữ thường có dấu đầy đủ.
- **Khung:** viền pixel 2 px, góc vát, không bo tròn. Icon vẽ 24 x 24 rồi phóng theo bội số nguyên.
- **Phản hồi:** nút bấm xuống phải sáng lên ngay, thêm rung nhẹ nếu máy có.
- **Trong trận:** thanh và hình nhiều hơn chữ, vì mắt đang nhìn nhân vật ([cách làm HUD nhìn bằng khoé mắt](https://gamedeveloper.com/design/perceiving-without-looking-designing-huds-for-peripheral-vision)).

## Kho giao diện và font dùng được

Có thể tự vẽ khung và icon như trong bản vẽ, các kho dưới đây để bù chỗ thiếu.

| Kho | Có gì | Giấy phép |
| --- | --- | --- |
| [Kenney Pixel UI Pack](https://www.kenney.nl/assets/pixel-ui-pack) | 750 mảnh khung, nút | CC0, dùng tự do |
| [Tiny RPG Mana Soul GUI](https://tiopalada.itch.io/tiny-rpg-mana-soul-gui) | Khung, 10 nút, 7 ô trang bị | CC0, tác giả xin đừng đưa vào AI |
| [Game-icons.net](https://game-icons.net/about.html) | Hơn 4.000 icon một màu | CC BY 3.0, phải ghi tên tác giả |
| [Fantasy Minimal Pixel GUI](https://veyroa.itch.io/fantasy-minimal-pixel-art-gui) | Khung và nút kiểu cổ | Ghi CC0, giá từ 1 USD, nên xem lại giấy phép trước khi mua |

Font pixel có đủ dấu tiếng Việt là VT323, Handjet và Tiny5. Press Start 2P, Pixelify Sans, Silkscreen và Jersey thì thiếu dấu, nên đừng dùng cho chữ tiếng Việt. Bản vẽ dùng Be Vietnam Pro cho chữ thường, Noto Serif cho tiêu đề, VT323 cho số. Các font pixel vừa kể đều theo giấy phép OFL, dùng trong game được.
