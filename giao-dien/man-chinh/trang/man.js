// Màn chính (sảnh) bản 6, màn ngang: đường lên sơn môn. Bước một chọn Lịch Luyện hoặc Luận Kiếm, cảnh đổi ngay tại chỗ; bước hai bấm nút lớn thì máy quay bay lên cao rồi vào thẳng truyện, hoặc hạ xuống lôi đài; mục Bản đồ thì dừng ở bản đồ (phần "máy quay bay"). Khung ngang ở ngang.js.
{
const $ = i => document.getElementById(i), px = () => window.devicePixelRatio || 1, IT = matchMedia('(prefers-reduced-motion:reduce)');
const BAC = ['Luyện Khí', 'Trúc Cơ', 'Kim Đan', 'Nguyên Anh', 'Hóa Thần'];
// x, y: chỗ đặt nhãn trên map.webp. bac: cảnh giới mở vùng, theo sơ đồ Khang duyệt (map-the-gioi/so-do/gen5.py); chỗ đặt còn theo hình cũ. khu: nhiệm vụ, khám phá, luyện quái, tông môn. hat: các điểm chia vùng để phủ sương.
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
const CHIEU = [['Trảm Nguyệt', 4, 0], ['Hồi Phong Kiếm', 5, 1], ['Kiếm Quang', 6, 2], ['Vạn Kiếm Quy Tông', 7, 3]]; // tên, ô trong chieu.webp, cảnh giới học được
const LOAI = [['Ghép trận', 'Tìm đối thủ', 'Gặp một người chơi khác. Hai bên bằng máu và sát thương.'], ['Đấu bạn bè', 'Tạo phòng', 'Tạo phòng rồi gửi mã cho bạn bè vào.'], ['Luyện tập', 'Vào luyện tập', 'Đánh với hình nhân, chỉnh cho nó đứng yên, đỡ hoặc né.'], ['Xếp hạng', 'Xem bảng', 'Bảng xếp hạng người chơi và tông môn.']];
const KHOA = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const TOI = [480, 345]; // tâm vòng khắc trên son-*.webp, chỗ nhân vật của bạn đứng
// khách lên núi, xuống núi ban ngày: hình, x, tốc độ (điểm ảnh mỗi giây, âm là đi lên), chỗ bắt đầu
const DI = [['len-dan-tong', 408, -15, 330], ['xuong-long-toc', 556, 14, 130], ['len-ho-ly', 578, -17, 560], ['xuong-nho-mon', 424, 16, 470], ['len-cu-nhan', 392, -12, 90]];
// người đứng xem luận kiếm buổi tối: hình, x, y (đứng bên phải thì quay mặt sang trái)
const XEM = [['xem-dan-tong', 330, 322], ['xem-cu-nhan', 292, 356], ['xem-ho-ly', 634, 318], ['xem-long-toc', 668, 346], ['xem-nho-mon', 316, 398]];
const CONG_PHAP = [1, 'Công pháp', 'khoa:Phàm nhân chưa có linh lực. Lên Luyện Khí, tới đài thu đồ trong Thanh Hà thành để học chiêu đầu tiên.'];
const PHAN = { // menu: ô hình trong icon.webp, tên, việc khi bấm (mo: mở bảng nhỏ, khoa: chưa mở, nói vì sao)
  truyen: { ten: 'Lịch Luyện', nut: 'Lên đường', menu: [[0, 'Nhân vật', 'mo:nguoi'], [12, 'Manh mối', 'mo:manh-moi'], [4, 'Bản đồ', 'ban-do'], CONG_PHAP, [3, 'Tông môn', 'khoa:Tông môn mở khi bạn bái sư, sau đài thu đồ trong Thanh Hà thành.']] },
  pvp: { ten: 'Luận Kiếm', nut: 'Vào lôi đài', menu: [[0, 'Nhân vật', 'mo:nguoi'], [5, 'Luyện tập', 'luyen-tap'], CONG_PHAP, [7, 'Xếp hạng', 'khoa:Bảng xếp hạng mở khi game có chơi mạng.']] },
};
// hình cần ngay cho từng phần; phần kia và hình của lúc máy quay bay tải sau, để trang mở nhanh
const ANH = {
  truyen: { dau: ['kiem-tong-dung-xuong', 'son-ngay', 'cong-ngay'], vao: ['kiem-tong-dung-ngang', 'map', 'may-ngay', 'cao-ngay'], sau: DI.map(d => d[0]) },
  pvp: { dau: ['kiem-tong-dung-xuong', 'son-dem', 'cong-dem'], vao: ['kiem-tong-dung-ngang', 'san', 'lua', 'may-dem', 'cao-dem'], sau: XEM.map(d => d[0]) },
}; // dau: để hiện màn chính, vao: để bấm nút lớn, sau: người quanh cảnh
const H = {}, K = {}; // K: hình đã nhuộm sáng tối
const CHOI = window.parent !== window && /choi/.test(location.hash) ? { coTruyen: false } : null, bao_ = (viec, them) => parent.postMessage({ man: 'man-chinh', viec, ...them }, '*'); // CHOI: đang nằm trong game (map/trung-chau/choi/cong.js), không phải bản thử riêng
let man = 'chinh', phan = 'truyen', bac = 0, vung = 0, loai = 0, keo = 0, keoY = 0, suong, xong = false, hen, giay = 0, truoc = 0, lan = null, bay = null; // phan: phần đang chọn ở màn chính; lan: cảnh cũ đang bị làn sáng đẩy ra; bay: đang chuyển màn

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
function bongNang(g, im, k, x, y, dam) { g.save(); g.globalAlpha = dam; g.transform(1, 0, .62, -.3, x, y - 2); g.drawImage(im, k * 208, 0, 208, 146, -104, -144, 208, 146); g.restore(); } // nắng từ trên phải, bóng đổ xuống trái
function bongTron(g, x, y, a) { g.fillStyle = `rgba(16,16,40,${a})`; for (let j = -6; j <= 6; j++) { const r = Math.round(24 * Math.sqrt(1 - (j / 6.5) ** 2)); g.fillRect(x - r, y + j - 2, r * 2, 1); } }
function veSon(g, p, x0, y0) {
  const ngay = p === 'truyen', b = ngay ? 'ngay' : 'dem', [tx, ty] = TOI, k = giay * 6 % 6 | 0, ds = [];
  g.setTransform(1, 0, 0, 1, -x0, -y0); g.drawImage(H['son-' + b], 0, 0);
  if (ngay) for (const [n, x1, v, d] of DI) { if (!K['n-' + n]) continue; const y = Math.round(((d + v * giay - 70) % 600 + 600) % 600 + 70); const x = Math.round(tx + (x1 - tx) * (1 + Math.max(0, Math.min(1, (y - 275) / 90)))); ds.push({ y, bong: () => bongNang(g, K['b-' + n], (giay * Math.abs(v) / 5 | 0) % 8, x, y, .42 * Math.min(1, (y - 70) / 90)), ve: () => { g.globalAlpha = Math.min(1, (y - 70) / 90); nguoi(g, K['n-' + n], (giay * Math.abs(v) / 5 | 0) % 8, x, y, false); g.globalAlpha = 1; } }); }
  else XEM.forEach(([n, x, y], i) => K['d-' + n] && ds.push({ y, bong: () => bongTron(g, x, y, .5), ve: () => nguoi(g, K['d-' + n], (k + i * 2) % 6, x, y, x > tx) }));
  const q = 'kiem-tong-dung-xuong'; if (bay?.di) ds.push({ y: ty, bong: () => bongTron(g, tx, ty, .5 * Math.max(0, 1 - bay.t / .5)), ve() {} });
  else ds.push({ y: ty, bong: () => ngay ? bongNang(g, K['b-' + q], k, tx, ty, .46) : bongTron(g, tx, ty, .5), ve: () => nguoi(g, K[(ngay ? 'n-' : 'd-') + q], k, tx, ty, false) });
  let cong = false; const veCong = () => { if (!cong) { cong = true; g.drawImage(H['cong-' + b], 310, 17); } };
  ds.sort((a, b) => a.y - b.y); for (const d of ds) if (d.y > 275) d.bong(); for (const d of ds) if (d.y <= 275) { d.bong(); d.ve(); } veCong(); for (const d of ds) if (d.y > 275) d.ve();
  for (let i = 0; i < 18; i++) { const y = (i * 53 + giay * (9 + i % 4 * 3)) % 490 | 0, x = ((i * 137 - giay * 14 + Math.sin(giay + i) * 12) % 980 + 980) % 980 | 0; g.globalAlpha = ngay ? .95 : .35 + .6 * Math.abs(Math.sin(giay * 1.4 + i)); g.fillStyle = ngay ? '#ffd3da' : i % 2 ? '#ffe9a0' : '#a8f0d8'; g.fillRect(x, y, 2, ngay ? 1 : 2); } g.globalAlpha = 1; // cánh đào, đêm thành đom đóm
  if (!ngay) for (let i = 0; i < 20; i++) { const t = (giay * (.16 + i % 5 * .03) + i * .37) % 1, a = i * 2.4; g.globalAlpha = (1 - t) * .8; g.fillStyle = i % 3 ? '#7fe8d0' : '#e6fff6'; g.fillRect(Math.round(tx + Math.cos(a) * 102), Math.round(ty + Math.sin(a) * 48 - t * 60), 1, 2 + i % 3); } g.globalAlpha = 1;
  g.setTransform(1, 0, 0, 1, 0, 0);
}
function ngu(g, p) { // nhân vật đạp kiếm vọt thẳng lên, vẽ theo toạ độ của cảnh
  const [tx, ty] = TOI, t = bay.t, e = Math.max(0, t - .2) / .7, y = Math.round(ty - 12 * Math.min(1, t / .16) - 620 * e * e), dai = Math.min(150, 260 * e | 0);
  for (let i = 0; i < 7; i++) { const l = dai * (1 - i * i / 60), x = tx + (i - 3) * 9; g.globalAlpha = .75 - Math.abs(i - 3) * .17; g.fillStyle = i % 2 ? '#7fd4ff' : '#f4fdff'; g.fillRect(x, y + 4, 2, l * (1 - Math.abs(i - 3) * .2)); } g.globalAlpha = 1;
  g.fillStyle = '#2a5a88'; g.fillRect(tx - 36, y - 2, 74, 5); g.fillStyle = '#e8fbff'; g.fillRect(tx - 35, y - 1, 76, 2); g.fillStyle = '#f0cd8c'; g.fillRect(tx - 26, y - 4, 3, 9);
  nguoi(g, K[(p === 'truyen' ? 'n-' : 'd-') + 'kiem-tong-dung-ngang'], giay * 6 % 6 | 0, tx, y - 1, false);
}
const zPho = (W, h) => Math.max(1, Math.ceil(W / 960), Math.ceil(h / 480), Math.round(h / 360));
const gocNhin = (w, h) => [Math.round(Math.max(0, Math.min(960 - w, TOI[0] - w * .42 + ngha.x * 15))), Math.round(Math.max(0, Math.min(480 - h, TOI[1] - h * .79 + ngha.y * 9)))];
let phu; // canvas phụ cho cảnh đang lan ra
function veCanh() { // đổi phần thì cảnh mới lan ra từ dưới chân nhân vật thành một vòng sáng dẹt theo mặt đất
  const [g, w, h] = khung($('c-pho'), zPho), [x0, y0] = gocNhin(w, h);
  if (!lan) { veSon(g, phan, x0, y0); if (bay?.di) { g.setTransform(1, 0, 0, 1, -x0, -y0); ngu(g, phan); g.setTransform(1, 0, 0, 1, 0, 0); } return; }
  veSon(g, lan.cu, x0, y0); if (!phu || phu.width !== w || phu.height !== h) phu = giay2(w, h)[0]; const q = phu.getContext('2d'); q.imageSmoothingEnabled = false; veSon(q, phan, x0, y0);
  const cx = TOI[0] - x0, cy = TOI[1] - y0, R = (Math.max(cx, w - cx) + 260) * Math.min(1, lan.t / .75) ** 1.5, dep = .62, mau = phan === 'truyen' ? '#ffe9b0' : '#8ff4dc', hang = [];
  for (let y = 0; y < h; y++) { const v = (y - cy) / dep / R; if (Math.abs(v) < 1) hang.push([y, Math.round(R * Math.sqrt(1 - v * v) + (y * 7 % 5) - 2)]); }
  g.save(); g.beginPath(); for (const [y, r] of hang) if (r > 0) g.rect(cx - r, y, r * 2, 1); g.clip(); g.drawImage(phu, 0, 0); g.restore();
  g.fillStyle = mau; for (const [y, r] of hang) if (r > 0) { const d = 3 + (y * 5 % 4); g.globalAlpha = .95; g.fillRect(cx - r, y, d, 1); g.fillRect(cx + r - d, y, d, 1); g.globalAlpha = .3; g.fillRect(cx - r + d, y, d * 3, 1); g.fillRect(cx + r - d * 4, y, d * 3, 1); } g.globalAlpha = 1;
}
// ---------- nền nghiêng nhẹ theo máy ----------
// Chỉ dời góc nhìn vài điểm ảnh nên không vẽ thêm gì. Điện thoại: theo cảm biến nghiêng, hoặc kéo ngón tay trên cảnh. PC: theo chuột.
const ngha = { x: 0, y: 0, dx: 0, dy: 0 }; // x, y: đang ở đâu; dx, dy: đang muốn tới, từ -1 tới 1
const m11 = v => Math.max(-1, Math.min(1, v));
function nghieng(d) { const k = 1 - Math.exp(-d * 5); ngha.x += (ngha.dx - ngha.x) * k; ngha.y += (ngha.dy - ngha.y) * k; }
{ let goc = null, tay = null, luc = 0;
  addEventListener('deviceorientation', e => {
    if (e.beta === null || e.gamma === null || tay) return; const b = e.beta * Math.PI / 180, c = e.gamma * Math.PI / 180, x = Math.cos(b) * Math.sin(c), y = -Math.sin(b); // trọng lực theo hai cạnh của máy
    const a = ((screen.orientation?.angle || 0) + (ngang.xoay ? 90 : 0)) % 360, [p, t] = a === 90 ? [-y, x] : a === 180 ? [-x, -y] : a === 270 ? [y, -x] : [x, y]; // đổi sang phải và lên của khung ngang
    const n = performance.now(), k = goc ? Math.min(1, (n - luc) / 5000) : 1; luc = n; goc ||= { p, t }; goc.p += (p - goc.p) * k; goc.t += (t - goc.t) * k; // cầm lâu ở thế nào thì lấy thế đó làm chuẩn
    ngha.dx = -m11((p - goc.p) / .3); ngha.dy = m11((t - goc.t) / .3);
  });
  addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') tay = ngang.diem(e); });
  addEventListener('pointermove', e => { const [x, y] = ngang.diem(e); if (e.pointerType === 'mouse') { ngha.dx = m11(x / ngang.w * 2 - 1); ngha.dy = m11(y / ngang.h * 2 - 1); } else if (tay) { ngha.dx = -m11((x - tay[0]) / 130); ngha.dy = -m11((y - tay[1]) / 130); } });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerType !== 'mouse') { tay = null; ngha.dx = ngha.dy = 0; } });
}
// ---------- lôi đài ----------
const zDai = (W, h) => Math.max(1, Math.ceil((W - bangPhai() * px() * .7) / 640), Math.ceil(h / 340));
function veDai() { const [g, w, h] = khung($('c-dai'), zDai); canhDai(g, w, h); }
const tamDai = (w, h) => [Math.min(320, Math.round((w - bangPhai() / ngang.w * w) / 2 + 6)), Math.round(h * .6)];
function canhDai(g, w, h) {
  const [cx, cy] = tamDai(w, h), y0 = Math.min(0, Math.max(cy - 262, h - 340)), k = giay * 6 | 0;
  g.fillStyle = '#0c0d15'; g.fillRect(-w, -h, w * 3, h * 3); g.drawImage(H.san, cx - 320, y0);
  g.fillStyle = 'rgba(9,11,26,.3)'; g.fillRect(-w, -h, w * 3, h * 3);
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
function dungSuong() { // vùng chưa mở bị phủ sương xanh đêm, mép chấm lưới. Khoảng cách tính trên lưới thưa hai điểm một cho nhẹ máy
  let g; [suong, g] = giay2(640, 296); const d = g.createImageData(640, 296), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], n = 320 * 148, mo = new Float32Array(n).fill(1e9), dong = new Float32Array(n).fill(1e9), sx = new Float32Array(320);
  for (const v of VUNG) for (const [a, b] of v.hat) {
    const o = v.bac <= bac ? mo : dong; for (let x = 0; x < 320; x++) sx[x] = Math.sin(x * 2 / 13 + b) * 3;
    for (let y = 0, i = 0; y < 148; y++) { const dy = (y * 2 - b) * 1.35, s = Math.sin(y * 2 / 9 + a) * 3; for (let x = 0; x < 320; x++, i++) { const dx = x * 2 - a, q = Math.sqrt(dx * dx + dy * dy) + sx[x] + s; if (q < o[i]) o[i] = q; } }
  }
  for (let y = 0; y < 296; y++) for (let x = 0; x < 640; x++) {
    const j = (y >> 1) * 320 + (x >> 1); if (dong[j] > 1e8 || (mo[j] - dong[j]) / 22 + .5 <= B[y % 4 * 4 + x % 4] / 16) continue;
    const i = (y * 640 + x) * 4; d.data[i] = 14; d.data[i + 1] = 17; d.data[i + 2] = 34; d.data[i + 3] = 196;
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
  $('dot').textContent = kt ? 'Đột phá' : 'Làm lại'; $('dot').hidden = !!CHOI;
  $('vao').disabled = !mo; $('vao').textContent = !mo ? `Mở ở ${BAC[v.bac]}` : CHOI && !vung ? CHOI.coTruyen ? 'Chơi tiếp' : 'Bắt đầu' : 'Vào vùng này';
}
function dungPvp() {
  const l = LOAI[loai];
  $('loai').innerHTML = LOAI.map((l, i) => `<button role="tab" data-loai="${i}" aria-selected="${i === loai}">${l[0]}</button>`).join('');
  $('ta-loai').textContent = l[2]; $('tim').textContent = l[1];
  $('chieu').innerHTML = CHIEU.map(([n, i, b]) => b <= bac ? `<div><i style="--i:${i}"></i>${n}</div>` : `<div class="dong"><i style="--i:-9">${KHOA}</i>${BAC[b]}</div>`).join('');
}
// ---------- máy quay bay ----------
// Đi: nút và chữ tắt, nhân vật vọt lên, máy quay lên cao nhìn xuống sơn môn, mây sáng che dần rồi hòa sang màn mới; nút và tên nơi đến hiện sau cùng. Về: ngược lại, ngắn hơn. Số là giây.
const DI_BAY = { mo: .28, doi: 1.2, hoa: .28, het: 2.05 }, VE_BAY = { mo: .18, doi: .48, hoa: .24, het: 1.15 };
const kep = v => Math.max(0, Math.min(1, v)), em = v => { v = kep(v); return v * v * (3 - 2 * v); }, ra3 = v => 1 - (1 - kep(v)) ** 3;
let tam; // cảnh sơn môn cỡ thật, để thu nhỏ
function veCao(g, w, h, k, u, x0, y0, w0, h0) { // u: 0 là sát mặt đất như màn chính, 1 là trên cao. k: một điểm của cảnh bằng mấy điểm của canvas
  const s = .27 ** u, S = s * k, c = em(u * 1.3), mx = x0 + w0 / 2 + (480 - x0 - w0 / 2) * c, my = y0 + h0 / 2 + (240 - y0 - h0 / 2) * c, X = x => Math.round((x - mx) * S + w / 2), Y = y => Math.round((y - my) * S + h / 2), b = phan === 'truyen' ? 'ngay' : 'dem';
  g.drawImage(H['cao-' + b], X(-1440), Y(-720), Math.round(3840 * S), Math.round(1920 * S));
  const a = kep((s - .32) / .4); if (a > 0) {
    if (!bay.tam) { // chụp cảnh một lần rồi chỉ phóng to thu nhỏ, cho nhẹ máy; bản thứ hai có mép tan vào rừng quanh
      tam ||= [giay2(960, 480), giay2(960, 480)]; const [[a0, q0], [, q]] = tam; veSon(q0, phan, 0, 0); q.globalCompositeOperation = 'copy'; q.drawImage(a0, 0, 0); q.globalCompositeOperation = 'destination-out';
      for (const [x1, y1, x2, y2] of [[0, 0, 300, 0], [960, 0, 660, 0], [0, 0, 0, 110], [0, 480, 0, 400]]) { const l = q.createLinearGradient(x1, y1, x2, y2); l.addColorStop(0, '#000'); l.addColorStop(1, '#0000'); q.fillStyle = l; q.fillRect(0, 0, 960, 480); } bay.tam = tam;
    }
    g.globalAlpha = a; g.imageSmoothingEnabled = s < 1; g.drawImage(tam[s < .97 ? 1 : 0][0], X(0), Y(0), Math.round(960 * S), Math.round(480 * S)); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
  }
  if (bay.di) { g.save(); g.translate(X(0), Y(0)); g.scale(S, S); ngu(g, phan); g.restore(); }
}
function veMay(g, w, h, t, a) { // t: 0 là mây sát ống kính, to và ở ngoài mép; 1 là mây ở dưới xa, thu về giữa
  if (a <= 0) return; const im = H[phan === 'truyen' ? 'may-ngay' : 'may-dem'], u = w / 520, n = 15;
  for (let i = 0; i < n; i++) { const o = i * 2.4 + .6, r = Math.sqrt((i + .6) / n) * .62, q = 2.5 - 1.55 * t, W = Math.round(260 * u * q * (.74 + i % 3 * .18)), h1 = W >> 1; g.imageSmoothingEnabled = W < 260; g.globalAlpha = a * kep(1.4 - i % 4 * .12); g.drawImage(im, i % 3 * 260, 0, 260, 130, Math.round(w / 2 + Math.cos(o) * r * q * w * .7 - W / 2), Math.round(h / 2 + Math.sin(o) * r * q * h * .82 - h1 / 2), W, h1); }
  g.globalAlpha = 1; g.imageSmoothingEnabled = false;
}
const VOI_MAN = { chinh: ['c-pho', zPho], truyen: ['c-ban', () => zBan()], pvp: ['c-dai', zDai] };
function veBay() {
  const c = $('c-bay'), T = bay.di ? DI_BAY : VE_BAY, t = bay.t; if (t < T.mo) return; c.hidden = false;
  const Z = m => VOI_MAN[m][1](Math.round(ngang.w * px()), Math.round(ngang.h * px())), [g, w, h, z] = khung(c, () => bay.z?.[bay.doi ? 1 : 0] || Z(man)), zc = bay.di ? bay.z[0] : bay.z[1], w0 = Math.ceil(ngang.w * px() / zc), h0 = Math.ceil(ngang.h * px() / zc), [x0, y0] = gocNhin(w0, h0);
  const cu = () => { // màn đang rời
    if (bay.di) return veCao(g, w, h, zc / z, em((t - T.mo) / (T.doi + .1 - T.mo)), x0, y0, w0, h0);
    const im = $(VOI_MAN[bay.tu][0]), e = bay.tu === 'truyen' ? 1 + .9 * kep((t - T.mo) / .5) ** 2 : 1, k = bay.z[0] / z * e; g.fillStyle = '#0c0d15'; g.fillRect(0, 0, w, h); g.drawImage(im, Math.round(w / 2 - im.width * k / 2), Math.round(h / 2 - im.height * k / 2), Math.round(im.width * k), Math.round(im.height * k));
  };
  const moi = () => { // màn đang tới
    const e = ra3((t - T.doi) / (T.het - T.doi)); if (!bay.di) return veCao(g, w, h, 1, .75 * (1 - e), x0, y0, w0, h0);
    const v = VUNG[vung], [fx, fy] = man === 'truyen' ? [keo + v.x, keoY + v.y] : tamDai(w, h), k = man === 'truyen' ? 2.4 ** (1 - e) : Math.min(1, Math.max(.7 ** (1 - e), h / 338, w / 638)), yS = Math.min(0, Math.max(fy - 262, h - 340)); // lôi đài thu nhỏ vẫn phải phủ kín khung
    const bu = (a, b, dai) => a > 0 ? -a : b < dai ? dai - b : 0, [dx, dy] = man === 'truyen' ? [0, 0] : [bu(fx - 320 * k, fx + 320 * k, w) * (1 - e), bu(fy + (yS - fy) * k, fy + (yS + 340 - fy) * k, h)];
    g.save(); g.translate(fx + dx, fy + dy); g.scale(k, k); g.translate(-fx, -fy); if (man === 'truyen') g.drawImage($('c-ban'), 0, 0); else canhDai(g, w, h); g.restore();
  };
  const hoa = kep((t - T.doi) / T.hoa), day = em((t - T.mo - (bay.di ? .3 : 0)) / (T.doi - T.mo - (bay.di ? .3 : 0))), tan = 1 - em((t - T.doi - .04) / (bay.di ? .5 : .4)), xuong = !bay.di || bay.toi === 'pvp';
  if (!bay.doi) { cu(); nho ||= giay2(1, 1); if (nho[0].width !== w || nho[0].height !== h) { nho[0].width = w; nho[0].height = h; } nho[1].globalCompositeOperation = 'copy'; nho[1].drawImage(c, 0, 0); } // giữ hình cuối của màn đang rời để hòa
  else { moi(); if (hoa < 1) { g.globalAlpha = 1 - hoa; g.imageSmoothingEnabled = true; g.drawImage(nho[0], 0, 0, w, h); g.imageSmoothingEnabled = false; } }
  g.globalAlpha = .82 * day * tan; g.fillStyle = phan === 'truyen' ? '#f3e6cd' : '#2a3568'; g.fillRect(0, 0, w, h); g.globalAlpha = 1;
  veMay(g, w, h, bay.doi ? (xuong ? tan : 1 + (1 - tan) * .25) : bay.di ? day : 1, .95 * (bay.doi ? tan : bay.di ? kep(day * 2.2) : day));
}
let nho, tatTen, vaoLuon = false; // vaoLuon: bay xong thì vào thẳng game, không dừng ở bản đồ
function buoc(d) {
  const T = bay.di ? DI_BAY : VE_BAY; bay.t += d;
  if (!bay.doi && bay.t >= T.doi) { bay.doi = true; man = bay.toi; $(bay.tu).classList.remove('lui'); $(man).classList.add('lui'); dung(); }
  if (bay.t >= T.het) { const di = bay.di; if (vaoLuon && di) { vaoLuon = false; bay.t = T.het - .001; veBay(); bay = null; $('tai-game').hidden = false; return bao_('vao'); } bay = null; dangSang = false; $('c-bay').hidden = true; ve(); $(man).offsetWidth; $(man).classList.remove('lui'); if (di) hienTen(); layFocus(); }
}
const layFocus = () => (man === 'chinh' ? $('vao-chinh') : $(man).querySelector('[data-ve]')).focus({ preventScroll: true });
function hienTen() { // tên nơi vừa tới, hiện giữa cảnh rồi tắt
  const v = VUNG[vung], e = $('ten-noi'); clearTimeout(tatTen); e.style.right = bangPhai() + 'px'; e.innerHTML = man === 'truyen' ? `<b>${v.ten}</b><small>${v.phe}</small>` : '<b>Sinh Tử Đài</b><small>Luận Kiếm 1v1</small>';
  e.hidden = false; e.offsetWidth; e.classList.add('hien'); tatTen = setTimeout(() => e.classList.remove('hien'), 1900);
}
// ---------- chuyển màn ----------
const tenBac = () => { document.querySelectorAll('.ten-bac').forEach(e => e.textContent = CHOI?.canh || `${BAC[bac]} tầng 1`); };
function dungPhan(mo = VUNG.filter(v => v.bac <= bac).length, so = CHIEU.filter(c => c[2] <= bac).length) { // mọi thứ đổi theo phần đang chọn
  const p = PHAN[phan], v = VUNG[vung].bac <= bac ? VUNG[vung] : VUNG[0], kt = BAC[bac + 1];
  $('chinh').dataset.phan = phan; for (const n of ['truyen', 'pvp']) { $('n-' + n).setAttribute('aria-pressed', n === phan); }
  $('vao-chinh').textContent = CHOI && phan === 'truyen' ? CHOI.coTruyen ? 'Chơi tiếp' : 'Bắt đầu' : p.nut;
  const t = phan === 'pvp' ? ['Đấu 1v1', 'Hai bên bằng máu, hơn nhau ở chiêu.', 'Chưa đấu mạng, đang mở luyện tập'] : !CHOI ? [v.ten, `Tới ${v.khu[0].toLowerCase()}`, `Đã mở ${mo}/9 vùng`] : CHOI.coTruyen ? [CHOI.tin?.ten || 'Chương 1', CHOI.tin?.buoc || '', CHOI.tin?.noi ? `Đang ở ${CHOI.tin.noi}` : ''] : ['Chương 1', 'Một chiều ở Vãn Hòa thôn.', 'Tạo nhân vật rồi lên đường'];
  $('dang').replaceChildren(...['b', 'p', 'small'].map((k, i) => the(k, t[i])));
  $('menu').innerHTML = p.menu.map(([i, n, s]) => `<button ${s.startsWith('khoa:') ? 'class="khoa"' : ''} data-viec="${s}"><i style="--i:${i}"></i>${s.startsWith('khoa:') ? KHOA : ''}${n}</button>`).join('');
  $('c-pho').setAttribute('aria-label', phan === 'truyen' ? 'Ban ngày trước sơn môn, nhân vật của bạn đứng trên vòng khắc hoa sen, khách lên núi xuống núi qua cổng' : 'Buổi tối trước sơn môn, vòng khắc dưới chân nhân vật phát sáng, đồng môn đứng xem hai bên');
}
// ---------- bảng nhỏ giữa sảnh ----------
const the = (t, chu, lop = '') => Object.assign(document.createElement(t), { textContent: chu, className: lop }); // chữ do người chơi đặt nên không ghép vào innerHTML
const hang = (a, b, bam) => { const e = the(bam ? 'button' : 'div', a, 'dong-tin'); e.append(the('b', b)); if (bam) e.onclick = bam; return e; };
let veLai = null; // chỗ đang đứng trước khi mở bảng
const BANG = {
  nguoi: ['Nhân vật', () => [hang('Đạo hiệu', CHOI?.ten || 'Chưa đặt'), ...(CHOI?.tin?.nguoi || []).map(d => hang(...d)), hang('Cảnh giới', CHOI?.canh || BAC[bac] + ' tầng 1'), hang('Linh thạch', String(CHOI?.linhThach || 0)), ...(CHOI?.coTruyen ? [hang('Việc đang làm', CHOI.tin?.ten || ''), hang('Manh mối đã có', String(CHOI.tin?.mm.length || 0))] : [])]],
  'manh-moi': ['Sổ manh mối', () => CHOI?.tin?.mm.length ? CHOI.tin.mm.map(m => { const e = the('div', '', 'mm'); e.append(the('b', m.ten), the('small', [m.loi, m.ai].filter(Boolean).join(' '))); return e; }) : [the('p', 'Chưa có manh mối nào. Trong truyện, hỏi chuyện mọi người và xem kỹ những chỗ có đốm sáng.', 'trong-tin')]],
  'cai-dat': ['Cài đặt', () => { const bat = (k, n) => { const e = hang(n, CHOI?.am?.[k] === false ? 'Tắt' : 'Bật', () => { const a = CHOI.am ||= {}; a[k] = a[k] === false; e.lastChild.textContent = a[k] ? 'Bật' : 'Tắt'; bao_('am', { k, bat: a[k] }); }); return e; };
    if (!CHOI) return [the('p', 'Bản thử riêng của sảnh, chưa nối với game.', 'trong-tin')];
    const xoa = hang('Chơi lại từ đầu', 'Xoá cả linh thạch, danh tiếng', () => { if (xoa.dataset.hoi) return bao_('lam-lai'); xoa.dataset.hoi = 1; xoa.lastChild.textContent = 'Bấm lần nữa để xoá'; setTimeout(() => { delete xoa.dataset.hoi; xoa.lastChild.textContent = 'Xoá cả linh thạch, danh tiếng'; }, 3500); });
    return [bat('nhac', 'Nhạc nền'), bat('tieng', 'Tiếng động'), hang('Đi thử tự do', 'Vào map, không theo truyện', () => bao_('di-thu')), ...(CHOI.coTruyen ? [xoa] : [])]; }],
};
function moBang(k) { const [ten, noi] = BANG[k]; veLai = document.activeElement; $('mo-ten').textContent = ten; $('mo-noi').replaceChildren(...noi()); $('mo').hidden = false; $('mo').querySelector('[data-dong]').focus({ preventScroll: true }); }
function dongBang() { if ($('mo').hidden) return; $('mo').hidden = true; veLai?.focus?.({ preventScroll: true }); }
$('mo').addEventListener('click', e => { if (e.target === $('mo') || e.target.closest('[data-dong]')) dongBang(); });
let cho = null; // việc người chơi bấm lúc chưa tải đủ hình
const du = ds => ds.every(n => H[n]);
function doi(ds, f) { if (du(ds)) return false; cho = { ds, f }; bao('Đang tải cảnh…'); return true; }
function chonPhan(p) { if (p === phan || doi(ANH[p].dau, () => chonPhan(p))) return; if (!IT.matches) lan = { cu: phan, t: 0 }; phan = p; dungPhan(); ve(); ghi(); }
function dung() {
  $('bao').hidden = true;
  for (const m of ['chinh', 'truyen', 'pvp']) $(m).hidden = m !== man;
  tenBac();
  const mo = VUNG.filter(v => v.bac <= bac), so = CHIEU.filter(c => c[2] <= bac).length;
  dungPhan(mo.length, so);
  if (man === 'truyen') { dungTruyen(); toi(vung, true); } if (man === 'pvp') dungPvp();
  ve(); ghi();
}
const ve = () => { if (xong) (man === 'chinh' ? veCanh : man === 'pvp' ? veDai : veBan)(); };
let dangSang = false;
function sang(m) {
  if (doi([...ANH[phan].dau, ...ANH[phan].vao], () => sang(m))) return;
  clearTimeout(tatTen); $('ten-noi').classList.remove('hien'); lan = null;
  if (vaoLuon && IT.matches) { vaoLuon = false; return bao_('vao'); } if (IT.matches) { man = m; dung(); return layFocus(); }
  const Z = n => { const an = $(n).hidden; $(n).hidden = false; const z = VOI_MAN[n][1](Math.round(ngang.w * px()), Math.round(ngang.h * px())); $(n).hidden = an; return z; }, cu = man; // bảng chữ phải hiện mới đo được cỡ
  const z0 = Z(cu); $(cu).hidden = true; const z1 = Z(m); $(cu).hidden = false;
  dangSang = true; bay = { di: cu === 'chinh', tu: cu, toi: m, t: 0, doi: false, z: [z0, z1] }; $(cu).classList.add('lui');
}
let boQua = -1e9;
addEventListener('pointerdown', () => { $('ten-noi').classList.remove('hien'); if (bay && bay.t > .3) { boQua = performance.now(); while (bay) buoc(.5); } }); // chạm thêm lần nữa thì tới luôn
let tatBao; function bao(s) { clearTimeout(tatBao); $('bao').textContent = s; $('bao').hidden = false; tatBao = setTimeout(() => $('bao').hidden = true, 3600); }
function ghi() { if (CHOI) return; try { localStorage.setItem('man-chinh-6', JSON.stringify({ phan, bac, vung, loai })); } catch { /* không lưu được thì thôi */ } }
let boBam = false;
const tapLuyen = () => CHOI ? bao_('luyen-tap') : bao('Sân tập nằm trong game, bản thử riêng này chưa nối.');
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !xong || dangSang || performance.now() - boQua < 400) return; const d = b.dataset;
  if (b.id === 'n-truyen') chonPhan('truyen'); else if (b.id === 'n-pvp') chonPhan('pvp'); else if (b.id === 'vao-chinh') { vaoLuon = !!CHOI && phan === 'truyen'; sang(phan); } else if ('ve' in d) sang('chinh'); else if (d.mo) moBang(d.mo);
  else if (d.viec) { const [k, v] = d.viec.split(/:(.*)/s); if (k === 'mo') moBang(v); else if (k === 'khoa') bao(v); else if (k === 'ban-do') { vaoLuon = false; sang('truyen'); } else tapLuyen(); }
  else if (d.vung) { if (boBam) return; vung = +d.vung; dungTruyen(); toi(vung); ghi(); document.querySelector(`[data-vung="${vung}"]`).focus({ preventScroll: true }); }
  else if (d.loai) { loai = +d.loai; dungPvp(); ghi(); document.querySelector(`[data-loai="${loai}"]`).focus(); }
  else if (b.id === 'dot') {
    if (bac < 4) { bac++; vung = VUNG.findIndex(v => v.bac === bac); const c = CHIEU.find(c => c[2] === bac); bao(`Lên ${BAC[bac]}. Mở ${VUNG.filter(v => v.bac === bac).map(v => v.ten).join(' và ')}${c ? `. Học được ${c[0]}` : ''}.`); } else { bac = 0; vung = 0; }
    dungSuong(); dungTruyen(); tenBac(); toi(vung); ghi();
  } else if (b.id === 'vao') { if (!CHOI) bao('Cảnh đi lại trong vùng sẽ nối vào nút này.'); else if (vung) bao(`${VUNG[vung].ten} chưa mở. Truyện đang ở Trung Châu.`); else bao_('vao'); }
  else if (b.id === 'tim' && loai === 2) tapLuyen(); else if (b.id === 'tim') bao(loai === 3 ? 'Bảng xếp hạng mở khi game có chơi mạng.' : 'Đấu với người khác mở khi game có chơi mạng. Giờ bạn vào Luyện tập được.');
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
  if (!$('mo').hidden) { if (e.key === 'Escape') dongBang(); if (e.key === 'Tab') { const ds = [...$('mo').querySelectorAll('button')], i = ds.indexOf(document.activeElement); e.preventDefault(); ds[(i + (e.shiftKey ? ds.length - 1 : 1)) % ds.length].focus(); } return; }
  if (man === 'chinh' && !dangSang && xong && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { chonPhan(e.key === 'ArrowLeft' ? 'truyen' : 'pvp'); $('n-' + phan).focus({ preventScroll: true }); }
  if (man === 'truyen' && !dangSang && xong && /^Arrow(Left|Right)$/.test(e.key) && !e.target.closest?.('.phai')) { vung = (vung + (e.key === 'ArrowLeft' ? VE.length - 1 : 1)) % VE.length; dungTruyen(); toi(vung); ghi(); }
  if (e.key === 'Escape' && man !== 'chinh' && !dangSang) sang('chinh'); });
