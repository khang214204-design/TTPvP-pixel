// Màn chính bản 4, màn ngang: đường lên sơn môn. Bước một chọn Lịch Luyện hoặc Luận Kiếm, cảnh đổi ngay tại chỗ; bước hai bấm nút lớn mới vào bản đồ hoặc lôi đài. Khung ngang ở ngang.js.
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
const LOAI = [['Ghép trận', 'Tìm đối thủ', 'Gặp một người chơi khác. Hai bên bằng máu và sát thương.'], ['Đấu bạn bè', 'Tạo phòng', 'Tạo phòng rồi gửi mã cho bạn bè vào.'], ['Luyện tập', 'Vào luyện tập', 'Đánh với hình nhân, chỉnh cho nó đứng yên, đỡ hoặc né.'], ['Xếp hạng', 'Xem bảng', 'Bảng xếp hạng người chơi và tông môn.']];
const KHOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const TOI = [480, 345]; // tâm vòng khắc trên son-*.png, chỗ nhân vật của bạn đứng
// khách lên núi, xuống núi ban ngày: hình, x, tốc độ (điểm ảnh mỗi giây, âm là đi lên), chỗ bắt đầu
const DI = [['len-dan-tong', 408, -15, 330], ['xuong-long-toc', 556, 14, 130], ['len-ho-ly', 578, -17, 560], ['xuong-nho-mon', 424, 16, 470], ['len-cu-nhan', 392, -12, 90]];
// người đứng xem luận kiếm buổi tối: hình, x, y (đứng bên phải thì quay mặt sang trái)
const XEM = [['xem-dan-tong', 330, 322], ['xem-cu-nhan', 292, 356], ['xem-ho-ly', 634, 318], ['xem-long-toc', 668, 346], ['xem-nho-mon', 316, 398]];
const PHAN = {
  truyen: { ten: 'Lịch Luyện', nut: 'Lên đường', menu: [[0, 'Nhân vật', 'Nhân vật, gồm trang bị và túi đồ,'], [1, 'Công pháp', 'Công pháp'], [2, 'Luyện đan', 'Luyện đan'], [3, 'Tông môn', 'Tông môn']] },
  pvp: { ten: 'Luận Kiếm', nut: 'Vào lôi đài', menu: [[0, 'Nhân vật', 'Nhân vật, gồm trang bị và túi đồ,'], [1, 'Công pháp', 'Công pháp'], [5, 'Luyện tập', 'Luyện tập'], [7, 'Xếp hạng', 'Xếp hạng']] },
};
const ANH = ['son-ngay', 'son-dem', 'cong-ngay', 'cong-dem', 'map', 'san', 'lua', 'kiem-tong-dung-ngang', 'kiem-tong-dung-xuong', 'kiem-tong-danh3-xuong', ...DI.map(d => d[0]), ...XEM.map(d => d[0])];
const H = {}, K = {}; // K: hình đã nhuộm sáng tối
let man = 'chinh', phan = 'truyen', bac = 0, vung = 0, loai = 0, keo = 0, keoY = 0, suong, xong = false, hen, giay = 0, truoc = 0, lan = null, bay = null; // phan: phần đang chọn ở màn chính; lan: cảnh cũ đang bị làn sáng đẩy ra; bay: lúc nhân vật rời sân

