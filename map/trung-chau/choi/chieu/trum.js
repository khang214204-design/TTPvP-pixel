// Trùm trên map: đứng yên trong sân, người vào thì kêu một tiếng rồi đánh; còn nửa máu thì đổi nhịp; hết máu thì nằm xuống. Nạp sau quai.js, trước choi-chieu.js.
// Trum.tao(['duong-khang', x, y, r], ctx): x, y là chỗ đứng, r là bán kính sân. Vật trả về dùng như một con quái (rieng: true), thêm vatThem(): mảnh đất, khói xếp chung hàng với cảnh.
// Báo cho trang: sự kiện 'trum', detail { ma, luc: 'vao' | 'nua' | 'ha' | 've' }.
window.Trum = (() => {
  let K = .5; addEventListener('gocnhin', e => { K = e.detail; });
  const O = 52, PI = Math.PI, kep = (v, a, b) => v < a ? a : v > b ? b : v, ngau = (a, b) => a + Math.random() * (b - a), gocLech = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), XANH = '#5aa8ff', DO = '#ff5a4a', HINH = {};
  // Số thử, chờ Khang chơi. Ba đòn theo docs/cot-truyen/chuong-1-ruong-bac-thang.md, Cảnh 4. bao: giây báo trước; cuong: lúc còn nửa máu, bao và nghi nhân thêm, lech là góc nhắm sai nhiều nhất
  const LOAI = { 'duong-khang': {
    mau: 2400, di: 62, than: 58, day: 22, cao: 190, thay: 5.4, nghi: [1.1, 1.9], cuong: { bao: .8, nghi: .5, lech: .38 },
    huc: { pha: true, bao: 1.25, khoa: .55, dai: 10 * O, rong: 54, v: 700, st: 28, day: 1.7 * O, choang: 2.8 }, // khoa: tới phần này của lúc lấy đà thì thôi quay theo người
    hat: { bao: [.85, .6], r: 3.1 * O, nua: .85, st: 13, day: .5 * O },
    giam: { pha: true, bao: 1.2, r: 5.4 * O, nua: .5, st: 22, day: 1.1 * O },
  } };
  const nap = (ma, goc) => HINH[ma] ||= (async () => {
    const r = await fetch(`${goc}${ma}/trum.json`); if (!r.ok) throw Error('trum.json ' + r.status); const j = await r.json(), im = {}; await Promise.all(['xuong', 'ngang', 'len', ...(j.khoi_den ? ['khoi-den'] : [])].map(async h => { im[h] = await Chung.anh(`${goc}${ma}/${h}.webp`); })); return { ...j, im };
  })().catch(e => { delete HINH[ma]; throw e; });
  const huong = a => { const c = Math.cos(a), s = Math.sin(a) * K; return Math.abs(c) > Math.abs(s) * .9 ? ['ngang', c < 0] : [s > 0 ? 'xuong' : 'len', false]; };
  const [toC, tq] = Chung.vai(256, 256);

  // ---- thanh máu trùm, giữa mép trên màn
  let thanh, dangHien = null, cuW = '';
  function hienThanh(d, ten) {
    if (!thanh) { thanh = document.createElement('div'); thanh.id = 'mau-trum'; thanh.innerHTML = '<b></b><div role="img"><i></i><u></u></div>'; document.getElementById('khung').append(thanh); }
    if (!d) { thanh.classList.remove('hien'); dangHien = null; return; } if (dangHien !== d) { dangHien = d; thanh.firstChild.textContent = ten; thanh.classList.add('hien'); cuW = ''; }
    const w = (kep(d.mau / d.mauDay, 0, 1) * 100).toFixed(1) + '%'; if (w !== cuW) { cuW = w; thanh.lastChild.firstChild.style.width = w; thanh.lastChild.setAttribute('aria-label', `Máu ${ten} còn ${Math.round(parseFloat(w))} phần trăm`); }
  }

  function tao([ma, cx, cy, r], { BC, n, ng, chan, goc = 'chieu/trum/' }) {
    const L = n.canh === 'pham' ? { ...LOAI[ma], mau: Math.round(LOAI[ma].mau * .6) } : LOAI[ma]; let H = null, dangNap = false; const manh = [], dat = [], khoi = []; // manh: đất đá văng; dat: tảng đất trồi lên khi giậm; khoi: khói đen
    const d = { rieng: true, trum: true, ma, x: cx, y: cy, x0: cx, y0: cy, hien: 1, mo: 1, chay: 0, khoa: 0, cam: 0, cham: 0, than: L.than, day: L.day, mau: L.mau, mauDay: L.mau, goc: -PI / 2, dt: 'dung', i: 0, tt: 'ngu', t: 0, nghi: 0, nhay: 0, don: null, cuong: false, truoc: '', dem: 0, phia: 1 };
    const moc = (v, x) => Math.hypot(v.x - x.x, (v.y - x.y) / K), toi = p => Math.atan2((p.y - d.y) / K, p.x - d.x), sang = (tt, dt = 'dung') => { d.tt = tt; d.t = 0; if (d.dt !== dt || dt !== 'di') { d.dt = dt; d.i = 0; } }, bao = luc => dispatchEvent(new CustomEvent('trum', { detail: { ma, luc } }));
    const nhanh = () => d.cuong ? L.cuong.bao : 1, choang = (g, dt = 'choang') => { d.don = null; sang('choang', dt); d.lau = g; };
    const quayVe = (a, v) => { d.goc += kep(gocLech(a, d.goc), -v, v); };
    d.trung = t => {
      if (d.tt === 'guc' || d.tt === 'nam') return; if (t.chay) { d.chay = Math.max(d.chay, t.chay); return; } if (t.khoa) { d.khoa = t.khoa * .35; return; } // trùm to nên không bị đẩy lùi, không bị ngắt đòn, chỉ khựng khi bị phản đòn hoặc đâm vào đá
      d.mau -= t.st; d.nhay = .1; if (d.tt === 'ngu') vao(); if (d.mau <= 0) guc();
    };
    function vao() { sang('keu', 'keu'); d.goc = toi(ng); bao('vao'); }
    function guc() { d.don = null; d.mau = 0; d.hien = 0; d.vat = true; sang('guc', 'guc'); BC.lac(6); hienThanh(null); bao('ha'); }
    const nhaXa = (x, y) => Math.hypot(x - cx, (y - cy) / K), xaTuong = (a, m) => { // [đường húc dài bao nhiêu, cuối đường có vật cản không]; không húc ra khỏi sân
      for (let l = 0; l < m; l += 8) { const x = d.x + Math.cos(a) * l, y = d.y + Math.sin(a) * l * K; if (chan(x + Math.cos(a) * 30, y + Math.sin(a) * 30 * K)) return [l, true]; if (nhaXa(x, y) > r + 30 && nhaXa(x, y) > nhaXa(d.x, d.y)) return [l, false]; } return [m, false];
    };
    d.trongDon = (x, y) => { // đòn đang báo có chạm điểm này không
      const e = d.don; if (!e) return false; const dx = x - d.x, dz = (y - d.y) / K; if (e.loai === 'huc') { const u = dx * Math.cos(d.goc) + dz * Math.sin(d.goc), v = -dx * Math.sin(d.goc) + dz * Math.cos(d.goc); return u > -10 && u < e.dai + 40 && Math.abs(v) < L.huc.rong + 6; }
      const m = L[e.loai], q = Math.hypot(dx, dz); return q < m.r + 6 && Math.abs(gocLech(Math.atan2(dz, dx), d.goc)) < m.nua + 16 / Math.max(30, q);
    };
    const danh = (m, trung) => { const kq = BC.danhNguoi(n, { tu: d, st: m.st, pha: !!m.pha, day: m.day, trung }); if (kq === 'phan') choang(1.6, 'trung'); return kq; };
    function raDon() { // gần thì hất hoặc giậm, xa thì húc; không ra một đòn đỏ hai lần liền
      const xa = moc(d, ng), a = toi(ng), [duong] = xaTuong(a, L.huc.dai); let k = xa < 2.7 * O ? (Math.random() < .62 || d.truoc === 'giam' ? 'hat' : 'giam') : xa < 4.6 * O && d.truoc !== 'giam' && Math.random() < .45 ? 'giam' : 'huc';
      if (k !== 'huc' && d.dem >= 2 && xa > 1.8 * O) k = 'huc'; if (k === 'huc' && (d.cam > 0 || duong < 2 * O)) k = xa < 2.7 * O ? 'hat' : d.truoc !== 'giam' && xa < 5 * O ? 'giam' : ''; if (!k) return false;
      d.dem = k === 'huc' ? 0 : d.dem + 1; d.truoc = k; d.goc = a; d.saiGoc = d.cuong ? ngau(-L.cuong.lech, L.cuong.lech) : 0; d.don = { loai: k, t: 0, doi: (k === 'hat' ? L.hat.bao[0] : L[k].bao) * nhanh(), pha: !!L[k].pha, lan: 1, dai: k === 'huc' ? duong : 0 };
      if (k !== 'huc') d.goc += d.saiGoc; sang('gom', { huc: 'lay-da', hat: 'hat1', giam: 'giam' }[k]); return true;
    }
    function trungDat() { // đất trồi thành hình quạt, lan từ gần ra xa
      BC.lac(9); const m = L.giam; { const v = { h: 'quat', x: d.x, z: d.y / K, a: d.goc, r: m.r, nua: m.nua }; BC.vaCham?.va(v, 3, 'tho'); BC.vaCham?.dat(d.x + Math.cos(d.goc) * 80, d.y / K + Math.sin(d.goc) * 80, 70, 3, 'tho'); } for (let q = 70, k = 0; q < m.r; q += 34, k++) { const so = Math.max(2, Math.round(q * m.nua * 2 / 46)); for (let i = 0; i < so; i++) { const a = d.goc - m.nua + (i + .5 + ngau(-.25, .25)) / so * 2 * m.nua, x = d.x + Math.cos(a) * q, y = d.y + Math.sin(a) * q * K; if (!chan(x, y)) dat.push({ x, y, t: -q / 1500, cao: ngau(18, 34) * (1 - q / m.r * .35), rong: ngau(9, 15), ng: ngau(-5, 5) }); } BC.bui(d.x + Math.cos(d.goc + ngau(-m.nua, m.nua)) * q, d.y + Math.sin(d.goc + ngau(-m.nua, m.nua)) * q * K, d.goc, ngau(80, 200)); }
      vang(d.x + Math.cos(d.goc) * 60, d.y + Math.sin(d.goc) * 60 * K, d.goc, 14, '#8a5c34');
    }
    function vang(x, y, a, so, mau) { for (let i = 0; i < so; i++) { const b = a + ngau(-.9, .9), v = ngau(90, 300); manh.push({ x, y, h: 10, vx: Math.cos(b) * v, vy: Math.sin(b) * v * K, vh: ngau(120, 320), c: Math.round(ngau(3, 7)), t: 0, mau }); } }
    const mieng = () => { const [h, lat] = huong(d.goc); return h === 'ngang' ? [d.x + (lat ? -104 : 104), d.y + 1, 62] : h === 'xuong' ? [d.x, d.y + 2, 52] : [d.x, d.y - 3, 84]; }, nhaKhoi = (co = 1) => { const [x, y, h] = mieng(); khoi.push({ x, y, h, t: 0, co }); };
    const vienDa = dt => { for (const v of manh) { v.t += dt; v.vh -= 900 * dt; v.h += v.vh * dt; v.x += v.vx * dt; v.y += v.vy * dt; if (v.h < 0) { v.h = 0; v.vh *= -.35; v.vx *= .5; v.vy *= .5; } } while (manh[0]?.t > 1.1) manh.shift(); for (const v of dat) v.t += dt; for (let i = dat.length - 1; i >= 0; i--) if (dat[i].t > .85) dat.splice(i, 1); for (const v of khoi) { v.t += dt; v.h += 26 * dt; } while (khoi[0]?.t > .9) khoi.shift(); };

    d.buoc = dt => {
      const xa = moc(d, ng), nha = Math.hypot(ng.x - cx, (ng.y - cy) / K); if (!H) { if (!dangNap && xa < 22 * O) { dangNap = true; nap(ma, goc).then(h => { H = h; }).catch(e => { console.error(e); setTimeout(() => { dangNap = false; }, 5000); }); } return; }
      vienDa(dt); const khuat = ng.y < d.y && ng.y > d.y - 190 && Math.abs(ng.x - d.x) < (huong(d.goc)[0] === 'ngang' ? 125 : 75); d.mo += ((khuat ? .5 : 1) - d.mo) * Math.min(1, dt * 9); // người đứng sau lưng thì trùm mờ đi cho thấy người
      d.nhay -= dt; for (const k of ['chay', 'khoa', 'cam', 'cham']) d[k] = Math.max(0, d[k] - dt); const A = H.dong_tac[d.dt]; if (d.cham > 0) dt *= .75; d.i += dt * A.fps * (d.cuong && d.dt === 'di' ? 1.3 : 1); d.t += dt;
      if (d.tt === 'nam') { if (!d.giu && moc(ng, d) > 15 * O) lamLai(); return; } if (d.tt === 'guc') { if (d.t > A.so_khung / A.fps + .1) { sang('nam', 'nam'); if (!d.giu) BC.bao(d, 'Đương Khang nằm xuống, thở nặng', '#d8e6ff', 24); } return; } // bản thử: đi xa rồi quay lại là đánh lại được
      if (d.chay > 0) { d.no = (d.no || 0) + dt; if (d.no > .5) { d.no = 0; d.mau -= 6; BC.bao(d, '6', '#ffb060', 22); if (d.mau <= 0) return guc(); } }
      const so = n.tat || n.kiet > 0 || nha > r + 5 * O; if (d.tt === 'ngu') { d.mau = Math.min(L.mau, d.mau + 200 * dt); if (!so && xa < L.thay * O) vao(); return; }
      hienThanh(d, H.ten); if (so && d.tt !== 've' && d.tt !== 'lao') { d.don = null; sang('ve', 'di'); bao('ve'); hienThanh(null); }
      if (d.tt === 'keu') { quayVe(toi(ng), 3 * dt); if (d.t > .4 && !d.rong) { d.rong = true; BC.lac(5); } if (d.t > A.so_khung / A.fps) { d.rong = false; d.nghi = .5; sang('duoi', 'di'); } }
      else if (d.tt === 've') { hienThanh(null); const v = { x: cx, y: cy }; d.goc = toi(v); d.mau = Math.min(L.mau, d.mau + 200 * dt); if (moc(d, v) < 12 || d.t > 9) { d.x = cx; d.y = cy; d.cuong = false; d.dem = 0; sang('ngu'); d.goc = -PI / 2; return; } diToi(d.goc, 120, dt); }
      else if (d.tt === 'duoi') {
        if (!d.cuong && d.mau < L.mau / 2) { d.cuong = true; d.ho = 0; bao('nua'); return sang('ho', 'ho'); } const a = toi(ng); quayVe(a, 4 * dt); d.nghi -= dt; if (d.cuong && Math.random() < dt * 1.1) nhaKhoi(.55);
        if (d.nghi <= 0 && raDon()) return; if (xa > 2 * O && d.khoa <= 0) { d.dt = 'di'; diToi(a, L.di * (d.cuong ? 1.5 : 1), dt); } else d.dt = 'dung';
      } else if (d.tt === 'ho') { const f = Math.floor(d.i); if ((f === 2 && d.ho < 1) || (f === 4 && d.ho < 2)) { d.ho++; nhaKhoi(1); BC.lac(3); } if (d.t > A.so_khung / A.fps) { d.nghi = .3; sang('duoi', 'di'); } }
      else if (d.tt === 'gom') {
        const e = d.don; if (!e) return sang('duoi', 'di'); e.t += dt * (e.pha && n.canh === 'pham' ? .6 : 1); const u = Math.min(1, e.t / e.doi);
        if (e.loai === 'huc') { d.i = d.dt === 'lay-da' ? kep(u * 1.5, 0, .999) * A.so_khung : d.i; if (u < L.huc.khoa) { quayVe(toi(ng), 5 * dt); [e.dai, e.da] = xaTuong(d.goc, L.huc.dai); } else if (d.saiGoc) { d.goc += d.saiGoc; d.saiGoc = 0; [e.dai, e.da] = xaTuong(d.goc, L.huc.dai); } if (Math.random() < dt * 26) BC.bui(d.x - Math.cos(d.goc) * 70, d.y - Math.sin(d.goc) * 70 * K, d.goc + PI, ngau(80, 200)); if (u >= 1) { d.daDi = 0; d.dai = e.dai; d.dung_ = e.da; d.trungRoi = false; d.don = null; sang('lao', 'huc'); } return; }
        const kt = A.khung_trung; d.i = u * kt; if (u < 1) return; d.i = kt; if (e.loai === 'giam') { d.don = null; d.tt = 'xong'; d.t = 0; const m = L.giam; d.don = e; const kq = d.trongDon(ng.x, ng.y) || n.bat > 0 ? danh(m, d.trongDon) : ''; d.don = null; trungDat(); return kq; }
        d.tt = 'xong'; d.t = 0; const kq = danh(L.hat, d.trongDon); d.don = null; if (kq === 'phan') return; BC.lac(3); for (let i = 0; i < 6; i++) { const b = d.goc + ngau(-.7, .7); BC.bui(d.x + Math.cos(b) * 110, d.y + Math.sin(b) * 110 * K, b, ngau(80, 180)); } d.quet = .16; d.tiep = e.lan === 1;
      } else if (d.tt === 'xong') {
        if (d.quet > 0) d.quet -= dt; d.i = Math.min(d.i, A.so_khung - 1); if (d.tiep && d.t > .16) { d.tiep = false; d.goc = toi(ng) + (d.cuong ? ngau(-.3, .3) : 0); sang('gom', 'hat2'); d.don = { loai: 'hat', t: 0, doi: L.hat.bao[1] * nhanh(), pha: false, lan: 2, dai: 0 }; return; }
        if (!d.tiep && d.t > (d.truoc === 'giam' ? .9 : .6)) { d.nghi = ngau(...L.nghi) * (d.cuong ? L.cuong.nghi : 1); sang('duoi', 'di'); }
      } else if (d.tt === 'lao') {
        const b = Math.min(L.huc.v * dt, d.dai - d.daDi); d.daDi += b; d.x += Math.cos(d.goc) * b; d.y += Math.sin(d.goc) * b * K; if (Math.random() < dt * 60) BC.bui(d.x - Math.cos(d.goc) * 60, d.y - Math.sin(d.goc) * 60 * K, d.goc + PI, ngau(60, 190));
        if (!d.trungRoi && danh(L.huc, (x, y) => { const dx = x - d.x, dz = (y - d.y) / K, u = dx * Math.cos(d.goc) + dz * Math.sin(d.goc), v = -dx * Math.sin(d.goc) + dz * Math.cos(d.goc); return u > -30 && u < 74 && Math.abs(v) < L.huc.rong + 6; })) d.trungRoi = true;
        if (d.daDi >= d.dai - 1) { if (d.dung_) { BC.lac(10); BC.vaCham?.va({ h: 'tron', x: d.x + Math.cos(d.goc) * 60, z: d.y / K + Math.sin(d.goc) * 60, r: 60 }, 5, 'tho'); vang(d.x + Math.cos(d.goc) * 60, d.y + Math.sin(d.goc) * 60 * K, d.goc + PI, 16, '#7c8290'); for (let i = 0; i < 8; i++) BC.bui(d.x + Math.cos(d.goc) * 50, d.y + Math.sin(d.goc) * 50 * K, d.goc + PI + ngau(-1, 1), ngau(80, 220)); return choang(L.huc.choang); } d.nghi = ngau(...L.nghi) * (d.cuong ? L.cuong.nghi : 1); sang('duoi', 'di'); }
      } else if (d.tt === 'choang') { if (d.dt === 'trung') { d.i = Math.min(d.i, A.so_khung - 1); if (d.t > .45) { d.dt = 'choang'; d.i = 0; } } if (d.t > d.lau) { d.nghi = .4; sang('duoi', 'di'); } }
    };
    function diToi(a, v, dt) { const b = v * dt; for (const s of [d.phia, -d.phia]) for (const g of [0, .4, .8, 1.2, 1.6]) { const c = Math.cos(a + g * s), e = Math.sin(a + g * s) * K; if (chan(d.x + c * b, d.y + e * b) || (d.tt !== 've' && nhaXa(d.x + c * b, d.y + e * b) > Math.max(r + 20, nhaXa(d.x, d.y)))) continue; d.x += c * b; d.y += e * b; if (g) d.phia = s; return; } d.dt = 'dung'; }
    function lamLai() { Object.assign(d, { x: cx, y: cy, mau: L.mau, hien: 1, vat: false, cuong: false, don: null, goc: -PI / 2, dem: 0, truoc: '', chay: 0 }); sang('ngu'); }

    // ---- vẽ
    function vung(g, a) { // cùng kiểu vùng báo của quai.js: đầy hẳn là lúc trúng
      const e = d.don; if (!e) return; const p = Math.min(1, e.t / e.doi), m = e.pha ? DO : XANH, c = Math.cos(d.goc), s = Math.sin(d.goc), D = (u, v) => [d.x + c * u - s * v, d.y + (s * u + c * v) * K];
      const hinh = k => { g.beginPath(); if (e.loai === 'huc') { const w = L.huc.rong, l = (e.dai + 30) * k; for (const q of [[0, -w], [l, -w], [l + (k === 1 ? 26 : 0), 0], [l, w], [0, w]]) g.lineTo(...D(...q)); } else { const q = L[e.loai]; g.moveTo(d.x, d.y); for (let i = 0; i <= 20; i++) { const b = d.goc - q.nua + 2 * q.nua * i / 20; g.lineTo(d.x + Math.cos(b) * q.r * k, d.y + Math.sin(b) * q.r * K * k); } } g.closePath(); };
      g.fillStyle = m; g.globalAlpha = .18 * a; hinh(1); g.fill(); g.globalAlpha = .32 * a; hinh(Math.max(.03, p)); g.fill(); g.lineJoin = 'round'; hinh(1); g.strokeStyle = '#0b1020'; g.lineWidth = 6; g.globalAlpha = .45 * a; g.stroke(); g.strokeStyle = m; g.lineWidth = 3; g.globalAlpha = a; g.stroke();
      g.lineWidth = 4; if (e.loai === 'huc') for (let i = 1; i * 52 < e.dai; i++) { const u = i * 52; g.globalAlpha = (u < e.dai * p ? 1 : .4) * a; g.beginPath(); for (const q of [[u - 12, -20], [u, 0], [u - 12, 20]]) g.lineTo(...D(...q)); g.stroke(); } // mũi tên: đòn húc; vạch răng cưa: đòn giậm, để không chỉ dựa vào màu
      else if (e.pha) for (let q = 90; q < L.giam.r - 20; q += 56) { g.globalAlpha = (q < L.giam.r * p ? 1 : .4) * a; g.beginPath(); for (let i = 0; i <= 10; i++) { const b = d.goc + L.giam.nua * (i / 5 - 1) * .8, z = q + (i % 2 ? 12 : 0); g.lineTo(d.x + Math.cos(b) * z, d.y + Math.sin(b) * z * K); } g.stroke(); } g.globalAlpha = 1;
    }
    d.veDat = g => { if (!H) return; const w = Math.abs(Math.cos(d.goc)) > .5 ? 96 : 62; g.fillStyle = '#241c34'; g.globalAlpha = .34; g.beginPath(); g.ellipse(d.x - 3, d.y - 4, w, 24, 0, 0, 7); g.fill(); g.globalAlpha = 1; vung(g, 1); };
    d.ve = (q, tg) => {
      if (!H) return; const A = H.dong_tac[d.dt], [h, lat] = huong(d.goc), i = A.lap ? Math.floor(d.i) % A.so_khung : kep(Math.floor(d.i), 0, A.so_khung - 1), [y, w, c, dx, dy] = H.huong[h][d.dt], im = H.im[h];
      const ve = (nguon, sx, sy, a, ex = 0, ey = 0) => { q.globalAlpha = a * d.mo; q.save(); q.translate(Math.round(d.x) + ex, Math.round(d.y) + ey); if (lat) q.scale(-1, 1); q.drawImage(nguon, sx, sy, w, c, dx, dy, w, c); q.restore(); };
      const to = mau => { tq.globalCompositeOperation = 'copy'; tq.drawImage(im, i * w, y, w, c, 0, 0, w, c); tq.globalCompositeOperation = 'source-in'; tq.fillStyle = mau; tq.fillRect(0, 0, 256, 256); };
      if (d.don) { to(d.don.pha ? DO : XANH); for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2]]) ve(toC, 0, 0, 1, a, b); } ve(im, i * w, y, 1); if (d.nhay > 0) { to('#ffffff'); ve(toC, 0, 0, .55); } else if (d.chay > 0) { to('#ff6a1c'); ve(toC, 0, 0, .18 + .12 * Math.sin(tg * 20)); } else if (d.cuong && d.hien) { to('#3a1030'); ve(toC, 0, 0, .14 + .06 * Math.sin(tg * 6)); } q.globalAlpha = 1;
    };
    d.hop = () => { const [h] = huong(d.goc); return h === 'ngang' ? [d.x - 140, d.y - 230, 280, 250] : [d.x - 85, d.y - 230, 170, 255]; }; // khung bao quanh hình
    d.vatThem = () => [
      ...dat.filter(v => v.t > 0).map(v => ({ c: v.y, rong: 0, tuVe(q) { const u = v.t < .08 ? v.t / .08 : v.t > .5 ? Math.max(0, 1 - (v.t - .5) / .35) : 1, c = Math.round(v.cao * u), x = Math.round(v.x), y = Math.round(v.y), w = Math.round(v.rong); if (c < 3) return; const be = j => Math.max(1, Math.round(w * (1 - (j / c) ** 1.5))), le = j => Math.round(v.ng * j / c); q.fillStyle = '#22130c'; for (let j = 0; j <= c; j += 2) q.fillRect(x + le(j) - be(j) - 2, y - j - 3, be(j) * 2 + 4, 4); for (let j = 0; j < c; j += 2) { const b = be(j), e = x + le(j); q.fillStyle = '#7a4e2c'; q.fillRect(e - b, y - j - 1, b * 2, 2); q.fillStyle = '#b98a50'; q.fillRect(e - b, y - j - 1, Math.ceil(b * .7), 2); q.fillStyle = '#4e2f1a'; q.fillRect(e + Math.floor(b * .5), y - j - 1, Math.ceil(b * .5), 2); } } })),
      ...manh.map(v => ({ c: v.y, rong: 0, tuVe(q) { q.globalAlpha = kep((1.1 - v.t) * 4, 0, 1); const x = Math.round(v.x), y = Math.round(v.y - v.h); q.fillStyle = '#1c1216'; q.fillRect(x - v.c - 1, y - v.c - 1, v.c * 2 + 2, v.c * 2 + 2); q.fillStyle = v.mau; q.fillRect(x - v.c, y - v.c, v.c * 2, v.c * 2); q.fillStyle = '#ffffff40'; q.fillRect(x - v.c, y - v.c, v.c, 2); q.globalAlpha = 1; } })),
      ...khoi.map(v => ({ c: v.y, rong: 0, tuVe(q) { const k = H.khoi_den, i = Math.min(k.so_khung - 1, Math.floor(v.t * k.fps)), [w, c] = k.khung; q.globalAlpha = .92; q.drawImage(H.im['khoi-den'], i * w, 0, w, c, Math.round(v.x - k.tam[0] * v.co), Math.round(v.y - v.h - k.tam[1] * v.co), w * v.co, c * v.co); q.globalAlpha = 1; } })),
    ];
    d.veTren = (g, tg) => {
      vung(g, .55); if (d.quet > 0) { const u = 1 - d.quet / .16, m = L.hat; g.globalAlpha = 1 - u; g.strokeStyle = '#ffffff'; for (const [z, w] of [[.95, 9], [.8, 5]]) { g.lineWidth = w * (1 - u) + 1; g.beginPath(); for (let i = 0; i <= 14; i++) { const b = d.goc - m.nua + 2 * m.nua * kep(u * 1.6, 0, 1) * i / 14, R = m.r * z; g.lineTo(d.x + Math.cos(b) * R, d.y - 34 + Math.sin(b) * R * K); } g.stroke(); } g.globalAlpha = 1; }
      if (d.tt === 'choang' && d.lau > 1) for (let i = 0; i < 6; i++) { const a = tg * 4 + i * PI / 3, [h, lat] = huong(d.goc), x = d.x + (h === 'ngang' ? (lat ? -70 : 70) : 0); g.fillStyle = i % 2 ? '#ffffff' : '#ffd45a'; g.fillRect(Math.round(x + Math.cos(a) * 40) - 3, Math.round(d.y - 158 + Math.sin(a) * 12) - 3, 7, 7); }
    };
    d.roiSan = () => hienThanh(null);
    return d;
  }
  return { tao, LOAI, an: () => { if (thanh) hienThanh(null); } };
})();
