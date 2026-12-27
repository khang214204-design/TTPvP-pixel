// Khung chính: màn hình, xoay ngang, điều khiển, cắt cảnh, thanh máu và vòng lặp.
{
  const $ = i => document.getElementById(i), san = $('san'), man = $('man'), g = man.getContext('2d', { alpha: false });
  const [tg, q] = vai(8, 8), [hud, hg] = vai(8, 8);       // thế giới vẽ ở tg, thanh máu và chữ ở hud với pixel to gấp đôi
  let VW = 960, VH = 540, HW = 480, HH = 270, tl = 2, ongNho = .8, ongTo = 1.34, xoay = false, rong = 0, cao = 0;
  // tầm nhìn: máy quay phóng trong khoảng [lùi hết, gần hết], tính trên màn cao 540 px. Xa: người cao khoảng 1/8 màn.
  const TAM_NHIN = { xa: { ten: 'Xa', ong: [.645, .72] }, vua: { ten: 'Vừa', ong: [.72, .98] }, gan: { ten: 'Gần', ong: [.8, 1.34] } };
  const camUng = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
  const luu = (() => { try { return JSON.parse(localStorage.getItem('sinhtudai') || '{}'); } catch { return {}; } })();
  const cd = Object.assign({ a: 'kiem-tong', b: 'nho-mon', pa: 'kiem-tong', pb: 'kiem-tong', bac: 'vua', tieng: true, rung: true, chop: true, xoay: true, tam: 'xa' }, luu);
  for (const [k, m] of [['a', 'kiem-tong'], ['b', 'nho-mon']]) { if (!HINH[cd[k]]) cd[k] = m; if (!PHAI[cd['p' + k]]) cd['p' + k] = 'kiem-tong'; } if (!Dau.BAC[cd.bac]) cd.bac = 'vua'; if (!TAM_NHIN[cd.tam]) cd.tam = 'xa';
  const ghi = () => { try { localStorage.setItem('sinhtudai', JSON.stringify(cd)); } catch { /* trình duyệt chặn lưu thì thôi */ } };
  Dau.it.rung = cd.rung; Dau.it.chop = cd.chop; Am.dat(cd.tieng);

  // ---- cỡ màn: cầm dọc thì xoay cả sân 90 độ để chơi ngang
  function co() {
    const w = innerWidth, h = innerHeight; if (!w || !h) return;
    xoay = cd.xoay && camUng && h > w * 1.05;
    rong = xoay ? h : w; cao = xoay ? w : h;
    san.style.width = rong + 'px'; san.style.height = cao + 'px';
    san.style.transform = xoay ? `translateX(${w}px) rotate(90deg)` : '';
    san.style.setProperty('--u', Math.min(cao, rong * .62) / 100 + 'px');
    // màn chơi cao khoảng 440 tới 620 px; ưu tiên phóng số nguyên lần để pixel vuông đều
    const dpr = devicePixelRatio || 1, dH = cao * dpr;
    let s = Math.max(1, Math.round(dH / 530)); if (dH / s > 640 || dH / s < 440) s = dH / 520;
    VH = Math.round(dH / s); VW = Math.round(rong * dpr / s);
    if (VW < 720) { const k = 720 / VW; VW = 720; VH = Math.min(640, Math.round(VH * k)); }
    if (VW > 1280) VW = 1280;
    HW = Math.ceil(VW / 2); HH = Math.ceil(VH / 2);
    tl = kep(Math.round(s), 2, 3);                         // vẽ to hơn thế giới để máy quay kéo gần, lùi xa mà nét vẫn gọn
    const [o0, o1] = TAM_NHIN[cd.tam].ong; ongNho = Math.max(o0 * VH / 540, VW / 2100, VH / 880); ongTo = Math.max(ongNho, o1 * VH / 540);   // lùi hết cỡ vẫn nằm trong hình nền
    tg.width = VW / ongNho + 8; tg.height = VH / ongNho + 8; hud.width = HW; hud.height = HH; man.width = VW * tl; man.height = VH * tl;
    g.imageSmoothingEnabled = q.imageSmoothingEnabled = hg.imageSmoothingEnabled = false;
    man.style.objectFit = 'contain'; man.style.imageRendering = 'auto';
  }
  addEventListener('resize', co); addEventListener('orientationchange', () => setTimeout(co, 200)); co();

  // ---- trạng thái
  let che = 'tai', truocCach = 'tua', dangTam = false, canh = null, cam = 0, camY = 0, ong = 1, sat = 0, hienKet = 0, hetGio = 0;
  const vao = { trai: 0, phai: 0, len: 0, xuong: 0, can: 0, canZ: 0, do: false, giu: false };
  const DS_LOP = ['tai', 'tua', 'chon', 'cach', 'dat', 'nghi', 'ket'];
  function mo(ten) {
    DS_LOP.forEach(l => { $(l).hidden = l !== ten; });
    const choi = che === 'dau' && !ten;
    $('cham').hidden = !choi; $('dung').hidden = !choi; $('bunhin').hidden = !(choi && Dau.tap);
    if (choi) thaHet();
  }
  function thaHet() { Object.assign(vao, { trai: 0, phai: 0, len: 0, xuong: 0, can: 0, canZ: 0, do: false, giu: false }); ngam = null; Dau.nhamXem = null; $('huy').hidden = true; document.querySelectorAll('.n.bam').forEach(e => e.classList.remove('bam')); datCan(0, 0); }

  function vaoTran(tap) {
    Dau.batDau({ a: cd.a, b: cd.b, pa: cd.pa, pb: cd.pb, bac: cd.bac, tap });
    che = 'dau'; dangTam = false; hienKet = 0; tap ? canh = null : canh = { t: 0 }; cam = 0; camY = tap ? 0 : -290; ong = 1; sat = 0;
    if (tap) { Dau.tha(); $('bunhin').textContent = KIEU_TAP[0]; }
    dungNut(); mo(null);
    if (canh) { $('cham').hidden = true; $('dung').hidden = true; Am.phat('chuong'); for (const [f, d] of [[Dau.a, -1], [Dau.b, 1]]) { f.x = d * 560; f.z = -330; } }
  }
  const KIEU_TAP = ['Bù nhìn: đứng yên', 'Bù nhìn: đỡ đòn', 'Bù nhìn: đánh lại'];
  $('bunhin').onclick = () => { Dau.tap.kieu = (Dau.tap.kieu + 1) % 3; $('bunhin').textContent = KIEU_TAP[Dau.tap.kieu]; Am.phat('bam'); };

  function vongXem() { Dau.batDau({ a: cd.a, b: cd.b, pa: cd.pa, pb: cd.pb, bac: 'vua', xem: true }); Dau.a.x = -96; Dau.b.x = 96; }

  // ---- cắt cảnh mở trận, liền mạch sang điều khiển
  function buocCanh(dt) {
    const c = canh, A = Dau.a, B = Dau.b; const cu = c.t; c.t += dt;
    const toi = m => cu < m && c.t >= m;
    for (const [f, d, m] of [[A, -1, 1.1], [B, 1, 1.6]]) {    // hai bên từ khán đài tung người nhảy lên đài
      const u = kep((c.t - m) / .75, 0, 1);
      if (u > 0 && u < 1) { f.x = d * (560 - 450 * u); f.z = -330 + 330 * u; f.h = Math.sin(u * Math.PI) * 150 + 1; f.st = 'ne'; f.t = .1; f.vh = 0; f.goc = Math.atan2(330, -d * 450); }
      else if (toi(m + .75)) { f.x = d * 110; f.z = 0; f.h = 0; f.vh = f.vx = f.vz = 0; f.st = 'dung'; f.t = 0; f.goc = d < 0 ? 0 : Math.PI; f.bong.length = 0; Dau.bui(f, 16); Am.phat('dat'); Map_.coVu(.5); }
      else if (u >= 1) f.h = 0;
    }
    if (toi(2.5)) { for (let i = 0; i < 6; i++) Map_.chopKetGioi(i * 1.047, 1.4); Map_.sang(1); Am.phat('ketGioi'); }
    if (toi(2.75)) { Am.phat('trong'); Am.phat('trong', .16); Am.phat('trong', .42); Am.phat('reo', 1); Map_.coVu(1); }
    if (c.t > 3.7) ketCanh();
  }
  function ketCanh() {
    if (!canh) return;
    const A = Dau.a, B = Dau.b;
    if (canh.t < 2.3) for (const [f, x] of [[A, -110], [B, 110]]) Object.assign(f, { x, z: 0, h: 0, vx: 0, vz: 0, vh: 0, st: 'dung', t: 0, goc: x < 0 ? 0 : Math.PI });
    canh = null; Dau.tha(); $('cham').hidden = false; $('dung').hidden = false; thaHet(); hetGio = 1;
  }

  // ---- nút bấm
  const BTS = ['kiem', 'hu-chieu', 'do', 'ne', 'tram-nguyet', 'hoi-phong', 'kiem-quang', 'van-kiem', 'dot-mach', 'vong-dat', 'thien-kiep'], NHAM = ['c1', 'c2', 'c3', 'tuyet'];
  document.documentElement.style.setProperty('--sobt', BTS.length);
  let nutEl = {};
  function dungNut() {
    const d = PHAI[cd.pa], pc = document.body.classList.contains('may-tinh');
    // [phím, x từ phải, y từ dưới, cỡ, biểu tượng, chữ trên bàn phím]; đơn vị là 1% chiều cao sân
    // Màn cảm ứng: Đánh ở góc, Né và Đỡ ôm sát, bốn chiêu thành một cung vòng ngoài; Đốt Mạch nhỏ, nằm riêng sát mép
    const ds = pc ? [['danh', 97, 9, 13, d.danh, 'J'], ['do', 82.5, 9, 13, 'do', 'K'], ['ne', 68, 9, 13, 'ne', 'L'], ['c1', 53.5, 9, 12, d.c1.bt, 'U'], ['c2', 40.5, 9, 12, d.c2.bt, 'I'], ['c3', 27.5, 9, 12, d.c3.bt, 'O'], ['tuyet', 13, 9, 14, d.tuyet.bt, 'P'], ['bi', -4, 9, 10, 'dot-mach', 'H']]
      : [['danh', 20.5, 18.5, 23, d.danh], ['ne', 44, 19, 15.5, 'ne'], ['do', 34.5, 38, 15.5, 'do'], ['c1', 61, 18.5, 13.4, d.c1.bt], ['c2', 57.5, 35, 13.4, d.c2.bt], ['c3', 48.5, 49.5, 13.4, d.c3.bt], ['tuyet', 32, 58, 15, d.tuyet.bt], ['bi', 11.5, 47, 11, 'dot-mach']];
    const VIEN = { danh: '#f0c25a', do: '#7fe0bd', ne: '#7db8f5', bi: '#e0555a', tuyet: '#ff9a5c' };
    $('nut').innerHTML = ''; nutEl = {};
    for (const [k, x, y, s, bt, phim] of ds) {
      const b = document.createElement('button'); b.className = k === 'ne' || k === 'do' ? 'n to' : 'n'; b.tabIndex = -1;
      b.setAttribute('aria-label', { danh: 'Đánh', do: 'Đỡ', ne: 'Né', bi: BI.ten }[k] || d[k].ten);
      b.style.cssText = `--x:${pc ? x + 6 + (rong / (Math.min(cao, rong * .62) / 100) - 100) / 2 : x};--y:${y};--s:${s};--c:${VIEN[k] || '#8fa9dc'}`;
      const i = document.createElement('span'); i.className = 'bt'; i.style.setProperty('--i', BTS.indexOf(bt)); b.append(i);
      if (k in Dau.a.hoi && k !== 'ne') b.append(document.createElement('em'));       // số giây còn chờ
      if (k === 'ne') b.insertAdjacentHTML('beforeend', '<i class="suc"><b></b><b></b><b></b></i>');
      if (phim) { const t = document.createElement('small'); t.textContent = phim; b.append(t); }
      b.addEventListener('pointerdown', e => {
        e.preventDefault(); b.setPointerCapture?.(e.pointerId); Am.mo(); b.classList.add('bam');
        if (NHAM.includes(k) && !canh) { if (che === 'dau' && !dangTam && !Dau.ketThuc) ngam = { k, id: e.pointerId, goc: diem(e), keo: null }; } else bam(k);
      });
      b.addEventListener('pointermove', e => { if (ngam && ngam.id === e.pointerId) keoNham(e); });
      const nha = e => { b.classList.remove('bam'); if (ngam && ngam.id === e.pointerId) thaNham(e.type === 'pointerup'); else tha(k); };
      b.addEventListener('pointerup', nha); b.addEventListener('pointercancel', nha); b.addEventListener('lostpointercapture', nha);
      $('nut').append(b); nutEl[k] = b;
    }
  }
  // chiêu: chạm là tự nhắm vào địch; giữ rồi kéo thì hiện hình trên sàn, thả tay là ra chiêu, kéo vào dấu X là huỷ
  let ngam = null, chuot = null;
  function keoNham(e) {
    const [x, y] = diem(e), dx = x - ngam.goc[0], dy = y - ngam.goc[1], l = Math.hypot(dx, dy), u = Math.min(cao, rong * .62) / 100;
    if (l > u * 4) ngam.keo = { goc: Math.atan2(dy / K, dx), xa: Math.min(1, l / (u * 26)) * 340 };
    if (!ngam.keo) return;
    const r = $('huy').getBoundingClientRect(); ngam.huy = e.clientX > r.left - 8 && e.clientX < r.right + 8 && e.clientY > r.top - 8 && e.clientY < r.bottom + 8;
    $('huy').hidden = false; $('huy').classList.toggle('bam', ngam.huy); Dau.nhamXem = { h: Dau.a.d[ngam.k].nham, ...ngam.keo, huy: ngam.huy };
  }
  function thaNham(that) { const n = ngam; ngam = null; Dau.nhamXem = null; $('huy').hidden = true; if (that && !n.huy) bam(n.k, n.keo); }
  function bam(k, nham) {
    if (canh) return ketCanh();
    if (che !== 'dau' || dangTam || Dau.ketThuc) return;
    if (k === 'do') { if (nhip.q < NHIP_DAI) Object.assign(nhip, { chot: nhip.q, t: .4 }); return void (vao.do = true); }
    if (k === 'danh') vao.giu = true;
    if (!nham && chuot && NHAM.includes(k)) { const dx = chuot[0] - Dau.a.x, dz = chuot[1] - Dau.a.z; nham = { goc: Math.atan2(dz, dx), xa: Math.min(340, Math.hypot(dx, dz)) }; }
    Dau.nhan(Dau.a, k, nham);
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
    datCan(dx, dy); const m = Math.hypot(dx, dy) / R; vao.can = m < .24 ? 0 : dx / R * 1.3; vao.canZ = m < .24 ? 0 : dy / R * 1.3;
  });
  const nhaCan = e => { if (e.pointerId !== canId) return; canId = null; vao.can = vao.canZ = 0; datCan(0, 0); const c = $('can'); c.style.left = c.style.bottom = ''; };
  san.addEventListener('pointerup', nhaCan); san.addEventListener('pointercancel', nhaCan);
  addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

  const PHIM = { KeyJ: 'danh', KeyK: 'do', KeyL: 'ne', KeyU: 'c1', KeyI: 'c2', KeyO: 'c3', KeyP: 'tuyet', KeyH: 'bi', Space: 'ne', KeyQ: 'c1', KeyE: 'c2', KeyR: 'c3', KeyF: 'tuyet', KeyC: 'bi' };
  const DI = { KeyA: 'trai', ArrowLeft: 'trai', KeyD: 'phai', ArrowRight: 'phai', KeyW: 'len', ArrowUp: 'len', KeyS: 'xuong', ArrowDown: 'xuong' };
  // chuột trên máy tính: trỏ để nhắm chiêu, trái đánh, phải đỡ
  const viTri = e => { const [x, y] = diem(e), k = Math.min(rong / VW, cao / VH) * ong; return [(x - rong / 2) / k + cam, ((y - cao / 2) / k + camY) / K]; };
  san.addEventListener('mousemove', e => { if (document.body.classList.contains('may-tinh') && (e.movementX || e.movementY)) chuot = viTri(e); });
  san.addEventListener('mousedown', e => { if (che !== 'dau' || canh || !document.body.classList.contains('may-tinh') || e.target.closest('button')) return; e.preventDefault(); chuot = viTri(e); bam(e.button === 2 ? 'do' : 'danh'); });
  addEventListener('mouseup', e => { if (document.body.classList.contains('may-tinh')) tha(e.button === 2 ? 'do' : 'danh'); });
  addEventListener('keydown', e => {
    if (e.repeat || e.ctrlKey || e.metaKey) return; Am.mo();
    if (!document.body.classList.contains('may-tinh') && (PHIM[e.code] || DI[e.code])) { document.body.classList.add('may-tinh'); if (che === 'dau') dungNut(); }
    if (e.code === 'Escape') { if (che === 'dau' && !Dau.ketThuc) dangTam ? di('tiep') : tam(); return; }
    if (che !== 'dau' || dangTam) return;
    if (canh) { e.preventDefault(); return ketCanh(); }
    if (DI[e.code]) vao[DI[e.code]] = 1;
    else if (PHIM[e.code]) { if ('JKLUIOPH'.includes(e.code.slice(3))) chuot = null; bam(PHIM[e.code]); nutEl[PHIM[e.code]]?.classList.add('bam'); } else return;
    if (!Dau.ketThuc) e.preventDefault();
  });
  addEventListener('keyup', e => {
    if (DI[e.code]) vao[DI[e.code]] = 0;
    else if (PHIM[e.code]) { tha(PHIM[e.code]); nutEl[PHIM[e.code]]?.classList.remove('bam'); }
  });
  addEventListener('blur', () => { thaHet(); if (che === 'dau' && !dangTam && !canh && !Dau.ketThuc) tam(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && che === 'dau' && !dangTam && !Dau.ketThuc && !canh) tam(); });

  // ---- thực đơn
  function tam() { dangTam = true; mo('nghi'); }
  $('dung').onclick = () => { Am.phat('bam'); tam(); };
  function nhanBat() {
    document.querySelectorAll('[data-bat]').forEach(b => { const k = b.dataset.bat; b.textContent = { tieng: 'Tiếng', rung: 'Rung màn hình', chop: 'Chớp sáng', xoay: 'Tự xoay ngang' }[k] + ': ' + (cd[k] ? 'bật' : 'tắt'); b.hidden = k === 'xoay' && !camUng; });
    const o = $('tamnhin'); o.innerHTML = '';
    for (const [k, v] of Object.entries(TAM_NHIN)) { const b = document.createElement('button'); b.textContent = v.ten; b.setAttribute('aria-pressed', k === cd.tam); b.onclick = () => { cd.tam = k; ghi(); co(); nhanBat(); Am.phat('bam'); }; o.append(b); }
  }
  function di(d) {
    if (d === 'chon') { che = 'chon'; dangTam = false; canh = null; vongXem(); veThe(); mo('chon'); }
    if (d === 'tua') { che = 'tua'; mo('tua'); }
    if (d === 'tap') vaoTran(true);
    if (d === 'cach') { truocCach = che === 'dau' ? 'nghi' : 'tua'; veCach(); mo('cach'); }
    if (d === 'dat') { truocCach = che === 'dau' ? 'nghi' : 'tua'; nhanBat(); mo('dat'); }
    if (d === 'truoc') { if (truocCach === 'nghi') tam(); else di('tua'); }
    if (d === 'tiep') { dangTam = false; mo(null); }
    if (d === 'lai') vaoTran(!!Dau.tap);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; Am.mo();
    if (b.dataset.di) { Am.phat('bam'); di(b.dataset.di); }
    if (b.dataset.bat) { const k = b.dataset.bat; cd[k] = !cd[k]; ghi(); if (k === 'tieng') Am.dat(cd.tieng); if (k === 'rung') Dau.it.rung = cd.rung; if (k === 'chop') Dau.it.chop = cd.chop; if (k === 'xoay') co(); nhanBat(); Am.phat('bam'); }
  });
  $('vao').onclick = () => vaoTran(false);

  function veThe() {
    const d = PHAI[cd.pa], ten = Object.keys(HINH);
    for (const b of document.querySelectorAll('.nguoi')) {
      const k = b.dataset.ai; b.querySelector('b').textContent = 'Đổi hình';
      b.onclick = () => { cd[k] = ten[(ten.indexOf(cd[k]) + 1) % ten.length]; ghi(); Am.phat('bam'); vongXem(); veThe(); };
    }
    const nut = (o, ds, dang, bam) => { o.innerHTML = ''; for (const [k, s, khoa] of ds) { const b = document.createElement('button'); b.textContent = s; b.disabled = !!khoa; b.setAttribute('aria-pressed', k === dang); b.onclick = () => { bam(k); ghi(); Am.phat('bam'); veThe(); }; o.append(b); } };
    nut($('dsphai'), [...Object.entries(PHAI).map(([k, v]) => [k, v.ten]), ...PHAI_SAU.map(s => [s, s + ' (sắp làm)', 1])], cd.pa, k => { cd.pa = k; vongXem(); });
    nut($('bac'), Object.entries(Dau.BAC).map(([k, v]) => [k, v.ten]), cd.bac, k => { cd.bac = k; });
    $('phaita').textContent = d.ta;
    $('dschieu').innerHTML = [...['c1', 'c2', 'c3', 'tuyet'].map(k => d[k]), { bt: 'kiem', ...d.noiTai }].map(c => `<div><span class="bt" style="--i:${BTS.indexOf(c.bt)}"></span><span><b>${c.ten}</b>: ${c.ta}.</span></div>`).join('');
  }
  function veTheDong(t) {
    document.querySelectorAll('.nguoi canvas').forEach(c => { const x = c.getContext('2d'), k = cd[c.parentElement.dataset.ai], b = BO_HINH.nhan_vat[k].dong_tac.dung; x.clearRect(0, 0, 60, 124); Dau.veDang(x, k, 'dung', Math.floor(t * b.fps) % b.so_khung, Math.PI / 2, 30, 116); });
  }
  function veCach() {
    const pc = document.body.classList.contains('may-tinh'), d = PHAI[cd.pa];
    const ds = [['kiem', 'Đánh', 'J hoặc chuột trái', 'chạm liên tiếp ra chuỗi 3 đòn, tự quay về phía địch'], ['hu-chieu', 'Hư chiêu', 'giữ', 'giữ nút đánh, viền tím, chậm nhưng phá thế đỡ'],
      ['do', 'Đỡ', 'K hoặc chuột phải', 'địch viền màu hệ là đánh thật, đỡ được; bấm lúc vạch vào ô vàng là đỡ hoàn mỹ'], ['ne', 'Né', 'L hoặc Space', 'địch viền tím là hư chiêu, hãy né hoặc đánh ngắt; mỗi lần né tốn một vạch thể lực'],
      ['tram-nguyet', 'Ba chiêu', 'U I O hoặc Q E R', pc ? 'trỏ chuột để nhắm, tốn linh lực' : 'chạm là tự nhắm, giữ rồi kéo để tự chọn hướng'], ['van-kiem', 'Tuyệt kỹ', 'P hoặc F', 'dùng khi thanh vàng đầy, đánh và chịu đòn đều tích'],
      ['kiem', d.noiTai.ten, '', d.noiTai.ta + ', hiện thành kiếm nhỏ sau vai'],
      ['dot-mach', BI.ten, 'H hoặc C', `đổi ${BI.mau} máu lấy đầy linh lực và đòn mạnh hơn ${BI.dai} giây`], ['vong-dat', 'Hình trên sàn', '', 'đỏ viền đứt là của địch, xanh ngọc viền liền là của bạn, đầy màu là đòn nổ'],
      ['thien-kiep', 'Thiên kiếp', '', `sau ${Dau.GIO_KIEP} giây sét đánh ngoài vòng tím, vòng thu nhỏ dần`]];
    $('bangcach').innerHTML = ds.map(([i, a, p, t]) => `<div><span class="bt" style="--i:${BTS.indexOf(i)}"></span><span><b>${a}</b>${pc && p ? ` <u>${p}</u>` : ''}: ${t}.</span></div>`).join('');
  }

  // ---- thanh máu
  const matCache = {};
  function chanDung(k) { if (!matCache[k]) { const [c, x] = vai(30, 30), n = BO_HINH.nhan_vat[k]; x.drawImage(H[n.dong_tac.dung.huong.xuong.file], n.mat[0] - 15, n.mat[1] - 17, 30, 30, 0, 0, 30, 30); matCache[k] = c; } return matCache[k]; }
  function thanhMau(f, phai) {
    const w = Math.min(200, Math.floor(HW / 2 - 84)), M = (x, ww) => phai ? HW - x - ww : x, y = 10, x0 = 42;
    const o = (x, yy, ww, h, m) => { hg.fillStyle = m; hg.fillRect(Math.round(M(x, ww)), yy, Math.round(ww), h); };
    o(6, 6, 34, 34, '#1a0c12'); o(7, 7, 32, 32, '#8a5a2a'); o(8, 8, 30, 30, f.phe ? '#4a1c22' : '#1f4743');
    hg.save(); if (phai) { hg.translate(HW - 8, 8); hg.scale(-1, 1); } else hg.translate(8, 8); hg.drawImage(chanDung(f.k), 0, 0); hg.restore();
    o(x0, y - 2, w + 4, 14, '#1a0c12'); o(x0 + 1, y - 1, w + 2, 12, '#8a5a2a'); o(x0 + 2, y, w, 10, '#2a121a');
    const T = TOI_DA.mau, p = v => Math.max(0, v) / T * w, neo = (yy, ww, h, m, W = w) => o(x0 + 2 + W - ww, yy, ww, h, m);   // neo vào phía đồng hồ, vơi dần về phía giữa
    neo(y, p(f.tre), 10, '#fff2d0'); neo(y, p(Math.min(T, f.mau + f.xam)), 10, '#7d4a4a');
    const thap = f.mau < 250, m = f.mau > 0 ? Math.max(1, p(f.mau)) : 0;
    neo(y, m, 10, thap ? '#d8343a' : f.phe ? '#c8452f' : '#3fae7a'); neo(y, m, 3, thap ? '#ff7a6a' : f.phe ? '#f0805a' : '#8fe8b4'); neo(y + 8, m, 2, thap ? '#8c1f26' : f.phe ? '#8c2a20' : '#22765a');
    o(x0, y + 13, w * .72 + 4, 6, '#1a0c12'); o(x0 + 2, y + 14, f.linh / 100 * w * .72, 4, '#4aa3e8'); o(x0 + 2, y + 14, f.linh / 100 * w * .72, 1, '#b8e4ff');
    for (const n of new Set([f.d.c1.linh, f.d.c2.linh, f.d.c3.linh])) o(x0 + 2 + n / 100 * w * .72, y + 14, 1, 4, '#1a0c12');
    if (f.d.noiTai) for (let i = 0; i < f.d.noiTai.toiDa; i++) { o(x0 + w * .5 + 9 + i * 11, y + 20, 9, 5, '#1a0c12'); o(x0 + w * .5 + 10 + i * 11, y + 21, 7, 3, i < f.y ? '#d6eeff' : '#3a4460'); }   // số tầng nội tại
    const day = f.tuyet >= 100;
    o(x0, y + 20, w * .5 + 4, 5, '#1a0c12'); o(x0 + 2, y + 21, f.tuyet / 100 * w * .5, 3, day && Math.floor(gioChay * 8) % 2 ? '#fff6c8' : '#ffb93c');
    if (f.thu < 99) { o(x0 + w * .72 + 8, y + 13, w * .28 - 6, 5, '#1a0c12'); o(x0 + w * .72 + 9, y + 14, f.thu / 100 * (w * .28 - 8), 3, f.thu < 35 ? '#ff6a5a' : '#d9c79a'); }
    viet(hg, `${f.d.ten}`, phai ? HW - 40 : 40, y + 23, f.phe ? '#ffb0a0' : '#b8ffe0', { canh: phai ? 1 : 0 });
    if (f.tenChieu) viet(hg, f.tenChieu.s, phai ? HW - 40 : 40, y + 37, f.d.sang, { canh: phai ? 1 : 0, a: kep(f.tenChieu.t * 4, 0, 1) });
    if (f.chuoi > 1 && f.chuoiT > 0) {
      const x = phai ? HW - 14 : 14;
      viet(hg, `${f.chuoi} liên kích`, x, 72, '#ffd257', { canh: phai ? 1 : 0, co: 32, a: kep(f.chuoiT * 3, 0, 1) }); viet(hg, `${f.chuoiST} sát thương`, x, 100, '#fff2d0', { canh: phai ? 1 : 0, a: kep(f.chuoiT * 3, 0, 1) });
    }
  }
  function veGiaoDien() {
    const c = canh, e = c ? kep(Math.min(c.t / .4, (3.7 - c.t) / .35), 0, 1) : 0;
    if (!c && !hienKet) {
      thanhMau(Dau.a, false); thanhMau(Dau.b, true); if (!Dau.ketThuc && !Dau.canhTuyet) veNhip();
      const con = Math.max(0, Math.ceil(Dau.GIO_KIEP - Dau.t));
      if (!Dau.tap) viet(hg, Dau.kiep ? 'Thiên kiếp' : con, HW / 2, Dau.kiep ? 8 : 4, Dau.kiep ? '#d9c0ff' : con < 11 ? '#ff8a6a' : '#fff2d0', { canh: .5, co: Dau.kiep ? 16 : 32 });
      else viet(hg, 'Tập chiêu', HW / 2, 8, '#ffcf6a', { canh: .5 });
      const k = Dau.canhTuyet;
      if (k) {                                             // dải tên tuyệt kỹ
        const u = kep(k.t / .14, 0, 1), y = HH - (document.body.classList.contains('may-tinh') ? 96 : 74), p = k.f.phe; hg.globalAlpha = .82; hg.fillStyle = '#12060c'; hg.fillRect(p ? HW - HW * u : 0, y, Math.round(HW * u), 38); hg.globalAlpha = 1;
        hg.fillStyle = k.f.d.mau; hg.fillRect(p ? HW - HW * u : 0, y, Math.round(HW * u), 1); hg.fillRect(p ? HW - HW * u : 0, y + 37, Math.round(HW * u), 1);
        viet(hg, k.f.d.tuyet.ten, HW * (document.body.classList.contains('may-tinh') ? .5 : .46) + (1 - u) * (p ? 80 : -80), y - 1, k.f.d.sang, { canh: .5, co: 32 });
      }
      if (Dau.thongBao) viet(hg, Dau.thongBao.s, HW / 2, 62, Dau.thongBao.mau, { canh: .5, co: 32, a: kep(Dau.thongBao.t * 2, 0, 1) });
    }
    if (c || hetGio > 0) {                                 // hai dải đen điện ảnh rút đi khi trao quyền điều khiển
      const h = Math.round(26 * (c ? kep(c.t / .3, 0, 1) : hetGio)); hg.fillStyle = '#07030a'; hg.fillRect(0, 0, HW, h); hg.fillRect(0, HH - h, HW, h);
    }
    if (c) {
      if (c.t < 2.5) { viet(hg, 'Sinh tử trạng đã ký.', HW / 2, HH - 24, '#fff2d0', { canh: .5, a: kep(Math.min(c.t * 3, (2.5 - c.t) * 4), 0, 1) }); }
      if (c.t > 2.7) { const u = kep((c.t - 2.7) / .12, 0, 1), im = H['chu-chien'], k = 1 + (1 - u) * 1.2, w = im.width * k, hh = im.height * k; hg.globalAlpha = Math.min(u, e); hg.drawImage(im, Math.round(HW / 2 - w / 2), Math.round(HH * .4 - hh / 2), Math.round(w), Math.round(hh)); hg.globalAlpha = 1; }
    }
  }
  // thanh nhịp đỡ hoàn mỹ: vạch trắng chạy vào ô vàng thì bấm đỡ
  const NHIP_DAI = .6, nhip = { q: Infinity, ne: false, t: 0, chot: 0 };
  function veNhip() {                                      // nằm trên đầu người chơi
    const q = nhip.t > 0 ? nhip.chot : nhip.q; if (q > NHIP_DAI) return;
    const w = 64, X = Math.round(kep((Dau.a.x - cam) * ong / 2 + HW / 2, 40, HW - 40)), x = X - w / 2, y = Math.round(kep(((Dau.a.z * K - camY - 128) * ong) / 2 + HH / 2, 44, HH - 20)), v = Math.round(w * KHUNG_DO / NHIP_DAI), dung = q <= KHUNG_DO;
    hg.fillStyle = '#1a0c12'; hg.fillRect(x - 2, y - 2, w + 4, 9); hg.fillStyle = '#4a3a4a'; hg.fillRect(x - 1, y - 1, w + 2, 7); hg.fillStyle = '#160d1a'; hg.fillRect(x, y, w, 5);
    hg.fillStyle = dung ? '#ffe27a' : '#d99a34'; hg.fillRect(x + w - v, y, v, 5);
    hg.fillStyle = '#ffffff'; hg.fillRect(x + Math.round((1 - q / NHIP_DAI) * (w - 2)), y - 2, 2, 9);
    if (nhip.t > 0) viet(hg, dung ? 'Đúng nhịp' : 'Hơi sớm', X, y - 20, dung ? '#ffe27a' : '#e8d0b8', { canh: .5, a: kep(nhip.t * 6, 0, 1) });
  }
  function capNut() {
    const f = Dau.a;
    for (const [k, b] of Object.entries(nutEl)) {
      const hoi = k === 'bi' ? f.hoi.bi / BI.hoi : f.d[k] && f.d[k].hoi ? f.hoi[k] / f.d[k].hoi : k === 'ne' ? Math.max(0, 1 - f.suc) : k === 'tuyet' ? 1 - f.tuyet / 100 : 0;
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
    $('ketloi').textContent = thang ? 'Đối thủ đã nằm lại trên Sinh Tử Đài.' : 'Đạo tâm chưa vững, luyện thêm rồi trở lại.';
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
        const a = Dau.a.vao; let x = vao.can + vao.phai - vao.trai, z = vao.canZ + vao.xuong - vao.len; const l = Math.max(1, Math.hypot(x, z)); a.x = Dau.ketThuc ? 0 : x / l; a.z = Dau.ketThuc ? 0 : z / l; a.do = vao.do; a.giu = vao.giu;
        if (canh) buocCanh(dt);
        du += dt * Dau.he(dt); let n = 0;
        while (du >= DT && n++ < 5) {
          if (canh) { const giu = [Dau.a, Dau.b].map(f => ({ x: f.x, z: f.z, h: f.h, st: f.st, t: f.st === 'ne' ? .1 : f.t + DT, goc: f.goc, vx: 0, vz: 0, vh: 0 })); Dau.buoc(); [Dau.a, Dau.b].forEach((f, i) => { Object.assign(f, giu[i]); f.bong.length = 0; }); }
          else Dau.buoc();
          du -= DT;
        }
        if (n > 5) du = 0;
        if (Dau.ketThuc && Dau.ketThuc.t > 2.1 && !hienKet) ketTran();
        nhip.q = canh || Dau.ketThuc ? Infinity : Dau.denLuc(); nhip.ne = !canh && !Dau.ketThuc && Dau.phaiNe(); nhip.t = Math.max(0, nhip.t - dt);
        capNut();
      }
    }
    // máy quay ôm cả hai người: áp sát thì lại gần, tách xa thì lùi ra; màn cảm ứng thì dời sang trái để cụm nút không che
    { const A = Dau.a, B = Dau.b; let m = 1;
      if (che === 'dau' && !canh) {
        const dx = Math.abs(A.x - B.x), dy = Math.abs(A.z - B.z) * K;
        m = kep(Math.min(ongTo * (1 - (Math.hypot(dx, dy * 1.9) - 90) / 1200), VW * .64 / (dx + 130), VH * .66 / (dy + 150)), ongNho, ongTo);
      }
      ong += (m - ong) * (1 - Math.exp(-dt * (m < ong ? 4.5 : 2.2)));   // lùi nhanh để không ai lọt khung, lại gần thì từ tốn
      ong = Math.max(ong, ongNho);                         // vừa đổi tầm nhìn thì không lùi quá khung vẽ
      sat += ((che === 'dau' && !canh && Dau.satOng ? 1 : 0) - sat) * (1 - Math.exp(-dt * (Dau.satOng ? 16 : 5)));
    }
    const e = document.body.classList.contains('may-tinh'), dau = che === 'dau'; let x = 0, y = -40;
    if (dau) { x = (Dau.a.x + Dau.b.x) / 2 + (e ? 0 : VW * .085 / ong); y = (Dau.a.z + Dau.b.z) / 2 * K - 46 + (e ? 12 : 0) / ong; }
    else { x = Math.sin(gioChay * .22) * 60; y = -150 + Math.sin(gioChay * .17) * 26; }
    if (canh) { const u = kep((canh.t - .5) / 1.5, 0, 1); x = 0; y = -290 + 262 * u * u * (3 - 2 * u); }
    const vw = VW / ong, vh = VH / ong, hx = Math.max(20, 1080 - vw / 2), k = 1 - Math.exp(-dt * (canh ? 30 : 6)); cam += (kep(x, -hx, hx) - cam) * k; camY += (kep(y, -630 + vh / 2, Math.max(-630 + vh / 2, Math.min(150, 580 - vh / 2))) - camY) * k;
  }
  function ve() {
    const r = Dau.layRung(), rx = Math.round(rand(-r, r)), ry = Math.round(rand(-r, r) * .7);
    if (che === 'chon') veTheDong(gioChay);
    // ống kính áp sát khi trúng đòn nặng, khi tung tuyệt kỹ và lúc phân sinh tử
    const kt = Dau.ketThuc, ct = Dau.canhTuyet, W = man.width, HM = man.height; let z = 1, f = null;
    if (che === 'dau' && ct) { z = 1 + .4 * Math.sin(kep(ct.t / ct.dai, 0, 1) * Math.PI); f = ct.f; }
    else if (che === 'dau' && kt && kt.t < .9) { z = 1 + .35 * kep(1 - kt.t / .9, 0, 1); f = kt.thua; }
    else if (sat > .01) { z = 1 + .16 * sat; f = { x: (Dau.a.x + Dau.b.x) / 2, z: (Dau.a.z + Dau.b.z) / 2 }; }
    const w0 = VW / ong, h0 = VH / ong, w = w0 / z, h = h0 / z;
    const cx = f ? cam + kep(f.x - cam, -(w0 - w) / 2, (w0 - w) / 2) : cam, cy = f ? camY + kep(f.z * K - 50 - camY, -(h0 - h) / 2, (h0 - h) / 2) : camY;
    // vẽ đúng phần ống kính thấy, dư mép hai pixel để trượt mượt theo phần lẻ
    const vw = Math.ceil(w / 2) * 2 + 4, vh = Math.ceil(h / 2) * 2 + 4, ix = Math.round(cx), iy = Math.round(cy);
    q.fillStyle = '#07030a'; q.fillRect(0, 0, vw, vh); Dau.ve(q, ix, iy, vw, vh, gioChay, kep(.95 / (ong * z), 1, 1.5));
    g.fillStyle = '#07030a'; g.fillRect(0, 0, W, HM);
    g.drawImage(tg, vw / 2 - w / 2 + cx - ix, vh / 2 - h / 2 + cy - iy, w, h, rx * tl, ry * tl, W, HM);
    hg.clearRect(0, 0, HW, HH);
    if (che === 'dau') { veGiaoDien(); g.drawImage(hud, 0, 0, HW, HH, 0, 0, HW * 2 * tl, HH * 2 * tl); }
  }
  function lap(ts) { const dt = Math.min(.05, (ts - cu) / 1000 || 0); cu = ts; if (!window.__dungLap) { mot(dt); ve(); } requestAnimationFrame(lap); }

  if (!camUng) document.body.classList.add('may-tinh');
  Promise.all([taiHinh(v => { document.querySelector('.thanh b').style.width = v * 100 + '%'; }), document.fonts.load('16px VT323', 'Đỡ')]).then(() => {
    vongXem(); che = 'tua'; mo('tua'); requestAnimationFrame(lap);
  }).catch(e => { document.querySelector('#tai p').textContent = e.message + '. Hãy tải lại trang.'; });

  // Cửa sổ để thử nghiệm: bước thời gian bằng tay
  window.SinhTuDai = { mot, ve, vaoTran, ketCanh, bam, tha, vao, cd, co, di, get canh() { return canh; }, get che() { return che; }, get VW() { return VW; }, get cam() { return [cam, camY, VW / ong, VH / ong, ong]; } };
}
