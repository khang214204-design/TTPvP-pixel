// Màn Đồng hành: lưới chân dung, tình nghĩa, trò chuyện, tặng quà, mời trợ chiến. Người và chữ lấy từ dong-hanh.js.
// Bản thử: nút Giúp, Làm xong tính là đã làm xong việc ngay. Tải lại trang là về như đầu. Nút quay lại chưa nối vào đâu.
{
const $ = id => document.getElementById(id), khung = $('khung');
const TIM = '<svg class="tim" viewBox="0 0 24 24"><path d="M12 21S3 14 3 8.500A4.800 4.800 0 0 1 12 6a4.800 4.800 0 0 1 9 2.500C21 14 12 21 12 21z"/></svg>', TICH = '<svg viewBox="0 0 24 24"><path d="M5 13l4 4L19 7"/></svg>', KHOA = '<svg viewBox="0 0 24 24"><path d="M6 11h12v9H6zM8.500 11V8a3.500 3.500 0 0 1 7 0v3"/></svg>', LOI = '<svg viewBox="0 0 24 24"><path d="M4 5h16v11H11l-5 4v-4H4z"/></svg>';
const LOC = [['Tất cả', () => true], ['Đã quen', n => n.mo], ['Chưa gặp', n => !n.mo]], TOI_DA = MUC.at(-1).tu;
let loc = 0, chon = DONG_HANH[0], tro = null, luot = LUAT.luot, loi = '', dem = 0, truocTin = null;
const tao = (t, c = '', o = {}) => Object.assign(document.createElement(t), { className: c }, o), chu = (t, s, c) => tao(t, c, { textContent: s }), ve_ = (svg, t = 'span') => { const e = tao(t); e.innerHTML = svg; return e.firstChild; };
const tranh = n => tao('img', '', { src: `hinh/ng-${n.id}.webp`, alt: '', draggable: false }), ten = n => n.mo ? n.ten : 'Chưa rõ', muc = n => MUC.findLastIndex(m => n.diem >= m.tu), TRO = 3; // TRO: mức mời trợ chiến được
const lop = n => (n.mo ? '' : ' kin') + (n.thu ? ' thu' : '');

function veThe() { $('the').replaceChildren(...LOC.map(([t], i) => { const b = chu('button', t, 'serif'); b.role = 'tab'; b.ariaSelected = i === loc; b.onclick = () => { loc = i; const ds = DONG_HANH.filter(LOC[i][1]); if (ds.length && !ds.includes(chon)) doi(ds[0]); else ve(); $('luoi').scrollTop = 0; }; return b; })); }
function veLuoi() {
  const cu = $('luoi').scrollTop;
  $('luoi').replaceChildren(...DONG_HANH.filter(LOC[loc][1]).map(n => {
    const o = tao('button', 'o' + lop(n)), h = tao('span', 'hinh'); o.role = 'option'; o.ariaSelected = n === chon; o.dataset.id = n.id; h.append(tranh(n)); o.append(h, chu('span', ten(n), 'ten'));
    if (n.mo) { const d = tao('span', 'diem'); d.append(ve_(TIM), n.diem); o.append(d); } else if (n.an) o.append(chu('span', 'Ẩn', 'an')); if (n.mo && n.nho) { const h = chu('span', '?', 'hoi'); h.title = h.ariaLabel = 'Đang cần giúp'; o.append(h); }
    o.onclick = () => doi(n); return o;
  })); $('luoi').scrollTop = cu;
}
const loiNay = n => n.loi.slice(0, muc(n) + 1).flat();
function doi(n) { chon = n; dem = 0; loi = n.mo ? loiNay(n).at(-1) : ''; ve(); }

function veCt() {
  const n = chon, tren = tao('div'), c = tao('div', 'cuon'), ng = tao('div', lop(n).trim()), ct = $('ct'); tren.id = 'tren'; c.id = 'chu'; ng.id = 'nguoi'; ng.append(tranh(n)); tren.append(c, ng);
  c.append(chu('h2', ten(n), 'serif'), chu('p', n.mo ? n.vai : n.o || n.vai, 'vai'));
  if (!n.mo) {
    const g = tao('div', 'goi'), p = tao('p'); p.append('Mở bằng: ', chu('b', n.an ? 'nhiệm vụ ẩn' : 'nhiệm vụ')); g.append(chu('blockquote', n.goi), p); c.append(g);
    if (n.loi) { const t = chu('button', 'Thử: coi như đã làm xong nhiệm vụ'); t.id = 'thu-mo'; t.onclick = () => ketGiao(n); g.append(t); }
    return ct.replaceChildren(tren);
  }
  const tran = !n.xong && n.diem >= tranQua(n), m = muc(n), ke = MUC[m + 1], canh = loi.startsWith('*'), bq = chu('blockquote', loi.replaceAll('*', ''), canh ? 'canh' : ''), nghia = tao('div'), v = tao('div'), i = tao('i'), moc = tao('ul'); bq.ariaLive = 'polite';
  nghia.id = 'nghia'; nghia.append('Tình nghĩa', chu('b', MUC[m].ten), chu('span', `${n.diem}/${ke ? ke.tu : TOI_DA}`)); v.id = 'vach'; i.style.width = n.diem / TOI_DA * 100 + '%'; v.append(i, ...MUC.slice(1, -1).map(x => { const u = tao('u'); u.style.left = x.tu / TOI_DA * 100 + '%'; return u; }));
  moc.id = 'moc'; moc.append(...MUC.slice(1).map((x, k) => { const duoc = m > k, l = tao('li', duoc ? '' : 'chua'), s = tao('span'), them = k === 1 ? n.viec : k === 2 ? n.tro : null; s.append(them ? `${x.mo}: ${them[0]}` : x.mo); if (them) s.append(chu('em', them[1])); l.append(ve_(duoc ? TICH : KHOA), s); if (!duoc) l.append(chu('small', x.ten)); return l; }));
  const hang = (l, id, t, f) => { const b = chu('button', t, 'nho'); b.id = id; b.onclick = f; l.querySelector('small')?.remove(); l.append(b); return l; };
  if (m >= LUAT.viec - 1) { const l = moc.children[LUAT.viec - 2]; if (n.xong) { l.querySelector('em').textContent = 'Đã giúp xong'; } else hang(l, 'thu-viec', 'Làm xong', () => xongViec(n)); }
  const da = m >= LUAT.dap, [mon, so, kem] = n.dap, tenMon = QUA.find(q => q[0] === mon)[1], ld = tao('li', da ? '' : 'chua'), sd = tao('span'); sd.append(`Quà đáp lễ: ${so} ${tenMon.toLowerCase()} mỗi tuần`, chu('em', n.nhan ? 'Tuần sau lại có' : da ? kem.replaceAll('*', '') : 'Người thân mới gửi')); ld.append(ve_(da ? TICH : KHOA), sd); if (da && !n.nhan) hang(ld, 'nhan', 'Nhận', () => nhanDap(n)); else if (!da) ld.append(chu('small', MUC[LUAT.dap].ten)); moc.insertBefore(ld, moc.children[LUAT.dap]);
  if (!n.nho || dem || loi !== loiNay(n).at(-1)) c.append(bq); if (n.nho) { const g = tao('div'); g.id = 'can'; g.append(chu('b', '?', 'hoi'), chu('span', n.nho[0].replaceAll('*', ''))); c.append(hang(g, 'giup', 'Giúp', () => giup(n))); }
  c.append(nghia, v); if (tran) c.append(chu('p', `Quà không làm thân hơn được nữa. Giúp xong việc riêng mới thành ${MUC[LUAT.viec].ten}.`, 'vai tran')); c.append(moc);
  const noi = tao('button', 'tron'); noi.id = 'noi'; noi.ariaLabel = noi.title = 'Trò chuyện'; noi.append(ve_(LOI)); noi.onclick = () => { const ds = loiNay(n); loi = ds[dem++ % ds.length]; ve('noi'); }; ng.append(noi);
  const d = tao('div'), t = tao('div'), h = tao('h3'), q = tao('div'), b = chu('button', tro === n ? 'Thôi trợ chiến' : m >= TRO ? 'Mời trợ chiến' : `Cần ${MUC[TRO].ten}`, 'nut serif'); d.id = 'duoi'; q.id = 'qua';
  h.append('Tặng quà ', chu('small', luot ? `hôm nay còn ${luot} lượt` : 'mai lại tặng được'));
  q.append(...QUA.map((x, k) => { const o = tao('button'); o.id = 'qua-' + x[0]; o.title = o.ariaLabel = `Tặng ${x[1]}, đang có ${x[2]}`; o.append(tao('img', '', { src: `hinh/qua-${x[0]}.webp`, alt: '', draggable: false }), chu('i', x[2]), chu('span', x[1])); o.disabled = !luot || !x[2] || n.diem >= tranQua(n); o.onclick = () => tang(n, k); return o; })); t.append(h, q);
  b.id = 'moi'; b.disabled = m < TRO; b.onclick = () => { tro = tro === n ? null : n; ve('moi'); }; d.append(t, b); ct.replaceChildren(tren, d);
}
function ve(giu) { const y = $('chu')?.scrollTop || 0; veThe(); veLuoi(); veCt(); $('tro-ai').textContent = tro ? 'Trợ chiến: ' + tro.ten : 'Chưa mời trợ chiến'; if (giu) { $('chu').scrollTop = y; $(giu)?.focus({ preventScroll: true }); } soMo(); }

const tranQua = n => n.xong ? TOI_DA : MUC[LUAT.viec].tu - 1; // chưa xong việc riêng thì điểm dừng ngay dưới Tri kỷ
function tang(n, k) { const q = QUA[k], hop = q[0] === n.thich; q[2]--; luot--; them(n, hop ? LUAT.hop : LUAT.thuong, n.cam[hop ? 0 : 1], 'qua-' + q[0]); }
function giup(n) { const s = n.nho[1]; n.nho = null; them(n, LUAT.giup, s, 'noi'); }
function xongViec(n) { n.xong = true; them(n, Math.max(0, MUC[LUAT.viec].tu - n.diem), n.viec[2], 'noi'); }
function nhanDap(n) { n.nhan = true; QUA.find(q => q[0] === n.dap[0])[2] += n.dap[1]; loi = n.dap[2]; ve('noi'); }
function them(n, d, s, giu) {
  const cu = muc(n); n.diem = Math.min(tranQua(n), n.diem + d); loi = s; ve(giu);
  const m = muc(n); if (m > cu) bao(n, 'Tình nghĩa lên mức mới', MUC[m].ten, `${n.ten}: mở ${MUC[m].mo[0].toLowerCase() + MUC[m].mo.slice(1)}.`);
}
function ketGiao(n) { n.mo = true; doi(n); bao(n, 'Kết giao đồng hành mới', n.ten, n.cach + '.'); }
function bao(n, tren, tua, ta) { const t = $('tin'); truocTin = document.activeElement?.id; t.querySelector('img').src = `hinh/ng-${n.id}.webp`; t.querySelector('small').textContent = tren; t.querySelector('h2').textContent = tua; t.querySelector('p').textContent = ta; t.hidden = false; $('bang').inert = true; $('tin-dong').focus({ preventScroll: true }); }
function dongTin() { $('tin').hidden = true; $('bang').inert = false; if (truocTin) $(truocTin)?.focus({ preventScroll: true }); }
$('tin-dong').onclick = dongTin; $('tin').onclick = e => { if (e.target.id === 'tin') dongTin(); };

// còn nội dung ở dưới thì mép dưới mờ dần
const soMo = () => { for (const e of document.querySelectorAll('.cuon')) { e.classList.toggle('con', e.scrollHeight - e.scrollTop - e.clientHeight > 4); e.onscroll = soMo; } };
// khung đang xoay thì trình duyệt không cuộn đúng hướng, nên tự cuộn theo tay
let keo = null;
const cot = () => getComputedStyle($("luoi")).gridTemplateColumns.split(" ").length;
khung.addEventListener('pointerdown', e => { const c = ngang.xoay && e.target.closest('.cuon'); keo = c ? { c, y: ngang.diem(e)[1], t: c.scrollTop, di: false } : null; });
khung.addEventListener('pointermove', e => { if (!keo) return; const d = ngang.diem(e)[1] - keo.y; if (Math.abs(d) > 8) keo.di = true; if (keo.di) keo.c.scrollTop = keo.t - d; });
khung.addEventListener('pointercancel', () => { keo = null; });
khung.addEventListener('click', e => { if (keo?.di) { e.stopPropagation(); e.preventDefault(); } keo = null; }, true);
addEventListener('keydown', e => {
  if (!$('tin').hidden) { if (e.key === 'Escape') dongTin(); return; }
  const buoc = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cot(), ArrowDown: cot() }[e.key]; if (!buoc) return; e.preventDefault();
  const ds = DONG_HANH.filter(LOC[loc][1]), n = ds[ds.indexOf(chon) + buoc]; if (n) { doi(n); const o = $('luoi').querySelector('[aria-selected=true]'); o.focus(); o.scrollIntoView({ block: 'nearest' }); }
});
ngang.khi = () => { khung.classList.toggle('xoay', ngang.xoay); soMo(); }; doi(chon); ngang.khi();
}
