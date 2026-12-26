// Khu 3, Thành lớn, góc chéo. Toạ độ sàn u (xuống phải), v (xuống trái), gốc ở giữa quảng trường.
CANH.thanh = (() => {
  const { it, anh } = Chung, bam = i => (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, P = (u, v) => [u - v + 2048, (u + v) / 2 + 1240];
  const NGUOI = [['ngoai-mon', -150, 175], ['truong-lao', 40, 215], ['chan-truyen', 190, 130], ['chu-tuu-quan', -960, -235], ['dau-gia', 780, -192], ['ban-rong', 330, 345], ['tan-tu', 540, 345], ['tap-dich', -330, 560], ['tho-ren', 350, 880]]; // tên, u, v
  let SONG = [];
  return taoCanh({
    ten: 'Thành lớn', duong: 've/thanh/', gioi: [30, 60, 4066, 2370], batDau: P(-330, 20), sang: 'lang', tam: 760,
    cua: [{ o: [860, 640, 946, 734], canh: 'ruong', den: [3090, 1486], huong: 'ngang' }],
    loiRa: [[...P(-1110, 0), 150, 'Cổng tây: về Ruộng bậc thang'], [...P(0, -900), 150, 'Cổng bắc (bên ngoài chưa vẽ)'], [...P(1330, 0), 200, 'Cổng đông (đường đi tiếp chưa vẽ)'], [...P(0, 1400), 240, 'Cổng nam (đường đi tiếp chưa vẽ)']],
    noi: [['Đài thu đồ', ...P(0, 0), 330], ['Tửu quán', ...P(-880, -200), 220], ['Học đường', ...P(-400, -300), 230], ['Đấu giá hội', ...P(780, -200), 260], ['Khách điếm', ...P(-720, 420), 210], ['Kho', ...P(-420, 560), 220], ['Phường thị', ...P(850, 470), 190], ['Chợ', ...P(380, 380), 270], ['Tiệm rèn', ...P(340, 860), 200], ['Giếng', ...P(340, -370), 160]],
    async moThem(L) {
      SONG = L.nuoc.flatMap(([a, b, c, d], k) => Array.from({ length: k ? 90 : 14 }, (_, i) => { const u = a + bam(i + k) * (c - a - 40), v = b + 14 + bam(i + .3) * (d - b - 24), [x, y] = P(u, v); return { u, x, y, w: 10 + bam(i + .6) * 26, p: bam(i + .8) * 6.3 }; })).filter(s => s.x > -20 && s.x < L.w && s.y < L.h && Math.abs(s.u) > 150);
      for (const [ten, u, v] of NGUOI) { const im = await anh(`nguoi/npc/${ten}.webp`), [X, Y] = P(u, v), n = im.width / 208, p = bam(X) * 6; L.va.push([X, Y - 4, 12, 5, false]); L.vat.push({ t: 'npc', x: X - 104, y: Y - 144, c: Y, rong: 208, cao: 176, mo: 1, tuVe(q, tg) { q.save(); q.fillStyle = 'rgba(40,34,58,.34)'; q.beginPath(); q.ellipse(X - 3, Y, 24, 8, 0, 0, 7); q.fill(); q.drawImage(im, Math.floor(it ? 0 : tg * 5 + p) % n * 208, 0, 208, 176, X - 104, Y - 144, 208, 176); q.restore(); } }); }
    },
    matNuoc({ g, tg, trong }) { const t = it ? 0 : tg; for (const s of SONG) { const a = Math.sin(t * 1.1 + s.p); if (a < .05 || !trong(s.x, s.y, 40)) continue; g.globalAlpha = a * .6; g.fillStyle = '#b4d8d8'; const w = Math.round(s.w * (.5 + a * .5) / 2) * 2, x = Math.round(s.x + Math.sin(t * .5 + s.p) * 6), y = Math.round(s.y); g.fillRect(x - w / 2, y, w, 2); g.fillRect(x - w / 4 + 5, y + 4, w / 2, 1); } g.globalAlpha = 1; },
  });
})();
