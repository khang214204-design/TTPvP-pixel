// Thông tin nhân vật, mục Công pháp: tên và miêu tả từng chiêu đang mang. Mở bằng nút hình người hoặc phím N. Trong trận chỉ hiện tên chiêu.
window.NhanVat = (() => {
  const tao = (t, c, cha, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; cha?.append(e); return e; };
  const b = tao('section', '', null); b.id = 'nhan-vat'; b.hidden = true; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Thông tin nhân vật');
  const hop = tao('div', 'hop', b), dau = tao('div', 'dau', hop); tao('h2', '', dau, 'Thông tin nhân vật'); const phu = tao('span', '', dau), dong = tao('button', 'dong', dau, 'Đóng');
  const than = tao('div', 'than', hop), trai = tao('div', '', than), h3 = tao('h3', '', trai, 'Công pháp'), ds = tao('div', 'ds', trai), ct = tao('div', 'ct', than); document.getElementById('toi').before(b);
  let d, chon = 0, o = -1, xem = 0; // o: ô đang chọn sách, -1 là không chọn
  const NHOM = [['Một mục tiêu', ['Một mục tiêu']], ['Đường, quạt', ['Đường thẳng', 'Quạt']], ['Vùng, quanh mình', ['Vùng', 'Quanh mình']], ['Bẫy, hộ thân', ['Bẫy', 'Hộ thân']]], nhom = tao('div', 'nhom'); ds.before(nhom); // sách nhiều nên chia theo kiểu đánh
  const veSach = () => { // chọn sách cho một ô
    const v = Chieu.sach(o), m = v[xem], cu = d.ds[o]; hop.classList.add('chon'); h3.textContent = o === 3 ? 'Chọn tuyệt kỹ' : `Chọn chiêu cho ô ${o + 1}`; const thuoc = o < 3 && NHOM.find(n => n[1].includes(m.loai)); nhom.replaceChildren(...(thuoc ? NHOM : []).map(n => { const e = tao('button', '', null, n[0]); e.setAttribute('aria-pressed', n === thuoc); e.onclick = () => { xem = v.findIndex(x => n[1].includes(x.loai)); ve(); }; return e; })); ds.replaceChildren(...v.map((x, i) => { if (thuoc && !thuoc[1].includes(x.loai)) return null; const n = tao('button', ''); n.append(x.hinh); const g = tao('span', '', n, x.ten); tao('small', '', g, x.o >= 0 ? 'Đang mang' : x.loai); n.setAttribute('aria-pressed', i === xem); n.onclick = () => { xem = i; ve(); }; return n; }).filter(Boolean));
    ct.replaceChildren(); const g = tao('div', '', tao('div', 'ten', ct)); tao('b', '', g, m.ten); tao('small', '', g, (m.loai === 'Tuyệt kỹ' ? '' : m.loai + '. ') + m.phu); tao('p', '', ct, m.ta + '.'); const h = tao('div', 'hang', ct), mang = tao('button', 'chinh', h, m.o === o ? 'Đang ở ô này' : m.o >= 0 ? `Đổi chỗ với ${cu.ten}` : `Thay ${cu.ten}`), lui = tao('button', '', h, 'Quay lại'), bao = tao('small', 'bao', ct); bao.setAttribute('role', 'status'); mang.disabled = m.o === o;
    mang.onclick = () => { const e = Chieu.doiO(o, m.ma); if (e) { bao.textContent = e; return; } d = Chieu.congPhap(); chon = o; o = -1; ve(); }; lui.onclick = () => { o = -1; ve(); };
  };
  function ve() { if (o >= 0) return veSach(); hop.classList.remove('chon'); nhom.replaceChildren(); h3.textContent = 'Công pháp';
    const m = d.ds[chon]; phu.textContent = 'Phàm nhân, ' + d.phai; ds.replaceChildren(...d.ds.map((x, i) => { const n = tao('button', ''); n.append(i === chon ? x.hinh.cloneNode() : x.hinh, x.ten); if (i === chon && x.hinh.getContext) n.firstChild.getContext('2d').drawImage(x.hinh, 0, 0); n.setAttribute('aria-pressed', i === chon); n.onclick = () => { chon = i; ve(); }; return n; }));
    ct.replaceChildren(); const t = tao('div', 'ten', ct); t.append(m.hinh); const g = tao('div', '', t); tao('b', '', g, m.ten); if (m.phu) tao('small', '', g, m.phu); tao('p', '', ct, m.ta.replace(/\.?$/, '.')); if (m.nhan && m.nhan !== 'Tuyệt kỹ') tao('small', '', ct, 'Loại đòn: ' + m.nhan); if (m.doi) { const n = tao('button', 'chinh', ct, chon === 3 ? 'Đổi tuyệt kỹ' : 'Đổi chiêu'); n.onclick = () => { o = chon; xem = Math.max(0, Chieu.sach(o).findIndex(x => x.o === o)); ve(); }; }
  }
  function mo() { if (!window.Chieu?.n) return; d = Chieu.congPhap(); o = -1; chon = Math.min(chon, d.ds.length - 1); ve(); b.hidden = false; dong.focus({ preventScroll: true }); }
  const tat = () => { b.hidden = true; }; dong.onclick = tat; b.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === b) tat(); });
  addEventListener('keydown', e => { if (e.code === 'KeyN' && !e.repeat) b.hidden ? mo() : tat(); else if (e.code === 'Escape' && !b.hidden) tat(); });
  setInterval(() => { if (!b.hidden && window.Chieu?.n?.yen < .4) tat(); }, 200); // đang xem mà bị đánh thì đóng lại
  return { mo, tat };
})();