// ---------- hình ----------
const giay2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
function den(im, mau) { const [c, g] = giay2(im.width, im.height); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = mau; g.fillRect(0, 0, c.width, c.height); return c; }
function nguocNang(im, phu, vien, dx = -1) { // người đứng ngược nắng: phủ tối, viền sáng ở mép trên
  const [c, g] = giay2(im.width, im.height), [v, q] = giay2(im.width, im.height);
  q.drawImage(den(im, vien), 0, 0); q.globalCompositeOperation = 'destination-out'; q.drawImage(im, dx, 1);
  g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = phu; g.fillRect(0, 0, c.width, c.height); g.drawImage(v, 0, 0); return c;
}
function khung(c, chia) { // canvas theo điểm ảnh của tranh, phóng nguyên lần
  const W = Math.round(ngang.w * px()), h = Math.round(ngang.h * px()), z = chia(W, h), w = Math.ceil(W / z), k = Math.ceil(h / z);
  if (c.width !== w || c.height !== k) { c.width = w; c.height = k; } c.style.width = w * z / px() + 'px'; c.style.height = k * z / px() + 'px';
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [g, w, k, z];
}
function nguoi(g, im, k, x, y, lat) { g.save(); g.translate(x, y); if (lat) g.scale(-1, 1); g.drawImage(im, k * 208, 0, 208, 176, -104, -144, 208, 176); g.restore(); }
// ---------- cảnh màn chính ----------
function kiem(g, x, y, dai, a) { g.globalAlpha = a; g.fillStyle = '#1c4a78'; g.fillRect(x - 2, y - dai - 1, 5, dai + 1); g.fillStyle = '#7fd4ff'; g.fillRect(x - 1, y - dai, 3, dai); g.fillStyle = '#f2fdff'; g.fillRect(x, y - dai - 2, 1, dai); g.fillStyle = '#f0cd8c'; g.fillRect(x - 4, y - dai * .24 | 0, 9, 2); g.globalAlpha = 1; }
function bongNang(g, im, k, x, y, dam) { g.save(); g.globalAlpha = dam; g.transform(1, 0, .62, -.3, x, y - 2); g.drawImage(im, k * 208, 0, 208, 146, -104, -144, 208, 146); g.restore(); } // nắng từ trên phải, bóng đổ xuống trái
function bongTron(g, x, y, a) { g.fillStyle = `rgba(16,16,40,${a})`; for (let j = -6; j <= 6; j++) { const r = Math.round(24 * Math.sqrt(1 - (j / 6.5) ** 2)); g.fillRect(x - r, y + j - 2, r * 2, 1); } }
function veSon(g, p, x0, y0) {
  const ngay = p === 'truyen', b = ngay ? 'ngay' : 'dem', [tx, ty] = TOI, k = giay * 6 % 6 | 0, u = bay ? Math.min(1, bay.t / .9) : 0, ds = [];
  g.setTransform(1, 0, 0, 1, -x0, -y0); g.drawImage(H['son-' + b], 0, 0);
  if (ngay) for (const [n, x1, v, d] of DI) { const y = Math.round(((d + v * giay - 70) % 600 + 600) % 600 + 70); const x = Math.round(tx + (x1 - tx) * (1 + Math.max(0, Math.min(1, (y - 275) / 90)))); ds.push({ y, bong: () => bongNang(g, K['b-' + n], (giay * Math.abs(v) / 5 | 0) % 8, x, y, .42 * Math.min(1, (y - 70) / 90)), ve: () => { g.globalAlpha = Math.min(1, (y - 70) / 90); nguoi(g, K['n-' + n], (giay * Math.abs(v) / 5 | 0) % 8, x, y, false); g.globalAlpha = 1; } }); }
  else XEM.forEach(([n, x, y], i) => ds.push({ y, bong: () => bongTron(g, x, y, .5), ve: () => nguoi(g, K['d-' + n], (k + i * 2) % 6, x, y, x > tx) }));
  const tran = sau => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + giay * .5, s = Math.sin(a); if (s < 0 === sau) kiem(g, Math.round(tx + Math.cos(a) * 92), Math.round(ty - 2 + s * 44 - 22 * u), Math.round(46 * Math.min(1, u * 2)), Math.min(1, u * 3)); } };
  if (ngay && bay) {
    const e = Math.max(0, u - .22) / .78, x = Math.round(tx + 420 * e ** 1.7), y = Math.round(ty - 14 * Math.min(1, u / .22) - 230 * e ** 1.5);
    ds.push({ y: ty, bong: () => bongTron(g, tx, ty, .4 * (1 - u)), ve() {} }, { y: 999, bong() {}, ve() {
      g.fillStyle = '#f4fdff'; for (let i = 0; i < 9; i++) { g.globalAlpha = .7 - i * .07; g.fillRect(x - 40 - i * 14 * (e + .15), y + 1 + i % 3 + i * e * 5 | 0, 14, 1); } g.globalAlpha = 1;
      g.fillStyle = '#2a5a88'; g.fillRect(x - 36, y - 2, 74, 5); g.fillStyle = '#e8fbff'; g.fillRect(x - 35, y - 1, 76, 2); g.fillStyle = '#f0cd8c'; g.fillRect(x - 26, y - 4, 3, 9); nguoi(g, K['n-kiem-tong-dung-ngang'], k, x, y - 1, false);
    } });
  } else {
    const q = bay ? 'kiem-tong-danh3-xuong' : 'kiem-tong-dung-xuong', so = H[q].width / 208, f = bay ? Math.min(so - 1, u * so | 0) : k;
    ds.push({ y: ty, bong: () => ngay ? bongNang(g, K['b-' + q], f, tx, ty, .46) : bongTron(g, tx, ty, .5), ve() { if (bay) tran(true); nguoi(g, K[(ngay ? 'n-' : 'd-') + q], f, tx, ty, false); if (bay) tran(false); } });
  }
  let cong = false; const veCong = () => { if (!cong) { cong = true; g.drawImage(H['cong-' + b], 310, 17); } };
  ds.sort((a, b) => a.y - b.y); for (const d of ds) if (d.y > 275) d.bong(); for (const d of ds) if (d.y <= 275) { d.bong(); d.ve(); } veCong(); for (const d of ds) if (d.y > 275) d.ve();
  for (let i = 0; i < 18; i++) { const y = (i * 53 + giay * (9 + i % 4 * 3)) % 490 | 0, x = ((i * 137 - giay * 14 + Math.sin(giay + i) * 12) % 980 + 980) % 980 | 0; g.globalAlpha = ngay ? .95 : .35 + .6 * Math.abs(Math.sin(giay * 1.4 + i)); g.fillStyle = ngay ? '#ffd3da' : i % 2 ? '#ffe9a0' : '#a8f0d8'; g.fillRect(x, y, 2, ngay ? 1 : 2); } g.globalAlpha = 1; // cánh đào, đêm thành đom đóm
  if (!ngay && !bay) for (let i = 0; i < 20; i++) { const t = (giay * (.16 + i % 5 * .03) + i * .37) % 1, a = i * 2.4; g.globalAlpha = (1 - t) * .8; g.fillStyle = i % 3 ? '#7fe8d0' : '#e6fff6'; g.fillRect(Math.round(tx + Math.cos(a) * 102), Math.round(ty + Math.sin(a) * 48 - t * 60), 1, 2 + i % 3); } g.globalAlpha = 1;
  g.setTransform(1, 0, 0, 1, 0, 0);
}
let phu; // canvas phụ cho cảnh đang lan ra
function veCanh() { // đổi phần thì cảnh mới lan ra từ dưới chân nhân vật thành một vòng sáng dẹt theo mặt đất
  const [g, w, h] = khung($('c-pho'), (W, h) => Math.max(1, Math.ceil(W / 960), Math.ceil(h / 480), Math.round(h / 360)));
  const x0 = Math.round(Math.max(0, Math.min(960 - w, TOI[0] - w * .42))), y0 = Math.round(Math.max(0, Math.min(480 - h, TOI[1] - h * .79)));
  if (!lan) return veSon(g, phan, x0, y0);
  veSon(g, lan.cu, x0, y0); if (!phu || phu.width !== w || phu.height !== h) phu = giay2(w, h)[0]; const q = phu.getContext('2d'); q.imageSmoothingEnabled = false; veSon(q, phan, x0, y0);
  const cx = TOI[0] - x0, cy = TOI[1] - y0, R = (Math.max(cx, w - cx) + 260) * Math.min(1, lan.t / .75) ** 1.5, dep = .62, mau = phan === 'truyen' ? '#ffe9b0' : '#8ff4dc', hang = [];
  for (let y = 0; y < h; y++) { const v = (y - cy) / dep / R; if (Math.abs(v) < 1) hang.push([y, Math.round(R * Math.sqrt(1 - v * v) + (y * 7 % 5) - 2)]); }
  g.save(); g.beginPath(); for (const [y, r] of hang) if (r > 0) g.rect(cx - r, y, r * 2, 1); g.clip(); g.drawImage(phu, 0, 0); g.restore();
  g.fillStyle = mau; for (const [y, r] of hang) if (r > 0) { const d = 3 + (y * 5 % 4); g.globalAlpha = .95; g.fillRect(cx - r, y, d, 1); g.fillRect(cx + r - d, y, d, 1); g.globalAlpha = .3; g.fillRect(cx - r + d, y, d * 3, 1); g.fillRect(cx + r - d * 4, y, d * 3, 1); } g.globalAlpha = 1;
}
function veO() { // hình trong hai nút lớn
  for (const n of ['truyen', 'pvp']) {
    const c = $('o-' + n), b = c.parentNode, W = (b.offsetWidth - 8) * px(), h = (b.offsetHeight - 8) * px(); if (W <= 0) continue; const z = Math.max(1, Math.round(h / 70)), w = c.width = Math.ceil(W / z), k = c.height = Math.ceil(h / z);
    c.style.width = w * z / px() + 'px'; c.style.height = k * z / px() + 'px'; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (n === 'truyen') g.drawImage(H.map, 322 - w / 2 | 0, 66, w, k, 0, 0, w, k);
    else { g.drawImage(H.san, 320 - w / 2 | 0, 128, w, k, 0, 0, w, k); g.drawImage(H['kiem-tong-dung-ngang'], 60, 52, 90, k, w / 2 - 74 | 0, 4, 90, k); g.save(); g.scale(-1, 1); g.drawImage(H['xem-long-toc'], 60, 46, 90, k, -(w / 2 + 74) | 0, 4, 90, k); g.restore(); }
  }
}
// ---------- lôi đài ----------
function veDai() {
  const [g, w, h] = khung($('c-dai'), (W, h) => Math.max(1, Math.ceil((W - bangPhai() * px() * .7) / 640), Math.ceil(h / 340)));
  const cx = Math.min(320, Math.round((w - bangPhai() / ngang.w * w) / 2 + 6)), cy = Math.round(h * .6), y0 = Math.min(0, cy - 262), k = giay * 6 | 0;
  g.fillStyle = '#0c0d15'; g.fillRect(0, 0, w, h); g.drawImage(H.san, cx - 320, y0);
  g.fillStyle = 'rgba(9,11,26,.3)'; g.fillRect(0, 0, w, h);
  for (const x of [232, 408]) g.drawImage(H.lua, k * 2 % 8 * 40, 0, 40, 52, cx - 340 + x, y0 + 153, 40, 52);
  const n = Math.min(74, cx - 46), dx = cx + n, bd = '#7fe8d0'; // bên kia là trận truyền tống, chờ đối thủ hiện ra
  g.fillStyle = 'rgba(8,8,20,.45)'; for (let j = -6; j <= 6; j++) { const r = Math.round(23 * Math.sqrt(1 - (j / 6.5) ** 2)); g.fillRect(cx - n - r, cy + j - 2, r * 2, 1); }
  nguoi(g, H['kiem-tong-dung-ngang'], k % 6, cx - n, cy, false);
  const vong = (r, day, so, q) => { for (let i = 0; i < so; i++) { const a = i / so * Math.PI * 2 + q; g.fillRect(Math.round(dx + Math.cos(a) * r), Math.round(cy - 2 + Math.sin(a) * r * .48), day, 1); } };
  g.fillStyle = 'rgba(90,230,200,.14)'; for (let j = -17; j <= 17; j++) { const r = Math.round(37 * Math.sqrt(1 - (j / 17.5) ** 2)); g.fillRect(dx - r, cy + j - 2, r * 2, 1); }
  g.fillStyle = bd; vong(38, 2, 150, 0); vong(27, 2, 12, giay * .8); vong(20, 2, 80, 0); g.fillStyle = '#e6fff6'; vong(33, 3, 8, -giay * .6);
  for (let i = 0; i < 26; i++) { const t = (giay * (.35 + i % 5 * .08) + i * .37) % 1, a = i * 2.4; g.globalAlpha = (1 - t) * .8; g.fillStyle = i % 3 ? bd : '#e6fff6'; g.fillRect(Math.round(dx + Math.cos(a) * 32), Math.round(cy - 2 + Math.sin(a) * 15 - t * 92), 1, 3 + i % 4); } g.globalAlpha = 1;
  g.font = "700 38px 'Noto Serif',Georgia,serif"; g.textAlign = 'center'; const qy = cy - 40 + Math.round(Math.sin(giay * 2) * 2); g.fillStyle = '#0c1a22'; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.fillText('?', dx + a, qy + b); g.fillStyle = '#e6fff6'; g.fillText('?', dx, qy);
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
const bangPhai = () => document.querySelector('.man:not([hidden]) .phai')?.offsetWidth + 20 || 0; // phần bên phải bị bảng chữ che
const zBan = () => Math.max(1, Math.ceil((ngang.w - bangPhai()) * px() / 600), Math.ceil(ngang.h * px() / 296));
function veBan() {
  const [g, w, h, z] = khung($('c-ban'), zBan), ww = w - Math.round((bangPhai() - 70) * px() / z);
  keo = Math.round(Math.min(0, Math.max(ww - 640, keo))); keoY = Math.round(Math.min(0, Math.max(h - 296, keoY)));
  g.fillStyle = '#0c0d15'; g.fillRect(0, 0, w, h); g.drawImage(H.map, keo, keoY); g.drawImage(suong, keo, keoY);
  for (const b of $('nhan').children) { const v = VUNG[b.dataset.vung], r = b.offsetWidth / 2, x = (keo + v.x) * z / px(), y = Math.max(76, (keoY + v.y) * z / px()); b.style.transform = `translate(${Math.round(x - r)}px,${Math.round(y - 22)}px)`; b.style.visibility = x + r > ngang.w - bangPhai() - 4 || y > ngang.h - 66 ? 'hidden' : ''; }
}
function toi(i, nhanh) { // đưa vùng i vào giữa phần nhìn thấy
  const z = zBan(), v = VUNG[i], ww = (ngang.w - bangPhai()) * px() / z, h = ngang.h * px() / z, x = Math.min(0, ww / 2 - v.x), y = Math.min(0, Math.max(h - 296, h / 2 - v.y));
  cancelAnimationFrame(hen); if (nhanh || IT.matches) { keo = x; keoY = y; return veBan(); }
  const a = keo, b = keoY, bd = performance.now(), chay = n => { const u = Math.min(1, (n - bd) / 320), e = 1 - (1 - u) ** 3; keo = a + (x - a) * e; keoY = b + (y - b) * e; veBan(); if (u < 1) hen = requestAnimationFrame(chay); }; hen = requestAnimationFrame(chay);
}
function dungTruyen() {
  const v = VUNG[vung], mo = v.bac <= bac, kt = BAC[bac + 1], moi = VUNG.filter(v => v.bac === bac + 1).map(v => v.ten), ch = CHIEU.find(c => c[2] === bac + 1);
  $('nhan').innerHTML = VE.map((v, i) => `<button class="the ${v.bac > bac ? 'dong' : ''}" data-vung="${i}" aria-pressed="${i === vung}"><span>${v.bac > bac ? KHOA : ''}${v.ten}</span></button>`).join('');
  $('ke-tiep').textContent = `${kt ? `Lên ${kt}: mở ${moi.join(' và ')}${ch ? `, học ${ch[0]}` : ''}.` : 'Đã mở hết các vùng.'}`;
  $('noi-truyen').innerHTML = `<h2>${v.ten}<small>${v.phe}</small></h2><p>${v.ta}</p><ul class="viec">${VIEC.map(([i, n], k) => `<li><i style="--i:${i}"></i><span>${n}<small>${v.khu[k]}</small></span></li>`).join('')}</ul>`;
  $('dot').textContent = kt ? 'Đột phá' : 'Làm lại';
  $('vao').disabled = !mo; $('vao').textContent = mo ? 'Vào vùng này' : `Mở ở ${BAC[v.bac]}`;
}
function dungPvp() {
  const l = LOAI[loai];
  $('loai').innerHTML = LOAI.map((l, i) => `<button role="tab" data-loai="${i}" aria-selected="${i === loai}">${l[0]}</button>`).join('');
  $('ta-loai').textContent = l[2]; $('tim').textContent = l[1];
  $('chieu').innerHTML = CHIEU.map(([n, i, b]) => b <= bac ? `<div><i style="--i:${i}"></i>${n}</div>` : `<div class="dong"><i style="--i:-9">${KHOA}</i>${BAC[b]}</div>`).join('');
}
// ---------- chuyển màn ----------
const tenBac = () => { document.querySelectorAll('.ten-bac').forEach(e => e.textContent = `${BAC[bac]} tầng 1`); $('luc').textContent = [120, 860, 3400, 9800, 26000][bac].toLocaleString('vi'); }; // lực chiến: số để giữ chỗ
function dungPhan(mo = VUNG.filter(v => v.bac <= bac).length, so = CHIEU.filter(c => c[2] <= bac).length) { // mọi thứ đổi theo phần đang chọn
  const p = PHAN[phan], v = VUNG[vung].bac <= bac ? VUNG[vung] : VUNG[0], kt = BAC[bac + 1];
  $('chinh').dataset.phan = phan; for (const n of ['truyen', 'pvp']) { $('n-' + n).setAttribute('aria-pressed', n === phan); }
  $('nut').textContent = p.nut; $('ta-nut').textContent = phan === 'truyen' ? `Cốt truyện, đang ở ${v.ten}` : `Đấu PvP 1v1, ${LOAI[loai][0].toLowerCase()}`;
  $('viec-chinh').innerHTML = (phan === 'truyen' ? [['Nhiệm vụ', `Tới ${v.khu[0].toLowerCase()} ở ${v.ten}`], ['Vùng đã mở', `${mo}/9${kt ? `, thêm vùng ở ${kt}` : ''}`]] : [['Chiêu mang theo', `${so}/4${so < 4 ? `, học thêm ở ${BAC[so]}` : ''}`], ['Luật đấu', 'Hai bên bằng máu, sát thương']]).map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join('');
  $('menu').innerHTML = p.menu.map(([i, n, s]) => `<button data-sau="${s}"><i style="--i:${i}"></i>${n}</button>`).join('');
  $('c-pho').setAttribute('aria-label', phan === 'truyen' ? 'Ban ngày trước sơn môn, nhân vật của bạn đứng trên vòng khắc hoa sen, khách lên núi xuống núi qua cổng' : 'Buổi tối trước sơn môn, vòng khắc dưới chân nhân vật phát sáng, đồng môn đứng xem hai bên');
}
function chonPhan(p) { if (p === phan) return; if (!IT.matches) lan = { cu: phan, t: 0 }; phan = p; dungPhan(); ve(); ghi(); }
function dung() {
  $('bao').hidden = true;
  for (const m of ['chinh', 'truyen', 'pvp']) { $(m).hidden = m !== man; $(m).classList.remove('mo'); }
  tenBac();
  const mo = VUNG.filter(v => v.bac <= bac), so = CHIEU.filter(c => c[2] <= bac).length;
  dungPhan(mo.length, so);
  if (man === 'truyen') { dungTruyen(); toi(vung, true); } if (man === 'pvp') dungPvp(); if (man === 'chinh') veO();
  ve(); ghi();
}
const ve = () => { if (xong) (man === 'chinh' ? veCanh : man === 'pvp' ? veDai : veBan)(); };
let dangSang = false;
function sang(m) {
  const cu = man, nhanh = IT.matches; dangSang = true; lan = null; if (cu === 'chinh' && !nhanh) bay = { t: 0 };
  setTimeout(() => $(cu).classList.add('mo'), cu === 'chinh' && !nhanh ? 700 : 0);
  setTimeout(() => { dangSang = false; bay = null; man = m; dung(); (m === 'chinh' ? $('vao-chinh') : $(m).querySelector('[data-ve]')).focus({ preventScroll: true }); }, nhanh ? 0 : cu === 'chinh' ? 920 : 220);
}
let tatBao; function bao(s) { clearTimeout(tatBao); $('bao').textContent = s; $('bao').hidden = false; tatBao = setTimeout(() => $('bao').hidden = true, 3600); }
function ghi() { try { localStorage.setItem('man-chinh-6', JSON.stringify({ phan, bac, vung, loai })); } catch { /* không lưu được thì thôi */ } }
let boBam = false;
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !xong || dangSang) return; const d = b.dataset;
  if (b.id === 'n-truyen') chonPhan('truyen'); else if (b.id === 'n-pvp') chonPhan('pvp'); else if (b.id === 'vao-chinh') sang(phan); else if ('ve' in d) sang('chinh');
  else if (d.vung) { if (boBam) return; vung = +d.vung; dungTruyen(); toi(vung); ghi(); document.querySelector(`[data-vung="${vung}"]`).focus({ preventScroll: true }); }
  else if (d.loai) { loai = +d.loai; dungPvp(); ghi(); document.querySelector(`[data-loai="${loai}"]`).focus(); }
  else if (b.id === 'dot') {
    if (bac < 4) { bac++; vung = VUNG.findIndex(v => v.bac === bac); const c = CHIEU.find(c => c[2] === bac); bao(`Lên ${BAC[bac]}. Mở ${VUNG.filter(v => v.bac === bac).map(v => v.ten).join(' và ')}${c ? `. Học được ${c[0]}` : ''}.`); } else { bac = 0; vung = 0; }
    dungSuong(); dungTruyen(); tenBac(); toi(vung); ghi();
  } else if (b.id === 'vao') bao('Cảnh đi lại trong vùng sẽ nối vào nút này.');
  else if (b.id === 'tim') bao(loai === 3 ? 'Bảng xếp hạng mở khi game có chơi mạng.' : 'Trận đấu đang tạm dừng, sẽ nối vào nút này sau.');
  else if (d.bao) bao(d.bao);
  else if (d.sau) bao(`Màn ${d.sau} làm sau khi chốt màn chính.`);
});
{ let bd = null;
  $('truyen').addEventListener('pointerdown', e => { if (e.target.closest('.goc')) return; cancelAnimationFrame(hen); const [x, y] = ngang.diem(e); bd = { x, y, k: keo, ky: keoY, z: zBan() / px() }; boBam = false; });
  addEventListener('pointermove', e => { if (!bd) return; const [x, y] = ngang.diem(e), dx = x - bd.x, dy = y - bd.y; if (!boBam && Math.hypot(dx, dy) < 8) return; boBam = true; keo = bd.k + dx / bd.z; keoY = bd.ky + dy / bd.z; veBan(); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { bd = null; setTimeout(() => boBam = false, 0); });
}
{ let bd = null; // vuốt ngang trên cảnh cũng đổi phần
  $('chinh').addEventListener('pointerdown', e => { bd = e.target.closest('.goc') ? null : ngang.diem(e); });
  addEventListener('pointerup', e => { if (!bd || man !== 'chinh' || dangSang || !xong) return; const [x, y] = ngang.diem(e), dx = x - bd[0], dy = y - bd[1]; bd = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) chonPhan(dx < 0 ? 'pvp' : 'truyen'); });
}
document.addEventListener('keydown', e => {
  if (man === 'chinh' && !dangSang && xong && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { chonPhan(e.key === 'ArrowLeft' ? 'truyen' : 'pvp'); $('n-' + phan).focus({ preventScroll: true }); }
  if (e.key === 'Escape' && man !== 'chinh' && !dangSang) sang('chinh'); });
ngang.khi = () => { if (!xong) return; if (man === 'truyen') toi(vung, true); else ve(); if (man === 'chinh') veO(); };
const tai = n => new Promise((o, k) => { const i = new Image; i.onload = () => { H[n] = i; o(); }; i.onerror = k; i.src = n + '.png'; });
function vong(n) {
  if (n - truoc > 30 && man !== 'truyen') {
    const d = Math.min(.1, (n - truoc) / 1000); giay += d; truoc = n; if (bay) bay.t += d; if (lan && (lan.t += d) > .75) lan = null; ve();
  }
  requestAnimationFrame(vong);
}
async function bat(cu) {
  try {
    await Promise.all(ANH.map(tai));
    let c = null; try { c = JSON.parse(localStorage.getItem('man-chinh-6') || 'null'); } catch { /* bỏ qua */ }
    c = cu?.man ? cu : c; if (c) { bac = Math.min(4, Math.max(0, c.bac | 0)); vung = VE[c.vung] ? +c.vung : 0; loai = LOAI[c.loai] ? +c.loai : 0; phan = PHAN[c.phan] ? c.phan : 'truyen'; if (['chinh', 'truyen', 'pvp'].includes(c.man)) man = c.man; }
    for (const n of [...DI.map(d => d[0]), 'kiem-tong-dung-xuong', 'kiem-tong-danh3-xuong', 'kiem-tong-dung-ngang']) { K['n-' + n] = nguocNang(H[n], 'rgba(70,44,40,.14)', '#fff1cf'); K['b-' + n] = den(H[n], '#1c1830'); }
    for (const n of [...XEM.map(d => d[0]), 'kiem-tong-dung-xuong', 'kiem-tong-danh3-xuong']) K['d-' + n] = nguocNang(H[n], n[0] === 'x' ? 'rgba(14,18,54,.52)' : 'rgba(20,26,70,.26)', n[0] === 'x' ? '#d99a62' : '#a8f4e2');
    const g = $('mat').getContext('2d'); g.fillStyle = '#2c4560'; g.fillRect(0, 0, 25, 25); g.drawImage(H['kiem-tong-dung-xuong'], 91, 60, 25, 25, 0, 0, 25, 25);
    dungSuong(); xong = true; $('tai').remove(); dung(); if (!IT.matches) requestAnimationFrame(vong);
  } catch (e) { console.error(e); $('tai').textContent = 'Không tải được hình. Bạn mở lại trang giúp nhé.'; }
}
document.fonts?.ready.then(() => { if (xong && man === 'truyen') veBan(); });
const h = window.claude?.hot; h?.snapshot?.(() => ({ man, phan, bac, vung, loai })); h?.ready ? h.ready(bat) : bat(h?.data);
}
