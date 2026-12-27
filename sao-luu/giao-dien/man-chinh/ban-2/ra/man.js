// Màn chính bản 2: một cảnh đầy màn, chữ gọn ở các góc; từ đó sang Cốt truyện (bản đồ) hoặc Đấu PvP (lôi đài).
{
const $ = i => document.getElementById(i), px = () => window.devicePixelRatio || 1, IT = matchMedia('(prefers-reduced-motion:reduce)');
const BAC = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần'];
// x, y: chỗ đặt nhãn trên map.png. bac: cảnh giới mở vùng, theo sơ đồ Khang duyệt (map-the-gioi/so-do/gen5.py); chỗ đặt còn theo hình cũ. khu: nhiệm vụ, khám phá, luyện quái, tông môn. hat: các điểm chia vùng để phủ sương.
const VUNG = [
  { ten: 'Trung Châu', bac: 0, phe: 'Chính đạo', x: 322, y: 128, ta: 'Đồng bằng giữa thiên hạ, tông môn san sát.', khu: ['Thành lớn', 'Hang linh thạch', 'Ruộng bậc thang', 'Kiếm, Nho, Đạo'], hat: [[320, 95], [320, 150], [250, 160], [400, 150], [450, 185], [400, 215], [390, 110], [215, 140]] },
  { ten: 'Nam Cương', bac: 1, phe: 'Yêu tộc', x: 92, y: 128, ta: 'Rừng trúc dày, suối và sương.', khu: ['Thành gỗ', 'Rừng già có suối', 'Suối đá', 'Ngự thú, Ngũ độc'], hat: [[50, 110], [100, 140], [160, 130], [40, 160], [150, 165]] },
  { ten: 'Đào Nguyên', bac: 1, phe: 'Yêu tộc', x: 318, y: 236, ta: 'Đồi đào nở, miếu cũ.', khu: ['Thành hoa', 'Mê trận', 'Chưa xếp khu', 'Đan, Hợp Hoan'], hat: [[300, 235], [250, 215], [360, 260], [220, 270], [390, 285], [280, 285]] },
  { ten: 'Đông Hải', bac: 2, phe: 'Ngoài ba phe', x: 548, y: 136, ta: 'Biển san hô, làng trên nước và long cung.', khu: ['Thành cảng', 'Tàu đắm', 'Đảo hoang', 'Âm luật, Thương hội'], hat: [[540, 120], [500, 100], [600, 150], [520, 160], [620, 110], [570, 165]] },
  { ten: 'Bắc Nguyên', bac: 2, phe: 'Ngoài ba phe', x: 226, y: 66, ta: 'Núi tuyết, thảo nguyên và tượng cổ.', khu: ['Thành băng', 'Tháp băng', 'Thảo nguyên', 'Khôi lỗi'], hat: [[250, 70], [330, 55], [400, 70], [170, 65], [100, 72], [440, 75], [30, 72]] },
  { ten: 'Ma Vực', bac: 3, phe: 'Ma đạo', x: 540, y: 236, ta: 'Đất nứt, sông dung nham.', khu: ['Thành lửa', 'Hang lửa', 'Sông dung nham', 'Huyết sát'], hat: [[540, 230], [470, 260], [600, 220], [580, 280], [480, 220], [440, 270]] },
  { ten: 'U Minh', bac: 4, phe: 'Quỷ', x: 88, y: 238, ta: 'Rừng khô, lửa ma trơi trên nước.', khu: ['Thành đêm', 'Cổ mộ', 'Đầm ma trơi', 'Quỷ tông'], hat: [[80, 230], [130, 260], [40, 205], [30, 270], [170, 235], [160, 285]] },
  { ten: 'Vân Đảo', bac: 4, phe: 'Ngoài ba phe', x: 546, y: 38, ta: 'Đảo đá treo giữa trời.', khu: ['Thành mây', 'Đảo tháp', 'Cầu mây', 'Trận tông'], hat: [[535, 35], [590, 25], [485, 40], [612, 70], [560, 60]] },
  { ten: 'Tây Mạc', bac: 3, hat: [] }, // sa mạc, chưa có trên hình bản đồ
];
const VE = VUNG.filter(v => v.x);
const VIEC = [[4, 'Nhiệm vụ'], [9, 'Khám phá'], [5, 'Luyện quái'], [3, 'Tông môn']];
const CHIEU = [['Trảm Nguyệt', 4, 0], ['Hồi Phong Kiếm', 5, 1], ['Kiếm Quang', 6, 2], ['Vạn Kiếm Quy Tông', 7, 3]]; // tên, ô trong chieu.png, cảnh giới học được
const LOAI = [['Ghép trận', 'Tìm đối thủ', 'Gặp một người chơi khác có trình độ gần bạn.'], ['Đấu bạn bè', 'Tạo phòng', 'Tạo phòng rồi gửi mã cho bạn bè vào.'], ['Luyện tập', 'Vào luyện tập', 'Đánh với hình nhân, chỉnh cho nó đứng yên, đỡ hoặc né.']];
const KHOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
// người qua đường: hình, y trên cảnh, hướng, tốc độ (điểm ảnh mỗi giây), chỗ bắt đầu, ô (0..2, -1 là không cầm)
const DI = [['nu-ma-tu', 206, -1, 30, 830, 2], ['long-toc', 236, 1, 36, 470, -1], ['nho-mon', 300, 1, 25, 560, 0], ['ho-ly', 348, -1, 32, 850, 1], ['kiem-tong', 404, 1, 38, 480, -1], ['dan-tong', 426, -1, 24, 740, -1], ['nam-ma-tu', 498, 1, 34, 250, -1], ['cu-nhan', 548, -1, 28, 905, -1]];
const ANH = ['pho', 'cot', 'o', 'map', 'san', 'lua', 'kiem-tong-dung-ngang', 'kiem-tong-dung-xuong', 'nho-mon-dung-ngang', 'dan-tong-dung-ngang', 'long-toc-dung-ngang', 'cu-nhan-dung-ngang', ...DI.map(d => 'di-' + d[0])];
const H = {}, K = {}; // K: hình đã nhuộm sáng tối
let man = 'chinh', bac = 0, vung = 0, loai = 0, keo = 0, keoY = 0, suong, xong = false, hen, giay = 0, truoc = 0;

// ---------- hình ----------
const giay2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function den(im, mau) { const [c, g] = giay2(im.width, im.height); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = mau; g.fillRect(0, 0, c.width, c.height); return c; }
function nguocNang(im, phu, vien, dx = -1) { // người đứng ngược nắng: phủ tối, viền sáng ở mép trên
  const [c, g] = giay2(im.width, im.height), [v, q] = giay2(im.width, im.height);
  q.drawImage(den(im, vien), 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(im, dx, 1);
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = phu; g.fillRect(0, 0, c.width, c.height); g.drawImage(v, 0, 0); return c;
}
function khung(c, chia) { // canvas theo điểm ảnh của tranh, phóng nguyên lần
  const W = Math.round(innerWidth * px()), h = Math.round(innerHeight * px()), z = chia(W, h), w = Math.ceil(W / z), k = Math.ceil(h / z);
  if (c.width !== w || c.height !== k) { c.width = w; c.height = k; } c.style.width = w * z / px() + 'px'; c.style.height = k * z / px() + 'px';
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [g, w, k, z];
}
function nguoi(g, im, k, x, y, lat) { g.save(); g.translate(x, y); if (lat) g.scale(-1, 1); g.drawImage(im, k * 208, 0, 208, 176, -104, -144, 208, 176); g.restore(); }
function bongDai(g, im, k, x, y, lat, mo) { // bóng ngả dài về phía người xem
  g.save(); g.globalAlpha = mo; g.transform(lat ? -1 : 1, 0, lat ? -.3 : .3, -1.15, x, y); g.drawImage(im, k * 208, 0, 208, 145, -104, -144, 208, 145); g.restore();
}
// ---------- cảnh màn chính ----------
function vePho() {
  const [g, w, h] = khung($('c-pho'), (W, h) => Math.max(1, Math.ceil(W / 960), Math.ceil(h / 640), Math.floor(Math.min(W / 250, h / 380))));
  const doc = h > w, x0 = Math.round(Math.max(0, Math.min(960 - w, doc ? 470 - w * .42 : 560 - w / 2))), y0 = Math.round(Math.max(0, Math.min(640 - h, (doc ? 330 : 345) - h / 2)));
  g.setTransform(1, 0, 0, 1, -x0, -y0); g.drawImage(H.pho, 0, 0);
  const ds = DI.map(([ten, y, d, v, x, o], i) => { const q = 1160, a = ((x + d * v * giay) % q + q) % q - 100; return { ten, y, lat: d < 0, x: Math.round(a), k: (giay * v / 5 + i * 3 | 0) % 8, o }; });
  { const b = giay % 23 / 23 * 5.2; if (b < 1) { const x = 1040 - b * 900, y = 40 + b * 640; g.save(); g.globalAlpha = .4; g.transform(1, .28, -.5, .42, Math.round(x), Math.round(y)); g.fillStyle = '#141226'; g.drawImage(K['b-kiem-tong-dung-ngang'], 0, 0, 208, 145, -104, -144, 208, 145); g.fillRect(-70, -2, 140, 6); g.restore(); } } // bóng người ngự kiếm lướt qua đường
  for (const n of ds) bongDai(g, K['b-di-' + n.ten], n.k, n.x, n.y, n.lat, n.x > 420 ? .5 : .22);
  let cot = false; const veCot = () => { if (cot) return; cot = true; g.drawImage(H.cot, 310, 130); };
  for (const n of ds) {
    if (n.y > 450) veCot();
    const sang = n.x > 430; nguoi(g, K[(sang ? 's-di-' : 't-di-') + n.ten], n.k, n.x, n.y, n.lat);
    if (n.o >= 0) { const ny = n.k % 4 === 1 ? 1 : 0, u = n.lat ? -5 : 5; g.fillStyle = '#1a1220'; g.fillRect(n.x + u, n.y - 112 + ny, 2, 56); g.drawImage(K[sang ? 's-o' : 't-o'], n.o * 96, 0, 96, 60, n.x + u - 47, n.y - 146 + ny, 96, 60); }
  }
  veCot(); g.setTransform(1, 0, 0, 1, 0, 0); mua(g, w, h, 46, 'rgba(255,240,214,.2)');
}
function mua(g, w, h, n, mau) { g.fillStyle = mau; for (let i = 0; i < n; i++) { const v = 330 + i * 53 % 160, y = (i * 97 + giay * v) % (h + 40) - 30, x = ((i * 211 - y * .16) % w + w) % w | 0; g.fillRect(x, y | 0, 1, 9 + i % 7); g.fillRect(x - 1, (y | 0) + 9 + i % 7, 1, 5); } }
// ---------- lôi đài ----------
function veDai() {
  const [g, w, h] = khung($('c-dai'), (W, h) => W > h ? Math.max(1, Math.ceil(W / 640), Math.ceil(h / 340)) : Math.max(1, Math.ceil(h * .74 / 340), Math.floor(W / 200)));
  const cx = w / 2 | 0, doc = h > w, cy = Math.round(doc ? h * .52 : h * .53), y0 = Math.min(0, cy - 262), k = giay * 6 | 0;
  g.fillStyle = '#0c0d15'; g.fillRect(0, 0, w, h); g.drawImage(H.san, cx - 320, y0);
  g.fillStyle = 'rgba(9,11,26,.56)'; g.fillRect(0, 0, w, h);
  for (const x of [232, 408]) g.drawImage(H.lua, k * 2 % 8 * 40, 0, 40, 52, cx - 340 + x, y0 + 153, 40, 52);
  const sau = [['long-toc', -152, 0], ['dan-tong', -92, 4], ['cu-nhan', 96, 0], ['nho-mon', 160, 5]]; // người xem, chỉ thấy bóng trong sương
  for (const [t, x, d] of sau) nguoi(g, K['x-' + t], (k + d * 2) % 6, cx + x, y0 + 214 + d, x > 0);
  const suongMo = g.createLinearGradient(0, y0 + 150, 0, y0 + 250); suongMo.addColorStop(0, 'rgba(60,70,104,0)'); suongMo.addColorStop(.6, 'rgba(60,70,104,.34)'); suongMo.addColorStop(1, 'rgba(60,70,104,0)'); g.fillStyle = suongMo; g.fillRect(0, y0 + 150, w, 100);
  const n = Math.min(74, w / 2 - 46 | 0);
  bongDai(g, K['b-kiem-tong-dung-ngang'], k % 6, cx - n, cy, false, .5); bongDai(g, K['b-nho-mon-dung-ngang'], k % 6, cx + n, cy, true, .5);
  nguoi(g, K['v-kiem-tong'], k % 6, cx - n, cy, false); nguoi(g, K['v-nho-mon'], k % 6, cx + n, cy, true);
  mua(g, w, h, 90, 'rgba(190,206,240,.26)');
}
// ---------- bản đồ ----------
function dungSuong() { // vùng chưa mở bị phủ sương xanh đêm, mép chấm lưới
  let g; [suong, g] = giay2(640, 296); const d = g.createImageData(640, 296), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < 296; y++) for (let x = 0; x < 640; x++) {
    let mo = 1e9, dong = 1e9;
    for (const v of VUNG) for (const [a, b] of v.hat) { const q = Math.hypot(x - a, (y - b) * 1.35) + Math.sin(x / 13 + b) * 3 + Math.sin(y / 9 + a) * 3; if (v.bac <= bac) mo = Math.min(mo, q); else dong = Math.min(dong, q); }
    const f = (mo - dong) / 22 + .5, i = (y * 640 + x) * 4; if (dong === 1e9 || f <= B[y % 4 * 4 + x % 4] / 16) continue;
    d.data[i] = 14; d.data[i + 1] = 17; d.data[i + 2] = 34; d.data[i + 3] = 196;
  }
  g.putImageData(d, 0, 0);
}
const che = () => Math.max(0, innerHeight - $('noi-truyen').parentNode.getBoundingClientRect().top - 84); // phần dưới bị bảng chữ che
const zBan = (W, h) => Math.max(1, Math.ceil(W / 640), Math.ceil((h - che() * px()) / 296));
function veBan() {
  const [g, w, h, z] = khung($('c-ban'), zBan), hh = h - Math.round(che() * px() / z);
  keo = Math.round(Math.min(0, Math.max(w - 640, keo))); keoY = Math.round(Math.min(0, Math.max(hh - 296, keoY)));
  g.fillStyle = '#0c0d15'; g.fillRect(0, 0, w, h); g.drawImage(H.map, keo, keoY); g.drawImage(suong, keo, keoY);
  for (const b of $('nhan').children) { const v = VUNG[b.dataset.vung], x = (keo + v.x) * z / px() - b.offsetWidth / 2, y = Math.max(92, (keoY + v.y) * z / px()); b.style.transform = `translate(${Math.round(x)}px,${Math.round(y - 22)}px)`; b.style.visibility = y > innerHeight - che() - 104 ? 'hidden' : ''; }
}
function toi(i, nhanh) { // đưa vùng i vào giữa phần nhìn thấy
  const W = innerWidth * px(), h = innerHeight * px(), z = zBan(W, h), v = VUNG[i], w = W / z, hh = h / z - che() * px() / z, x = Math.min(0, Math.max(w - 640, w / 2 - v.x)), y = Math.min(0, Math.max(hh - 296, hh / 2 - v.y));
  cancelAnimationFrame(hen); if (nhanh || IT.matches) { keo = x; keoY = y; return veBan(); }
  const a = keo, b = keoY, bd = performance.now(), chay = n => { const u = Math.min(1, (n - bd) / 320), e = 1 - (1 - u) ** 3; keo = a + (x - a) * e; keoY = b + (y - b) * e; veBan(); if (u < 1) hen = requestAnimationFrame(chay); }; hen = requestAnimationFrame(chay);
}
function dungTruyen() {
  const v = VUNG[vung], mo = v.bac <= bac, kt = BAC[bac + 1], moi = VUNG.filter(v => v.bac === bac + 1).map(v => v.ten), ch = CHIEU.find(c => c[2] === bac + 1);
  $('nhan').innerHTML = VE.map((v, i) => `<button class="the ${v.bac > bac ? 'dong' : ''}" data-vung="${i}" aria-pressed="${i === vung}"><span>${v.bac > bac ? KHOA : ''}${v.ten}</span></button>`).join('');
  $('noi-truyen').innerHTML = `<p id="ke-tiep">${kt ? `Lên ${kt}: mở ${moi.join(' và ')}${ch ? `, học ${ch[0]}` : ''}.` : 'Đã mở hết các vùng.'}</p><h2>${v.ten}<small>${v.phe}</small></h2><p>${v.ta}</p><ul class="viec">${VIEC.map(([i, n], k) => `<li><i style="--i:${i}"></i><span>${n}<small>${v.khu[k]}</small></span></li>`).join('')}</ul>`;
  $('dot').textContent = kt ? 'Đột phá' : 'Làm lại';
  $('vao').disabled = !mo; $('vao').textContent = mo ? 'Vào vùng này' : `Mở ở ${BAC[v.bac]}`;
}
function dungPvp() {
  const l = LOAI[loai];
  $('noi-pvp').innerHTML = `<div class="loai" role="tablist" aria-label="Kiểu đấu">${LOAI.map((l, i) => `<button role="tab" data-loai="${i}" aria-selected="${i === loai}">${l[0]}</button>`).join('')}</div><p>${l[2]}</p><div class="chieu">` +
    CHIEU.map(([n, i, b]) => b <= bac ? `<div><i style="--i:${i}"></i>${n}</div>` : `<div class="dong"><i style="--i:-9">${KHOA}</i>Học ở ${BAC[b]}</div>`).join('') + '</div>';
  $('tim').textContent = l[1];
}
// ---------- chuyển màn ----------
function dung() {
  $('bao').hidden = true;
  for (const m of ['chinh', 'truyen', 'pvp']) { $(m).hidden = m !== man; $(m).classList.remove('mo'); }
  document.querySelectorAll('.ten-bac').forEach(e => e.textContent = BAC[bac]);
  const mo = VUNG.filter(v => v.bac <= bac), so = CHIEU.filter(c => c[2] <= bac).length;
  $('noi-o').textContent = `Đang ở ${VUNG[vung].bac <= bac ? VUNG[vung].ten : VE.filter(v => v.bac <= bac).at(-1).ten}`;
  $('p-truyen').textContent = `Đã mở ${mo.length}/9 vùng`; $('p-pvp').textContent = `Đã học ${so}/4 chiêu`;
  if (man === 'truyen') { dungTruyen(); toi(vung, true); } if (man === 'pvp') dungPvp();
  ve(); ghi();
}
const ve = () => { if (xong) (man === 'chinh' ? vePho : man === 'pvp' ? veDai : veBan)(); };
let dangSang = false;
function sang(m) { const cu = man; dangSang = true; $(cu).classList.add('mo'); setTimeout(() => { dangSang = false; man = m; dung(); (m === 'chinh' ? $('n-' + cu) : $(m).querySelector('[data-ve]')).focus({ preventScroll: true }); }, IT.matches ? 0 : 220); }
let tatBao; function bao(s) { clearTimeout(tatBao); $('bao').textContent = s; $('bao').hidden = false; tatBao = setTimeout(() => $('bao').hidden = true, 3600); }
function ghi() { try { localStorage.setItem('man-chinh-3', JSON.stringify({ bac, vung, loai })); } catch { /* không lưu được thì thôi */ } }
let boBam = false;
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !xong || dangSang) return; const d = b.dataset;
  if (b.id === 'n-truyen') sang('truyen'); else if (b.id === 'n-pvp') sang('pvp'); else if ('ve' in d) sang('chinh');
  else if (d.vung) { if (boBam) return; vung = +d.vung; dungTruyen(); toi(vung); ghi(); document.querySelector(`[data-vung="${vung}"]`).focus({ preventScroll: true }); }
  else if (d.loai) { loai = +d.loai; dungPvp(); ghi(); document.querySelector(`[data-loai="${loai}"]`).focus(); }
  else if (b.id === 'dot') {
    if (bac < 4) { bac++; vung = VUNG.findIndex(v => v.bac === bac); const c = CHIEU.find(c => c[2] === bac); bao(`Lên ${BAC[bac]}. Mở ${VUNG.filter(v => v.bac === bac).map(v => v.ten).join(' và ')}${c ? `. Học được ${c[0]}` : ''}.`); } else { bac = 0; vung = 0; }
    dungSuong(); dungTruyen(); document.querySelectorAll('.ten-bac').forEach(e => e.textContent = BAC[bac]); toi(vung); ghi();
  } else if (b.id === 'vao') bao('Cảnh đi lại trong vùng sẽ nối vào nút này.');
  else if (b.id === 'tim') bao('Trận đấu đang tạm dừng, sẽ nối vào nút này sau.');
  else if (d.sau) bao(`Màn ${d.sau} làm sau khi chốt màn chính.`);
});
{ let bd = null;
  $('truyen').addEventListener('pointerdown', e => { if (e.target.closest('.goc')) return; cancelAnimationFrame(hen); bd = { x: e.clientX, y: e.clientY, k: keo, ky: keoY, z: zBan(innerWidth * px(), innerHeight * px()) / px() }; boBam = false; });
  addEventListener('pointermove', e => { if (!bd) return; const dx = e.clientX - bd.x, dy = e.clientY - bd.y; if (!boBam && Math.hypot(dx, dy) < 8) return; boBam = true; keo = bd.k + dx / bd.z; keoY = bd.ky + dy / bd.z; veBan(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { bd = null; setTimeout(() => boBam = false, 0); });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && man !== 'chinh' && !dangSang) sang('chinh'); });
