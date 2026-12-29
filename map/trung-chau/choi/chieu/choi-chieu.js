// Gắn bộ chiêu vào trang đi thử trên map: người có động tác đánh, hình nộm, nút bấm. Nạp sau chung.js và bo-chieu.js, trước canh.js.
// Trang gọi: Chieu.mo(goc) một lần; Chieu.vaoCanh({ hinhNom, chan }) khi đổi khu; Chieu.buoc(dt) mỗi khung hình; các hàm ve* đúng lớp (xem DOC-TRUOC.md).
window.Chieu = (() => {
  let K = .5; addEventListener('gocnhin', e => { K = e.detail; });
  const { ng } = Chung, O = 52, PI = Math.PI, kep = (v, a, b) => v < a ? a : v > b ? b : v, $ = (the, lop, cha) => { const n = document.createElement(the); n.className = lop; cha?.append(n); return n; };
  const HANG = { dung: [0, 6], chay: [1, 8], danh1: [2, 6], danh2: [3, 7], danh3: [4, 8], dam: [5, 6], phep: [6, 8], tuyet: [7, 10], ne: [8, 4], do: [9, 4], trung: [10, 4] }, HINH = {}, veCu = Chung.veNguoi;
  let BC, NOM = [], chanMap = () => false, phai = 'kiem-tong', san = false, goc = '', cam = null, muot = true; // cam: nút đang giữ để nhắm; muot: dùng hình đòn thường mượt
  const MUOT = {}; let soMuot; // MUOT[phái]: { anh, o: { hướng: [[x, y, rộng, cao, lệch x, lệch y], ...] } }, mỗi hình đã cắt sát người; soMuot: nguoi/muot.json
  const n = { get x() { return ng.x; }, set x(v) { ng.x = v; }, get y() { return ng.y; }, set y(v) { ng.y = v; }, get bay() { return !!ng.bay; }, goc: PI / 2, dt: null, i: 0, khoa: false, nhanh: 1, tang: 0, chay: false, mau: 100, linh: 100, suc: 3, phan: 0, do: false, an: false };

  // ---------------------------------------------------------------- người
  const [toC, tq] = Chung.vai(208, 176);
  const huong = a => { const c = Math.cos(a), s = Math.sin(a) * K; return Math.abs(c) > Math.abs(s) * .9 ? ['ngang', c < 0] : [s > 0 ? 'xuong' : 'len', false]; };
  function veHinh(q, x, y, h, lat, dt, i, mau, a = 1) { // mau: tô đặc một màu, dùng cho viền và bóng lướt. Quay trái có hình riêng để vũ khí vẫn ở tay phải
    const mm = dt === 'muot', im = mm ? MUOT[phai]?.anh : HINH[phai]?.[lat ? 'trai' : h]; if (!im) return; let sx, sy, w = 208, cao = 176, lx = 0, ly = 0;
    if (mm) [sx, sy, w, cao, lx, ly] = MUOT[phai].o[lat ? 'trai' : h][i]; else { const [hang, so] = HANG[dt]; sx = kep(Math.floor(i), 0, so - 1) * 208; sy = hang * 176; } let nguon = im, ox = sx, oy = sy;
    if (mau) { tq.globalCompositeOperation = 'copy'; tq.drawImage(im, sx, sy, w, cao, 0, 0, w, cao); tq.globalCompositeOperation = 'source-in'; tq.fillStyle = mau; tq.fillRect(0, 0, 208, 176); nguon = toC; ox = oy = 0; }
    q.save(); q.globalAlpha *= a; q.translate(x, y); for (const [dx, dy] of mau && a === 1 ? [[-2, 0], [2, 0], [0, -2], [0, 2]] : [[0, 0]]) q.drawImage(nguon, ox, oy, w, cao, dx - 104 + lx, dy - 144 + ly, w, cao); q.restore();
  }
  Chung.veNguoi = (q, x = Math.round(ng.x), y = Math.round(ng.y)) => {
    if (!san || n.tat || !HINH[phai]) return veCu(q, x, y); if (n.an) return; const N3 = window.Nguoi3D; if (N3?.dung(phai)) { const xem = x !== Math.round(ng.x) || y !== Math.round(ng.y), dt = xem ? 'dung' : n.dt || (ng.chay ? 'chay' : 'dung'), a = n.dt && !xem ? n.goc : null; if (n.vien && !xem) N3.ve(q, x, y, a, dt, n.i, n.vien); return N3.ve(q, x, y, a, dt, n.i, 0, 1, xem); } const [h, lat] = n.dt ? huong(n.goc) : [ng.h, ng.lat], dt = n.dt || (ng.chay ? 'chay' : 'dung'), i = n.dt ? n.i : ng.t % HANG[dt][1];
    if (n.vien) veHinh(q, x, y, h, lat, dt, i, n.vien); veHinh(q, x, y, h, lat, dt, i);
  };
  const moPhai = async p => {
    soMuot ??= await fetch(goc + 'nguoi/muot.json').then(r => r.json()).catch(e => (console.error(e), {})); // thiếu file thì đánh bằng hình cũ
    const rieng = await window.Tao?.hinhDanh(p).catch(e => console.error(e)); if (rieng) { // người tự tạo: chỉ giữ hình của phái đang dùng
      const muotRieng = soMuot[p] && await window.Tao?.hinhMuot?.(p).catch(e => console.error(e)); for (const k of Object.keys(BC?.PHAI || {})) if (k !== p) { delete HINH[k]; delete MUOT[k]; } HINH[p] = rieng; if (muotRieng) MUOT[p] = muotRieng; else delete MUOT[p]; if (n.dt === 'muot') n.dt = null; return; }
    if (!HINH[p]) { const ds = await Promise.all(['xuong', 'ngang', 'len', 'trai'].map(async h => [h, await Chung.anh(`${goc}nguoi/${p}-${h}.webp`)])); HINH[p] = Object.fromEntries(ds); }
    if (!MUOT[p]?.mau && soMuot[p]) MUOT[p] = { mau: true, anh: await Chung.anh(`${goc}nguoi/${p}-muot.webp`), o: soMuot[p].o };
  };

  // ---------------------------------------------------------------- hình nộm rơm
  const NOMC = {};
  function hinhNom(mau) {
    if (NOMC[mau]) return NOMC[mau]; const W = 50, H = 56, [c, q] = Chung.vai(W, H), R = ['#6e4d20', '#a57c34', '#d2aa50', '#f0d88a'], cham = (x, y, m) => { q.fillStyle = m; q.fillRect(x, y, 1, 1); }, bam = (a, b) => Math.abs(Math.sin(a * 12.99 + b * 78.2) * 43758.5) % 1;
    const rom = (x, u, y) => R[kep((u < -.6 ? 1 : u < -.05 ? 3 : u < .5 ? 2 : u < .8 ? 1 : 0) - (bam(x, Math.floor(y / 5)) > .72 ? 1 : 0), 0, 3)];
    for (let y = 44; y < 55; y++) for (let x = 23; x < 27; x++) cham(x, y, ['#8a5c30', '#7a4e28', '#5e3a1e', '#472a16'][x - 23]);                      // cọc
    for (let k = 0; k < 9; k++) for (const s of [-1, 1]) { cham(25 + s * (2 + k), 46 + k, '#7a4e28'); cham(25 + s * (2 + k), 47 + k, '#472a16'); }     // chân chống
    for (let x = 3; x < 47; x++) { const w = 3 + (x < 6 || x > 43 ? 1 : 0); for (let y = -w; y < w; y++) if (!((x < 5 || x > 44) && bam(x, y) > .55)) cham(x, 23 + y, rom(y + 9, y / w, x)); } // tay ngang
    for (let y = 18; y < 45; y++) { const w = y < 30 ? 9 - (30 - y) * .12 : y < 34 ? 8 : 8 + (y - 34) * .42; for (let x = -Math.round(w); x < w; x++) if (!(y > 42 && bam(x, y) > .5)) cham(25 + x, y, rom(x, x / w, y)); }
    for (let y = 3; y < 18; y++) { const w = 7.6 * Math.sqrt(Math.max(.12, 1 - ((y - 10.5) / 8) ** 2)); for (let x = -Math.round(w); x < w; x++) cham(25 + x, y, rom(x, x / w, y)); }
    for (let x = -4; x < 4; x++) cham(25 + x, 2 - (bam(x, 3) > .5 ? 1 : 0), R[1]);
    const day = (y, w, m0, m1) => { for (let x = -w; x < w; x++) { cham(25 + x, y, m1); cham(25 + x, y + 1, m0); } }; day(17, 6, '#5a2018', '#8c2f2a'); day(32, 8, '#5a2018', '#8c2f2a'); day(8, 7, '#8c2f2a', '#c9443a');
    for (const x of [7, 42]) for (let y = 20; y < 26; y++) cham(x, y, '#8c2f2a');
    for (let k = 0; k < 40; k++) { const a = k / 40 * 6.283; cham(25 + Math.round(Math.cos(a) * 4.4 - .5), 25 + Math.round(Math.sin(a) * 4.4 - .5), '#a8261a'); } for (const [x, y] of [[24, 24], [25, 24], [24, 25], [25, 25]]) cham(x, y, '#a8261a'); // hồng tâm
    const d = q.getImageData(0, 0, W, H), a = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d.data[(y * W + x) * 4 + 3] > 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (!a(x, y) && (a(x - 1, y) || a(x + 1, y) || a(x, y - 1) || a(x, y + 1))) cham(x, y, '#22150e');
    if (mau) { q.globalCompositeOperation = 'source-in'; q.fillStyle = mau; q.fillRect(0, 0, W, H); } return NOMC[mau] = c;
  }
  // Hình nộm cuối danh sách có thêm cây gậy, quét một vòng để thử Né và Đỡ: hai đòn xanh (đỡ được) rồi một đòn đỏ (phải né)
  const TAM = 1.7 * O, BAO = [.85, 1.15], XANHD = '#5aa8ff', DOD = '#ff5a4a';
  const trongDon = (d, x, y) => Math.hypot(x - d.x, (y - d.y) / K) < TAM + 6;
  function buocDon(d, dt) {
    if (d.choang > 0) { d.choang -= dt; d.don = null; d.nghi = Math.max(d.nghi, .6); return; } if (d.khoa || d.hien < 1) { d.don = null; return; }
    if (d.cham > 0) dt *= .5; const e = d.don; if (d.quet > 0) d.quet -= dt;
    if (!e) { if (xaD(d) < 3 * O && !n.tat) { if ((d.nghi -= dt) <= 0) { const pha = d.luot++ % 3 === 2; d.don = { t: 0, doi: BAO[+pha], pha }; } } else d.nghi = Math.max(d.nghi, .7); return; }
    if ((e.t += dt * (e.pha && n.canh === 'pham' ? .6 : 1)) < e.doi) return; d.don = null; d.quet = .35; d.nghi = 1.3;
    const kq = BC.danhNguoi(n, { tu: d, st: e.pha ? 26 : 18, pha: e.pha, day: e.pha ? O : .5 * O, trung: (x, y) => trongDon(d, x, y) }); if (kq === 'phan') { d.choang = 1.6; d.vng += (ng.x > d.x ? -1 : 1) * 9; d.nhay = .1; }
  }
  function veDon(g, d) { // vùng đòn trên đất, đầy hẳn là lúc trúng; đòn đỏ thêm vòng gai để không chỉ dựa vào màu
    const e = d.don; if (!e) return; const p = Math.min(1, e.t / e.doi), m = e.pha ? DOD : XANHD, elip = k => { g.beginPath(); g.ellipse(d.x, d.y, TAM * k, TAM * K * k, 0, 0, 7); }; g.fillStyle = m; g.globalAlpha = .16; elip(1); g.fill(); g.globalAlpha = .3; elip(Math.max(.02, p)); g.fill();
    g.strokeStyle = '#0b1020'; g.lineWidth = 6; g.globalAlpha = .45; elip(1); g.stroke(); g.strokeStyle = m; g.lineWidth = 3; g.globalAlpha = 1; g.stroke(); if (e.pha) for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283, c = Math.cos(a), s = Math.sin(a); g.beginPath(); g.moveTo(d.x + c * TAM, d.y + s * TAM * K); g.lineTo(d.x + c * (TAM - 11), d.y + s * (TAM - 11) * K); g.stroke(); } g.globalAlpha = 1;
  }
  function veGay(q, d, sau) { // cây gậy xuyên qua tay, xoay quanh cọc; nửa sau lưng vẽ trước
    const u = d.don ? -.5 * Math.min(1, d.don.t / d.don.doi) : d.quet > 0 ? 6.283 * (1 - d.quet / .35) : 0, a = .5 + u, y0 = d.y - 62; for (const s of [-1, 1]) { const c = Math.cos(a) * s, z = Math.sin(a) * s; if ((z < 0) !== sau) continue; for (let i = 10; i < 84; i += 2) { const X = Math.round(d.x + c * i), Y = Math.round(y0 + z * i * K); q.fillStyle = '#22150e'; q.fillRect(X - 4, Y - 4, 8, 8); } for (let i = 10; i < 82; i += 2) { const X = Math.round(d.x + c * i), Y = Math.round(y0 + z * i * K); q.fillStyle = i > 66 ? '#8c2f2a' : '#7a4e28'; q.fillRect(X - 2, Y - 2, 4, 4); q.fillStyle = i > 66 ? '#c9443a' : '#b0783c'; q.fillRect(X - 2, Y - 2, 4, 2); } }
    if (d.quet > 0 && !sau) { q.fillStyle = '#ffffff'; for (let i = 0; i < 60; i++) { const b = a - i / 60 * 2.2; q.globalAlpha = .5 * (1 - i / 60) * d.hien; for (const s of [0, PI]) q.fillRect(Math.round(d.x + Math.cos(b + s) * 80) - 2, Math.round(y0 + Math.sin(b + s) * 80 * K) - 2, 5, 4); } } q.globalAlpha = 1;
  }
  function veNhip(g) { if (!BC.canhCua(n).phan) return; // thanh nhịp trên đầu: vạch trắng vào ô vàng thì bấm Đỡ là phản đòn
    const d = NOM.find(d => d.don && !d.don.pha && (d.rieng ? d.trongDon(ng.x, ng.y) : trongDon(d, ng.x, ng.y))); if (!d || n.khoa && !n.do) return; const { t, doi } = d.don, W = 76, x = Math.round(ng.x - W / 2), y = Math.round(ng.y - 132), v = BC.NHIP / doi * W; g.globalAlpha = 1; g.fillStyle = '#0b1020'; g.fillRect(x - 3, y - 3, W + 6, 14); g.fillStyle = '#4a3a20'; g.fillRect(x, y, W, 8); g.fillStyle = '#ffc94a'; g.fillRect(Math.round(x + W - v), y, Math.round(v), 8); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + W * Math.min(1, t / doi)) - 2, y - 4, 4, 16);
  }
  const DICH = (d, i, ds) => ({ gay: i === ds.length - 1, don: null, quet: 0, nghi: 1.2, luot: 0, choang: 0, cham: 0, x: d[0], y: d[1], x0: d[0], y0: d[1], vx: 0, vz: 0, ng: 0, vng: 0, nhay: 0, yen: 9, hien: 1, chay: 0, khoa: 0, cam: 0,
    trung(t) { if (t.chay) { this.chay = Math.max(this.chay, t.chay); return; } if (t.khoa) { this.khoa = t.khoa; return; } this.nhay = .1; this.yen = 0; this.vx = Math.cos(t.goc) * t.day * 9; this.vz = Math.sin(t.goc) * t.day * 9; this.vng += (Math.cos(t.goc) >= 0 ? 1 : -1) * (t.nga ? 15 : 5 + Math.min(5, t.st / 30)); } });
  function buocNom(d, dt) {
    d.nhay -= dt; d.yen += dt; d.chay = Math.max(0, d.chay - dt); d.khoa = Math.max(0, d.khoa - dt); d.cam = Math.max(0, d.cam - dt); d.cham = Math.max(0, d.cham - dt); if (d.gay) buocDon(d, dt);
    const x = d.x + d.vx * dt, y = d.y + d.vz * dt * K, f = Math.exp(-9 * dt); if (!chanMap(x, d.y)) d.x = x; else d.vx *= -.3; if (!chanMap(d.x, y)) d.y = y; else d.vz *= -.3; d.vx *= f; d.vz *= f;
    d.vng += (-90 * d.ng - 5 * d.vng) * dt; d.ng = kep(d.ng + d.vng * dt, -1.25, 1.25);                                                              // lật đật: ngả rồi bật lại
    const xa = Math.hypot(d.x - d.x0, d.y - d.y0) > 4; if (d.yen > 2.2 && xa && !d.khoa) { d.hien -= dt * 5; if (d.hien <= 0) { d.x = d.x0; d.y = d.y0; d.vx = d.vz = d.ng = d.vng = 0; } } else d.hien = Math.min(1, d.hien + dt * 5); // đứng yên lâu thì về chỗ cũ
  }
  function veNom(q, d, tg) {
    const ve = (im, a) => { q.save(); q.globalAlpha = a * d.hien; q.translate(Math.round(d.x), Math.round(d.y)); if (Math.abs(d.ng) > .01) q.rotate(d.ng); q.drawImage(im, -50, -108, 100, 112); q.restore(); }; q.globalAlpha = d.hien; if (d.gay) veGay(q, d, true); q.globalAlpha = 1; ve(hinhNom(''), 1); if (d.nhay > 0) ve(hinhNom('#ffffff'), .85); else if (d.chay > 0) ve(hinhNom('#ff6a1c'), .22 + .14 * Math.sin(tg * 20)); q.globalAlpha = d.hien; if (d.gay) veGay(q, d, false); q.globalAlpha = 1;
    if (d.choang > 0) for (let i = 0; i < 4; i++) { const a = tg * 5 + i * PI / 2; q.fillStyle = i % 2 ? '#ffffff' : '#ffd45a'; q.fillRect(Math.round(d.x + Math.cos(a) * 20) - 2, Math.round(d.y - 116 + Math.sin(a) * 7) - 2, 5, 5); }
  }
  const vuong = (x, y, a, b, rx, ry) => { const d = (u, v) => ((u - a) / rx) ** 2 + ((v - b) / ry) ** 2, t = d(x, y); return t < 1 && t < d(ng.x, ng.y); }; // đang đứng lọt bên trong thì vẫn bước ra được

  // ---------------------------------------------------------------- nhắm và ra chiêu
  let oMo = [1, 1, 1, 1]; const moO = k => oMo[k] && !BC.PHAI[phai].pham; // ô nào đã học được chiêu; truyện mở dần, trang đi thử thì mở hết
  const cuaPhai = () => BC.PHAI[phai].chieu, ngam = k => k === 4 ? BC.THUONG[phai][0].ngam : cuaPhai()[k].ngam;
  const xaD = d => Math.hypot(d.x - ng.x, (d.y - ng.y) / K), toiD = d => Math.atan2((d.y - ng.y) / K, d.x - ng.x), lechG = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
  let muc = null; // mục tiêu đang tự nhắm, có vòng vàng dưới chân
  function gan() { // gần nhất, ưu tiên kẻ ở hướng cần đang đẩy hoặc hướng đang nhìn; đang nhắm ai thì giữ người đó, khỏi nhảy qua nhảy lại
    const c = huongCan(), goc = c ?? n.goc, nang = c === null ? .35 : .9; let tot = null, it = 1e9; for (const d of NOM) { const q = xaD(d); if (!(d.hien > .5) || q > 8 * O) continue; const v = q * (1 + nang * lechG(toiD(d), goc) / PI) * (d === muc ? .8 : 1); if (v < it) { it = v; tot = d; } } return tot;
  }
  const tamNham = k => { const m = ngam(k); return (m.xa || m.dai || m.r || 0) + (k === 4 ? (phai === 'kiem-tong' ? 60 : phai === 'tho-ngan' ? 40 : 24) : 2 * O); };
  const tuNham = k => { const d = gan(); return d && xaD(d) < tamNham(k) ? [toiD(d), { x: d.x, y: d.y }] : [n.goc]; };
  function tung(k, a, diem) { // không có góc thì tự nhắm mục tiêu gần nhất, không có ai thì đánh theo hướng đang nhìn
    if (!san || n.tat || k < 4 && !moO(k)) return; if (a === undefined) [a, diem] = tuNham(k);
    const ra = BC.tung(phai, k, n, a, diem), t = BC.thieu(); if (t) noi(t, 2); return ra;
  }
  function veMuc(g) { // bốn cung vàng dưới chân kẻ đang được nhắm
    if (!muc || !(muc.hien > .5) || xaD(muc) > 6 * O) return; const r = (muc.than || 26) + 16, u = Math.sin(tg * 5) * 2; for (const [m, w] of [['#0b1020', 6], ['#ffd45a', 3]]) { g.strokeStyle = m; g.lineWidth = w; g.globalAlpha = m === '#0b1020' ? .5 : .95; for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; g.beginPath(); g.ellipse(Math.round(muc.x), Math.round(muc.y), r + u, (r + u) * K, 0, a - .38, a + .38); g.stroke(); } } g.globalAlpha = 1;
  }
  const huongCan = () => { const [x, y] = ng.can || [0, 0]; return Math.hypot(x, y) > .15 ? Math.atan2(y / .82, x) : ng.chay && !n.khoa ? n.goc : null; }; // trang ghi ng.can là hướng cần đang đẩy
  let giuDo = false;
  const doiCanh = c => { if (!BC.CANH[c]) return; n.canh = c; BC.do(n, false); giuDo = false; n.phan = 0; n.choPhan = null; bang.classList.toggle('chuakhien', !BC.CANH[c].khien); try { localStorage.setItem('canh-gioi', c); } catch { /* máy không cho lưu thì thôi */ } doiNut(); dispatchEvent(new CustomEvent('doicanh', { detail: c })); };
  const ne = () => { if (san && !n.tat && !BC.ne(phai, n, huongCan() ?? n.goc) && n.suc < 1) nut[5].classList.add('het'); };
  function doDon(giu) { giuDo = giu; if (!san || n.tat) return; if (giu && !BC.canhCua(n).khien) { giuDo = false; return noi('Luyện Khí tầng 4 mới mở được khiên linh lực', 2.4); } if (giu && BC.canhCua(n).ton > n.linh) noi('Linh lực không đủ để mở khiên', 2); if (giu) { const d = gan(); if (d && xaD(d) < 4 * O) n.goc = toiD(d); } BC.do(n, giu); }
  const nguong = () => (muc && xaD(muc) < 4 * O ? 34 : 18) * co; // ngón tay xê dịch dưới mức này vẫn là chạm, để game tự nhắm; có địch ở gần thì nới rộng hơn
  function theoKeo(k, dx, dy) { // nhắm tay; kéo gần đúng một kẻ địch thì hút vào kẻ đó
    const m = ngam(k), g = 18 * co, xa = (m.xa || 0) * Math.max(.15, Math.min(1, (Math.hypot(dx, dy) - g) / (50 * co))); let a = Math.atan2(dy / K, dx), p = { x: ng.x + Math.cos(a) * xa, y: ng.y + Math.sin(a) * xa * K }, it = m.xa ? 1.2 * O : .3, d = null;
    for (const e of NOM) { if (!(e.hien > .5) || xaD(e) > (m.xa || tamNham(k))) continue; const v = m.xa ? Math.hypot(e.x - p.x, (e.y - p.y) / K) : lechG(toiD(e), a); if (v < it) { it = v; d = e; } } if (d) { a = toiD(d); p = { x: d.x, y: d.y }; } return [a, p];
  }

  // ---------------------------------------------------------------- nút
  // [mã, cách mép phải, cách đáy, cỡ, phím] theo bộ nút Khang đã duyệt (giao-dien/nhiem-vu/trang/di-map.js), khung 844x390, phóng theo --s
  const NUT = [['c1', 152, 47, 44, 'Q'], ['c2', 143, 101, 44, 'E'], ['c3', 105, 141, 44, 'R'], ['tk', 51, 151, 48, 'F'], ['dt', 62, 60, 70, 'J'], ['ne', 209, 50, 44, 'Cách'], ['do', 202, 104, 44, 'K']], HUY = [110, 290], nut = []; let co = 1, suc; let bang, huy, loi, nPhai, kiemY, ghiLoi = 0;
  function bieuTuong(k, m = k < 4 ? cuaPhai()[k] : null) { if (m && !m.hinhNut) k = m.goc ?? k; // chiêu cũ: hình theo ô gốc của nó
    const [c, q] = Chung.vai(48, 48), kiem = (x, y, a, s) => { q.save(); q.translate(x, y); q.rotate(a); q.scale(s, s); q.drawImage(HINH.kiem, -35, -7); q.restore(); }, net = (x0, y0, x1, y1, w, m) => { q.strokeStyle = m; q.lineWidth = w; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); }, cungTron = (r, a0, a1, w, m, x = 24, y = 24) => { q.strokeStyle = m; q.lineWidth = w; q.beginPath(); q.arc(x, y, r, a0, a1); q.stroke(); }; q.imageSmoothingEnabled = false;
    if (m?.hinhNut) m.hinhNut(q);
    else if (k === 4) { if (phai === 'kiem-tong' || phai === 'tho-ngan') kiem(23, 25, -.8, .78); else if (phai === 'dan-tong') { net(8, 42, 33, 15, 5, '#5a3a20'); net(9, 40, 33, 14, 2, '#a5703c'); q.fillStyle = '#ff7a22'; q.fillRect(28, 6, 14, 14); q.fillStyle = '#ffd45a'; q.fillRect(31, 9, 8, 8); q.fillStyle = '#ffffff'; q.fillRect(33, 11, 4, 4); } else if (phai === 'dao-mon') { for (const [m, r] of [['#4a2ab0', 15], ['#8a5cff', 12], ['#e8dcff', 7], ['#ffffff', 3]]) { q.fillStyle = m; q.beginPath(); q.arc(26, 22, r, 0, 7); q.fill(); } net(6, 40, 15, 32, 5, '#ff7a22'); net(4, 30, 11, 26, 4, '#6ac0ff'); } else { net(18, 32, 40, 8, 5, '#8a5a2c'); net(18, 31, 39, 8, 2, '#d79a50'); net(14, 36, 20, 30, 10, '#f4ead2'); net(8, 42, 15, 35, 8, '#0e1228'); } }
    else if (phai === 'kiem-tong') [() => { for (const [y, l] of [[14, 14], [24, 6], [34, 14]]) net(l, y, 26, y, 3, '#8fc4fa'); kiem(28, 24, 0, .6); }, () => { cungTron(16, -1.6, 1.6, 9, '#2b4fa8', 18); cungTron(17, -1.3, 1.3, 5, '#8fc4fa', 18); cungTron(18, -1, 1, 2, '#ffffff', 18); }, () => { cungTron(17, .4, 5.2, 3, '#8fc4fa'); q.fillStyle = '#8fc4fa'; q.beginPath(); q.moveTo(26, 4); q.lineTo(38, 10); q.lineTo(27, 17); q.fill(); kiem(24, 25, -.7, .46); }, () => { for (const [x, y, s] of [[11, 20, .42], [37, 20, .42], [24, 25, .62]]) kiem(x, y, PI / 2, s); }][k]();
    else if (phai === 'dan-tong') [() => { for (const [m, r, y] of [['#a8261a', 13, 28], ['#ff7a22', 10, 30], ['#ffd45a', 6, 33]]) { q.fillStyle = m; q.beginPath(); q.moveTo(24, y - r * 2); q.quadraticCurveTo(24 + r * 1.5, y - 2, 24 + r * .8, y + r * .6); q.quadraticCurveTo(24, y + r * 1.1, 24 - r * .8, y + r * .6); q.quadraticCurveTo(24 - r * 1.4, y - 4, 24, y - r * 2); q.fill(); } }, () => { const m = n.dan2 ? ['#8a5010', '#d98a1c', '#ffd45a'] : ['#0f5a34', '#1f9a5a', '#6af0a0']; m.forEach((v, i) => { q.fillStyle = v; q.beginPath(); q.arc(24 - i * 2, 24 - i * 2, 15 - i * 4, 0, 7); q.fill(); }); q.fillStyle = '#fff'; q.fillRect(16, 15, 5, 4); }, () => q.drawImage(BC.hinh.lo, 3, 1, 42, 47), () => q.drawImage(BC.hinh.sen(1), 0, 4, 48, 40)][k]();
    else [() => q.drawImage(BC.hinh.chu('tram'), 18, 18, 144, 144, 3, 3, 42, 42), () => { for (let i = 0; i < 7; i++) { const a = -PI / 2 - 1 + i * .286, b = a + .286; q.fillStyle = i % 2 ? '#d8c8a4' : '#f8efd8'; q.beginPath(); q.moveTo(24, 40); q.lineTo(24 + Math.cos(a) * 31, 40 + Math.sin(a) * 31); q.lineTo(24 + Math.cos(b) * 31, 40 + Math.sin(b) * 31); q.fill(); } cungTron(30, -PI / 2 - 1, -PI / 2 + 1, 3, '#2f9f7c', 24, 40); q.fillStyle = '#5a3a20'; q.fillRect(21, 36, 6, 8); }, () => q.drawImage(BC.hinh.chu('cam'), 18, 18, 144, 144, 3, 3, 42, 42), () => { q.fillStyle = '#b8281c'; q.fillRect(4, 4, 40, 40); q.drawImage(BC.hinh.chu('ngon'), 18, 18, 144, 144, 6, 6, 36, 36); }][k]();
    return c;
  }
  function doiNut() { nut.forEach((b, i) => { if (i < 4) b.hidden = !moO(i); if (i === 6) { const c = BC.canhCua(n); return b.setAttribute('aria-label', c.khien ? `${c.khien}: giữ để đỡ${c.phan ? ', bấm đúng nhịp để phản đòn' : ', tốn linh lực'}` : 'Khiên linh lực, mở ở Luyện Khí tầng 4'); } if (i === 5) { const m = BC.thanPhap(phai, n); return b.setAttribute('aria-label', `Né, ${m.ten}: ${m.ta}`); } const m = i === 4 ? null : cuaPhai()[i]; b.hinh.replaceChildren(bieuTuong(i)); b.setAttribute('aria-label', m ? `${m.ten}: ${m.ta}` : 'Đánh thường'); }); nPhai.textContent = `Phái: ${BC.PHAI[phai].ten} ⇄`; nBo.hidden = !boMoi[phai] || !!SACH[phai] || !!BC.PHAI[phai].chiMoi; nBo.textContent = `Bộ chiêu: ${dungMoi ? 'mới' : 'cũ'} ⇄`; kiemY.hidden = phai !== 'kiem-tong' && !BC.PHAI[phai].tang; kiemY.setAttribute('aria-label', BC.PHAI[phai].tang?.ten || 'Kiếm ý'); { const m = BC.PHAI[phai].tang?.max || 3; if (kiemY.children.length !== m) kiemY.replaceChildren(...Array.from({ length: m }, () => document.createElement('i'))); kiemY.classList.toggle('nhieu', m > 5); cuGhi[4] = null; } bang.style.setProperty('--mau', BC.PHAI[phai].mau); }
  const SACH = {}; // phái tự phối được: mọi sách đang có, trong đó loại 'Tuyệt kỹ' chỉ vào ô thứ tư
  const boMoi = {}; let dungMoi = true, nBo; // bộ chiêu lấy từ gói kỹ năng; bấm nút để so với bộ cũ
  function doiBo(moi) { if (BC.dangTung()) return; dungMoi = moi; BC.xoa(); n.tang = 0; for (const p of Object.keys(boMoi)) if (!SACH[p]) BC.datBo(p, moi ? boMoi[p] : null); doiNut(); }
  function noi(s, lau = 2.6) { loi.textContent = s; loi.classList.add('hien'); ghiLoi = lau; }
  async function doi(p, im) { // im: áo đã đổi trước rồi, khỏi báo lại
    if (BC.dangTung()) return; await moPhai(p); phai = p; BC.xoa(); n.khien = null; n.tang = 0; n.dt = n.vien = null; n.khoa = false; n.nhanh = 1; n.dan2 = n.do = n.an = false; n.phan = 0; n.khoi = n.choPhan = null; doiNut(); if (!im) dispatchEvent(new CustomEvent('doiphai', { detail: p })); }
  function thaCam(ra) { if (!cam) return; const c = cam; cam = null; nut[c.k].classList.remove('giu'); huy.hidden = true; loi.classList.remove('hien'); if (!ra || c.huy && performance.now() - c.huy > 110) return; if (c.keo) tung(c.k, ...theoKeo(c.k, c.dx, c.dy)); else tung(c.k); }
  function dungNut(cha) {
    bang = $('div', 'chieu', cha); bang.id = 'chieu'; loi = $('p', 'loi', bang); nPhai = $('button', 'phai', bang); nPhai.onclick = () => { const ds = Object.keys(BC.PHAI); doi(ds[(ds.indexOf(phai) + 1) % ds.length]); }; nBo = $('button', 'phai bo', bang); nBo.hidden = true; nBo.onclick = () => doiBo(!dungMoi); huy = $('div', 'huy', bang); huy.textContent = '✕'; huy.hidden = true;
    NUT.forEach(([ma, x, y, d, phim], k) => {
      const b = $('button', 'nutchieu ' + ma, bang); b.style.cssText = `--x:${x};--y:${y};--d:${d}`; b.hinh = $('span', 'hinh', b); b.cho = $('i', 'cho', b); b.so = $('b', '', b); $('kbd', '', b).textContent = phim; nut.push(b); let lap = 0; if (k > 4) { b.hinh.append(Object.assign(new Image(), { src: `${goc}icon/${ma}.webp`, alt: '', draggable: false })); if (k === 5) { suc = $('span', 'suc', b); for (let i = 0; i < 3; i++) $('i', 'day', suc); } }
      b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (cam && k < 5) return; try { b.setPointerCapture(e.pointerId); } catch { /* con trỏ giả lập */ } b.classList.add('giu'); if (k === 5) return ne(); if (k === 6) return doDon(true);
        if (k === 4) { tung(4); lap = setInterval(() => tung(4), 60); return; } const [px, py] = ngang.diem(e); cam = { k, id: e.pointerId, px, py, dx: 0, dy: 0, keo: false, huy: false, luc: tg }; const m = cuaPhai()[k]; noi(m.ten, 99); });
      b.addEventListener('pointermove', e => { if (cam?.id !== e.pointerId) return; const [x1, y1] = ngang.diem(e); cam.dx = x1 - cam.px; cam.dy = y1 - cam.py; { const L = Math.hypot(cam.dx, cam.dy); cam.keo = L > nguong() * (cam.keo ? .7 : 1); huy.hidden = !cam.keo; } // kéo về chỗ cũ thì lại tự nhắm
        // chỗ huỷ (chieu.css .huy) cách mọi nút chiêu trên 100 điểm: ở gần thì kéo ngắm lên là huỷ nhầm (Khang báo 28/12/2026). Lướt ngang qua dưới 0,11 giây cũng không tính
        const hx = ngang.w - HUY[0] * co, hy = ngang.h - HUY[1] * co, vao = cam.keo && Math.hypot(x1 - hx, y1 - hy) < 24 * co; cam.huy = vao ? cam.huy || performance.now() : 0; huy.classList.toggle('vao', vao); });
      const tha = ra => e => { clearInterval(lap); b.classList.remove('giu'); if (k === 6) doDon(false); if (cam?.id === e.pointerId) thaCam(ra); }; b.addEventListener('pointerup', tha(true)); b.addEventListener('pointercancel', tha(false)); b.addEventListener('contextmenu', e => e.preventDefault());
    });
    kiemY = $('div', 'kiemy', bang); for (let i = 0; i < 3; i++) $('i', '', kiemY); kiemY.setAttribute('aria-label', 'Kiếm ý');
    if (matchMedia('(pointer: coarse)').matches) bang.classList.add('cham');
    const PHIM = { KeyQ: 0, KeyE: 1, KeyR: 2, KeyF: 3, KeyJ: 4, Space: 5, KeyK: 6 }; addEventListener('keydown', e => { const k = PHIM[e.code]; if (k === undefined) { if (e.code === 'KeyC' && !e.repeat) nPhai.click(); return; } e.preventDefault(); if (k !== 4 && e.repeat) return; if (k === 5) ne(); else if (k === 6) doDon(true); else tung(k); }); addEventListener('keyup', e => { if (PHIM[e.code] === 6) doDon(false); }); addEventListener('blur', () => { doDon(false); thaCam(false); });
  }
  // bảng Công pháp trong Thông tin nhân vật đọc ở đây; miêu tả chiêu chỉ hiện ở bảng đó
  const taSach = (m, i) => { const t = BC.PHAI[phai].tang?.ten.split(' / ').at(-1), tk = i === 3; return { ma: m.ma, ten: m.ten, nhan: m.nhan, loai: m.loai, ta: m.ta, phu: [tk && 'Tuyệt kỹ', `${tk ? 'hồi' : 'Hồi'} ${String(m.hoi).replace('.', ',')} giây`, m.tieu && `tốn ${m.tieu} ${t}`, m.themTang && `thêm ${m.themTang} ${t}`].filter(Boolean).join(', '), hinh: bieuTuong(i, m) }; };
  // tự phối: xem sách hợp với ô, rồi đổi vào ô
  const THU = ['Một mục tiêu', 'Đường thẳng', 'Quạt', 'Vùng', 'Quanh mình', 'Bẫy', 'Hộ thân', 'Tuyệt kỹ'], khoaLuu = p => 'phoi-' + p;
  function moSach(p, cu, them) {
    cu.forEach((m, i) => { m.goc = i; m.ma = 'cu' + i; m.loai = KyNang.loaiCu(m.ten); }); const o = BC.PHAI[p].chieu; SACH[p] = [...new Set([...o, ...cu.filter(m => !o.some(x => x.ten === m.ten)), ...them])].sort((a, b) => THU.indexOf(a.loai) - THU.indexOf(b.loai));
    if (!window.Truyen?.dang) try { const v = JSON.parse(localStorage.getItem(khoaLuu(p))).map(ma => SACH[p].find(m => m.ma === ma)); if (v.length === 4 && new Set(v).size === 4 && v.every((m, i) => m && (m.loai === 'Tuyệt kỹ') === (i === 3))) v.forEach((m, i) => { o[i] = m; }); } catch { /* chưa lưu, hoặc máy không cho lưu */ }
  }
  const sach = k => (SACH[phai] || []).filter(m => (m.loai === 'Tuyệt kỹ') === (k === 3)).map(m => ({ ...taSach(m, k), o: cuaPhai().indexOf(m) }));
  function doiO(k, ma) { // trả về lời báo nếu chưa đổi được; sách đang ở ô khác thì hai ô đổi chỗ
    const o = cuaPhai(), m = SACH[phai]?.find(m => m.ma === ma), j = o.indexOf(m); if (!m || (m.loai === 'Tuyệt kỹ') !== (k === 3) || j === k) return ''; if (BC.dangTung() || BC.conHoi(phai, k) > 0 || j >= 0 && BC.conHoi(phai, j) > 0) return 'Chiêu ở ô này đang hồi, chờ hồi xong rồi đổi';
    if (j >= 0) o[j] = o[k]; o[k] = m; cuGhi.length = 0; doiNut(); try { localStorage.setItem(khoaLuu(phai), JSON.stringify(o.map(m => m.ma))); } catch { /* máy không cho lưu thì thôi */ } return '';
  }
  const congPhap = () => { const P = BC.PHAI[phai], t = P.tang?.ten.split(' / ').at(-1), ds = P.chieu.map((m, i) => ({ ...taSach(m, i), doi: !!SACH[phai] && !window.Truyen?.dang, i })).filter(m => moO(m.i));
    const d = BC.thanPhap(phai, n), c = BC.canhCua(n), icon = m => Object.assign(new Image(), { src: `${goc}icon/${m}.webp`, alt: '' }); ds.push({ ten: 'Đánh thường', ta: 'Giữ nút để đánh liền ba nhát, nhát thứ ba mạnh nhất.', phu: P.tang ? `Trúng thì tích ${t}` : '', hinh: bieuTuong(4) }, { ten: d.ten, ta: d.ta, phu: `${n.canh === 'pham' ? 'Chưa học thân pháp' : n.canh === 'truc' ? 'Độn thuật' : 'Thân pháp'}, tốn một vạch sức`, hinh: icon('ne') }, { ten: c.khien || 'Khiên linh lực', ta: !c.khien ? 'Linh lực chưa đủ để dựng khiên. Tới Luyện Khí tầng 4 thì mở Linh Khí Tráo' : c.phan ? 'Giữ để đỡ, giảm 55% sát thương. Bấm đúng nhịp thì phản đòn' : 'Giữ để đỡ, giảm 30% sát thương. Trúc Cơ mới phản đòn được', phu: !c.khien ? 'Chưa mở' : c.ton ? 'Tốn linh lực khi giữ và khi đỡ trúng' : '', hinh: icon('do') }); return { canh: c.ten, phai: P.ten, mau: P.mau, ds }; };
  let nhip = 0; const cuGhi = [];
  function doCo() { const c = window.NutMap?.coNut?.() ?? Math.max(.85, Math.min(1.45, ngang.h / 400, ngang.w / 700)); if (c !== co) { co = c; bang.style.setProperty('--s', c.toFixed(3)); } }
  function ghiNut(dt) { // nút chỉ đổi khi con số đổi
    doCo(); nut[4].classList.toggle('lai', n.phan > 0); nut[6].classList.toggle('giu', n.do); const v = Math.floor(n.suc); if (cuGhi[5] !== v) { cuGhi[5] = v; [...suc.children].forEach((e, i) => e.classList.toggle('day', i < v)); if (v) nut[5].classList.remove('het'); }
    if (ghiLoi > 0 && !cam && (ghiLoi -= dt) <= 0) loi.classList.remove('hien'); nhip -= dt; if (nhip > 0) return; nhip = .08; const t = BC.dangTung();
    for (let k = 0; k < 4; k++) { const h = BC.conHoi(phai, k), con = BC.lai(phai, k), lai = con > 0, p = Math.round((lai ? con : h / cuaPhai()[k].hoi) * 40), s = p + '|' + Math.ceil(h) + lai; if (cuGhi[k] === s) continue; cuGhi[k] = s; const b = nut[k]; b.cho.style.setProperty('--p', p * 9 + 'deg'); b.classList.toggle('dangho', h > 0 && !lai); b.classList.toggle('lai', lai); b.so.textContent = h > 0 && !lai ? Math.ceil(h) : ''; }
    const y = Math.floor(n.tang || 0) + '' + !!n.dan2; if (cuGhi[4] !== y) { cuGhi[4] = y; [...kiemY.children].forEach((e, i) => e.classList.toggle('day', i < Math.floor(n.tang || 0))); cuaPhai().forEach((m, i) => { if (m.ten === 'Phục Đan') nut[i].hinh.replaceChildren(bieuTuong(i)); }); }
  }

  // ---------------------------------------------------------------- các chỗ trang gọi vào
  let tg = 0, px = 0, py = 0;
  return {
    goiQuai() { for (const d of NOM) d.goiVe?.(); },
    datChieuDau(p, ten) { const o = BC.PHAI[p]?.chieu, m = (SACH[p] || o)?.find(m => m.ten === ten), j = o?.indexOf(m); if (!m || !j) return; if (j > 0) o[j] = o[0]; o[0] = m; cuGhi.length = 0; doiNut(); }, // truyện: chiêu đầu tiên của phái nằm ở ô 1
    themNom(x, y) { const d = DICH([x, y], 0, [1, 2]); NOM.push(d); return d; },
    moKhoa(v) { oMo = v || [1, 1, 1, 1]; if (san) doiNut(); }, them(q) { const d = Array.isArray(q) ? (window.Trum?.LOAI[q[0]] ? Trum : Quai).tao(q, { BC, n, ng, chan: chanMap, dan: () => NOM }) : q; NOM.push(d); return d; }, bot(d) { NOM = NOM.filter(e => e !== d); }, // them(['heo-rung', x, y, r]), bot(con): quái, trùm, người đấu tập truyện đưa ra giữa chừng
    congPhap, sach, doiO, doiCanh, get muc() { return muc; }, n, tung, ne, do: doDon, doi, doiBo, get phai() { return phai; }, get BC() { return BC; }, get nom() { return NOM; }, get khoa() { return n.khoa || n.do; }, get nhanh() { return n.nhanh; },
    napHinh: moPhai, // đổi nét mặt, tóc mà vẫn phái cũ thì gọi lại
    async mo(duong = 'chieu/', cha = document.getElementById('khung')) { goc = duong; HINH.kiem = await Chung.anh(goc + 'phi-kiem.webp'); await moPhai(phai); BC = taoBoChieu({ K: .5, kiem: HINH.kiem, muot: () => muot && MUOT[phai] ? window.Nguoi3D?.dung(phai) ? Nguoi3D.muot(soMuot[phai]) : soMuot[phai] : null, chan: (x, y) => chanMap(x, y), dich: () => NOM.filter(d => d.hien > .5), vaCham: window.VatLy }); await window.KyNang?.mo(goc).then(() => { for (const p of Object.keys(BC.PHAI)) { const b = KyNang.bo(p, BC); if (b) { boMoi[p] = b; const cu = BC.PHAI[p].chieu, them = KyNang.sachThem(p); BC.datBo(p, b); if (them.length) moSach(p, cu, them); } } }).catch(e => console.error('Dùng bộ chiêu cũ:', e)); for (const p of Object.keys(BC.PHAI)) if (BC.PHAI[p].chieu.length < 4) delete BC.PHAI[p]; dungNut(cha); let c = 'luyen'; try { c = localStorage.getItem('canh-gioi') || c; } catch { /* như trên */ } doiCanh(BC.CANH[c] ? c : 'luyen'); san = true; },
    batMuot(co) { BC.xoa(); n.dt = n.vien = null; n.khoa = false; muot = !!co; }, // tắt thì đánh bằng hình cũ, để so hoặc khi máy yếu
    vaoCanh({ hinhNom: ds = [], quai = [], chan }) { chanMap = chan; NOM = ds.map(DICH); n.kiet = 0; if (window.Quai) { const lo = quai.filter(q => Quai.LOAI[q[0]]).map(q => Quai.tao(q, { BC, n, ng, chan, dan: () => NOM })); NOM.push(...lo); } window.Trum?.an(); if (window.Trum) NOM.push(...quai.filter(q => Trum.LOAI[q[0]]).map(q => Trum.tao(q, { BC, n, ng, chan }))); BC?.xoa(); n.dt = n.vien = null; n.khoa = n.do = n.an = false; },
    tat(v) { n.tat = v; bang.hidden = v; if (v && !n.khoa) BC.xoa(); }, // tắt khi áo đang mặc chưa có bộ chiêu
    chan: (x, y) => san && (NOM.some(d => (d.hien > .5 || d.vat) && !(d.tt === 'lao') && vuong(x, y, d.x, d.y, d.than || 30, d.day || 13)) || BC.rao().some(([a, b, c, d]) => vuong(x, y, a, b, c + 13, d + 6))),
    buoc(dt) {
      if (!san) return; tg += dt; if (giuDo && !n.do && !n.khoa) BC.do(n, true, true); if (n.khoa || n.do) { const a = n.do ? huongCan() : null; if (a !== null) n.goc = a; ng.chay = false; [ng.h, ng.lat] = huong(n.goc); } else { const dx = ng.x - px, dy = ng.y - py; if (ng.chay && Math.hypot(dx, dy) > .2 && Math.hypot(dx, dy) < 40) n.goc = Math.atan2(dy / K, dx); }
      muc = n.tat ? null : gan(); px = ng.x; py = ng.y; n.chay = ng.chay; for (const d of NOM) d.rieng ? d.buoc(dt) : buocNom(d, dt); if (n.kiet > 0) n.kiet -= dt; else if (n.mau <= 1 && NOM.some(d => d.rieng)) { n.kiet = 6; n.mau = 30; noi('Bạn kiệt sức. Quái bỏ đi, nghỉ một lát rồi đánh tiếp', 5); } BC.buocNguoi(n, dt); BC.buoc(dt); ghiNut(dt);
    },
    veDat(g) { if (!san) return; g.fillStyle = '#241c34'; for (const d of NOM) if (!d.rieng) { g.globalAlpha = .34 * d.hien; g.beginPath(); g.ellipse(d.x - 3, d.y, 30, 11, 0, 0, 7); g.fill(); } g.globalAlpha = 1; for (const d of NOM) d.rieng ? d.veDat(g) : veDon(g, d); veMuc(g); BC.veDat(g); if (cam && !cam.huy && (cam.keo || tg - cam.luc > .15)) { const [a, p] = cam.keo ? theoKeo(cam.k, cam.dx, cam.dy) : tuNham(cam.k); BC.veNgam(g, cuaPhai()[cam.k], n, a, p); } g.globalAlpha = 1; },
    vatDung() { // vật đứng, trả về đúng dạng canh.js đang xếp hàng: c là hàng chân
      if (!san) return []; const ds = BC.vatDung().map(v => ({ c: v.y, x: v.che?.[0], y: v.che?.[1], rong: v.che?.[2] || 0, cao: v.che?.[3] || 0, tuVe: v.ve }));
      for (const a of BC.anhMo) ds.push({ c: a.y - 1, rong: 0, tuVe(q) { if (window.Nguoi3D?.dung(phai)) return Nguoi3D.ve(q, Math.round(a.x), Math.round(a.y), a.n.goc, a.n.dt || 'chay', a.n.i || 0, a.mau, .5 * (1 - a.t / a.doi)); const [h, lat] = huong(a.n.goc); veHinh(q, Math.round(a.x), Math.round(a.y), h, lat, a.n.dt || 'chay', a.n.dt ? a.n.i : ng.t % 8, a.mau, .5 * (1 - a.t / a.doi)); } });
      for (const d of NOM) if (d.trum) { const [x, y, rong, cao] = d.hop(); ds.push({ c: d.y, x, y, rong, cao, tuVe: q => d.ve(q, tg) }, ...d.vatThem()); } else if (d.rieng) { ds.push({ c: d.y, x: d.x - 60, y: d.y - 100, rong: 120, cao: 104, loi: d.hien ? [d.x, d.y, d.ma === 'heo-lon' ? 110 : 80, d.dt === 'di'] : null, tuVe: q => d.ve(q, tg) }); } else ds.push({ c: d.y, x: d.x - 50, y: d.y - 108, rong: 100, cao: 112, tuVe: q => veNom(q, d, tg) }); return ds;
    },
    veDen(q, z, cx, cy) { if (!san) return; const t = BC.toi(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; if (t > 0) { q.globalAlpha = t; q.fillStyle = '#1a1838'; q.fillRect(0, 0, q.canvas.width, q.canvas.height); q.globalAlpha = 1; } for (const [x, y, r, m, a] of BC.den()) BC.quang(q, (x - cx) * z / 4, (y - cy) * z / 4, r * z / 4, m, a * .8); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; },
    veSang(g) { if (san) { for (const d of NOM) d.veTren?.(g, tg); window.KyNang?.veDau(g, NOM); BC.veSang(g); veNhip(g); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; } },
    rung: () => san ? BC.rung() : [0, 0],
  };
})();
