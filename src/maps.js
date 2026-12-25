// Dữ liệu các map: màu đất, hoa văn, vật thể, ánh sáng, thời tiết.
// kind: field là đất liền trải ra xa rồi tan vào sương, isle là đài nổi có vách.
import { hash, noise, rgb } from './px.js';

const pal = s => s.split(' ').map(rgb);
const DIRT = pal('#5a3a38 #7c5444 #a07254 #c49468 #e2ba84'), WATER = pal('#123048 #1c4c68 #2c7088 #54a0a8 #b0e4d8'), LAVA = pal('#7a1a18 #c03018 #f06820 #ffb040 #fff0a0'), SLAB = pal('#4c4858 #6c6876 #928e98 #b8b4b8 #dcd8d4');
const TAU = Math.PI * 2;
// Màu bảy tấm biển ở Ngã Bảy, theo chiều kim đồng hồ từ hướng bắc: kiếm, âm, pháp, ma, khôi lỗi, thể, trận
const SEVEN = ['#d8ecff', '#7be0c8', '#8ab0ff', '#e04a4a', '#e0a050', '#c89868', '#f0e0a0'];
const near = (x, w) => Math.abs(x) < w;
// Đường mòn uốn nhẹ dọc theo một trục
const trail = (u, v, w, s) => Math.abs(v + Math.sin(u * .02 + s) * 16) < w + (noise(u * .09, v * .09, 0, s) - .5) * 14;

