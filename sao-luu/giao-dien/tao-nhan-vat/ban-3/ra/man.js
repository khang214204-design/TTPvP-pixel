// Màn Tạo nhân vật. Hình và danh sách lựa chọn lấy từ H (cau.js nối với ghep.js của bên vẽ nhân vật).
{
const $ = i => document.getElementById(i), px = () => window.devicePixelRatio || 1;
const NEN_CHAN = [200, 232]; // chỗ đặt chân trên nen.png
const HO = ['Hàn', 'Tùng', 'Lạc', 'Vân', 'Thanh', 'Tĩnh', 'Mộ', 'Sương', 'Trúc', 'Cô'], DEM = ['Khê', 'Hà', 'Phong', 'Nguyệt', 'Sơn', 'Tuyết', 'Ảnh', 'Vũ', 'Lam', 'Dao'];
let nv, the = 0, con = ['', '', '', ''], buoc = 1, ganTay = null, luu = [], ten = '', nen, nham = false, xong = false, nhan = null;
const lay = a => a[Math.random() * a.length | 0];
const nhom = () => H.nhom(nv), muc = () => { const c = nhom()[the].con; return c.find(m => m.k === con[the]) || c[0]; };
const gan = () => buoc === 1 && (ganTay ?? (nhom()[the].gan && muc().k !== 'sau_nguoi'));
const bang = (a, b) => String(a) === String(b);
const chon = (m, v) => H.dang(m.k, v, nv);

// ---------- cảnh ----------
const hoa = Array.from({ length: 12 }, (_, i) => ({ x: i * 37 % 400, y: i * 71 % 260, v: .6 + i % 4 * .22, p: i }));
function ve() {
  if (!xong) return;
  const c = $('hinh'), W = Math.round(c.offsetWidth * px()), Hh = Math.round(c.offsetHeight * px());
  if (!W || !Hh) return;
  if (c.width !== W || c.height !== Hh) { c.width = W; c.height = Hh; }
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  const tren = $('dau').offsetTop + $('dau').offsetHeight, duoi = buoc === 1 ? c.offsetHeight - $('mac').offsetTop : 26;
  const cao = Hh - (tren + duoi) * px(), [cx, cy] = H.chan, [mx, my] = H.mat(nv), h = H.hinh(nv, nham), nc = Math.max(116, cy - H.co(nv)[1] + 3);
  // nc: chiều cao người tính cả tóc, sừng; cho chân lấn xuống hàng Mặc thử một chút
  let z, y;
  if (gan()) { z = Math.max(1, Math.floor(Math.min(cao / 62, W / 84))); y = Math.round((tren + 4) * px() + (cao - 62 * z) / 2 + 33 * z - my * z); }
  else { z = Math.max(1, Math.floor(Math.min((cao + 34 * px()) / nc, W / Math.max(92, H.co(nv)[2] * .92)))); y = Math.round((tren + 4) * px() + (cao + 26 * px() - nc * z) / 2 + (nc - 2) * z - cy * z); }
  const x = Math.round(W / 2 - (gan() ? mx : cx) * z);
  let nx = x + (cx - NEN_CHAN[0]) * z, ny = y + (cy - NEN_CHAN[1]) * z;
  g.fillStyle = '#5f9cc4'; g.fillRect(0, 0, W, Hh);
  g.drawImage(nen, nx, ny, nen.width * z, nen.height * z);
  if (nx > 0) g.drawImage(nen, 0, 0, 1, nen.height, 0, ny, nx, nen.height * z);
  if (nx + nen.width * z < W) g.drawImage(nen, nen.width - 1, 0, 1, nen.height, nx + nen.width * z, ny, W, nen.height * z);
  if (ny + nen.height * z < Hh) { g.fillStyle = '#22523a'; g.fillRect(0, ny + nen.height * z, W, Hh); }
  g.fillStyle = 'rgba(24,62,40,.5)';
  for (let j = -7; j <= 7; j++) { const w = Math.round(24 * Math.sqrt(1 - (j / 7.5) ** 2)); g.fillRect(x + (cx - w) * z, y + (cy - 1 + j) * z, w * 2 * z, z); }
  g.drawImage(h, x, y, h.width * z, h.height * z);
  g.fillStyle = '#f9c3cb';
  for (const p of hoa) g.fillRect(nx + Math.round(p.x) * z, ny + Math.round(p.y) * z, 2 * z, z);
}
function troi() { for (const p of hoa) { p.y += p.v; p.x -= .5 + Math.sin(p.y / 14 + p.p) * .6; if (p.y > 262 || p.x < 0) { p.y = -4; p.x = (p.x + 170 + p.p * 23) % 400; } } }

// Đặt hình nhỏ vào ô với số lần phóng nguyên để điểm ảnh đều nhau.
function dat(o, c, tiLe = .94) {
  const k = Math.max(1, Math.floor(Math.min(o.offsetWidth * tiLe / c.width, o.offsetHeight * tiLe / c.height) * px())); // offset: khung có thể đang xoay
  c.className = 'nho'; c.setAttribute('aria-hidden', 'true');
  c.style.width = c.width * k / px() + 'px'; c.style.height = c.height * k / px() + 'px';
  o.replaceChildren(c);
}
const KHONG = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.500"/><path d="M6 18 18 6"/></svg>';

// ---------- bảng ----------
function tenDang() {
  const m = nhan || muc(), v = m.ds.filter(o => chon(m, o.v)).map(o => o.ten);
  return `${m.ten}: ${v.length ? v.join(', ') : 'màu tự chọn'}`;
}
function nho() { // ô hình
  for (const b of document.querySelectorAll('#noi .o')) { const o = muc().ds[b.dataset.i]; if (!o.v && muc().trong) b.innerHTML = KHONG; else dat(b, H.o(muc().k, o.v, nv), .98); }
  for (const b of $('ao').children) dat(b, H.o('ao', H.AO.ds[b.dataset.ao].v, nv), 1);
}
function dung(giu) {
  const cuon = giu ? $('noi').scrollTop : 0, cuonCon = $('con').scrollLeft, f = giu && document.activeElement?.dataset, m = muc();
  document.body.classList.toggle('buoc2', buoc === 2);
  $('lui').hidden = buoc === 1; $('tiep').textContent = buoc === 1 ? 'Tiếp theo' : 'Bước vào tiên lộ';
  $('ten').hidden = false; $('ten').textContent = buoc === 1 ? tenDang() : ten.trim() || H.toc(nv).ten;
  $('hoan').disabled = !luu.length;
  const gl = gan() ? 'Xem cả người' : 'Xem gần'; $('gan').setAttribute('aria-label', gl); $('gan').title = gl; $('cong').style.display = gan() ? 'none' : '';
  if (buoc === 1) {
    $('the').innerHTML = nhom().map((n, i) => `<button role="tab" data-the="${i}" aria-selected="${i === the}">${n.ten}</button>`).join('');
    $('con').innerHTML = nhom()[the].con.map(n => `<button role="tab" data-con="${n.k}" aria-selected="${n.k === m.k}">${n.ten}</button>`).join('');
    $('ao').innerHTML = H.AO.ds.map((o, i) => `<button data-ao="${i}" aria-pressed="${bang(nv.ao, o.v)}" aria-label="${o.ten}" title="${o.ten}"></button>`).join('');
    const bao = H.bao(), bc = H.ghiChu(m.k, nv);
    $('noi').innerHTML = m.kieu === 'mau' ? bangMau(m) : (bao ? `<p class="y bao">${bao}</p>` : '') + `<div class="luoi ${m.kieu}">` + m.ds.map((o, i) => `<button class="o" data-i="${i}" aria-pressed="${chon(m, o.v)}" aria-label="${o.ten}" title="${o.ten}"></button>`).join('') + '</div>' + (bc && !bao ? `<p class="y">${bc}</p>` : '');
    nho();
    $('con').scrollLeft = cuonCon;
    for (const [o, s] of [[$('con'), '[aria-selected=true]'], [$('ao'), '[aria-pressed=true]']]) { // món đang chọn luôn nằm trong tầm nhìn
      const a = o.querySelector(s), t = a.offsetLeft - (a.offsetParent === o ? 0 : o.offsetLeft), p = t + a.offsetWidth;
      if (t < o.scrollLeft) o.scrollLeft = t - 20; else if (p > o.scrollLeft + o.clientWidth) o.scrollLeft = p - o.clientWidth + 20;
    }
    const mau = document.querySelectorAll('.keo input');
    mau.forEach(i => { i.oninput = () => { nv[m.k] = tuHSL(+mau[0].value, +mau[1].value, +mau[2].value); document.querySelector('.cau').setAttribute('aria-pressed', 'true'); ve(); }; i.onpointerdown = i.onkeydown = () => nhoLai(); i.onchange = () => { ghi(); dung(true); }; });
  } else {
    const t = H.toc(nv);
    $('noi').innerHTML = `<h2>Đạo hiệu</h2><div class="dat"><input id="dh" maxlength="14" placeholder="2 đến 14 chữ cái" aria-label="Đạo hiệu" autocomplete="off" aria-describedby="loi"><button id="goi">Gợi ý</button></div><p id="loi" role="alert"></p><dl><dt>Tộc</dt><dd>${t.ten}</dd>${t.manh ? `<dt>Điểm mạnh</dt><dd>${t.manh}</dd><dt>Điểm yếu</dt><dd>${t.yeu}</dd>` : ''}${t.que ? `<dt>Quê nhà</dt><dd>${t.que}</dd>` : ''}</dl><p class="y">Kiểu tu, môn phái và vũ khí chọn sau, trong lúc chơi.</p>`;
    $('dh').value = ten;
    $('dh').oninput = e => { ten = e.target.value.replace(/\s+/g, ' ').trimStart(); $('loi').textContent = ''; $('ten').textContent = ten.trim() || t.ten; ghi(); };
    $('dh').onkeydown = e => { if (e.key === 'Enter') $('tiep').click(); };
  }
  $('noi').scrollTop = buoc === 1 && H.bao() ? 0 : cuon;
  if (f) { const [k, v] = Object.entries(f)[0] || []; if (k) document.querySelector(`[data-${k}="${v}"]`)?.focus({ preventScroll: true }); }
  $('hinh').setAttribute('aria-label', `Nhân vật ${H.ta(nv)}`);
  ve();
}
function bangMau(m) {
  const tu = !m.ds.some(o => chon(m, o.v)), hex = tu ? nv[m.k] : (m.ds.find(o => chon(m, o.v)).mau), [h, s, l] = sangHSL(hex);
  return `<div class="mau"><button class="m cau" data-cau="1" aria-pressed="${tu}" aria-label="Màu tự chọn" title="Màu tự chọn"></button>${m.ds.map((o, i) => `<button class="m" data-i="${i}" style="background:${o.mau}" aria-pressed="${chon(m, o.v)}" aria-label="${o.ten}" title="${o.ten}"></button>`).join('')}</div>` +
    (tu ? `<div class="keo"><label for="k0">Sắc màu</label><input id="k0" type="range" min="0" max="359" value="${h}"><label for="k1">Đậm nhạt</label><input id="k1" type="range" min="0" max="100" value="${s}"><label for="k2">Sáng tối</label><input id="k2" type="range" min="${m.k === 'da' ? 25 : 8}" max="90" value="${l}"></div>` : '');
}
const hai = v => Math.round(v * 255).toString(16).padStart(2, '0');
function tuHSL(h, s, l) { s /= 100; l /= 100; const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return '#' + hai(f(0)) + hai(f(8)) + hai(f(4)); }
function sangHSL(x) { const [r, g, b] = [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m, s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [Math.round(h * 60) % 360, Math.round(s * 100), Math.round(l * 100)]; }

// ---------- thao tác ----------
function nhoLai() { luu.push(JSON.stringify(nv)); if (luu.length > 40) luu.shift(); }
function doi(moi, m) { if (JSON.stringify(moi) === JSON.stringify(nv)) return; nhoLai(); nv = moi; nhan = m || null; ghi(); dung(true); }
function ghi() { try { localStorage.setItem('tao-nv-3', JSON.stringify({ nv, ten })); } catch { /* không lưu được thì thôi */ } }
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!xong) return;
  if (!b) { if (e.target.id === 'hinh' && buoc === 1) { ganTay = !gan(); dung(true); } return; }
  const d = b.dataset, m = muc();
  if (d.the) { the = +d.the; ganTay = nhan = null; H.thoiBao(); dung(); }
  else if (d.con) { con[the] = d.con; nhan = null; H.thoiBao(); dung(); }
  else if (d.ao) doi(H.dat(nv, 'ao', H.AO.ds[d.ao].v), H.AO);
  else if (d.i) doi(H.dat(nv, m.k, m.ds[d.i].v));
  else if (d.cau) { const o = m.ds.find(o => chon(m, o.v)); if (o) { const [h, s, l] = sangHSL(o.mau); doi({ ...nv, [m.k]: tuHSL(h, s, Math.min(90, l + 1)) }); } }
  else if (b.id === 'gan') { ganTay = !gan(); dung(true); }
  else if (b.id === 'hoan') { nv = JSON.parse(luu.pop()); nhan = null; H.thoiBao(); ghi(); dung(true); }
  else if (b.id === 'ngau') doi({ ...H.ngau(), ao: nv.ao });
  else if (b.id === 'dau-lai') { H.thoiBao(); doi(H.macDinh()); }
  else if (b.id === 'goi') { ten = lay(HO) + ' ' + lay(DEM); ghi(); dung(true); }
  else if (b.id === 'lui') { buoc = 1; dung(); }
  else if (b.id === 'tiep') {
    if (buoc === 1) { buoc = 2; dung(); }
    else if (ten.trim().length < 2) { $('loi').textContent = 'Bạn đặt đạo hiệu trước đã, ít nhất 2 chữ cái.'; $('dh').focus(); }
    else { const q = H.toc(nv).que; $('xong-t').textContent = ten.trim(); $('xong-p').textContent = (q ? `Trong game, đoạn này sẽ mở cảnh đầu ở quê nhà: ${q[0].toLowerCase() + q.slice(1)}. ` : '') + 'Bản thử dừng ở đây.'; $('xong').hidden = false; $('dong').focus(); }
  } else if (b.id === 'dong') { $('xong').hidden = true; $('tiep').focus(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('xong').hidden) $('dong').click(); });
