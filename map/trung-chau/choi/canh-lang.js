// Khu 1, Làng (Vãn Hòa thôn), góc chéo. Toạ độ sàn u (xuống phải), v (xuống trái), gốc ở giếng.
CANH.lang = (() => {
  const P = (u, v) => [u - v + 1750, (u + v) / 2 + 1060];
  return taoCanh({
    ten: 'Vãn Hòa thôn', duong: 've/lang/', gioi: [36, 96, 3570, 2160], batDau: P(110, 150), sang: 'ruong', tam: 760,
    sanTap: [1910, 1735], hinhNom: [[1910, 1590], [1785, 1625], [2035, 1625]],
    cua: [{ o: [3410, 100, 3600, 280], canh: 'ruong', den: [370, 1948], huong: 'len' }],
    loiRa: [[...P(0, -1520), 170, 'Lối lên Ruộng bậc thang'], [...P(1560, 50), 170, 'Lối ra Phường thị biên (chưa vẽ)']],
    nguoi: [['to-van-nuong', 'Tô Vân Nương', ...P(-520, -190)], ['khuong-bach-nien', 'Khương Bách Niên', ...P(-140, 700)], ['chu-thu-dien', 'Chu Thủ Điền', ...P(750, -385)], ['luc-tieu-man', 'Lục Tiểu Mãn', ...P(-70, 215)], ['canh-kho', 'Người canh kho', 3040, 1316], ['vo-gac-cong', 'Vợ người gác cổng', 2330, 744]],
    noi: [['Giếng làng', ...P(0, 0), 250], ['Nhà mình', ...P(-560, -190), 260], ['Nhà trưởng làng', ...P(800, -400), 300], ['Nhà thuốc', ...P(-140, 640), 240], ['Sân tập', ...P(680, 520), 330], ['Cổng làng', ...P(0, -720), 190], ['Chuồng gà', ...P(-1040, -340), 130], ['Lều trâu', ...P(-1010, -110), 130], ['Vườn rau', ...P(-900, 160), 190]],
  });
})();
