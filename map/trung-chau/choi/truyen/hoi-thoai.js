// Màn Hội thoại chạy trên map (gốc: giao-dien/hoi-thoai/trang, bản thử 3 đã duyệt). Chữ hiện dần, chạm để đi tiếp, chọn câu trả lời, xem lại, tự chạy, bỏ qua tới chỗ chọn.
//   await HoiThoai.noi([dòng, ...])        nói hết thì xong; đang nói thì HoiThoai.dang là true, trang phải ngừng đi lại và ngừng quái
//   HoiThoai.the(chữ nhỏ, tên, phụ)       thẻ báo ở trên: nhiệm vụ mới, manh mối, đồ nhận được
// Mỗi dòng là một trong các loại:
//   { ai, noi, net, kia }                  một người nói; net: nét mặt người nói (có thể là một dãy), kia: nét mặt người nghe
//   { ke: '...' }                          dẫn cảnh, không ai nói
//   { chon: [{ noi, net, kia, dap: [...] }], ghi } người chơi chọn. lam: '...' thay cho noi là một việc làm, không phải câu nói. ghi: tên để nhớ đã chọn câu nào
//   { lam: () => ... }                     chạy một việc giữa chừng (đợi nếu là lời hứa)
//   hàm () => dòng hoặc dãy dòng           tính lúc tới lượt
// Người nói khai báo ở nguoi.js (window.NGUOI_TRUYEN). Nét mặt là hình đứng yên, không chớp mắt, không mấp máy.
window.HoiThoai = (() => {
  const goc = document.createElement('div'), nha = goc.attachShadow({ mode: 'open' }), $ = i => nha.getElementById(i), it = Chung.it, D = 'truyen/'; goc.id = 'hoi-thoai';
  nha.innerHTML = `<link rel="stylesheet" href="${D}hoi-thoai.css"><div id="the" role="status"></div><div id="hoi" class="mat" inert style="visibility:hidden">
    <div id="cd-trai" class="cd an" role="img"></div><div id="cd-phai" class="cd an" role="img"></div>
    <div id="loi" class="vien mat"><b id="ten" class="serif"></b><p id="noi" aria-live="polite"></p><span id="tiep" hidden><svg viewBox="0 0 24 24"><path d="M12 1l4 4-4 4-4-4zM2 9l10 13L22 9l-10 6z"/></svg></span></div>
    <div id="chon" role="group" aria-label="Chọn câu trả lời" hidden></div>
    <div id="nut"><button class="tron" id="n-so" aria-label="Xem lại lời thoại" title="Xem lại (H)"><svg viewBox="0 0 24 24"><path d="M7 4h11a2 2 0 0 1 2 2v1h-3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1h9v1a2 2 0 0 0 2 2M7 4a2 2 0 0 0-2 2v11M8 9h6M8 13h6"/></svg></button><button class="tron" id="n-chay" aria-label="Tự chạy" aria-pressed="false" title="Tự chạy (A)"><svg viewBox="0 0 24 24" class="dac"><path d="M8 5l11 7-11 7z"/></svg></button><button class="tron" id="n-qua" aria-label="Bỏ qua tới chỗ chọn" title="Bỏ qua (S)"><svg viewBox="0 0 24 24" class="dac"><path d="M4 5.500l8 6.500-8 6.500zM13 5.500l8 6.500-8 6.500z"/></svg></button></div></div>
    <div id="so" hidden><section class="vien" role="dialog" aria-label="Lời đã nói"><header><h2 class="serif">Lời đã nói</h2><button class="tron" id="n-dong" aria-label="Đóng"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header><ol></ol></section></div>`;
  nha.querySelector('link').onload = () => { $('hoi').style.visibility = ''; };
  document.getElementById('toi').before(goc);
  const NHIP = { chu: 26, phay: 130, cham: 260, doi: 1100, moiChu: 34 }; // mili giây: mỗi chữ cái, nghỉ ở dấu phẩy, dấu chấm; tự chạy thì chờ thêm
  let hang = [], dong = null, dangHien = 0, dangGo = false, hen = 0, tuChay = false, daNoi = [], dang = false, chiSo = 0, xongHet = null, dangCho = false, luotMat = 0;
  const NG = ai => ai === 'nguoi-choi' ? { ten: ten(), ben: 'phai' } : window.NGUOI_TRUYEN?.[ai] || { ten: ai }; const ten = () => window.Truyen?.ten || 'Bạn';

  // ---- chân dung: { net(tên) } gắn vào ô trái (người khác) hoặc phải (người chơi)
  const MAT = { trai: null, phai: null }, KHO_MAT = {}; let C = null;
  const NET_GHEP = { lo: { may: 'xuoi', mieng: 'xe' }, buon: { may: 'xuoi', mieng: 'xe', mat_kieu: 'sup' }, gian: { may: 'cau', mieng: 'xe' }, quyet: { may: 'kiem', mieng: 'mim' }, hien: { mieng: 'cuoi' }, ngac: { may: 'cong', mat_kieu: 'tron', mieng: 'ha' } }; // nét mặt của chân dung ghép; nét khác thì để mặt thường
  const napBoVe = () => C ||= new Promise((o, k) => { const s = document.createElement('script'); s.src = 'tao-nhan-vat/chan-dung.js'; s.onload = o; s.onerror = k; document.head.append(s); }).then(() => taoChanDung(KHO_CD)).catch(e => { C = null; throw e; });
  async function matGhep(lay) { const c = await napBoVe(), o = document.createElement('div'); let cu = ''; o.style.aspectRatio = '1080/1496'; const net = t => { const n = { ...lay(), ...NET_GHEP[t] }, k = JSON.stringify(n); if (k === cu) return; cu = k; o.innerHTML = c.svg(n); o.firstElementChild.style.cssText = 'width:100%;height:100%;display:block'; }; net(''); return { o, net }; }
  function mat(ai) { // mỗi người dựng một lần rồi giữ
    if (KHO_MAT[ai]) return KHO_MAT[ai]; const n = NG(ai); const p = ai === 'nguoi-choi' ? matGhep(() => Tao.lay()) : n.ve ? taoGhep(KHO).then(G => matGhep(() => veNguoi(G, n.ve))) : n.net ? (async () => { const o = document.createElement('canvas'), m = await netMat(o, ai, D); return { o, net: m.net }; })() : Chung.anh(`${D}tranh/${n.anh || ai}.webp`).then(im => { const o = document.createElement('canvas'); o.width = im.width; o.height = im.height; o.getContext('2d').drawImage(im, 0, 0); return { o, net() {} }; });
    KHO_MAT[ai] = p; p.catch(e => { console.error(e); delete KHO_MAT[ai]; }); return p;
  }
  const veNguoi = (G, { toc_nguoi, ...con }) => G.sua({ ...G.doiToc(G.sua({ ...G.MAC_DINH, gioi: con.gioi, tuoi: con.tuoi }), toc_nguoi || 'nhan'), ...con });
  async function datMat(ben, ai) { // đổi người trong ô
    const o = $('cd-' + ben); if (o.dataset.ai === ai) return; o.dataset.ai = ai; MAT[ben] = null; o.classList.add('an'); o.ariaLabel = NG(ai).ten; const m = await mat(ai).catch(() => null); if (o.dataset.ai !== ai) return; o.replaceChildren(); if (!m) return; o.append(m.o); o.classList.toggle('thap', !!NG(ai).thap); MAT[ben] = { ai, ...m }; doiNet(soCau(dong?.noi?.slice(0, dangHien) || '')); if (dong) hienMat();
  }
  function hienMat() { const b = dong.ai ? (NG(dong.ai).ben || 'trai') : ''; $('hoi').classList.toggle('dan', !b); for (const ben of ['trai', 'phai']) { const c = $('cd-' + ben); c.classList.toggle('an', !MAT[ben] || ben === 'phai' && b !== 'phai' || ben === 'trai' && !c.dataset.ai); c.classList.toggle('nghe', ben !== b); } }

  // ---- lời nói
  // net của một lời có thể là một dãy: hết mỗi câu thì đổi sang nét kế
  function doiNet(cau) { if (!dong) return; const n = [].concat(dong.net || ''); for (const m of [MAT.trai, MAT.phai]) if (m) m.net(m.ai === dong.ai ? n[Math.min(cau, n.length - 1)] : dong.kia || ''); }
  const soCau = t => (t.match(/[.!?](?= )/g) || []).length;
  function noiDong(d) {
    dong = d.ke ? { noi: d.ke } : d; const n = d.ke ? null : NG(d.ai), p = $('noi'), ben = n && (n.ben || 'trai'); $('loi').classList.remove('mat'); $('loi').classList.toggle('dan', !n); $('ten').textContent = n?.ten || ''; $('ten').className = 'serif ' + (ben || ''); if (n) datMat(ben, d.ai); hienMat(); doiNet(0); $('tiep').hidden = true; $('chon').hidden = true; $('n-qua').disabled = false;
    daNoi.push([n?.ten || '', dong.noi, d.ai === 'nguoi-choi']); p.replaceChildren(document.createTextNode(''), Object.assign(document.createElement('span'), { textContent: dong.noi })); dangHien = 0; dangGo = true; clearTimeout(hen); if (it) return xong(); go(); // phần chưa hiện vẫn giữ chỗ nên chữ không nhảy dòng
  }
  function go() {
    const t = dong.noi, p = $('noi'); dangHien++; p.firstChild.data = t.slice(0, dangHien); p.lastChild.textContent = t.slice(dangHien); if (dangHien >= t.length) return xong();
    const c = t[dangHien - 1]; if (c === ' ') doiNet(soCau(t.slice(0, dangHien))); hen = setTimeout(go, NHIP.chu + (/[.!?]/.test(c) ? NHIP.cham : c === ',' ? NHIP.phay : 0));
  }
  function xong() {
    clearTimeout(hen); dangGo = false; dangHien = dong.noi.length; doiNet(soCau(dong.noi)); const p = $('noi'); p.firstChild.data = dong.noi; p.lastChild.textContent = '';
    mo1(); if (hang[0]?.chon) return hoi(hang.shift()); $('tiep').hidden = false; if (tuChay) hen = setTimeout(tiep, NHIP.doi + dong.noi.length * NHIP.moiChu);
  }
  const mo1 = () => { while (typeof hang[0] === 'function') hang.unshift(...[hang.shift()()].flat().filter(Boolean)); while (hang.length && !hang[0]) hang.shift(); if (typeof hang[0] === 'function') mo1(); }; // hàng đầu là hàm thì tính ra dòng
  async function tiep() {
    clearTimeout(hen); if (dangCho) return; mo1(); const d = hang.shift(); if (!d) return ket(); if (d.lam && !d.noi) { dangCho = true; try { await d.lam(); } catch (e) { console.error(e); } dangCho = false; return dang && tiep(); } if (d.chon) return hoi(d); noiDong(d);
  }
  function hoi({ chon: cac, ghi }) {
    const c = $('chon'); $('n-qua').disabled = true; $('tiep').hidden = true; c.className = cac.length > 3 ? 'nhieu' : '';
    c.replaceChildren(...cac.map((o, i) => { const b = document.createElement('button'), s = document.createElement('i'), t = document.createElement('span'); b.className = 'vien' + (o.lam ? ' lam' : ''); s.textContent = i + 1; t.textContent = o.noi || o.lam; b.append(s, t); b.onpointerenter = e => e.pointerType === 'mouse' && danh(i); b.onfocus = () => danh(i);
      b.onclick = e => { e.stopPropagation(); if (c.hidden) return; c.hidden = true; if (ghi) window.Truyen?.nhoChon(ghi, i); hang.unshift(...[o.dap].flat().filter(Boolean)); if (o.noi) noiDong({ ai: 'nguoi-choi', noi: o.noi, net: o.net, kia: o.kia }); else { daNoi.push([ten(), o.lam, true]); tiep(); } }; return b; }));
    const nghe = cac.map(o => [o.dap].flat().find(d => d?.ai && !NG(d.ai).ben)?.ai).find(Boolean); if (nghe && $('cd-trai').dataset.ai !== nghe) { datMat('trai', nghe); $('cd-trai').classList.remove('nghe'); } // chân dung là người đang chờ câu trả lời
    c.hidden = false; danh(0);
  }
  function danh(i) { chiSo = i; [...$('chon').children].forEach((b, k) => b.classList.toggle('dang', k === i)); }
  async function boQua() { if (!dang || !$('chon').hidden || dangCho) return; for (let k = 0; k < 400 && dang && $('chon').hidden; k++) { if (dangGo) { dangGo = false; clearTimeout(hen); xong(); if (!$('chon').hidden) return; } await tiep(); } }
  function noi(ds) {
    return new Promise(r => { if (dang) { hang.push(...ds); const cu = xongHet; xongHet = () => { cu?.(); r(); }; return; } // đang nói dở thì nói nối thêm
      clearTimeout(hen); dang = true; xongHet = r; hang = [...ds]; daNoi = []; dong = null; for (const b of ['trai', 'phai']) { $('cd-' + b).dataset.ai = ''; $('cd-' + b).classList.add('an'); MAT[b] = null; } document.getElementById('khung').classList.add('dang-noi'); $('hoi').classList.remove('mat'); $('hoi').inert = false; $('noi').replaceChildren(); $('chon').hidden = $('tiep').hidden = true;
      mo1(); const dau = hang.find(d => d?.ai && d.ai !== 'nguoi-choi' && !NG(d.ai).ben); if (dau) datMat('trai', dau.ai); mat('nguoi-choi').catch(() => {}); hen = setTimeout(tiep, it ? 0 : 200); });
  }
  function ket() { clearTimeout(hen); dang = false; dong = null; $('hoi').classList.add('mat'); $('hoi').inert = true; $('loi').classList.add('mat'); for (const b of ['trai', 'phai']) $('cd-' + b).classList.add('an'); document.getElementById('khung').classList.remove('dang-noi'); const f = xongHet; xongHet = null; f?.(); }
  function cham() { if (!dang || !$('so').hidden || dangCho) return; if (dangGo) xong(); else if ($('chon').hidden && dong) tiep(); }

  // ---- xem lại
  const ds = $('so').querySelector('ol');
  function moSo() { clearTimeout(hen); ds.replaceChildren(...daNoi.map(([ten, t, toi]) => { const l = document.createElement('li'); if (ten) { const b = document.createElement('b'); b.textContent = ten; l.append(b); } l.className = toi ? 'toi' : ''; l.append(t); return l; })); $('so').hidden = false; ds.scrollTop = 1e6; $('n-dong').focus({ preventScroll: true }); }
  function dongSo() { $('so').hidden = true; if (dangGo) go(); else if (tuChay && dang && $('chon').hidden) hen = setTimeout(tiep, NHIP.doi); }
  let keo = null; ds.addEventListener('pointerdown', e => { keo = ngang.diem(e)[1] + ds.scrollTop; ds.setPointerCapture(e.pointerId); }); ds.addEventListener('pointermove', e => { if (keo !== null) ds.scrollTop = keo - ngang.diem(e)[1]; }); for (const t of ['pointerup', 'pointercancel']) ds.addEventListener(t, () => { keo = null; }); // tự cuộn vì khung có thể đang xoay

  // ---- nút và phím
  function chay() { tuChay = !tuChay; $('n-chay').setAttribute('aria-pressed', tuChay); if (dangGo || !dang || !$('chon').hidden) return; clearTimeout(hen); if (tuChay) hen = setTimeout(tiep, 500); }
  $('n-so').onclick = moSo; $('n-dong').onclick = dongSo; $('n-chay').onclick = chay; $('n-qua').onclick = boQua;
  for (const t of ['pointerdown', 'pointermove', 'pointerup']) goc.addEventListener(t, e => { if (dang) e.stopPropagation(); }); // không để map nhận cần
  $('hoi').addEventListener('click', e => { if (!e.target.closest('button,#chon')) cham(); }); $('so').addEventListener('click', e => { if (e.target.id === 'so') dongSo(); });
  addEventListener('keydown', e => { // bắt trước mọi phím của map
    if (!dang) return; e.stopImmediatePropagation(); if (e.repeat && !e.key.startsWith('Arrow')) return; const mo = !$('so').hidden, c = $('chon'), k = e.key.toLowerCase(), o = nha.activeElement?.closest('#nut');
    if (mo) { if (k === 'escape' || k === 'h') dongSo(); else if (k === 'arrowdown' || k === 'arrowup') ds.scrollTop += k === 'arrowdown' ? 60 : -60; return; }
    if (!c.hidden) { const n = c.children.length; if (k === 'arrowdown' || k === 'arrowup') { e.preventDefault(); return danh((chiSo + (k === 'arrowdown' ? 1 : n - 1)) % n); } if (c.children[k - 1]) return c.children[k - 1].click(); if ((k === 'enter' || k === ' ') && !o) { e.preventDefault(); return c.children[chiSo].click(); } }
    if (k === 'h') moSo(); else if (k === 'a') chay(); else if (k === 's') boQua(); else if ((k === 'enter' || k === ' ' || k === 't') && !o) { e.preventDefault(); cham(); }
  }, true);

  // ---- thẻ báo, lần lượt từng cái
  const cho = []; let dangThe = false;
  async function chayThe() { if (dangThe) return; dangThe = true; while (cho.length) { const [a, b, c] = cho.shift(), t = document.createElement('div'); t.className = 'vien'; for (const [the, chu, lop] of [['small', a, ''], ['b', b, 'serif'], ['span', c, '']]) if (chu) t.append(Object.assign(document.createElement(the), { textContent: chu, className: lop })); $('the').append(t); await new Promise(r => setTimeout(r, cho.length ? 1500 : 2600)); t.classList.add('di'); await new Promise(r => setTimeout(r, 300)); t.remove(); } dangThe = false; }
  return { noi, get dang() { return dang; }, the(a, b, c) { cho.push([a, b, c]); chayThe(); }, doiNguoi() { delete KHO_MAT['nguoi-choi']; }, napSan: ai => mat(ai).catch(() => {}), veNguoi, boQua };
})();