new ResizeObserver(() => { if (xong) { nho(); ve(); } }).observe($('canh'));

const anh = s => new Promise((o, k) => { const i = new Image; i.onload = () => o(i); i.onerror = k; i.src = s; });
async function bat(cu) {
  try {
    [nen] = await Promise.all([anh('nen.png'), H.tai()]);
    let c = null; try { c = JSON.parse(localStorage.getItem('tao-nv-3') || 'null'); } catch { /* bỏ qua */ }
    if (cu?.nv) { c = cu; the = cu.the || 0; con = cu.con?.every?.(c => typeof c === 'string') ? cu.con : con; buoc = cu.buoc || 1; luu = cu.luu || []; ganTay = cu.ganTay ?? null; }
    nv = H.sua(c?.nv); ten = c?.ten || '';
    xong = true; $('tai').remove(); dung();
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) {
      setInterval(() => { if (!document.hidden) { troi(); ve(); } }, 130);
      setInterval(() => { nham = true; ve(); setTimeout(() => { nham = false; ve(); }, 150); }, 3900);
    }
  } catch (e) { console.error(e); $('tai').textContent = 'Không tải được hình nhân vật. Bạn mở lại trang giúp nhé.'; }
}
const h = window.claude?.hot; h?.snapshot?.(() => ({ nv, ten, the, con, buoc, luu, ganTay })); h?.ready ? h.ready(bat) : bat(h?.data);
}
