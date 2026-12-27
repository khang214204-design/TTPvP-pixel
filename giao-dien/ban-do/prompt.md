# Prompt tạo ảnh mẫu màn Bản đồ

Gửi kèm hai ảnh theo đúng thứ tự: `mau/mau-1-phong-cach.png` (khung, màu, nét vẽ của màn Nhiệm vụ đã duyệt) và `mau/mau-2-bo-cuc.png` (bố cục). `mau/bo-cuc-co-chu.png` là bản có chữ để người xem hiểu từng ô, không gửi cho Gemini.

Đã duyệt từ trước: 9 vùng, 9 khu của Trung Châu, vùng mở theo cảnh giới, kiểu vẽ map lớn. Phần dưới đây là đề xuất, chưa duyệt:

- Ba thẻ là ba tầng bản đồ: khu đang đứng, vùng, cả thiên hạ. Dùng các mức cố định thay cho phóng tự do, và nhãn nhỏ chỉ hiện ở mức gần, như [bản đồ của Zelda Breath of the Wild](https://stamen.com/cartographers-play-video-games-a-review-of-the-map-in-the-legend-of-zelda-breath-of-the-wild/).
- Chỗ chưa mở phủ sương, có khoá, chạm vào thì ghi cách mở.
- Bốn nút tròn góc trên phải bật tắt dấu nhiệm vụ, người, truyền tống trận, quái. Quỷ Cốc Bát Hoang cũng [cho lọc dấu trên bản đồ](https://www.taptap.cn/moment/320031163773092889).
- Bảng bên phải cho biết khu đó có gì, và một nút lớn. Đã tới và đã mở truyền tống trận thì nút là Truyền tống, chưa thì là Đi tới, còn khoá thì ghi điều kiện. Where Winds Meet cũng [phải tới tận nơi mở mốc trước](https://www.altchar.com/guides/where-winds-meet-how-to-fast-travel-aqYtz3a5xIEi) rồi mới dịch chuyển được.

Vẽ lại hai ảnh bố cục: `node ma-ve/phac.js mau/vung-khong-nhan.png`.

```
Create one finished game screen mockup, landscape 16:9, highest resolution: the WORLD MAP screen of a top-down pixel art xianxia (cultivation) RPG for phone and PC. Image 1 is a finished screen of the same game: match its UI style exactly (dark navy translucent panels, thin antique gold frames with small Chinese meander corners, cream and gold accents). Image 2 is a rough layout sketch: keep the position and size of every block and the geography of the map, but replace the rough art and plain boxes with beautiful finished artwork.

The map (large left area): one region of a xianxia world seen from high above at an angle, crisp detailed pixel art, daytime, like a living miniature diorama inside the gold frame. Keep every place where the sketch has it: a walled city with a red-roofed hall at the crossroads in the center; a sword sect with teal roofs and a gate on the mountain at the top; a taoist temple with two pagodas at the upper right; a scholar academy beside a lake and bamboo grove at the upper left; terraced rice fields on the left; a small farming village at the lower left; a border market at the bottom center; a spirit stone cave on the right; a sealed dark canyon at the lower right. A river comes down from the mountains, bends around the city and flows out to the right. Dirt roads and bridges connect the places. The cave and the canyon are not unlocked yet: soft pale mist covers them, with only a faint silhouette showing through.

Interface:
- Top left: round back button, then a hexagonal title plate. Top center: three tabs, the middle one active in gold. Top right: four round toggle buttons with simple gold icons (flag, person, teleport array, beast), the last one switched off and dim.
- On the map: nine place markers, each a round icon medallion attached to a small dark name plate, placed just below its location so the buildings stay visible. The city marker is selected and glows gold. The two locked places have gray markers with a padlock. One red diamond quest marker floats above the city. One yellow arrow shows the player on the road left of the city. One round "find me" button in the upper right corner of the map.
- Right panel: at the top a framed pixel art picture of the city seen from above; under it empty space for the place name and two lines of text; a thin divider; three rows with small gold icons (flag, person, teleport array); four small item slots with pixel art items (spirit stone, pill bottle, talisman, scroll); one large gold action button at the bottom.

Leave all title, text, name plate and button areas empty: no letters, no fake text, no numbers, no gray placeholder bars. No health bars, no minimap, no joystick, no characters, no logo, no watermark, no phone frame. Original design, do not copy any existing game.
```

Nếu ảnh ra gần đúng mà lệch một chỗ, nhắn tiếp trong cùng cuộc trò chuyện:

```
Same picture, keep everything else unchanged. Change only: 
```