ngang.khi = () => { if (!xong) return; if (man === 'truyen') toi(vung, true); else ve(); };
const tai = n => H[n] ? 0 : new Promise((o, k) => { const i = new Image; i.onload = () => { H[n] = i; o(); }; i.onerror = k; i.src = n + '.webp'; });
function vong(n) {
  if (bay || n - truoc > 30 && man !== 'truyen') { // lúc máy quay bay thì vẽ mọi khung hình
    const d = Math.min(bay ? .05 : .1, Math.max(0, n - truoc) / 1000); giay += d; truoc = n; if (!bay) nghieng(d); if (bay) { buoc(d); if (bay && bay.t >= (bay.di ? DI_BAY : VE_BAY).mo) { veBay(); return requestAnimationFrame(vong); } } if (lan && (lan.t += d) > .75) lan = null; ve();
  }
  requestAnimationFrame(vong);
}
function nhuom(p) { // sáng tối theo buổi, hình nào tải xong thì nhuộm
  if (p === 'truyen') for (const n of [...DI.map(d => d[0]), 'kiem-tong-dung-xuong', 'kiem-tong-dung-ngang']) { if (!H[n] || K['b-' + n]) continue; K['n-' + n] = nguocNang(H[n], 'rgba(70,44,40,.14)', '#fff1cf'); K['b-' + n] = den(H[n], '#1c1830'); }
  else for (const n of [...XEM.map(d => d[0]), 'kiem-tong-dung-xuong', 'kiem-tong-dung-ngang']) if (H[n] && !K['d-' + n]) K['d-' + n] = nguocNang(H[n], n[0] === 'x' ? 'rgba(14,18,54,.52)' : 'rgba(20,26,70,.26)', n[0] === 'x' ? '#d99a62' : '#a8f4e2');
}
const nhanNguoi = () => new Promise(r => { // game gửi vào: { ten, canh, coTruyen, linhThach, am: { nhac, tieng }, tin: { ten, buoc, noi, mm, nguoi }, nguoi: { xuong, ngang } } là hình của người đang chơi
  addEventListener('message', e => { if (e.source !== parent || e.data?.man !== 'game') return; Object.assign(CHOI, e.data); for (const [h, im] of Object.entries(e.data.nguoi || {})) H['kiem-tong-dung-' + h] = im; document.querySelector('#toi b').textContent = CHOI.ten || 'Chưa có nhân vật'; $('vi').textContent = CHOI.linhThach || 0; r(); }); bao_('san'); setTimeout(r, 4000); });
