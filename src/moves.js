// Bảng số liệu đòn đánh. Mọi mốc thời gian tính bằng khung hình (60 khung = 1 giây).
//
// kind của một đòn:
//   normal: đánh thường. Phá thế đỡ (thành đòn vật), nhưng thua chiêu có giáp.
//   blue:   chiêu xanh. Đỡ được, đỡ đúng lúc (parry) thì đối thủ choáng.
//   red:    chiêu đỏ. Không đỡ được, phải né.
//
// hits[].shape: arc (r bán kính, half nửa góc) hoặc circle (r bán kính quanh mình).
// lunge: [khung bắt đầu, khung kết thúc, tốc độ px/khung]

const deg = d => d * Math.PI / 180;

export const MOVES = {
  l1: { name: 'Liên Kiếm', type: 'light', total: 24, chain: 12, cancel: 11, next: 'l2', track: 6, lunge: [2, 8, 2.6],
    hits: [{ t: 7, kind: 'normal', dmg: 30, stun: 22, kb: 1.6, shape: { arc: 46, half: deg(65) } }] },
  l2: { name: 'Liên Kiếm', type: 'light', total: 24, chain: 12, cancel: 11, next: 'l3', track: 6, lunge: [2, 8, 2.6],
    hits: [{ t: 7, kind: 'normal', dmg: 30, stun: 22, kb: 1.6, shape: { arc: 46, half: deg(65) } }] },
  l3: { name: 'Liên Kiếm', type: 'light', total: 28, chain: 15, cancel: 13, next: 'l4', track: 8, lunge: [3, 10, 3.4],
    hits: [{ t: 9, kind: 'normal', dmg: 36, stun: 26, kb: 2.0, shape: { arc: 54, half: deg(35) } }] },
  l4: { name: 'Liên Kiếm', type: 'light', total: 40, chain: 99, cancel: 18, track: 11, lunge: [5, 13, 3.2],
    hits: [{ t: 14, kind: 'normal', dmg: 58, stun: 30, kb: 5, launch: true, shape: { arc: 52, half: deg(60) } }] },

  s1: { name: 'Trảm Nguyệt', type: 'skill', total: 46, cancel: 27, track: 17, cd: 300, armor: true, lunge: [12, 21, 4.2],
    hits: [{ t: 21, kind: 'blue', dmg: 105, stun: 38, kb: 3.2, shape: { arc: 78, half: deg(80) } }] },
  s2: { name: 'Hồi Phong Kiếm', type: 'skill', total: 62, cancel: 46, track: 12, cd: 480, armor: true, lunge: [6, 40, 0.9],
    hits: [
      { t: 18, kind: 'blue', dmg: 28, stun: 26, kb: 0, pull: 3, shape: { circle: 66 } },
      { t: 27, kind: 'blue', dmg: 28, stun: 26, kb: 0, pull: 3, shape: { circle: 66 } },
      { t: 36, kind: 'blue', dmg: 60, stun: 30, kb: 6, launch: true, shape: { circle: 72 } },
    ] },
  s3: { name: 'Kiếm Quang', type: 'skill', total: 34, cancel: 22, track: 14, cd: 600,
    zones: [{ t: 14, delay: 40, r: 36, kind: 'red', dmg: 120, stun: 40, kb: 2, launch: true, at: 'target', reach: 190, fx: 'sword' }], hits: [] },
  ult: { name: 'Nhất Kiếm Đoạn Vân', type: 'ult', total: 74, cancel: 99, track: 26, armor: true, superArmor: true, lunge: [28, 38, 11],
    hits: [{ t: 30, until: 38, kind: 'red', ult: true, dmg: 280, stun: 40, kb: 0, shape: { arc: 48, half: deg(100) } }] },

  // Boss
  b1: { name: 'Hoành Tảo', type: 'boss', total: 96, track: 24, lunge: [26, 34, 3],
    hits: [
      { t: 34, kind: 'blue', dmg: 65, stun: 30, kb: 3, shape: { arc: 92, half: deg(85) } },
      { t: 62, kind: 'blue', dmg: 75, stun: 34, kb: 6, launch: true, shape: { arc: 96, half: deg(85) }, lunge: 4, retrack: true },
    ] },
  b2: { name: 'Khai Sơn', type: 'boss', total: 108, track: 26,
    zones: [{ t: 8, delay: 42, r: 50, kind: 'red', dmg: 115, stun: 40, kb: 5, launch: true, at: 'front', reach: 66, fx: 'slam' }], hits: [] },
  b3: { name: 'Xung Trận', type: 'boss', total: 92, track: 34, lunge: [36, 58, 7],
    hits: [{ t: 38, until: 58, kind: 'blue', dmg: 90, stun: 36, kb: 7, launch: true, shape: { arc: 46, half: deg(80) } }] },
  b4: { name: 'Huyết Sát Hoàn', type: 'boss', total: 100, track: 10,
    zones: [{ t: 4, delay: 48, r: 104, kind: 'red', dmg: 105, stun: 40, kb: 8, launch: true, at: 'self', fx: 'ring' }], hits: [] },
  b5: { name: 'Huyết Lôi', type: 'boss', total: 130, track: 20,
    zones: [0, 1, 2, 3, 4].map(i => ({ t: 20 + i * 16, delay: 44, r: 30, kind: 'red', dmg: 65, stun: 34, kb: 2, launch: true, at: 'target', reach: 999, fx: 'bolt' })), hits: [] },
};

export const FIGHTERS = {
  hero:  { id: 'hero',  name: 'Hàn Châu',  hp: 1000, r: 11, speed: 1.9 },
  rival: { id: 'rival', name: 'Tịch Nhan', hp: 1000, r: 11, speed: 1.9 },
  boss:  { id: 'boss',  name: 'Huyết Giáp Khôi', hp: 2300, r: 22, speed: 1.15, heavy: true },
};

export const RULES = {
  arena: 222,
  staMax: 5, staRegen: 0.011, staDelay: 34,
  parry: 11,           // số khung đầu của thế đỡ được tính là parry
  parryRest: 20,       // phải thả nút lâu hơn mức này thì parry mới đủ dài lại
  parryMash: 4,        // cửa sổ parry khi bấm liên tục
  guardMin: 12,
  dash: 20, dashInv: 13, dashSpeed: 6.4,
  perfect: 11,         // né chuẩn: đòn chạm trong số khung này
  breakCost: 2, breakCd: 540,
  maxCombo: 11,
  bufferFrames: 11,
};
