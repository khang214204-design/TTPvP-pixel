// Gương mặt lớn cho chân dung. Mặt là một tấm lưới N×N dán lên đầu, mỗi ô là một điểm ảnh khi nhìn thẳng.
import { hex, mix } from './look.js';
export const N = 46;
const C = N / 2;

// '#' lông mi, 'w' lòng trắng, 'i' mống mắt, 'd' đồng tử, 'h' đốm sáng, 's' bóng mí, '.' bỏ trống. Vẽ mắt bên phải màn hình, đuôi mắt ở bên phải.
const EYES = [
  ['..#####..', '.#######.', '##wddihw#', '.#wddiiw#', '.#wiiiiw.', '..wiiiw..', '...sss...'],
  ['.......##', '..######.', '####ddh##', '.#widiiw#', '..#wiiw#.', '...###...'],
  ['..#####..', '.#sssss#.', '#wwddhww#', '#widddiw#', '#wiiiiiw#', '.#wiiiw#.', '..#####..'],
  ['##.....##', '.########', '..#wddh##', '..#widiw#', '...#ii##.', '....##...'],
  ['.####....', '########.', '.#wdhiw##', '.#wddiiw#', '..wiiiiw#', '...iiiw..', '...sss...'],
  ['.........', '..#####..', '##dhii###', '..#####..'],
  ['.#######.', '#wwwwwww#', '#wwwiwww#', '#wwwwwww#', '.#######.'],
  ['###......', '.#####...', '..#wwd###', '..#wdiw#.', '...#ww#..', '....##...'],
];
const BROWS = [
  [[0, 0], [1, -1], [2, -1], [3, -1], [4, -1], [5, -1], [6, 0], [7, 0]],
  [[0, 1], [1, 0], [2, 0], [3, -1], [4, -1], [5, -2], [6, -2], [7, -2], [1, 1], [2, 1], [3, 0], [4, 0], [5, -1]],
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0], [7, 1], [0, -1], [1, -1], [2, -1], [3, -1], [4, -1], [5, -1], [6, -1]],
  [[-1, 2], [0, 1], [1, 1], [2, 0], [3, -1], [4, -2], [5, -2], [6, -3], [0, 2], [1, 2], [2, 1], [3, 0], [4, -1]],
  [[0, -2], [1, -2], [2, -1], [3, -1], [4, 0], [5, 0], [6, 1], [7, 2], [1, -1], [2, 0]],
  [],
];
const MOUTHS = [['.#####.'], ['#.....#', '.#####.', '..sss..'], ['..###..', '...s...'], ['......#', '.#####.', '..ss...'], ['#######', '.w...w.', '.w...w.'], ['.#####.', '.#rrr#.', '..###..']];

