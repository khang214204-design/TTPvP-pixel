// Mini map tròn, dùng chung cho mọi khu.
// const m = miniMap(canvas, { hinh: ảnh thu nhỏ cả khu, w, h: cỡ khu, tam: nửa bề rộng nhìn thấy (điểm của khu) });
// m.ve({ x, y, goc, nguoi: [[tên, x, y]], cong: [[tên, x, y]], dich: [x, y], duong: [[x, y]], t }) ; goc: hướng mặt, tính bằng radian, 0 là sang phải
window.miniMap = (c, { hinh, w, h, tam = 620 }) => {
  const g = c.getContext('2d'), it = matchMedia('(prefers-reduced-motion:reduce)').matches; let R = 0, cu = 0;
  const thoi = (x, y, r, m, v = '#1a1206') => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.fillStyle = m; g.strokeStyle = v; g.lineWidth = Math.max(1.5, R * .035); g.stroke(); g.fill(); };
  function ve({ x, y, goc = 0, nguoi = [], cong = [], dich, duong = [], viec, t = 0 }) {
    const n = Math.round(c.clientWidth * Math.min(devicePixelRatio || 1, 3)); if (!n) return; if (c.width !== n) c.width = c.height = n; R = n / 2;
    const z = R / tam, kx = hinh.width / w, ky = hinh.height / h, P = (a, b) => [R + (a - x) * z, R + (b - y) * z], u = R * .125;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, n, n); g.save(); g.beginPath(); g.arc(R, R, R - 1, 0, 7); g.clip(); g.fillStyle = '#27452f'; g.fillRect(0, 0, n, n);
    g.imageSmoothingEnabled = true; g.drawImage(hinh, (x - tam) * kx, (y - tam) * ky, tam * 2 * kx, tam * 2 * ky, 0, 0, n, n); g.fillStyle = '#0c102452'; g.fillRect(0, 0, n, n);
    if (duong.length) { g.strokeStyle = '#ffe28a'; g.lineWidth = u * .42; g.lineCap = 'round'; g.setLineDash([.1, u * .95]); g.beginPath(); g.moveTo(R, R); for (const p of duong) g.lineTo(...P(...p)); g.stroke(); g.setLineDash([]); }
    for (const [, a, b] of cong) thoi(...P(a, b), u * .72, '#8fc4fa');
    for (const [, a, b] of nguoi) { g.beginPath(); g.arc(...P(a, b), u * .46, 0, 7); g.fillStyle = '#9fe6b0'; g.strokeStyle = '#10241a'; g.lineWidth = u * .28; g.stroke(); g.fill(); }
    if (viec) { let [a, b] = P(...viec); const d = Math.hypot(a - R, b - R), k = Math.min(1, R * .8 / d); a = R + (a - R) * k; b = R + (b - R) * k; g.beginPath(); g.arc(a, b, u * .75, 0, 7); g.fillStyle = '#ffd34d'; g.strokeStyle = '#2a1f0c'; g.lineWidth = u * .34; g.stroke(); g.fill(); } // người qua đường đang nhờ việc
    if (dich) { // đích ở xa thì nằm ở mép, kèm mũi chỉ hướng
      let [a, b] = P(...dich); const d = Math.hypot(a - R, b - R), xa = d > R * .8; let n2 = Math.atan2(b - R, a - R); if (xa && duong.length) { // đang tự đi: dấu nằm đúng chỗ đường chấm cắt mép vòng, không chỉ thẳng xuyên nhà
        let u0 = R, v0 = R; for (const p of duong) { const [u1, v1] = P(...p); if (Math.hypot(u1 - R, v1 - R) > R * .76) { let lo = 0, hi = 1; for (let i = 0; i < 12; i++) { const k = (lo + hi) / 2; Math.hypot(u0 + (u1 - u0) * k - R, v0 + (v1 - v0) * k - R) > R * .76 ? hi = k : lo = k; } n2 = Math.atan2(v0 + (v1 - v0) * hi - R, u0 + (u1 - u0) * hi - R); break; } u0 = u1; v0 = v1; }
      }
      if (xa) { a = R + Math.cos(n2) * R * .76; b = R + Math.sin(n2) * R * .76; }
      const nh = it ? 0 : (t * 1.1) % 1; g.globalAlpha = 1 - nh; g.strokeStyle = '#ff8a5c'; g.lineWidth = u * .3; g.beginPath(); g.arc(a, b, u * (.8 + nh * 1.5), 0, 7); g.stroke(); g.globalAlpha = 1;
      if (xa) { g.save(); g.translate(a, b); g.rotate(n2); g.fillStyle = '#ff6a48'; g.beginPath(); g.moveTo(u * 1.9, 0); g.lineTo(u * 1.05, -u * .55); g.lineTo(u * 1.05, u * .55); g.fill(); g.restore(); }
      thoi(a, b, u, '#ff6a48', '#fff0cc');
    }
    g.translate(R, R); g.rotate(goc); g.fillStyle = '#ffe28a'; g.strokeStyle = '#1a1206'; g.lineWidth = u * .34; g.lineJoin = 'round'; g.beginPath(); g.moveTo(u * 1.35, 0); g.lineTo(-u, -u * .95); g.lineTo(-u * .5, 0); g.lineTo(-u, u * .95); g.closePath(); g.stroke(); g.fill(); g.restore();
  }
  return { ve: o => { const k = performance.now(); if (k - cu < 50) return; cu = k; ve(o); }, veNgay: ve }; // 20 lần một giây là đủ
};
