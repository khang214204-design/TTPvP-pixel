// Thông tin nhân vật, mục Công pháp: tên và miêu tả từng chiêu đang mang. Mở bằng nút hình người hoặc phím N. Trong trận chỉ hiện tên chiêu.
window.NhanVat = (() => {
  const tao = (t, c, cha, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; cha?.append(e); return e; };
  const b = tao('section', '', null); b.id = 'nhan-vat'; b.hidden = true; b.setAttribute('role', 'dialog'); b.setAttribute('aria-label', 'Thông tin nhân vật');
  const hop = tao('div', 'hop', b), dau = tao('div', 'dau', hop); tao('h2', '', dau, 'Thông tin nhân vật'); const phu = tao('span', '', dau), dong = tao('button', 'dong', dau, 'Đóng');
  const than = tao('div', 'than', hop), trai = tao('div', '', than), ds = (tao('h3', '', trai, 'Công pháp'), tao('div', 'ds', trai)), ct = tao('div', 'ct', than); document.getElementById('toi').before(b);
  let d, chon = 0;
  function ve() {
    const m = d.ds[chon]; phu.textContent = 'Phàm nhân, ' + d.phai; ds.replaceChildren(...d.ds.map((x, i) => { const n = tao('button', ''); n.append(i === chon ? x.hinh.cloneNode() : x.hinh, x.ten); if (i === chon && x.hinh.getContext) n.firstChild.getContext('2d').drawImage(x.hinh, 0, 0); n.setAttribute('aria-pressed', i === chon); n.onclick = () => { chon = i; ve(); }; return n; }));
    ct.replaceChildren(); const t = tao('div', 'ten', ct); t.append(m.hinh); const g = tao('div', '', t); tao('b', '', g, m.ten); if (m.phu) tao('small', '', g, m.phu); tao('p', '', ct, m.ta.replace(/\.?$/, '.')); if (m.nhan && m.nhan !== 'Tuyệt kỹ') tao('small', '', ct, 'Loại đòn: ' + m.nhan);
  }
  function mo() { if (!window.Chieu?.n) return; d = Chieu.congPhap(); chon = Math.min(chon, d.ds.length - 1); ve(); b.hidden = false; dong.focus({ preventScroll: true }); }
  const tat = () => { b.hidden = true; }; dong.onclick = tat; b.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === b) tat(); });
  addEventListener('keydown', e => { if (e.code === 'KeyN' && !e.repeat) b.hidden ? mo() : tat(); else if (e.code === 'Escape' && !b.hidden) tat(); });
  setInterval(() => { if (!b.hidden && window.Chieu?.n?.yen < .4) tat(); }, 200); // đang xem mà bị đánh thì đóng lại
  return { mo, tat };
})();
