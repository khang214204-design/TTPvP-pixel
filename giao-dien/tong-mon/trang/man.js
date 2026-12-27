// Màn Tông môn, bản thử 3: xem 16 sơn môn trên bản đồ, bái nhập, chọn chức việc, học và luyện sách, lên bậc, chuyển phái. Dữ liệu ở tong-mon.js, luật ở LUAT.
// Tải lại trang là về như đầu. Nút quay lại chưa nối vào đâu. Bản thử bỏ qua cảnh giới; tỉ thí và luyện chiêu bấm là xong, nối map rồi mới đánh thật.
{
const $ = id => document.getElementById(id), tao = (t, c = '', s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }, L = LUAT;
let chon = PHAI[0], o = null, the = 'kinh', tang = 1, hoi = false, bao = 0, mang = [], tk = -1, linh = 0, thay = false; // the: thẻ đang mở; mang: ba chiêu đem theo, dạng 'phái/số'; tk: tuyệt kỹ đem theo; thay: đang chọn trưởng lão
const ho = {}; // ho[phái] = { hoc: Map số cuốn → số lần đã luyện trúng, cong: cống hiến còn, tong: tổng đã làm, bac, chuc, do: món đã được, loc: đã nhận bổng lộc hôm nay }
const khoa = (p, i) => p.id + '/' + i, cuaPhai = k => k.split('/')[0], laNgoai = k => cuaPhai(k) !== o?.id, theoTang = (p, t) => p.sach.map((c, i) => [i, c]).filter(x => x[1].tang === t), xong = (h, i) => h?.hoc.get(i) >= L.luyen;
const MAU = { 'Đánh': 'xanh', 'Đạn': 'xanh', 'Phá đỡ': 'do', 'Vùng': 'cam', 'Thân': 'luc', 'Một mục tiêu': 'xanh', 'Đường thẳng': 'xanh', 'Quạt': 'xanh', 'Quanh mình': 'cam', 'Bẫy': 'do', 'Hộ thân': 'luc', 'Tuyệt kỹ': 'tk' }, TEN_TANG = ['', 'Tầng một', 'Tầng hai', 'Tầng ba'];
const hinh = p => { const i = new Image(); i.src = `hinh/p-${p.id}.webp`; i.alt = ''; i.draggable = false; return i; }, noi = s => { const b = $('bao'); b.textContent = s; b.classList.add('hien'); clearTimeout(bao); bao = setTimeout(() => b.classList.remove('hien'), 2600); };

PHAI.forEach(p => { const b = p.nut = tao('button', 'moc' + (p.npc ? ' npc' : '')); b.style.left = p.x / 9.48 + '%'; b.style.top = p.y / 6.51 + '%'; const h = tao('span'); h.append(hinh(p)); b.append(h, tao('b', '', p.ten)); b.onclick = () => { chon = p; hoi = false; ve(1); }; $('ban-do').append(b); });

const tenChieu = c => { const h = tao('h3'); h.append(c.ten, ' '); for (const n of [c.loai, c.nhan]) if (n) h.append(tao('i', MAU[n], n), ' '); return h; };
const nutNho = (s, f, tat) => { const b = tao('button', 'hoc', s); b.disabled = !!tat; b.onclick = f; return b; }, ul = (...c) => { const u = tao('ul', 'chieu'); u.append(...c); return u; }, them = s => tao('p', 'them', s), dauMuc = s => tao('h3', 'tang', s);
function dong(ten, ta, cuoi) { const l = tao('li'), c = tao('div'); c.append(tao('h3', '', ten), tao('p', '', ta)); l.append(c); if (cuoi) l.append(cuoi); return l; }
function sach(p, i, cuoi) { // chỉ ghi tên; chạm tên thì mở Công pháp, miêu tả nằm ở đó
  const l = tao('li'), b = tao('button', 'ten'), c = p.sach[i]; b.append(tenChieu(c)); b.setAttribute('aria-label', c.ten + ', xem miêu tả'); b.onclick = () => moCong(p, i); l.append(b); if (cuoi) l.append(cuoi); return l;
}
function moCong(p, i) { // Thông tin nhân vật, mục Công pháp: các cuốn cùng tầng
  $('bao').classList.remove('hien'); const h = ho[p.id], c = p.sach[i], k = khoa(p, i), dang = mang.includes(k) || p === o && i === tk, giu = h && (c.tang < 3 || h.bac);
  $('cp-phai').textContent = `${p.ten}, ${TEN_TANG[c.tang].toLowerCase()}`; $('cp-ds').replaceChildren(...theoTang(p, c.tang).map(([j, x]) => { const b = tao('button', '', x.ten); b.setAttribute('aria-pressed', j === i); b.onclick = () => moCong(p, j); return b; }));
  const t = tenChieu(c); t.className = 'lon'; $('cp-ct').replaceChildren(t, tao('p', 'mota', c.ta), them(!h?.hoc.has(i) ? 'Chưa học.' : !giu ? 'Đã học, đang bị khoá. Lên lại Nội môn thì mở.' : !xong(h, i) ? `Đã học, luyện được ${h.hoc.get(i)}/${L.luyen}.` : dang ? 'Đã học, đang mang.' : 'Đã học, chưa mang.')); $('cong-phap').hidden = false;
}
$('cp-dong').onclick = () => { $('cong-phap').hidden = true; };
function nutMang(k) {
  const co = mang.includes(k), b = nutNho(co ? 'Đang mang' : 'Mang', () => {
    if (co) mang = mang.filter(x => x !== k); else if (laNgoai(k) && mang.some(laNgoai)) return noi('Mỗi trận chỉ mang một chiêu ngoài phái'); else if (mang.length >= L.mang) return noi(`Chỉ mang ${L.mang} chiêu, bỏ bớt một chiêu trước`); else mang.push(k); ve(); });
  b.setAttribute('aria-pressed', co); return b;
}
function nutSach(p, i) { // nút cuối dòng: học, luyện hoặc mang
  const h = ho[p.id], c = p.sach[i], n = h.hoc.get(i);
  if (n === undefined) {
    const dau = c.tang === 1 ? !h.hoc.size : c.tang === 3 && ![...h.hoc.keys()].some(j => p.sach[j].tang === 3), gia = dau ? 0 : L.gia[c.tang], can = c.tang === 1 || dau ? c.tang === 1 ? 0 : 1 : c.tang === 2 ? 1 : 2;
    return nutNho(dau ? c.tang === 3 ? 'Xin sư phụ dạy' : 'Học miễn phí' : `Học, ${gia} cống hiến`, () => { if (h.bac < can) return noi(`Phải là ${L.bac[can][0]}`); if (h.cong < gia) return noi(`Còn thiếu ${gia - h.cong} cống hiến. Làm việc ở Điện Chấp sự.`); h.cong -= gia; h.hoc.set(i, 0); noi(`Đã học ${c.ten}. Luyện trúng ${L.luyen} lần là dùng được.`); ve(); }, h.bac < can);
  }
  if (c.tang === 3 && !h.bac) return tao('span', 'da', 'Đang khoá');
  if (n < L.luyen) { const b = nutNho(`Luyện ${n}/${L.luyen}`, () => { h.hoc.set(i, n + 1); if (n + 1 === L.luyen) { if (c.tang === 3) { if (tk < 0) tk = i; } else if (mang.length < L.mang) mang.push(khoa(p, i)); noi(`${c.ten} đã dùng được`); } ve(); }); b.classList.add('chua'); return b; }
  if (c.tang < 3) return nutMang(khoa(p, i)); const b = nutNho(tk === i ? 'Đang mang' : 'Mang', () => { tk = tk === i ? -1 : i; ve(); }); b.setAttribute('aria-pressed', tk === i); return b;
}
const chiaLoai = (p, ds, f) => { const ra = []; let cu; for (const [i, c] of ds) { if (c.loai !== cu && c.loai && c.tang < 3) ra.push(tao('p', 'nhom', (cu = c.loai))); const l = ra.at(-1)?.tagName === 'UL' ? ra.at(-1) : (ra.push(ul()), ra.at(-1)); const e = f(i); if (c.loai && c.tang < 3) e.querySelector('i')?.remove(); l.append(e); } return ra; };
function gioiThieu(p) {
  const x = tao('p', 'them'), r = tao('p', 'rieng'); r.append(tao('b', '', p.rieng[0]), ': ' + p.rieng[1]);
  if (p.npc) { const u = tao('ul', 'vai-tro'); p.vai.forEach(s => u.append(tao('li', '', s))); return [r, u]; }
  x.append(tao('b', '', 'Né: '), p.ne + '. ', tao('b', '', 'Vật bay: '), p.bay + '.');
  if (p.sach.length < 10) return [r, ul(...p.sach.map((_, i) => sach(p, i))), x];
  const loai = [...new Set(p.sach.map(c => c.loai))]; return [r, dauMuc(`Đủ ${p.sach.length} cuốn`), ul(...loai.map(l => { const ds = p.sach.filter(c => c.loai === l), e = dong(`${l}, ${ds.length} cuốn`, ds.map(c => c.ten).join(', ')), n = nutNho('Xem', () => moCong(p, p.sach.indexOf(ds[0]))); n.setAttribute('aria-label', 'Xem ' + l); e.append(n); return e; })), x];
}
function kinhCac(p) {
  const h = ho[p.id], ngoai = PHAI.flatMap(q => q !== p && ho[q.id] ? [...ho[q.id].hoc.keys()].filter(i => q.sach[i].tang < 3 && xong(ho[q.id], i)).map(i => sach(q, i, nutMang(khoa(q, i)))) : []), t = tao('div', 'the nho'); if (tang === 4 && !ngoai.length) tang = 1;
  for (const [k, s] of [[1, 'Tầng một'], [2, 'Tầng hai'], [3, 'Tầng ba'], ...(ngoai.length ? [[4, 'Ngoài phái']] : [])]) { const b = tao('button', '', s); b.setAttribute('aria-pressed', tang === k); b.onclick = () => { tang = k; ve(1); }; t.append(b); }
  const ds = tang < 4 ? theoTang(p, tang) : [], dau = tang === 4 ? 'Mỗi trận mang tối đa một chiêu ngoài phái.' : tang === 1 ? 'Mở cho Ngoại môn.' : tang === 2 ? h.bac ? 'Mở cho Nội môn.' : 'Lên Nội môn thì mở.' : h.bac > 1 ? 'Tuyệt kỹ, mở cho Chân truyền.' : h.bac ? 'Tuyệt kỹ. Sư phụ dạy một, tự chọn; còn lại chờ lên Chân truyền.' : 'Tuyệt kỹ. Lên Nội môn thì sư phụ dạy một.';
  return [t, them(`${dau} Đang mang ${mang.length}/${L.mang} chiêu, ${tk < 0 ? 0 : 1}/1 tuyệt kỹ.`), ...(tang === 4 ? [ul(...ngoai)] : chiaLoai(p, ds, i => sach(p, i, nutSach(p, i)))), ...(p.sach.length < L.du && tang < 4 ? [them(ds.length ? 'Các cuốn khác đang soạn.' : 'Sách tầng này đang soạn.')] : [])];
}
const chonChuc = (h, dau) => ul(...L.chuc.map(([ten, ta, , mon], i) => { const b = nutNho(h.chuc === i ? 'Đang giữ' : 'Nhận', () => { h.chuc = i; if (dau) { the = 'kinh'; tang = 1; noi('Chọn một cuốn ở tầng một để học miễn phí.'); } ve(1); }, h.chuc === i); return dong(ten, `${ta} Được thêm ${mon.toLowerCase()}.`, b); }));
function chapSu(p) {
  const h = ho[p.id], [ten, , c, mon] = L.chuc[h.chuc], [, , , lt, cg] = L.bac[h.bac], ke = L.bac[h.bac + 1], thieu = ke ? ke[2] - h.tong : 0, co = Object.entries(h.do).map(([t, n]) => `${t} ${n}`).join(', ');
  const len = () => { if (thieu > 0) return noi(`Tổng cống hiến còn thiếu ${thieu}`); if (h.bac === 1) { thay = true; return ve(1); } h.bac = 1; the = 'kinh'; tang = 3; noi('Thắng tỉ thí, đã vào Nội môn. Xin sư phụ dạy một tuyệt kỹ.'); ve(1); };
  if (thay) return [dauMuc('Chọn trưởng lão'), them('Thắng một đệ tử của người đó thì được nhận làm chân truyền.'), ul(...L.truongLao.map(t => dong(t, 'Đấu một trận với đệ tử của người này.', nutNho('Thách đấu', () => { h.bac = 2; h.su = t; thay = false; the = 'kinh'; tang = 3; noi(`${t} nhận bạn làm chân truyền`); ve(1); })))), nutNho('Quay lại', () => { thay = false; ve(1); })];
  return [dauMuc('Chức việc: ' + ten), ul(dong('Làm việc hôm nay', `Được ${c} cống hiến và 1 ${mon.toLowerCase()}.`, nutNho('Làm', () => { h.cong += c; h.tong += c; h.do[mon] = (h.do[mon] || 0) + 1; ve(); })), dong('Bổng lộc mỗi ngày', `${lt} linh thạch, ${cg} cống hiến. Không vào chơi cũng không bị phạt.`, nutNho(h.loc ? 'Đã nhận' : 'Nhận', () => { h.loc = true; linh += lt; h.cong += cg; h.tong += cg; ve(); }, h.loc))),
    them(`Tổng đã làm ${h.tong}, còn lại ${h.cong}. Linh thạch ${linh}.${co ? ` Đã được: ${co}.` : ''}`), ...(h.loc ? [nutNho('Qua ngày mới (nút thử)', () => { for (const x of Object.values(ho)) x.loc = false; ve(); })] : []),
    dauMuc('Lên bậc'), ul(ke ? dong(`Lên ${ke[0]}`, `Cần đạt ${ke[1]}, tổng cống hiến ${ke[2]}, ${h.bac ? 'chọn trưởng lão rồi thắng đệ tử của người đó' : 'thắng tỉ thí'}.`, nutNho(h.bac ? 'Chọn trưởng lão' : 'Dự tỉ thí', len)) : dong('Trưởng lão', `Bạn là chân truyền của ${h.su}. Bậc trên cần Nguyên Anh, để dành cho bản online.`)), dauMuc('Đổi chức việc'), chonChuc(h)];
}
function ve(dau) { // dau: cuộn về đầu
  for (const p of PHAI) { p.nut.setAttribute('aria-pressed', p === chon); p.nut.classList.toggle('minh', p === o); p.nut.setAttribute('aria-label', p.ten + (p === o ? ', phái của bạn' : '')); }
  const hm = o && ho[o.id], p = chon, [vung, bac] = VUNG[p.vung], minh = p === o, moi = minh && hm.chuc < 0, ds = [];
  $('dang').textContent = o ? `${o.ten}, ${L.bac[hm.bac][0]}` : 'Chưa vào phái'; $('tien').hidden = !o; if (o) $('tien').textContent = `${hm.cong} cống hiến`;
  if (minh && !moi) { const t = tao('div', 'the'); for (const [k, s] of [['phai', 'Phái'], ['kinh', 'Tàng Kinh Các'], ['viec', 'Điện Chấp sự']]) { const b = tao('button', '', s); b.setAttribute('aria-pressed', the === k); b.onclick = () => { the = k; thay = false; ve(1); }; t.append(b); } $('cac-the').replaceChildren(t); } else $('cac-the').replaceChildren();
  if (moi) ds.push(tao('h2', 'serif', 'Chọn chức việc'), them('Đệ tử mới nào cũng có một việc để kiếm cống hiến. Đổi lúc nào cũng được.'), chonChuc(hm, 1));
  else if (!minh || the === 'phai') { const dau = tao('div', 'dau'), t = tao('div'); t.append(tao('h2', 'serif', p.ten), tao('p', 'vai', `${vung}, ${p.phe}`), tao('p', 'loi', p.loi)); dau.append(hinh(p), t); ds.push(dau, ...gioiThieu(p)); }
  else ds.push(...(the === 'kinh' ? kinhCac(p) : chapSu(p)));
  $('noi-dung').replaceChildren(...ds); if (dau) $('noi-dung').scrollTop = 0;
  const c = $('chan'), g = tao('p'), nut = (s, f, phu) => { const b = tao('button', phu ? 'phu' : 'nut serif', s); b.onclick = f; return b; }; c.className = hoi ? 'hoi' : ''; c.hidden = minh;
  if (p.npc) { g.textContent = 'Gặp họ ở Thành cảng và các phường thị.'; c.replaceChildren(g); }
  else if (hoi) { g.textContent = `Rời ${o.ten}? Đi ngay, không phải chờ. Mất bậc và cống hiến còn lại, tuyệt kỹ bị khoá. Chiêu tầng một, tầng hai vẫn giữ.`; c.replaceChildren(g, nut('Thôi', () => { hoi = false; ve(); }, 1), nut('Tạ sư, rời phái', () => vao(p))); }
  else if (!minh) { g.textContent = p.vung === 'trung' ? 'Vào phái ở Đài thu đồ hoặc tới thẳng sơn môn.' : `Sơn môn mở khi đạt ${bac}. Trước đó gặp người đại diện ở thành.`; c.replaceChildren(g, nut(o ? 'Chuyển sang phái này' : 'Bái nhập', () => { if (o) { hoi = true; ve(); } else vao(p); })); }
  mo();
}
function vao(p) {
  if (o) Object.assign(ho[o.id], { cong: 0, tong: 0, bac: 0, su: '' }); o = p; hoi = thay = false; the = 'kinh'; tang = 1; tk = -1; const h = ho[p.id] ||= { hoc: new Map(), cong: 0, tong: 0, bac: 0, chuc: -1, do: {}, loc: false, su: '' };
  mang = [...[...h.hoc.keys()].filter(i => xong(h, i) && p.sach[i].tang < 3).map(i => khoa(p, i)).slice(0, L.mang), ...mang.filter(k => cuaPhai(k) !== p.id).slice(0, 1)].slice(0, L.mang); noi(h.chuc < 0 ? `Đã vào ${p.ten}` : `Bạn trở lại ${p.ten}`); ve(1);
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
