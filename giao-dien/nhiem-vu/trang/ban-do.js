// Màn Bản đồ: ba tầng (khu đang đứng, vùng, thiên hạ), kéo và phóng to thu nhỏ được, bảng chi tiết và một nút hành động. Dữ liệu ở ban-do-du-lieu.js.
// BanDo({ khu, ng, viecTheo, viec, diToi, xong }): viecTheo() cho đích đang theo dõi; viec: mọi việc chưa xong; diToi(dich) đi bộ trong khu; xong() đóng bản đồ.
window.BanDo = ({ khu, ng, viecTheo, viec, diToi, xong }) => {
  const goc = document.getElementById('ban-do'), $ = s => goc.querySelector(s), D = BAN_DO, it = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const V = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, IC = {
    co: V('<path d="M6 21V4h12l-3 4 3 4H6"/>'), nguoi: V('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3.500-7 8-7s8 2 8 7z"/>'), tran: V('<path d="M12 3v10M8 7v7M16 7v7"/><path d="M8.500 13C5 13.500 3 15 3 16.700 3 19 7 21 12 21s9-2 9-4.300c0-1.700-2-3.200-5.500-3.700"/>'), quai: V('<path d="M4 4l4 3h8l4-3-1 10-4 6H9l-4-6z"/><path d="M8.500 12l2 1.500M15.500 12l-2 1.500"/>'),
    sach: V('<path d="M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14"/>'), kiem: V('<path d="M20 4L9 15M6 12l6 6M8 16l-4 4"/>'), dao: V('<circle cx="12" cy="12" r="9"/><path d="M12 3a4.500 4.500 0 010 9 4.500 4.500 0 000 9"/>'), lua: V('<path d="M12 21V11M12 14c-5 0-7-3-7-7 4 0 7 2 7 7zM12 11c0-4 3-6 7-6 0 4-3 6-7 6z"/>'),
    thanh: V('<path d="M4 20V6h3v3h3V6h4v3h3V6h3v14zM10 20v-4a2 2 0 014 0v4"/>'), hang: V('<path d="M3 20c0-9 3-15 9-15s9 6 9 15zM9 20c0-4 1-6 3-6s3 2 3 6"/>'), nha: V('<path d="M3 12l9-8 9 8M6 10v10h12V10M10 20v-5h4v5"/>'), cho: V('<path d="M4 9l1.500-5h13L20 9zM5 9v11h14V9M9 20v-6h6v6"/>'), khoa: V('<rect x="5" y="11" width="14" height="9"/><path d="M8 11V8a4 4 0 018 0v3"/>'), nui: V('<path d="M2 20L9 7l4 7 2-3 7 9z"/>'), cong: V('<path d="M4 20V9a8 6 0 0116 0v11M9 20v-7h6v7"/>') };
  const TANG = { khu: { ten: khu.ten, w: khu.w, h: khu.h, hinh: 'mini-thanh' }, vung: { ten: 'Trung Châu', w: 542, h: 372, hinh: 'bd-trung-chau' }, the: { ten: 'Thiên hạ', w: 542, h: 372, hinh: 'bd-thien-ha' } }, MA = Object.keys(TANG);
  const DO = { ruong: [['tinh-the', 'Linh thạch']], thanh: [['binh', 'Đan dược'], ['phu', 'Bùa'], ['cuon', 'Công pháp']], hang: [['tinh-the', 'Linh thạch']], phuong: [['binh', 'Đan dược'], ['phu', 'Bùa']], kiem: [['cuon', 'Công pháp']], dao: [['cuon', 'Công pháp']], nho: [['cuon', 'Công pháp']] };
  const tao = (t, c = '', o = {}) => Object.assign(document.createElement(t), { className: c }, o), chu = (t, s, c = '') => tao(t, c, { textContent: s });
  const khungMap = $('#bd-map'), tam = $('#bd-tam'), nhin = {}; // nhin[tầng]: { z, x, y }, x và y là tâm nhìn tính theo phần của tấm hình
  let tang = 'vung', chon = {}, loc = { viec: true, nguoi: true, tran: true, quai: true }, moc = [], W = 1, H = 1, mo = false;

  // ---- các mốc của từng tầng: { id, ten, x, y, nhan: [x, y], ... }
  const viecO = ten => viec().filter(v => v.noi === ten);
  function dsMoc(t) {
    if (t === 'vung') return D.khu.map(k => ({ ...k, loaiMoc: 'khu', viec: viecO(k.ten) }));
    if (t === 'the') return D.vung.map(k => ({ ...k, loaiMoc: 'vung', bt: k.id === 'trung' ? 'thanh' : 'khoa', khoa: k.id === 'trung' ? '' : 'Mở ở ' + k.bac, viec: k.id === 'trung' ? viec() : [] }));
    const n = khu.nguoi.map(([ten, x, y]) => ({ id: 'n-' + ten, ten, loai: 'Người trong thành', x, y, nhan: [x, y - 40], loaiMoc: 'nguoi', viec: viec().filter(v => v.dich === ten) }));
    return [...khu.noi.map(([ten, x, y, tamR]) => ({ id: 'o-' + ten, ten, loai: 'Nơi chốn', x, y, nhan: D.nhanNoi[ten] || [x, y + 70], loaiMoc: 'noi', ta: D.noi[ten], tamR })), ...khu.cong.map(([ten, x, y]) => ({ id: 'c-' + ten, ten, loai: 'Cổng thành', x, y, nhan: [x, y], bt: 'cong', loaiMoc: 'cong', ta: { 'Cổng tây': 'Đường về Ruộng bậc thang và Vãn Hòa thôn.', 'Cổng bắc': 'Đường lên núi, tới các sơn môn.', 'Cổng đông': 'Đường về phía Hang linh thạch.', 'Cổng nam': 'Đường xuống Phường thị biên.' }[ten], viec: viec().filter(v => v.dich === ten) })), ...n];
  }
  const dangChon = () => moc.find(m => m.id === chon[tang]) || moc[0];

  // ---- vẽ tấm bản đồ
  function veTang(huong = 0) {
    const T = TANG[tang]; moc = dsMoc(tang); chon[tang] ||= tang === 'khu' ? moc.find(m => m.ten === viecTheo().dich[0])?.id : tang === 'vung' ? D.dangO : 'trung';
    goc.dataset.tang = tang; tam.replaceChildren(); const nen = tao('img', 'nen', { src: `hinh/${T.hinh}.webp`, alt: '', draggable: false }); tam.append(nen);
    if (tang === 'khu') { const c = khu.canh, r = tao('img', 'ro', { src: 'hinh/canh-thanh.webp', alt: '', draggable: false }); r.style.cssText = `left:${c.x / T.w * 100}%;top:${c.y / T.h * 100}%;width:${c.w / T.w * 100}%`; tam.append(r); }
    for (const m of moc) {
      if (m.khoa) { const s = tao('i', 'suong' + (m.cam ? ' cam' : '')); s.style.cssText = `left:${m.x / T.w * 100}%;top:${m.y / T.h * 100}%`; tam.append(s); }
    }
    for (const m of moc) {
      const b = m.el = tao('button', `dau d-${m.loaiMoc}${m.khoa ? ' khoa' : ''}`), n = tao('span', 'bien'); b.setAttribute('aria-label', m.ten + (m.khoa ? ', chưa mở' : '')); b.tabIndex = 0;
      if (m.loaiMoc !== 'noi') { const h = tao('i', 'huy'); h.innerHTML = m.loaiMoc === 'nguoi' ? IC.nguoi : IC[m.khoa ? 'khoa' : m.bt]; b.append(h); } n.textContent = m.ten; b.append(n);
      if (m.loaiMoc === 'khu') { const p = tao('span', 'phu'); if (m.nguoi) p.innerHTML += `<i class="m-nguoi">${IC.nguoi}</i>`; if (m.tran) p.innerHTML += `<i class="m-tran${m.tran === 2 ? ' mo' : ''}">${IC.tran}</i>`; if (m.quai) p.innerHTML += `<i class="m-quai">${IC.quai}</i>`; b.append(p); }
      if (m.loaiMoc === 'nguoi') b.classList.add('m-nguoi'); b.onclick = e => { if (e.detail === 0) chonMoc(m); }; tam.append(b);
      if (m.viec?.length) { const theo = m.viec.some(v => v.id === viecTheo().id), q = tao('i', `viec m-viec${theo ? ' theo' : ''}`); m.co = q; [q.dx, q.dy] = m.coO || [m.x, m.y - 34]; tam.append(q); }
    }
    const t = tao('i', 'toi'); t.innerHTML = '<svg viewBox="0 0 24 24"><path d="M22 12L4 3l4 9-4 9z"/></svg>'; tam.append(t); tam.toi = t;
    for (const b of $('#bd-the').children) b.ariaSelected = b.dataset.t === tang; for (const b of $('#bd-loc').children) { const co = tang === 'vung' || (tang === 'khu' && /viec|nguoi/.test(b.dataset.l)) || (tang === 'the' && b.dataset.l === 'viec'); b.disabled = !co; b.ariaPressed = loc[b.dataset.l]; }
    doCo(); veChiTiet(); if (huong && !it) tam.animate([{ opacity: 0, scale: huong > 0 ? 1.18 : .86 }, { opacity: 1, scale: 1 }], { duration: 340, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  const choToi = () => tang === 'khu' ? [ng.x, ng.y] : tang === 'vung' ? [212, 192] : [232, 170];
  function doCo() { // cỡ tấm hình phủ kín khung; tầng khu trên máy nhỏ thì phóng to sẵn cho rõ
    const T = TANG[tang], w = khungMap.clientWidth, h = khungMap.clientHeight; if (!w) return; const phu = Math.max(w, h * T.w / T.h); let n = nhin[tang];
    if (!n) { let [x, y] = choToi(); if (tang === 'khu') { const m = dangChon(); x = (x + m.x) / 2; y = (y + m.y) / 2; } else y = T.h * .6; /* máy bẹt cắt bớt phần núi phía trên */ n = nhin[tang] = { z: Math.max(1, (tang === 'khu' ? T.w * .25 : 445) / phu), x: x / T.w, y: y / T.h }; }
    W = phu * n.z; H = W * T.h / T.w; tam.style.width = W + 'px'; tam.style.height = H + 'px'; tam.firstChild.style.imageRendering = tang !== 'khu' && W * (devicePixelRatio || 1) / 948 > 1.4 ? 'pixelated' : '';
    const s = Math.max(.86, Math.min(1.5, w / 760)); tam.style.setProperty('--n', s.toFixed(3));
    for (const m of moc) { const e = m.loaiMoc === 'nguoi' ? m.el.firstChild : m.el, hw = e.offsetWidth / 2, hh = e.offsetHeight / 2; m.px = Math.max(hw + 5, Math.min(W - hw - 5, m.nhan[0] / T.w * W)); m.py = Math.max(hh + 5, Math.min(H - hh - (m.loaiMoc === 'khu' ? 15 * s : 5), m.nhan[1] / T.h * H)); m.hw = hw; m.hh = hh; }
    if (tang === 'khu') for (let l = 0; l < 24; l++) for (const p of moc) for (const q of moc) { // người và nhãn chồng nhau thì đẩy ra, nhãn nơi chốn đứng yên
      if (p === q || p.loaiMoc !== 'nguoi') continue; const dx = p.px - q.px, dy = p.py - q.py, a = p.hw + q.hw + 3 - Math.abs(dx), b = p.hh + q.hh + 3 - Math.abs(dy); if (a <= 0 || b <= 0) continue; const f = q.loaiMoc === 'nguoi' ? .5 : 1, d = a < b ? [Math.sign(dx || 1) * a, 0] : [0, Math.sign(dy || 1) * b]; p.px += d[0] * f; p.py += d[1] * f; if (f < 1) { q.px -= d[0] * f; q.py -= d[1] * f; }
    }
    for (const m of moc) { m.el.style.left = m.px + 'px'; m.el.style.top = m.py + 'px'; if (m.co) { m.co.style.left = (tang === 'khu' ? m.px : m.co.dx / T.w * W) + 'px'; m.co.style.top = (tang === 'khu' ? m.py - m.hh - 9 * s : Math.max(16, m.co.dy / T.h * H)) + 'px'; } }
    const [x, y] = choToi(); tam.toi.style.left = x / T.w * W + 'px'; tam.toi.style.top = y / T.h * H + 'px'; tam.toi.style.rotate = ng.goc + 'rad'; dat();
  }
  function dat() { const n = nhin[tang], w = khungMap.clientWidth, h = khungMap.clientHeight; n.x = Math.max(w / 2 / W, Math.min(1 - w / 2 / W, n.x)); n.y = Math.max(h / 2 / H, Math.min(1 - h / 2 / H, n.y)); tam.style.transform = `translate(${w / 2 - n.x * W}px,${h / 2 - n.y * H}px)`; }
  function phong(z, x = khungMap.clientWidth / 2, y = khungMap.clientHeight / 2) { const n = nhin[tang], w = khungMap.clientWidth, h = khungMap.clientHeight, u = n.x + (x - w / 2) / W, v = n.y + (y - h / 2) / H; n.z = Math.max(1, Math.min(tang === 'khu' ? 5 : 3, z)); doCo(); n.x = u - (x - w / 2) / W; n.y = v - (y - h / 2) / H; dat(); }

  // ---- bảng chi tiết
  function cat(m) { // hình của nơi đang chọn: ảnh riêng nếu có, không thì cắt từ bản đồ
    const a = $('#bd-anh'); a.replaceChildren(); a.className = m.khoa ? 'khoa' : ''; if (m.anh) { a.append(tao('img', '', { src: `hinh/bd-noi-${m.anh}.webp`, alt: m.ten, draggable: false })); return; }
    const tr = m.loaiMoc === 'nguoi' && D.tranh[m.ten]; if (tr) { a.append(tao('img', 'nguoi', { src: `hinh/ng-${tr}.webp`, alt: m.ten, draggable: false })); return; }
    const T = tang === 'khu' ? { ...khu.canh, hinh: 'canh-thanh' } : { x: 0, y: 0, ...TANG[tang] }, w = a.clientWidth, h = a.clientHeight, rong = tang === 'khu' ? { nguoi: 420, cong: 760, noi: 900 }[m.loaiMoc] : tang === 'vung' ? 128 : 170, k = w / rong, y = m.y - (m.loaiMoc === 'nguoi' ? 50 : 0), kep = (v, d) => Math.max(0, Math.min(d, v)), i = tao('div', tang === 'khu' ? '' : 'pixel');
    i.style.cssText = `background:url(hinh/${T.hinh}.webp) ${-kep((m.x - T.x) * k - w / 2, T.w * k - w)}px ${-kep((y - T.y) * k - h / 2, T.h * k - h)}px/${T.w * k}px ${T.h * k}px`; a.append(i);
  }
  const hang = (i, s, c = '') => { const l = tao('li', c); l.innerHTML = IC[i]; l.append(chu('span', s)); return l; };
  function nut(m) { // [chữ trên nút, việc khi bấm]; không có việc thì nút khoá
    if (m.khoa) return [m.khoa]; if (tang === 'khu') return ['Đi tới', () => diToi([m.ten, ...(D.dungO[m.ten] || [m.x, m.y])], m)];
    if (tang === 'the') return ['Xem vùng này', () => sang('vung')]; if (m.id === D.dangO) return ['Xem trong thành', () => sang('khu')];
    return m.tran === 2 ? ['Truyền tống', () => truyenTong(m)] : ['Đi tới', () => { const c = khu.cong.find(x => x[0] === m.cong); diToi(c, { ten: m.ten, loaiMoc: 'cong', cong: m.cong }); }];
  }
  function veChiTiet() {
    const m = dangChon(), r = $('#bd-hang'), v = m.viec || []; for (const x of moc) { x.el.classList.toggle('chon', x === m); x.el.setAttribute('aria-pressed', x === m); }
    $('#bd-ten').textContent = m.ten; $('#bd-loai').textContent = [m.loai, tang === 'vung' && m.id === D.dangO ? 'Bạn đang ở đây' : m.bac].filter(Boolean).join(' · '); const ta = m.ta || (m.loaiMoc === 'nguoi' ? (v.length ? v[0].buoc.find(b => b[1] < b[2])?.[0] : 'Lại gần để nói chuyện.') : ''); $('#bd-ta').textContent = ta; r.replaceChildren();
    if (v.length) r.append(hang('co', v.length > 1 ? `${v.length} việc đang làm` : v[0].ten, 'v')); else if (!m.khoa && tang !== 'khu') r.append(hang('co', 'Không có việc nào', 'mo'));
    if (tang === 'the') r.append(hang('nui', 'Môn phái: ' + m.phai)); if (m.nguoi) r.append(hang('nguoi', (m.id === D.dangO ? khu.nguoi.length : m.nguoi) + ' người nói chuyện được'));
    if (tang === 'khu' && m.loaiMoc === 'noi') { const n = khu.nguoi.filter(q => { const g = khu.noi.map(o => [Math.hypot(o[1] - q[1], (o[2] - q[2]) * 1.4), o[0]]).sort((a, b) => a[0] - b[0])[0]; return g[1] === m.ten && g[0] < 420; }); if (n.length) r.append(hang('nguoi', n.map(q => q[0]).join(', '))); }
    if (m.tran) r.append(hang('tran', m.tran === 2 ? 'Truyền tống trận đã mở' : 'Tới nơi để mở truyền tống trận', m.tran === 2 ? '' : 'mo')); if (m.quai) r.append(hang('quai', m.quai.join(', ')));
    const d = (tang === 'vung' && DO[m.id]) || []; $('#bd-do').replaceChildren(...(d.length ? [chu('span', 'Có ở đây')] : []), ...d.map(([h, t]) => tao('img', '', { src: `hinh/bd-do-${h}.webp`, alt: t, title: t, draggable: false }))); $('#bd-do').hidden = !d.length;
    const [c, lam] = nut(m), b = $('#bd-nut'); b.innerHTML = lam ? '' : IC.khoa; b.append(c); b.disabled = !lam; b.onclick = lam || null; cat(m); const p = $('#bd-cuon'); p.scrollTop = 0; soMo();
  }
  const soMo = () => { const e = $('#bd-cuon'); e.classList.toggle('con', e.scrollHeight - e.scrollTop - e.clientHeight > 4); };
  $('#bd-cuon').onscroll = soMo;
  function chonMoc(m) { if (chon[tang] === m.id) return; chon[tang] = m.id; veChiTiet(); if (!it) $('#bd-ct').animate([{ opacity: .2, translate: '10px 0' }, { opacity: 1, translate: '0 0' }], { duration: 200, easing: 'ease-out' }); }
  function sang(t) { if (t === tang) return; const h = MA.indexOf(tang) - MA.indexOf(t); tang = t; veTang(h < 0 ? 1 : -1); }
  function truyenTong(m) { const c = $('#bd-chop'); c.hidden = false; if (it) { c.hidden = true; return xong(m); } c.animate([{ opacity: 0, scale: .2 }, { opacity: 1, scale: 1, offset: .7 }, { opacity: 1, scale: 1 }], { duration: 520, easing: 'ease-in' }).onfinish = async () => { await xong(m); c.animate([{ opacity: 1 }, { opacity: 0 }], 420).onfinish = () => { c.hidden = true; }; }; }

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
  $('#bd-the').append(...MA.map(t => { const b = chu('button', TANG[t].ten, 'serif'); b.dataset.t = t; b.role = 'tab'; b.onclick = () => sang(t); return b; }));
  $('#bd-loc').append(...[['viec', 'co', 'Nhiệm vụ'], ['nguoi', 'nguoi', 'Người'], ['tran', 'tran', 'Truyền tống trận'], ['quai', 'quai', 'Quái']].map(([l, i, t]) => { const b = tao('button', '', { title: 'Hiện ' + t.toLowerCase() }); b.dataset.l = l; b.innerHTML = IC[i]; b.setAttribute('aria-label', 'Hiện ' + t.toLowerCase()); b.onclick = () => { loc[l] = !loc[l]; b.ariaPressed = loc[l]; goc.classList.toggle('tat-' + l, !loc[l]); }; return b; }));
  $('#bd-toi').innerHTML = V('<circle cx="12" cy="12" r="6"/><path d="M12 2v7M12 15v7M2 12h7M15 12h7"/>'); $('#bd-toi').onclick = () => { delete nhin[tang]; doCo(); if (tang !== 'khu') chonMoc(moc.find(m => m.id === (tang === 'vung' ? D.dangO : 'trung'))); };
  $('#bd-ve').onclick = () => xong();
  addEventListener('keydown', e => { if (!mo || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape' || e.code === 'KeyM') { e.preventDefault(); e.stopImmediatePropagation(); xong(); } else if (MA[e.key - 1]) sang(MA[e.key - 1]); else if (e.key === '+' || e.key === '=') phong(nhin[tang].z * 1.3); else if (e.key === '-') phong(nhin[tang].z / 1.3); });
  return { mo(t) { mo = true; if (t) tang = t; delete nhin.khu; veTang(); }, dong() { mo = false; }, doCo: () => { if (!mo) return; for (const t in nhin) delete nhin[t]; doCo(); cat(dangChon()); soMo(); }, soMo };
};
