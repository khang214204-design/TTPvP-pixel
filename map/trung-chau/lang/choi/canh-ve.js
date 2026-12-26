// Khu dựng từ hình vẽ bằng mã: nền, bóng, các vật xếp theo hàng trước sau; ban đêm nhân màu trời rồi thắp đèn.
CANH.ve = (() => {
  const { vai, VUNG, QUANG, ng, anh, veNguoi, nhay } = Chung, HINH = {}, [sangC, sg] = vai(), [denC, dg] = vai(); // sangC: phần tự sáng; denC: bản đồ sáng nhỏ bằng 1/4
  const TRON = new Set(['cay', 'bui', 'truc', 'da', 'gieng']), LUA = [26, 40];
  const o = { ten: 'Cảnh: vẽ lại', batDau: [1386, 1010], loiRa: [[1384, 120, 150, 'Lối ra Ruộng bậc thang (chưa vẽ)'], [2740, 890, 110, 'Lối ra Phường thị biên (chưa vẽ)']], noi: [['Giếng làng', 1386, 880, 250], ['Nhà mình', 555, 690, 260], ['Nhà trưởng làng', 2240, 690, 300], ['Nhà thuốc', 655, 1250, 260], ['Sân tập', 2230, 1200, 330], ['Cổng làng', 1384, 290, 170]] }; let L, tgG = 0;
  o.mo = async () => {
    [L] = await Promise.all([fetch('ve/lang.json').then(r => r.json()), ...['nen', 'bong', 'do', 'sang', 'lua'].map(async t => { HINH[t] = await anh(`ve/${t}.webp`); })]); o.L = L;
    for (const q of L.vat) { const h = L.hinh[q.h]; q.rong = h[2]; q.cao = h[3]; q.mo = 1; q.lon = h[3] > 120 && !['co', 'duoc', 'su-tu'].includes(q.t); if (q.dong) Object.assign(q, { x0: q.x, y0: q.y, cho: Math.random() * 3 }); }
    L.ga = L.vat.filter(q => q.dong); L.va = L.vat.flatMap(q => (q.va || []).map(v => [...v, TRON.has(q.t)])); L.khoi = L.vat.find(q => q.khoi)?.khoi[0]; L.den = L.vat.flatMap(q => (q.den || []).map((d, i) => [...d, !!q.lua, q.x + i * 2.1, d[2] < 120]));
  };
  o.chan = (x, y) => L.va.some(([a, b, c, d, tron]) => tron ? ((x - a) / (c + 13)) ** 2 + ((y - b) / (d + 6)) ** 2 < 1 : Math.abs(x - a) < c + 13 && Math.abs(y - b) < d + 6) || x < 36 || x > L.w - 28 || y < 96 || y > 1456;
  function buocGa(q, dt, dem) { // gà đi loanh quanh, đêm đứng yên
    q.cho -= dt; if (q.cho < 0) { if (q.di || dem > .7) { q.di = null; q.cho = 1 + Math.random() * 3; } else { const a = Math.random() * 6.28; q.di = [q.x0 + Math.cos(a) * 46, q.y0 + Math.sin(a) * 18]; q.cho = 2.5; } }
    q.nhay = 0; if (!q.di) return; const dx = q.di[0] - q.x, dy = q.di[1] - q.y, d = Math.hypot(dx, dy); if (d < 2) { q.di = null; return; }
    q.x += dx / d * 26 * dt; q.y += dy / d * 26 * dt; q.c = q.y + q.cao; q.lat = dx < 0; q.nhay = Math.abs(Math.sin(tgG * 11 + q.x0)) * 3;
  }
  o.buoc = dt => { tgG += dt; const dem = Buoi.troi(Buoi.h).den; for (const q of L.ga) buocGa(q, dt, dem); Chung.buocKhoi(dt, L.khoi); };
  function veHinh(q, i, x, y, lat) { const h = L.hinh[i]; if (lat) { q.save(); q.translate(x + h[2], y); q.scale(-1, 1); q.drawImage(HINH.do, h[0], h[1], h[2], h[3], 0, 0, h[2], h[3]); q.restore(); } else q.drawImage(HINH.do, h[0], h[1], h[2], h[3], x, y, h[2], h[3]); }
  o.ve = ({ g, VW, VH, z, cx, cy, W, H, tg, toan, dt }) => {
    if (sangC.width !== VW || sangC.height !== VH) { sangC.width = VW; sangC.height = VH; denC.width = Math.ceil(VW / 4) + 1; denC.height = Math.ceil(VH / 4) + 1; }
    const T = Buoi.troi(Buoi.h), dat = q => q.setTransform(z, 0, 0, z, -cx * z, -cy * z), trong = (x, y, r) => x + r > cx && x - r < cx + W && y + r > cy && y - r < cy + H;
    g.imageSmoothingEnabled = sg.imageSmoothingEnabled = z !== 1; dat(g); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.drawImage(HINH.nen, cx, cy, W, H, cx, cy, W, H); g.globalCompositeOperation = 'multiply'; g.globalAlpha = T.bong; g.drawImage(HINH.bong, cx, cy, W, H, cx, cy, W, H); Chung.bong(g);
    const thap = T.den > .02; if (thap) { sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, VW, VH); dat(sg); }
    const thay = L.vat.filter(q => q.x < cx + W && q.x + q.rong > cx && q.y < cy + H && q.y + q.cao > cy).sort((a, b) => a.c - b.c), oSang = []; let daVe = false; // oSang: khung các phần tự sáng đã vẽ, để vật đứng trước che lại
    const che = (x, y, w, h, veLai) => { if (thap && oSang.some(s => x < s[0] + s[2] && x + w > s[0] && y < s[1] + s[3] && y + h > s[1])) { sg.globalCompositeOperation = 'destination-out'; veLai(sg); sg.globalCompositeOperation = 'source-over'; } };
    const nguoi = () => { daVe = true; veNguoi(g); che(ng.x - 60, ng.y - 125, 120, 130, veNguoi); };
    for (const q of thay) {
      if (!daVe && q.c > ng.y) nguoi();
      const khuat = q.lon && q.c > ng.y && ng.x > q.x + q.rong * .1 && ng.x < q.x + q.rong * .9 && ng.y - 70 > q.y && ng.y - 40 < q.y + q.cao * (q.t === 'cay' ? .72 : .9); q.mo += ((khuat && !toan ? .42 : 1) - q.mo) * Math.min(1, dt * 8);
      const x = Math.round(q.x), y = Math.round(q.y - (q.nhay || 0)); g.globalAlpha = q.mo; veHinh(g, q.h, x, y, q.lat); g.globalAlpha = 1; che(q.x, q.y, q.rong, q.cao, c => { c.globalAlpha = q.mo; veHinh(c, q.h, x, y, q.lat); c.globalAlpha = 1; });
      const s = L.hinh[q.h]; if (thap && s.length > 4) { sg.globalAlpha = q.mo; sg.drawImage(HINH.sang, s[4], s[5], s[6], s[7], x + s[8], y + s[9], s[6], s[7]); sg.globalAlpha = 1; oSang.push([x + s[8], y + s[9], s[6], s[7]]); }
      if (q.lua && T.den > .25) { const i = Math.floor(tg * 10 + q.x) % 8, b = [q.lua[0] - 13, q.lua[1] - 34, ...LUA]; for (const c of [g, sg]) c.drawImage(HINH.lua, i * 26, 0, ...LUA, ...b); oSang.push(b); }
    }
    if (!daVe) nguoi(); Chung.veKhoi(g); Chung.veSuong(g, T.suong, L, tg);
    dg.setTransform(1, 0, 0, 1, 0, 0); dg.globalCompositeOperation = 'source-over'; dg.globalAlpha = 1; dg.fillStyle = `rgb(${T.mau.map(v => Math.round(v * 255))})`; dg.fillRect(0, 0, denC.width, denC.height); // bản đồ sáng: màu trời cộng các vũng đèn
    if (thap) { dg.setTransform(z / 4, 0, 0, z / 4, -cx * z / 4, -cy * z / 4); dg.globalCompositeOperation = 'lighter'; for (const [x, y, r, a, lua, p] of L.den) if (trong(x, y, r)) { dg.globalAlpha = Math.min(1, T.den * a * nhay(tg, lua, p)); dg.drawImage(VUNG, x - r, y + 26 - r * .72, r * 2, r * 1.44); } }
    g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = true; g.globalCompositeOperation = 'multiply'; g.drawImage(denC, 0, 0, denC.width * 4, denC.height * 4);
    if (T.nang.some(v => v >= 1)) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgb(${T.nang.map(Math.round)})`; g.fillRect(0, 0, VW, VH); } g.globalCompositeOperation = 'source-over';
    if (thap) { g.globalAlpha = T.den; g.drawImage(sangC, 0, 0); dat(g); g.globalCompositeOperation = 'lighter'; for (const [x, y, , a, , , nho] of L.den) if (!nho && trong(x, y, 60)) { g.globalAlpha = T.den * a * .34; g.drawImage(QUANG, x - 46, y - 46, 92, 92); } Chung.veDom(g, T.den, L, tg, trong); }
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  };
  return o;
})();
