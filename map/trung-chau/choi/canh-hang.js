// Khu Hang linh thạch, góc chéo. Trong hang không có ngày đêm: trời cố định, sáng nhờ linh thạch, lò lửa xanh, hồ linh nhũ và nắng ở cửa hang (denMau trong khu.json).
CANH.hang = (() => {
  const { it, ng } = Chung, bam = i => (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1;
  let BUI = [];
  // ---- ngách tối: trần rung, bóng tròn hiện trên đất chỗ nào thì đá rơi xuống chỗ đó (kịch bản chuong-1-ket.md, cảnh 6). Đá báo trước 1,1 giây, trúng mất 8 máu, né hoặc đỡ được như đòn thường
  const NGACH = [[2060, 730], [2200, 600], [2360, 510], [2580, 470], [2760, 560], [2870, 740]], BAO = 1.1, NAM = 2.6; let da = [], choDa = 2, dl = 0;
  const xaNgach = (x, y) => { let d = 1e9; for (let i = 1; i < NGACH.length; i++) { const [a, b] = NGACH[i - 1], [c, e] = NGACH[i], u = c - a, v = e - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v))); d = Math.min(d, Math.hypot(x - a - t * u, (y - b - t * v) * 1.6)); } return d; };
  // ---- vách nứt: đánh vỡ thì chui qua được, bên trong có rương ẩn. Vách nhớ trong lúc chơi, rương nhớ trong máy
  const KHO = 'ruong-hang', daMo = () => { if (window.Truyen?.dang) return !!Truyen.st.ruongHang; try { return !!localStorage.getItem(KHO); } catch { return RUONG.mo; } }, RUONG = { mo: false }; let vo = 0, voT = 9;
  const sang = (x, y, h) => { ng.x = x; ng.y = y; ng.h = h; NutMap.dung(); };
  const DIEM = [
    ['vach-nut', 'Đánh vách nứt', 2362, 505], ['trong-khe', 'Chui ra ngoài', 2395, 290], ['ruong-an', 'Mở rương', 2262, 292],
  ].map(d => Object.assign(d, { vat: true }));
  DIEM[0].lam = () => { if (vo > 2) return sang(2350, 288, 0); vo++; voT = 0; window.Chieu?.BC?.lac(vo > 2 ? 8 : 4); window.Am?.phat(vo > 2 ? 'trung-manh' : 'trung-nhe'); if (vo > 2) { DIEM[0][1] = 'Chui qua khe'; NutMap.bao('Vách đá sập, lộ ra một khe hẹp', 2600); } };
  DIEM[1].lam = () => sang(2366, 496, 0);
  DIEM[2].lam = () => { if (daMo()) return NutMap.bao('Rương đã trống'); const truyen = window.Truyen?.dang; if (truyen && !Truyen.giu()) return; if (truyen) Truyen.st.ruongHang = 1; else { RUONG.mo = true; try { localStorage.setItem(KHO, '1'); } catch { /* máy chặn lưu thì chỉ nhớ trong lượt này */ } } window.DanhTieng?.them('hang', 10, 0); NutMap.thuoc += 2; if (truyen) Truyen.luu(); window.Am?.phat('phan-don'); NutMap.bao('Rương ẩn: +10 linh thạch, +2 thuốc trị thương', 3600); };
  return taoCanh({
    ten: 'Hang linh thạch', camBay: true, diem: DIEM, duong: 've/hang/', gioi: [36, 60, 3800, 2130], batDau: [330, 1850], sang: 'kiem', tam: 760, anhThem: ['lua-xanh'], troi: { mau: [.70, .70, .80], nang: [0, 0, 0], bong: .75, den: 1, suong: 0 },
    cua: [{ o: [0, 1840, 90, 2140], canh: 'lang', den: [2590, 215], huong: 'xuong' }],
    loiRa: [[150, 1960, 190, 'Lối ra Vãn Hòa thôn']],
    noi: [['Cửa hang', 640, 1620, 330], ['Ngã rẽ cụt', 480, 1200, 220], ['Mỏ linh thạch', 1600, 960, 480], ['Ngách tối', 2480, 490, 330], ['Lò luyện đan', 2940, 1290, 430], ['Hồ linh nhũ', 3490, 856, 240], ['Lối tắt', 1700, 1790, 420], ['Lán thợ mỏ', 760, 1560, 170]],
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
    buoc(dt) {
      voT += dt; for (const d of da) { const cu = d.t; d.t += dt; if (cu < BAO && d.t >= BAO) { const n = window.Chieu?.n, trung = (x, y) => Math.hypot(x - d.x, (y - d.y) * 2) < d.r + 8, m = trung(ng.x, ng.y); window.Chieu?.BC?.lac(m ? 5 : 2); if (n && window.Chieu.BC.danhNguoi(n, { tu: { x: d.x, y: d.y - 1 }, st: 8, pha: false, day: 14, trung })) continue; if (Math.hypot(ng.x - d.x, ng.y - d.y) < 420) window.Am?.phat('trung-nhe', { to: .5 }); } } da = da.filter(d => d.t < NAM);
      const x = xaNgach(ng.x, ng.y); if (x > 120 || window.Truyen?.dung) { choDa = 1.4; return; } if ((choDa -= dt) > 0) return;
      choDa = 1.1 + Math.random() * 1.1; dl++; const k = dl % 3 ? 0 : 1; for (let i = 0; i <= k; i++) for (let j = 0; j < 12; j++) { const a = ng.x + (i || dl % 2 ? (Math.random() - .5) * 300 : 0), b = ng.y + (i || dl % 2 ? (Math.random() - .5) * 150 : 0); if (xaNgach(a, b) < 88 && Math.hypot(a - 2362, b - 505) > 70) { da.push({ x: Math.round(a), y: Math.round(b), r: 46 + Math.random() * 14, t: 0, i: dl + i }); break; } }
    },
    matNuoc({ g, tg, trong }, L) { // vòng gợn trên hồ linh nhũ, nhũ rơi từng giọt; suối ngầm; khe vách; bóng đá rơi
      if (vo && trong(2350, 400, 160)) { // vách nứt: hai lần đầu nứt rộng, lần ba thì sập thành khe
        g.fillStyle = '#0b0a0d'; g.strokeStyle = '#6a655a'; g.lineWidth = 4; g.beginPath(); if (vo > 2) { g.moveTo(2318, 486); g.lineTo(2322, 400); g.lineTo(2336, 358); g.lineTo(2362, 344); g.lineTo(2392, 366); g.lineTo(2404, 420); g.lineTo(2408, 488); g.closePath(); g.stroke(); g.fill(); g.fillStyle = '#4a443c'; for (const [x, y, w] of [[2300, 492, 26], [2332, 498, 16], [2398, 496, 30], [2420, 486, 18]]) { g.fillRect(x, y - w * .6, w, w * .6); g.fillStyle = '#5d564b'; } } else { g.moveTo(2322, 296); g.lineTo(2356, 340); g.lineTo(2334 - vo * 4, 372); g.lineTo(2372 + vo * 4, 412); g.lineTo(2350, 448); g.lineTo(2374, 480); g.lineTo(2356 - vo * 6, 448); g.lineTo(2350, 412); g.lineTo(2324 - vo * 5, 374); g.lineTo(2340, 340); g.closePath(); g.fill(); }
      }
      if (trong(1480, 1800, 220)) { const t = it ? .3 : tg, S = L.suoi; for (let i = 0; i < 16; i++) { const p = (bam(i) + t * .16) % 1 * 3, k = Math.min(2, Math.floor(p)), f = p - k, s = bam(i + .4) * 34 - 17, x = S[k][0] + (S[k + 1][0] - S[k][0]) * f + s, y = S[k][1] + (S[k + 1][1] - S[k][1]) * f; g.globalAlpha = .65 * Math.sin(p / 3 * 3.14); g.fillStyle = i % 3 ? '#b4d8d8' : '#e9fbf6'; g.fillRect(Math.round(x), Math.round(y), 8 + i % 4 * 2, 2); } for (let i = 0; i < 12; i++) { const p = (bam(i + 3) + t * 1.4) % 1; g.globalAlpha = .7; g.fillStyle = i % 2 ? '#e9fbf6' : '#8bd0da'; g.fillRect(Math.round(1520 + bam(i) * 20), Math.round(1612 + p * 92), 2, 12); } g.globalAlpha = 1; }
      for (const d of da) if (d.t < BAO && trong(d.x, d.y, 80)) { const p = d.t / BAO; g.fillStyle = '#08070a'; g.globalAlpha = .25 + .45 * p; g.beginPath(); g.ellipse(d.x, d.y, d.r * (.35 + .65 * p), d.r * (.35 + .65 * p) / 2, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
      const [x, y] = L.ho, t = it ? .4 : tg; if (!trong(x, y, 220)) return; g.strokeStyle = '#8fc4d2'; g.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const p = (t / 3.6 + k / 3) % 1, r = 14 + p * 130; g.globalAlpha = (1 - p) * .75; g.beginPath(); g.ellipse(x, y, r, r / 2, 0, 0, 7); g.stroke(); }
      const p = t / 1.2 % 1; if (p < .5) { g.globalAlpha = 1; g.fillStyle = '#f6fffc'; g.fillRect(x - 2, Math.round(y - 170 + 170 * (p * 2) ** 2), 3, 8); } g.globalAlpha = 1;
    },
    veSang({ g, tg, trong }, L) { // tàn lửa bay lên từ lò; vòng báo và đá rơi vẽ sau lớp tối để luôn thấy rõ
      for (const d of da) { if (!trong(d.x, d.y - 120, 260)) continue; const r = d.r * .62;
        if (d.t < BAO) { g.strokeStyle = '#ffb060'; g.lineWidth = 3; g.globalAlpha = .5 + .5 * Math.sin(d.t * 18); g.beginPath(); g.ellipse(d.x, d.y, d.r, d.r / 2, 0, 0, 7); g.stroke(); }
        const f = (d.t - BAO + .34) / .34; if (f < 0) continue; const y = d.y - (f < 1 ? 420 * (1 - f * f) : 0), roi = d.t > BAO, k = roi ? .62 : 1; g.globalAlpha = Math.max(0, Math.min(1, (NAM - d.t) * 2)); // rơi xong thì vỡ thành ba mảnh nằm lại rồi tan
        for (const [a, b, s] of roi ? [[-r * .7, 2, .55], [r * .65, 4, .5], [0, 0, .7]] : [[0, 0, 1]]) { const w = r * s, X = Math.round(d.x + a), Y = Math.round(y + b); g.fillStyle = '#19181b'; g.beginPath(); g.moveTo(X - w - 3, Y); g.lineTo(X - w * .7 - 2, Y - w * .95 - 2); g.lineTo(X + w * .3, Y - w * 1.3 - 3); g.lineTo(X + w + 3, Y - w * .6); g.lineTo(X + w * .7, Y + 5); g.lineTo(X - w * .5, Y + 7); g.fill(); g.fillStyle = '#524d46'; g.beginPath(); g.moveTo(X - w, Y - 1); g.lineTo(X - w * .7, Y - w * .9); g.lineTo(X, Y - w * .5); g.lineTo(X - w * .3, Y + 3); g.fill(); g.fillStyle = '#827968'; g.beginPath(); g.moveTo(X - w * .7, Y - w * .9); g.lineTo(X + w * .3, Y - w * 1.25); g.lineTo(X + w, Y - w * .6); g.lineTo(X, Y - w * .5); g.fill(); g.fillStyle = '#696257'; g.beginPath(); g.moveTo(X, Y - w * .5); g.lineTo(X + w, Y - w * .6); g.lineTo(X + w * .65, Y + 2); g.lineTo(X - w * .3, Y + 3); g.fill(); }
        const q = d.t - BAO; if (q > 0 && q < .5) { g.fillStyle = '#9d927d'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, l = d.r * (.5 + q * 1.8); g.globalAlpha = 1 - q * 2; g.fillRect(Math.round(d.x + Math.cos(a) * l), Math.round(d.y + Math.sin(a) * l / 2 - 14 * Math.sin(q * 6.28)), 5, 5); } }
      }
      if (voT < .7) { g.fillStyle = '#827968'; for (let i = 0; i < 18; i++) { g.globalAlpha = 1 - voT / .7; g.fillRect(Math.round(2360 + (bam(i) - .5) * 110 * (1 + voT)), Math.round(420 + bam(i + .5) * 60 + voT * voT * 160), 4 + i % 4 * 2, 4 + i % 3 * 2); } } g.globalAlpha = 1;
      const [X, Y] = L.lo; if (!it && trong(X, Y - 300, 260)) for (const b of BUI) { const p = (tg * b.v / 200 + b.p) % 1; g.globalAlpha = (1 - p) * .9; g.fillStyle = p < .4 ? '#d8ffe6' : '#46e08c'; g.fillRect(Math.round(X + (b.x - .5) * 150 + Math.sin(tg * 2 + b.p * 9) * 12), Math.round(Y - 260 - p * 260), 3, 3); } g.globalAlpha = 1;
    },
  });
})();
