// Khu Hang linh thạch, góc chéo. Trong hang không có ngày đêm: trời cố định, sáng nhờ linh thạch, lò lửa xanh, hồ linh nhũ và nắng ở cửa hang (denMau trong khu.json).
CANH.hang = (() => {
  const { it } = Chung, bam = i => (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1;
  let BUI = [];
  return taoCanh({
    ten: 'Hang linh thạch', camBay: true, duong: 've/hang/', gioi: [36, 60, 3800, 2130], batDau: [330, 1850], sang: 'kiem', tam: 760, anhThem: ['lua-xanh'], troi: { mau: [.70, .70, .80], nang: [0, 0, 0], bong: .75, den: 1, suong: 0 },
    cua: [{ o: [0, 1840, 90, 2140], canh: 'lang', den: [2760, 540], huong: 'xuong' }],
    loiRa: [[150, 1960, 190, 'Lối ra Vãn Hòa thôn']],
    noi: [['Cửa hang', 640, 1620, 330], ['Ngã rẽ cụt', 480, 1200, 220], ['Mỏ linh thạch', 1600, 960, 480], ['Ngách tối', 2480, 490, 330], ['Lò luyện đan', 2940, 1290, 430], ['Hồ linh nhũ', 3490, 856, 240], ['Lối tắt', 1700, 1790, 420]],
    quai: [['dao-da', 1330, 1010, 70], ['dao-da', 1560, 880, 80], ['dao-da', 1800, 800, 80], ['dao-da', 1700, 1180, 80], ['dao-da', 1420, 1150, 70], ['dao-da', 1960, 960, 70], ['nhen-hang', 2330, 560, 50], ['nhen-hang', 2640, 520, 50], ['nhen-hang', 2850, 720, 50]], // sáu quái đào đá ở mỏ theo truyện, ba nhện hang ở ngách tối (đề xuất)
    moThem(L, HINH) {
      const [X, Y] = L.lo, n = L.vat.find(q => q.t === 'lo').n; // lửa trên miệng lò, tự sáng
      L.vat.push({ t: 'lua-xanh', sang: true, x: X - 100, y: Y - 378, c: Y + 60, rong: 200, cao: 190, mo: 1, tuVe(q, tg) { q.globalAlpha = L.nhom[n]?.mo ?? 1; q.drawImage(HINH['lua-xanh'], Math.floor(it ? 0 : tg * 10) % 8 * 200, 0, 200, 190, X - 100, Y - 378, 200, 190); q.globalAlpha = 1; } });
      for (const [i, q] of L.vat.filter(q => q.t === 'linh-thach').entries()) { // đốm lấp lánh, xếp ngay sau cụm linh thạch để vật đứng trước vẫn che được
        const D = [0, 1, 2].map(k => [Math.round(q.x + q.rong * (.2 + .6 * bam(i * 3 + k))), Math.round(q.y + q.cao * (.1 + .6 * bam(i * 5 + k + .4))), bam(i * 7 + k) * 6.3]);
        L.vat.push({ t: 'lap-lanh', sang: true, x: q.x, y: q.y, c: q.c + .5, rong: q.rong, cao: q.cao, mo: 1, tuVe(c, tg) { c.fillStyle = '#ffffff'; for (const [x, y, p] of D) { const a = Math.sin((it ? 0 : tg) * 1.6 + p) * 4 - 3; if (a > 0) { c.globalAlpha = a; c.fillRect(x - 5, y, 11, 1); c.fillRect(x, y - 5, 1, 11); c.fillRect(x - 1, y - 1, 3, 3); } } c.globalAlpha = 1; } });
      }
      BUI = Array.from({ length: 26 }, (_, i) => ({ x: bam(i), v: 14 + 22 * bam(i + .3), p: bam(i + .6) }));
    },
    matNuoc({ g, tg, trong }, L) { // vòng gợn trên hồ linh nhũ, nhũ rơi từng giọt
      const [x, y] = L.ho, t = it ? .4 : tg; if (!trong(x, y, 220)) return; g.strokeStyle = '#8fc4d2'; g.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const p = (t / 3.6 + k / 3) % 1, r = 14 + p * 130; g.globalAlpha = (1 - p) * .75; g.beginPath(); g.ellipse(x, y, r, r / 2, 0, 0, 7); g.stroke(); }
      const p = t / 1.2 % 1; if (p < .5) { g.globalAlpha = 1; g.fillStyle = '#f6fffc'; g.fillRect(x - 2, Math.round(y - 170 + 170 * (p * 2) ** 2), 3, 8); } g.globalAlpha = 1;
    },
    veSang({ g, tg, trong }, L) { // tàn lửa bay lên từ lò
      const [X, Y] = L.lo; if (!it && trong(X, Y - 300, 260)) for (const b of BUI) { const p = (tg * b.v / 200 + b.p) % 1; g.globalAlpha = (1 - p) * .9; g.fillStyle = p < .4 ? '#d8ffe6' : '#46e08c'; g.fillRect(Math.round(X + (b.x - .5) * 150 + Math.sin(tg * 2 + b.p * 9) * 12), Math.round(Y - 260 - p * 260), 3, 3); } g.globalAlpha = 1;
    },
  });
})();
