// Màn chính: chọn Cốt truyện hoặc Đấu PvP, và hai màn mở ra từ đó.
{
const $ = i => document.getElementById(i), px = () => window.devicePixelRatio || 1;
const BAC = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần'];
// x, y: chỗ đặt nhãn trên map.png. bac: cảnh giới mở vùng (thứ tự thử). hat: các điểm chia vùng để phủ sương.
const VUNG = [
  { ten: 'Làng chân núi', bac: 0, x: 322, y: 128, ta: 'Ruộng bậc thang, làng và núi tông môn', hat: [[320, 95], [320, 150], [250, 160], [400, 150], [450, 185], [400, 215], [390, 110], [215, 140]] },
  { ten: 'Rừng trúc', bac: 1, x: 92, y: 128, ta: 'Rừng trúc dày, suối và sương', hat: [[50, 110], [100, 140], [160, 130], [40, 160], [150, 165]] },
  { ten: 'Đồi hoa đào', bac: 1, x: 318, y: 236, ta: 'Đồi đào nở, miếu cũ', hat: [[300, 235], [250, 215], [360, 260], [220, 270], [390, 285], [280, 285]] },
  { ten: 'Biển san hô', bac: 2, x: 548, y: 136, ta: 'Làng trên biển, san hô và đảo nhỏ', hat: [[540, 120], [500, 100], [600, 150], [520, 160], [620, 110], [570, 165]] },
  { ten: 'Tuyết Nguyên', bac: 2, x: 226, y: 66, ta: 'Núi tuyết, tháp băng', hat: [[250, 70], [330, 55], [400, 70], [170, 65], [100, 72], [440, 75], [30, 72]] },
  { ten: 'Đất nứt dung nham', bac: 3, x: 540, y: 236, ta: 'Đất nứt, sông dung nham', hat: [[540, 230], [470, 260], [600, 220], [580, 280], [480, 220], [440, 270]] },
  { ten: 'Bến U Minh', bac: 3, x: 88, y: 238, ta: 'Rừng khô, lửa ma trơi trên nước', hat: [[80, 230], [130, 260], [40, 205], [30, 270], [170, 235], [160, 285]] },
  { ten: 'Đảo trên mây', bac: 4, x: 546, y: 38, ta: 'Đảo đá treo giữa trời', hat: [[535, 35], [590, 25], [485, 40], [612, 70], [560, 60]] },
];
const VIEC = [[4, 'Nhiệm vụ cốt truyện'], [9, 'Khám phá'], [5, 'Luyện quái'], [3, 'Tông môn']];
const CHIEU = [['Trảm Nguyệt', 4, 0], ['Hồi Phong Kiếm', 5, 1], ['Kiếm Quang', 6, 2], ['Vạn Kiếm Quy Tông', 7, 3]]; // tên, ô trong chieu.png, cảnh giới học được
const LOAI = [['Ghép trận', 'Tìm đối thủ', 'Gặp một người chơi khác có trình độ gần bạn.'], ['Đấu bạn bè', 'Tạo phòng', 'Tạo phòng rồi gửi mã cho bạn bè vào.'], ['Luyện tập', 'Vào luyện tập', 'Đánh với hình nhân, chỉnh cho nó đứng yên, đỡ hoặc né.']];
const KHOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const ANH = ['map', 'san', 'co', 'lua', 'kiem-tong-dung-ngang', 'kiem-tong-dung-len', 'kiem-tong-dung-xuong', 'kiem-tong-danh1-ngang', 'nho-mon-dung-ngang', 'nho-mon-do-ngang'];
const H = {};
let man = 'chinh', bac = 0, vung = 0, loai = 0, keo = 0, keoY = 0, t = 0, suong, bong, xong = false, hen;

// ---------- vẽ cảnh ----------
function khung(c) { const r = c.getBoundingClientRect(), W = Math.round(r.width * px()), h = Math.round(r.height * px()); if (!W || !h) return null; if (c.width !== W || c.height !== h) { c.width = W; c.height = h; } const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [g, W, h]; }
function nguoi(g, ten, k, x, y, z, lat, im) { // (x, y) là chân, theo điểm ảnh màn hình
  im ||= H[ten]; g.save(); g.translate(x, y); if (lat) g.scale(-1, 1); g.drawImage(im, k * 208, 0, 208, 176, -104 * z, -144 * z, 208 * z, 176 * z); g.restore();
}
function bongDat(g, x, y, z) { g.fillStyle = 'rgba(8,8,20,.42)'; for (let j = -6; j <= 6; j++) { const w = Math.round(22 * Math.sqrt(1 - (j / 6.5) ** 2)); g.fillRect(x - w * z, y + (j - 1) * z, w * 2 * z, z); } }
function veTruyen() { // người đứng quay lưng trên bờ cỏ, nhìn ra cả thế giới
  const k = khung($('c-truyen')); if (!k) return; const [g, W, h] = k, z = Math.max(1, Math.ceil(W / 640), Math.floor(Math.min(h / 225, W / 190)));
  const cx = Math.round(W * (W > h * 1.15 ? .5 : .56)), cy = Math.round(h * .7), mx = Math.min(0, Math.max(W - 640 * z, cx - (330 + Math.sin(t / 60) * 10 | 0) * z)), my = Math.min(0, cy - 262 * z);
  g.fillStyle = '#3e4a86'; g.fillRect(0, 0, W, h); g.drawImage(H.map, mx, my, 640 * z, 296 * z);
  g.drawImage(H.co, Math.min(0, cx - 320 * z), cy - 42 * z, 640 * z, 120 * z); const day = cy + 78 * z; if (day < h) { g.fillStyle = '#22523a'; g.fillRect(0, day, W, h - day); }
  bongDat(g, cx, cy, z); nguoi(g, 'kiem-tong-dung-len', t / 2 % 6 | 0, cx, cy, z);
}
function veDai(c, cho) { // Sinh Tử Đài. cho: đang chờ đối thủ
  const k = khung(c); if (!k) return; const [g, W, h] = k, z = Math.max(1, Math.ceil(W / 640), Math.ceil(h / 340), Math.floor(Math.min(h / 225, W / 205)));
  const cx = Math.round(W / 2), cy = Math.round(h * (cho ? .84 : .62)), sy = Math.min(0, Math.max(h - 340 * z, cy - 300 * z)), sx = cx - 320 * z;
  g.fillStyle = '#17142a'; g.fillRect(0, 0, W, h); g.drawImage(H.san, sx, sy, 640 * z, 340 * z);
  for (const x of [232, 408]) g.drawImage(H.lua, ((t + x) / 1.5 | 0) % 8 * 40, 0, 40, 52, sx + (x - 20) * z, sy + 153 * z, 40 * z, 52 * z);
  const nua = Math.min(62, (W / z / 2 - 38) | 0) * z, danh = !cho && t % 70 < 12;
  bongDat(g, cx - nua, cy, z); bongDat(g, cx + nua, cy, z);
  if (danh) { nguoi(g, 'kiem-tong-danh1-ngang', t % 70 / 2 | 0, cx - nua * .72, cy, z); nguoi(g, 'nho-mon-do-ngang', Math.min(3, t % 70 / 2 | 0), cx + nua, cy, z, true); }
  else { nguoi(g, 'kiem-tong-dung-ngang', t / 2 % 6 | 0, cx - nua, cy, z); nguoi(g, 'nho-mon-dung-ngang', t / 2 % 6 | 0, cx + nua, cy, z, true, cho && bong); }
  if (cho) { g.fillStyle = '#f3d184'; g.font = `700 ${34 * z}px 'Noto Serif',Georgia,serif`; g.textAlign = 'center'; g.fillText('?', cx + nua, cy - (118 + (t / 4 | 0) % 2 * 2) * z); }
}
// ---------- bản đồ ----------
function dungSuong() { // vùng chưa mở bị phủ sương xanh đêm, mép chấm lưới
  suong = document.createElement('canvas'); suong.width = 640; suong.height = 296; const g = suong.getContext('2d'), d = g.createImageData(640, 296), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  for (let y = 0; y < 296; y++) for (let x = 0; x < 640; x++) {
    let mo = 1e9, dong = 1e9;
    for (const v of VUNG) for (const [a, b] of v.hat) { const q = Math.hypot(x - a, (y - b) * 1.35) + Math.sin(x / 13 + b) * 3 + Math.sin(y / 9 + a) * 3; if (v.bac <= bac) mo = Math.min(mo, q); else dong = Math.min(dong, q); }
    const f = (mo - dong) / 22 + .5, i = (y * 640 + x) * 4; if (dong === 1e9 || f <= B[y % 4 * 4 + x % 4] / 16) continue;
    d.data[i] = 26; d.data[i + 1] = 32; d.data[i + 2] = 58; d.data[i + 3] = 178;
  }
  g.putImageData(d, 0, 0);
}
const phong = () => { const r = $('ban').getBoundingClientRect(); return Math.max(Math.ceil(r.height * px() / 296), Math.ceil(r.width * px() / 640), 1); };
function veBan() {
  const k = khung($('c-ban')); if (!k) return; const [g, W, h] = k, z = phong();
  keo = Math.min(0, Math.max(W - 640 * z, keo)); keoY = Math.min(0, Math.max(h - 296 * z, keoY));
  g.drawImage(H.map, keo, keoY, 640 * z, 296 * z); g.drawImage(suong, keo, keoY, 640 * z, 296 * z);
  const dau = $('ban').querySelector('.dau').getBoundingClientRect().bottom - $('ban').getBoundingClientRect().top;
  for (const b of $('nhan').children) { const v = VUNG[b.dataset.vung], w = b.offsetWidth, y = Math.max(dau + 24, (keoY + v.y * z) / px()); b.style.transform = `translate(${Math.round((keo + v.x * z) / px() - w / 2)}px,${Math.round(y - 22)}px)`; }
}
function toi(i, nhanh) { // đưa vùng i vào giữa
  const r = $('ban').getBoundingClientRect(), z = phong(), v = VUNG[i], W = r.width * px(), h = r.height * px(), x = Math.min(0, Math.max(W - 640 * z, W / 2 - v.x * z)), y = Math.min(0, Math.max(h - 296 * z, h / 2 - v.y * z));
  cancelAnimationFrame(hen); if (nhanh || matchMedia('(prefers-reduced-motion:reduce)').matches) { keo = x; keoY = y; return veBan(); }
  const a = keo, b = keoY, bd = performance.now(), chay = n => { const u = Math.min(1, (n - bd) / 320), e = 1 - (1 - u) ** 3; keo = Math.round(a + (x - a) * e); keoY = Math.round(b + (y - b) * e); veBan(); if (u < 1) hen = requestAnimationFrame(chay); }; hen = requestAnimationFrame(chay);
}
function dungTruyen() {
  const v = VUNG[vung], mo = v.bac <= bac;
  $('nhan').innerHTML = VUNG.map((v, i) => `<button class="the ${v.bac > bac ? 'dong' : ''}" data-vung="${i}" aria-pressed="${i === vung}"><span>${v.bac > bac ? KHOA : ''}${v.ten}</span></button>`).join('');
  const kt = BAC[bac + 1], moi = VUNG.filter(v => v.bac === bac + 1).map(v => v.ten), ch = CHIEU.find(c => c[2] === bac + 1);
  $('noi-truyen').className = 'noi' + (mo ? '' : ' khoa');
  $('noi-truyen').innerHTML = `<div class="hang"><h2>${v.ten}</h2><span>${mo ? 'Đã mở' : 'Chưa mở'}</span></div><p>${v.ta}</p><div class="viec">${VIEC.map(([i, n]) => `<div><i style="--i:${i}"></i>${n}</div>`).join('')}</div>` +
    `<div class="bac"><div><b>${BAC[bac]}</b>${kt ? `Lên ${kt}: mở ${moi.join(', ')}${ch ? `, học ${ch[0]}` : ''}` : 'Đã mở hết các vùng'}</div><button id="dot">${kt ? 'Đột phá' : 'Chơi lại'}</button></div>`;
  $('vao').disabled = !mo; $('vao').textContent = mo ? 'Vào ' + v.ten : `Lên ${BAC[v.bac]} để mở vùng này`;
  veBan();
}
function dungPvp() {
  const l = LOAI[loai];
  $('noi-pvp').innerHTML = `<div class="loai" role="tablist" aria-label="Kiểu đấu">${LOAI.map((l, i) => `<button role="tab" data-loai="${i}" aria-selected="${i === loai}">${l[0]}</button>`).join('')}</div><p>${l[2]}</p><div class="hang" style="margin-bottom:8px"><h2 style="font-size:17px">Chiêu mang vào trận</h2><span>${CHIEU.filter(c => c[2] <= bac).length}/4</span></div><div class="chieu">` +
    CHIEU.map(([n, i, b]) => b <= bac ? `<div><i style="--i:${i}"></i>${n}</div>` : `<div class="dong"><i style="--i:-9">${KHOA}</i>Học ở ${BAC[b]}</div>`).join('') + '</div>';
  $('tim').textContent = l[1];
}
// ---------- chuyển màn ----------
function dung() {
  $('bao').hidden = true;
  for (const m of ['chinh', 'truyen', 'pvp']) $(m).hidden = m !== man; delete $('chinh').dataset.di;
  document.querySelectorAll('.ten-bac').forEach(e => e.textContent = BAC[bac]);
  $('p-truyen').textContent = `Đang ở ${VUNG.filter(v => v.bac <= bac).pop().ten}. Đã mở ${VUNG.filter(v => v.bac <= bac).length}/8 vùng`;
  $('p-pvp').textContent = `Đấu 1v1 với ${CHIEU.filter(c => c[2] <= bac).length} chiêu đã học`;
  if (man === 'truyen') { dungTruyen(); toi(vung, true); } if (man === 'pvp') dungPvp();
  ve(); ghi();
}
function ve() { if (!xong) return; if (man === 'chinh') { veTruyen(); veDai($('c-pvp')); } else if (man === 'pvp') veDai($('c-dai'), true); else veBan(); }
function sang(m) { const cu = man; if (cu === 'chinh') { $('chinh').dataset.di = m; setTimeout(() => { man = m; dung(); $(m).querySelector('[data-ve]').focus({ preventScroll: true }); }, matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 260); } else { man = m; dung(); $('n-' + cu).focus({ preventScroll: true }); } }
let tatBao; function bao(s) { clearTimeout(tatBao); $('bao').textContent = s; $('bao').hidden = false; tatBao = setTimeout(() => $('bao').hidden = true, 3600); }
function ghi() { try { localStorage.setItem('man-chinh-1', JSON.stringify({ bac, vung, loai })); } catch { /* không lưu được thì thôi */ } }
let boBam = false;
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !xong || $('chinh').dataset.di) return; const d = b.dataset;
  if (b.id === 'n-truyen') sang('truyen'); else if (b.id === 'n-pvp') sang('pvp'); else if ('ve' in d) sang('chinh');
  else if (d.vung) { if (boBam) return; vung = +d.vung; dungTruyen(); toi(vung); ghi(); document.querySelector(`[data-vung="${vung}"]`).focus({ preventScroll: true }); }
  else if (d.loai) { loai = +d.loai; dungPvp(); ghi(); document.querySelector(`[data-loai="${loai}"]`).focus(); }
  else if (b.id === 'dot') {
    if (bac < 4) { bac++; vung = VUNG.findIndex(v => v.bac === bac); const c = CHIEU.find(c => c[2] === bac); bao(`Lên ${BAC[bac]}. Mở ${VUNG.filter(v => v.bac === bac).map(v => v.ten).join(', ')}${c ? `. Học được ${c[0]}` : ''}.`); } else { bac = 0; vung = 0; }
    dungSuong(); dungTruyen(); toi(vung); ghi(); $('dot').focus({ preventScroll: true });
  } else if (b.id === 'vao') bao('Cảnh đi lại trong vùng sẽ nối vào nút này.');
  else if (b.id === 'tim') bao('Trận đấu đang tạm dừng, sẽ nối vào nút này sau.');
  else if (d.sau) bao(`Màn ${d.sau} làm sau khi chốt màn chính.`);
});
{ let bd = null; const o = $('ban');
  o.addEventListener('pointerdown', e => { if (e.target.closest('.dau')) return; cancelAnimationFrame(hen); bd = { x: e.clientX, y: e.clientY, k: keo, ky: keoY }; boBam = false; });
  addEventListener('pointermove', e => { if (!bd) return; const dx = e.clientX - bd.x, dy = e.clientY - bd.y; if (!boBam && Math.hypot(dx, dy) < 8) return; boBam = true; keo = Math.round(bd.k + dx * px()); keoY = Math.round(bd.ky + dy * px()); veBan(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { bd = null; setTimeout(() => boBam = false, 0); });
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && man !== 'chinh') sang('chinh'); });
new ResizeObserver(() => { if (!xong) return; if (man === 'truyen') toi(vung, true); ve(); }).observe(document.body);
const tai = n => new Promise((o, k) => { const i = new Image; i.onload = () => { H[n] = i; o(); }; i.onerror = k; i.src = n + '.png'; });
async function bat(cu) {
  try {
    await Promise.all(ANH.map(tai));
    let c = null; try { c = JSON.parse(localStorage.getItem('man-chinh-1') || 'null'); } catch { /* bỏ qua */ }
    c = cu?.man ? cu : c; if (c) { bac = Math.min(4, Math.max(0, c.bac | 0)); vung = VUNG[c.vung] ? +c.vung : 0; loai = LOAI[c.loai] ? +c.loai : 0; if (['chinh', 'truyen', 'pvp'].includes(c.man)) man = c.man; }
    bong = document.createElement('canvas'); bong.width = 1248; bong.height = 176; let g = bong.getContext('2d'); g.drawImage(H['nho-mon-dung-ngang'], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0d0b18'; g.fillRect(0, 0, 1248, 176);
    g = $('mat').getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(H['kiem-tong-dung-xuong'], 82, 48, 44, 44, 0, 0, 44, 44);
    dungSuong(); xong = true; $('tai').remove(); dung();
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) setInterval(() => { if (document.hidden || man === 'truyen') return; t++; ve(); }, 85);
  } catch (e) { console.error(e); $('tai').textContent = 'Không tải được hình. Bạn mở lại trang giúp nhé.'; }
}
const h = window.claude?.hot; h?.snapshot?.(() => ({ man, bac, vung, loai })); h?.ready ? h.ready(bat) : bat(h?.data);
}
