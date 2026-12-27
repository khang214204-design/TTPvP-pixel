// Gọi vật bay ra, đứng bay, thu vật bay lại. Dùng ngay trên map góc chéo, bốn hướng, mọi áo. Hiện có phi kiếm với ba kiểu gọi.
//   const PH = await taoPhiHanh({ kiem: 'phi-kiem/' })      thư mục hình của từng vật; nhận cả hàm (vật, tên hình) => Promise<ảnh>
//   const b = PH.moi();  b.mac(await D.tamBay(n), D.CHO_BAY) mặc hình người đang chơi (ghep-di.js); đổi áo thì gọi lại
//   b.kieu = 'kiem-1' | 'kiem-2' | 'kiem-3'                  kiếm từ tay áo | kiếm rơi từ trời | vạn kiếm hợp nhất
//   b.goi(x, y, huong, lat)   b.thu(x, y)                    huong: xuong, ngang, len; lat: đang quay trái. Trả về false nếu chưa làm được
//   b.buoc(dt, x, y, huong, lat, dangDi)                     gọi mỗi khung hình, sau khi tính xong chỗ đứng
//   b.pha: 'dat' (dưới đất), 'goi', 'bay', 'thu'.  b.khoa: đang gọi hoặc vừa nhảy xuống, chưa cho đi.  b.cao: chân cách đất bao nhiêu điểm
//   b.doiMuc(1) lên một mức, b.doiMuc(-1) xuống một mức       ba mức cao: 0 thấp, 1 vừa, 2 cao; b.mucMax: mức cao nhất được lên. Trả về false nếu không đổi được
//   b.muc: mức đang chọn.  b.leo: đang ở đâu giữa các mức (0 đến 2, trôi êm), dùng để tính linh lực và nâng máy quay
//   b.thu lúc đang ở cao thì vật bay tự hạ xuống trước rồi mới thu
// Vẽ theo thứ tự, khi g đã dời về toạ độ map:
//   b.veDat(g)                ngay sau nền, thay cho bóng người (khi b.pha khác 'dat')
//   b.veNguoi(g, veThuong)    đúng lượt của người trong hàng trước sau; veThuong() vẽ người đi bộ như cũ, chỉ được gọi khi cần
//   b.veSang(g)               sau lớp màu đêm, cộng ánh sáng. b.toi (0 đến 0,36): trời sầm lại bao nhiêu. b.rung(): [dx, dy] rung màn
// Thêm vật bay mới: thêm vào VAT (độ cao, hình) và KIEU (gọi, thu). Phần đứng bay dùng chung.
async function taoPhiHanh(nguon) {
  const W = 208, H = 176, CX = 104, CY = 144, TAU = Math.PI * 2, HUONG = ['xuong', 'ngang', 'len'];
  const LAM = [110, 205, 255], SANG = [225, 247, 255], BUI = [196, 168, 124];
  const VAT = { kiem: { cao: 34, bong: .86, fps: 10, mau: LAM } };
  const tai = typeof nguon === 'function' ? nguon : async (vat, ten) => { const i = new Image(); i.src = `${nguon[vat]}${ten}.png`; await i.decode(); return await window.createImageBitmap?.(i).catch(() => null) || i; };
  const vai = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
  const MUC = [0, 56, 116]; // mỗi mức cao thêm bao nhiêu điểm so với lúc bay thấp
  const HINH = {};
  await Promise.all(HUONG.map(async h => { HINH[h] = await tai('kiem', `kiem-${h}`); }));
  // kiếm nằm ngang tách riêng để xoay; một bản trắng sáng để loá
  const [KIEM, kq] = vai(160, 40), [LOA, lq] = vai(160, 40);
  kq.drawImage(HINH.ngang, 24, 126, 160, 40, 0, 0, 160, 40);
  lq.drawImage(KIEM, 0, 0); lq.globalCompositeOperation = 'source-in'; lq.fillStyle = `rgb(${SANG})`; lq.fillRect(0, 0, 160, 40);
  const LOA_H = Object.fromEntries(HUONG.map(h => { const [c, q] = vai(W, H); q.drawImage(HINH[h], 0, 0, W, H, 0, 0, W, H); q.globalCompositeOperation = 'source-in'; q.fillStyle = `rgb(${SANG})`; q.fillRect(0, 0, W, H); return [h, c]; }));

  const { sin, cos, min, max, PI, exp, random } = Math;
  const muot = u => { const v = min(1, max(0, u)); return v * v * (3 - 2 * v); }, doan = (t, a, b) => min(1, max(0, (t - a) / (b - a))), tron = (a, b, u) => a + (b - a) * u, rd = (a, b) => a + random() * (b - a);
  const rgba = (m, a) => `rgba(${m[0]},${m[1]},${m[2]},${max(0, min(1, a)).toFixed(3)})`;

  // ---- nét vẽ. Mọi toạ độ tính từ chỗ chân người, x dương là phía trước mặt khi đi ngang
  function kiem(g, x, y, goc = 0, k = 1, ngan = 1, loa = 0, cat = 160) {
    g.save(); g.translate(x, y); g.rotate(goc * PI / 180); g.scale(k * max(.16, ngan), k);
    g.drawImage(KIEM, 0, 0, cat, 40, -80, -20, cat, 40);
    if (loa > .02) { g.globalAlpha *= min(1, loa); g.drawImage(LOA, 0, 0, cat, 40, -80, -20, cat, 40); }
    g.restore();
  }
  function bongKiem(g, x, y, goc, k, do_, m = LAM) { // kiếm bằng ánh sáng
    if (do_ <= 0) return;
    g.save(); g.translate(x, y); g.rotate(goc * PI / 180); g.scale(k, k); g.fillStyle = rgba(m, do_); g.beginPath();
    for (const [a, b] of [[-52, -1.4], [-26, -1.8], [-25, -5], [-19, -5], [-19, -3], [36, -3], [52, 0], [36, 3], [-19, 3], [-19, 5], [-25, 5], [-26, 1.8], [-52, 1.4]]) g.lineTo(a, b);
    g.fill(); g.globalAlpha = .35; g.lineWidth = 5; g.strokeStyle = rgba(m, do_); g.stroke(); g.globalAlpha = 1; g.fillStyle = rgba(SANG, do_); g.fillRect(-47, -1, 94, 2); g.restore();
  }
  function vet(g, P, m = LAM, day = 4, do_ = 1) {
    g.lineCap = 'round';
    for (let i = 1; i < P.length; i++) { const u = i / P.length; g.strokeStyle = rgba(m, u * do_ * .8); g.lineWidth = max(1, day * u); g.beginPath(); g.moveTo(...P[i - 1]); g.lineTo(...P[i]); g.stroke(); }
  }
  function vong(g, x, y, r, do_, day = 2, m = SANG, det = .42) {
    if (do_ <= 0 || r < 1) return;
    for (const [w, a] of [[day * 3.4, .22], [day, .9]]) { g.strokeStyle = rgba(m, do_ * a); g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r * det, 0, 0, TAU); g.stroke(); }
  }
  function loe(g, x, y, r, do_, m = SANG) {
    if (do_ <= 0) return;
    for (const [k, a] of [[1, .28], [.62, .5], [.34, 1]]) { g.fillStyle = rgba(m, do_ * a); g.beginPath(); g.arc(x, y, r * k, 0, TAU); g.fill(); }
    g.fillStyle = rgba(m, do_ * .8); g.fillRect(x - r * 2.6, y - .5, r * 5.2, 1); g.fillRect(x - .5, y - r * 1.8, 1, r * 3.6);
  }
  function cot(g, x, y, rong, do_) { // cột sáng từ trời xuống
    if (do_ <= 0) return;
    g.fillStyle = rgba(LAM, do_ * .5); g.fillRect(x - rong, y - 620, rong * 2, 620); g.fillStyle = rgba(SANG, do_); g.fillRect(x - rong * .28, y - 620, rong * .56, 620);
  }
  const no = (t0, x, y, n, v, o = {}) => Array.from({ length: n }, () => { const a = rd(0, TAU), k = rd(.35, 1); return { t0: t0 + rd(0, .05), dai: (o.dai || .5) * rd(.6, 1.2), x, y, vx: cos(a) * v * k, vy: sin(a) * v * k * (o.det || .45) - (o.len || 0) * rd(.4, 1), g: o.g || 0, m: o.m || SANG, co: (o.co || 2) + random(), sang: !o.m || !!o.sang }; });
  function hat(g, ds, t, sang) {
    for (const p of ds) {
      const a = t - p.t0, u = a / p.dai; if (u < 0 || u >= 1 || p.sang !== sang) continue;
      const x = p.x + p.vx * a, y = p.y + p.vy * a + p.g * a * a / 2, c = p.co * (1 - u * .6);
      g.fillStyle = rgba(p.m, sang ? 1 - u : .75 * (1 - u));
      if (sang) g.fillRect(Math.round(x), Math.round(y), max(1, Math.round(c)), max(1, Math.round(c))); else { g.beginPath(); g.arc(x, y, c, 0, TAU); g.fill(); }
    }
  }
  function tranKiem(g, t, do_) { // vòng kiếm trận dưới chân
    if (do_ <= 0) return; const q = t * 1.3;
    vong(g, 0, 0, 62, do_, 1.6, LAM); vong(g, 0, 0, 54, do_ * .7, 1); vong(g, 0, 0, 30, do_ * .8, 1, LAM);
    g.lineWidth = 1; g.strokeStyle = rgba(LAM, do_ * .8);
    for (const k of [0, 1]) { g.beginPath(); for (let j = 0; j < 5; j++) { const a = q * (1 - 2 * k) + (j + k * .5) * PI / 2; g.lineTo(cos(a) * 54, sin(a) * 22.7); } g.stroke(); }
    g.strokeStyle = rgba(SANG, do_); g.beginPath();
    for (let j = 0; j < 8; j++) { const a = j / 8 * TAU - q * .6; for (const r of [36, 40, 44]) { g.moveTo(cos(a - .13) * r, sin(a - .13) * r * .42); g.lineTo(cos(a + .13) * r, sin(a + .13) * r * .42); } } g.stroke();
  }
  const nhayLen = (t, a, b, cao) => sin(doan(t, a, b) * PI * .73) * cao, nay = v => 9 * exp(-v * 7) * cos(v * 22);

  // ---- ba kiểu gọi và thu. Mỗi kiểu: goi, thu = { dai, tha?, hat(), nguoi(t) => [dáng, khung, độ cao, hướng?, lật?], ve(lớp, g, t, b), toi?(t), rung?(t) }
  // lớp: dat (trên đất), sau (sau người), sangSau (cộng ánh sáng, sau người), truoc (trước người), sang (cộng ánh sáng). tha: từ giây này người chơi đi lại được
  const quyDao1 = (u, vao) => { // kiếm lượn quanh người
    const a = PI / 2 + (vao ? u - 1 : -u) * TAU * 1.6, r = vao ? tron(16, 62, muot(u * 2.2)) : tron(62, 6, muot((u - .4) / .6)), y = vao ? tron(-56, -43, muot(u)) : tron(-53, -56, u) + sin(u * PI) * 24;
    return [cos(a) * r + (vao ? 0 : 13 * muot(u)), y + sin(a) * r * .34, a];
  };
  const luon = (g, u, vao, truoc) => {
    const [x, y, a] = quyDao1(u, vao); if (sin(a) > 0 !== truoc) return;
    const [x2, y2] = quyDao1(min(1, u + .012), vao), goc = Math.atan2(y2 - y, x2 - x) * 180 / PI;
    kiem(g, x, y, goc, vao ? tron(.26, 1, muot(u * 1.1)) : tron(1, .22, muot(u)), .35 + .65 * Math.abs(sin(a)), vao ? .55 * (1 - u) : .15 + u * .7);
  };
  const duoi1 = (g, u, vao) => vet(g, Array.from({ length: 12 }, (_, i) => quyDao1(max(0, u - .25 + i * .02), vao)), LAM, 4.5, .7);
  const XOAY = [['ngang', false], ['len', false], ['ngang', true], ['xuong', false]]; // xoay người khi nhảy xuống
  const xuongDat = (t, het = .34) => { const v = t / het; if (v < 1) { const [h, l] = XOAY[min(3, Math.floor(v * 4))]; return ['nhay', 0, tron(34, 0, v) + sin(v * PI) * 28, h, l]; } return t < het + .26 ? ['dap', min(2, Math.floor((t - het) * 11)), 0, 'xuong'] : null; };
  const N3 = 12;
  const KIEU = {
    'kiem-1': { vat: 'kiem',
      goi: { dai: 1.34, hat: () => [...no(.22, 13, -55, 14, 90, { dai: .4 }), ...no(1.3, 0, -24, 22, 170), ...no(1.3, 0, 0, 10, 90, { m: BUI, co: 3 })],
        nguoi: t => t < .1 ? null : t < 1 ? ['an', Math.floor(t * 9) % 2, 0, 'xuong'] : ['nhay', 0, nhayLen(t, 1, 1.34, 46)],
        ve(L, g, t, b) {
          const u = doan(t, .22, 1.18); if (L === 'sangSau') return;
          if (L === 'sang') { if (u > 0 && u < 1) duoi1(g, u, true); loe(g, 13, -55, 7, 1 - Math.abs(t - .25) / .16); vong(g, 0, -20, 160 * doan(t, 1.24, 1.34), .5 * doan(t, 1.24, 1.34), 3); } else if (u > 0 && u < 1) { if (L !== 'dat') luon(g, u, true, L === 'truoc'); } else if (u === 1 && L === 'sau') b.vatHuong(g, 22, .5);
        } },
      thu: { dai: 1.5, tha: .62, hat: () => [...no(1.3, 13, -55, 18, 100, { dai: .45 }), ...no(.32, 0, 0, 10, 70, { m: BUI, co: 3, dai: .45 })],
        nguoi: t => xuongDat(t) || (t < 1.42 ? ['an', Math.floor(t * 9) % 2, 0, 'xuong'] : null),
        ve(L, g, t, b) {
          const u = doan(t, .1, 1.3); if (L === 'sangSau') return;
          if (L === 'sang') { if (u > 0 && u < 1) duoi1(g, u, false); loe(g, 0, -32, 13, .8 - Math.abs(t - .1) / .09); loe(g, 13, -55, 8, 1 - Math.abs(t - 1.32) / .18); } else if (L === 'dat') return; else if (u === 0) { if (L === 'sau') b.vatHuong(g, 32, .3); } else if (u < 1) luon(g, u, false, L === 'truoc');
        } } },
    'kiem-2': { vat: 'kiem',
      goi: { dai: 1.5, hat: () => [...no(.62, 48, 4, 30, 230), ...no(.62, 48, 4, 20, 130, { m: BUI, g: 160, co: 4, len: 70, dai: .6 }), ...no(1.46, 0, -22, 20, 170), ...no(1.02, 48, 4, 12, 100, { m: BUI, g: 200, co: 3, len: 80 })],
        toi: t => .34 * muot(doan(t, .1, .4)) * (1 - muot(doan(t, .7, 1.2))), rung: t => t > .62 ? 5 * exp(-(t - .62) * 9) : 0,
        nguoi: t => t < .1 ? null : t < .62 ? ['chi', Math.floor(t * 10) % 2, 0, 'xuong'] : t < 1.14 ? ['an', Math.floor(t * 9) % 2, 0, 'xuong'] : ['nhay', 0, nhayLen(t, 1.14, 1.5, 48)],
        ve(L, g, t, b) {
          const roi = doan(t, .3, .62) ** 2, a = exp(-max(0, t - .62) * 7), nho = muot(doan(t, 1.02, 1.42));
          if (L === 'dat') { if (t >= .62 && t < 1.02) { g.fillStyle = 'rgba(20,24,34,.4)'; g.beginPath(); g.ellipse(48, 4, 17, 5, 0, 0, TAU); g.fill(); } }
          if (L === 'sau' || L === 'truoc') { // kiếm cắm hơi sau lưng người, trừ lúc đang bay về dưới chân
            if (L === 'truoc') { if (t > .3 && t < .62) kiem(g, 48, tron(-620, -28, roi), 90, 1, 1, .8); return; }
            if (t >= .62 && t < 1.02) kiem(g, 48 + sin(t * 90) * 3 * a, -46, 90 + sin(t * 80) * 5 * a, 1, 1, .9 * a, 128);
            else if (t >= 1.02 && t < 1.44) kiem(g, tron(48, 0, nho), tron(-46, -22, nho) - sin(nho * PI) * 34, 90 - 450 * nho, 1, 1, .4);
            else if (t >= 1.44) b.vatHuong(g, 22, .6);
          }
          if (L === 'sang') {
            const k = muot(doan(t, .1, .6));
            if (t < .62) { vong(g, 48, 4, 34 * k, .8 * k, 2, LAM); vong(g, 48, 4, 34 * (1.6 - .6 * k), .5 * k, 1); if (t > .3) cot(g, 48, tron(-620, -28, roi), 7, .8); } else {
              cot(g, 48, 4, 12 * a, a * .9);
              g.strokeStyle = rgba(SANG, 1 - doan(t, .7, 1.1)); g.lineWidth = 2;
              for (let i = 0; i < 7; i++) { const c = i / 7 * TAU + .3, R = 44 * muot(doan(t, .62, .72)) * (.6 + .4 * sin(i * 5)); g.beginPath(); g.moveTo(48, 4); for (const [j, q] of [[1, -.16], [2, .16], [3, 0]]) g.lineTo(48 + cos(c + q) * R * j / 3, 4 + sin(c + q) * R * .42 * j / 3); g.stroke(); } // đất nứt sáng
              vong(g, 48, 4, 210 * doan(t, .62, .95), 1 - doan(t, .62, .95), 4); vong(g, 48, 4, 130 * doan(t, .66, 1.05), .8 - doan(t, .66, 1.05), 2, LAM);
              if (t >= 1.02 && t < 1.44) for (let i = 0; i < 5; i++) bongKiem(g, tron(48, 0, nho), tron(-46, -22, nho) - sin(nho * PI) * 34, 90 - 450 * nho + 16 * (i + 1) * (1 - nho * .8), 1.2, .5 - i * .09);
            }
          }
        } },
      thu: { dai: 1.25, tha: .6, hat: () => [...no(.5, 36, -34, 22, 170), ...no(.32, 0, 0, 10, 70, { m: BUI, co: 3, dai: .45 }), ...Array.from({ length: 22 }, (_, i) => ({ t0: .6 + random() * .4, dai: .8, x: 36 + rd(-44, 44), y: -rd(60, 170), vx: rd(-6, 6), vy: rd(24, 60), g: 0, m: i % 2 ? SANG : LAM, co: 2, sang: true }))],
        toi: t => .24 * muot(doan(t, .35, .5)) * (1 - muot(doan(t, .8, 1.25))),
        nguoi: t => xuongDat(t) || (t < .95 ? ['chi', Math.floor(t * 10) % 2, 0, 'xuong'] : null),
        ve(L, g, t, b) {
          const u = muot(doan(t, .06, .4)), v = doan(t, .5, .78), a = 1 - doan(t, .55, 1.1);
          if (L === 'sau') { if (u === 0) b.vatHuong(g, 32); else if (t < .5) kiem(g, 36 * u, -32 - 46 * u, -90 * u, 1, 1, u * .9); else if (v < 1) kiem(g, 36, -78 - 560 * v * v, -90, 1, 1, .9); }
          if (L === 'sang' && t >= .5) { cot(g, 36, -30, 11 * a, a * .9); vong(g, 36, -40, 120 * doan(t, .5, .8), 1 - doan(t, .5, .8), 3, SANG, .3); }
        } } },
    'kiem-3': { vat: 'kiem',
      goi: { dai: 1.34, hat: () => [...no(1.3, 0, -22, 40, 240, { dai: .55 }), ...no(1.3, 0, 0, 12, 90, { m: BUI, co: 3 }), ...Array.from({ length: 30 }, (_, i) => { const a = rd(0, TAU); return { t0: .15 + random() * .8, dai: .7, x: cos(a) * 56, y: sin(a) * 24, vx: 0, vy: -rd(40, 90), g: 0, m: i % 2 ? SANG : LAM, co: 2, sang: true }; })],
        toi: t => .36 * muot(doan(t, .05, .35)), nguoi: t => t < .08 ? null : t < 1 ? ['hai', Math.floor(t * 9) % 2, 0, 'xuong'] : ['nhay', 0, nhayLen(t, 1, 1.34, 48)],
        ve(L, g, t) {
          if (L !== 'sang' && L !== 'sangSau') return; if (L === 'sang') tranKiem(g, t, muot(doan(t, .05, .3)) * (1 - doan(t, 1.2, 1.34)));
          const tu = muot(doan(t, .98, 1.32));
          for (let i = 0; i < N3; i++) { const a = i / N3 * TAU + 5.2 * max(0, t - .3) ** 1.6, z = sin(a), moc = muot(doan(t, .14 + i * .014, .42 + i * .014)); if (z < 0 !== (L === 'sangSau')) continue; bongKiem(g, cos(a) * 58 * (1 - tu), z * 58 * (1 - tu) * .42 - tron(4, 48, moc) + tu * 26, tron(-90, cos(a) < .2 ? 0 : 180, tu * .98), .62 + .14 * z, moc * (z < 0 ? .65 : 1)); }
        } },
      thu: { dai: 1.25, tha: .62, hat: () => [...no(.36, 0, -34, 36, 200, { dai: .6 }), ...Array.from({ length: N3 }, (_, i) => { const a = (i + .5) / N3 * TAU; return no(1, cos(a) * 135, -66 + sin(a) * 78, 5, 40, { dai: .5, det: 1 }); }).flat()],
        toi: t => .2 * muot(doan(t, .3, .4)) * (1 - muot(doan(t, .8, 1.25))), nguoi: t => xuongDat(t, .34),
        ve(L, g, t, b) {
          if (L === 'sau' && t < .36) b.vatHuong(g, 32, doan(t, .1, .36));
          if ((L === 'sang' || L === 'sangSau') && t >= .36) { const u = 1 - (1 - doan(t, .36, 1.05)) ** 3; for (let i = 0; i < N3; i++) { const a = (i + .5) / N3 * TAU, z = sin(a); if (z < 0 === (L === 'sangSau')) bongKiem(g, cos(a) * 135 * u, -40 + z * 78 * u - 26 * u, Math.atan2(z * .6, cos(a)) * 180 / PI, .7, 1 - doan(t, .8, 1.15)); } }
          if (L === 'sang') { loe(g, 0, -34, 24, 1 - Math.abs(t - .38) / .14); vong(g, 0, -20, 180 * doan(t, .36, .75), .9 * (1 - doan(t, .36, .75)), 3); }
        } } },
  };

  function moi() {
    let hinh, CHO, x = 0, y = 0, h = 'xuong', lat = false, di = false, t = 0, tb = 0, H0 = [], goc = [0, 0], K, chuyen = 0, choThu = false;
    const b = { pha: 'dat', khoa: false, cao: 0, toi: 0, kieu: 'kiem-1', muc: 0, mucMax: 2, leo: 0, KIEU: Object.keys(KIEU) };
    const doanNay = () => b.pha === 'goi' ? K.goi : b.pha === 'thu' ? K.thu : null;
    const nho = (g, f) => { g.save(); f(g); g.restore(); };
    const tai_ = (g, X, Y, l = lat) => { g.translate(Math.round(X), Math.round(Y)); if (l) g.scale(-1, 1); };
    function veDang(g, dang, i, cao, hg, l) { const c = CHO[hg][dang]; if (!c) return; nho(g, () => { tai_(g, x, y - cao, l); g.drawImage(hinh, (c[1] + i) * W, c[0] * H, W, H, -CX, -CY, W, H); }); }
    b.vatHuong = (g, cao, loa = 0) => { // vật bay nằm đúng hướng đang đi; g đã dời về chân người và đã lật
      const V = VAT[K.vat]; g.drawImage(HINH[h], Math.floor(tb * V.fps) % 8 * W, 0, W, H, -CX, -CY - Math.round(cao) + 2, W, H);
      if (loa > .02) nho(g, () => { g.globalAlpha = min(1, loa); g.drawImage(LOA_H[h], -CX, -CY - Math.round(cao) + 2); });
    };
    b.mac = (im, cho) => { hinh = im; CHO = cho; };
    const them = () => { const i = min(1, Math.floor(b.leo)); return tron(MUC[i], MUC[i + 1], b.leo - i); };
    b.doiMuc = d => { const m = min(b.mucMax, max(0, b.muc + d)); if (b.pha !== 'bay' || choThu || m === b.muc) return false; b.muc = m; return true; };
    b.goi = (X, Y, hg, l) => { if (b.pha !== 'dat' || !hinh) return false; K = KIEU[b.kieu]; [x, y, h, lat, t, tb] = [X, Y, hg, l && hg === 'ngang', 0, 0]; b.muc = b.leo = 0; choThu = false; goc = [X, Y, lat]; H0 = K.goi.hat(); b.pha = 'goi'; b.khoa = true; return true; };
    b.thu = (X, Y) => { if (b.pha !== 'bay') return false; if (b.leo > .02) { b.muc = 0; choThu = true; return true; } choThu = false; b.leo = 0; [x, y, t] = [X, Y, 0]; goc = [X, Y, lat]; H0 = K.thu.hat(); b.pha = 'thu'; b.khoa = true; return true; };
    b.boNgang = () => { b.pha = 'dat'; b.khoa = false; b.cao = b.toi = b.muc = b.leo = 0; choThu = false; H0 = []; }; // bỏ ngay, không diễn: chuyển khu, bị đánh rơi
    b.buoc = (dt, X, Y, hg, l, dangDi) => {
      if (b.pha === 'dat') return; x = X; y = Y; di = dangDi; t += dt; tb += dt;
      if (b.pha !== 'goi') { if (hg !== h || l !== lat) chuyen = .12; h = hg; lat = l && hg === 'ngang'; } chuyen = max(0, chuyen - dt);
      const D = doanNay();
      if (D && t >= D.dai) { if (b.pha === 'goi') { b.pha = 'bay'; t = 0; } else { b.boNgang(); return; } } else if (D) b.khoa = t < (D.tha ?? D.dai);
      if (b.pha === 'bay') { // lên xuống giữa các mức: nhanh lúc đầu, êm dần; thu lúc ở cao thì hạ nhanh gấp rưỡi
        b.khoa = false; const c = b.muc - b.leo, v = (choThu ? 2.6 : 1.7) * min(1, .16 + Math.abs(c) * 1.8) * dt;
        b.leo = Math.abs(c) <= v ? b.muc : b.leo + Math.sign(c) * v;
        if (choThu && b.leo <= .02) b.thu(x, y);
      }
      b.toi = doanNay()?.toi?.(t) || (b.pha === 'bay' ? (K.goi.toi?.(K.goi.dai) || 0) * (1 - doan(t, 0, .35)) : 0);
      b.cao = b.pha === 'bay' ? tron(22, VAT[K.vat].cao + 2 * sin(tb * 3.2), muot(doan(t, .12, .45))) - nay(t) + them() : doanNay()?.nguoi(t)?.[2] || 0;
    };
    b.rung = () => { const r = doanNay()?.rung?.(t) || 0; return r > .3 ? [Math.round(sin(t * 95) * r), Math.round(cos(t * 80) * r * .8)] : [0, 0]; };
    b.veDat = g => {
      if (b.pha === 'dat') return; const k = b.pha === 'bay' ? VAT[K.vat].bong * (1 - .2 * b.leo) : 1 - b.cao / 160;
      nho(g, () => { g.fillStyle = `rgba(20,24,34,${(.3 + .07 * b.leo).toFixed(2)})`; for (const q of [30, 21]) { g.beginPath(); g.ellipse(Math.round(x), Math.round(y), q * k, q * k * .3, 0, 0, TAU); g.fill(); } });
      const D = doanNay(); if (D) nho(g, () => { tai_(g, ...goc); D.ve('dat', g, t, b); }); nho(g, () => { tai_(g, ...goc); hat(g, H0, b.pha === 'bay' ? t + K.goi.dai : t, false); });
    };
    const may = g => { // mây mỏng trôi dưới chân khi bay cao
      const d = min(1, max(0, b.leo - 1)) * .5; if (d <= 0) return;
      g.fillStyle = `rgba(240,246,250,${d.toFixed(3)})`;
      for (let i = 0; i < 5; i++) { const w = [150, 118, 170, 104, 136][i], X = x + 300 - ((tb * [62, 84, 50, 96, 72][i] + i * 131) % 600), Y = y - b.cao * [.2, .42, .56, .3, .1][i], m = min(1, (300 - Math.abs(X - x)) / 90); g.globalAlpha = m; g.beginPath(); for (let j = 0; j < 5; j++) { const r = w * [.16, .24, .28, .22, .15][j]; g.moveTo(X + w * (j - 2) * .2 + r, Y); g.ellipse(X + w * (j - 2) * .2, Y + [2, -2, -4, -1, 2][j], r, r * .42, 0, 0, TAU); } g.fill(); }
      g.globalAlpha = 1;
    };
    b.veNguoi = (g, veThuong) => {
      if (b.pha === 'dat') { veThuong(); return; }
      if (b.pha === 'bay') { nho(g, may); nho(g, () => { tai_(g, x, y); b.vatHuong(g, b.cao, max(0, .7 - t * 2)); }); if (t < .2) veDang(g, 'dap', min(2, Math.floor(t * 14)), b.cao, h, lat); else veDang(g, 'bay', Math.floor(tb * 8) % 8, b.cao, h, lat); return; }
      const D = doanNay(), [dang, i, cao, hg = h, l] = D.nguoi(t) || [];
      nho(g, () => { tai_(g, x, y); D.ve('sau', g, t, b); g.globalCompositeOperation = 'lighter'; D.ve('sangSau', g, t, b); });
      if (!dang || (di && !b.khoa)) veThuong(); else veDang(g, dang, i, cao, hg, hg === 'ngang' ? lat !== !!l : false);
      nho(g, () => { tai_(g, x, y); D.ve('truoc', g, t, b); });
    };
    b.veSang = g => {
      if (b.pha === 'dat') return;
      nho(g, () => {
        g.globalCompositeOperation = 'lighter'; const D = doanNay(), tt = b.pha === 'bay' ? t + K.goi.dai : t;
        if (D) nho(g, () => { tai_(g, x, y); D.ve('sang', g, t, b); });
        nho(g, () => { tai_(g, ...goc); hat(g, H0, tt, true); if (b.pha === 'bay' && t < .36) vong(g, 0, -20, 40 + 140 * doan(t, 0, .36), 1 - doan(t, 0, .36), 3); });
        if (b.pha === 'bay') { // viền sáng của kiếm nổi lên trong đêm, vệt gió khi đang lướt
          nho(g, () => { tai_(g, x, y); g.globalAlpha = .1; g.drawImage(LOA_H[h], -CX, -CY - Math.round(b.cao) + 2); });
          if (di && t > .3 && !chuyen) nho(g, () => { tai_(g, x, y - b.cao); const [ax, ay] = h === 'ngang' ? [-1, 0] : h === 'xuong' ? [0, -1] : [0, 1]; for (let i = 0; i < 4; i++) { const p = (tb * 2.6 + i * .27) % 1, n = [-9, 7, -3, 12][i], q = 52 + p * 60, L = 26 * sin(p * PI); g.strokeStyle = rgba(LAM, .55 * sin(p * PI)); g.lineWidth = 1.5; g.beginPath(); g.moveTo(ax * q + (ay ? n : 0), ay * q * .7 + (ax ? n : 0)); g.lineTo(ax * (q + L) + (ay ? n : 0), ay * (q + L) * .7 + (ax ? n : 0)); g.stroke(); } });
        }
      });
    };
    return b;
  }
  return { moi, KIEU, VAT };
}
