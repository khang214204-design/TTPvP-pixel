// Khu 4, Kiếm tông, góc chéo: sân đá kê trên núi giữa biển mây. Toạ độ sàn u (xuống phải), v (xuống trái), gốc ở giữa sân luyện kiếm. Lối vào từ cổng bắc Thanh Hà thành.
CANH.kiem = (() => {
  const { it, SUONG } = Chung, bam = i => (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, P = (u, v) => [u - v + 1816, (u + v) / 2 + 1336];
  const MAY = Array.from({ length: 12 }, (_, i) => ({ x: bam(i), k: i % 3, r: 230 + bam(i + .4) * 190, p: bam(i + .7) * 6.3 })); // mây trôi sát mép núi
  return taoCanh({
    ten: 'Kiếm tông', duong: 've/kiem/', gioi: [20, 60, 4070, 2280], batDau: P(0, 1480), sang: 'lang', tam: 760,
    hinhNom: [P(-70, -70), P(-20, -150), P(-150, -20)],
    cua: [{ o: [0, 2110, 84, 2304], canh: 'thanh', den: [2808, 860], huong: 'xuong' }],
    loiRa: [[...P(0, 1700), 190, 'Đường xuống Thanh Hà thành']],
    noi: [['Cổng sơn môn', ...P(0, 900), 230], ['Kiếm đá', ...P(-160, 1190), 150], ['Lò rèn', ...P(-460, 610), 270], ['Sân luyện kiếm', ...P(0, 0), 400], ['Khu đệ tử', ...P(-1150, -200), 420], ['Chính điện', ...P(-60, -1300), 460], ['Kiếm trủng', ...P(1060, -260), 400]],
    matNuoc({ g, tg, trong }, L) { // thác hai tầng đổ xuống ao
      const t = it ? 0 : tg;
      L.thac.forEach(([x0, y0, x1, , h], n) => { if (!trong((x0 + x1) / 2, y0 + h / 2, 240)) return;
        for (let k = 0; k < 44; k++) { const c = bam(k + n * 50), x = x0 + (x1 - x0) * (k + .5) / 44, d = 14 + c * 60, p = (bam(k * 3 + 1) + t * (.9 + c * .7)) % 1, b = y0 + p * (h + d) - d, a = Math.max(y0, b), e = Math.min(y0 + h, b + d); if (e <= a) continue; g.globalAlpha = .7; g.fillStyle = ['#f2fdfb', '#b4e2ea', '#5fa8c8'][k % 3]; g.fillRect(Math.round(x), Math.round(a), 2 + k % 2, Math.round(e - a)); }
        for (let k = 0; k < 14; k++) { const p = (bam(k + 5) + t * .8) % 1, x = x0 + (x1 - x0) * bam(k * 7 + 2), r = 3 + bam(k) * 7 * (1 - p); g.globalAlpha = .85 * (1 - p * p); g.fillStyle = k % 4 ? '#f4fcfb' : '#c4e8ee'; g.beginPath(); g.arc(Math.round(x + (bam(k + .5) - .5) * p * 50), Math.round(y0 + h - Math.sin(p * 3.14) * 16 + p * 8), r, 0, 7); g.fill(); } });
      const [x, y, a, b] = L.ao; if (trong(x, y, a)) { g.strokeStyle = '#d6f2f4'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { const p = (t / 3 + k / 3) % 1; g.globalAlpha = (1 - p) * .6; g.beginPath(); g.ellipse(x, y - 20, 40 + p * a * .55, 14 + p * b * .5, 0, 0, 7); g.stroke(); } } g.globalAlpha = 1;
    },
    veSang({ g, tg, trong }, L) {
      const t = it ? 0 : tg, [, x, y] = L.kiem[0]; // thanh kiếm sáng nhất: đốm linh quang bay lên
      if (trong(x, y - 90, 200)) { for (let k = 0; k < 14; k++) { const p = (bam(k) + t * (.18 + bam(k + .2) * .16)) % 1; g.globalAlpha = Math.sin(p * 3.14) * .9; g.fillStyle = k % 3 ? '#a8ecff' : '#ffffff'; g.fillRect(Math.round(x + (bam(k + .6) - .5) * 90 + Math.sin(t + k) * 6), Math.round(y - 10 - p * 190), 3, 3); } g.globalAlpha = 1; }
      const cu = g.imageSmoothingEnabled; g.imageSmoothingEnabled = true; for (const m of MAY) { const d = Math.sin(t * .05 + m.p) * 150, a = m.k === 0 ? m.x * L.w : m.k === 1 ? 40 : L.w - 40, b = m.k === 0 ? L.h - 30 : m.x * L.h; if (!trong(a + d, b, m.r)) continue; g.globalAlpha = .5; g.drawImage(SUONG, a + d - m.r, b - m.r * .3, m.r * 2, m.r * .6); } g.imageSmoothingEnabled = cu; g.globalAlpha = 1;
    },
  });
})();
