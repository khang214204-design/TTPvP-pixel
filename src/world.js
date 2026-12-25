// Bản đồ thế giới: Linh Khư Giới chia thành sáu vực, mỗi vực có các khu nhỏ, nối nhau bằng đường đi.
// Muốn thêm nơi mới: thêm map trong maps.js, rồi thêm một dòng ở PLACES và các đường nối ở ROADS.
import { MAPS } from './maps.js';
import { bayer, hash, noise, paint, rgb } from './px.js';

export const WORLD = 'Linh Khư Giới';
const pal = s => s.split(' ').map(rgb);
export const REGIONS = {
  trung: { name: 'Vân Trung Châu', at: [128, 73], desc: 'Vùng đất ở giữa, đông người và nhiều chợ nhất. Ai muốn nổi danh đều phải ghé Vấn Kiếm Đài.', col: pal('#3c6c48 #5c9050 #88b45c') },
  bac: { name: 'Hàn Uyên Bắc Cảnh', at: [112, 22], desc: 'Tuyết không tan bao giờ. Kiếm khách và xương rồng nằm chung dưới lớp băng.', col: pal('#90a8c8 #c0d4e8 #f0f8ff') },
  dong: { name: 'Thanh Mộc Đông Vực', at: [262, 40], desc: 'Rừng trúc, hồ sen, linh mạch dày. Yêu tộc và linh tộc sống ở đây trước loài người.', col: pal('#1c5048 #2c7458 #54a070') },
  tay: { name: 'Kim Thạch Tây Mạc', at: [62, 116], desc: 'Đá, gió và xưởng cơ quan. Nơi người ta tin vào tay nghề hơn là linh căn.', col: pal('#8c6040 #b88858 #e0b878') },
  nam: { name: 'Xích Diễm Nam Cương', at: [104, 152], desc: 'Dung nham chảy thành sông. Ma tộc lập quốc ở đây, ma tu cũng tìm về.', col: pal('#401824 #702830 #b04834') },
  minh: { name: 'U Minh Hải', at: [262, 172], desc: 'Biển đen không có đáy. Người sống tới đây bằng đò, người chết tới bằng chân.', col: pal('#201c38 #383058 #584c80') },
};
export const PLACES = {
  vanKiem: ['trung', 164, 84, 'Đài đấu nổi trên biển mây. Thắng ở đây thì cả đại lục biết tên.'],
  thon: ['trung', 122, 96, 'Làng nhỏ dưới tán hoa, chỗ khởi đầu của nhân tộc.'],
  ngaBay: ['trung', 164, 110, 'Ngã bảy giữa đồng, bảy đường tu gặp nhau. Muốn đổi đường thì quay lại đây.'],
  dan: ['trung', 200, 94, 'Năm cây trụ năm hành, nơi Ngũ Hành Đạo Viện thử đệ tử.'],
  trung: ['bac', 150, 44, 'Mộ của những thanh kiếm. Tùng Tuyết Kiếm Tông canh giữ.'],
  tuyet: ['bac', 206, 26, 'Đồng tuyết chôn xương rồng, chỗ khởi đầu của long tộc.'],
  truc: ['dong', 242, 70, 'Rừng trúc đầy đom đóm và bẫy, chỗ khởi đầu của yêu tộc.'],
  sen: ['dong', 292, 58, 'Hồ sen trên mạch nước linh, chỗ khởi đầu của linh tộc.'],
  ho: ['dong', 274, 100, 'Sàn gỗ giữa hồ, đêm nào cũng có tiếng sáo của Trúc Âm Các.'],
  coc: ['tay', 84, 70, 'Thung lũng đá, trống đồng và cọc gỗ của Bàn Thạch Môn.'],
  dothi: ['tay', 38, 52, 'Bàn cờ khổng lồ. Bát Trận Đồ Các chơi cờ bằng người.'],
  xuong: ['tay', 44, 96, 'Xưởng rối gỗ của Thiên Cơ Phường, bánh răng quay suốt ngày.'],
  ma: ['nam', 146, 136, 'Vực dung nham, chỗ khởi đầu của ma tộc.'],
  nguyet: ['nam', 198, 146, 'Vách đá dưới trăng đỏ, đất của Huyết Nguyệt Giáo.'],
  minh: ['minh', 266, 148, 'Bến đò của người chết, chỗ khởi đầu của quỷ tộc.'],
};
export const ROADS = [['trung', 'tuyet'], ['trung', 'vanKiem'], ['vanKiem', 'thon'], ['vanKiem', 'dan'], ['dan', 'truc'], ['truc', 'sen'], ['truc', 'ho'], ['ho', 'sen'], ['vanKiem', 'coc'], ['thon', 'coc'], ['coc', 'dothi'], ['coc', 'xuong'], ['xuong', 'dothi'], ['thon', 'ngaBay'], ['ngaBay', 'dan'], ['vanKiem', 'ngaBay'], ['ngaBay', 'ma'], ['ma', 'nguyet'], ['nguyet', 'minh'], ['ho', 'minh']];
export const roadsOf = id => ROADS.filter(r => r.includes(id)).map(r => r[0] === id ? r[1] : r[0]);
// Hướng của lối đi trong map nhỏ khớp với hướng trên bản đồ lớn
export const heading = (from, to) => Math.atan2((PLACES[to][2] - PLACES[from][2]) * 1.3, PLACES[to][1] - PLACES[from][1]);
export const regionOf = id => REGIONS[PLACES[id][0]];

