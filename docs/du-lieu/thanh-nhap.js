// Bản nháp dữ liệu sáu thành, cùng dạng với MAPS trong src/maps.js. Hình trong docs/img dựng từ đây.
// Cần src/px.js của PR 4. Khi đưa vào game: chuyển vào src/maps.js, sửa lại đường dẫn import.
import { hash, noise, rgb } from '../../src/px.js';
const pal = s => s.split(' ').map(rgb), TAU = Math.PI * 2;
const DIRT = pal('#5a3a38 #7c5444 #a07254 #c49468 #e2ba84'), WATER = pal('#123048 #1c4c68 #2c7088 #54a0a8 #b0e4d8'), LAVA = pal('#7a1a18 #c03018 #f06820 #ffb040 #fff0a0'), SLAB = pal('#4c4858 #6c6876 #928e98 #b8b4b8 #dcd8d4');
const WARM = pal('#6c5a58 #94807a #b8a498 #d8c8b4 #f0e6d0'), IRONS = pal('#1c141c #30242c #4a3a40 #68545a #8c7474'), PIER = pal('#241c2c #3c2e3c #584650 #786068 #9c8488'), INK = pal('#080c18 #101a30 #1c2c4c #2c4470 #5078a8'), ICE = pal('#5878a8 #7c9cc8 #a4c4e4 #cce4f6 #f4fcff'), STUMP = pal('#5c3a30 #84583c #ac7c4c #cca468 #e8cc90');
const mod = (a, n) => ((a % n) + n) % n;
// lát gạch chữ công
const brick = (x, y, w, h, C, d = 0) => { const row = Math.floor(y / h), o = (row & 1) * w / 2; return mod(x + o, w) < 1.2 || mod(y, h) < 1.2 ? [C, -1.7 + d] : [C, (hash(Math.floor((x + o) / w), row, 6) - .5) * .9 + d]; };
const C = {
  vanKinh: { name: 'Vân Kinh Thành', kind: 'field', R: 236, base: pal('#2c5448 #44784c #6a9c50 #98bc5c #cce080'), sky: '#5c7c80 #7c9c90 #a0b89c #c4d0a8 #e0dcb0 #f4e8c0 #fff6d8', tint: [255, 244, 224], amb: 'petal', scar: ['#5a4a48', '#f0e6d0'], dust: '#fff0d0 #d8c0a0 #a89080 #786860',
    ground(x, y, r) {
      const c = Math.abs(y + 168 + Math.sin(x * .012) * 10); if (c < 15 && Math.abs(x) > 26) return [WATER, c > 12 ? 1.4 : (y + x * .3) % 11 < 1.2 ? 1.2 : 0]; if (c < 19 && Math.abs(x) > 24) return [SLAB, 1];
      if (Math.abs(x) < 26) return brick(x, y, 18, 12, WARM, .7);
      if (Math.abs(r - 112) < 2) return [243, 207, 138]; if (r < 110) return brick(x, y, 26, 16, WARM, .1); if (r < 300) return brick(x, y, 22, 14, SLAB, .2);
      if (Math.abs(y) < 24) return brick(x, y, 18, 12, WARM, .5);
    },
    props: [['gate', 0, -262, 0, { col: 'red' }], ['pavilion', 0, -345], ['house', -120, -290], ['house', 122, -290, 1], ['house', -230, -270, 1], ['house', 232, -262], ['house', -335, -170], ['house', 338, -160, 1], ['house', -375, -50, 1], ['house', 380, -40], ['stall', -262, -150], ['stall', 262, -146], ['stall', -300, 30], ['lantern', -48, -246, 0, {}], ['lantern', 48, -246, 0, {}], ['post', -190, -190, 0, {}], ['post', 190, -190, 0, {}], ['drum', 286, 40], ['sign', -170, -214, 1, { col: '#7be07a' }], ['crate', 236, -120], ['crate', 300, -120]],
    ring: ['lantern', 14, {}], scatter: [['tree', 18, { leaf: 'bloom' }], ['house', 6, {}], ['bush', 16, { flower: 1 }], ['crate', 8, {}]] },
  vanDiep: { name: 'Vạn Diệp Thành', kind: 'field', R: 232, base: pal('#12302c #1f4a3a #34684a #568a56 #8cb46c'), sky: '#1c4844 #2c6450 #48845c #70a468 #a0c480 #d0dc9c #f4f0c0', tint: [226, 240, 214], amb: 'fly', scar: ['#4a3028', '#e8cc90'], dust: '#f0e8b0 #b8c080 #789060 #4c6848',
    ground(x, y, r) {
      const w = r + noise(x * .02, y * .02, 0, 3) * 26, e = 262 + noise(x * .03, y * .03, 0, 8) * 20; if (r > e + 14) { if (Math.abs(mod(Math.atan2(y, x) / TAU * 9 + noise(r * .012, 1, 0, 4), 1) - .5) < 14 / r) return [STUMP, -1.2]; return; } if (r > e) return [STUMP, -1.6];
      const crack = Math.abs(mod(Math.atan2(y, x) / TAU * 13 + noise(r * .02, 5, 0, 4) * .5, 1) - .5) * r; if (crack < .9 && r > 60) return [STUMP, -1.8]; if (r < 26) return [WATER, .6 + (hash(x >> 1, y, 3) > .97 ? 2 : 0)]; if (r < 30) return [STUMP, 1.6];
      const g = mod(w, 13 + noise(w * .05, 0, 0, 6) * 6); if (hash(x, y, 14) > .992) return [130, 180, 90]; return [STUMP, g < 1.6 ? -1 : .2 + Math.sin(w * .1) * .4];
    },
    props: [['pavilion', 0, -335, 0, { jade: 1 }], ['house', -150, -290, 1], ['house', 160, -286], ['house', -320, -140], ['house', 326, -130, 1], ['stall', -256, -130], ['stall', 250, -140], ['lantern', -70, -236, 0, { fire: '#a0ffb0' }], ['lantern', 70, -236, 0, { fire: '#a0ffb0' }], ['crystal', -210, -190, 1, { col: '#80f0c0' }], ['crystal', 214, -196, 2, { col: '#60e8f0' }], ['gate', -300, 40, 0, { col: 'red' }], ['stele', 262, 20, 0, { col: '#7be07a' }]],
    ring: ['bush', 18, { flower: 1 }], scatter: [['tree', 34, {}], ['bamboo', 18, {}], ['house', 5, {}], ['bush', 18, { flower: 1 }]] },
  voChu: { name: 'Vô Chủ Thành', kind: 'field', R: 230, base: pal('#7c5038 #a8744c #cc9c64 #e8c488 #f8e4b4'), sky: '#8c6850 #ac8460 #cca478 #e0c090 #f0d8a8 #f8e8c4 #fffae4', tint: [255, 240, 214], amb: 'leaf', scar: ['#5a3830', '#fff0c8'], dust: '#fff0c8 #e0bc8c #b48860 #80583c',
    ground(x, y, r) {
      if (Math.abs(r - 104) < 4) return [DIRT, -1.8]; if (r < 100) return [DIRT, 1 + (noise(x * .12, y * .12, 0, 4) > .7 ? -1.4 : 0)]; const k = mod(Math.atan2(y, x) / TAU * 5 + .75, 1); if (Math.abs(k - .5) / 5 * TAU * r < 18 + (noise(x * .08, y * .08, 0, 5) - .5) * 12) return [DIRT, .5];
      if (Math.sin(y * .16 + noise(x * .03, y * .03, 0, 6) * 9) > .93 && r > 140) return [pal('#7c5038 #a8744c #cc9c64 #e8c488 #f8e4b4'), -.9];
    },
    props: [['stall', -60, -262], ['stall', 70, -266], ['stall', -200, -200], ['stall', 210, -190], ['stall', -290, -60], ['stall', 292, -50], ['house', -330, -190], ['house', 335, -180, 1], ['gear', -130, -240, 1], ['gear', 148, -246, 3], ['crate', -250, -140], ['crate', 250, -130], ['crate', 20, -240], ['puppet', -270, 30], ['puppet', 276, 40, 2], ['drum', 0, -300], ['post', -110, -210, 0, {}], ['post', 112, -214, 0, {}], ['sign', 240, -70, 2, { col: '#e04a4a' }]],
    ring: ['crate', 16, {}], scatter: [['rock', 40, { k: 1.6, tan: 1 }], ['stall', 6, {}], ['crate', 14, {}], ['dead', 8, {}]] },
  batDa: { name: 'Bất Dạ Thành', kind: 'field', R: 234, base: pal('#140c18 #241824 #3a2834 #543c44 #74585a'), sky: '#1c0a18 #38101c #601820 #902820 #c04824 #e87830 #ffb050', tint: [244, 200, 188], amb: 'ember', scar: ['#c03018', '#ffb040'], dust: '#c8a090 #8a6060 #543c44 #2c2028',
    ground(x, y, r) {
      const d = Math.min(Math.abs(Math.abs(x) + Math.abs(y) - 190), Math.abs(r - 292)), br = Math.abs(x) < 20 || Math.abs(y) < 20; if (!br && d < 8) return [LAVA, d > 6 ? -.8 : 1 + noise(x * .1, y * .1, 0, 2) * 2 - 1]; if (!br && d < 11) return [IRONS, 1.6];
      if (r < 40) return r > 37 || Math.abs(r - 24) < 1.2 ? [240, 104, 32] : [IRONS, -.4]; if (br && r < 380) return brick(x, y, 20, 13, IRONS, .9); if (r < 330) return brick(x, y, 28, 18, IRONS, 0);
    },
    props: [['gate', 0, -262, 0, { col: 'bone' }], ['pavilion', 0, -345], ['house', -160, -285], ['house', 165, -285, 1], ['house', -315, -160, 1], ['house', 318, -150], ['stall', -250, -120], ['stall', 252, -110], ['fire', -60, -240], ['fire', 60, -240], ['fire', -210, -190], ['fire', 210, -190], ['fire', -262, 30], ['fire', 262, 30], ['spike', -350, -40, 1], ['spike', 352, -30, 2], ['ribs', -110, -385], ['drum', 296, 60], ['crate', -290, 60]],
    ring: ['lantern', 14, { fire: '#ff5030' }], scatter: [['spike', 26, {}], ['house', 5, {}], ['rock', 14, { dark: 1 }], ['dead', 8, {}]] },
  vongHuong: { name: 'Vọng Hương Thành', kind: 'field', R: 230, base: INK, sky: '#10101c #1a1c30 #282c4c #3a406a #505c8c #7080ac #98a8c8', tint: [182, 192, 236], amb: 'wisp', wisp: '#70c8ff', scar: ['#1a1428', '#a090b0'], dust: '#c0b8d0 #8c809c #5c5070 #3c3450',
    ground(x, y, r) {
      const p = r < 240 || Math.abs(x) < 26 || Math.abs(y + 60) < 24 && r < 400 || y < -250 && y > -330 && Math.abs(x) < 360; if (!p) return [INK, -.2 + (mod(x * .4 + y * 2, 23) < 1.4 ? 2.2 : 0) + (hash(x >> 1, y, 3) > .995 ? 3 : 0)];
      if (r < 34) return r > 31 ? [120, 200, 255] : [INK, .3 + (hash(x >> 1, y, 5) > .96 ? 2.4 : 0)]; const v = Math.floor(y / 13); return mod(y, 13) < 1.3 || mod(x + hash(v, 5) * 70, 70) < 1.2 ? [PIER, -1.8] : [PIER, (hash(Math.floor((x + hash(v, 5) * 70) / 70), v, 1) - .5) * 1.4 + .2];
    },
    props: [['gate', 0, -256, 0, { col: 'rock' }], ['house', -110, -300], ['house', 112, -300, 1], ['house', -230, -296, 1], ['house', 234, -296], ['pavilion', 0, -360], ['boat', -290, -120, 0, { fire: '#60c0ff' }], ['boat', 300, -130, 0, { fire: '#60c0ff' }], ['boat', -320, 40, 0, { fire: '#60c0ff' }], ['boat', 330, 60, 0, { fire: '#ffb860' }], ['lantern', -56, -240, 0, { fire: '#58b8ff' }], ['lantern', 56, -240, 0, { fire: '#58b8ff' }], ['stele', -170, -200, 0, { col: '#58b8ff' }], ['stall', 200, -190], ['post', -262, -40, 0, { fire: '#58b8ff' }], ['post', 262, -40, 0, { fire: '#ffb860' }]],
    ring: ['lantern', 16, { fire: '#58b8ff' }], scatter: [['boat', 8, { fire: '#60c0ff' }], ['lotus', 44, {}]] },
  longMien: { name: 'Long Miên Thành', kind: 'field', R: 236, base: pal('#8ca8cc #b0c8e0 #d4e4f0 #ecf6fa #ffffff'), sky: '#7890b8 #90a8cc #a8c0dc #c0d4e8 #d8e6f2 #ecf4fa #ffffff', tint: [234, 242, 255], amb: 'snow', scar: ['#4c5470', '#ffffff'], dust: '#ffffff #dcecf8 #b0c8e0 #8ca8cc',
    ground(x, y, r) {
      const n = noise(x * .03, y * .03, 0, 23); if (r < 44) return r > 41 ? [128, 216, 255] : [ICE, .3 + (Math.abs(noise(x * .06, y * .06, 0, 9) - .5) < .03 ? 2 : 0)]; if (Math.abs(x) < 24 || Math.abs(r - 120) < 15) return n > .72 ? null : brick(x, y, 22, 14, SLAB, .6);
      if (Math.abs(r - 180) < 1.6 && n > .4) return [120, 160, 210];
    },
    props: [['ribs', -190, -262], ['ribs', -95, -276], ['ribs', 0, -282], ['ribs', 95, -276], ['ribs', 190, -262], ['house', -150, -350, 0, { snow: 1 }], ['house', 150, -350, 1, { snow: 1 }], ['house', -320, -190, 1, { snow: 1 }], ['house', 325, -180, 0, { snow: 1 }], ['house', -365, -40, 0, { snow: 1 }], ['house', 370, -40, 1, { snow: 1 }], ['crystal', -262, -90, 1, { col: '#90dcff' }], ['crystal', 262, -90, 3, { col: '#90dcff' }], ['stele', 0, -350, 0, { snow: 1, col: '#80d8ff' }], ['fire', -270, 20], ['fire', 270, 20], ['stall', 268, -30]],
    ring: ['rock', 16, { k: .6, snow: 1 }], scatter: [['pine', 40, { snow: 1 }], ['house', 4, { snow: 1 }], ['rock', 12, { snow: 1 }]] },
};
export const CITIES = C;