new ResizeObserver(() => { if (!xong) return; if (man === 'truyen') toi(vung, true); else ve(); }).observe(document.body);
const tai = n => new Promise((o, k) => { const i = new Image; i.onload = () => { H[n] = i; o(); }; i.onerror = k; i.src = n + '.png'; });
function vong(n) { if (n - truoc > 30 && man !== 'truyen') { giay += Math.min(.1, (n - truoc) / 1000); truoc = n; ve(); } requestAnimationFrame(vong); }
async function bat(cu) {
  try {
    await Promise.all(ANH.map(tai));
    let c = null; try { c = JSON.parse(localStorage.getItem('man-chinh-3') || 'null'); } catch { /* bỏ qua */ }
    c = cu?.man ? cu : c; if (c) { bac = Math.min(4, Math.max(0, c.bac | 0)); vung = VE[c.vung] ? +c.vung : 0; loai = LOAI[c.loai] ? +c.loai : 0; if (['chinh', 'truyen', 'pvp'].includes(c.man)) man = c.man; }
    for (const [t] of DI) { const n = 'di-' + t; K['s-' + n] = nguocNang(H[n], 'rgba(34,26,44,.34)', '#fff1cf'); K['t-' + n] = nguocNang(H[n], 'rgba(14,14,34,.66)', '#b04a48', 1); K['b-' + n] = den(H[n], '#141226'); }
    K['s-o'] = nguocNang(H.o, 'rgba(34,26,44,.22)', '#fff1cf'); K['t-o'] = nguocNang(H.o, 'rgba(14,14,34,.6)', '#b04a48', 1);
    for (const n of ['kiem-tong-dung-ngang', 'nho-mon-dung-ngang']) K['b-' + n] = den(H[n], '#05060e');
    for (const t of ['long-toc', 'dan-tong', 'cu-nhan', 'nho-mon']) K['x-' + t] = nguocNang(den(H[t + '-dung-ngang'], '#232a45'), 'rgba(0,0,0,0)', '#4d5a86');
    K['v-kiem-tong'] = nguocNang(H['kiem-tong-dung-ngang'], 'rgba(12,12,30,.22)', '#ffd9a0'); K['v-nho-mon'] = nguocNang(den(H['nho-mon-dung-ngang'], '#0b0a14'), 'rgba(0,0,0,0)', '#ff9a68');
    const g = $('mat').getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#2c4560'; g.fillRect(0, 0, 92, 46); g.drawImage(H['kiem-tong-dung-xuong'], 81, 60, 46, 23, 0, 0, 92, 46);
    dungSuong(); xong = true; $('tai').remove(); dung(); if (!IT.matches) requestAnimationFrame(vong);
  } catch (e) { console.error(e); $('tai').textContent = 'Không tải được hình. Bạn mở lại trang giúp nhé.'; }
}
document.fonts?.ready.then(() => { if (xong && man === 'truyen') veBan(); });
const h = window.claude?.hot; h?.snapshot?.(() => ({ man, bac, vung, loai })); h?.ready ? h.ready(bat) : bat(h?.data);
}
