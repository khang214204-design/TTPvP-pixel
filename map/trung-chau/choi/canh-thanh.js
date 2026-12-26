// Khu 3, Thành lớn: một góc phố vẽ thử theo góc nhìn chéo.
CANH.thanh = (() => {
  const { it, anh } = Chung, bam = i => (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, NGUOI = [['ban-rong', 1790, 690], ['chu-tuu-quan', 1010, 190], ['tan-tu', 2330, 690], ['tho-ren', 1960, 1010], ['dau-gia', 2350, 168]]; // tên, u, v
  let SONG = [];
  return taoCanh({
    ten: 'Thành lớn', duong: 've/thanh/', gioi: [30, 60, 2970, 1870], batDau: [1040, 860], sang: 'lang', tam: 760,
    cua: [{ o: [0, 250, 44, 520], canh: 'ruong', den: [3090, 1486], huong: 'ngang' }],
    loiRa: [[60, 380, 150, 'Lối về Ruộng bậc thang'], [1930, 545, 170, 'Cổng thành (bên ngoài chưa vẽ)'], [2950, 1790, 170, 'Phố đi tiếp (chưa vẽ)']],
    noi: [['Tửu quán', 1080, 690, 260], ['Khách điếm', 2190, 1240, 270], ['Học đường', 2700, 1500, 230], ['Chợ', 1330, 1330, 360], ['Bến gỗ', 340, 970, 200], ['Giếng', 1840, 980, 150]],
    async moThem(L) {
      const [a, b, c, d] = L.ho; SONG = Array.from({ length: 70 }, (_, i) => { const u = a + bam(i) * (c - a - 40), v = L.nuocTu + 14 + bam(i + .3) * (d - L.nuocTu - 20); return { x: u - v, y: (u + v) / 2, w: 10 + bam(i + .6) * 26, p: bam(i + .8) * 6.3 }; }).filter(s => s.x > -20 && s.x < L.w);
      for (const [ten, u, v] of NGUOI) { const im = await anh(`nguoi/npc/${ten}.webp`), X = u - v, Y = (u + v) / 2, n = im.width / 208, p = bam(X) * 6; L.va.push([X, Y - 4, 12, 5, false]); L.vat.push({ t: 'npc', x: X - 104, y: Y - 144, c: Y, rong: 208, cao: 176, mo: 1, tuVe(q, tg) { q.save(); q.fillStyle = 'rgba(40,34,58,.34)'; q.beginPath(); q.ellipse(X - 3, Y, 24, 8, 0, 0, 7); q.fill(); q.drawImage(im, Math.floor(it ? 0 : tg * 5 + p) % n * 208, 0, 208, 176, X - 104, Y - 144, 208, 176); q.restore(); } }); }
    },
    matNuoc({ g, tg, trong }) { const t = it ? 0 : tg; for (const s of SONG) { const a = Math.sin(t * 1.1 + s.p); if (a < .05 || !trong(s.x, s.y, 40)) continue; g.globalAlpha = a * .6; g.fillStyle = '#b4d8d8'; const w = Math.round(s.w * (.5 + a * .5) / 2) * 2, x = Math.round(s.x + Math.sin(t * .5 + s.p) * 6), y = Math.round(s.y); g.fillRect(x - w / 2, y, w, 2); g.fillRect(x - w / 4 + 5, y + 4, w / 2, 1); } g.globalAlpha = 1; },
  });
})();
