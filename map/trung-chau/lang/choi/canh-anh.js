// Khu dựng từ ba ảnh ngày, chiều, đêm trùng khít nhau. Ảnh hòa dần theo giờ; mặt nạ cho biết vật nào che người.
CANH.anh = (() => {
  const { vai, VUNG, QUANG, ng, anh, veNguoi, nhay } = Chung, A = {}, RN = 208, CN = 176, [pc, p] = vai(RN, CN), [ac, a] = vai(RN, CN);
  const o = { ten: 'Cảnh: ảnh của bạn', batDau: [1597, 1262], loiRa: [[1592, 60, 130, 'Lối ra Ruộng bậc thang (chưa vẽ)'], [3160, 1105, 110, 'Lối ra Phường thị biên (chưa vẽ)']] }; let L, tai = 0;
  o.mo = async () => {
    const h = Buoi.anh(Buoi.h), nhat = Object.keys(h).sort((x, y) => h[y] - h[x]), lay = async t => { A[t] = await anh(`anh/${t}.webp`); }; // ảnh đang cần thì tải trước, hai ảnh kia tải sau
    [o.L, o.mat] = await Promise.all([fetch('anh/lang.json').then(r => r.json()), anh('anh/mat-na.webp'), lay(nhat[0])]); L = o.L; tai = Promise.all(nhat.slice(1).map(lay)).catch(() => {}); o.noi = L.noi;
  };
  o.xong = () => tai;
  o.chan = (x, y) => x < 20 || x > L.w - 20 || y < 30 || y > L.h - 20 || L.cn.some(([c, d, e, f]) => x > c - 12 && x < e + 12 && y > d - 4 && y < f + 5) || L.bd.some(([c, d, e, f]) => ((x - c) / (e + 12)) ** 2 + ((y - d) / (f + 5)) ** 2 < 1);
  o.buoc = dt => Chung.buocKhoi(dt, [767, 478], .3);
  o.ve = ({ g, VW, VH, z, cx, cy, W, H, tg }) => {
    const T = Buoi.troi(Buoi.h), h = Buoi.anh(Buoi.h), v = L.v, trong = (x, y, r) => x + r > cx && x - r < cx + W && y + r > cy && y - r < cy + H;
    const co = Object.keys(h).filter(t => h[t] > .003 && A[t]).sort((x, y) => h[y] - h[x]), ds = co.length ? co : Object.keys(A);
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'source-over';
    ds.forEach((t, i) => { g.globalAlpha = i ? h[t] : 1; g.drawImage(A[t], cx / v, cy / v, W / v, H / v, 0, 0, VW, VH); }); g.globalAlpha = 1;
    g.setTransform(z, 0, 0, z, -cx * z, -cy * z); Chung.veKhoi(g); Chung.bong(g);

    // người: vẽ riêng, nhuộm theo trời và đèn, khoét chỗ bị vật đứng trước che
    const X = Math.round(ng.x) - 104, Y = Math.round(ng.y) - 144, me = [X + 74, Y + 32, 62, 114];
    a.globalCompositeOperation = 'source-over'; a.globalAlpha = 1; a.fillStyle = `rgb(${T.mau.map(m => Math.round(m * 255))})`; a.fillRect(0, 0, RN, CN); a.globalCompositeOperation = 'lighter';
    if (T.den > .02) L.den.forEach(([x, y, r, s, lua], i) => { const R = r * 1.5; if (Math.abs(x - ng.x) < R + 60 && Math.abs(y - ng.y) < R + 90) { a.globalAlpha = Math.min(1, T.den * s * nhay(tg, lua, i * 2.1)); a.drawImage(VUNG, x - R - X, y + 40 - R * .8 - Y, R * 2, R * 1.6); } });
    p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, RN, CN); veNguoi(p, 104, 144); p.globalCompositeOperation = 'multiply'; p.drawImage(ac, 0, 0); p.globalCompositeOperation = 'destination-in'; veNguoi(p, 104, 144);
    const truoc = L.vat.filter(q => q[6] > ng.y && q[4] * v < X + 170 && (q[4] + q[2]) * v > X + 40 && q[5] * v < Y + 150 && (q[5] + q[3]) * v > Y + 20);
    g.imageSmoothingEnabled = z !== 1;
    if (truoc.some(q => q[7] && q[4] * v < me[0] + me[2] && (q[4] + q[2]) * v > me[0] && q[5] * v < me[1] + me[3] && (q[5] + q[3]) * v > me[1])) { g.globalAlpha = .5; g.drawImage(pc, X, Y); g.globalAlpha = 1; } // bị khuất thì vẫn thấy bóng mờ
    p.globalCompositeOperation = 'destination-out'; for (const [x, y, w, k, mx, my] of truoc) p.drawImage(o.mat, x, y, w, k, mx * v - X, my * v - Y, w * v, k * v);
    g.drawImage(pc, X, Y);

    Chung.veSuong(g, T.suong, L, tg); g.globalCompositeOperation = 'lighter';
    if (T.den > .02) L.den.forEach(([x, y, r, s, lua], i) => { if (trong(x, y, 80)) { g.globalAlpha = T.den * s * (.12 + .16 * nhay(tg, lua, i * 2.1)); const R = lua ? 74 : 52; g.drawImage(QUANG, x - R, y - R, R * 2, R * 2); } });
    Chung.veDom(g, T.den, L, tg, trong); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  };
  return o;
})();
