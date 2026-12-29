// Cài đặt trong game (Khang 28/12/2026): nút bánh răng cạnh mini map, phím O. Bốn thẻ: Âm thanh, Hình ảnh, Điều khiển, Trò chơi. Đang mở thì game đứng lại.
// CaiDat.lay(tên) đọc một mục: nhe (nhẹ máy: vẽ 30 khung mỗi giây), khung (hiện số khung), rung (rung màn), goc ('cu' | 'moi': bản thử góc nhìn, gồm máy quay nhìn trước, ánh sáng Xuyên Vân Kiếm và cụm giếng làng vẽ lại), co ('vua' | 'to'), ro (độ rõ nút, phần trăm), can ('theo' | 'yen'), xa (tầm nhìn: 100, 125, 150, 180 phần trăm). Nhớ ở localStorage 'cai-dat'; âm lượng do am-thanh.js nhớ.
window.CaiDat = (() => {
  const KHO = 'cai-dat', MAC = { goc: 'cu', nhe: false, khung: false, rung: true, co: 'vua', ro: 100, can: 'theo', xa: 100 }; let v = { ...MAC }, the = 'am', hoi = 0;
  try { const c = JSON.parse(localStorage.getItem(KHO)) || {}; for (const k in MAC) if (typeof c[k] === typeof MAC[k]) v[k] = c[k]; } catch { /* chưa lưu gì */ }
  const khung = document.getElementById('khung'), tao = (t, c, cha, s = '') => { const e = Object.assign(document.createElement(t), { className: c, textContent: s }); cha?.append(e); return e; };
  const b = tao('div', '', khung), hop = tao('div', 'hop', b), nav = tao('nav', '', hop), dau = tao('div', 'dau', hop), ten = tao('h2', '', dau), x = tao('button', 'dong', dau, 'Đóng'), noi = tao('div', 'noi', hop), so = tao('p', '', khung); b.id = 'cai-dat'; b.hidden = true; so.id = 'so-khung'; so.hidden = true; hop.setAttribute('role', 'dialog'); hop.setAttribute('aria-label', 'Cài đặt');
  function ap() { khung.classList.toggle('can-co-dinh', v.can === 'yen'); khung.style.removeProperty('--ro'); document.documentElement.style.setProperty('--ro', v.ro / 100); so.hidden = !v.khung; window.NutMap?.co(); window.Chieu?.doCo?.(); window.Di?.canh?.()?.doiGoc?.(); window.Di?.doCo?.(); }
  function dat(k, x) { v[k] = x; try { localStorage.setItem(KHO, JSON.stringify(v)); } catch { /* máy chặn lưu thì chỉ nhớ lượt này */ } ap(); }
  const muc = (t, ta) => { const e = tao('div', 'hang-cd', noi), s = tao('span', '', e, t); if (ta) tao('small', '', s, ta); return e; };
  function chon(t, ta, ds, nay, f) { const e = muc(t, ta), g = tao('div', 'chon', e); g.setAttribute('role', 'group'); g.setAttribute('aria-label', t); for (const [k, n] of ds) { const q = tao('button', '', g, n); q.setAttribute('aria-pressed', k === nay); q.onclick = () => { f(k); for (const w of g.children) w.setAttribute('aria-pressed', w === q); }; } }
  const bat = (t, ta, k) => chon(t, ta, [[true, 'Bật'], [false, 'Tắt']], v[k], y => dat(k, y));
  function keo(t, nay, min, f) { // thanh kéo tự làm vì khung có thể đang xoay 90 độ, thanh của trình duyệt kéo ngược hướng
    const e = tao('div', 'keo', muc(t)), r = tao('div', 'ray', e), n = tao('b', '', e); tao('i', '', r); r.tabIndex = 0; r.setAttribute('role', 'slider'); r.setAttribute('aria-label', t); r.setAttribute('aria-valuemin', min); r.setAttribute('aria-valuemax', 100); let giu = false;
    const ghi = y => { nay = Math.round(Math.max(min, Math.min(100, y)) / 5) * 5; r.style.setProperty('--v', (nay - min) / (100 - min) * 100 + '%'); n.textContent = nay; r.setAttribute('aria-valuenow', nay); }, theo = e => { const o = r.getBoundingClientRect(), p = ngang.xoay ? (e.clientY - o.top) / o.height : (e.clientX - o.left) / o.width, cu = nay; ghi(min + p * (100 - min)); if (nay !== cu) f(nay); }; ghi(nay);
    r.onpointerdown = e => { giu = true; try { r.setPointerCapture(e.pointerId); } catch { /* con trỏ giả lập */ } theo(e); }; r.onpointermove = e => { if (giu) theo(e); }; r.onpointerup = r.onpointercancel = () => { giu = false; }; r.onkeydown = e => { const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key]; if (d) { e.preventDefault(); ghi(nay + d); f(nay); } };
  }
  function nut(t, ta, chu, f, c = '') { const q = tao('button', c, muc(t, ta), chu); q.onclick = () => f(q); }
  const veSanh = () => { try { sessionStorage.removeItem('ttpvp-mo-lai'); } catch { /* không có thì thôi */ } if (location.hash) location.hash = ''; location.reload(); };
  const THE = {
    am: ['Âm thanh', () => { const m = Am.muc; keo('Nhạc nền', m.nhac, 0, y => Am.datMuc('nhac', y)); keo('Tiếng động', m.tieng, 0, y => Am.datMuc('tieng', y)); }],
    hinh: ['Hình ảnh', () => { chon('Tầm nhìn', 'Xa thì thấy rộng, nặng máy hơn', [[100, 'Gần'], [125, 'Vừa'], [150, 'Xa'], [180, 'Rất xa']], v.xa, y => dat('xa', y)); chon('Chất lượng', 'Nhẹ máy: vẽ 30 khung hình mỗi giây, đỡ nóng và đỡ giật', [[false, 'Đẹp'], [true, 'Nhẹ máy']], v.nhe, y => dat('nhe', y)); chon('Góc nhìn', 'Bản thử: máy quay nhìn trước, giếng Vãn Hòa thôn vẽ lại', [['cu', 'Cũ'], ['moi', 'Thử mới']], v.goc, y => dat('goc', y)); bat('Rung màn hình', 'Khi đòn mạnh trúng', 'rung'); bat('Hiện số khung hình', '', 'khung'); }],
    khien: ['Điều khiển', () => { chon('Cần di chuyển', '', [['theo', 'Theo ngón tay'], ['yen', 'Đứng yên']], v.can, y => dat('can', y)); chon('Cỡ nút đánh', 'Màn thấp thì chỉ to lên vừa đủ chỗ', [['vua', 'Vừa'], ['to', 'To']], v.co, y => dat('co', y)); keo('Độ rõ của nút', v.ro, 40, y => dat('ro', y)); }],
    choi: ['Trò chơi', () => {
      if (window.Ham?.trong) { chon('Nhân vật', 'Bản 3D mới có áo Kiếm tông, chỉ chạy thử trong hầm này', [[true, '3D mới'], [false, 'Cũ']], Nguoi3D.mo, y => Ham.nguoi(y)); chon('Cháy và dập', 'Bản nháp, tắt sẵn. Bật lên thì có nút lửa và nước', [[false, 'Tắt'], [true, 'Bật']], Ham.lua, y => Ham.batLua(y)); nut('Rời Hầm mỏ', '', 'Ra', () => { dong(); Ham.ra(); }); return; }
      nut('Khu thử Hầm mỏ', 'Góc nhìn thẳng 40° và nhân vật 3D mới. Không thuộc truyện, chơi xong quay lại đúng chỗ cũ', 'Vào', () => { dong(); Ham.vao(); });
      const t = window.Truyen?.dang; if (t) nut('Lưu ngay', 'Game vẫn tự lưu vài giây một lần', 'Lưu', q => { q.textContent = Truyen.luu() ? 'Đã lưu' : 'Chưa lưu được'; }); nut('Về Màn chính', t ? 'Truyện được lưu trước khi về' : '', 'Về', () => { if (t) Truyen.luu(); veSanh(); });
      if (t) nut('Chơi lại từ đầu', 'Xoá cả truyện, túi đồ, linh thạch và danh tiếng. Không lấy lại được', 'Xoá truyện', q => { if (hoi++) return Truyen.xoa() && veSanh(); q.classList.add('nguy'); q.textContent = 'Bấm lần nữa để xoá'; setTimeout(() => { hoi = 0; q.classList.remove('nguy'); q.textContent = 'Xoá truyện'; }, 3500); });
    }],
  };
  for (const [k, [t]] of Object.entries(THE)) { const q = tao('button', '', nav, t); q.dataset.the = k; q.onclick = () => { the = k; ve(); }; }
  function ve() { hoi = 0; ten.textContent = THE[the][0]; for (const q of nav.children) q.setAttribute('aria-pressed', q.dataset.the === the); noi.replaceChildren(); THE[the][1](); noi.scrollTop = 0; }
  function mo() { if (!b.hidden || !window.Di?.canh()?.L || window.Truyen?.dung) return; NutMap.dung(); Di.thaCan(); window.NhanVat?.tat(); ve(); b.hidden = false; x.focus({ preventScroll: true }); }
  const dong = () => { b.hidden = true; }; x.onclick = dong; b.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === b) dong(); });
  addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey) return; if (b.hidden) { if (e.code === 'KeyO' && !e.repeat) mo(); return; } if (e.key === 'Escape' || e.code === 'KeyO') { e.stopImmediatePropagation(); dong(); } else if (!b.contains(e.target)) e.stopImmediatePropagation(); }, true);
  document.getElementById('m-cai').onclick = mo; let cu = 0; setInterval(() => { const n = window.Di?.soKhung || 0; if (v.khung) so.textContent = `${n - cu} khung/giây`; cu = n; }, 1000); ap();
  return { mo, dong, lay: k => v[k], dat, get dangMo() { return !b.hidden; } };
})();