// Vẽ bản đồ lớn 320×180: đất tô theo vực gần nhất, bờ biển, núi, rừng, đường đi
let made = null;
export function drawWorld() {
  if (made) return made; const W = 320, H = 180, P = Object.values(PLACES), SEA = pal('#1c2c54 #28406c #3a5c88 #6c98b0'), DARK = pal('#141430 #1e1e44 #2c2c5c #4c4c84');
  const near = (x, y) => { let best = 1e9, r = null, d2 = 1e9; for (const [k, px, py] of P) { const d = Math.hypot((x - px) * .9, (y - py) * 1.15); if (d < best) { if (k !== r) d2 = best; best = d; r = k; } else if (k !== r && d < d2) d2 = d; } return [best, r, d2 - best]; };
  const land = (x, y) => near(x, y)[0] - 26 - (noise(x * .05, y * .05, 0, 3) - .5) * 34 - (noise(x * .16, y * .16, 0, 5) - .5) * 12;
  const cv = paint(W, H, (x, y) => {
    const h = land(x, y), [, k, gap] = near(x, y); const south = Math.hypot(x - 270, y - 160) < 66;
    if (h > 0) { const S = south ? DARK : SEA; if (h < 1.6) return S[3]; const v = Math.max(0, 1.7 - h * .05) + (noise(x * .1, y * .25, 0, 8) - .5); return (y + (x >> 3) * 3) % 11 === 0 && hash(x >> 3, y, 2) > .72 ? S[2] : S[Math.max(0, Math.min(2, Math.floor(v + bayer(x, y) * .8)))]; }
    if (h > -1.6) return rgb('#f0dca8'); const C = REGIONS[k].col, n = noise(x * .08 + 9, y * .08, 0, 11) * 2.6 + (hash(x, y, 1) - .5) * .5 - (gap < 3 ? .8 : 0);
    return C[Math.max(0, Math.min(2, Math.floor(n + bayer(x, y) * .7)))];
  }), c = cv.getContext('2d');
  // Đường mòn chấm
  c.fillStyle = '#fff0c0'; for (const [a, b] of ROADS) { const [, x0, y0] = PLACES[a], [, x1, y1] = PLACES[b], n = Math.hypot(x1 - x0, y1 - y0), s = hash(x0, y1) > .5 ? 1 : -1; for (let i = 6; i < n - 6; i += 4) { const k = i / n, o = Math.sin(k * Math.PI) * 6 * s; c.fillRect(Math.round(x0 + (x1 - x0) * k - (y1 - y0) / n * o), Math.round(y0 + (y1 - y0) * k + (x1 - x0) / n * o), 2, 2); } }
  // Núi, cây, lửa, sóng theo từng vực
  for (let i = 0; i < 520; i++) {
    const x = Math.round(hash(i, 1, 7) * W), y = Math.round(hash(i, 2, 7) * H); if (land(x, y) > -5 || land(x, y + 3) > -3 || P.some(p => Math.hypot(p[1] - x, p[2] - y) < 13) || ROADS.some(([a, b]) => { const p = PLACES[a], q = PLACES[b], dx = q[1] - p[1], dy = q[2] - p[2], k = Math.max(0, Math.min(1, ((x - p[1]) * dx + (y - p[2]) * dy) / (dx * dx + dy * dy))); return Math.hypot(p[1] + dx * k - x, p[2] + dy * k - y) < 8; })) continue; const [, k] = near(x, y), q = hash(i, 3, 7);
    const D = (s, X, Y, w = 1, h = 1) => { c.fillStyle = s; c.fillRect(x + X, y + Y, w, h); };
    if ((k === 'bac' || k === 'tay' || k === 'nam') && q > .55) { const [a, b, d] = k === 'bac' ? ['#6880a8', '#b8d0e8', '#ffffff'] : k === 'tay' ? ['#6c4434', '#a87850', '#f0d090'] : ['#24101c', '#582030', '#ff8030']; for (let r = 0; r < 6; r++) { D(b, -r, r - 5, r + 1); D(a, 1, r - 5, r); } D(d, -1, -5, 2, 2); }
    else if ((k === 'dong' || k === 'trung') && q > .3) { const g = k === 'dong' ? ['#123c38', '#3c8c5c'] : ['#2c5440', q > .85 ? '#ff9ab8' : '#7cb450']; D(g[0], -2, -2, 5, 3); D(g[1], -2, -4, 4, 3); D('#3a2430', 0, 1); }
    else if (k === 'bac' && q > .2) { D('#4c6c80', -1, -4, 2, 5); D('#ffffff', 0, -5, 1, 2); } else if (k === 'minh' && q > .4) { D('#141028', -1, -4, 1, 5); D('#141028', -3, -3, 2); D('#70c8ff', 1, -5); }
  }
  return made = cv;
}

