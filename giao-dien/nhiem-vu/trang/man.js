// Màn Nhiệm vụ: thẻ loại, danh sách, chi tiết, phóng to manh mối, nút Đi tới. Dữ liệu ở nhiem-vu.js.
{
const $ = id => document.getElementById(id), khung = $('khung'), LOAI = Object.keys(NHIEM_VU), SO = ['', 'một', 'hai', 'ba'];
const TICH = '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>', CO = '<svg viewBox="0 0 24 24"><path d="M6 21V4h12l-3 4 3 4H6"/></svg>';
let loai = 'chinh', chon = { chinh: 0, phu: 0, tong: 0 }, theo = 'nguoi-mua', so = 0; // theo: việc đang theo dõi
const viec = () => NHIEM_VU[loai].viec[chon[loai]], xong = v => v.buoc.every(b => b[2] && b[1] >= b[2]);
const tao = (t, c = '', o = {}) => Object.assign(document.createElement(t), { className: c }, o), chu = (t, s, c) => tao(t, c, { textContent: s }), hinh = (s, alt = '') => tao('img', '', { src: `hinh/${s}.webp`, alt, draggable: false });
const dangLam = v => v.buoc.find(b => !b[2] || b[1] < b[2]) || v.buoc.at(-1); // bước đang làm

function veThe() {
  $('the').replaceChildren(...LOAI.map(l => { const b = chu('button', NHIEM_VU[l].ten, 'serif'); b.role = 'tab'; b.ariaSelected = l === loai; b.onclick = () => { if (l !== loai) { loai = l; ve(); } }; return b; }));
}
function veDs() {
  const n = NHIEM_VU[loai];
  $('ds').replaceChildren(...n.viec.map((v, i) => {
    const h = tao('button', 'hang'), s = tao('span'), e = tao('em'), d = dangLam(v); h.role = 'option'; h.ariaSelected = i === chon[loai]; s.append(chu('b', v.ten), v.noi);
    if (xong(v)) { e.className = 'xong'; e.innerHTML = TICH; e.append('Xong'); } else { if (v.id === theo) e.innerHTML = CO; if (d[2] > 1) e.append(`${d[1]}/${d[2]}`); }
    h.append(hinh('huy-hieu'), s, e); h.onclick = () => { if (chon[loai] !== i) { chon[loai] = i; ve(); } }; return h;
  }), ...(n.khoa.length ? [chu('div', 'Chưa mở', 'ke')] : []), ...n.khoa.map(([t, d]) => { const h = tao('div', 'hang khoa'), s = tao('span'); s.append(chu('b', t), d); h.append(hinh('huy-hieu-khoa', 'Đang khoá'), s); return h; }));
}
function veCt() {
  const v = viec(), ct = $('ct'), tren = tao('div'), c = tao('div', 'cuon'), k = tao('div'), b = tao('ul'), ng = tao('div'), p = tao('p'), duoi = tao('div', 'muc'), q = tao('ul');
  tren.id = 'tren'; c.id = 'chu'; k.id = 'ke-chuyen'; b.id = 'buoc'; ng.id = 'nguoi'; duoi.id = 'duoi'; q.id = 'qua';
  k.append(chu('h2', v.ten, 'ten6 serif'), chu('p', v.ke));
  b.append(...v.buoc.map(([t, x, n]) => { const l = tao('li', !n ? 'an' : x >= n ? 'xong' : ''); l.append(tao('i'), chu('span', t)); if (n) l.append(chu('b', x >= n ? 'Xong' : `${x}/${n}`)); return l; }));
  p.append(v.nguoi[1], chu('b', v.nguoi[2])); ng.append(hinh('ng-' + v.nguoi[0], v.nguoi[2]), p); c.append(k, b); tren.append(c, ng); ct.replaceChildren(tren);
  if (v.ma.length) {
    const m = tao('div', 'muc'), h = tao('h3'), g = tao('div'); g.id = 'ma'; h.append('Manh mối đã có', chu('small', `${v.ma.filter(x => x.ten).length}/${v.ma.length}, chạm để đọc`));
    g.append(...v.ma.map((x, i) => { const n = tao('button', x.ten ? '' : 'an'); n.ariaLabel = x.ten || 'Chưa tìm thấy'; n.append(hinh('mm-' + x.hinh), chu('span', x.ten || 'Chưa tìm thấy')); n.onclick = () => moLon(i); return n; })); m.append(h, g); ct.append(m);
  }
  q.append(...v.qua.map(([a, t]) => { const l = tao('li'); l.title = t; l.append(hinh('qua-' + a, t), chu('span', t)); return l; })); duoi.append(q);
  if (xong(v)) { const x = tao('b', 'serif'); x.id = 'da-xong'; x.innerHTML = TICH; x.append('Đã xong'); duoi.append(x); } else { const n = chu('button', 'Đi tới', 'nut serif'); n.id = 'di'; n.onclick = di; duoi.append(n); }
  ct.append(duoi); ct.classList.remove('doi'); void ct.offsetWidth; ct.classList.add('doi'); soMo();
}
function ve() { veThe(); veDs(); veCt(); $('ds').querySelector('[aria-selected=true]').scrollIntoView({ block: 'nearest' }); }

// còn nội dung ở dưới thì mép dưới mờ dần
const soMo = () => { for (const e of document.querySelectorAll('.cuon')) { e.classList.toggle('con', e.scrollHeight - e.scrollTop - e.clientHeight > 4); e.onscroll = soMo; } };
// khung đang xoay thì trình duyệt không cuộn đúng hướng, nên tự cuộn theo tay
let keo = null;
khung.addEventListener('pointerdown', e => { const c = ngang.xoay && e.target.closest('.cuon'); keo = c ? { c, y: ngang.diem(e)[1], t: c.scrollTop, di: false } : null; });
khung.addEventListener('pointermove', e => { if (!keo) return; const d = ngang.diem(e)[1] - keo.y; if (Math.abs(d) > 8) keo.di = true; if (keo.di) keo.c.scrollTop = keo.t - d; });
khung.addEventListener('pointercancel', () => { keo = null; });
khung.addEventListener('click', e => { if (keo?.di) { e.stopPropagation(); e.preventDefault(); } keo = null; }, true);

// ---- phóng to manh mối
function moLon(i) {
  const ds = viec().ma, x = ds[so = (i + ds.length) % ds.length], l = $('lon'), s = l.firstElementChild; l.querySelector('img').src = `hinh/mm-${x.hinh}.webp`;
  l.querySelector('h2').textContent = x.ten || 'Chưa tìm thấy'; l.querySelector('blockquote').textContent = x.ten ? `“${x.loi}”` : x.goi; l.querySelector('p').textContent = x.ten ? `${x.ai}, ${x.o}` : 'Gợi ý';
  const mo = l.hidden; l.hidden = false; $('bang').inert = true; s.style.animation = 'none'; void s.offsetWidth; s.style.animation = ''; if (mo) $('dong').focus({ preventScroll: true });
}
function dongLon() { $('lon').hidden = true; $('bang').inert = false; $('ma')?.children[so]?.focus({ preventScroll: true }); }
$('dong').onclick = dongLon; $('lon').onclick = e => { if (e.target.id === 'lon') dongLon(); }; for (const b of document.querySelectorAll('[data-di]')) b.onclick = () => moLon(so + +b.dataset.di);

// ---- Đi tới: đóng bảng, theo dõi việc này, người chơi tự đi tới đó. Nút quay lại chỉ đóng bảng.
const viecTheo = () => { const v = Object.values(NHIEM_VU).flatMap(n => n.viec).find(x => x.id === theo), d = dangLam(v), q = [...KHU_THANH.nguoi, ...KHU_THANH.cong].find(n => n[0] === v.dich); return { ten: v.ten, buoc: d[0] + (d[2] > 1 ? ` (${d[1]}/${d[2]})` : ''), dich: q, gan: KHU_THANH.nguoi.includes(q) }; };
let diem = null; // nơi chọn trên Bản đồ, dùng thay đích của nhiệm vụ cho tới khi tới nơi rồi đi khỏi
const coDich = () => { if (diem) { const d = Math.hypot(map.ng.x - diem.dich[1], (map.ng.y - diem.dich[2]) * 1.4); if (d < diem.tam) diem.toi = true; else if (diem.toi && d > diem.tam + 160) diem = null; } return diem || viecTheo(); };
const map = DiMap({ khung, khu: KHU_THANH, coDich, moNhiemVu: moBang, moBanDo: () => moBanDo('khu') });
const banDo = BanDo({ khu: KHU_THANH, ng: map.ng, viecTheo: () => ({ id: theo, ...viecTheo() }), viec: () => Object.values(NHIEM_VU).flatMap(n => n.viec).filter(v => !xong(v)),
  diToi(dich, m) { diem = { ten: m.ten, buoc: m.cong ? `Ra ${m.cong.toLowerCase()} để đi tiếp` : 'Nơi bạn chọn trên bản đồ', dich, gan: m.loaiMoc === 'nguoi', tam: m.loaiMoc === 'noi' ? m.tamR || 260 : 130 }; dongBang(true); },
  async xong(m) { await dongBang(); if (m) map.bao(`Tới ${m.ten}. Trang thử này chỉ có Thanh Hà thành.`, 3200); } });
window.thuMap = () => [map.ng.x, map.ng.y, ...coDich().dich.slice(1)]; thuMap.nguoi = map.ng; // cho các bài thử trong thu/
function di() { theo = viec().id; diem = null; veDs(); dongBang(true); }
function sangMan(m) { khung.classList.toggle('di', m === 'di'); khung.classList.toggle('bd', m === 'bd'); $('di-map').inert = m !== 'di'; $('bang').inert = m !== 'viec'; $('ban-do').inert = m !== 'bd'; }
async function dongBang(tuDi) { $('bang').inert = $('ban-do').inert = true; const n = khung.classList.contains('bd') ? $('bd-nut') : $('di'), t = n?.textContent, h = setTimeout(() => { if (n) n.textContent = 'Đang tải'; }, 150); await map.mo(tuDi === true); clearTimeout(h); if (n) n.textContent = t; banDo.dong(); sangMan('di'); }
function moBang() { sangMan('viec'); map.dong(); soMo(); }
function moBanDo(tang) { sangMan('bd'); map.dong(); banDo.mo(tang); }
$('ve').onclick = dongBang;

addEventListener('keydown', e => {
  const k = e.key; if (!$('lon').hidden) { if (k === 'Escape') dongLon(); else if (k === 'ArrowLeft' || k === 'ArrowRight') moLon(so + (k === 'ArrowLeft' ? -1 : 1)); return; }
  if (khung.classList.contains('di') || khung.classList.contains('bd')) return; const n = NHIEM_VU[loai].viec.length;
  if (k === 'Escape') dongBang(); else if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); const m = Math.max(0, Math.min(n - 1, chon[loai] + (k === 'ArrowDown' ? 1 : -1))); if (m !== chon[loai]) { chon[loai] = m; ve(); } }
  else if (LOAI[k - 1] && LOAI[k - 1] !== loai) { loai = LOAI[k - 1]; ve(); }
});

$('ngay').lastElementChild.textContent = `Còn ${SO[CON_NGAY]} ngày`; $('den').append(...[0, 1, 2].map(i => { const h = hinh(i < CON_NGAY ? 'den' : 'den-tat'); if (i < CON_NGAY) h.className = 'sang'; return h; }));
$('ngay-nho').textContent = $('ngay').lastElementChild.textContent; ngang.khi = () => { khung.classList.toggle('xoay', ngang.xoay); soMo(); map.doCo(); banDo.doCo(); }; ve(); if (location.hash === '#viec') moBang(); else moBanDo('vung'); ngang.khi(); document.fonts?.ready.then(() => { soMo(); banDo.doCo(); }); addEventListener('load', () => setTimeout(map.tai, 400)); // tải sẵn cảnh map sau khi màn đã hiện
}
