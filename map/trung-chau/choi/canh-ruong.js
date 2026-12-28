// Khu 2, Ruộng bậc thang, góc chéo: sáu bậc ruộng, sông có năm bậc thác chảy, guồng nước quay.
CANH.ruong = (() => {
  const { it } = Chung, SONG = Array.from({ length: 110 }, (_, i) => ({ x: (i * 619 % 1000) / 500 - 1, y: (i * 383 % 1000) / 1000, v: 46 + i * 37 % 40, w: 10 + i * 53 % 22, m: i % 3 }));
  const MAU = ['#8bd0da', '#c9eeea', '#2a6f99'], bam = i => (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1; let LAP = [];
  return taoCanh({
    ten: 'Ruộng bậc thang', duong: 've/ruong/', gioi: [36, 60, 3570, 2190], batDau: [1300, 1530], sang: 'thanh', anhThem: ['guong'], tam: 760,
    cua: [{ o: [0, 2000, 110, 2190], canh: 'lang', den: [3260, 306], huong: 'xuong' }, { o: [2340, 2110, 2720, 2200], canh: 'thanh', den: [960, 700], huong: 'ngang' }],
    loiRa: [[180, 2030, 170, 'Lối về Làng'], [110, 905, 150, 'Lối sang Tây Mạc (chưa vẽ)'], [2430, 2090, 170, 'Lối sang Thanh Hà thành'], [3480, 260, 170, 'Lối lên Nho môn (chưa vẽ)']],
    nguoi: [['ong-giu-ruong', 'Ông giữ ruộng', 440, 1500]],
    quai: [['heo-rung', 1200, 1795, 110], ['heo-rung', 1390, 1835, 140], ['heo-rung', 1550, 1880, 120], ['heo-rung', 1500, 1690, 130], ['heo-rung', 1760, 1705, 140], ['heo-lon', 1060, 1312, 40], ['heo-lon', 1150, 1375, 40], ['heo-lon', 985, 1268, 40], ['duong-khang', 3290, 790, 330]], // theo truyện: năm heo rừng ở bậc dưới, ba heo lớn chắn lối lên bậc giữa, Đương Khang ở bãi trống lớn (chieu/trum.js). [loài, tâm bãi x, y, bán kính]
    noi: [['Chòi nghỉ', 470, 1480, 290], ['Bãi luyện dưới', 1644, 1708, 330], ['Bãi luyện giữa', 1207, 916, 370], ['Bãi trống lớn', 3230, 780, 380], ['Vườn thuốc', 2200, 1440, 280], ['Guồng nước', 2500, 1590, 190], ['Cầu gỗ', 2173, 1920, 170], ['Chòi canh', 2850, 460, 170], ['Chòi canh', 800, 900, 170]],
    moThem(L) { for (let i = 0, n = 0; n < 70 && i < 9000; i++) { const a = Math.floor(bam(i) * L.o[0].length), b = Math.floor(bam(i + .5) * L.o.length); if (L.o[b][a] === 'n') { LAP.push([a * 8, b * 8, bam(i + .7) * 6.3]); n++; } } },
    matNuoc({ g, tg, trong }, L) {
      const t = it ? 0 : tg;
      const D = L.song, R = L.rong - 22;
      for (const s of SONG) { // gợn sóng trôi xuôi dòng, bỏ qua chỗ thác đổ
        const p = (s.y * (D.length - 1) + t * s.v / 14) % (D.length - 1), i = Math.floor(p), f = p - i, [A, B] = [D[i], D[i + 1]]; if (B[1] - A[1] > 16) continue; const a = A[0] + (B[0] - A[0]) * f + s.x * R, y = A[1] + (B[1] - A[1]) * f + s.x * R / 2; if (!trong(a, y, 30)) continue;
        g.globalAlpha = .55 * Math.abs(Math.sin(t * .8 + s.x * 9)) + .15; g.fillStyle = MAU[s.m]; g.fillRect(Math.round(a - s.w / 2), Math.round(y), s.w, 2); g.fillRect(Math.round(a - s.w / 4), Math.round(y) + 2, s.w / 2, 1);
      }
      for (const [x0, y0, x1, y1, h] of L.thac) { // thác: mép trên chạy chéo từ (x0, y0) tới (x1, y1), cao h
        if (!trong((x0 + x1) / 2, (y0 + y1 + h) / 2, 190)) continue; const day = h > 60 ? 46 : 34;
        for (let k = 0; k < day; k++) { const c = bam(k + x0), e = (k + .5) / day, a = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e, d = 8 + c * h * .22, p = (bam(k * 3 + 1) + t * (1.2 + c) * (h > 60 ? 1 : 1.8)) % 1, b = y + p * (h + d) - d, b0 = Math.max(y, b), b1 = Math.min(y + h, b + d); if (b1 <= b0) continue; g.globalAlpha = .75; g.fillStyle = ['#e9fbf6', '#a9dfe4', '#4a9dc0'][k % 3]; g.fillRect(Math.round(a), Math.round(b0), 2 + k % 2, Math.round(b1 - b0)); }
        for (let k = 0; k < (h > 60 ? 18 : 9); k++) { const p = (bam(k + 5) + t * .9) % 1, e = bam(k * 7 + 2), a = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e + h, r = (h > 60 ? 3 : 2) + bam(k) * (h > 60 ? 6 : 3) * (1 - p); g.globalAlpha = .9 * (1 - p * p); g.fillStyle = k % 4 ? '#f4fcf8' : '#bfe8ea'; g.beginPath(); g.arc(Math.round(a - p * 10), Math.round(y + 2 + p * 14 - Math.sin(p * 3.14) * 9), r, 0, 7); g.fill(); }
      }
      g.fillStyle = '#eefcf8'; for (const [x, y, p] of LAP) { const a = Math.sin(t * 1.3 + p) * 3 - 2; if (a > 0 && trong(x, y, 8)) { g.globalAlpha = a; g.fillRect(x - 3, y, 7, 1); g.fillRect(x, y - 2, 1, 5); } }
      g.globalAlpha = 1;
    },
    veVat(q, g, tg, HINH) { if (q.t !== 'guong') return false; const [w, h, n] = CANH.ruong.L.guong; g.drawImage(HINH.guong, Math.floor(it ? 0 : tg * 5) % n * w, 0, w, h, Math.round(q.x), Math.round(q.y), w, h); return true; },
  });
})();
