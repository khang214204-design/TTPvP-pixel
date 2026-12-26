// Màn Hội thoại: chữ hiện dần, chạm để đi tiếp, ba câu trả lời, xem lại, tự chạy, bỏ qua. Lời lấy từ loi-thoai.js.
{
const $ = id => document.getElementById(id), man = $('man'), g = man.getContext('2d', { alpha: false }), S = CANH.lang, it = Chung.it;
const NHIP = { chu: 26, phay: 130, cham: 260, doi: 1100, moiChu: 34 }; // mili giây: mỗi chữ cái, nghỉ ở dấu phẩy, dấu chấm; tự chạy thì chờ thêm
let VW = 0, VH = 0, z = 1, cx = 0, cy = 0, cu = 0, moVe = false;
let hang = [], dong = null, dangHien = 0, dangGo = false, hen = 0, tuChay = false, daNoi = [], dangNoi = false, chiSo = 0; const [nen, ng] = Chung.vai();
const MAT = {}, CD = { 'chu-thu-dien': 'cd-trai', 'nguoi-choi': 'cd-phai' }; let truocMat = 0;

// ---- cảnh phía sau: khu Làng, máy quay đứng yên giữa hai người
function doCo() {
  const d = Math.min(devicePixelRatio || 1, 3), w = ngang.w * d, h = ngang.h * d, k = Math.max(1, Math.round(h / 590 * 2) / 2); z = 1;
  VW = Math.ceil(w / k); VH = Math.ceil(h / k); man.width = VW; man.height = VH; man.style.imageRendering = k % 1 ? 'auto' : 'pixelated';
  const L = S.L, kep = (v, m) => Math.max(0, Math.min(m, v)); cx = Math.round(kep(1386 - VW * .485, L.w - VW)); cy = Math.round(kep(952 - VH * .47, L.h - VH));
  const n = $('moi'); n.style.left = (1320 - cx) / VW * ngang.w + 'px'; n.style.top = (884 - cy) / VH * ngang.h + 'px'; if (moVe) chup();
}
// Máy quay đứng yên nên cảnh chỉ vẽ đủ một lần rồi giữ lại; sau đó mỗi lần chỉ vẽ lại ô quanh hai người.
function chup() {
  Chung.anNguoi = true; S.ve({ g, VW, VH, z, cx, cy, W: VW, H: VH, tg: 0, toan: false, dt: 0 }); Chung.anNguoi = false;
  nen.width = VW; nen.height = VH; ng.drawImage(man, 0, 0); nguoi();
}
function nguoi() { const [x, y, w, h] = [1230 - cx, 868 - cy, 314, 158]; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(nen, x, y, w, h, x, y, w, h); g.setTransform(1, 0, 0, 1, -cx, -cy); Chung.veNguoi(g); }
// Nét mặt, hơi thở và cử động đầu của hai chân dung. Người đang ẩn thì bỏ qua.
function mat(t) {
  const dt = Math.min(.05, (t - truocMat) / 1000); truocMat = t; if (!dangNoi) return;
  Object.entries(CD).forEach(([ten, id], i) => {
    const c = $(id), M = MAT[ten]; if (c.classList.contains('an')) return; M.buoc(dt); const [guc, nghieng] = M.dau(), k = c.offsetHeight / 860, n = dangGo && dong.ai === ten ? 1 : 0, s = t / 1000 + i * 1.7;
    c.style.translate = `0 ${((guc + Math.sin(s * 1.5) * 1.6 + n * Math.sin(s * 5.2) * 1.5) * k).toFixed(2)}px`; c.style.rotate = (nghieng + Math.sin(s * .8) * .22 + n * Math.sin(s * 2.6) * .3).toFixed(3) + 'deg';
  });
}
function vong(t) { requestAnimationFrame(vong); if (it || document.hidden) return; mat(t); if (t - cu < 160) return; cu = t; Chung.ng.t++; nguoi(); } // sáu khung thở, khoảng 6 khung một giây

// ---- lời nói
const chan = v => { for (const [id, ben] of [['cd-trai', 'trai'], ['cd-phai', 'phai']]) { const c = $(id); c.classList.toggle('an', ben === 'phai' && v !== 'phai'); c.classList.toggle('nghe', ben !== v); } };
// net của một lời có thể là một dãy: hết mỗi câu thì đổi sang nét kế
function doiNet(cau) { const n = [].concat(dong.net || ''); for (const ten in MAT) MAT[ten].net(ten === dong.ai ? n[Math.min(cau, n.length - 1)] : dong.kia, it); }
const soCau = t => (t.match(/[.!?](?= )/g) || []).length;
function noi(d) {
  dong = d; const n = NGUOI[d.ai], p = $('noi'); $('ten').textContent = n.ten; $('ten').className = 'serif ' + n.ben; chan(n.ben); doiNet(0); $('tiep').hidden = true; $('chon').hidden = true; $('n-qua').disabled = false;
  daNoi.push([n.ten, d.noi, d.ai === 'nguoi-choi']); p.replaceChildren(document.createTextNode(''), Object.assign(document.createElement('span'), { textContent: d.noi })); dangHien = 0; dangGo = true; clearTimeout(hen); if (it) return xong(); go(); // phần chưa hiện vẫn giữ chỗ nên chữ không nhảy dòng
}
function go() {
  const t = dong.noi, p = $('noi'); dangHien++; p.firstChild.data = t.slice(0, dangHien); p.lastChild.textContent = t.slice(dangHien); if (dangHien >= t.length) return xong();
  const c = t[dangHien - 1]; MAT[dong.ai].noi(!/[.,!?]/.test(c)); if (c === ' ') doiNet(soCau(t.slice(0, dangHien))); hen = setTimeout(go, NHIP.chu + (/[.!?]/.test(c) ? NHIP.cham : c === ',' ? NHIP.phay : 0));
}
function xong() {
  clearTimeout(hen); dangGo = false; doiNet(soCau(dong.noi)); MAT[dong.ai].noi(false); const p = $('noi'); p.firstChild.data = dong.noi; p.lastChild.textContent = '';
  if (hang[0]?.chon) return hoi(hang.shift().chon); $('tiep').hidden = false; if (tuChay) hen = setTimeout(tiep, NHIP.doi + dong.noi.length * NHIP.moiChu);
}
function tiep() { clearTimeout(hen); const d = hang.shift(); if (!d) return ket(); if (d.viec) return ket(d); noi(d); }
function hoi(cac) {
  const c = $('chon'); $('n-qua').disabled = true; $('tiep').hidden = true;
  c.replaceChildren(...cac.map((o, i) => { const b = document.createElement('button'), s = document.createElement('i'), t = document.createElement('span'); b.className = 'vien'; s.textContent = i + 1; t.textContent = o.noi; b.append(s, t); b.onpointerenter = e => e.pointerType === 'mouse' && danh(i); b.onfocus = () => danh(i); b.onclick = e => { e.stopPropagation(); c.hidden = true; hang.unshift(...o.dap); noi({ ai: 'nguoi-choi', noi: o.noi, net: o.net, kia: o.kia }); }; return b; }));
  c.hidden = false; danh(0);
}
function danh(i) { chiSo = i; [...$('chon').children].forEach((b, k) => b.classList.toggle('dang', k === i)); }
function boQua() { if (!dangNoi || !$('chon').hidden) return; for (;;) { if (dangGo) { const p = dong; dangGo = false; clearTimeout(hen); if (hang[0]?.chon) { dong = p; return xong(); } } const d = hang[0]; if (!d || d.viec) return tiep(); hang.shift(); noi(d); } }

function batDau() {
  clearTimeout(hen); dangNoi = true; hang = LOI_THOAI.slice(); daNoi = []; $('moi').hidden = true; $('viec').classList.add('mat'); $('hoi').classList.remove('mat'); $('hoi').inert = false; $('noi').replaceChildren(); $('ten').className = 'serif mat'; $('chon').hidden = true; $('tiep').hidden = true;
  $('cd-trai').classList.remove('an'); $('loi').classList.remove('mat'); hen = setTimeout(tiep, it ? 0 : 260);
}
function ket(d) {
  clearTimeout(hen); dangNoi = false; $('hoi').classList.add('mat'); $('hoi').inert = true; $('loi').classList.add('mat'); for (const c of document.querySelectorAll('.cd')) c.classList.add('an'); $('moi').hidden = false; $('moi').className = 'vien lai'; $('moi').lastElementChild.textContent = 'Nói lại từ đầu';
  if (d) { const v = $('viec'); v.children[1].textContent = d.viec; v.children[2].textContent = d.buoc; v.classList.remove('mat'); }
}
function cham() { if (!dangNoi || !$('so').hidden) return; if (dangGo) xong(); else if ($('chon').hidden && dong) tiep(); }

// ---- xem lại
const ds = $('so').querySelector('ol');
function moSo() { clearTimeout(hen); for (const m in MAT) MAT[m].noi(false); ds.replaceChildren(...daNoi.map(([ten, t, toi]) => { const l = document.createElement('li'), b = document.createElement('b'); b.textContent = ten; l.className = toi ? 'toi' : ''; l.append(b, t); return l; })); $('so').hidden = false; ds.scrollTop = 1e6; $('n-dong').focus({ preventScroll: true }); }
function dongSo() { $('so').hidden = true; if (dangGo) go(); else if (tuChay && dangNoi && $('chon').hidden) hen = setTimeout(tiep, NHIP.doi); }
let keo = null; ds.addEventListener('pointerdown', e => { keo = ngang.diem(e)[1] + ds.scrollTop; ds.setPointerCapture(e.pointerId); }); ds.addEventListener('pointermove', e => { if (keo !== null) ds.scrollTop = keo - ngang.diem(e)[1]; }); for (const t of ['pointerup', 'pointercancel']) ds.addEventListener(t, () => { keo = null; }); // tự cuộn vì khung có thể đang xoay

// ---- nút và phím
function chay() { tuChay = !tuChay; $('n-chay').setAttribute('aria-pressed', tuChay); if (dangGo || !dangNoi || !$('chon').hidden) return; clearTimeout(hen); if (tuChay) hen = setTimeout(tiep, 500); }
$('n-so').onclick = moSo; $('n-dong').onclick = dongSo; $('n-chay').onclick = chay; $('n-qua').onclick = boQua; $('moi').onclick = batDau;
$('khung').addEventListener('click', e => { if (!e.target.closest('button,#so,#chon')) cham(); }); $('so').addEventListener('click', e => { if (e.target.id === 'so') dongSo(); });
addEventListener('keydown', e => {
  if (e.repeat && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return; const mo = !$('so').hidden, c = $('chon'), k = e.key.toLowerCase();
  if (mo) { if (k === 'escape' || k === 'h') dongSo(); else if (k === 'arrowdown' || k === 'arrowup') ds.scrollTop += k === 'arrowdown' ? 60 : -60; return; }
  if (!dangNoi) { if ((k === 'enter' || k === ' ' || k === 'e') && !$('moi').hidden) { e.preventDefault(); batDau(); } return; }
  if (!c.hidden) { const n = c.children.length; if (k === 'arrowdown' || k === 'arrowup') { e.preventDefault(); danh((chiSo + (k === 'arrowdown' ? 1 : n - 1)) % n); return; } if (c.children[k - 1]) return c.children[k - 1].click(); if ((k === 'enter' || k === ' ') && !document.activeElement.closest('#nut')) { e.preventDefault(); return c.children[chiSo].click(); } }
  if (k === 'h') moSo(); else if (k === 'a') chay(); else if (k === 's') boQua(); else if ((k === 'enter' || k === ' ') && !document.activeElement.closest('#nut')) { e.preventDefault(); cham(); }
});

(async () => {
  Buoi.h = 9; // 9 giờ sáng, không cần đèn
  await Promise.all([Chung.moNguoi(), S.mo(), ...Object.entries(CD).map(async ([ten, id]) => { MAT[ten] = await netMat($(id), ten); })]); ngang.khi = doCo; moVe = true; doCo(); $('tai').remove(); $('hoi').inert = true; $('moi').hidden = false; requestAnimationFrame(vong);
})().catch(e => { $('tai').textContent = 'Không mở được cảnh, tải lại trang giúp mình.'; console.error(e); });
}