// Người gặp khi đi dạo, mỗi người vài câu
export const FOLK = {
  ngaBay: ['hangRong'],  thon: ['truongThon', 'aNiem'], truc: ['lao', 'tieuTho'], ma: ['aCot'], sen: ['coLien', 'tieuThach'], minh: ['baLai', 'hon'], tuyet: ['baoBang', 'thoTuyet'], vanKiem: ['tichNhan'], trung: ['kiemSu'], dan: ['phapSu'], coc: ['theSu'], dothi: ['tranSu'], ho: ['amSu'], xuong: ['khoiSu'], nguyet: ['maSu'],
};
export const NO_FIGHT = ['hangRong', 'truongThon', 'aNiem', 'lao', 'tieuTho', 'baLai', 'hon', 'baoBang', 'coLien', 'tieuThach', 'thoTuyet'];
export const CHAT = {
  hangRong: ['Bảy đường, bảy ông thầy. Đường nào cũng nói đường mình đúng.', 'Dùng không quen thì đổi, đời còn dài.', 'Sạp ta bán đủ thứ, trừ câu trả lời.'],
  truongThon: ['Năm nay lúa tốt. Ghé ăn bát cơm rồi hẵng đi.', 'Đi đường núi thì đừng tin biển chỉ đường, bọn trẻ hay xoay nó.'], aNiem: ['Mình đếm được mười lăm nơi trên bản đồ rồi. Bạn tới mấy nơi rồi?', 'Ông nói tu tiên phải nhịn ăn. Vậy thôi mình không tu.'],
  lao: ['Trà lão pha bằng sương trên lá trúc. Uống xong ngủ ba ngày.', 'Đi về phía hồ, nghe tiếng sáo thì đi chậm lại.'], tieuTho: ['Em gỡ được hai mươi cái bẫy rồi đó!', 'Người đi lâu quá, em trồng thêm được một hàng trúc.'],
  aCot: ['Ta đang tập nhìn trời xanh. Chói mắt thật.', 'Muốn đánh thì đánh, đừng hỏi han.'], coLien: ['Nước đang lên lại, mỗi ngày một đốt tay.', 'Sen nở thì ngồi xuống xem. Việc gì cũng đợi được.'], tieuThach: ['Mình nặng thêm hai cân. Vui ghê.', 'Có viên đá nào đẹp thì mang về làm bạn với mình nha.'],
  baLai: ['Đò còn chỗ. Người sống đi thì trả bằng một câu chuyện.', 'Đừng soi mặt xuống sông. Nó sẽ nhớ mặt ngươi.'], hon: ['Em nhớ ra được một chữ trong tên em rồi.', 'Đèn hôm nay sáng hơn hôm qua.'], baoBang: ['Ta vẫn còn đây. Tàn hồn thì tàn lâu lắm.', 'Ngày xưa bầu trời này chật kín rồng.'], thoTuyet: ['Hai con lừa về rồi! Tự tìm đường về luôn.', 'Tuyết phía tây mỏng, đi khéo kẻo lọt.'],
  tichNhan: ['Rượu còn nửa vò. Đánh một trận rồi uống nốt?', 'Đứng trên đài này lâu, ngươi sẽ nghe thấy tiếng gõ từ bên dưới.'], kiemSu: ['Hôm nay có thêm một thanh kiếm tự cắm xuống đây. Ta chưa hỏi vì sao.'], phapSu: ['Thử lại không? Lần này ta để dành cho ngươi cây trụ thứ năm.'], theSu: ['Ăn no chưa? Chưa thì ăn, rồi thì đánh.'], tranSu: ['Ngươi đi vào từ hướng đông. Ta thua cược một quân.'], amSu: ['Gió đổi rồi. Khúc hôm nay sẽ khác.'], khoiSu: ['Suỵt. Con rối sau lưng ngươi đang ngủ.'], maSu: ['Lại vội à? Ngồi đi, trăng chưa lặn đâu.'],
};
export const WANDER = ['Ta đi từ tận Tây Mạc sang. Tỉ thí một trận cho biết?', 'Nghe nói dưới Vấn Kiếm Đài có thứ biết gõ cửa.', 'Đổi vũ khí giữa trận à? Để ta thử xem có theo kịp không.', 'Ta vừa thua ba trận liền. Trận thứ tư chắc phải thắng.', 'Đường phía trước vắng lắm, ngoài mấy con đom đóm.', 'Linh căn của ngươi là gì? Khoan, đừng nói, để ta tự ăn đòn mà đoán.', 'Sư phụ dặn đừng đánh nhau với người lạ. Vậy mình làm quen trước nhé.', 'Ngươi có mùi của Bắc Cảnh. Hay là ta đang cảm lạnh?'];
export { MAPS };
