// Màn Tông môn, bản thử: xem 16 sơn môn trên bản đồ, gia nhập, chọn sách ở Tàng Kinh Các, làm việc, tỉ thí, chuyển phái. Dữ liệu ở tong-mon.js.
// Tải lại trang là về như đầu. Nút quay lại chưa nối vào đâu.
{
const $ = id => document.getElementById(id), tao = (t, c = '', s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }, so = LUAT;
let chon = PHAI[0], o = null, the = 'kinh', hoi = false, bao = 0, mang = []; // the: thẻ đang mở; mang: khoá chiêu đang đem theo, dạng 'phái/số'
const ho = {}; // ho[phái] = { hoc: Set số chiêu, cong: cống hiến còn, tong: cống hiến từ khi vào, bac }
const SACH = p => [0, 1, 2].map(i => [i, p.chieu[i]]).concat((p.them || []).map((c, i) => [10 + i, c])), khoa = (p, i) => p.id + '/' + i, cuaPhai = k => k.split('/')[0], laNgoai = k => cuaPhai(k) !== o?.id;
const NHAN = { 'Đánh': 'xanh', 'Đạn': 'xanh', 'Phá đỡ': 'do', 'Vùng': 'cam', 'Thân': 'luc' };
const hinh = p => { const i = new Image(); i.src = `hinh/p-${p.id}.webp`; i.alt = ''; i.draggable = false; return i; }, noi = s => { const b = $('bao'); b.textContent = s; b.classList.add('hien'); clearTimeout(bao); bao = setTimeout(() => b.classList.remove('hien'), 2600); };

PHAI.forEach(p => { const b = p.nut = tao('button', 'moc' + (p.npc ? ' npc' : '')); b.style.left = p.x / 9.48 + '%'; b.style.top = p.y / 6.51 + '%'; const h = tao('span'); h.append(hinh(p)); b.append(h, tao('b', '', p.ten)); b.onclick = () => { chon = p; hoi = false; ve(); $('noi-dung').scrollTop = 0; }; $('ban-do').append(b); });

const tenChieu = ([ten, , nhan], tk) => { const h = tao('h3'); h.append(ten, ' '); if (tk) h.append(tao('i', 'tk', 'Tuyệt kỹ'), ' '); if (nhan) h.append(tao('i', NHAN[nhan], nhan)); return h; };
function dong([ten, ta], cuoi) { const l = tao('li'), c = tao('div'); c.append(tao('h3', '', ten), tao('p', '', ta)); l.append(c); if (cuoi) l.append(cuoi); return l; }
function sach(p, i, cuoi) { // chỉ ghi tên; chạm tên thì mở Công pháp, miêu tả nằm ở đó
  const l = tao('li'), b = tao('button', 'ten'), c = i === 3 ? p.chieu[3] : SACH(p).find(x => x[0] === i)[1]; b.append(tenChieu(c, i === 3)); b.setAttribute('aria-label', c[0] + ', xem miêu tả'); b.onclick = () => moCong(p, i); l.append(b); if (cuoi) l.append(cuoi); return l;
}
function moCong(p, i) { // Thông tin nhân vật, mục Công pháp
  $('bao').classList.remove('hien'); const h = ho[p.id], ds = [...SACH(p).map(([j, c]) => [j, c]), [3, p.chieu[3]]], c = ds.find(x => x[0] === i)[1], co = i === 3 ? h?.bac : h?.hoc.has(i), k = khoa(p, i);
  $('cp-phai').textContent = p.ten; $('cp-ds').replaceChildren(...ds.map(([j, x]) => { const b = tao('button', '', x[0]); b.setAttribute('aria-pressed', j === i); b.onclick = () => moCong(p, j); return b; }));
  const t = tenChieu(c, i === 3); t.className = 'lon'; $('cp-ct').replaceChildren(t, tao('p', 'mota', c[1]), tao('p', 'them', co ? (mang.includes(k) || i === 3 && p === o ? 'Đã học, đang mang.' : 'Đã học, chưa mang.') : i === 3 ? 'Chưa học. Sư phụ dạy khi vào Nội môn.' : `Chưa học. Có ở tầng một Tàng Kinh Các, ${p.ten}.`)); $('cong-phap').hidden = false;
}
$('cp-dong').onclick = () => { $('cong-phap').hidden = true; };
const nutNho = (s, f, tat) => { const b = tao('button', 'hoc', s); b.disabled = !!tat; b.onclick = f; return b; }, ul = (...c) => { const u = tao('ul', 'chieu'); u.append(...c); return u; };
function nutMang(k) {
  const co = mang.includes(k), b = nutNho(co ? 'Đang mang' : 'Mang', () => {
    if (co) mang = mang.filter(x => x !== k); else if (laNgoai(k) && mang.some(laNgoai)) return noi('Mỗi trận chỉ mang một chiêu ngoài phái'); else if (mang.length >= so.mang) return noi(`Chỉ mang ${so.mang} chiêu, bỏ bớt một chiêu trước`); else mang.push(k); ve(); });
  b.setAttribute('aria-pressed', co); return b;
}
function gioiThieu(p) {
  const x = tao('p', 'them'), r = tao('p', 'rieng'); r.append(tao('b', '', p.rieng[0]), ': ' + p.rieng[1]);
  if (p.npc) { const u = tao('ul', 'vai-tro'); p.vai.forEach(s => u.append(tao('li', '', s))); return [r, u]; }
  x.append(tao('b', '', 'Né: '), p.ne + '. ', tao('b', '', 'Vật bay: '), p.bay + '.');
  return [r, ul(...SACH(p).map(([i]) => sach(p, i)), sach(p, 3)), x];
}
function kinhCac(p) {
  const h = ho[p.id], ra = [tao('h3', 'tang', `Tầng một: Ngoại môn. Đang mang ${mang.length}/${so.mang}`)];
  ra.push(ul(...SACH(p).map(([i, c]) => sach(p, i, h.hoc.has(i) ? nutMang(khoa(p, i)) : nutNho(h.hoc.size ? `Học, ${so.gia} cống hiến` : 'Học miễn phí', () => { const g = h.hoc.size ? so.gia : 0; if (h.cong < g) return noi(`Còn thiếu ${g - h.cong} cống hiến. Nhận việc ở Điện Chấp sự.`); h.cong -= g; h.hoc.add(i); if (mang.length < so.mang) mang.push(khoa(p, i)); noi(`Đã học ${c[0]}`); ve(); })))));
  ra.push(tao('h3', 'tang', 'Tầng hai: Nội môn'), ul(sach(p, 3, tao('span', 'da', h.bac ? 'Sư phụ đã dạy' : 'Sư phụ dạy khi vào Nội môn'))), tao('p', 'them', 'Sau này có thêm hai nhánh của từng chiêu.'), tao('h3', 'tang', 'Tầng ba: Chân truyền'), tao('p', 'them', 'Bí truyền và đồ trấn phái. Chưa làm.'));
  const n = PHAI.flatMap(q => q !== p && ho[q.id] ? SACH(q).filter(([i]) => ho[q.id].hoc.has(i)).map(([i]) => sach(q, i, nutMang(khoa(q, i)))) : []);
  if (n.length) ra.push(tao('h3', 'tang', 'Chiêu ngoài phái, mang tối đa một'), ul(...n)); return ra;
}
function chapSu(p) {
  const h = ho[p.id], thieu = so.canTiThi - h.tong;
  return [tao('h3', 'tang', 'Nhận việc'), ul(...so.viec.map(([t, c]) => dong([t, `Được ${c} cống hiến`], nutNho('Làm', () => { h.cong += c; h.tong += c; ve(); })))), tao('h3', 'tang', 'Lên bậc'),
    ul(h.bac ? dong(['Chân truyền', 'Cần đạt Kim Đan và được sư phụ chọn. Chưa làm.']) : dong(['Tỉ thí lên Nội môn', `Cần đạt Trúc Cơ và làm đủ ${so.canTiThi} cống hiến. Bản thử bỏ qua cảnh giới.`], nutNho('Dự tỉ thí', () => { if (thieu > 0) return noi(`Còn thiếu ${thieu} cống hiến`); h.bac = 1; noi(`Đã vào Nội môn, sư phụ dạy ${p.chieu[3][0]}`); ve(); })))];
}
function ve() {
  for (const p of PHAI) { p.nut.setAttribute('aria-pressed', p === chon); p.nut.classList.toggle('minh', p === o); p.nut.setAttribute('aria-label', p.ten + (p === o ? ', phái của bạn' : '')); }
  $('dang').textContent = o ? `${o.ten}, ${BAC[ho[o.id].bac]}` : 'Chưa vào phái'; $('tien').hidden = !o; if (o) $('tien').textContent = `${ho[o.id].cong} cống hiến`;
  const p = chon, [vung, bac] = VUNG[p.vung], minh = p === o, ds = [];
  if (minh) { const t = tao('div', 'the'); for (const [k, s] of [['phai', 'Phái'], ['kinh', 'Tàng Kinh Các'], ['viec', 'Điện Chấp sự']]) { const b = tao('button', '', s); b.setAttribute('aria-pressed', the === k); b.onclick = () => { the = k; ve(); $('noi-dung').scrollTop = 0; }; t.append(b); } $('cac-the').replaceChildren(t); } else $('cac-the').replaceChildren();
  if (!minh || the === 'phai') { const dau = tao('div', 'dau'), t = tao('div'); t.append(tao('h2', 'serif', p.ten), tao('p', 'vai', `${vung}, ${p.phe}`), tao('p', 'loi', p.loi)); dau.append(hinh(p), t); ds.push(dau, ...gioiThieu(p)); }
  else ds.push(...(the === 'kinh' ? kinhCac(p) : chapSu(p)));
  $('noi-dung').replaceChildren(...ds);
  const c = $('chan'), g = tao('p'), nut = (s, f, phu) => { const b = tao('button', phu ? 'phu' : 'nut serif', s); b.onclick = f; return b; }; c.className = hoi ? 'hoi' : ''; c.hidden = minh;
  if (p.npc) { g.textContent = 'Gặp họ ở Thành cảng và các phường thị.'; c.replaceChildren(g); }
  else if (hoi) { g.textContent = `Rời ${o.ten}? Mất bậc và cống hiến, tuyệt kỹ bị khoá. Chiêu tầng một đã học vẫn giữ.`; c.replaceChildren(g, nut('Thôi', () => { hoi = false; ve(); }, 1), nut('Tạ sư, rời phái', () => vao(p))); }
  else if (!minh) { g.textContent = p.vung === 'trung' ? 'Vào phái ở Đài thu đồ hoặc tới thẳng sơn môn.' : `Vào phái ở Đài thu đồ. Sơn môn mở khi đạt ${bac}.`; c.replaceChildren(g, nut(o ? 'Chuyển sang phái này' : 'Bái nhập', () => { if (o) { hoi = true; ve(); } else vao(p); })); }
  mo();
}
function vao(p) {
  if (o) Object.assign(ho[o.id], { cong: 0, tong: 0, bac: 0 }); o = p; hoi = false; the = 'kinh'; const h = ho[p.id] ||= { hoc: new Set(), cong: 0, tong: 0, bac: 0 };
  mang = [...[...h.hoc].map(i => khoa(p, i)), ...mang.filter(k => cuaPhai(k) !== p.id).slice(0, 1)].slice(0, so.mang); noi(h.hoc.size ? `Bạn trở lại ${p.ten}` : `Đã vào ${p.ten}. Chọn một cuốn để học miễn phí.`); ve(); $('noi-dung').scrollTop = 0;
}
const mo = () => { const e = $('noi-dung'); e.classList.toggle('con', e.scrollHeight - e.scrollTop - e.clientHeight > 4); }; $('noi-dung').onscroll = mo;
// khung đang xoay thì trình duyệt không cuộn đúng hướng, nên tự cuộn theo tay
let keo = null; const K = $('khung');
K.addEventListener('pointerdown', e => { const c = ngang.xoay && e.target.closest('.cuon'); keo = c ? { c, y: ngang.diem(e)[1], t: c.scrollTop, di: false } : null; });
K.addEventListener('pointermove', e => { if (!keo) return; const d = ngang.diem(e)[1] - keo.y; if (Math.abs(d) > 8) keo.di = true; if (keo.di) keo.c.scrollTop = keo.t - d; });
K.addEventListener('pointercancel', () => { keo = null; });
K.addEventListener('click', e => { if (keo?.di) { e.stopPropagation(); e.preventDefault(); } keo = null; }, true);
ngang.khi = () => { K.classList.toggle('xoay', ngang.xoay); mo(); }; ve(); ngang.khi();
}
