// Nối màn Tạo nhân vật (man.js) với bộ ghép hình (ghep.js + kho.json) của bên vẽ nhân vật.
{
const TA_TOC = { // docs/toc-phai-kieu-tu.md: điểm mạnh, điểm yếu, quê nhà
  nhan: ['Học công pháp nào cũng được', 'Không trội mặt nào', 'Làng dưới chân núi tông môn'],
  yeu: ['Thân xác khoẻ, hiện nguyên hình khi nguy cấp', 'Vỡ nội đan là chết, thiên kiếp nặng hơn', 'Rừng già có suối'],
  ho: ['Huyễn thuật, mê hoặc, để lại bóng giả', 'Thân mỏng, sợ bị áp sát', 'Đồi hoa đào, miếu cũ'],
  long: ['Thuật nước và sét, đánh lan mạnh', 'Chậm, tốn nhiều linh lực', 'Long cung dưới biển'],
  ma: ['Càng mất máu càng mạnh', 'Dễ mất kiểm soát, kỵ Phật quang', 'Vùng đất nứt có dung nham'],
  giao: ['Hồi phục tốt', 'Yếu ở nơi khô nóng', 'Làng san hô'],
  linh: ['Hồi máu khi đứng yên, khó bị hạ', 'Bộc phát chậm, kỵ hành khắc mình', 'Thung lũng linh dược'],
  'vu-toc': ['Bay ngắn, lướt xa, đánh từ trên xuống', 'Bị đánh rơi thì choáng lâu', 'Đảo treo trên mây'],
  quy: ['Xuyên vật cản ngắn', 'Máu thấp, sợ lôi, dương khí và ban ngày', 'Bến sông U Minh'],
  vu: ['Thân thể cứng, dùng máu và tổ linh', 'Phép thuật kém', 'Bộ lạc quanh vật tổ'],
  cu: ['Đòn nặng, khó bị đẩy lùi', 'Thân to dễ trúng đòn, né ngắn', 'Hẻm núi có tượng cổ'],
  'ban-yeu': ['Chọn hai nét nhỏ của hai tộc', 'Bị cả hai bên xa lánh, nét nào cũng yếu hơn bản gốc', 'Phường thị vùng biên'],
};
let G, K, doiTheo = '';
const to = ['toc_nguoi', 'gioi', 'tuoi'], coKhong = ['mai', 'rau', 'trang_diem', 'dau', 'dac_diem', 'sau_nguoi'];
const mucGoc = k => G.NHOM.flatMap(g => g.muc).find(m => m.khoa === k);
const tenToc = v => mucGoc('toc_nguoi').chon.find(o => o.v === v).ten;
const mau = (k, v) => k === 'da' ? K.da[v][2] : k === 'toc_mau' ? K.toc[v][2] : v;
function con(m) {
  const ds = m.chon.map(o => ({ v: o.v, ten: o.ten + (o.toc?.length ? ` (${o.toc.map(tenToc).join(', ')})` : ''), ...(m.kieu === 'mau' ? { mau: mau(m.khoa, o.v) } : {}) }));
  if (m.kieu === 'nhieu') ds.unshift({ v: '', ten: 'Không' });
  return { k: m.khoa, ten: m.ten, kieu: m.kieu === 'mau' ? 'mau' : to.includes(m.khoa) ? 'to' : '', trong: coKhong.includes(m.khoa), ds };
}
let bang;
const cat = (h, x, y, w, k) => { const c = document.createElement('canvas'); c.width = w; c.height = k; c.getContext('2d').drawImage(h, -Math.round(x), -Math.round(y)); return c; };
function khung(h) { // phần có hình trong canvas, không tính quầng sáng mờ: [trái, trên, rộng, cao]
  const { width: w, height: k } = h, d = h.getContext('2d').getImageData(0, 0, w, k).data; let a = w, b = -1, t = k, u = -1;
  for (let y = 0; y < k; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 160) { a = Math.min(a, x); b = Math.max(b, x); t = Math.min(t, y); u = y; }
  return b < 0 ? [0, 0, w, k] : [a, t, b - a + 1, u - t + 1];
}
const nho = new Map(), giu = (k, f) => { if (!nho.has(k)) { if (nho.size > 900) nho.clear(); nho.set(k, f()); } return nho.get(k); };
window.H = {
  nhom: n => bang.map(g => ({ ...g, con: g.con.filter(m => G.muc(m.k, n).length) })),
  get AO() { return bang.ao; }, get chan() { return G.CHAN; },
  async tai() {
    K = await (await fetch('kho.json')).json(); G = await taoGhep(K);
    bang = G.NHOM.filter(g => g.ma !== 'ao').map(g => ({ ten: g.ten, gan: g.ma !== 'tong', con: g.muc.map(con) }));
    bang.ao = { ...con(mucGoc('ao')), ten: 'Mặc thử' };
  },
  mat: n => G.tamMat(n), sua: n => G.sua(n), macDinh: () => G.sua({}), ngau: () => { doiTheo = ''; return G.ngauNhien(); },
  hinh: (n, nham) => giu(JSON.stringify([n, nham]), () => G.ghep(n, { nham })),
  co: n => giu('co' + JSON.stringify(n), () => khung(H.hinh(n, false))),
  dang: (k, v, n) => Array.isArray(n[k]) ? v ? n[k].includes(v) : !n[k].length : n[k] === v,
  dat(n, k, v) {
    doiTheo = '';
    if (k === 'toc_nguoi') return G.sua(G.doiToc(n, v));
    if (Array.isArray(n[k])) return G.sua({ ...n, [k]: !v ? [] : n[k].includes(v) ? n[k].filter(x => x !== v) : [...n[k], v] });
    const m = { ...n, [k]: v }, cua = mucGoc(k)?.chon.find(o => o.v === v)?.toc;
    if (cua?.length && !cua.includes(n.toc_nguoi)) { // tai, sừng, đuôi là dấu hiệu của tộc nên tộc đổi theo
      m.toc_nguoi = cua[0]; doiTheo = `Đây là dấu hiệu của ${tenToc(cua[0])} nên tộc của nhân vật đã đổi theo.`;
      const kia = k === 'dac_diem' ? 'sau_nguoi' : 'dac_diem', t = mucGoc(kia).chon.find(o => o.v === m[kia])?.toc;
      if (t?.length && !t.includes(cua[0])) m[kia] = '';
    }
    return G.sua(m);
  },
  o: (k, v, n) => giu(JSON.stringify(['o', k, v, { ...n, [k]: 0 }]), () => H.veO(k, v, n)), // đổi món trong cùng hàng thì các ô giữ nguyên, khỏi vẽ lại
  veO(k, v, n) {
    const h = G.oNho(k, v, n);
    if (to.includes(k)) return cat(h, 3, 6, 54, 66);
    if (k === 'ao') return cat(h, 17, 14, 38, 38);
    if (k === 'toc') return cat(h, 10, 9, 44, 44);
    if (k === 'mai') return cat(h, 3, 2, 38, 38);
    if (k === 'rau') return cat(h, 0, 0, 36, 36);
    if (k === 'may' || k === 'mat_kieu' || k === 'mieng') { const [x, y, w, c] = khung(h), r = k === 'mieng' ? 16 : 26; return cat(h, x + w / 2 - r / 2, y + c / 2 - r / 2, r, r); }
    if (k === 'dac_diem' || k === 'sau_nguoi') { const [x, y, w, c] = khung(h), r = Math.max(w, c, 28); return cat(h, x + w / 2 - r / 2, y + c / 2 - r / 2, r, r); }
    return h;
  },
  ghiChu(k, n) {
    const t = TA_TOC[n.toc_nguoi];
    if (k === 'toc_nguoi') return `<b>${tenToc(n.toc_nguoi)}.</b> Mạnh: ${t[0].toLowerCase()}. Yếu: ${t[1].toLowerCase()}. Quê nhà: ${t[2]}.`;
    if (k === 'dac_diem' || k === 'sau_nguoi') return 'Mỗi tộc có dấu hiệu riêng. Chọn dấu hiệu của tộc khác thì tộc đổi theo.';
    if (k === 'may' && G.coMai(n) && (n.mai === 'ngang' || n.mai === 'roi')) return 'Mái tóc đang che lông mày.';
    return k === 'dau' ? 'Mục này chọn được nhiều món cùng lúc.' : '';
  },
  bao: () => doiTheo, thoiBao() { doiTheo = ''; },
  toc: n => { const t = TA_TOC[n.toc_nguoi]; return { ten: tenToc(n.toc_nguoi), manh: t[0], yeu: t[1], que: t[2] }; },
  ta: n => ['toc_nguoi', 'gioi', 'tuoi', 'toc'].map(k => mucGoc(k).chon.find(o => o.v === n[k]).ten.toLowerCase()).join(', '),
};
}