// ground trả về [bảng màu, độ sáng cộng thêm] để đè lên đất nền, hoặc một màu, hoặc null
export const MAPS = {
  vanKiem: { name: 'Vấn Kiếm Đài', kind: 'isle', R: 222, tile: 'ring', carve: 'bagua',
    stone: pal('#6d4a5c #8f6262 #b47f6b #d39f78 #edc48f'), seam: '#4a3048', ink: '#5b3450', gold: '#f3cf8a', sky: '#3c2c5a #59386a #7d4a74 #a86278 #d0837c #f0ab82 #ffd59a',
    tint: [255, 240, 236], amb: 'ember', classic: true, scar: ['#4b2c46', '#f3c795'] },

  // ---------- Nơi bắt đầu của sáu tộc ----------
  thon: { name: 'Vân Khê Thôn', kind: 'field', R: 236, base: pal('#2c5448 #44784c #6a9c50 #98bc5c #cce080'), sky: '#5c7c80 #7c9c90 #a0b89c #c4d0a8 #e0dcb0 #f4e8c0 #fff6d8', tint: [255, 240, 214], amb: 'petal', scar: ['#5a3a38', '#e2ba84'], dust: '#f6e2b4 #d9b585 #a88a6a #7a6448',
    ground(x, y, r) {
      if (trail(x, y - 10, 24, 1) || trail(y, x + 20, 18, 4) || r < 70 + noise(x * .06, y * .06, 0, 3) * 34) return [DIRT, .35];
      if (y < -330 + Math.sin(x * .02) * 14 && y > -372 + Math.sin(x * .02) * 14) return [WATER, (y + x * .3) % 11 < 1.2 ? 1.6 : 0];
      const f = hash(x, y, 31); if (f > .9975) return [240, 170 + f * 60, 180]; if (f > .994 && hash(x >> 5, y >> 5) > .5) return [255, 240, 200];
    },
    props: [['house', -270, -210], ['house', -90, -300, 1], ['house', 150, -290], ['house', 310, -170, 1], ['house', -360, -60, 1], ['house', 370, 70], ['well', 60, -205], ['haystack', -205, -120], ['haystack', 242, -60], ['post', -120, -204, 0, {}], ['post', 128, -196, 0, {}], ['post', -230, 70, 0, {}], ['post', 232, 72, 0, {}], ['crate', -170, -170]],
    ring: ['fence', 26], scatter: [['tree', 16, { leaf: 'bloom' }], ['tree', 22, {}], ['bush', 24, { flower: 1 }], ['rock', 8, {}]] },

  truc: { name: 'Trúc Lâm Vạn Ảnh', kind: 'field', R: 232, base: pal('#12302c #1f4a3a #34684a #568a56 #8cb46c'), sky: '#0e2830 #163c40 #205450 #306c5c #48886a #70a87c #a0c890', tint: [178, 214, 205], amb: 'fly', scar: ['#1c2c2c', '#8cb46c'], dust: '#c8dca0 #8cb47c #5c8860 #38604c',
    ground(x, y, r) {
      if (trail(x, y + 6, 20, 2)) return [SLAB, hash(Math.floor(x / 17), Math.floor((y + (Math.floor(x / 17) & 1) * 8) / 15), 6) > .3 && ((x % 17) + 17) % 17 > 1.6 ? -.9 : -2];
      if (Math.hypot(x + 128, (y - 118) * 1.1) < 46 + noise(x * .05, y * .05, 0, 9) * 12) return [WATER, -.6 + (hash(x >> 2, y, 3) > .985 ? 2 : 0)];
      if (hash(x, y, 14) > .985) return [150, 170, 90];
    },
    props: [['gate', 0, -262, 0, { col: 'red' }], ['lantern', -62, -236, 0, { fire: '#ffb860' }], ['lantern', 62, -236, 0, { fire: '#ffb860' }], ['lantern', -226, 60, 0, { fire: '#ffb860' }], ['lantern', 236, 40, 0, { fire: '#ffb860' }], ['lotus', -128, 112], ['lotus', -146, 130, 2], ['stele', 218, -130, 0, {}]],
    ring: ['bush', 20], scatter: [['bamboo', 64, {}], ['rock', 14, {}], ['bush', 16, {}]] },

  ma: { name: 'Xích Uyên Ma Vực', kind: 'field', R: 232, base: pal('#140c18 #241824 #3a2834 #543c44 #74585a'), sky: '#1c0a18 #38101c #601820 #902820 #c04824 #e87830 #ffb050', tint: [236, 190, 190], amb: 'ember', scar: ['#c03018', '#ffb040'], dust: '#c8a090 #8a6060 #543c44 #2c2028',
    ground(x, y, r) {
      const n = Math.abs(noise(x * .018 + 7, y * .018, 0, 21) - .5), w = r > 262 ? .07 : .008;
      if (n < w) return [LAVA, 1.6 - n / w * 2.4]; if (n < w + .014) return [LAVA, -3.4];
    },
    props: [['ribs', -40, -285], ['spike', 210, -190], ['spike', -250, -130, 2], ['gate', 250, -120, 0, { col: 'bone' }], ['fire', -150, -196], ['fire', 150, -196], ['fire', -236, 60], ['fire', 236, 60]],
    ring: ['rock', 20, { k: .7, dark: 1 }], scatter: [['spike', 26, {}], ['dead', 14, {}], ['rock', 16, { dark: 1 }]] },

  sen: { name: 'Liên Hoa Linh Trì', kind: 'field', R: 226, base: pal('#1c5a64 #2c8084 #54aca0 #94d4b8 #dcf8dc'), sky: '#3a7c90 #58a0a4 #80c0b4 #a8d8c4 #c8e8d0 #e4f4dc #fcfff0', tint: [226, 246, 250], amb: 'wisp', wisp: '#a0fff0', scar: ['#3c6468', '#f4fff0'], dust: '#f0fff8 #b8e8e0 #80c0c0 #54949c',
    ground(x, y, r) {
      const e = 236 + noise(x * .04, y * .04, 0, 2) * 14;
      if (r > e) { const lily = noise(x * .07, y * .07, 0, 12); if (lily > .74) return [[70, 150, 90], [96, 180, 100], [60, 130, 90]][(lily * 60 | 0) % 3]; return [WATER, .4 + (Math.abs(((y + Math.sin(x * .05) * 5) % 16 + 16) % 16) < 1.2 ? 1.3 : 0) + (r < e + 4 ? 2 : 0)]; }
      if (r > e - 5) return [SLAB, 1.4];
      const v = Math.min(Math.abs(r - 60), Math.abs(r - 150)); if (v < 1.4) return [130, 230, 220];
      const k = ((Math.atan2(y, x) / TAU * 8) % 1 + 1) % 1; if (r > 62 && r < 148 && Math.abs(k - .5) * r * .78 < 7 * Math.sin((r - 62) / 86 * Math.PI)) return [SLAB, .8];
    },
    props: [['pavilion', 0, -330, 0, { jade: 1 }], ['crystal', -190, -170, 1, { col: '#60e8f0' }], ['crystal', 196, -160, 2, { col: '#80f0c0' }], ['crystal', 238, 40, 3, { col: '#60e8f0' }], ['crystal', -238, 60, 4, { col: '#80f0c0' }]],
    ring: ['lotus', 22], scatter: [['lotus', 40, {}], ['tree', 6, { leaf: 'bloom' }], ['rock', 9, {}]] },

  minh: { name: 'Bờ Vong Xuyên', kind: 'field', R: 232, base: pal('#241c34 #362c48 #4c4060 #685a78 #8c7c94'), sky: '#10101c #1a1c30 #282c4c #3a406a #505c8c #7080ac #98a8c8', tint: [176, 184, 232], amb: 'wisp', wisp: '#70c8ff', scar: ['#1a1428', '#a090b0'], dust: '#c0b8d0 #8c809c #5c5070 #3c3450',
    ground(x, y, r) {
      const b = y + 300 + Math.sin(x * .015) * 20; if (b < 0) return [WATER, -1.2 + (((x * .4 + y * 2) % 23 + 23) % 23 < 1.4 ? 1.8 : 0)]; if (b < 6) return [SLAB, .2];
      if (trail(y, x, 15, 6)) return [SLAB, -.9 + (hash(Math.floor(x / 9), Math.floor(y / 8), 5) - .5)];
      const f = noise(x * .025, y * .025, 0, 17); if (f > .55 && hash(x, y, 9) > .955) return hash(x, y, 10) > .4 ? [214, 48, 66] : [255, 120, 110];
    },
    props: [['boat', 70, -318, 0, { fire: '#60c0ff' }], ['gate', -40, -262, 0, { col: 'rock' }], ['lantern', -96, -226, 0, { fire: '#58b8ff' }], ['lantern', 96, -226, 0, { fire: '#58b8ff' }], ['lantern', -238, 40, 0, { fire: '#58b8ff' }], ['lantern', 238, 50, 0, { fire: '#58b8ff' }], ['stele', 190, -170, 0, { col: '#58b8ff' }]],
    ring: ['tomb', 26], scatter: [['tomb', 34, {}], ['dead', 22, {}], ['bush', 14, { leaf: 'blood' }], ['rock', 10, {}]] },

  tuyet: { name: 'Hàn Long Tuyết Nguyên', kind: 'field', R: 238, base: pal('#8ca8cc #b0c8e0 #d4e4f0 #ecf6fa #ffffff'), sky: '#7890b8 #90a8cc #a8c0dc #c0d4e8 #d8e6f2 #ecf4fa #ffffff', tint: [232, 240, 255], amb: 'snow', scar: ['#4c5470', '#ffffff'], dust: '#ffffff #dcecf8 #b0c8e0 #8ca8cc',
    ground(x, y, r) {
      const n = noise(x * .03, y * .03, 0, 23); if (n > .66 && r < 210) { const s = Math.floor(x / 22) + Math.floor(y / 18) * 7; return ((x % 22) + 22) % 22 < 1.4 || ((y % 18) + 18) % 18 < 1.4 ? [SLAB, -1.6] : [SLAB, hash(s, 3) - .9 - (n < .68 ? -1.6 : 0)]; }
      if (Math.abs(r - 96) < 2 && noise(x * .05, y * .05, 0, 4) > .42) return [120, 160, 210];
    },
    props: [['ribs', 60, -290], ['stele', -120, -226, 0, { snow: 1, col: '#80d8ff' }], ['house', -330, -150, 0, { snow: 1 }], ['crystal', 222, -120, 1, { col: '#90dcff' }], ['crystal', -226, -80, 3, { col: '#90dcff' }], ['crystal', 252, 70, 5, { col: '#90dcff' }]],
    ring: ['rock', 18, { k: .6, snow: 1 }], scatter: [['pine', 48, { snow: 1 }], ['rock', 16, { snow: 1 }], ['bush', 12, { snow: 1 }]] },

  // Bảy lối mòn toả ra từ giữa, mỗi lối một tấm biển
  ngaBay: { name: 'Ngã Bảy', kind: 'field', R: 232, base: pal('#3c5440 #5c7844 #8ca04c #bcc05c #e8dc84'), sky: '#80807c #a09c84 #c0b48c #dccc98 #f0dcA4 #f8ecc0 #fffae0', tint: [255, 242, 218], amb: 'leaf', scar: ['#5a3a38', '#e2ba84'], dust: '#f6e2b4 #d9b585 #a88a6a #7a6448',
    ground(x, y, r) {
      const k = Math.atan2(y, x) / TAU * 7 + 1.75, d = Math.abs(k - Math.round(k)) / 7 * TAU * r; if (r < 74 + noise(x * .06, y * .06, 0, 3) * 26 || d < 15 + (noise(x * .08, y * .08, 0, 5) - .5) * 14) return [DIRT, .35];
      const f = hash(x, y, 31); if (f > .9965) return [250, 236, 150 + f * 60]; if (hash(x, y, 14) > .985) return [220, 200, 110];
    },
    props: [['stall', 96, -112], ['crate', 146, -116], ['tree', 128, -158, 3, {}], ...SEVEN.map((c, i) => ['sign', Math.cos(i / 7 * TAU - TAU / 4 + .13) * 178, Math.sin(i / 7 * TAU - TAU / 4 + .13) * 178, i, { col: c }])],
    ring: ['bush', 20], scatter: [['haystack', 8, {}], ['tree', 18, { leaf: 'autumn' }], ['tree', 14, {}], ['bush', 22, { flower: 1 }], ['rock', 10, {}]] },

  // ---------- Nơi thí luyện của bảy kiểu tu ----------
  trung: { name: 'Tùng Tuyết Kiếm Trủng', kind: 'field', R: 226, base: pal('#5a3830 #80543c #a8764a #d0a05c #f0cc88'), sky: '#5a3850 #80485c #ac6460 #d48860 #f0b070 #ffd490 #fff0c0', tint: [255, 226, 200], amb: 'leaf', scar: ['#4a2c30', '#f8dca0'], dust: '#fce0a8 #d8a870 #a87850 #785040',
    ground(x, y, r) { if (Math.abs(r - 120) < 1.6 || Math.abs(r - 126) < 1) return [DIRT, -1.4]; if (noise(x * .04, y * .04, 0, 8) > .68) return [SLAB, -1]; },
    props: [['stele', 0, -244, 0, { col: '#ffe08a' }], ['pine', -120, -270], ['pine', 130, -274, 2], ['fire', -60, -230], ['fire', 60, -230]],
    ring: ['sword', 40], scatter: [['sword', 90, {}], ['pine', 14, {}], ['rock', 14, {}], ['tree', 8, { leaf: 'autumn' }]] },

  dan: { name: 'Ngũ Hành Đạo Đàn', kind: 'isle', R: 222, tile: 'ring', carve: 'five', stone: pal('#50587c #7078a0 #98a0c0 #c0c8dc #eceff8'), seam: '#3c4068', ink: '#4c5488', gold: '#ffe8a0', sky: '#28386c #40589c #6080bc #88a8d4 #b0cce8 #d8e8f8 #ffffff', tint: [240, 244, 255], amb: 'wisp', wisp: '#fff0b0', scar: ['#3c4068', '#ffffff'], dust: '#ffffff #d0d8ec #98a0c0 #7078a0',
    five: ['#ffe08a', '#7be07a', '#62c8ff', '#ff8a3c', '#d9a860'] },

  coc: { name: 'Bàn Thạch Cốc', kind: 'field', R: 224, base: pal('#6a4438 #94644c #bc8860 #dcb07c #f4d8a8'), sky: '#80584c #a07860 #c09878 #d8b890 #ecd4ac #f8e8c8 #fffae8', tint: [255, 246, 232], amb: 'leaf', scar: ['#5a3830', '#fff0c8'], dust: '#fff0c8 #e0bc8c #b48860 #80583c',
    ground(x, y, r) { const s = (Math.atan2(y, x) / TAU * 16 + 16) % 1; if (r > 92 && r < 106 && s > .12) return [SLAB, .2 + hash(Math.floor(Math.atan2(y, x) / TAU * 16 + 16), 1) * .8]; if (noise(x * .05, y * .05, 0, 5) > .7) return [DIRT, -.4]; },
    props: [['drum', -110, -226], ['drum', 110, -226], ['dummy', -200, -130], ['dummy', -226, -60, 1], ['dummy', 200, -130], ['dummy', 226, -60, 1], ['gate', 0, -262, 0, { col: 'red' }]],
    ring: ['rock', 20, { k: .8, tan: 1 }], scatter: [['rock', 40, { k: 1.7, tan: 1 }], ['pine', 14, {}], ['dummy', 9, {}], ['bush', 14, {}]] },

  dothi: { name: 'Kỳ Bàn Trận Đồ', kind: 'isle', R: 222, tile: 'grid', stone: pal('#8a6440 #b08450 #d0a464 #e8c480 #fce4a8'), seam: '#5c3c30', ink: '#5c3c30', gold: '#fff4c8', sky: '#5c6c70 #7c8c88 #a0aca0 #c0c8b8 #dce0d0 #f0f0e4 #ffffff', tint: [250, 250, 240], amb: 'wisp', wisp: '#ffffff', scar: ['#5c3c30', '#fff4c8'], dust: '#fff8e0 #e0cca0 #b09870 #806850' },

  ho: { name: 'Trúc Âm Hồ', kind: 'isle', R: 218, tile: 'wood', stone: pal('#3c2c40 #5c4450 #7c6060 #a08474 #c8ac90'), seam: '#281c30', ink: '#3c3050', gold: '#a0f0e0', sky: '#0c1838 #142850 #1c3c6c #285488 #3c70a0 #6098b8 #a0ccd8', water: true, tint: [176, 196, 236], amb: 'fly', scar: ['#281c30', '#d8c0a0'], dust: '#d0e0f0 #90a8c0 #607890 #40506c', fire: '#ffb860' },

  nguyet: { name: 'Huyết Nguyệt Nhai', kind: 'isle', R: 222, tile: 'ring', carve: 'moon', stone: pal('#280c1c #441828 #682838 #90404a #c06a68'), seam: '#1c0814', ink: '#200810', gold: '#ff5a50', sky: '#18040c #300814 #54101c #801c28 #b03034 #d85848 #ff9470', tint: [240, 176, 184], amb: 'ember', scar: ['#1c0814', '#ff8a70'], dust: '#f0a090 #b05a5c #6c2c3c #401424', fire: '#ff3a30' },

  xuong: { name: 'Thiên Cơ Phường', kind: 'isle', R: 220, tile: 'wood', carve: 'gear', stone: pal('#4a2c28 #704634 #9a6844 #c08e58 #e8bc7c'), seam: '#30181c', ink: '#40242a', gold: '#ffd070', sky: '#30242c #4c3838 #6c5448 #907458 #b4986c #d4bc88 #f0dcac', tint: [255, 232, 206], amb: 'ember', scar: ['#30181c', '#ffdc98'], dust: '#ffe8c0 #d0a878 #987050 #604030' },
};
for (const k in MAPS) MAPS[k].id = k;
// Vật thể trên các đài nổi: [loại, số lượng, tuỳ chọn] xếp vòng quanh rìa
export const ISLE_PROPS = {
  dan: ['#ffe08a', '#7be07a', '#62c8ff', '#ff8a3c', '#d9a860', '#ffe08a', '#7be07a', '#62c8ff', '#ff8a3c', '#d9a860'].map(col => ['altar', { col }]),
  dothi: Array.from({ length: 22 }, (_, i) => ['go', { white: i & 1 }]),
  ho: Array.from({ length: 14 }, (_, i) => i % 3 === 0 ? ['post', { fire: '#ffb860' }] : i % 3 === 1 ? ['bamboo', {}] : ['lotus', {}]),
  nguyet: Array.from({ length: 16 }, (_, i) => i % 4 === 0 ? ['lantern', { fire: '#ff3a30' }] : i % 4 === 2 ? ['dead', {}] : ['spike', {}]),
  xuong: Array.from({ length: 18 }, (_, i) => [['gear', {}], ['crate', {}], ['puppet', {}], ['post', {}], ['puppet', {}], ['crate', {}]][i % 6]),
};
