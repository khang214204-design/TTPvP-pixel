// Khu 3, Thành lớn, góc chéo. Toạ độ sàn u (xuống phải), v (xuống trái), gốc ở giữa quảng trường.
CANH.thanh = (() => {
  const { it } = Chung, bam = i => (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, P = (u, v) => [u - v + 2048, (u + v) / 2 + 1240];
  const NGUOI = [['ngoai-mon', 'Đệ tử ngoại môn', -150, 175], ['truong-lao', 'Trưởng lão', 40, 215], ['chan-truyen', 'Đệ tử chân truyền', 190, 130], ['chu-tuu-quan', 'Chủ tửu quán', -960, -235], ['dau-gia', 'Người chủ trì đấu giá', 780, -192], ['ban-rong', 'Người bán hàng rong', 330, 345], ['tan-tu', 'Tán tu', 540, 345], ['tap-dich', 'Tạp dịch', -330, 560], ['tho-ren', 'Thợ rèn', 350, 880]].map(([m, t, u, v]) => [m, t, ...P(u, v)]).concat([['quan-kho', 'Quản kho', 1176, 1288]]);
  let SONG = [];
  return taoCanh({ camBay: true,
    ten: 'Thanh Hà thành', duong: 've/thanh/', gioi: [30, 60, 4066, 2370], batDau: P(-330, 20), sang: 'hang', tam: 760, nguoi: NGUOI,
    cua: [{ o: [860, 640, 946, 734], canh: 'ruong', den: [2330, 2030], huong: 'ngang' }, { o: [2862, 732, 3040, 826], canh: 'kiem', den: [330, 2079], huong: 'len' }],
    loiRa: [[...P(-1110, 0), 150, 'Cổng tây: về Ruộng bậc thang'], [...P(0, -900), 150, 'Cổng bắc: lên Kiếm tông'], [...P(1330, 0), 200, 'Cổng đông (đường đi tiếp chưa vẽ)'], [...P(0, 1400), 240, 'Cổng nam (đường đi tiếp chưa vẽ)']],
    noi: [['Đài thu đồ', ...P(0, 0), 330], ['Tửu quán', ...P(-880, -200), 220], ['Học đường', ...P(-400, -300), 230], ['Đấu giá hội', ...P(780, -200), 260], ['Khách điếm', ...P(-720, 420), 210], ['Kho', ...P(-420, 560), 220], ['Phường thị', ...P(850, 470), 190], ['Chợ', ...P(380, 380), 270], ['Tiệm rèn', ...P(340, 860), 200], ['Giếng', ...P(340, -370), 160]],
    moThem(L) {
      SONG = L.nuoc.flatMap(([a, b, c, d], k) => Array.from({ length: k ? 90 : 14 }, (_, i) => { const u = a + bam(i + k) * (c - a - 40), v = b + 14 + bam(i + .3) * (d - b - 24), [x, y] = P(u, v); return { u, x, y, w: 10 + bam(i + .6) * 26, p: bam(i + .8) * 6.3 }; })).filter(s => s.x > -20 && s.x < L.w && s.y < L.h && Math.abs(s.u) > 150);
    },
    matNuoc({ g, tg, trong }) { const t = it ? 0 : tg; for (const s of SONG) { const a = Math.sin(t * 1.1 + s.p); if (a < .05 || !trong(s.x, s.y, 40)) continue; g.globalAlpha = a * .6; g.fillStyle = '#b4d8d8'; const w = Math.round(s.w * (.5 + a * .5) / 2) * 2, x = Math.round(s.x + Math.sin(t * .5 + s.p) * 6), y = Math.round(s.y); g.fillRect(x - w / 2, y, w, 2); g.fillRect(x - w / 4 + 5, y + 4, w / 2, 1); } g.globalAlpha = 1; },
  });
})();
