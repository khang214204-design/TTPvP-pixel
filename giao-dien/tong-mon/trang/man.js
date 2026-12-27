// Màn Tông môn, bản thử: xem 16 sơn môn trên bản đồ, gia nhập, học chiêu, đổi phái. Dữ liệu ở tong-mon.js.
// Tải lại trang là về như đầu. Nút quay lại chưa nối vào đâu.
{
const $ = id => document.getElementById(id), tao = (t, c = '', s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }, so = LUAT;
let chon = PHAI[0], o = null, lt = so.linhThach, hoi = false, bao = 0; const da = {}, cong = {}; // da[phái]: số chiêu đã học; cong[phái]: cống hiến
const NHAN = { 'Đánh': 'xanh', 'Đạn': 'xanh', 'Phá đỡ': 'do', 'Vùng': 'cam', 'Thân': 'luc' };
const hinh = p => { const i = new Image(); i.src = `hinh/p-${p.id}.webp`; i.alt = ''; i.draggable = false; return i; }, noi = s => { const b = $('bao'); b.textContent = s; b.classList.add('hien'); clearTimeout(bao); bao = setTimeout(() => b.classList.remove('hien'), 2600); };

PHAI.forEach(p => { const b = p.nut = tao('button', 'moc' + (p.npc ? ' npc' : '')); b.style.left = p.x / 9.48 + '%'; b.style.top = p.y / 6.51 + '%'; const h = tao('span'); h.append(hinh(p)); b.append(h, tao('b', '', p.ten)); b.onclick = () => { chon = p; hoi = false; ve(); $('noi-dung').scrollTop = 0; }; $('ban-do').append(b); });

function ve() {
  for (const p of PHAI) { p.nut.setAttribute('aria-pressed', p === chon); p.nut.classList.toggle('minh', p === o); p.nut.setAttribute('aria-label', p.ten + (p === o ? ', phái của bạn' : '')); }
  $('dang').textContent = o ? 'Đệ tử ' + o.ten : 'Chưa vào phái'; $('tien').textContent = `${lt} linh thạch`;
  const p = chon, [vung, bac] = VUNG[p.vung], nd = $('noi-dung'), dau = tao('div', 'dau'), t = tao('div'), minh = p === o;
  t.append(tao('h2', 'serif', p.ten), tao('p', 'vai', `${vung}, ${p.phe}`), tao('p', 'loi', p.loi)); dau.append(hinh(p), t); const ds = [dau, tao('p', 'rieng')]; ds[1].append(tao('b', '', p.rieng[0]), ': ' + p.rieng[1]);
  if (p.npc) { const u = tao('ul', 'vai-tro'); p.vai.forEach(s => u.append(tao('li', '', s))); ds.push(u); }
  else {
    const u = tao('ul', 'chieu'); p.chieu.forEach(([ten, ta, nhan], i) => {
      const l = tao('li'), c = tao('div'), h = tao('h3'); h.append(ten, ' '); if (i === 3) h.append(tao('i', 'tk', 'Tuyệt kỹ'), ' '); if (nhan) h.append(tao('i', NHAN[nhan], nhan)); c.append(h, tao('p', '', ta)); l.append(c); const n = da[p.id] || 0;
      if (i < n) l.append(tao('span', 'da', 'Đã học')); else if (minh) { const b = tao('button', 'hoc', `Học, ${so.gia[i]} cống hiến`); b.disabled = i > n; b.onclick = () => { if ((cong[p.id] || 0) < so.gia[i]) return noi(`Còn thiếu ${so.gia[i] - (cong[p.id] || 0)} cống hiến. Làm việc cho phái để có thêm.`); cong[p.id] -= so.gia[i]; da[p.id] = i + 1; noi(`Đã học ${ten}`); ve(); }; l.append(b); }
      u.append(l); }); ds.push(u);
    const x = tao('p', 'them'); x.append(tao('b', '', 'Né: '), p.ne + '. ', tao('b', '', 'Vật bay: '), p.bay + '.'); ds.push(x);
  }
  nd.replaceChildren(...ds);
  const c = $('chan'); c.className = hoi ? 'hoi' : ''; const g = tao('p'), nut = (s, f, phu) => { const b = tao('button', phu ? 'phu' : 'nut serif', s); b.onclick = f; return b; };
  if (p.npc) { g.textContent = 'Gặp họ ở Thành cảng và các phường thị.'; c.replaceChildren(g); }
  else if (minh) { g.textContent = `Cống hiến: ${cong[p.id] || 0}`; c.replaceChildren(g, nut(`Làm việc cho phái, +${so.congHien}`, () => { cong[p.id] = (cong[p.id] || 0) + so.congHien; ve(); })); }
  else if (hoi) { g.textContent = `Rời ${o.ten}? Chiêu đã học được cất lại, quay về là dùng tiếp.`; c.replaceChildren(g, nut('Thôi', () => { hoi = false; ve(); }, 1), nut(`Đổi, ${so.doi} linh thạch`, () => { if (lt < so.doi) { hoi = false; ve(); return noi('Không đủ linh thạch'); } lt -= so.doi; vao(p); })); }
  else { g.textContent = p.vung === 'trung' ? 'Vào phái ở Đài thu đồ, Thanh Hà thành, hoặc tới thẳng sơn môn.' : `Vào phái ở Đài thu đồ, Thanh Hà thành. Tới sơn môn khi đạt ${bac}.`; c.replaceChildren(g, nut(o ? 'Đổi sang phái này' : 'Gia nhập', () => { if (o) { hoi = true; ve(); } else vao(p); })); }
  mo();
}
function vao(p) { o = p; hoi = false; da[p.id] ||= 1; cong[p.id] ||= 0; noi(`Bạn đã là đệ tử ${p.ten}`); ve(); }
const mo = () => { const e = $('noi-dung'); e.classList.toggle('con', e.scrollHeight - e.scrollTop - e.clientHeight > 4); }; $('noi-dung').onscroll = mo;
// khung đang xoay thì trình duyệt không cuộn đúng hướng, nên tự cuộn theo tay
let keo = null; const K = $('khung');
K.addEventListener('pointerdown', e => { const c = ngang.xoay && e.target.closest('.cuon'); keo = c ? { c, y: ngang.diem(e)[1], t: c.scrollTop, di: false } : null; });
K.addEventListener('pointermove', e => { if (!keo) return; const d = ngang.diem(e)[1] - keo.y; if (Math.abs(d) > 8) keo.di = true; if (keo.di) keo.c.scrollTop = keo.t - d; });
K.addEventListener('pointercancel', () => { keo = null; });
K.addEventListener('click', e => { if (keo?.di) { e.stopPropagation(); e.preventDefault(); } keo = null; }, true);
ngang.khi = () => { K.classList.toggle('xoay', ngang.xoay); mo(); }; ve(); ngang.khi();
}
