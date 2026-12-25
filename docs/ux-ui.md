# UX/UI cho game tu tiên pixel

*Cập nhật 25/12/2026. Bản đang chỉnh sửa: [Claude Docs](https://claude.ai/artifact/55czexpvEUa24yVKr93Jfg).*

Đề xuất: lúc đánh chỉ để lại nút đánh và thanh máu, còn mọi bảng tu luyện nằm ngoài trận, theo cách các game tu tiên hay làm. Tài liệu này bổ sung phần giao diện mà [Hệ thống tu luyện](he-thong-tu-luyen.md) và [Sổ tay ý tưởng](so-tay-y-tuong.md) chưa có.

- **Trong trận:** cần bên trái, cụm nút bên phải, Đánh to nhất, Né và Đỡ nằm sát ngón cái.
- **Báo đòn bằng màu:** địch sáng xanh thì đỡ được, sáng đỏ thì phải né, như The Hidden Ones.
- **Ngoài trận:** nhân vật đứng giữa, mỗi màn chỉ có một nút đỏ là việc chính.
- **Bản vẽ:** 9 màn hình bấm qua lại được ở [Bản vẽ giao diện game tu tiên](https://claude.ai/artifact/VdRMHWM4RNkiZnMBqpDAUk).

Tất cả là đề xuất, chưa chốt. Tên chiêu, số liệu và nhân vật trong hình chỉ để minh hoạ.

## Hai game tu tiên làm mẫu

Bảng nhân vật, màn vào game và cài đặt của Tàn Đăng Vấn Tiên rõ ràng, nên lấy làm mẫu. Màn chơi của game này thì rối, vì nút, nhãn sự kiện và thông báo cùng đè lên cảnh.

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

Túi đồ, Bản đồ và Tông môn đã có nút ở sảnh nhưng chưa vẽ, vì còn chờ phần map và phái. Màn thứ 9 trong bản vẽ là trận đấu lúc địch ra chiêu.

## Màn đấu 1v1

Ngón cái phải nằm trên nút Đánh, nhích nhẹ là tới Né hoặc Đỡ. Khung vẽ là 844 x 390 px, cỡ điện thoại cầm ngang.

![Màn đấu 1v1: máu ở mép trên, cần bên trái, cụm nút bên phải](anh/ux-ui/3-tran-dau.png)

| Nút | Cỡ | Điện thoại | Phím PC |
| --- | --- | --- | --- |
| Di chuyển | 116 px | Cần bên trái, gạt lên để nhảy | A, D, W nhảy |
| Đánh | 88 px | Chạm liên tục ra combo, giữ ra đòn nặng | J |
| Né | 60 px | Chạm, tốn 1 trong 3 vạch thể lực | L |
| Đỡ | 60 px | Giữ để đỡ, bấm đúng nhịp để phản đòn | K |
| Ba chiêu | 52 px | Chạm, số giữa nút là giây hồi chiêu | U, I, O |
| Tuyệt chiêu | 56 px | Sáng viền khi đủ linh lực | P |

Phím trên PC là đề xuất, cho đổi trong Cài đặt.

### Báo đòn

![Địch sáng viền xanh, thanh vàng báo nhịp phản đòn](anh/ux-ui/4-do-don.png)

- **Viền xanh:** đỡ được, bấm Đỡ lúc vạch trắng vào ô vàng là phản đòn.
- **Viền đỏ:** không đỡ được, phải né.
- **Địch đỡ mãi:** cần có một đòn phá đỡ. Trận chơi thử đang dùng giữ nút Đánh cho việc này.
- **Không chỉ dựa vào màu:** thêm hình dấu và tiếng khác nhau, để người khó phân biệt xanh đỏ vẫn chơi được.

### Thanh trên màn hình

- Máu rút dần về giữa màn hình, phần vừa mất đổi màu nhạt một nhịp rồi mới biến mất.
- Linh lực là thanh mảnh ngay dưới máu.
- Đồng hồ ở chính giữa. Nếu đấu nhiều hiệp thì đếm bằng hình thoi cạnh đồng hồ.
- Combo hiện ở mép trái, không đè lên nhân vật.
- Camera giữ hai người ở khoảng giữa, để cụm nút không che.

## Các màn ngoài trận

Mỗi màn trả lời một câu hỏi của người chơi và chỉ có một nút chính.

### Vào game

![Màn vào game](anh/ux-ui/1-vao-game.png)

Nhân vật đang chơi đứng bên trái, nút Vào game màu đỏ bên phải. Tắt âm nằm ngay ngoài vì nhiều người mở web ở chỗ đông.

### Sảnh

![Màn sảnh](anh/ux-ui/2-sanh.png)

Góc trên trái có ảnh, cảnh giới, thanh tu vi và một việc cần làm tiếp. Nút Đột phá chỉ hiện khi đủ tu vi. Lại gần nhân vật nào thì mới hiện nút Nói chuyện.

### Kết quả

![Màn kết quả](anh/ux-ui/5-ket-qua.png)

So sánh hai bên bằng bốn con số, để người thua biết mình thiếu gì. Đấu lại là nút lớn nhất.

### Nhân vật

![Màn nhân vật](anh/ux-ui/6-nhan-vat.png)

Sáu ô trang bị quanh nhân vật, ô trống thì mờ đi. Tu vi, khí huyết, linh lực và thế thủ (sức đỡ đòn) nằm bên phải.

### Công pháp

![Màn công pháp](anh/ux-ui/7-cong-phap.png)

Chiêu mang theo được xếp đúng vị trí nút trong trận, nên chọn xong là biết bấm ở đâu. Bên phải là năm bậc thuần thục, từ Sơ khuy môn kính tới Đăng phong tạo cực, và nút Thử chiêu.

### Đột phá

![Màn đột phá](anh/ux-ui/8-dot-pha.png)

Nói trước bốn điều: cần gì, cơ hội bao nhiêu, lên cảnh giới thì mở gì, thất bại thì mất gì. Phần thưởng là lựa chọn mới, không phải sát thương, để đấu 1v1 vẫn công bằng.

### Cài đặt

![Màn cài đặt](anh/ux-ui/9-cai-dat.png)

Kéo nút để đổi chỗ, đổi bên cho người thuận tay trái, giảm chớp sáng, tắt rung.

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
