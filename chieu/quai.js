// Quái trên map: đi loanh quanh bãi, thấy người thì đuổi, báo vòng rồi đánh, ngã thì rơi đồ, một lúc sau trở lại. Nạp sau bo-chieu.js, trước choi-chieu.js.
// choi-chieu.js gọi Quai.tao(['heo-rung', x, y, r], ctx) với x, y là tâm bãi, r là bán kính bãi. Vật trả về là một mục tiêu như hình nộm, có rieng: true và tự lo buoc, veDat, ve, veTren.
window.Quai = (() => {
  let K = .5; addEventListener('gocnhin', e => { K = e.detail; });
  const O = 52, soLieu = {}, PI = Math.PI, kep = (v, a, b) => v < a ? a : v > b ? b : v, ngau = (a, b) => a + Math.random() * (b - a), XANH = '#5aa8ff', DO = '#ff5a4a', HINH = {};
  // Số thử, chờ Khang chơi. di, duoi: điểm mỗi giây; thay: ô thấy người; gan: đòn xanh đánh gần; lao: đòn đỏ chạy thẳng
  // toi: khoảng cách mở đòn gần; nhip, cach: đòn gần có mấy nhịp, nhịp sau cách nhịp trước mấy giây; lui: phần lực đẩy phải chịu; li: số giây lì đòn sau một lần khựng; ngo: số giây choáng khi húc trúng vật cản
  const LOAI = {
    'heo-rung': { lui: 1, li: 2.2, ngo: 1.6, mau: 240, di: 46, duoi: 135, thay: 4.5, than: 24, cao: 84, gan: { bao: .75, toi: 1.45, r: 1.7 * O, nua: .75, st: 14, day: .5 * O }, lao: { pha: true, bao: 1, dai: 5 * O, rong: 30, v: 560, st: 24, day: 1.2 * O }, roi: [['Linh thạch', 1, '#8fe0ff'], ['Nanh heo', .6, '#fff0cc'], ['Da heo', .6, '#e0a56a']] },
    'heo-lon': { lui: .45, li: 3.4, ngo: 2.2, mau: 420, di: 38, duoi: 122, thay: 5, than: 32, cao: 106, gan: { bao: .85, nhip: 2, cach: .6, toi: 1.7, r: 2.1 * O, nua: .8, st: 13, day: .35 * O }, lao: { pha: true, bao: 1.1, dai: 7 * O, rong: 38, v: 620, st: 28, day: 1.4 * O }, roi: [['Linh thạch', 1, '#8fe0ff'], ['Linh thạch', 1, '#8fe0ff'], ['Nanh heo', 1, '#fff0cc'], ['Da heo', 1, '#e0a56a']] },
    // dam: đòn đỏ vòng tròn quanh mình; dap: lúc rảnh hay đập đầu; vong: lượn quanh người trong lúc chờ đánh; nghe: trong chừng này ô thì biết có người dù khuất tảng đá
    'dao-da': { lui: .6, li: 2.8, ngo: 1.6, dap: true, mau: 300, di: 34, duoi: 94, thay: 4.2, than: 26, cao: 92, gan: { bao: .7, toi: 1.4, r: 1.7 * O, nua: .75, st: 14, day: .5 * O }, dam: { pha: true, bao: 1.05, r: 2.4 * O, st: 20, day: 1.1 * O }, roi: [['Linh thạch', 1, '#8fe0ff'], ['Linh thạch', .5, '#8fe0ff'], ['Da quái đào đá', .6, '#b8bcc8']] },
    'nhen-hang': { lui: 1.1, li: 1.6, ngo: 1.1, vong: true, nghe: 3, mau: 180, di: 58, duoi: 185, thay: 5, than: 26, cao: 74, gan: { bao: .55, nhip: 2, cach: .36, toi: 1.5, r: 1.8 * O, nua: .6, st: 8, day: .25 * O, doc: [6, 'Độc nhện'] }, lao: { pha: true, bao: .8, dai: 4.4 * O, rong: 26, v: 760, st: 18, day: O }, roi: [['Linh thạch', 1, '#8fe0ff'], ['Nanh nhện', .6, '#e8f4ee'], ['Da nhện', .4, '#6a8a9a']] },
  };
  // người đấu tập trong truyện: đánh nhẹ, hai nhịp xanh, thỉnh thoảng xông tới đòn đỏ để tập bước tránh. goc: chỗ để hình, tap: thua thì không trở lại
  LOAI['tieu-man'] = { goc: 'nguoi/tap/', tap: true, lui: .7, li: 2.4, ngo: 1.2, vong: true, nghe: 20, mau: 460, di: 70, duoi: 150, thay: 20, than: 24, cao: 116, gan: { bao: .8, nhip: 2, cach: .55, toi: 1.45, r: 1.8 * O, nua: .7, st: 7, day: .3 * O }, lao: { pha: true, bao: 1, dai: 4.2 * O, rong: 26, v: 560, st: 12, day: .8 * O }, roi: [] };
  // Người trong truyện ở Thanh Hà thành. phong: phóng phi toa đường thẳng, đứng xa; giu: khoảng cách muốn giữ; tron: thua thì bỏ chạy; quy: thua thì quỳ tại chỗ; mỗi người một tấm hình (tam trong quai.json)
  LOAI['ga-say'] = { goc: 'nguoi/tap/', tap: true, tron: true, lui: 1.1, li: 1.4, ngo: 1.4, vong: true, nghe: 20, mau: 150, di: 50, duoi: 105, thay: 20, than: 24, cao: 116, gan: { bao: .85, toi: 1.4, r: 1.6 * O, nua: .7, st: 7, day: .4 * O }, roi: [] };
  LOAI['ho-ve-dao'] = { goc: 'nguoi/tap/', tap: true, tron: true, lui: .6, li: 2.8, ngo: 1.6, vong: true, nghe: 20, mau: 420, di: 64, duoi: 165, thay: 20, than: 24, cao: 116, gan: { bao: .65, nhip: 2, cach: .5, toi: 1.6, r: 1.9 * O, nua: .75, st: 12, day: .4 * O }, lao: { pha: true, bao: .95, dai: 4.6 * O, rong: 28, v: 640, st: 20, day: O }, roi: [] };
  LOAI['ho-ve-phi-toa'] = { goc: 'nguoi/tap/', tap: true, quy: true, lui: 1, li: 1.6, ngo: 1.4, giu: 4.4, nghe: 20, mau: 260, di: 120, duoi: 150, thay: 20, than: 24, cao: 116, phong: { pha: true, bao: .85, toi: 7, dai: 8 * O, rong: 18, v: 640, st: 16, day: .5 * O }, roi: [] };
  const TOIDA = 2, NGAY = 1440, HA = new Map(), choLai = () => window.Truyen?.dang ? 45 : NGAY, nay = () => performance.now() / 1000; // TOIDA: số con đánh cùng lúc; NGAY: quái trở lại sau một ngày trong game (24 phút), nhớ cả khi ra khỏi khu rồi quay lại; đang làm truyện thì 45 giây để đủ số phải đánh
  async function nap(ma, goc) {
    soLieu[goc] ||= fetch(goc + 'quai.json').then(r => { if (!r.ok) throw Error('quai.json ' + r.status); return r.json(); });
    return HINH[ma] ||= (async () => { const q = (await soLieu[goc]).quai[ma], dt = q.dong_tac, ra = {}; if (q.tam) { const im = await Chung.anh(goc + q.tam); for (const [k, v] of Object.entries(dt)) ra[k] = { ...v, im: Object.fromEntries(Object.keys(v.hang).map(h => [h, im])) }; return ra; } await Promise.all(Object.entries(dt).flatMap(([k, v]) => { ra[k] = { ...v, im: {} }; return Object.entries(v.huong).map(async ([h, f]) => { ra[k].im[h] = await Chung.anh(goc + f); }); })); return ra; })();
  }
  const [toC, tq] = Chung.vai(208, 176);
  const huong = a => { const c = Math.cos(a), s = Math.sin(a) * K; return Math.abs(c) > Math.abs(s) * .9 ? ['ngang', c < 0] : [s > 0 ? 'xuong' : 'len', false]; };

  function tao([ma, cx, cy, r, hinhRieng], { BC, n, ng, chan, dan, goc = 'nguoi/quai/' }) { // dan: () => mọi quái trong khu
    const L = LOAI[ma]; let H = null; nap(hinhRieng || ma, L.goc || goc).then(h => { H = h; }).catch(console.error);
    const d = { rieng: true, ma, x: cx, y: cy, x0: cx, y0: cy, vx: 0, vz: 0, hien: 1, mo: 1, chay: 0, khoa: 0, cam: 0, cham: 0, troi: 0, phi: [], than: L.than, mau: L.mau, goc: ngau(0, 6.28), dt: 'dung', i: 0, tt: 'loang', t: 0, nghi: ngau(.5, 2), nhay: 0, thanh: 0, ben: 0, don: null, roi: [], ket: 0, phia: 1, khuat: 0 };
    const moc = (v, x) => Math.hypot(v.x - x.x, (v.y - x.y) / K), sang = (tt, dt = 'dung') => { d.tt = tt; d.t = 0; if (d.dt !== dt) { d.dt = dt; d.i = 0; } }, toi = p => Math.atan2((p.y - d.y) / K, p.x - d.x);
    const trongSuot = (x, y) => { const m = Math.ceil(moc(d, { x, y }) / 20); for (let i = 1; i < m; i++) if (chan(d.x + (x - d.x) * i / m, d.y + (y - d.y) * i / m)) return false; return true; }; // không húc xuyên tường, bờ ruộng
    const thayNguoi = xa => xa < L.thay * O && (xa < (L.nghe || 0) * O || trongSuot(ng.x, ng.y));
    function choMoi() { for (let i = 0; i < 12; i++) { const a = ngau(0, 6.28), q = Math.sqrt(Math.random()) * r, x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q * K; if (!chan(x, y)) return { x, y }; } return { x: d.x, y: d.y }; }
    const khoa_ = [ma, cx, cy].join(), qua = nay() - HA.get(khoa_); if (!window.Truyen?.dang && qua < NGAY) { d.tt = 'vang'; d.t = qua; d.hien = 0; d.mo = 0; } d.goiVe = () => { HA.delete(khoa_); if (d.tt === 'vang') d.t = 1e9; };
    if (r) { const p = choMoi(); d.x = p.x; d.y = p.y; } let dich = null;
    function buocToi(a, v, dt) { // đi theo góc a, vướng thì trượt theo vật cản
      if (d.troi > 0) return true;
      if (d.cham > 0) v *= .5; const b = v * dt; // thử lệch dần sang bên vừa trượt, rồi mới tới bên kia, để không đi tới đi lui trước vật cản
      for (const s of [d.phia, -d.phia]) for (const g of [0, .3, .6, .9, 1.2, 1.5, 1.8]) { const c = Math.cos(a + g * s), e = Math.sin(a + g * s) * .68; if (chan(d.x + c * b, d.y + e * b) || (g && chan(d.x + c * 12, d.y + e * 12))) continue; d.x += c * b; d.y += e * b; if (g) d.phia = s; d.ket = 0; return true; } d.ket += dt; return false;
    }
    const nga = () => { d.don = null; d.hien = 0; d.thanh = 0; if (L.tron) d.goc = toi(ng) + PI; sang('nga', L.tron ? 'di' : 'nga'); n.vuaHa = d; if (!L.tap && !window.Truyen?.dang) HA.set(khoa_, nay()); dispatchEvent(new CustomEvent('quaiha', { detail: { ma, x: d.x, y: d.y } })); L.roi.forEach(([ten, tyLe, mau], i) => { if (Math.random() < tyLe) d.roi.push({ ten, mau, x: d.x, y: d.y, a: i * 2.1 + ngau(0, 1), t: 0, nhat: 0 }); }); };
    const choang = (g = 1.5) => { d.don = null; sang('choang', 'trung'); d.lau = g; };
    d.trung = t => {
      if (d.tt === 'nga' || d.tt === 'vang') return; if (t.chay) { d.chay = Math.max(d.chay, t.chay); return; } if (t.khoa) { d.khoa = t.khoa; if (d.don?.lao) choang(.8); return; }
      d.mau -= t.st; d.nhay = .1; d.thanh = 6; d.vx = Math.cos(t.goc) * t.day * 7 * L.lui; d.vz = Math.sin(t.goc) * t.day * 7 * L.lui; if (d.mau <= 0) return nga();
      if (d.tt === 'loang' || d.tt === 've') sang('duoi', 'di'); if ((t.nga || t.day >= O) && d.ben <= 0 && d.tt !== 'choang' && d.tt !== 'lao') { d.ben = L.li; choang(.35); } // đòn nặng ngắt được lúc đang lấy đà, nhưng không ngắt liên tục được
    };
    const trong = { dam: (x, y) => moc(d, { x, y }) < L.dam.r + 6, gan: (x, y) => { const q = moc(d, { x, y }), a = Math.atan2((y - d.y) / K, x - d.x) - d.goc; return q < L.gan.r + 6 && (q < 26 || Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < L.gan.nua + .12); }, lao: (x, y, rong = L.lao.rong) => { const dx = x - d.x, dz = (y - d.y) / K, u = dx * Math.cos(d.goc) + dz * Math.sin(d.goc), v = -dx * Math.sin(d.goc) + dz * Math.cos(d.goc); return u > -10 && u < d.don?.dai + 10 && Math.abs(v) < rong + 8; } };
    d.trongDon = (x, y) => d.don.phong ? trong.lao(x, y, L.phong.rong) : d.don.lao ? trong.lao(x, y) : d.don.dam ? trong.dam(x, y) : trong.gan(x, y);
    const danh = (m, lap) => { const kq = BC.danhNguoi(n, { tu: d, st: m.st, pha: !!m.pha, day: m.day, trung: lap || trong.gan }); if (kq === 'phan') choang(1.7); if (kq === 'trung' && m.doc) window.Do?.trungDoc(...m.doc); return kq; };

    d.buoc = dt => {
      d.nhay -= dt; d.thanh -= dt; d.song = Math.max(0, (d.song || 0) - dt); d.ben -= dt; for (const k of ['chay', 'khoa', 'cam', 'cham', 'troi']) d[k] = Math.max(0, d[k] - dt);
      for (const v of d.roi) { v.t += dt; if (v.nhat) v.nhat += dt; else if (v.t > .6 && (moc(ng, v) < 1.2 * O || n.ban && moc(n.ban, v) < 40)) { v.nhat = .001; BC.bao(n, '+1 ' + v.ten, v.mau, 24); n.tui = { ...n.tui, [v.ten]: (n.tui?.[v.ten] || 0) + 1 }; dispatchEvent(new CustomEvent('nhatdo', { detail: v.ten })); } } d.roi = d.roi.filter(v => v.t < 60 && v.nhat < .3);
      for (const p of d.phi) { const b = L.phong.v * dt; p.xa += b; p.x += Math.cos(p.goc) * b; p.y += Math.sin(p.goc) * b * K; p.t += dt; if (chan(p.x, p.y)) p.xa = 1e9; else if (moc(ng, p) < L.phong.rong + 10 && danh(L.phong, () => true)) p.xa = 1e9; } d.phi = d.phi.filter(p => p.xa < p.dai);
      if (!H) return; const A = H[d.dt]; d.i += dt * A.fps * (d.cham > 0 ? .5 : 1); d.t += dt;
      if (d.tt === 'nga' && L.tron) { const b = 230 * dt; for (const g of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const X = d.x + Math.cos(d.goc + g) * b, Y = d.y + Math.sin(d.goc + g) * b * K; if (!chan(X, Y)) { d.x = X; d.y = Y; break; } } d.mo = kep(1 - (d.t - .9) * 1.3, 0, 1); if (d.t > 1.8) sang('vang'); return; }
      if (d.tt === 'nga' && L.quy) { if (d.i >= A.so_khung) d.i = 3; return; }
      if (d.tt === 'nga') { d.i = Math.min(d.i, A.so_khung - 1); if (d.t > 1.6) d.mo = Math.max(0, 1 - (d.t - 1.6) * 1.6); if (d.t > 2.4) sang('vang'); }
      else if (d.tt === 'vang') { if (L.tap) return; if (d.t > choLai() && Math.hypot(ng.x - cx, (ng.y - cy) / K) > Math.min(r, 200) + 3 * O) { const p = choMoi(); Object.assign(d, p, { mau: L.mau, hien: 1, mo: 1, chay: 0, khoa: 0, vx: 0, vz: 0, nghi: 1 }); sang('loang'); } return; }
      if (d.chay > 0 && d.hien) { d.no = (d.no || 0) + dt; if (d.no > .5) { d.no = 0; const v = 6; d.mau -= v; d.thanh = 6; BC.bao(d, String(v), '#ffb060', 22); if (d.mau <= 0) return nga(); } }
      const x = d.x + d.vx * dt, y = d.y + d.vz * dt * K, f = Math.exp(-7 * dt); if (!chan(x, d.y)) d.x = x; if (!chan(d.x, y)) d.y = y; d.vx *= f; d.vz *= f; if (d.tt === 'nga') return;
      for (const e of dan()) if (e !== d && e.rieng && e.hien) { const q = moc(d, e); const g = 12 + d.than + e.than; if (q < g && q > .1) { const a = toi(e) + PI, v = (g - q) * 1.6 * dt, X = d.x + Math.cos(a) * v, Y = d.y + Math.sin(a) * v * K; if (!chan(X, Y)) { d.x = X; d.y = Y; } } } // không đứng chồng lên nhau
      const xa = moc(d, ng), nha = Math.hypot(d.x - cx, (d.y - cy) / K), so = n.tat || n.kiet > 0; // so: không đánh người chưa có bộ chiêu hoặc đang kiệt sức
      if (d.tt === 'loang') {
        if (!so && thayNguoi(xa)) { d.goc = toi(ng); sang('thay'); return; }
        if (dich) { d.goc = toi(dich); if (moc(d, dich) < 10 || !buocToi(d.goc, L.di, dt) || d.t > 6) { dich = null; d.nghi = ngau(1.2, 3.6); sang('loang'); } } else if ((d.nghi -= dt) <= 0) { if (L.dap && Math.random() < .5) { d.goc = ngau(0, 6.28); d.daDap = false; return sang('dap', 'huc'); } dich = choMoi(); sang('loang', 'di'); }
      } else if (d.tt === 'dap') { if (!so && thayNguoi(xa)) { d.goc = toi(ng); return sang('thay'); } if (d.i >= A.khung_trung && !d.daDap) { d.daDap = true; for (let i = 0; i < 4; i++) BC.bui(d.x + Math.cos(d.goc) * 34, d.y + Math.sin(d.goc) * 34 * K, ngau(0, 6.28), ngau(30, 90)); } if (d.i >= A.so_khung) { d.nghi = ngau(.8, 2.4); sang('loang'); }
      } else if (d.tt === 'thay') { d.goc = toi(ng); if (d.t > .45) { d.nghi = ngau(.1, .7); sang('duoi', 'di'); } }
      else if (d.tt === 'duoi') {
        d.khuat = trongSuot(ng.x, ng.y) ? 0 : d.khuat + dt; if (so || nha > r + 7 * O || xa > 9 * O || d.ket > 1.2 || d.khuat > 5) { d.ket = d.khuat = 0; dich = choMoi(); return sang('ve', 'di'); } d.goc = toi(ng); d.nghi -= dt; const dangDanh = dan().filter(e => e.rieng && e.don).length;
        if (d.nghi <= 0 && dangDanh < TOIDA && trongSuot(ng.x, ng.y)) {
          if (L.dam && xa < L.dam.r * .8 && !d.vuaDam && Math.random() < .45) { d.vuaDam = true; d.don = { t: 0, doi: L.dam.bao, pha: true, dam: true }; return sang('gom', 'huc'); }
          if (L.phong && xa < L.phong.toi * O) { d.don = { t: 0, doi: L.phong.bao, pha: true, phong: true, dai: L.phong.dai }; return sang('gom', 'danh'); }
          if (L.gan && xa < L.gan.toi * O) { d.vuaDam = false; d.don = { lan: 1, t: 0, doi: L.gan.bao, pha: false }; return sang('gom', 'danh'); }
          if (L.lao && xa > 2 * O && xa < L.lao.dai - .4 * O && !d.khoa && !d.cam) { let dai = 0; while (dai < L.lao.dai && !chan(d.x + Math.cos(d.goc) * (dai + 14), d.y + Math.sin(d.goc) * (dai + 14) * K)) dai += 8; if (dai > 1.6 * O) { d.don = { t: 0, doi: L.lao.bao, pha: true, lao: true, dai }; d.cham_ = dai < L.lao.dai; return sang('da', 'dung'); } }
        }
        const giu = L.giu ? L.giu * O : d.nghi > 0 || dangDanh >= TOIDA ? 2.6 * O : 1.2 * O; if (xa > giu) { d.dt = 'di'; buocToi(d.goc, xa > 3 * O ? L.duoi : L.duoi * .7, dt); } else if (xa < giu - 30 && d.nghi > 0) { d.dt = 'di'; buocToi(d.goc + PI, L.di, dt); } else if (L.vong && d.nghi > 0) { if (Math.random() < dt * .5) d.ben_ = -(d.ben_ || 1); d.dt = 'di'; const g = d.goc; buocToi(g + PI / 2 * (d.ben_ || 1), L.di * 1.5, dt); d.goc = g; } else { d.dt = 'dung'; }
      } else if (d.tt === 've') { if (dich) d.goc = toi(dich); d.mau = Math.min(L.mau, d.mau + 40 * dt); if (!dich || moc(d, dich) < 14 || d.t > 9) { dich = null; return sang('loang'); } if (!buocToi(d.goc, L.duoi * .8, dt) && d.ket > 1.5) { d.x = cx; d.y = cy; } if (!so && xa < 2.5 * O && nha < r) sang('duoi', 'di'); }
      else if (d.tt === 'gom') { const e = d.don; if (!e) return sang('duoi', 'di'); e.t += dt * (d.cham > 0 ? .5 : 1) * (e.pha && n.canh === 'pham' ? .6 : 1); const kt = A.khung_trung; d.i = e.lan > 1 ? (e.t < .14 ? kt : kt * (e.t - .14) / (e.doi - .14)) : Math.min(kt, e.t / e.doi * kt); if (e.t >= e.doi && e.dam) { d.don = null; d.i = kt; d.tt = 'xong'; d.t = 0; d.song = .3; BC.lac(5); for (let i = 0; i < 14; i++) { const b = i / 14 * 6.28; BC.bui(d.x + Math.cos(b) * 40, d.y + Math.sin(b) * 40 * K, b, ngau(160, 260)); } danh(L.dam, trong.dam); return; }
        if (e.t >= e.doi && e.phong) { d.don = null; d.i = kt; d.tt = 'xong'; d.t = 0; d.phi.push({ x: d.x + Math.cos(d.goc) * 26, y: d.y + Math.sin(d.goc) * 26 * K, goc: d.goc, xa: 0, dai: e.dai, t: 0 }); return; }
        if (e.t >= e.doi) { d.don = null; d.vx = Math.cos(d.goc) * 170; d.vz = Math.sin(d.goc) * 170; d.i = kt; d.tt = 'xong'; d.t = 0; danh(L.gan); if (d.tt === 'xong' && e.lan < (L.gan.nhip || 1)) { d.goc = toi(ng); d.don = { lan: e.lan + 1, t: 0, doi: L.gan.cach, pha: false }; d.tt = 'gom'; } } } // nhịp sau quay theo người rồi hất tiếp; bị phản đòn thì đã choáng, không hất nữa
      else if (d.tt === 'xong') { d.i = Math.min(d.i, A.so_khung - 1); if (d.t > .5) { d.nghi = ngau(.8, 1.7); sang('duoi', 'di'); } }
      else if (d.tt === 'da') { const e = d.don; if (!e) return sang('duoi', 'di'); e.t += dt * (d.cham > 0 ? .5 : 1) * (e.pha && n.canh === 'pham' ? .6 : 1); d.i = 1 + Math.abs(Math.sin(e.t * 9)) * 1.8; d.dt = 'danh'; if (Math.random() < dt * 22) BC.bui(d.x - Math.cos(d.goc) * 30, d.y - Math.sin(d.goc) * 30 * K, d.goc + PI, ngau(60, 160)); if (e.t >= e.doi) { d.daDi = 0; d.trungRoi = false; d.dai = e.dai; d.don = null; sang('lao', 'di'); } }
      else if (d.tt === 'lao') {
        const b = Math.min(L.lao.v * dt, d.dai - d.daDi); d.daDi += b; const X = d.x + Math.cos(d.goc) * b, Y = d.y + Math.sin(d.goc) * b * K, vap = chan(X, Y); if (!vap) { d.x = X; d.y = Y; } d.i += dt * 14; if (Math.random() < dt * 50) BC.bui(d.x - Math.cos(d.goc) * 24, d.y - Math.sin(d.goc) * 24 * K, d.goc + PI, ngau(40, 130));
        if (!d.trungRoi) { const kq = danh(L.lao, (x, y) => moc(d, { x, y }) < L.lao.rong + 14); if (kq) d.trungRoi = true; }
        if (d.daDi >= d.dai - 1 || vap) { if (d.cham_ && !d.trungRoi) { BC.lac(4); BC.vaCham?.va({ h: 'tron', x: d.x + Math.cos(d.goc) * 40, z: d.y / K + Math.sin(d.goc) * 40, r: 34 }, 3, 'tho'); d.vx = -Math.cos(d.goc) * 160; d.vz = -Math.sin(d.goc) * 160; return choang(L.ngo); } d.nghi = ngau(1.1, 2); sang('nghi'); } // húc vào vật cản thì choáng
      } else if (d.tt === 'nghi') { if (d.t > .7) sang('duoi', 'di'); }
      else if (d.tt === 'choang') { d.i = Math.min(d.i, 3); if (d.t > d.lau) { d.nghi = ngau(.3, .9); sang('duoi', 'di'); } }
    };

    const veDon = (g, a, nen) => { // a: độ rõ; nen: có tô nền
      const e = d.don; if (!e) return; const p = Math.min(1, e.t / e.doi), m = e.pha ? DO : XANH, c = Math.cos(d.goc), s = Math.sin(d.goc);
      const hinh = k => { g.beginPath(); if (e.lao || e.phong) { const w = (e.lao ? L.lao : L.phong).rong, l = e.dai * k; for (const [u, v] of [[0, -w], [l, -w], [l + (k === 1 ? 20 : 0), 0], [l, w], [0, w]]) g.lineTo(d.x + c * u - s * v, d.y + (s * u + c * v) * K); } else if (e.dam) g.ellipse(d.x, d.y, L.dam.r * k, L.dam.r * K * k, 0, 0, 7); else { g.moveTo(d.x, d.y); for (let i = 0; i <= 16; i++) { const a = d.goc - L.gan.nua + 2 * L.gan.nua * i / 16; g.lineTo(d.x + Math.cos(a) * L.gan.r * k, d.y + Math.sin(a) * L.gan.r * K * k); } } g.closePath(); };
      if (nen) { g.fillStyle = m; g.globalAlpha = .18 * a; hinh(1); g.fill(); g.globalAlpha = .32 * a; hinh(Math.max(.03, p)); g.fill(); } g.lineJoin = 'round'; hinh(1); g.strokeStyle = '#0b1020'; g.lineWidth = 6; g.globalAlpha = .45 * a; g.stroke(); g.strokeStyle = m; g.lineWidth = 3; g.globalAlpha = a; g.stroke();
      if (e.lao || e.phong) { g.lineWidth = 4; for (let i = 1; i * 46 < e.dai; i++) { const u = i * 46; g.globalAlpha = (u < e.dai * p ? 1 : .4) * a; g.beginPath(); for (const [a, b] of [[u - 10, -14], [u, 0], [u - 10, 14]]) g.lineTo(d.x + c * a - s * b, d.y + (s * a + c * b) * K); g.stroke(); } } else if (e.dam) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, R = L.dam.r; g.beginPath(); g.moveTo(d.x + Math.cos(a) * R, d.y + Math.sin(a) * R * K); g.lineTo(d.x + Math.cos(a) * (R - 13), d.y + Math.sin(a) * (R - 13) * K); g.stroke(); } g.globalAlpha = 1; // mũi tên, vòng gai chỉ hướng lao, để không chỉ dựa vào màu
    };
    d.veDat = g => {
      if (d.mo > 0 && d.tt !== 'vang') { g.fillStyle = '#241c34'; g.globalAlpha = .34 * d.mo; g.beginPath(); g.ellipse(d.x - 2, d.y - 2, (Math.abs(Math.cos(d.goc)) > .5 ? 44 : 28) * L.than / 24, 12 * L.than / 24, 0, 0, 7); g.fill(); g.globalAlpha = 1; } veDon(g, 1, true);
    };
    d.ve = (q, tg) => {
      if (!H || d.tt === 'vang' || d.mo <= 0) return; const A = H[d.dt], [h, lat] = huong(d.goc), i = A.lap ? Math.floor(d.i) % A.so_khung : kep(Math.floor(d.i), 0, A.so_khung - 1), im = A.im[h];
      const sy = (A.hang?.[h] || 0) * 176, ve = (nguon, sx, a, dx = 0, dy = 0, sy_ = 0) => { q.globalAlpha = a * d.mo; q.save(); q.translate(Math.round(d.x) + dx, Math.round(d.y) + dy); if (lat) q.scale(-1, 1); q.drawImage(nguon, sx, sy_, 208, 176, -104, -144, 208, 176); q.restore(); };
      const to = mau => { tq.globalCompositeOperation = 'copy'; tq.drawImage(im, i * 208, sy, 208, 176, 0, 0, 208, 176); tq.globalCompositeOperation = 'source-in'; tq.fillStyle = mau; tq.fillRect(0, 0, 208, 176); };
      if (d.don) { to(d.don.pha ? DO : XANH); for (const [x, y] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ve(toC, 0, 1, x, y); } ve(im, i * 208, 1, 0, 0, sy); if (d.nhay > 0) { to('#ffffff'); ve(toC, 0, .8); } else if (d.chay > 0) { to('#ff6a1c'); ve(toC, 0, .2 + .14 * Math.sin(tg * 20)); } q.globalAlpha = 1;
    };
    d.veTren = (g, tg) => { // thanh máu, dấu trên đầu, đồ rơi: vẽ sau cùng để ban đêm vẫn rõ. Vùng đòn vẽ thêm lần nữa vì lúa và ban đêm che mất lớp dưới đất
      veDon(g, .6, true);
      for (const p of d.phi) { const c = Math.cos(p.goc), s = Math.sin(p.goc) * K; for (let i = 0; i < 9; i++) { g.globalAlpha = .5 * (1 - i / 9); g.fillStyle = i < 3 ? '#d8f0ff' : '#5aa8ff'; const w = 7 - i * .6; g.fillRect(Math.round(p.x - c * i * 9 - w / 2), Math.round(p.y - 46 - s * i * 9 - w / 2), Math.round(w), Math.round(w)); } g.globalAlpha = 1; BC.quang(g, p.x, p.y - 46, 30, '#8fd0ff', .7); g.save(); g.translate(Math.round(p.x), Math.round(p.y - 46)); g.rotate(Math.atan2(s, c)); g.fillStyle = '#10141f'; g.fillRect(-16, -4, 32, 8); g.fillRect(-10, -6, 20, 12); g.fillStyle = '#9fb4c8'; g.fillRect(-13, -2, 26, 4); g.fillRect(-8, -4, 16, 8); g.fillStyle = Math.sin(p.t * 40) > 0 ? '#ffffff' : '#e23b3b'; g.fillRect(-5, -2, 10, 3); g.restore(); }
      for (const v of d.roi) { const p = Math.min(1, v.t * 2.4), u = v.nhat / .3, x = v.x + Math.cos(v.a) * 34 * p, y = v.y + Math.sin(v.a) * 34 * p * K, X = Math.round(x + (ng.x - x) * u), Y = Math.round(y - 10 - Math.sin(p * PI) * 40 - Math.sin(tg * 3 + v.a) * 3 + (ng.y - 40 - y) * u); BC.quang(g, X, Y, 22, v.mau, .7); g.globalAlpha = 1; g.fillStyle = '#1a0c12'; g.fillRect(X - 5, Y - 3, 10, 6); g.fillRect(X - 3, Y - 5, 6, 10); g.fillStyle = v.mau; g.fillRect(X - 3, Y - 3, 6, 6); g.fillStyle = '#ffffff'; g.fillRect(X - 1, Y - 3, 2, 2); }
      if (d.song > 0) { const u = 1 - d.song / .3; g.globalAlpha = 1 - u; g.strokeStyle = '#e8dcc8'; g.lineWidth = 6 * (1 - u) + 1; g.beginPath(); g.ellipse(d.x, d.y, L.dam.r * (.3 + .7 * u), L.dam.r * K * (.3 + .7 * u), 0, 0, 7); g.stroke(); }
      if (!d.hien) return; const x = Math.round(d.x), y = Math.round(d.y - L.cao); g.globalAlpha = 1;
      if (d.thanh > 0 || d.don || d.tt === 'duoi') { const W = L.mau > 300 ? 76 : 56; g.fillStyle = '#0b1020'; g.fillRect(x - W / 2 - 2, y - 12, W + 4, 9); g.fillStyle = '#4a1c22'; g.fillRect(x - W / 2, y - 10, W, 5); g.fillStyle = '#e8503a'; g.fillRect(x - W / 2, y - 10, Math.round(W * kep(d.mau / L.mau, 0, 1)), 5); g.fillStyle = '#ff9a7a'; g.fillRect(x - W / 2, y - 10, Math.round(W * kep(d.mau / L.mau, 0, 1)), 2); }
      if (d.tt === 'thay') { const b = d.t < .1 ? 6 : 0; g.fillStyle = '#1a0c12'; g.fillRect(x - 5, y - 42 - b, 10, 28); g.fillStyle = '#ffd45a'; g.fillRect(x - 3, y - 40 - b, 6, 15); g.fillRect(x - 3, y - 22 - b, 6, 6); }
      if (d.tt === 'choang' && d.lau > 1) for (let i = 0; i < 4; i++) { const a = tg * 5 + i * PI / 2; g.fillStyle = i % 2 ? '#ffffff' : '#ffd45a'; g.fillRect(Math.round(x + Math.cos(a) * 22) - 2, Math.round(y - 20 + Math.sin(a) * 7) - 2, 5, 5); }
    };
    return d;
  }
  return { tao, LOAI };
})();
