// Khung chính: màn hình, xoay ngang, điều khiển, cắt cảnh, thanh máu và vòng lặp.
{
  const $ = i => document.getElementById(i), san = $('san'), man = $('man'), g = man.getContext('2d', { alpha: false });
  const [tg, q] = vai(8, 8);                              // vẽ thế giới ở đây rồi mới phóng lên
  let VW = 560, VH = 270, OY = 30, xoay = false, rong = 0, cao = 0;
  const camUng = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const luu = (() => { try { return JSON.parse(localStorage.getItem('sinhtudai') || '{}'); } catch { return {}; } })();
  const cd = Object.assign({ a: 'thieu-nien', b: 'kiem-khach', bac: 'truc-co', tieng: true, rung: true, xoay: true }, luu);
  if (!NV[cd.a]) cd.a = 'thieu-nien'; if (!NV[cd.b]) cd.b = 'kiem-khach'; if (!Dau.BAC[cd.bac]) cd.bac = 'truc-co';
  const ghi = () => { try { localStorage.setItem('sinhtudai', JSON.stringify(cd)); } catch { /* trình duyệt chặn lưu thì thôi */ } };
  Dau.it.rung = cd.rung; Am.dat(cd.tieng);

  // ---- cỡ màn: cầm dọc thì xoay cả sân 90 độ để chơi ngang
  function co() {
    const w = innerWidth, h = innerHeight; if (!w || !h) return;
    xoay = cd.xoay && camUng && h > w * 1.05;
    rong = xoay ? h : w; cao = xoay ? w : h;
    san.style.width = rong + 'px'; san.style.height = cao + 'px';
    san.style.transform = xoay ? `translateX(${w}px) rotate(90deg)` : '';
    san.style.setProperty('--u', Math.min(cao, rong * .62) / 100 + 'px');
    const dpr = devicePixelRatio || 1, dH = cao * dpr;
    let s = Math.max(1, Math.round(dH / 270)); if (dH / s > 300 || dH / s < 232) s = dH / 270;
    VH = Math.round(dH / s); VW = Math.round(rong * dpr / s);
    if (VW < 380) { const k = 380 / VW; VW = 380; VH = Math.min(300, Math.round(VH * k)); }
    if (VW > 760) VW = 760;
    OY = 300 - VH;
    man.width = tg.width = VW; man.height = VH; tg.height = 300;
    g.imageSmoothingEnabled = q.imageSmoothingEnabled = false;
    man.style.objectFit = 'contain';
  }
  addEventListener('resize', co); addEventListener('orientationchange', () => setTimeout(co, 200)); co();

  // ---- trạng thái
  let che = 'tai', truocCach = 'tua', dangTam = false, canh = null, cam = 0, hienKet = 0, hetGio = 0;
  const vao = { trai: 0, phai: 0, can: 0, do: false, giu: false };
  const DS_LOP = ['tai', 'tua', 'chon', 'cach', 'nghi', 'ket'];
  function mo(ten) {
    DS_LOP.forEach(l => { $(l).hidden = l !== ten; });
    const choi = che === 'dau' && !ten;
    $('cham').hidden = !choi; $('dung').hidden = !choi; $('bunhin').hidden = !(choi && Dau.tap);
    if (choi) thaHet();
  }
  function thaHet() { Object.assign(vao, { trai: 0, phai: 0, can: 0, do: false, giu: false }); document.querySelectorAll('.n.bam').forEach(e => e.classList.remove('bam')); datCan(0, 0); }

  function vaoTran(tap) {
    Dau.batDau({ a: cd.a, b: cd.b, bac: cd.bac, tap });
    che = 'dau'; dangTam = false; hienKet = 0; tap ? canh = null : canh = { t: 0 }; cam = tap ? 0 : 60;
    if (tap) { Dau.tha(); $('bunhin').textContent = KIEU_TAP[0]; }
    dungNut(); mo(null);
    if (canh) { $('cham').hidden = true; $('dung').hidden = true; Am.phat('chuong'); Dau.a.x = -470; Dau.b.x = 470; }
  }
  const KIEU_TAP = ['Bù nhìn: đứng yên', 'Bù nhìn: đỡ đòn', 'Bù nhìn: đánh lại'];
  $('bunhin').onclick = () => { Dau.tap.kieu = (Dau.tap.kieu + 1) % 3; $('bunhin').textContent = KIEU_TAP[Dau.tap.kieu]; Am.phat('bam'); };

  function vongXem() { Dau.batDau({ a: cd.a, b: cd.b, bac: 'truc-co', xem: true }); Dau.a.x = -86; Dau.b.x = 86; }

  // ---- cắt cảnh mở trận, liền mạch sang điều khiển
  function buocCanh(dt) {
    const c = canh, A = Dau.a, B = Dau.b; const cu = c.t; c.t += dt;
    const toi = m => cu < m && c.t >= m;
    for (const [f, d, m] of [[A, -1, .9], [B, 1, 1.5]]) {      // tung người nhảy lên đài
      const u = kep((c.t - m) / .75, 0, 1);
      if (u > 0 && u < 1) { f.x = d * (470 - 375 * u); f.y = -Math.sin(u * Math.PI) * 120 - 1; f.st = 'nhay'; f.vy = u < .5 ? -200 : 100; }
      else if (toi(m + .75)) { f.x = d * 95; f.y = 0; f.vy = 0; f.vx = 0; f.st = 'dung'; f.t = 0; Dau.bui(f.x, 16); Am.phat('dat'); Map_.coVu(.5); }
      else if (u >= 1) f.y = 0;
    }
    if (toi(2.5)) { Map_.chopKetGioi(0); Map_.chopKetGioi(1); Map_.sang(1); Am.phat('ketGioi'); }
    if (toi(2.75)) { Am.phat('trong'); Am.phat('trong', .16); Am.phat('trong', .42); Am.phat('reo', 1); Map_.coVu(1); }
    if (c.t > 3.7) ketCanh();
  }
  function ketCanh() {
    if (!canh) return;
    const A = Dau.a, B = Dau.b;
    if (canh.t < 2.3) for (const [f, x] of [[A, -95], [B, 95]]) Object.assign(f, { x, y: 0, vx: 0, vy: 0, st: 'dung', t: 0 });
    canh = null; Dau.tha(); $('cham').hidden = false; $('dung').hidden = false; thaHet(); hetGio = 1;
  }

  // ---- nút bấm
  const BTS = ['cau-ngoc', 'kiem', 'chuong', 'gay', 'kiem-khi', 'thuan-tram', 'van-kiem', 'linh-dang', 'dai-thu-an', 'hoa-cau', 'hoa-tru', 'hoa-long', 'do', 'ne', 'nhay', 'dot-mach'];
  let nutEl = {};
  function dungNut() {
    const d = NV[cd.a], pc = document.body.classList.contains('may-tinh');
    // [phím, x từ phải, y từ dưới, cỡ, biểu tượng, chữ trên bàn phím]; đơn vị là 1% chiều cao sân
    // Màn cảm ứng: Đánh ở góc, Né và Đỡ ôm sát, chiêu vòng ngoài, tuyệt kỹ trên cùng (theo The Hidden Ones, Where Winds Meet)
    const ds = pc ? [['danh', 88, 9, 13, d.danh, 'J'], ['do', 73, 9, 13, 'do', 'K'], ['ne', 58, 9, 13, 'ne', 'L'], ['c1', 43, 9, 12, d.c1.bt, 'U'], ['c2', 30, 9, 12, d.c2.bt, 'I'], ['bi', 17, 9, 12, 'dot-mach', 'O'], ['tuyet', 0, 9, 14, d.tuyet.bt, 'P']]
      : [['danh', 20.5, 18.5, 23, d.danh], ['ne', 44, 19, 15.5, 'ne'], ['do', 34.5, 38, 15.5, 'do'], ['nhay', 14, 41, 12, 'nhay'], ['c1', 61, 18.5, 13.4, d.c1.bt], ['c2', 57.5, 34.5, 13.4, d.c2.bt], ['bi', 49, 49, 13.4, 'dot-mach'], ['tuyet', 32, 57.5, 15, d.tuyet.bt]];
    const VIEN = { danh: '#f0c25a', do: '#7fe0bd', ne: '#7db8f5', nhay: '#b89a78', bi: '#e0555a', tuyet: '#ff9a5c' };
    $('nut').innerHTML = ''; nutEl = {};
    for (const [k, x, y, s, bt, phim] of ds) {
      const b = document.createElement('button'); b.className = k === 'ne' || k === 'do' ? 'n to' : 'n'; b.tabIndex = -1;
      b.setAttribute('aria-label', { danh: 'Đánh', do: 'Đỡ', ne: 'Né', nhay: 'Nhảy', bi: BI.ten }[k] || d[k].ten);
      b.style.cssText = `--x:${pc ? x + 6 + (rong / (Math.min(cao, rong * .62) / 100) - 100) / 2 : x};--y:${y};--s:${s};--c:${VIEN[k] || '#8fa9dc'}`;
      const i = document.createElement('span'); i.className = 'bt'; i.style.setProperty('--i', BTS.indexOf(bt)); b.append(i);
      if (k in Dau.a.hoi && k !== 'ne') b.append(document.createElement('em'));       // số giây còn chờ
      if (k === 'ne') b.insertAdjacentHTML('beforeend', '<i class="suc"><b></b><b></b><b></b></i>');
      if (phim) { const t = document.createElement('small'); t.textContent = phim; b.append(t); }
      b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); Am.mo(); bam(k); b.classList.add('bam'); });
      const nha = () => { tha(k); b.classList.remove('bam'); };
      b.addEventListener('pointerup', nha); b.addEventListener('pointercancel', nha); b.addEventListener('lostpointercapture', nha);
      $('nut').append(b); nutEl[k] = b;
    }
  }
  function bam(k) {
    if (canh) return ketCanh();
    if (che !== 'dau' || dangTam || Dau.ketThuc) return;
    if (k === 'do') { if (nhip.q < NHIP_DAI) Object.assign(nhip, { chot: nhip.q, t: .4 }); return void (vao.do = true); }
    if (k === 'danh') vao.giu = true;
    Dau.nhan(Dau.a, k);
  }
  function tha(k) { if (k === 'do') vao.do = false; if (k === 'danh') vao.giu = false; }

  // cần điều khiển hiện ở chỗ ngón tay chạm bên trái
  let canId = null, goc = [0, 0];
  const diem = e => xoay ? [e.clientY, innerWidth - e.clientX] : [e.clientX, e.clientY];
  function datCan(dx, dy) { $('can').firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; }
  san.addEventListener('pointerdown', e => {
    if (canh) { Am.mo(); return ketCanh(); }
    if (che !== 'dau' || $('cham').hidden || e.target.closest('button') || document.body.classList.contains('may-tinh')) return;
    const [x, y] = diem(e); if (x > rong * .48 || canId !== null) return;
    Am.mo(); canId = e.pointerId; goc = [x, y];
    const c = $('can'); c.style.left = x + 'px'; c.style.bottom = cao - y + 'px'; try { san.setPointerCapture(e.pointerId); } catch { /* con trỏ giả lập */ }
  });
  san.addEventListener('pointermove', e => {
    if (e.pointerId !== canId) return;
    const [x, y] = diem(e), R = $('can').offsetWidth * .4; let dx = x - goc[0], dy = y - goc[1]; const l = Math.hypot(dx, dy);
    if (l > R) { goc[0] += dx * (1 - R / l) * .5; dx *= R / l; dy *= R / l; }
    datCan(dx, dy); vao.can = Math.abs(dx) < R * .24 ? 0 : kep(dx / R * 1.3, -1, 1);
  });
  const nhaCan = e => { if (e.pointerId !== canId) return; canId = null; vao.can = 0; datCan(0, 0); const c = $('can'); c.style.left = c.style.bottom = ''; };
  san.addEventListener('pointerup', nhaCan); san.addEventListener('pointercancel', nhaCan);
  addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  const PHIM = { KeyJ: 'danh', KeyK: 'do', KeyL: 'ne', KeyU: 'c1', KeyI: 'c2', KeyO: 'bi', KeyP: 'tuyet', KeyW: 'nhay', ArrowUp: 'nhay', Space: 'nhay' };
  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey) return; Am.mo();
    if (!document.body.classList.contains('may-tinh') && (PHIM[e.code] || e.code === 'KeyA' || e.code === 'KeyD')) { document.body.classList.add('may-tinh'); if (che === 'dau') dungNut(); }
    if (e.code === 'Escape') { if (che === 'dau' && !Dau.ketThuc) dangTam ? di('tiep') : tam(); return; }
    if (che !== 'dau' || dangTam) return;
    if (canh) { e.preventDefault(); return ketCanh(); }
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') vao.trai = 1; else if (e.code === 'KeyD' || e.code === 'ArrowRight') vao.phai = 1;
    else if (PHIM[e.code]) { bam(PHIM[e.code]); nutEl[PHIM[e.code]]?.classList.add('bam'); } else return;
    if (!Dau.ketThuc) e.preventDefault();
  });
  addEventListener('keyup', e => {
    if (e.code === 'KeyA' || e.code === 'ArrowLeft') vao.trai = 0; else if (e.code === 'KeyD' || e.code === 'ArrowRight') vao.phai = 0;
    else if (PHIM[e.code]) { tha(PHIM[e.code]); nutEl[PHIM[e.code]]?.classList.remove('bam'); }
  });
  addEventListener('blur', () => { thaHet(); if (che === 'dau' && !dangTam && !canh && !Dau.ketThuc) tam(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && che === 'dau' && !dangTam && !Dau.ketThuc && !canh) tam(); });

  // ---- thực đơn
  function tam() { dangTam = true; nhanBat(); mo('nghi'); }
  $('dung').onclick = () => { Am.phat('bam'); tam(); };
  function nhanBat() {
    document.querySelectorAll('[data-bat]').forEach(b => { const k = b.dataset.bat; b.textContent = { tieng: 'Tiếng', rung: 'Rung màn hình', xoay: 'Tự xoay ngang' }[k] + ': ' + (cd[k] ? 'bật' : 'tắt'); b.hidden = k === 'xoay' && !camUng; });
  }
  function di(d) {
    if (d === 'chon') { che = 'chon'; dangTam = false; canh = null; vongXem(); veThe(); mo('chon'); }
    if (d === 'tua') { che = 'tua'; mo('tua'); }
    if (d === 'tap') vaoTran(true);
    if (d === 'cach') { truocCach = che === 'dau' ? 'nghi' : 'tua'; veCach(); mo('cach'); }
    if (d === 'truoc') { if (truocCach === 'nghi') tam(); else di('tua'); }
    if (d === 'tiep') { dangTam = false; mo(null); }
    if (d === 'lai') vaoTran(!!Dau.tap);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; Am.mo();
    if (b.dataset.di) { Am.phat('bam'); di(b.dataset.di); }
    if (b.dataset.bat) { const k = b.dataset.bat; cd[k] = !cd[k]; ghi(); if (k === 'tieng') Am.dat(cd.tieng); if (k === 'rung') Dau.it.rung = cd.rung; if (k === 'xoay') co(); nhanBat(); Am.phat('bam'); }
  });
  $('vao').onclick = () => vaoTran(false);

  let chonDich = false;                                   // chạm lần đầu chọn mình, lần sau chọn đối thủ
  function veThe() {
    const o = $('the'); o.innerHTML = '';
    for (const [k, d] of Object.entries(NV)) {
      const b = document.createElement('button'); b.className = 'the' + (k === cd.b ? ' ladich' : ''); b.setAttribute('aria-pressed', k === cd.a);
      b.innerHTML = `<canvas width="60" height="124"></canvas><div><b></b><span></span><span><em></em></span></div>`;
      b.querySelector('b').textContent = d.ten; b.querySelectorAll('span')[0].textContent = d.ta; b.querySelector('em').textContent = `${d.c1.ten}, ${d.c2.ten}, ${d.tuyet.ten}`;
      if (k === cd.a) b.insertAdjacentHTML('beforeend', '<i class="ban">Bạn</i>'); if (k === cd.b) b.insertAdjacentHTML('beforeend', '<i class="dich">Địch</i>');
      b.onclick = () => { if (chonDich) cd.b = k; else cd.a = k; chonDich = !chonDich; ghi(); Am.phat('bam'); vongXem(); veThe(); };
      b.dataset.nv = k; o.append(b);
    }
    const n = $('bac'); n.innerHTML = '';
    for (const [k, v] of Object.entries(Dau.BAC)) { const b = document.createElement('button'); b.textContent = v.ten; b.setAttribute('aria-pressed', k === cd.bac); b.onclick = () => { cd.bac = k; ghi(); Am.phat('bam'); veThe(); }; n.append(b); }
    $('vao').textContent = chonDich ? 'Chọn đối thủ, hoặc vào trận' : 'Vào trận';
  }
  function veTheDong(t) {
    document.querySelectorAll('.the canvas').forEach(c => { const x = c.getContext('2d'), k = c.parentElement.dataset.nv, b = BO_HINH.nhan_vat[k].dong_tac.dung; x.clearRect(0, 0, 60, 124); x.drawImage(H[b.file], (Math.floor(t * b.fps) % b.so_khung) * 176 + 60, 4, 60, 124, 0, 0, 60, 124); });
  }
  function veCach() {
    const pc = document.body.classList.contains('may-tinh');
    const ds = [['kiem', 'Đánh', 'J', 'chạm liên tiếp ra chuỗi 3 đòn, nối được sang chiêu'], ['chuong', 'Hư chiêu', 'giữ J', 'giữ nút đánh, chậm nhưng phá thế đỡ'],
      ['do', 'Đỡ', 'K', 'địch loé xanh thì đỡ được, bấm lúc vạch vào ô vàng là đỡ hoàn mỹ'], ['ne', 'Né', 'L', 'địch loé đỏ thì phải né, mỗi lần tốn một vạch thể lực'],
      ['nhay', 'Nhảy', 'W', 'tránh chiêu dưới đất, đánh được trên không'], ['kiem-khi', 'Hai chiêu', 'U, I', 'tốn linh lực, hồi theo thời gian'],
      ['dot-mach', BI.ten, 'O', `đổi ${BI.mau} máu lấy đầy linh lực và đòn mạnh hơn ${BI.dai} giây`], ['van-kiem', 'Tuyệt kỹ', 'P', 'dùng khi thanh vàng đầy, đánh và chịu đòn đều tích'],
      ['hoa-tru', 'Vòng báo', '', 'vòng đỏ nét đứt không đỡ được, phải ra khỏi, xanh ngọc là của bạn'], ['hoa-long', 'Thiên kiếp', '', `sau ${Dau.GIO_KIEP} giây trời giáng sét vào vòng tím`]];
    $('bangcach').innerHTML = ds.map(([i, a, p, t]) => `<div><span class="bt" style="--i:${BTS.indexOf(i)}"></span><span><b>${a}</b>${pc && p ? ` <u>${p}</u>` : ''}: ${t}.</span></div>`).join('');
  }

  // ---- thanh máu
  const matCache = {};
  function chanDung(k) { if (!matCache[k]) { const [c, x] = vai(30, 30); x.drawImage(H[BO_HINH.nhan_vat[k].dong_tac.dung.file], 76, 25, 30, 30, 0, 0, 30, 30); matCache[k] = c; } return matCache[k]; }
  function thanhMau(f, phai) {
    const w = Math.min(200, Math.floor(VW / 2 - 84)), M = (x, ww) => phai ? VW - x - ww : x, y = 10, x0 = 42;
    const o = (x, yy, ww, h, m) => { g.fillStyle = m; g.fillRect(Math.round(M(x, ww)), yy, Math.round(ww), h); };
    o(6, 6, 34, 34, '#1a0c12'); o(7, 7, 32, 32, '#8a5a2a'); o(8, 8, 30, 30, f.phe ? '#4a1c22' : '#1f4743');
    g.save(); if (phai) { g.translate(VW - 8, 8); g.scale(-1, 1); } else g.translate(8, 8); g.drawImage(chanDung(f.k), 0, 0); g.restore();
    o(x0, y - 2, w + 4, 14, '#1a0c12'); o(x0 + 1, y - 1, w + 2, 12, '#8a5a2a'); o(x0 + 2, y, w, 10, '#2a121a');
    const T = TOI_DA.mau, p = v => Math.max(0, v) / T * w, neo = (yy, ww, h, m, W = w) => o(x0 + 2 + W - ww, yy, ww, h, m);   // neo vào phía đồng hồ, vơi dần về phía giữa
    neo(y, p(f.tre), 10, '#fff2d0'); neo(y, p(Math.min(T, f.mau + f.xam)), 10, '#7d4a4a');
    const thap = f.mau < 250, m = f.mau > 0 ? Math.max(1, p(f.mau)) : 0;
    neo(y, m, 10, thap ? '#d8343a' : f.phe ? '#c8452f' : '#3fae7a'); neo(y, m, 3, thap ? '#ff7a6a' : f.phe ? '#f0805a' : '#8fe8b4'); neo(y + 8, m, 2, thap ? '#8c1f26' : f.phe ? '#8c2a20' : '#22765a');
    o(x0, y + 13, w * .72 + 4, 6, '#1a0c12'); o(x0 + 2, y + 14, f.linh / 100 * w * .72, 4, '#4aa3e8'); o(x0 + 2, y + 14, f.linh / 100 * w * .72, 1, '#b8e4ff');
    for (const n of [f.d.c1.linh, f.d.c2.linh]) o(x0 + 2 + n / 100 * w * .72, y + 14, 1, 4, '#1a0c12');
    const day = f.tuyet >= 100;
    o(x0, y + 20, w * .5 + 4, 5, '#1a0c12'); o(x0 + 2, y + 21, f.tuyet / 100 * w * .5, 3, day && Math.floor(gioChay * 8) % 2 ? '#fff6c8' : '#ffb93c');
    if (f.thu < 99) { o(x0 + w * .72 + 8, y + 13, w * .28 - 6, 5, '#1a0c12'); o(x0 + w * .72 + 9, y + 14, f.thu / 100 * (w * .28 - 8), 3, f.thu < 35 ? '#ff6a5a' : '#d9c79a'); }
    viet(g, `${f.d.ten}`, phai ? VW - 40 : 40, y + 23, f.phe ? '#ffb0a0' : '#b8ffe0', { canh: phai ? 1 : 0 });
    if (f.tenChieu) viet(g, f.tenChieu.s, phai ? VW - 40 : 40, y + 37, f.d.sang, { canh: phai ? 1 : 0, a: kep(f.tenChieu.t * 4, 0, 1) });
    if (f.chuoi > 1 && f.chuoiT > 0) {
      const x = phai ? VW - 14 : 14;
      viet(g, `${f.chuoi} liên kích`, x, 72, '#ffd257', { canh: phai ? 1 : 0, co: 32, a: kep(f.chuoiT * 3, 0, 1) }); viet(g, `${f.chuoiST} sát thương`, x, 100, '#fff2d0', { canh: phai ? 1 : 0, a: kep(f.chuoiT * 3, 0, 1) });
    }
  }
  function veGiaoDien() {
    const c = canh, e = c ? kep(Math.min(c.t / .4, (3.7 - c.t) / .35), 0, 1) : 0;
    if (!c && !hienKet) {
      thanhMau(Dau.a, false); thanhMau(Dau.b, true); if (!Dau.ketThuc && !Dau.canhTuyet) veNhip();
      const con = Math.max(0, Math.ceil(Dau.GIO_KIEP - Dau.t));
      if (!Dau.tap) viet(g, Dau.kiep ? 'Thiên kiếp' : con, VW / 2, Dau.kiep ? 8 : 4, Dau.kiep ? '#d9c0ff' : con < 11 ? '#ff8a6a' : '#fff2d0', { canh: .5, co: Dau.kiep ? 16 : 32 });
      else viet(g, 'Tập chiêu', VW / 2, 8, '#ffcf6a', { canh: .5 });
      const k = Dau.canhTuyet;
      if (k) {                                             // dải tên tuyệt kỹ
        const u = kep(k.t / .14, 0, 1), y = VH - 74, p = k.f.phe; g.globalAlpha = .82; g.fillStyle = '#12060c'; g.fillRect(p ? VW - VW * u : 0, y, Math.round(VW * u), 38); g.globalAlpha = 1;
        g.fillStyle = k.f.d.mau; g.fillRect(p ? VW - VW * u : 0, y, Math.round(VW * u), 1); g.fillRect(p ? VW - VW * u : 0, y + 37, Math.round(VW * u), 1);
        viet(g, k.f.d.tuyet.ten, VW * (document.body.classList.contains('may-tinh') ? .5 : .46) + (1 - u) * (p ? 80 : -80), y - 1, k.f.d.sang, { canh: .5, co: 32 });
      }
      if (Dau.thongBao) viet(g, Dau.thongBao.s, VW / 2, 62, Dau.thongBao.mau, { canh: .5, co: 32, a: kep(Dau.thongBao.t * 2, 0, 1) });
    }
    if (c || hetGio > 0) {                                 // hai dải đen điện ảnh rút đi khi trao quyền điều khiển
      const h = Math.round(26 * (c ? kep(c.t / .3, 0, 1) : hetGio)); g.fillStyle = '#07030a'; g.fillRect(0, 0, VW, h); g.fillRect(0, VH - h, VW, h);
    }
    if (c) {
      if (c.t < 2.5) { viet(g, 'Sinh tử trạng đã ký.', VW / 2, VH - 24, '#fff2d0', { canh: .5, a: kep(Math.min(c.t * 3, (2.5 - c.t) * 4), 0, 1) }); }
      if (c.t > 2.7) { const u = kep((c.t - 2.7) / .12, 0, 1), im = H['chu-chien'], k = 1 + (1 - u) * 1.2, w = im.width * k, hh = im.height * k; g.globalAlpha = Math.min(u, e); g.drawImage(im, Math.round(VW / 2 - w / 2), Math.round(VH * .4 - hh / 2), Math.round(w), Math.round(hh)); g.globalAlpha = 1; }
    }
  }
  // thanh nhịp đỡ hoàn mỹ: vạch trắng chạy vào ô vàng thì bấm đỡ
  const NHIP_DAI = .6, nhip = { q: Infinity, ne: false, t: 0, chot: 0 };
  function veNhip() {
    const q = nhip.t > 0 ? nhip.chot : nhip.q; if (q > NHIP_DAI) return;
    const w = 96, x = Math.round(VW / 2 - w / 2), y = VH - (document.body.classList.contains('may-tinh') ? 62 : 28), v = Math.round(w * KHUNG_DO / NHIP_DAI), dung = q <= KHUNG_DO;
    g.fillStyle = '#1a0c12'; g.fillRect(x - 3, y - 3, w + 6, 14); g.fillStyle = '#8a5a2a'; g.fillRect(x - 2, y - 2, w + 4, 12); g.fillStyle = '#160d1a'; g.fillRect(x, y, w, 8);
    g.fillStyle = dung ? '#ffe27a' : '#d99a34'; g.fillRect(x + w - v, y, v, 8);
    g.fillStyle = '#ffffff'; g.fillRect(x + Math.round((1 - q / NHIP_DAI) * (w - 3)), y - 3, 3, 14);
    if (nhip.t > 0) viet(g, dung ? 'Đúng nhịp' : 'Hơi sớm', VW / 2, y - 20, dung ? '#ffe27a' : '#e8d0b8', { canh: .5, a: kep(nhip.t * 6, 0, 1) });
  }
  function capNut() {
    const f = Dau.a;
    for (const [k, b] of Object.entries(nutEl)) {
      const hoi = k === 'bi' ? f.hoi.bi / BI.hoi : k === 'c1' || k === 'c2' ? f.hoi[k] / f.d[k].hoi : k === 'ne' ? Math.max(0, 1 - f.suc) : k === 'tuyet' ? 1 - f.tuyet / 100 : 0;
      const h = hoi.toFixed(2); if (b._h !== h) { b._h = h; b.style.setProperty('--h', h); }
      const so = f.hoi[k] > 0 && k !== 'ne' ? Math.ceil(f.hoi[k]) : ''; if (b._so !== so) { b._so = so; const e = b.querySelector('em'); if (e) e.textContent = so; }
      if (k === 'ne') { const n = Math.floor(f.suc); if (b._suc !== n) { b._suc = n; b.querySelectorAll('.suc b').forEach((e, j) => e.classList.toggle('co', j < n)); } b.classList.toggle('goi', nhip.ne); }
      if (k === 'do') b.classList.toggle('goi', nhip.q <= KHUNG_DO);
      b.classList.toggle('thieu', !Dau.dungDuoc(f, k)); b.classList.toggle('day', k === 'tuyet' && f.tuyet >= 100);
    }
  }

  // ---- kết trận
  function ketTran() {
    const thang = Dau.ketThuc.thang === Dau.a, A = Dau.a; hienKet = 1;
    $('ketchu').src = `hinh/chieu/chu-${thang ? 'thang' : 'bai'}.png`; $('ketchu').alt = thang ? 'Thắng' : 'Bại';
    $('ketloi').textContent = thang ? `${Dau.b.d.ten} đã nằm lại trên Sinh Tử Đài.` : 'Đạo tâm chưa vững, luyện thêm rồi trở lại.';
    const s = Math.round(Dau.t); $('ketso').innerHTML = [['Thời gian', `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`], ['Liên kích dài nhất', A.chuoiMax], ['Đỡ hoàn mỹ', A.tk.do], ['Né đẹp', A.tk.ne]].map(([a, b]) => `<span>${a} <b>${b}</b></span>`).join('');
    Am.phat(thang ? 'thang' : 'khoaMau'); if (thang) { Map_.coVu(1); Am.phat('reo', 1.2); } mo('ket');
  }

  // ---- vòng lặp
  let cu = 0, du = 0, gioChay = 0;
  function mot(dt) {                                       // tiến dt giây thật
    gioChay += dt; hetGio = Math.max(0, hetGio - dt * 3);
    if (!(che === 'dau' && dangTam)) {
      Map_.buoc(dt);
      if (che === 'dau') {
        const a = Dau.a.vao; a.x = Dau.ketThuc ? 0 : kep(vao.can + vao.phai - vao.trai, -1, 1); a.do = vao.do; a.giu = vao.giu;
        if (canh) buocCanh(dt);
        du += dt * Dau.he(dt); let n = 0;
        while (du >= DT && n++ < 5) { if (canh) { Dau.a.vao.x = 0; const s = [Dau.a, Dau.b].map(f => f.st === 'nhay' ? [f.x, f.y, f.vy] : null); Dau.buoc(); [Dau.a, Dau.b].forEach((f, i) => { if (s[i]) { [f.x, f.y, f.vy] = s[i]; f.st = 'nhay'; f.vx = 0; } else if (Math.abs(f.x) >= BIEN - 1) f.x = f.phe ? 470 : -470; }); } else Dau.buoc(); du -= DT; }
        if (n > 5) du = 0;
        if (Dau.ketThuc && Dau.ketThuc.t > 2.1 && !hienKet) ketTran();
        nhip.q = canh || Dau.ketThuc ? Infinity : Dau.denLuc(); nhip.ne = !canh && !Dau.ketThuc && Dau.phaiNe(); nhip.t = Math.max(0, nhip.t - dt);
        capNut();
      }
    }
    const c = canh && canh.t < 1.6 ? 60 * (1 - canh.t / 1.6) ** 2 : 0, giua = che === 'dau' ? (kep(Dau.a.x, -BIEN, BIEN) + kep(Dau.b.x, -BIEN, BIEN)) / 2 : Math.sin(gioChay * .22) * 70;
    // cảm ứng: dời hình sang trái để cụm nút không che hai người
    const cham_ = che === 'dau' && !document.body.classList.contains('may-tinh'), han = Math.max(0, 430 - VW / 2);
    cam += (kep(canh ? c : giua + (cham_ ? VW * .07 : 0), -han, han + (cham_ && !canh ? 90 : 0)) - cam) * (1 - Math.exp(-dt * 7));
  }
  function ve() {
    const r = Dau.layRung(), rx = Math.round(rand(-r, r)), ry = Math.round(rand(-r, r) * .7);
    if (che === 'tua' || che === 'chon') { Map_.sau(q, cam, VW, gioChay, 0); Map_.dai(q, cam, VW, gioChay, 0); Map_.truoc(q, cam, VW, gioChay, 0, 0); if (che === 'chon') veTheDong(gioChay); }
    else Dau.ve(q, Math.round(cam), VW, gioChay);
    g.fillStyle = '#07030a'; g.fillRect(0, 0, VW, VH);
    // ống kính áp sát khi tung tuyệt kỹ và lúc phân sinh tử
    const kt = Dau.ketThuc, ct = Dau.canhTuyet; let z = 1, fx_ = VW / 2, fy = VH * .6;
    if (che === 'dau' && ct) { z = 1 + .35 * Math.sin(kep(ct.t / ct.dai, 0, 1) * Math.PI); fx_ = VW / 2 + ct.f.x - cam; fy = SAN - 60 - OY; }
    else if (che === 'dau' && kt && kt.t < .9) { z = 1 + .3 * kep(1 - kt.t / .9, 0, 1); fx_ = VW / 2 + kt.thua.x - cam; fy = SAN - 50 - OY; }
    if (z > 1.01) { const w = VW / z, h = VH / z; g.drawImage(tg, kep(fx_ - w / 2, 0, VW - w), OY + kep(fy - h / 2, 0, VH - h), w, h, rx, ry, VW, VH); } else g.drawImage(tg, 0, OY, VW, VH, rx, ry, VW, VH);
    if (che === 'dau') veGiaoDien();
  }
  function lap(ts) { const dt = Math.min(.05, (ts - cu) / 1000 || 0); cu = ts; if (!window.__dungLap) { mot(dt); ve(); } requestAnimationFrame(lap); }

  if (!camUng) document.body.classList.add('may-tinh');
  Promise.all([taiHinh(v => { document.querySelector('.thanh b').style.width = v * 100 + '%'; }), document.fonts.load('16px VT323', 'Đỡ')]).then(() => {
    vongXem(); che = 'tua'; mo('tua'); requestAnimationFrame(lap);
  }).catch(e => { document.querySelector('#tai p').textContent = e.message + '. Hãy tải lại trang.'; });

  // Cửa sổ để thử nghiệm: bước thời gian bằng tay
  window.SinhTuDai = { mot, ve, vaoTran, ketCanh, bam, tha, vao, cd, co, di, get canh() { return canh; }, get che() { return che; }, get VW() { return VW; } };
}
