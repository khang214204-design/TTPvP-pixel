// Khu 2, Ruộng bậc thang: ba tầng ruộng, sông có ba thác chảy, guồng nước quay.
CANH.ruong = (() => {
  const { it } = Chung, SONG = Array.from({ length: 110 }, (_, i) => ({ x: (i * 619 % 1000) / 500 - 1, y: (i * 383 % 1000) / 1000, v: 46 + i * 37 % 40, w: 10 + i * 53 % 22, m: i % 3 }));
  const MAU = ['#8bd0da', '#c9eeea', '#2a6f99'], bam = i => (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1; let LAP = [];
  function giua(L, y) { let i = 0; while (i < L.song.length - 2 && L.song[i + 1][1] < y) i++; const [a, b] = [L.song[i], L.song[i + 1]], t = (y - a[1]) / (b[1] - a[1]); return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t]; }
  return taoCanh({
    ten: 'Ruộng bậc thang', duong: 've/ruong/', gioi: [20, 60, 3180, 1794], batDau: [1606, 1640], sang: 'thanh', anhThem: ['guong'],
    cua: [{ o: [1480, 1770, 1740, 1800], canh: 'lang', den: [1384, 176], huong: 'xuong' }, { o: [3150, 1400, 3200, 1570], canh: 'thanh', den: [90, 390], huong: 'ngang' }],
    loiRa: [[1606, 1740, 130, 'Lối về Làng'], [60, 1342, 130, 'Lối sang Tây Mạc (chưa vẽ)'], [3140, 1486, 130, 'Lối sang Thành lớn (bản thử góc chéo)'], [1455, 60, 150, 'Lối lên Nho môn (chưa vẽ)']],
    noi: [['Chòi nghỉ', 500, 1680, 290], ['Bãi luyện dưới', 2190, 1470, 330], ['Bãi luyện giữa', 800, 990, 370], ['Bãi trống lớn', 2420, 300, 380], ['Vườn thuốc', 2360, 1020, 280], ['Guồng nước', 2790, 960, 190], ['Cầu gỗ', 2910, 1486, 170]],
    moThem(L) { for (let i = 0, n = 0; n < 70 && i < 9000; i++) { const a = Math.floor(bam(i) * L.o[0].length), b = Math.floor(bam(i + .5) * L.o.length); if (L.o[b][a] === 'n') { LAP.push([a * 8, b * 8, bam(i + .7) * 6.3]); n++; } } },
    matNuoc({ g, tg, trong }, L) {
      const t = it ? 0 : tg;
      for (const s of SONG) { // gợn sóng trôi xuôi dòng
        const y = (s.y * L.h + t * s.v) % L.h; if (L.thac.some(([, b, , d]) => y > b - 8 && y < b + d + 30)) continue; const [x, w] = giua(L, y), a = x + s.x * (w - 34); if (!trong(a, y, 30)) continue;
        g.globalAlpha = .55 * Math.abs(Math.sin(t * .8 + s.x * 9)) + .15; g.fillStyle = MAU[s.m]; g.fillRect(Math.round(a - s.w / 2), Math.round(y), s.w, 2); g.fillRect(Math.round(a - s.w / 4), Math.round(y) + 2, s.w / 2, 1);
      }
      for (const [x, y, w, h] of L.thac) {
        if (!trong(x, y + h / 2, 140)) continue;
        for (let k = 0; k < 46; k++) { const c = bam(k + x), a = x - w + 4 + (k % 23) * (w * 2 - 8) / 22, d = 10 + c * 20, p = (bam(k * 3 + 1) + t * (1.6 + c)) % 1, b = y + p * (h + d) - d, b0 = Math.max(y, b), b1 = Math.min(y + h, b + d); if (b1 <= b0) continue; g.globalAlpha = .75; g.fillStyle = ['#e9fbf6', '#a9dfe4', '#4a9dc0'][k % 3]; g.fillRect(Math.round(a), Math.round(b0), 2 + k % 2, Math.round(b1 - b0)); }
        for (let k = 0; k < 16; k++) { const p = (bam(k + 5) + t * .9) % 1, a = x + (bam(k * 7 + 2) * 2 - 1) * (w + 4), r = 3 + bam(k) * 6 * (1 - p); g.globalAlpha = .9 * (1 - p * p); g.fillStyle = k % 4 ? '#f4fcf8' : '#bfe8ea'; g.beginPath(); g.arc(Math.round(a), Math.round(y + h + 2 + p * 16 - Math.sin(p * 3.14) * 9), r, 0, 7); g.fill(); }
      }
      g.fillStyle = '#eefcf8'; for (const [x, y, p] of LAP) { const a = Math.sin(t * 1.3 + p) * 3 - 2; if (a > 0 && trong(x, y, 8)) { g.globalAlpha = a; g.fillRect(x - 3, y, 7, 1); g.fillRect(x, y - 2, 1, 5); } }
      g.globalAlpha = 1;
    },
    veVat(q, g, tg, HINH) { if (q.t !== 'guong') return false; const [w, h, n] = CANH.ruong.L.guong; g.drawImage(HINH.guong, Math.floor(it ? 0 : tg * 5) % n * w, 0, w, h, Math.round(q.x), Math.round(q.y), w, h); return true; },
  });
})();