export function faceTex(f, seen) {
  const t = new Uint32Array(N * N), put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) t[y * N + x] = c; };
  const dark = hex(mix(f.hairHex, '#120814', .72)), shade = hex(mix(f.skinHex, '#8a3040', .38)), lip = hex(mix(f.skinHex, '#b02838', .62)), lipD = hex(mix(f.skinHex, '#4a1020', .68)), white = hex('#fdf6f2');
  const iris = hex(f.eyeHex), irisD = hex(mix(f.eyeHex, '#0a0614', .62)), mk = hex(f.markHex), ey = 26, ex = 6;
  const each = (rows, x0, y0, flip, fn) => rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch !== '.') { const c = fn(ch, i, j); if (c) put(flip ? x0 - i : x0 + i, y0 + j, c); } }));
  // má hồng, tàn nhang nằm dưới mắt
  if (f.mark === 9) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2 === 0) put(C - .5 + s * (8 + i), ey + 8 + j, hex(mix(f.skinHex, '#f04860', .45)));
  if (f.mark === 8) for (const [x, y] of [[-9, 8], [-6, 9], [-11, 10], [-3, 8], [3, 9], [6, 8], [9, 10], [11, 8], [0, 10]]) put(C - .5 + x, ey + y, shade);
  // mắt
  const E = EYES[f.eyes]; let eh = 0; for (const r of E) eh++;
  for (const s of [-1, 1]) {
    if (f.acc === 4 && s === 1) continue;
    each(E, C - .5 + s * ex, ey, s < 0, ch => ch === '#' ? dark : ch === 'w' ? white : ch === 'i' ? iris : ch === 'd' ? irisD : ch === 'h' ? white : shade);
    for (const [x, y] of BROWS[f.brow]) put(C - .5 + s * (ex + x), ey - 5 + y, f.hair === 10 ? hex('#2a1c28') : dark);
  }
  // mũi, miệng
  put(C + .5, ey + 9, shade); put(C - .5, ey + 9, shade); put(C + 1.5, ey + 8, shade);
  if (f.acc !== 5) each(MOUTHS[f.mouth], C - 3.5, ey + 13, false, ch => ch === '#' ? lipD : ch === 'w' ? white : ch === 'r' ? lip : shade);
  // dấu trên mặt
  const M = f.mark;
  if (M === 1) for (const [x, y] of [[0, -3], [0, -2], [-1, -2], [1, -2], [0, -1], [0, 0], [-1, -1], [1, -1]]) put(C - .5 + x, ey - 6 + y, mk);
  if (M === 2) for (let i = -9; i < 9; i++) { put(C + 10 + i * .25, ey + 2 + i, hex(mix(f.skinHex, '#7a1828', .6))); if (i & 1) put(C + 11 + i * .25, ey + 2 + i, shade); }
  if (M === 3) for (let i = 0; i < 9; i++) { put(C - 14 + i, ey + 8 + i * .5, hex(mix(f.skinHex, '#7a1828', .6))); if (i % 3 === 1) { put(C - 14 + i, ey + 7 + i * .5, shade); put(C - 14 + i, ey + 9 + i * .5, shade); } }
  if (M === 4) { put(C + 13, ey + 7, dark); put(C + 14, ey + 7, dark); put(C + 13, ey + 8, dark); put(C + 14, ey + 8, dark); }
  if (M === 5) for (const [x, y] of [[0, -6], [0, -5], [0, -4], [0, -3], [0, -2], [-3, -5], [-3, -4], [-2, -3], [-1, -2], [3, -5], [3, -4], [2, -3], [1, -2], [0, -1], [0, 0]]) put(C - .5 + x, ey - 6 + y, mk);
  if (M === 6) for (const s of [-1, 1]) for (const [x, y] of [[15, 3], [14, 5], [13, 6], [12, 7], [11, 8], [10, 10], [10, 11], [9, 13], [14, 6], [13, 7], [15, 8], [14, 9], [13, 10]]) put(C - .5 + s * x, ey + y, mk);
  if (M === 7) for (const s of [-1, 1]) for (const [x, y] of [[9, 9], [10, 9], [11, 8], [12, 8], [13, 7], [10, 12], [11, 11], [12, 11], [13, 10]]) put(C - .5 + s * x, ey + y, mk);
  // râu
  const b = f.beard;
  if (f.acc !== 5) {
    if (b === 1) for (const s of [-1, 1]) for (let i = 1; i < 8; i++) { put(C - .5 + s * i, ey + 11 + (i > 5 ? 1 : 0), dark); if (i > 1 && i < 6) put(C - .5 + s * i, ey + 12, dark); }
    if (b === 2) for (let i = -2; i <= 2; i++) for (let j = 0; j < 4 - Math.abs(i); j++) put(C - .5 + i, ey + 16 + j, dark);
    if (b === 3) for (const s of [-1, 1]) for (let i = 1; i < 6; i++) put(C - .5 + s * i, ey + 11 + (i >> 2), dark);
    if (b === 4) for (let i = -13; i <= 13; i++) for (let j = 11; j < 21; j++) if ((i * 7 + j * 5) % 4 === 0 && (j > 15 || Math.abs(i) > 6)) put(C - .5 + i, ey + j, shade);
  }
  // bịt mắt, nửa mặt nạ
  if (f.acc === 4) for (let i = 3; i < 17; i++) for (let j = -2; j < 9; j++) if ((i > 4 && i < 15) || j < 2) put(C - .5 + i, ey + j - (i > 14 ? 2 : 0), j === -2 || i === 5 ? hex('#4a4058') : hex('#1c1626'));
  if (f.acc === 6) for (let i = 0; i < 22; i++) for (let j = -14; j < 9 - (i < 5 ? 5 - i : 0); j++) { const x = Math.round(C - .5 - i), y = ey + j, q = t[y * N + x], eye = j >= -1 && j < eh + 1 && i > 4 && i < 16; if (!eye) put(x, y, j === 8 || i === 0 ? hex('#b0a4a8') : (i === 9 && j > 5) || (i > 6 && i < 12 && j === -9) ? mk : hex('#f4eee6')); else if (!q) put(x, y, hex('#3a2c3c')); }
  return t;
}
