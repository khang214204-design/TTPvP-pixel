// Màn Bản đồ trong game (Khang 28/12/2026: chạm mini map phải mở bản đồ). Ba tầng: khu, vùng, thiên hạ; kéo, chụm hai ngón, lăn chuột để phóng to; chọn nơi rồi bấm Đi tới là nhân vật tự đi, qua cả khu khác.
// BanDo.mo(tầng) mở, BanDo.dong() đóng; đang mở thì Truyen.dung là true nên game đứng lại. Dữ liệu: ban-do/du-lieu.js. Gốc cách bày: giao-dien/nhiem-vu/trang/ban-do.js.
window.BanDo = (() => {
  const host = document.createElement('div'), nha = host.attachShadow({ mode: 'open' }), { ng } = Chung, D = BAN_DO, HINH = 'ban-do/'; host.id = 'man-ban-do'; host.hidden = true;
  nha.innerHTML = `<link rel="stylesheet" href="ban-do/ban-do.css"><div id="ban-do" role="dialog" aria-label="Bản đồ"><header><button id="bd-ve" aria-label="Đóng bản đồ" title="Đóng (M)"></button><h1 class="ten6 serif">Bản đồ</h1><div id="bd-the" role="tablist" aria-label="Tầng bản đồ"></div><div id="bd-loc" role="group" aria-label="Lọc dấu trên bản đồ"></div></header>
    <section id="bd-map" aria-label="Bản đồ, kéo để xem, chụm hai ngón để phóng to"><div id="bd-tam"></div><button id="bd-toi" aria-label="Về chỗ của bạn" title="Về chỗ của bạn"></button></section>
    <section id="bd-phai" aria-live="polite"><div id="bd-ct"><div id="bd-anh"></div><div id="bd-dau"><h2 id="bd-ten" class="serif"></h2><p id="bd-loai"></p></div><div id="bd-cuon" class="cuon"><p id="bd-ta"></p><ul id="bd-hang"></ul></div><div id="bd-do"></div><button id="bd-nut"></button></div></section></div>`;
  document.getElementById('khung').append(host); const goc = nha.getElementById('ban-do'), $ = s => goc.querySelector(s), it = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const V = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, IC = {
    co: V('<path d="M6 21V4h12l-3 4 3 4H6"/>'), nguoi: V('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.500-7 8-7s8 2 8 7z"/>'), tran: V('<path d="M12 3v10M8 7v7M16 7v7"/><path d="M8.500 13C5 13.500 3 15 3 16.700 3 19 7 21 12 21s9-2 9-4.300c0-1.700-2-3.200-5.500-3.700"/>'), quai: V('<path d="M4 4l4 3h8l4-3-1 10-4 6H9l-4-6z"/><path d="M8.500 12l2 1.500M15.500 12l-2 1.500"/>'),
    sach: V('<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>'), kiem: V('<path d="M20 4L9 15M6 12l6 6M8 16l-4 4"/>'), dao: V('<circle cx="12" cy="12" r="9"/><path d="M12 3a4.500 4.500 0 010 9 4.500 4.500 0 000 9"/>'), lua: V('<path d="M12 21V11M12 14c-5 0-7-3-7-7 4 0 7 2 7 7zM12 11c0-4 3-6 7-6 0 4-3 6-7 6z"/>'),
    thanh: V('<path d="M4 20V6h3v3h3V6h4v3h3V6h3v14zM10 20v-4a2 2 0 014 0v4"/>'), hang: V('<path d="M3 20c0-9 3-15 9-15s9 6 9 15zM9 20c0-4 1-6 3-6s3 2 3 6"/>'), nha: V('<path d="M3 12l9-8 9 8M6 10v10h12V10M10 20v-5h4v5"/>'), cho: V('<path d="M4 9l1.500-5h13L20 9zM5 9v11h14V9M9 20v-6h6v6"/>'), khoa: V('<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 018 0v3"/>'), nui: V('<path d="M2 20L9 7l4 7 2-3 7 9z"/>'), cong: V('<path d="M4 20V9a8 6 0 0116 0v11M9 20v-7h6v7"/>') };
  const TANG = { khu: null, vung: { ten: 'Trung Châu', w: 542, h: 372, hinh: HINH + 'bd-trung-chau.webp' }, the: { ten: 'Thiên hạ', w: 542, h: 372, hinh: HINH + 'bd-thien-ha.webp' } }, MA = Object.keys(TANG);
  const DO = { ruong: [['tinh-the', 'Linh thạch']], thanh: [['binh', 'Đan dược'], ['phu', 'Bùa'], ['cuon', 'Công pháp']], hang: [['tinh-the', 'Linh thạch']], phuong: [['binh', 'Đan dược'], ['phu', 'Bùa']], kiem: [['cuon', 'Công pháp']], dao: [['cuon', 'Công pháp']], nho: [['cuon', 'Công pháp']] };
  const tao = (t, c = '', o = {}) => Object.assign(document.createElement(t), { className: c }, o), chu = (t, s, c = '') => tao(t, c, { textContent: s });
  const khungMap = $('#bd-map'), tam = $('#bd-tam'), nhin = {}; // nhin[tầng]: { z, x, y }, x và y là tâm nhìn tính theo phần của tấm hình
  let tang = 'vung', chon = {}, loc = { viec: true, nguoi: true, quai: true }, moc = [], W = 1, H = 1, mo = false, xem = 'lang'; // xem: khu đang xem ở tầng khu, không nhất thiết là khu đang đứng
  const dangO = () => Di.canh().ma, veDuoc = ma => !!D.co[ma], khuD = ma => D.khu.find(k => k.id === ma), goc_ = () => ({ ngang: ng.lat ? Math.PI : 0, len: -Math.PI / 2, xuong: Math.PI / 2 })[ng.h];
  const viec = () => { const v = NutMap.viec(); return v?.khu ? [v] : []; }, viecTheo = () => viec()[0], nguoiO = ma => ma === dangO() ? Di.canh().nguoiDung || [] : (window.Truyen?.dang && KICH_BAN.nguoi[ma]?.(Truyen.T)) || CANH[ma].nguoi || [];
  function xemKhu(ma) { if (xem !== ma) { delete chon.khu; delete nhin.khu; } xem = ma; const [w, h] = D.co[ma]; TANG.khu = { ten: CANH[ma].ten, w, h, hinh: `ve/${ma}/mini.webp` }; for (const b of $('#bd-the').children) if (b.dataset.t === 'khu') b.textContent = TANG.khu.ten; }

  // ---- các mốc của từng tầng: { id, ten, x, y, nhan: [x, y], ... }
  const viecO = ma => viec().filter(v => v.khu === ma), gon = t => t.replace(/ \((?:đường đi tiếp )?chưa vẽ\)/, '');
  function dsMoc(t) {
    if (t === 'vung') return D.khu.map(k => ({ ...k, loaiMoc: 'khu', viec: viecO(k.id), nguoi: veDuoc(k.id) ? nguoiO(k.id).length : 0 }));
    if (t === 'the') return D.vung.map(k => ({ ...k, loaiMoc: 'vung', bt: k.id === 'trung' ? 'thanh' : 'khoa', khoa: k.id === 'trung' ? '' : 'Mở ở ' + k.bac, viec: k.id === 'trung' ? viec() : [] }));
    const C = CANH[xem], v = viecO(xem)[0], ds = nguoiO(xem).map(([, ten, x, y]) => ({ id: 'n-' + ten, ten, loai: 'Người ở đây', x, y, nhan: [x, y - 40], loaiMoc: 'nguoi', viec: v?.nguoi === ten ? [v] : [] }));
    if (v?.x && !v.nguoi) ds.push({ id: 'viec', ten: 'Chỗ cần tới', loai: 'Nhiệm vụ', x: v.x, y: v.y, nhan: [v.x, v.y], loaiMoc: 'noi', ta: v.buoc, viec: [v] });
    return [...C.noi.map(([ten, x, y], i) => ({ id: 'o-' + i, ten, loai: 'Nơi chốn', x, y, nhan: D.nhanNoi[xem]?.[ten] || [x, y], loaiMoc: 'noi', ta: D.noi[ten] })), ...C.loiRa.map(([x, y, , ten], i) => ({ id: 'c-' + i, ten: gon(ten), loai: 'Lối ra', x, y, nhan: [x, y], bt: 'cong', loaiMoc: 'cong', khoa: gon(ten) !== ten ? 'Đường này chưa mở' : '', nhe: true })), ...ds];
  }
  const dangChon = () => moc.find(m => m.id === chon[tang]) || moc[0];

  // ---- vẽ tấm bản đồ
  function veTang(huong = 0) {
    const T = TANG[tang]; moc = dsMoc(tang); if (!moc.some(m => m.id === chon[tang])) chon[tang] = tang === 'khu' ? (moc.find(m => m.viec?.length) || moc[0]).id : tang === 'vung' ? xem : 'trung';
    goc.dataset.tang = tang; tam.replaceChildren(); const nen = tao('img', 'nen', { src: T.hinh, alt: '', draggable: false }); tam.append(nen);
    for (const m of moc) {
      if (m.khoa && !m.nhe) { const s = tao('i', 'suong' + (m.cam ? ' cam' : '')); s.style.cssText = `left:${m.x / T.w * 100}%;top:${m.y / T.h * 100}%`; tam.append(s); }
    }
    for (const m of moc) {
      const b = m.el = tao('button', `dau d-${m.loaiMoc}${m.khoa ? ' khoa' : ''}`), n = tao('span', 'bien'); b.setAttribute('aria-label', m.ten + (m.khoa ? ', chưa mở' : '')); b.tabIndex = 0;
      if (m.loaiMoc !== 'noi') { const h = tao('i', 'huy'); h.innerHTML = m.loaiMoc === 'nguoi' ? IC.nguoi : IC[m.khoa ? 'khoa' : m.bt]; b.append(h); } n.textContent = m.ten; b.append(n);
      if (m.loaiMoc === 'khu') { const p = tao('span', 'phu'); if (m.nguoi) p.innerHTML += `<i class="m-nguoi">${IC.nguoi}</i>`; if (m.quai) p.innerHTML += `<i class="m-quai">${IC.quai}</i>`; b.append(p); }
      if (m.loaiMoc === 'nguoi') b.classList.add('m-nguoi'); b.onclick = e => { if (e.detail === 0) chonMoc(m); }; tam.append(b);
      if (m.viec?.length) { const q = tao('i', 'viec m-viec theo'); m.co = q; [q.dx, q.dy] = m.coO || [m.x, m.y - 34]; tam.append(q); }
    }
    const t = tao('i', 'toi'); t.innerHTML = '<svg viewBox="0 0 24 24"><path d="M22 12L4 3l4 9-4 9z"/></svg>'; t.hidden = tang === 'khu' && xem !== dangO(); tam.append(t); tam.toi = t;
    for (const b of $('#bd-the').children) b.ariaSelected = b.dataset.t === tang; for (const b of $('#bd-loc').children) { const co = tang === 'vung' || (tang === 'khu' && /viec|nguoi/.test(b.dataset.l)) || (tang === 'the' && b.dataset.l === 'viec'); b.disabled = !co; b.ariaPressed = loc[b.dataset.l]; }
    doCo(); veChiTiet(); if (huong && !it) tam.animate([{ opacity: 0, scale: huong > 0 ? 1.18 : .86 }, { opacity: 1, scale: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  const choToi = () => { if (tang === 'the') return [232, 170]; if (tang === 'khu') return xem === dangO() ? [ng.x, ng.y] : CANH[xem].batDau; const k = khuD(dangO()); return [k.x + (k.x > 100 ? -46 : 46), k.y]; };
  function doCo() { // cỡ tấm hình phủ kín khung; tầng khu trên máy nhỏ thì phóng to sẵn cho rõ
    const T = TANG[tang], w = khungMap.clientWidth, h = khungMap.clientHeight; if (!w) return; const phu = Math.max(w, h * T.w / T.h); let n = nhin[tang];
    if (!n) { let [x, y] = choToi(); if (tang === 'khu') { const m = dangChon(); x = (x + m.x) / 2; y = (y + m.y) / 2; } else y = T.h * .6; /* máy bẹt cắt bớt phần núi phía trên */ n = nhin[tang] = { z: Math.max(1, (tang === 'khu' ? T.w * .25 : 445) / phu), x: x / T.w, y: y / T.h }; }
    W = phu * n.z; H = W * T.h / T.w; tam.style.width = W + 'px'; tam.style.height = H + 'px'; tam.firstChild.style.imageRendering = W * (devicePixelRatio || 1) / 948 > 1.4 ? 'pixelated' : '';
    const s = Math.max(.86, Math.min(1.5, w / 760)); tam.style.setProperty('--n', s.toFixed(3));
    for (const m of moc) { const e = m.loaiMoc === 'nguoi' ? m.el.firstChild : m.el, hw = e.offsetWidth / 2, hh = e.offsetHeight / 2; m.px = Math.max(hw + 5, Math.min(W - hw - 5, m.nhan[0] / T.w * W)); m.py = Math.max(hh + 5, Math.min(H - hh - (m.loaiMoc === 'khu' ? 15 * s : 5), m.nhan[1] / T.h * H)); m.hw = hw; m.hh = hh; }
    if (tang === 'khu') for (let l = 0; l < 24; l++) for (const p of moc) for (const q of moc) { // người và nhãn chồng nhau thì đẩy ra, nhãn nơi chốn đứng yên
      if (p === q || p.loaiMoc !== 'nguoi') continue; const dx = p.px - q.px, dy = p.py - q.py, a = p.hw + q.hw + 3 - Math.abs(dx), b = p.hh + q.hh + 3 - Math.abs(dy); if (a <= 0 || b <= 0) continue; const f = q.loaiMoc === 'nguoi' ? .5 : 1, d = a < b ? [Math.sign(dx || 1) * a, 0] : [0, Math.sign(dy || 1) * b]; p.px += d[0] * f; p.py += d[1] * f; if (f < 1) { q.px -= d[0] * f; q.py -= d[1] * f; }
    }
    for (const m of moc) { m.el.style.left = m.px + 'px'; m.el.style.top = m.py + 'px'; if (m.co) { m.co.style.left = (tang === 'khu' ? m.px : m.co.dx / T.w * W) + 'px'; m.co.style.top = (tang === 'khu' ? m.py - m.hh - 9 * s : Math.max(16, m.co.dy / T.h * H)) + 'px'; } }
    const [x, y] = choToi(); tam.toi.style.left = x / T.w * W + 'px'; tam.toi.style.top = y / T.h * H + 'px'; tam.toi.style.rotate = goc_() + 'rad'; dat();
  }
  function dat() { const n = nhin[tang], w = khungMap.clientWidth, h = khungMap.clientHeight; n.x = Math.max(w / 2 / W, Math.min(1 - w / 2 / W, n.x)); n.y = Math.max(h / 2 / H, Math.min(1 - h / 2 / H, n.y)); tam.style.transform = `translate(${w / 2 - n.x * W}px,${h / 2 - n.y * H}px)`; }
  function phong(z, x = khungMap.clientWidth / 2, y = khungMap.clientHeight / 2) { const n = nhin[tang], w = khungMap.clientWidth, h = khungMap.clientHeight, u = n.x + (x - w / 2) / W, v = n.y + (y - h / 2) / H; n.z = Math.max(1, Math.min(tang === 'khu' ? 5 : 3, z)); doCo(); n.x = u - (x - w / 2) / W; n.y = v - (y - h / 2) / H; dat(); }

  // ---- bảng chi tiết
  function cat(m) { // hình của nơi đang chọn: ảnh riêng nếu có, không thì cắt từ bản đồ
    const a = $('#bd-anh'); a.replaceChildren(); a.className = m.khoa ? 'khoa' : ''; if (m.anh) { a.append(tao('img', '', { src: `${HINH}bd-noi-${m.anh}.webp`, alt: m.ten, draggable: false })); return; }
    const T = { x: 0, y: 0, ...TANG[tang] }, w = a.clientWidth, h = a.clientHeight, rong = tang === 'khu' ? { nguoi: 560, cong: 800, noi: 900 }[m.loaiMoc] : tang === 'vung' ? 128 : 170, k = w / rong, y = m.y - (m.loaiMoc === 'nguoi' ? 50 : 0), kep = (v, d) => Math.max(0, Math.min(d, v)), i = tao('div', 'pixel');
    i.style.cssText = `background:url(${T.hinh}) ${-kep((m.x - T.x) * k - w / 2, T.w * k - w)}px ${-kep((y - T.y) * k - h / 2, T.h * k - h)}px/${T.w * k}px ${T.h * k}px`; a.append(i);
  }
  const hang = (i, s, c = '') => { const l = tao('li', c); l.innerHTML = IC[i]; l.append(chu('span', s)); return l; };
  function nut(m) { // [chữ trên nút, việc khi bấm]; không có việc thì nút khoá
    if (m.khoa) return [m.khoa]; if (tang === 'the') return ['Xem vùng này', () => sang('vung')];
    if (tang === 'vung') return m.id === dangO() ? ['Xem trong khu', () => { xemKhu(m.id); sang('khu'); }] : ['Đi tới', () => di({ ten: m.ten, khu: m.id })];
    return ['Đi tới', () => di(m.loaiMoc === 'nguoi' ? { ten: m.ten, khu: xem, nguoi: m.ten } : { ten: m.ten, khu: xem, x: m.x, y: m.y })];
  }
  function di(d) { dong(); NutMap.diDen(d); }
  function veChiTiet() {
    const m = dangChon(), r = $('#bd-hang'), v = m.viec || []; for (const x of moc) { x.el.classList.toggle('chon', x === m); x.el.setAttribute('aria-pressed', x === m); }
    $('#bd-ten').textContent = m.ten; $('#bd-loai').textContent = [m.loai, tang === 'vung' && m.id === dangO() ? 'Bạn đang ở đây' : m.bac].filter(Boolean).join(' · '); const ta = m.ta || (m.loaiMoc === 'nguoi' ? (v.length ? v[0].buoc : 'Lại gần để nói chuyện.') : ''); $('#bd-ta').textContent = ta; r.replaceChildren();
    if (v.length) r.append(hang('co', tang === 'khu' ? v[0].ten : `${v[0].ten}: ${v[0].buoc}`, 'v')); else if (!m.khoa && tang !== 'khu') r.append(hang('co', 'Không có việc nào', 'mo'));
    if (tang === 'the') r.append(hang('nui', 'Môn phái: ' + m.phai)); if (m.nguoi) r.append(hang('nguoi', m.nguoi + ' người nói chuyện được'));
    if (tang === 'khu' && m.loaiMoc === 'noi') { const n = moc.filter(q => q.loaiMoc === 'nguoi').filter(q => { const g = moc.filter(o => o.loaiMoc === 'noi').map(o => [Math.hypot(o.x - q.x, (o.y - q.y) * 1.4), o.id]).sort((a, b) => a[0] - b[0])[0]; return g[1] === m.id && g[0] < 420; }); if (n.length) r.append(hang('nguoi', n.map(q => q.ten).join(', '))); }
    if (m.quai) r.append(hang('quai', m.quai.join(', ')));
    const d = (tang === 'vung' && DO[m.id]) || []; $('#bd-do').replaceChildren(...(d.length ? [chu('span', 'Có ở đây')] : []), ...d.map(([h, t]) => tao('img', '', { src: `${HINH}bd-do-${h}.webp`, alt: t, title: t, draggable: false }))); $('#bd-do').hidden = !d.length;
    const [c, lam] = nut(m), b = $('#bd-nut'); b.innerHTML = lam ? '' : IC.khoa; b.append(c); b.disabled = !lam; b.onclick = lam || null; cat(m); const p = $('#bd-cuon'); p.scrollTop = 0; soMo();
  }
  const soMo = () => { const e = $('#bd-cuon'); e.classList.toggle('con', e.scrollHeight - e.scrollTop - e.clientHeight > 4); };
  $('#bd-cuon').onscroll = soMo;
  function chonMoc(m) { if (chon[tang] === m.id) return; chon[tang] = m.id; if (tang === 'vung' && veDuoc(m.id)) xemKhu(m.id); veChiTiet(); if (!it) $('#bd-ct').animate([{ opacity: .2, translate: '10px 0' }, { opacity: 1, translate: '0 0' }], { duration: 200, easing: 'ease-out' }); }
  function sang(t) { if (t === tang) return; const h = MA.indexOf(tang) - MA.indexOf(t); tang = t; veTang(h < 0 ? 1 : -1); }

  // ---- chạm, kéo, chụm hai ngón, lăn chuột
  const tay = new Map(); let keo = null;
  const diem = e => { const [x, y] = ngang.diem(e), o = khungMap.getBoundingClientRect(), [a, b] = ngang.xoay ? [o.top, innerWidth - o.right] : [o.left, o.top]; return [x - a, y - b]; };
  const chum = () => { const [a, b] = [...tay.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
  khungMap.addEventListener('pointerdown', e => { if (e.target.closest('#bd-toi')) return; tay.set(e.pointerId, diem(e)); try { khungMap.setPointerCapture(e.pointerId); } catch { /* con trỏ giả lập */ } keo = tay.size === 2 ? { ...chum(), z: nhin[tang].z, hai: true } : { p: diem(e), di: false }; });
  khungMap.addEventListener('pointermove', e => {
    const c = tay.get(e.pointerId); if (!c || !keo) return; const p = diem(e); tay.set(e.pointerId, p); const n = nhin[tang];
    if (keo.hai) { if (tay.size < 2) return; const q = chum(); n.x -= (q.x - keo.x) / W; n.y -= (q.y - keo.y) / H; keo.x = q.x; keo.y = q.y; phong(keo.z * q.d / keo.d, q.x, q.y); return; }
    if (!keo.di && Math.hypot(p[0] - keo.p[0], p[1] - keo.p[1]) < 7) return; if (!keo.di) { keo.di = true; khungMap.classList.add('keo'); } n.x -= (p[0] - c[0]) / W; n.y -= (p[1] - c[1]) / H; dat();
  });
  const tha = e => { if (!tay.delete(e.pointerId)) return; const cham = e.type === 'pointerup' && keo && !keo.hai && !keo.di; khungMap.classList.remove('keo'); if (cham) bam(diem(e)); keo = tay.size ? { p: [...tay.values()][0], di: true } : null; };
  khungMap.addEventListener('pointerup', tha); khungMap.addEventListener('pointercancel', tha);
  khungMap.addEventListener('wheel', e => { e.preventDefault(); phong(nhin[tang].z * Math.exp(-e.deltaY * .0016), ...diem(e)); }, { passive: false });
  function bam([x, y]) { // trúng nhãn trước, không trúng thì lấy nơi gần ngón tay nhất
    const n = nhin[tang], T = TANG[tang], a = x - khungMap.clientWidth / 2 + n.x * W, b = y - khungMap.clientHeight / 2 + n.y * H, hien = moc.filter(m => m.el.offsetParent), cach = m => Math.hypot(Math.max(0, Math.abs(a - m.px) - m.hw), Math.max(0, Math.abs(b - m.py) - m.hh));
    let g = hien.map(m => [cach(m), Math.hypot(a - m.px, b - m.py), m]).sort((p, q) => p[0] - q[0] || p[1] - q[1])[0]; if (!g || g[0] > (tang === 'khu' ? 14 : 8)) { const xa = W * (tang === 'khu' ? .06 : tang === 'vung' ? .13 : .22); g = hien.map(m => [Math.hypot(a - m.x / T.w * W, b - m.y / T.h * H), 0, m]).sort((p, q) => p[0] - q[0])[0]; if (!g || g[0] > xa) return; } chonMoc(g[2]);
  }

  // ---- đầu trang
  $('#bd-the').append(...MA.map(t => { const b = chu('button', TANG[t]?.ten || '', 'serif'); b.dataset.t = t; b.role = 'tab'; b.onclick = () => sang(t); return b; }));
  $('#bd-loc').append(...[['viec', 'co', 'Nhiệm vụ'], ['nguoi', 'nguoi', 'Người'], ['quai', 'quai', 'Quái']].map(([l, i, t]) => { const b = tao('button', '', { title: 'Hiện ' + t.toLowerCase() }); b.dataset.l = l; b.innerHTML = IC[i]; b.setAttribute('aria-label', 'Hiện ' + t.toLowerCase()); b.onclick = () => { loc[l] = !loc[l]; b.ariaPressed = loc[l]; goc.classList.toggle('tat-' + l, !loc[l]); }; return b; }));
  $('#bd-toi').innerHTML = V('<circle cx="12" cy="12" r="6"/><path d="M12 2v7M12 15v7M2 12h7M15 12h7"/>'); $('#bd-toi').onclick = () => { delete nhin[tang]; doCo(); if (tang !== 'khu') chonMoc(moc.find(m => m.id === (tang === 'vung' ? dangO() : 'trung'))); else if (xem !== dangO()) { xemKhu(dangO()); veTang(); } };
  $('#bd-ve').onclick = () => dong();
  addEventListener('keydown', e => { // đang mở thì giữ hết phím của map
    if (e.ctrlKey || e.metaKey) return; if (!mo) { if (e.code === 'KeyM' && !e.repeat) moMan(); return; } e.stopImmediatePropagation(); if (e.key === 'Escape' || e.code === 'KeyM') { e.preventDefault(); dong(); } else if (MA[e.key - 1]) sang(MA[e.key - 1]); else if (e.key === '+' || e.key === '=') phong(nhin[tang].z * 1.3); else if (e.key === '-') phong(nhin[tang].z / 1.3); }, true);
  let cuonGiu = null; const cuon = $('#bd-cuon'); // khung đang xoay thì tự cuộn theo tay
  cuon.addEventListener('pointerdown', e => { cuonGiu = ngang.xoay ? [ngang.diem(e)[1], cuon.scrollTop] : null; }); cuon.addEventListener('pointermove', e => { if (cuonGiu) cuon.scrollTop = cuonGiu[1] - ngang.diem(e)[1] + cuonGiu[0]; }); for (const t of ['pointerup', 'pointercancel']) cuon.addEventListener(t, () => { cuonGiu = null; });
  for (const t of ['pointerdown', 'pointermove', 'pointerup']) host.addEventListener(t, e => e.stopPropagation()); addEventListener('resize', () => setTimeout(() => { if (!mo) return; for (const t in nhin) delete nhin[t]; doCo(); cat(dangChon()); soMo(); }, 60));
  function moMan(t = 'vung') { if (!veDuoc(dangO())) return window.NutMap?.bao('Khu thử chưa có bản đồ'); if (mo || !window.Di?.canh()?.L || window.Truyen?.dung) return; NutMap.dung(); Di.thaCan(); tang = t; chon = {}; for (const k in nhin) delete nhin[k]; xemKhu(dangO()); mo = true; host.hidden = false; veTang(); $('#bd-ve').focus({ preventScroll: true }); requestAnimationFrame(() => { if (mo) { doCo(); soMo(); } }); }
  function dong() { mo = false; host.hidden = true; }
  return { mo: moMan, dong, get dangMo() { return mo; }, get trangThai() { return { tang, xem, chon: dangChon()?.ten, moc: moc.map(m => m.ten) }; } };
})();
