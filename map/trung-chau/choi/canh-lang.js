// Khu 1, Làng (Vãn Hòa thôn), góc chéo. Toạ độ sàn u (xuống phải), v (xuống trái), gốc ở giếng.
CANH.lang = (() => {
  const { it } = Chung, MAU = ['#8bd0da', '#c9eeea', '#2a6f99'];
  const P = (u, v) => [u - v + 1750, (u + v) / 2 + 1060];
  return taoCanh({
    ten: 'Vãn Hòa thôn', duong: 've/lang/', thu: true, gioi: [36, 96, 3570, 2160], batDau: P(110, 150), sang: 'ruong', tam: 760,
    sanTap: [1910, 1735], hinhNom: [[1910, 1590], [1785, 1625], [2035, 1625]],
    cua: [{ o: [3410, 100, 3600, 280], canh: 'ruong', den: [370, 1948], huong: 'len' }, { o: [2440, 60, 2680, 150], canh: 'hang', den: [330, 1850], huong: 'ngang' }],
    loiRa: [[...P(0, -1520), 170, 'Lối lên Ruộng bậc thang'], [...P(1560, 50), 170, 'Lối ra Phường thị biên (chưa vẽ)'], [2570, 170, 150, 'Lối lên Hang linh thạch']],
    nguoi: [['to-van-nuong', 'Tô Vân Nương', ...P(-520, -190)], ['khuong-bach-nien', 'Khương Bách Niên', ...P(-140, 700)], ['chu-thu-dien', 'Chu Thủ Điền', ...P(750, -385)], ['luc-tieu-man', 'Lục Tiểu Mãn', ...P(-70, 215)], ['canh-kho', 'Người canh kho', 3040, 1316], ['vo-gac-cong', 'Vợ người gác cổng', 2330, 744]],
    noi: [['Giếng làng', ...P(0, 0), 250], ['Nhà mình', ...P(-560, -190), 260], ['Nhà trưởng làng', ...P(800, -400), 300], ['Nhà thuốc', ...P(-140, 640), 240], ['Sân tập', ...P(680, 520), 330], ['Cổng làng', ...P(0, -720), 190], ['Chuồng gà', ...P(-1040, -340), 130], ['Lều trâu', ...P(-1010, -110), 130], ['Vườn rau', ...P(-900, 160), 190], ['Miếu thổ địa', 440, 1920, 210], ['Cầu qua suối', 770, 1760, 150], ['Nhà kho', ...P(1390, -90), 200]],
    matNuoc({ g, tg, trong }, L) { // gợn sóng trôi xuôi suối
      const t = it ? 0 : tg, D = L.suoi, R = L.rSuoi - 20; for (let i = 0; i < 46; i++) { const p = ((i * 383 % 1000) / 1000 * (D.length - 1) + t * (1.5 + i * 37 % 10 * .12)) % (D.length - 1), k = Math.floor(p), f = p - k, [A, B] = [D[k], D[k + 1]], s = (i * 619 % 1000) / 500 - 1, x = A[0] + (B[0] - A[0]) * f + s * R * .8, y = A[1] + (B[1] - A[1]) * f - s * R * .4, w = 8 + i * 53 % 14; if (!trong(x, y, 30)) continue; g.globalAlpha = .5 * Math.abs(Math.sin(t * .8 + i)) + .12; g.fillStyle = MAU[i % 3]; g.fillRect(Math.round(x - w / 2), Math.round(y), w, 2); }
      g.globalAlpha = 1;
    },
  });
})();