async function bat(cu) {
  try {
    if (CHOI) { document.body.classList.add('choi'); cu = { man: 'chinh', phan: 'truyen', bac: 0, vung: 0 }; await nhanNguoi(); }
    let c = null; try { c = JSON.parse(localStorage.getItem('man-chinh-6') || 'null'); } catch { /* bỏ qua */ }
    c = cu?.man ? cu : c; if (c) { bac = Math.min(4, Math.max(0, c.bac | 0)); vung = VE[c.vung] ? +c.vung : 0; loai = LOAI[c.loai] ? +c.loai : 0; phan = PHAN[c.phan] ? c.phan : 'truyen'; if (['chinh', 'truyen', 'pvp'].includes(c.man)) man = c.man; }
    let da = 0; const A = ANH[phan], B = ANH[phan === 'truyen' ? 'pvp' : 'truyen'], dau = [...A.dau, ...man === 'chinh' ? [] : A.vao];
    const can = async ds => { await Promise.all(ds.map(async n => { await tai(n); if (cho && du(cho.ds)) { const f = cho.f; cho = null; $('bao').hidden = true; nhuom('truyen'); nhuom('pvp'); f(); } })); nhuom('truyen'); nhuom('pvp'); };
    await Promise.all(dau.map(async n => { await tai(n); $('tai').textContent = `Đang mở… ${Math.round(++da / dau.length * 100)}%`; })); nhuom(phan);
    const g = $('mat').getContext('2d'); g.fillStyle = '#2c4560'; g.fillRect(0, 0, 25, 25); g.drawImage(H['kiem-tong-dung-xuong'], 91, 60, 25, 25, 0, 0, 25, 25);
    dungSuong(); xong = true; $('tai').remove(); dung(); if (!IT.matches) requestAnimationFrame(vong);
    await can([...A.sau, ...A.vao]); await can([...B.dau, ...B.sau]); await can(B.vao); if (man === 'chinh' && IT.matches) ve();
  } catch (e) { console.error(e); if (!xong) $('tai').textContent = 'Không tải được hình. Bạn mở lại trang giúp nhé.'; bao('Không tải được hình. Bạn mở lại trang giúp nhé.'); }
}
document.fonts?.ready.then(() => { if (xong && man === 'truyen') veBan(); });
const h = window.claude?.hot; h?.snapshot?.(() => ({ man, phan, bac, vung, loai })); h?.ready ? h.ready(bat) : bat(h?.data);
}
